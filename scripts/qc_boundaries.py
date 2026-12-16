"""qc_boundaries.py EDL.json RAW_PHRASES.txt [PLAN.json] -> every cut edge checked against the per-phrase scan of the raw.

Catches what qc_joints (text vs audio around each join) can miss:
  CUT-IN-PHRASE  a segment starts/ends inside a phrase (a word gets chopped: "overnight oa-")
  PARTIAL        a phrase only partly inside the cut
  STUMBLE        two consecutive kept phrases share a content bigram ("work out or your" / "and work out your"):
                 a botched take left inside a keep. Review by ear; script repetition is fine.
Exit code 1 if anything is flagged. Run after every build_edl, before rendering.
Phrase times come from qc_restarts.py (each phrase transcribed alone, energy-bounded), which are more reliable
at phrase edges than whisper word timings (those end a few tenths early on the last word)."""
import json, re, sys

E = json.load(open(sys.argv[1])); TOL = 0.06
# cuts made on purpose inside a phrase (removing a restart/stumble mid-sentence): plan['intentional_cuts'] = [src_s, ...]
OK_CUTS = json.load(open(sys.argv[3])).get('intentional_cuts', []) if len(sys.argv) > 3 else []
intentional = lambda t: any(abs(t - c) < 0.3 for c in OK_CUTS)
P = []
for l in open(sys.argv[2]):
    m = re.match(r"\s*([\d.]+)-\s*([\d.]+)\s+(.*?)(\s+<<< REPEAT)?$", l.rstrip("\n"))
    if m and m[3].strip(): P.append((float(m[1]), float(m[2]), m[3].strip()))
STOP = set("a an the and or but so to of in on at for with you your i i'm it it's is are was that this my me we be".split())
norm = lambda t: [w for w in re.sub(r"[^a-z0-9' ]", " ", t.lower()).split()]
flags = []
segs = E["segments"]
for k, s in enumerate(segs):
    a, b, out = s["src_in"], s["src_out"], s["out_in_f"] / E["fps"]
    for p0, p1, t in P:
        if p0 + TOL < a < p1 - TOL and not intentional(a):
            flags.append(f"CUT-IN-PHRASE  out {out:7.2f}s  start {a:.2f} inside [{p0:.2f}-{p1:.2f}] '{t}'")
        if p0 + TOL < b < p1 - TOL and not intentional(b):
            flags.append(f"CUT-IN-PHRASE  out {segs[k]['out_out_f'] / E['fps']:7.2f}s  end {b:.2f} inside [{p0:.2f}-{p1:.2f}] '{t}'")
# phrases in output order
kept = []
for s in segs:
    for p0, p1, t in P:
        if p0 >= s["src_in"] - TOL and p1 <= s["src_out"] + TOL:
            kept.append((s["out_in_f"] / E["fps"] + (p0 - s["src_in"]), t))
for (o1, t1), (o2, t2) in zip(kept, kept[1:]):
    w1, w2 = norm(t1), norm(t2)
    bg1 = {(x, y) for x, y in zip(w1, w1[1:]) if not (x in STOP and y in STOP)}
    bg2 = {(x, y) for x, y in zip(w2, w2[1:]) if not (x in STOP and y in STOP)}
    common = bg1 & bg2
    if common:
        flags.append(f"STUMBLE        out {o1:7.2f}s  '{t1}'  ->  '{t2}'  shared: {' / '.join(' '.join(c) for c in common)}")
print("\n".join(flags) if flags else "OK: no cut inside a phrase, no stumble")
sys.exit(1 if flags else 0)
