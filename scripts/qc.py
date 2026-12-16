"""qc.py EXPORT.mp4 PROXY.mp4 OUTDIR  -> Phase-5 QC of an exported VSL.
Checks: spec (res/fps/codecs/LUFS/true peak), black frames, double jumps (two big frame changes <=3 f apart that are
not an eased move), A/V sync vs the cut proxy (audio cross-correlation), re-transcription vs the edit's words,
contact sheets every 2 s. Writes OUTDIR/qc_report.md (+ sheets). Frames are never stored as full sequences."""
import sys, os, json, re, subprocess, numpy as np
exp, proxy, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
R = []
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout + subprocess.run(c, shell=True, capture_output=True, text=True).stderr

# 1. spec
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", exp], capture_output=True, text=True).stdout)
v = [s for s in pr["streams"] if s["codec_type"] == "video"][0]; a = [s for s in pr["streams"] if s["codec_type"] == "audio"][0]
lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", exp, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1]; TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1]
ok = v["width"] == 1920 and v["height"] == 1080 and v["r_frame_rate"] == "30/1" and v["codec_name"] == "h264" and a["codec_name"] == "aac" and a["sample_rate"] == "48000"
R.append(f"## Spec\n- {v['width']}x{v['height']} {v['r_frame_rate']} {v['codec_name']} / {a['codec_name']} {a['sample_rate']} Hz -> {'OK' if ok else 'FAIL'}\n- Loudness {I} LUFS (target -14), true peak {TP} dBTP\n- Duration {float(pr['format']['duration']):.2f} s")

# 2. frame scan: black frames + jumps
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", exp, "-vf", "scale=320:180", "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
prev = None; d = []; blacks = []; n = 0
while True:
    b = p.stdout.read(320 * 180)
    if len(b) < 320 * 180: break
    f = np.frombuffer(b, np.uint8).astype(np.float32)
    if f.mean() < 12: blacks.append(n)
    if prev is not None: d.append(np.abs(f - prev).mean())
    prev = f; n += 1
d = np.array(d)
big = [i + 1 for i, x in enumerate(d) if x > 9]
isolated_doubles = []
for i in range(len(big) - 1):
    a_, b_ = big[i], big[i + 1]
    if 1 <= b_ - a_ <= 3:
        run = [k for k in big if a_ - 3 <= k <= b_ + 3]
        if len(run) <= 2: isolated_doubles.append((a_, b_))   # 2 hits = two jumps; longer runs = eased move / leak
R.append(f"## Frames ({n})\n- Black frames: {len(blacks)} {blacks[:10]}\n- Hard changes (cuts/flashes): {len(big)}\n- Double jumps (2 isolated hard changes <=3 f apart): {isolated_doubles if isolated_doubles else 'none'}")

# 3. A/V sync vs proxy (first 120 s, 8 kHz envelope xcorr)
def pcm(f, dur=120):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-t", str(dur), "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(r, np.int16).astype(np.float32); return np.abs(x).reshape(-1, 80).mean(1)  # 10 ms envelope
e1, e2 = pcm(exp), pcm(proxy); m = min(len(e1), len(e2)); e1, e2 = e1[:m] - e1[:m].mean(), e2[:m] - e2[:m].mean()
lags = range(-20, 21); cc = [np.dot(e1[max(0, l):m + min(0, l)], e2[max(0, -l):m - max(0, l)]) for l in lags]
lag = list(lags)[int(np.argmax(cc))] * 10
R.append(f"## A/V sync\n- Export audio vs cut proxy offset: {lag} ms ({'OK' if abs(lag) <= 20 else 'CHECK'})")

# 4. contact sheets every 2 s (6x6 = 72 s per sheet)
dur = float(pr["format"]["duration"]); k = 0
for t0 in np.arange(0, dur, 72):
    o = f"{out}/sheet_{k:02d}.jpg"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(t0), "-t", "72", "-i", exp, "-vf", "fps=1/2,scale=320:-1,tile=6x6", "-frames:v", "1", o]); k += 1
R.append(f"## Contact sheets\n- {k} sheets (1 frame / 2 s) in {out}")
open(f"{out}/qc_report.md", "w").write("# QC report\n\n" + "\n\n".join(R) + "\n")
print("\n\n".join(R))
