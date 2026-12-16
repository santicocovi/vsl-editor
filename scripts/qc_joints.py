"""qc_joints.py CUT.mp4 EDL.json WORDS_OUT.json
Ear-check of every splice: transcribes the real audio +-2.5 s around each cut with a context-free model
(context makes whisper hide repetitions) and compares it with the caption words for the same window.
Flags: repeated n-grams across the cut (leaked take), words heard but missing in captions (missing subs),
caption words not heard (stray words / clipped words)."""
import sys, json, re, subprocess, difflib, numpy as np
from faster_whisper import WhisperModel
cut, edl, wj = sys.argv[1:4]
E = json.load(open(edl)); W = json.load(open(wj))
n = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
NUM = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7", "gonna": "goingto", "menobelly": "menobelly"}
def norm_list(ws):
    out = []
    for w in ws:
        x = NUM.get(n(w), n(w))
        if x == "menno": x = "meno"
        if x: out.append(x)
    return out
m = WhisperModel("medium.en", compute_type="int8")
PAD = 2.5
bad = 0
for s in E["segments"][1:]:
    c = s["out_in_f"] / 30
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, c - PAD)), "-t", str(2 * PAD), "-i", cut, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    segs, _ = m.transcribe(np.frombuffer(r, np.float32), word_timestamps=True, vad_filter=False, condition_on_previous_text=False, beam_size=5)
    heard = [w for sg in segs for w in sg.words]
    # keep only words fully inside the window (edges are cut mid-word)
    heard = [w.word for w in heard if w.start > 0.25 and w.end < 2 * PAD - 0.25]
    t0, t1 = max(0, c - PAD) + 0.25, c + PAD - 0.25
    cap = [w["w"] for w in W if t0 <= w["s"] and w["e"] <= t1]
    A, B = norm_list(cap), norm_list(heard)
    sm = difflib.SequenceMatcher(a=A, b=B, autojunk=False)
    diffs = [(op, " ".join(A[i1:i2]), " ".join(B[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    rep = [g for g in {tuple(B[i:i + 2]) for i in range(len(B) - 1)} if sum(1 for i in range(len(B) - 1) if tuple(B[i:i + 2]) == g) > 1]
    flag = "OK " if not diffs and not rep else "CHK"
    if flag == "CHK": bad += 1
    print(f"{flag} cut {c:7.2f}s  heard: {' '.join(heard)}")
    for d in diffs: print(f"      {d[0]:8s} captions:'{d[1]}'  heard:'{d[2]}'")
    if rep: print(f"      REPEATED in audio: {rep}")
print(f"\n{len(E['segments']) - 1} cuts, {bad} to check")
