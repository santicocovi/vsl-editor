"""build_edl.py [edl_plan.json] -> _work/edl.json + _work/words_out.json from a hand-picked list of takes (edl_plan.json).
Each keep = (first_word_start, last_word_end, take_label, reason) in SOURCE seconds.
Boundaries are snapped to the quietest 10 ms point near the word edge (never inside a word),
and long internal silences are compressed to MAX_GAP so the pace matches the references (no pause > ~0.45 s)."""
import json, numpy as np, soundfile as sf, sys
PLAN = json.load(open(sys.argv[1] if len(sys.argv) > 1 else "_work/edl_plan.json"))
SRC = PLAN["source"]
a, sr = sf.read(PLAN["audio16k"])
R = json.load(open(PLAN["transcript"]))
# WORD REPAIR: the main transcriber (large-v3, with context) sometimes swallows a repeated phrase or a stray word into
# one word that "lasts" > 0.9 s. Those words are replaced by the words of an independent context-free transcription.
_MED = json.load(open(PLAN["transcript_check"])) if PLAN.get("transcript_check") else []
for _seg in R["segments"]:
    _new = []
    for w in _seg.get("words", []):
        if w["end"] - w["start"] > 0.9:
            rep = [m for m in _MED if w["start"] - 0.05 <= m["s"] < w["end"] - 0.05]
            if rep:
                _new += [{"word": " " + m["w"], "start": m["s"], "end": m["e"], "probability": 1.0} for m in rep]; continue
        _new.append(w)
    _seg["words"] = _new
W = [w for s in R["segments"] for w in s["words"]]
_ins = PLAN.get("word_insert") or []
for _i in (_ins if isinstance(_ins, list) else [_ins]):   # one block or a list of blocks
    if not _i.get("words"): continue
    ra, rb = _i["replace_range"]
    W = [w for w in W if not (ra <= w["start"] < rb)] + [{"word": " " + t, "start": ia, "end": ib} for t, ia, ib in _i["words"]]
W.sort(key=lambda w: w["start"])
for w in W:
    for fa, fb, old, new, *_ in PLAN.get("word_fix", []):
        if fa <= w["start"] < fb and w["word"].strip() == old: w["word"] = " " + new
W = [w for w in W if not any(abs(w["start"] - t) < 0.02 and w["word"].strip() == d for t, d, *_ in PLAN.get("word_drop", []))]
hop = int(0.01 * sr)
env = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
envdb = 20 * np.log10(env + 1e-9)
FLOOR = np.percentile(envdb, 20)

HEAD_PAD = 0.06   # silence kept before first word
TAIL_PAD = 0.10   # tail kept after last word (decay / breath end)
MAX_GAP = 0.30    # internal silences longer than this are compressed to this
SPLIT_AT = 0.42   # only compress silences longer than this
MIN_PIECE = 1.5   # never leave a piece shorter than this
PIECE_PRE = 0.20  # lead-in before a compressed pause's next word: soft onsets ('Th', 'f', 's') sit below the voice
                  # threshold; 0.10 chopped 'Then' (Jacqueline call). Verify with qc_boundaries.py

def quiet_point(t0, t1):
    i0, i1 = int(t0 / 0.01), max(int(t0 / 0.01) + 1, int(t1 / 0.01))
    seg = envdb[i0:i1]
    return (i0 + int(np.argmin(seg))) * 0.01

def words_in(s, e):
    return [w for w in W if w["start"] >= s - 0.02 and w["end"] <= e + 0.05]

KEEPS = [tuple(k) for k in PLAN["keeps"]]

VOICE = FLOOR + 14          # dB above the room floor that counts as voice
voiced = envdb > VOICE
def voice_onset(t):            # first voiced 10 ms frame in [t-0.15, t+0.6]
    i0 = int((t - 0.15) * 100)
    for i in range(i0, i0 + 75):
        if voiced[i]: return i * 0.01
    return t
def voice_end(t):              # end of the voiced run containing/near t (allowing <120 ms dips)
    i = int((t - 0.25) * 100); last = i; quiet = 0
    while i < len(voiced) - 1:
        if voiced[i]: last = i; quiet = 0
        else:
            quiet += 1
            if quiet >= 12 and i * 0.01 > t: break
        i += 1
    return (last + 1) * 0.01
def silent_runs(t0, t1, min_len):
    i0, i1 = int(t0 * 100), int(t1 * 100); runs = []; k = i0
    while k < i1:
        if not voiced[k]:
            j = k
            while j < i1 and not voiced[j]: j += 1
            if (j - k) * 0.01 >= min_len: runs.append((k * 0.01, j * 0.01))
            k = j
        else: k += 1
    return runs
def min_point(t0, t1):         # quietest 10 ms frame between two words (for take changes without a pause)
    i0, i1 = int(t0 * 100), int(t1 * 100)
    if i1 <= i0: return round(t0, 3)
    return round((i0 + int(np.argmin(envdb[i0:i1]))) * 0.01, 3)
# merge keeps that are contiguous in the source so the same audio is never used twice
# hard cut-out caps (source s): voice_end() bridges short dips; at 194.35 that let the next take's 'It' leak in
OUT_CAPS = {float(k): v for k, v in PLAN.get("out_caps", {}).items()}
mk = []
for k in KEEPS:
    if mk and 0 <= k[0] - mk[-1][1] < 0.5:
        p = mk[-1]; mk[-1] = (p[0], k[1], p[2], p[3] + " | " + k[3])
    else:
        mk.append(k)
segs = []
for (s, e, take, reason) in mk:
    tight_in = voiced[int((s - 0.12) * 100):int(s * 100)].any()     # speech right before -> take change mid-flow
    nxt = [w["start"] for w in W if w["start"] > e - 0.02]
    tight_out = bool(nxt) and nxt[0] - e < 0.15
    if tight_in:
        cin = min_point(s - 0.12, s + 0.10); on = cin
    else:
        on = voice_onset(s); cin = round(on - HEAD_PAD, 3)
        for (x, y) in silent_runs(on - 0.6, on, 0.01)[-1:]:
            cin = round(max(cin, x + 0.01), 3)
    if tight_out:
        cout = min_point(e - 0.10, e + 0.12); off = cout
    else:
        off = voice_end(e); cout = round(off + TAIL_PAD, 3)
        if nxt and cout > nxt[0] - 0.05: cout = min_point(off, nxt[0])
    if e in OUT_CAPS: cout = min(cout, OUT_CAPS[e]); off = min(off, cout)
    # compress long internal silences
    # a pause is compressed only if BOTH resulting pieces last >= MIN_PIECE: a cut that leaves a lone word
    # (0.2-0.4 s) makes two image jumps in a fraction of a second.
    pieces, cur = [], cin
    for (x, y) in silent_runs(on + 0.05, off - 0.05, SPLIT_AT):
        if (x + 0.12) - cur < MIN_PIECE or cout - (y - PIECE_PRE) < MIN_PIECE: continue
        pieces.append((cur, round(x + 0.12, 3))); cur = round(y - PIECE_PRE, 3)
    pieces.append((cur, cout))
    for n, (x, y) in enumerate(pieces):
        segs.append({"src_in": x, "src_out": y, "take": take,
                     "reason": reason if n == 0 else "Same take; internal silence compressed.",
                     "text": " ".join(w["word"].strip() for w in W if w["start"] >= x - 0.2 and w["start"] < y - 0.1)})
# --- TIGHTEN (client feedback, Jacqueline Call 1:03: "un segundo callada antes de hablar"): the gap pass above judges
# voice on the RAW audio, where room noise looks like voice, and skips pauses whose pieces would be < MIN_PIECE.
# Here every edge and pause is re-measured on the CLEANED voice track that is actually heard (render_cut's cache):
# head silence <= HEAD_MAX, tail silence <= TAIL_MAX (a join = tail + head ~0.3 s), internal pauses > SPLIT_AT are
# cut to ~0.3 s when both pieces last >= TIGHT_PIECE. Silence = 10 ms RMS below SIL_DB on the clean track.
import glob, os
HEAD_MAX, TAIL_MAX, TIGHT_PIECE, SIL_DB = 0.12, 0.18, 0.6, -38.0
_cf = PLAN.get("voice_clean") or (sorted(glob.glob("_work/audio/voice_clean_*.wav"), key=lambda f: -os.path.getmtime(f)) or [None])[0]   # needs render_cut run once (it caches the clean track)
if _cf:
    _ci = sf.info(_cf); _csr = _ci.samplerate
    def _cdb(t0, t1):
        x, _ = sf.read(_cf, start=max(0, int(t0 * _csr)), stop=int(t1 * _csr), dtype="float32", always_2d=True)
        x = x.mean(axis=1); h = int(0.01 * _csr); n = len(x) // h
        return 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(axis=1)) + 1e-9)
    tight = []
    for n, sg in enumerate(segs):
        a0, b0 = sg["src_in"], sg["src_out"]
        d = _cdb(a0, b0); v = d > SIL_DB
        if not v.any(): tight.append(sg); continue
        first, last = int(np.argmax(v)), len(v) - 1 - int(np.argmax(v[::-1]))
        if first * 0.01 > HEAD_MAX: a0 = round(a0 + first * 0.01 - HEAD_MAX, 3)
        if n < len(segs) - 1 and (len(v) - 1 - last) * 0.01 > TAIL_MAX: b0 = round(sg["src_in"] + (last + 1) * 0.01 + TAIL_MAX, 3)
        # internal pauses on the clean track
        cur = a0; i = int(round((a0 - sg["src_in"]) * 100)); end_i = min(len(v), int(round((b0 - sg["src_in"]) * 100)))
        pieces = []
        while i < end_i:
            if not v[i]:
                j = i
                while j < end_i and not v[j]: j += 1
                if (j - i) * 0.01 > SPLIT_AT and j < end_i:
                    x = round(sg["src_in"] + i * 0.01 + TAIL_MAX, 3); y = round(sg["src_in"] + j * 0.01 - HEAD_MAX, 3)
                    if x - cur >= TIGHT_PIECE and b0 - y >= TIGHT_PIECE:
                        pieces.append((cur, x)); cur = y
                i = j
            else: i += 1
        pieces.append((cur, b0))
        for m, (x, y) in enumerate(pieces):
            g = dict(sg); g["src_in"], g["src_out"] = x, y
            if m: g["reason"] = "Same take; pause tightened on the clean voice track."
            tight.append(g)
    print("tighten:", len(segs), "->", len(tight), "segments")
    segs = tight
# ending: keep Rachel's real smile after the last line instead of freezing a frame (client feedback v2);
# at 612.1 she looks down and reaches for the mic, so the ending stops just before that
END_SRC = PLAN.get("end_src", 0)
segs[-1]["src_out"] = max(segs[-1]["src_out"], END_SRC)
segs[-1]["reason"] += " | Ends on her real smile after 'day one' (to 611.98), no freeze frame."
# place on output timeline (frame-accurate at 30 fps)
FPS = 30
t = 0
for sg in segs:
    fi = round(sg["src_in"] * FPS); fo = round(sg["src_out"] * FPS)
    sg["src_in_f"], sg["src_out_f"] = fi, fo
    sg["out_in_f"] = t; t += fo - fi; sg["out_out_f"] = t
# --- timing correction: whisper word starts run early after pauses. Measure the real energy onset of
# each phrase-initial word and shift the whole phrase (until the next pause) by that amount (0..0.5 s).
def align_words():
    k = 0
    while k < len(W):
        if k == 0 or W[k]["start"] - W[k - 1]["end"] > 0.25:
            ws = W[k]["start"]; prev_end = W[k - 1]["end"] if k else max(0, ws - 0.5)
            base = envdb[int((prev_end + 0.03) * 100):max(int((prev_end + 0.03) * 100) + 3, int(ws * 100))]
            fl = np.percentile(base, 50) if len(base) else FLOOR
            i0 = int((ws - 0.05) * 100); seg = envdb[i0:i0 + 65]
            idx = [i for i in range(len(seg)) if seg[i] > fl + 15]
            off = min(max((i0 + idx[0]) * 0.01 - ws, 0.0), 0.5) if idx else 0.0
            j = k
            while True:
                W[j]["start"] = round(min(W[j]["start"] + off * (1.0 if j == k else 0.6), W[j]["end"] - 0.03), 3)
                j += 1
                if j >= len(W) or W[j]["start"] - W[j - 1]["end"] > 0.25: break
            k = j
        else:
            k += 1
align_words()


# remap words to the output timeline: each source word is assigned to exactly one segment
# (the one containing its start; words whose start falls in a removed pause snap to the nearest kept edge)
outw = []
for w in W:
    ws, we = w["start"], max(w["end"], w["start"] + 0.08)
    best, bo = None, 0.0
    for sg in segs:
        ov = min(we, sg["src_out"]) - max(ws, sg["src_in"])
        if ov > bo: best, bo = sg, ov
    if best is None or bo < min(0.06, 0.4 * (we - ws)):
        # the transcriber timed this word inside a compressed pause (its audio is kept, just mistimed):
        # snap it to the nearest kept edge instead of losing its caption. Words > 0.35 s from any kept audio stay out.
        if not any(k[0] + 0.02 < ws and ws < k[1] - 0.02 for k in KEEPS): continue   # only inside a kept take, never its edges
        near = min(segs, key=lambda g: min(abs(ws - g["src_out"]), abs(we - g["src_in"])))
        if min(abs(ws - near["src_out"]), abs(we - near["src_in"])) > 0.35: continue
        best = near
        ws, we = (near["src_out"] - 0.10, near["src_out"]) if abs(ws - near["src_out"]) < abs(we - near["src_in"]) else (near["src_in"], near["src_in"] + 0.10)
    sg = best; st = min(max(ws, sg["src_in"]), sg["src_out"] - 0.06)
    off = sg["out_in_f"] / FPS - sg["src_in_f"] / FPS
    outw.append({"w": w["word"].strip(), "s": round(st + off, 3), "e": round(min(we, sg["src_out"]) + off, 3), "src": round(ws, 3)})
outw.sort(key=lambda x: x["s"])
edl = {"source": SRC, "fps": FPS, "total_frames": t, "duration_s": round(t / FPS, 2),
       "params": {"HEAD_PAD": HEAD_PAD, "TAIL_PAD": TAIL_PAD, "MAX_GAP": MAX_GAP, "SPLIT_AT": SPLIT_AT},
       "segments": segs}
OUT = PLAN.get("out_dir", "_work")   # several videos from one raw: one plan + out_dir per video
import os; os.makedirs(OUT, exist_ok=True)
json.dump(edl, open(f"{OUT}/edl.json", "w"), indent=1)
json.dump(outw, open(f"{OUT}/words_out.json", "w"), indent=0)
print("segments", len(segs), "duration", round(t / FPS, 1), "s")
