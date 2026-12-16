"""transcribe.py AUDIO OUT.json -> word-level transcription (whisper large-v3), whisper JSON format {segments:[{words:[{word,start,end,probability}]}]}.
Apple Silicon: mlx-whisper (fast). Other machines: faster-whisper large-v3 (same model, same output format)."""
import sys, json
src, out = sys.argv[1], sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 else "en"
try:
    import mlx_whisper
    r = mlx_whisper.transcribe(src, path_or_hf_repo="mlx-community/whisper-large-v3-mlx", word_timestamps=True, language=lang, condition_on_previous_text=False)
except ImportError:
    import subprocess, numpy as np
    from faster_whisper import WhisperModel
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
    segs, _ = WhisperModel("large-v3", compute_type="int8").transcribe(x, word_timestamps=True, language=lang, condition_on_previous_text=False, beam_size=5)
    r = {"segments": [{"start": s.start, "end": s.end, "text": s.text,
                       "words": [{"word": w.word, "start": w.start, "end": w.end, "probability": w.probability} for w in s.words]} for s in segs]}
    r["text"] = "".join(s["text"] for s in r["segments"])
json.dump(r, open(out, "w"), indent=1)
print("done", out)
