"""Procedurally generated SFX + music bed (authored here: no third-party samples, free for commercial use).
Outputs 48 kHz stereo WAVs into _work/remotion/public/audio/."""
import numpy as np, soundfile as sf
SR = 48000; OUT = "_work/remotion/public/audio/"; rng = np.random.default_rng(7)
def lp(x, fc):  # one-pole lowpass, fc can be array
    y = np.zeros_like(x); a = np.exp(-2 * np.pi * np.asarray(fc) / SR) * np.ones_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y
def hp(x, fc): return x - lp(x, fc)
def norm(x, peak): return x / (np.abs(x).max() + 1e-9) * peak
def stereo(x, w=0.15):
    d = int(0.006 * SR); r = np.concatenate([np.zeros(d), x[:-d]])
    return np.stack([x * (1 - w) + r * w, r * (1 - w) + x * w], 1)

# whoosh: band-swept noise, swelling then decaying (white-card / light-leak transitions)
n = int(0.75 * SR); t = np.arange(n) / SR
env = np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 2 * np.exp(-1.2 * t)
fc = 300 + 5200 * np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 1.5
x = hp(lp(rng.standard_normal(n), fc), 150) * env
sf.write(OUT + "whoosh.wav", norm(stereo(x, 0.3), 0.7), SR)

# soft swish: short, airy (kinetic keyword entrances)
n = int(0.32 * SR); t = np.arange(n) / SR
env = (t / 0.06).clip(0, 1) * np.exp(-9 * np.clip(t - 0.06, 0, None))
x = hp(lp(rng.standard_normal(n), 2500 + 4000 * t / 0.32), 600) * env
sf.write(OUT + "swish.wav", norm(stereo(x), 0.5), SR)

# pop: tiny pitched click (list items / numbers)
n = int(0.09 * SR); t = np.arange(n) / SR
f = 900 * np.exp(-t * 18) + 380
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) + 0.15 * hp(rng.standard_normal(n), 3000) * np.exp(-t * 120)
sf.write(OUT + "pop.wav", norm(stereo(x, 0.05), 0.6), SR)

# tick: very short click for underline / strike draw
n = int(0.05 * SR); t = np.arange(n) / SR
x = hp(rng.standard_normal(n), 2500) * np.exp(-t * 160)
sf.write(OUT + "tick.wav", norm(stereo(x, 0.05), 0.45), SR)

# music bed: warm, slow pad progression (A minor feel, 84 BPM), soft pulse, low-passed. 4 bars per chord.
bpm = 84; beat = 60 / bpm; bar = 4 * beat
chords = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]  # Am F C G (MIDI)
dur = bar * 2 * len(chords) * 2  # ~91 s, loops cleanly
n = int(dur * SR); t = np.arange(n) / SR; mix = np.zeros(n)
for ci in range(int(dur / (bar * 2))):
    notes = chords[ci % 4]; t0 = ci * bar * 2; t1 = t0 + bar * 2
    i0, i1 = int(t0 * SR), min(n, int((t1 + 1.5) * SR)); tt = t[i0:i1] - t0
    e = np.clip(tt / 1.2, 0, 1) * np.clip((bar * 2 + 1.5 - tt) / 1.5, 0, 1)
    for k, m in enumerate(notes):
        f = 440 * 2 ** ((m - 69) / 12)
        s = sum(np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 6)) / h ** 1.6 for h in (1, 2, 3, 4))
        s += 0.5 * np.sin(2 * np.pi * f * 1.003 * tt)
        mix[i0:i1] += s * e * (0.6 if k == 0 else 0.35)
    # soft eighth-note pulse on chord root, one octave up
    f = 440 * 2 ** ((notes[0] + 12 - 69) / 12)
    for b in range(16):
        p0 = int((t0 + b * beat / 2) * SR); pl = int(0.25 * SR)
        if p0 + pl < n:
            pt = np.arange(pl) / SR
            mix[p0:p0 + pl] += 0.18 * np.sin(2 * np.pi * f * pt) * np.exp(-pt * 14)
    # sub
    f = 440 * 2 ** ((notes[0] - 12 - 69) / 12)
    mix[i0:i1] += 0.35 * np.sin(2 * np.pi * f * tt) * e
mix = lp(mix, 2200)
fade = int(1.0 * SR); mix[:fade] *= np.linspace(0, 1, fade); mix[-fade:] *= np.linspace(1, 0, fade)
sf.write(OUT + "music_bed.wav", norm(stereo(mix, 0.25), 0.5), SR)
print("ok", round(dur, 1), "s bed")
