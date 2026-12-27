"""Original bright pop soundtrack for the product line-up showcase (45 s, 120 BPM, C major).
Synthesised from scratch, so there is nothing to license.
The whoosh / pop timings follow the video's timeline (src/lineup/timeline.ts).
usage: python3 lineup_music.py out.wav lineup_cuts.json"""
import json, sys, wave
import numpy as np

SR = 44100; LEN = 45.0; N = int(SR * LEN); BEAT = 0.5; FPS = 30
L = np.zeros(N); Rr = np.zeros(N)
rng = np.random.default_rng(11)
cuts = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); Rr[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def filt(x, lo=0, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

def tone(f, dur, shape='sine'):
    t = np.arange(int(dur * SR)) / SR
    if shape == 'tri': return 2 * np.abs(2 * ((t * f) % 1) - 1) - 1
    if shape == 'square': return np.sign(np.sin(2 * np.pi * f * t)) * 0.6
    return np.sin(2 * np.pi * f * t)

def kick(g=1.0):
    n = int(0.3 * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(55 + 110 * np.exp(-t * 35)) / SR
    return np.sin(ph) * env(n, 0.001, 0.14) * g

def clap():
    n = int(0.2 * SR); s = np.zeros(n)
    for k, d in enumerate((0, 0.009, 0.018)):
        i = int(d * SR); m = n - i
        s[i:] += filt(rng.standard_normal(m), 900, 6000) * env(m, 0.001, 0.05 if k < 2 else 0.11)
    return s * 0.35

def shaker():
    n = int(0.07 * SR)
    return filt(rng.standard_normal(n), 6000, 14000) * env(n, 0.01, 0.025) * 0.12

def marimba(f, dur=0.35):  # bright mallet: fundamental + 4th partial, fast decay
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 30)) * env(n, 0.001, 0.16) * 0.16

def bass(f, dur):
    n = int(dur * SR)
    return (tone(f, dur) * 0.8 + filt(tone(f, dur, 'tri'), 0, 700) * 0.3) * env(n, 0.004, dur * 0.6) * 0.5

def chord_pad(freqs, dur):
    n = int(dur * SR); s = np.zeros(n)
    for f in freqs:
        for det in (-0.004, 0.004): s += tone(f * (1 + det), dur, 'tri')
    s = filt(s, 0, 2500) * 0.028
    e = np.minimum(np.arange(n) / (0.05 * SR), 1) * np.exp(-np.arange(n) / SR / 1.4)
    return s * e

def whoosh(dur=0.35):
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    s = rng.standard_normal(n)
    out = np.zeros(n); seg = 1024
    for i in range(0, n, seg):  # sweeping band-pass, rising then falling
        c = 600 + 5000 * np.sin(np.pi * min(1, i / n)) ** 2
        out[i:i + seg] = filt(s[i:i + seg], c * 0.6, c * 1.6)[: len(out[i:i + seg])]
    return out * np.sin(np.pi * k) ** 1.5 * 0.35

def pop():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(500 + 1300 * np.exp(-t * 40)) / SR) * env(n, 0.001, 0.035) * 0.3

def riser(dur):
    n = int(dur * SR); k = np.arange(n) / n
    return filt(rng.standard_normal(n), 3000, 12000) * k ** 2 * 0.12

# C - G - Am - F, one chord per bar (2 s)
prog = [(65.41, [261.6, 329.6, 392.0]), (49.0, [246.9, 293.7, 392.0]), (55.0, [261.6, 329.6, 440.0]), (43.65, [261.6, 349.2, 440.0])]
# Melody hook over 2 bars (16 eighth notes), C major pentatonic; None = rest
hook = [784, None, 659, 784, None, 880, 784, 659, 587, None, 659, 523, None, 587, 659, None]

for bar in range(int(LEN // 2) + 1):
    t0 = bar * 2.0
    if t0 >= LEN - 0.05: break
    root, chord = prog[bar % 4]
    full = 3.0 <= t0 < 42.0
    add(chord_pad(chord, 2.0), t0, 1.0 if full else 0.7)
    for b in range(4):
        t = t0 + b * BEAT
        if t >= 44.0: break
        if full or t < 3.0:
            add(kick(1.0 if full else 0.6), t)
        if full:
            if b % 2 == 1: add(clap(), t)
            add(bass(root * (2 if b == 3 else 1), 0.22), t + 0.25)
            add(bass(root, 0.18), t)
        for e in range(2):
            add(shaker(), t + e * 0.25, 1.0 if e else 0.6, pan=0.25)
    if full or t0 >= 42.0:
        for i in range(8):  # eighth-note melody, one half of the hook per bar
            f = hook[(bar % 2) * 8 + i]
            if f: add(marimba(f), t0 + i * 0.25, 1, pan=-0.2 if i % 2 else 0.2)
    # off-beat chord stabs
    if full:
        for i in (1, 3, 5, 7):
            for f in chord: add(marimba(f * 2, 0.18), t0 + i * 0.25, 0.35)

for c in cuts:  # transition whoosh just before each cut, pop when the can lands
    add(whoosh(0.3), c / FPS - 0.2, 0.8)
    add(pop(), c / FPS + 0.2, 1)
add(riser(1.2), 1.8, 1)
add(riser(1.2), 40.8, 1)
add(kick(1.3) + 0, 42.0)

mix = np.stack([L, Rr], 1)
mix = np.tanh(mix * 1.1 / (np.abs(mix).max() * 0.55 + 1e-9)) * 0.9
fade = np.ones(N); fn = int(1.2 * SR); fade[-fn:] = np.linspace(1, 0, fn) ** 1.6
mix *= fade[:, None]
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
