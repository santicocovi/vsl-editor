"""measure_noise.py RAW.mp4 [start_s dur_s] -> room-noise report and the voice-cleanup chain for render_cut.
Writes _work/audio_filter.txt only when the noise is unusual (very quiet room: lighter cleanup; very loud: stronger).
Classic DSP only (highpass, afftdn, gate, EQ): never AI on the speaker's voice."""
import subprocess, sys, numpy as np
src = sys.argv[1]; ss = sys.argv[2] if len(sys.argv) > 2 else "120"; dur = sys.argv[3] if len(sys.argv) > 3 else "120"
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", ss, "-t", dur, "-i", src, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"],
                                 capture_output=True).stdout, np.float32)
fr = x[: len(x) // 2400 * 2400].reshape(-1, 2400); db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
noise, speech = np.percentile(db, 5), np.percentile(db, 90)
print(f"room noise {noise:.1f} dBFS   speech {speech:.1f} dBFS   SNR {speech - noise:.1f} dB")
if noise < -55:
    chain = "highpass=f=80:poles=2,afftdn=nr=10:nf=-60:tn=1,equalizer=f=4000:t=q:w=1.2:g=1.5"; why = "quiet room: light cleanup"
elif noise > -36:
    chain = ("highpass=f=100:poles=2,afftdn=nr=36:nf=-34:tn=1,agate=threshold=0.025:ratio=4:range=0.1:attack=4:release=220:knee=4,"
             "equalizer=f=250:t=q:w=1:g=-3,equalizer=f=4000:t=q:w=1.2:g=2"); why = "very noisy room: strong cleanup, check by ear"
else:
    chain = None; why = "normal room noise: render_cut default chain"
print(why)
if chain:
    open("_work/audio_filter.txt", "w").write(chain + "\n"); print("wrote _work/audio_filter.txt")
