import sys
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",device="cpu",compute_type="int8")
import subprocess
for (s,e) in [(30.5,33.5),(529.5,540.0),(545,551),(450,459),(489,493),(570,579),(436,448)]:
    import soundfile as sf; a,sr=sf.read("_work/audio/raw16k.wav",start=int(s*16000),stop=int(e*16000),dtype="float32")
    segs,_=m.transcribe(a,language="en",beam_size=5,word_timestamps=False,initial_prompt="Dollar amounts spoken as words, e.g. two ninety-nine, three hundred dollars.")
    print(s,e,"|"," ".join(x.text for x in segs))
