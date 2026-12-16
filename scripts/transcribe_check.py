"""transcribe_check.py RAW.mp4 OUT.json  -> independent, context-free word transcription (faster-whisper medium.en).
Used by build_edl.py to repair words the main transcriber (large-v3 with context) swallowed: repeated takes merged into
one word that 'lasts' > 0.9 s, stray words of abandoned takes. condition_on_previous_text=False is the point: with
context whisper hides repetitions. (faster-whisper must get a numpy array: its av.open path breaks in this venv.)"""
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
r = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(r, np.float32)
m = WhisperModel("medium.en", compute_type="int8")
segs, _ = m.transcribe(x, word_timestamps=True, vad_filter=False, condition_on_previous_text=False, beam_size=5)
W = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]
json.dump(W, open(out, "w"))
print(len(W), "words ->", out)
