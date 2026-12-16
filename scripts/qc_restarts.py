"""qc_restarts.py AUDIO_OR_VIDEO [t0 t1]
Finds hidden restarts / repeated takes: splits the audio at pauses (>= 0.18 s), transcribes EACH phrase on its own
(whisper with context merges 'so what do we- so what do we do' into one word), then flags a phrase whose first
words repeat in the next 2 phrases. Prints every phrase with its time so the cut can be read like a script."""
import sys, re, subprocess, numpy as np
from faster_whisper import WhisperModel
src = sys.argv[1]; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; t1 = float(sys.argv[3]) if len(sys.argv) > 3 else None
cmd = ["ffmpeg", "-v", "error", "-ss", str(t0)] + (["-to", str(t1)] if t1 else []) + ["-i", src, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32)
hop = 160; e = 20 * np.log10(np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(1)) + 1e-9)
floor = np.percentile(e, 15); voiced = e > floor + 14
# phrases = voiced runs separated by >= 18 frames (0.18 s) of silence
ph = []; i = 0; N = len(voiced)
while i < N:
    if voiced[i]:
        j = i; last = i
        while j < N and (voiced[j] or j - last < 18):
            if voiced[j]: last = j
            j += 1
        if last - i > 8: ph.append((max(0, i - 6), min(N, last + 8)))
        i = j
    else: i += 1
m = WhisperModel("medium.en", compute_type="int8")
n = lambda s: [w for w in re.sub(r"[^a-z0-9' ]", " ", s.lower()).split() if w]
texts = []
for a, b in ph:
    seg = np.concatenate([np.zeros(4000, np.float32), x[a * hop:b * hop], np.zeros(4000, np.float32)])
    s, _ = m.transcribe(seg, condition_on_previous_text=False, beam_size=5, without_timestamps=True)
    texts.append(" ".join(z.text.strip() for z in s))
flags = 0
for k, ((a, b), t) in enumerate(zip(ph, texts)):
    w = n(t); mark = ""
    for nxt in texts[k + 1:k + 3]:
        v = n(nxt)
        # restart: first 2+ words of this phrase reappear at the start of a following phrase
        common = 0
        while common < min(len(w), len(v)) and w[common] == v[common]: common += 1
        if common >= 2 or (len(w) >= 2 and " ".join(w[-3:]) in " ".join(v) and len(w[-3:]) >= 3):
            mark = "  <<< REPEAT"; flags += 1; break
    print(f"{t0 + a / 100:7.2f}-{t0 + b / 100:7.2f}  {t}{mark}")
print(f"\n{len(ph)} phrases, {flags} possible repeats")
