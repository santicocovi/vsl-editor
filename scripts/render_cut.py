"""render_cut.py OUT.mp4 from_s to_s [edl.json]  -> renders the EDL output range [from,to) as a graded H.264 proxy.
Every cut gets a 4 ms audio fade-out/in so joins never click; video cuts are hard cuts like the references."""
import json, subprocess, sys
out, f0, f1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
E = json.load(open(sys.argv[4] if len(sys.argv) > 4 else "_work/edl.json")); FPS = E["fps"]
grade = open("_work/grade_filter.txt").read().strip()
parts = []
for s in E["segments"]:
    a, b = s["out_in_f"] / FPS, s["out_out_f"] / FPS
    lo, hi = max(a, f0), min(b, f1)
    if hi - lo < 1 / FPS: continue
    si = s["src_in_f"] / FPS + (lo - a); so = si + (hi - lo)
    parts.append((round(si * FPS), round(so * FPS)))
fc, n = [], len(parts)
for i, (fi, fo) in enumerate(parts):
    # cut video by TIME (same as audio) and force constant 30 fps: phone recordings are often variable frame rate,
    # and cutting by frame number then drifts the picture away from the sound (Jacqueline, dic 2026)
    fc.append(f"[0:v]trim=start={fi/FPS}:end={fo/FPS},setpts=PTS-STARTPTS,fps={FPS},trim=end_frame={fo-fi}[v{i}]")
    d = (fo - fi) / FPS
    fc.append(f"[0:a]atrim=start={fi/FPS}:end={fo/FPS},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={d-0.004:.4f}:d=0.004[a{i}]")
fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
fc.append(f"[vc]{grade},format=yuv420p[vo]")
# Voice cleanup (classic DSP, no AI on the voice): low cut, spectral noise reduction, gentle expander in the pauses,
# EQ (less boom, more presence), then compression. Tuned on Jacqueline (room noise -41 dBFS): pauses -39 -> -54 dBFS
# after -14 LUFS, voice brightness kept. Per-project override: _work/audio_filter.txt (measure with scripts/measure_noise.py).
import os
CLEAN = (open("_work/audio_filter.txt").read().strip() if os.path.exists("_work/audio_filter.txt") else
         "highpass=f=90:poles=2,afftdn=nr=30:nf=-38:tn=1,agate=threshold=0.018:ratio=4:range=0.12:attack=4:release=220:knee=4,"
         "equalizer=f=250:t=q:w=1:g=-2,equalizer=f=4000:t=q:w=1.2:g=2")
fc.append(f"[ac]{CLEAN},acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2[ao]")
cmd = ["ffmpeg", "-v", "error", "-y", "-i", E["source"], "-filter_complex", ";".join(fc), "-map", "[vo]", "-map", "[ao]",
       "-r", str(FPS), "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-g", "15", "-c:a", "pcm_s16le", "-ar", "48000", out.replace(".mp4", ".mov") if out.endswith(".mov") else out]
if out.endswith(".mp4"):
    cmd[-5:-3] = ["-c:a", "aac"]; cmd.insert(-1, "-b:a"); cmd.insert(-1, "256k")
subprocess.run(cmd, check=True)
print(out, len(parts), "parts")
