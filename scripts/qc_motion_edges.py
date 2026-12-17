"""qc_motion_edges.py RAW.mp4 EDL.json [more EDL.json...] -> flags cut edges where the speaker is moving a lot
(reaching for the camera/remote, leaning back into place, adjusting the mic) = a take that starts before she settles
or ends after she starts to stop the recording (Jacqueline VIP 2:34: 'parece que aprieta la camara').
Measures mean abs frame difference (96x54 gray) in the first/last 0.5 s of each segment vs the median of the whole raw.
FLAG when the edge is > 2.2x the median talking motion. Look at the flagged edges (contact sheet) before rendering."""
import json, subprocess, sys
import numpy as np
raw = sys.argv[1]
def motion(t0, dur):
    b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, t0):.3f}", "-i", raw, "-t", f"{dur:.3f}",
                        "-vf", "fps=30,scale=96:54,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    F = np.frombuffer(b, np.uint8).reshape(-1, 54, 96).astype(float)
    return np.abs(np.diff(F, axis=0)).mean(axis=(1, 2)) if len(F) > 1 else np.zeros(1)
# baseline: 40 samples spread over the raw
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw],
                           capture_output=True, text=True).stdout)
base = float(np.median(np.concatenate([motion(t, 1.0) for t in np.linspace(30, dur - 30, 40)])))
print(f"baseline talking motion {base:.2f}")
bad = 0
for e in sys.argv[2:]:
    E = json.load(open(e)); print(f"== {e}")
    for s in E["segments"]:
        out = s["out_in_f"] / E["fps"]
        mi = motion(s["src_in"], 0.5).mean(); mo = motion(s["src_out"] - 0.5, 0.5).mean()
        for tag, v, t in (("START", mi, s["src_in"]), ("END", mo, s["src_out"])):
            if v > 2.2 * base:
                bad += 1
                o = out if tag == "START" else s["out_out_f"] / E["fps"]
                print(f"  MOTION {tag:5s} out {o:7.2f}s src {t:8.2f}  {v:.2f} ({v / base:.1f}x)")
print("OK: no edge with big movement" if not bad else f"{bad} edges to look at")
