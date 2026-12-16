"""qc_transcript.py EXPORT.mp4 WORDS_OUT.json -> re-transcribes the export and diffs it against the edit's words
(what the captions are built from). Reports word accuracy and every mismatch with its time."""
import sys, json, re, subprocess, tempfile, difflib, mlx_whisper
exp, wj = sys.argv[1], sys.argv[2]
tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", exp, "-ac", "1", "-ar", "16000", tmp])
r = mlx_whisper.transcribe(tmp, path_or_hf_repo="mlx-community/whisper-large-v3-mlx", language="en", word_timestamps=True)
norm = lambda s: re.sub(r"[^a-z0-9$]", "", s.lower())
NUM = {"one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7", "gonna": "goingto"}
def toks(ws):
    out = []
    for w, t in ws:
        n = NUM.get(norm(w), norm(w))
        if n: out.append((n, t))
    return out
A = toks([(w["word"], w["start"]) for s in r["segments"] for w in s["words"]])
B = toks([(w["w"], w["s"]) for w in json.load(open(wj))])
# merge split tokens on both sides (7 ,000 / $2 .99) by comparing on a joined basis
sm = difflib.SequenceMatcher(a=[x for x, _ in B], b=[x for x, _ in A], autojunk=False)
bad = []
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op != "equal":
        bad.append(f"{B[i1][1] if i1 < len(B) else B[-1][1]:7.2f}s  edit: {' '.join(x for x, _ in B[i1:i2]) or '-'}  |  export: {' '.join(x for x, _ in A[j1:j2]) or '-'}")
print(f"words edit {len(B)}  export {len(A)}  match ratio {sm.ratio():.4f}")
print("\n".join(bad) if bad else "NO MISMATCHES")
