"""Original futuristic synth soundtrack for the Asia Big Power explainer (45 s, 120 BPM).
Synthesised from scratch: no samples, nothing to license.
usage: python3 explainer_music.py out.wav"""
import sys, wave
import numpy as np

SR = 44100; LEN = 45.0; N = int(SR * LEN); BEAT = 0.5
CUTS = [6, 13, 21, 30, 39]            # scene changes (s)
L = np.zeros(N); Rr = np.zeros(N)
rng = np.random.default_rng(5)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); Rr[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def lp(x, fc):  # soft low-pass by FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))

def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

def saw(f, dur, ph=0.0):
    t = np.arange(int(dur * SR)) / SR
    return 2 * ((t * f + ph) % 1) - 1

def kick(g=1.0):
    n = int(0.4 * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(48 + 120 * np.exp(-t * 30)) / SR
    return np.tanh(np.sin(ph) * env(n, 0.001, 0.2) * 1.8) * g

def snare():
    n = int(0.25 * SR)
    return bp(rng.standard_normal(n), 1200, 7000) * env(n, 0.001, 0.07) * 0.5 + np.sin(2 * np.pi * 190 * np.arange(n) / SR) * env(n, 0.001, 0.05) * 0.3

def hat():
    n = int(0.05 * SR)
    return bp(rng.standard_normal(n), 8000, 15000) * env(n, 0.0005, 0.012) * 0.22

def pad(freqs, dur):
    n = int(dur * SR); s = np.zeros(n)
    for f in freqs:
        for det in (-0.006, 0, 0.007): s += saw(f * (1 + det), dur, rng.random())
    s = lp(s, 1400) * 0.05
    e = np.minimum(np.arange(n) / (0.4 * SR), 1) * np.minimum((n - np.arange(n)) / (0.4 * SR), 1)
    return s * e

def pluck(f, dur=0.2):
    n = int(dur * SR)
    return lp(saw(f, dur) + 0.5 * saw(f * 2.003, dur), 3500) * env(n, 0.002, 0.08) * 0.12

def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = lp(saw(f, dur), 500) * 0.4 + np.sin(2 * np.pi * f * t) * 0.5
    return s * env(n, 0.004, dur * 0.8) * 0.6

def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    noise = bp(rng.standard_normal(n), 2000, 12000) * k ** 2 * 0.25
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1800 * k ** 2) / SR) * k ** 3 * 0.12
    return noise + tone

def impact(g=1.0):
    n = int(2.0 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (35 + 70 * np.exp(-t * 5)) * t) * env(n, 0.002, 0.7)
    air = bp(rng.standard_normal(n), 2500, 11000) * env(n, 0.001, 0.4) * 0.18
    return np.tanh((sub + air) * 1.3) * g

def powerup(dur=1.6):  # the boot-up sweep
    n = int(dur * SR); t = np.arange(n) / SR; k = t / dur
    s = np.sin(2 * np.pi * np.cumsum(60 + 900 * k ** 2.5) / SR) * (0.2 + 0.5 * k)
    return s * np.minimum((n - np.arange(n)) / (0.05 * SR), 1) * 0.35

def blip(f=1800):
    n = int(0.06 * SR); return np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.001, 0.02) * 0.15

# Am - F - C - G, one chord per bar (2 s)
prog = [(55.0, [220, 261.6, 329.6]), (43.65, [174.6, 220, 261.6]), (65.41, [196, 261.6, 329.6]), (49.0, [196, 246.9, 293.7])]

add(powerup(), 0.0)
for k in range(8): add(blip(1500 + 300 * (k % 3)), 0.15 + k * 0.12, 1, pan=0.4 * ((-1) ** k))  # boot-up data chirps
for bar in range(int(LEN // 2) + 1):
    t0 = bar * 2.0
    if t0 >= LEN - 0.1: break
    root, chord = prog[bar % 4]
    add(pad(chord, 2.05), t0, 1.0 if t0 >= 1.5 else 0.6)
    for s16 in range(16):  # 16th-note arpeggio from 6 s
        t = t0 + s16 * 0.125
        if 6 <= t < LEN - 1.0:
            f = chord[s16 % 3] * (2 if s16 % 4 == 3 else 1)
            add(pluck(f), t, 0.9 if s16 % 4 == 0 else 0.6, pan=(-0.35 if s16 % 2 else 0.35))
    for b in range(4):  # drums and bass from 6 s
        t = t0 + b * BEAT
        if 6 <= t < LEN - 1.0:
            add(kick(), t)
            add(bass(root, 0.22), t + 0.25)
            if b % 2 == 1: add(snare(), t, 0.8)
            add(hat(), t + 0.25, 1, pan=0.3)
        elif 2 <= t < 6 and b % 2 == 0:
            add(kick(0.5), t)  # soft heartbeat during the boot-up
for c in CUTS:
    add(riser(1.5), c - 1.5, 0.9)
    add(impact(0.8), c)
add(riser(1.4), 40.0, 0.8)
add(impact(1.1), 41.4)  # end-card logo hit

mix = np.stack([L, Rr], 1)
mix = np.tanh(mix * 1.2 / (np.abs(mix).max() * 0.6 + 1e-9)) * 0.88
fade = np.ones(N); fn = int(0.6 * SR); fade[-fn:] = np.linspace(1, 0, fn) ** 1.5
mix *= fade[:, None]
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[1])
