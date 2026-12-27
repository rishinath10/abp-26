"""Soundtrack for the Spoti Boost promo: an original 120 BPM sport beat with sound effects on
the cuts, synthesised from scratch (no samples, no licences needed).
usage: python3 audio.py out.wav [length_seconds]"""
import sys, wave
import numpy as np

SR = 44100
LEN = float(sys.argv[2]) if len(sys.argv) > 2 else 15.0
N = int(SR * LEN)
L = np.zeros(N); Rr = np.zeros(N)
rng = np.random.default_rng(3)
BEAT = 0.5

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    L[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan)); Rr[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))

def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def filt(x, lo, hi):  # band-pass by FFT mask
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))

def sweep_noise(dur, f0, f1, q=0.35):
    """Noise through a band that glides from f0 to f1 (overlap-added windows, so no steps)."""
    n = int(dur * SR); ch = 2048; hop = ch // 2
    src = rng.standard_normal(n + ch); out = np.zeros(n + ch); win = np.hanning(ch)
    f = np.fft.rfftfreq(ch, 1 / SR)
    for s0 in range(0, n, hop):
        fc = f0 * (f1 / f0) ** (s0 / n)
        X = np.fft.rfft(src[s0:s0 + ch] * win)
        X *= np.exp(-0.5 * ((f - fc) / (fc * q)) ** 2)   # soft band, no brick-wall ringing
        out[s0:s0 + ch] += np.fft.irfft(X, ch) * win
    out = out[:n]
    return out / (np.abs(out).max() + 1e-9)

def kick(gain=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env(n, 0.001, 0.22) + 0.3 * filt(rng.standard_normal(n), 1500, 6000) * env(n, 0.0005, 0.006)
    return np.tanh(s * 1.6) * gain

def clap():
    n = int(0.3 * SR); s = filt(rng.standard_normal(n), 900, 5000)
    e = np.zeros(n)
    for o in (0, 0.011, 0.022):
        i = int(o * SR); e[i:] += env(n - i, 0.0005, 0.012 if o < 0.02 else 0.11)
    return s * e * 0.8

def hat(open_=False):
    n = int((0.22 if open_ else 0.06) * SR)
    return filt(rng.standard_normal(n), 7000, 14000) * env(n, 0.0005, 0.045 if open_ else 0.012) * 0.3

def saw(freq, dur):
    t = np.arange(int(dur * SR)) / SR
    return 2 * ((t * freq) % 1) - 1

def bass(freq, dur):
    n = int(dur * SR); s = saw(freq, dur) + 0.5 * np.sin(2 * np.pi * freq * np.arange(n) / SR)
    s = filt(s, 30, 380 + 300 * 1)
    return s * env(n, 0.004, dur * 0.7) * 0.55

def stab(freqs, dur=0.22):
    n = int(dur * SR); s = sum(saw(f, dur) + saw(f * 1.005, dur) for f in freqs)
    return filt(s, 200, 4500) * env(n, 0.003, 0.09) * 0.12

def impact(gain=1.0):
    n = int(1.6 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (38 + 60 * np.exp(-t * 6)) * t) * env(n, 0.002, 0.6)
    crash = filt(rng.standard_normal(n), 3000, 12000) * env(n, 0.001, 0.32) * 0.22
    boom = filt(rng.standard_normal(n), 60, 600) * env(n, 0.001, 0.25) * 0.6
    return np.tanh((sub + crash + boom) * 1.4) * gain

def splash():
    n = int(1.3 * SR)
    body = sweep_noise(1.3, 1800, 500, 0.6) * env(n, 0.005, 0.35) * 0.6
    for _ in range(40):  # droplets
        i = rng.integers(int(0.05 * SR), n - 4000); f = rng.uniform(900, 2600); m = 3000; tt = np.arange(m) / SR
        body[i:i + m] += np.sin(2 * np.pi * f * (1 + tt * 6) * tt) * np.exp(-tt * 70) * 0.25
    return body

def crack_pssht():
    n = int(0.9 * SR)
    click = np.zeros(n); m = int(0.012 * SR); click[:m] = filt(rng.standard_normal(m), 1500, 9000) * np.linspace(1, 0, m) * 1.4
    hiss = filt(rng.standard_normal(n), 3000, 10000) * np.minimum(np.arange(n) / (0.02 * SR), 1) * np.exp(-np.arange(n) / (0.35 * SR)) * 0.55
    return click + np.concatenate([np.zeros(int(0.03 * SR)), hiss])[:n]

def whoosh(dur=0.45, up=True):
    n = int(dur * SR); s = sweep_noise(dur, 300 if up else 3000, 3000 if up else 300, 0.5)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return s * e * 0.5

def riser(dur):
    n = int(dur * SR); s = sweep_noise(dur, 400, 7000, 0.3) * np.linspace(0, 1, n) ** 2 * 0.45
    t = np.arange(n) / SR
    s += saw(1, dur) * 0  # keep shape simple
    return s + np.sin(2 * np.pi * (200 * (1 + 3 * t / dur)) * t) * np.linspace(0, 1, n) ** 3 * 0.12

def fizz(dur):
    n = int(dur * SR); s = filt(rng.standard_normal(n), 4000, 12000) * 0.025
    pops = np.zeros(n); idx = rng.integers(0, n - 200, 900); pops[idx] = rng.uniform(0.2, 0.6, len(idx))
    return s + filt(pops, 2500, 12000) * 0.5

# ---- arrangement ----
A1, F1, C2, G1 = 55.0, 43.65, 65.41, 49.0
prog = [A1, F1, C2, G1]
chords = {A1: [220, 261.6, 329.6], F1: [174.6, 220, 261.6], C2: [261.6, 329.6, 392], G1: [196, 246.9, 293.7]}

add(impact(1.0), 0.25); add(splash(), 0.22, 0.9)
t = 0.5
while t < LEN - 0.01:
    beat = int(round(t / BEAT))
    breakdown = 2.0 <= t < 4.5           # close-ups: lighter groove
    final = t >= 14.5
    if not final:
        add(kick(0.6 if breakdown else 1.0), t)
        if beat % 2 == 0 and t >= 1.0: add(clap(), t, 0.7 if breakdown else 1.0)
        for h in (0, 0.25):
            if t + h < 14.5: add(hat(open_=(h == 0.25 and not breakdown)), t + h, 0.7, pan=0.3 if h else -0.3)
        bar = int(t // 2) % 4; root = prog[bar]
        add(bass(root, 0.24), t + 0.25, 0.8 if breakdown else 1.0)
        add(bass(root * 2, 0.12), t + 0.375, 0.5)
        if 5.0 <= t < 12.0 or t >= 12.0:
            add(stab(chords[root]), t + 0.25, 1.0, pan=-0.2)
    t += BEAT

add(fizz(2.6), 2.0, 1.0)
add(crack_pssht(), 3.55, 1.0)
add(riser(1.0), 4.0, 1.0)
for c in (5.0, 6.0, 7.0, 8.0): add(whoosh(0.4), c - 0.12, 0.9, pan=(-0.5 if int(c) % 2 else 0.5))
add(impact(0.7), 5.0)
add(riser(2.0), 7.0, 0.6)
add(impact(0.8), 9.0); add(whoosh(0.6), 8.8, 0.8)
add(riser(1.0), 11.0, 1.0)
add(impact(1.0), 12.0); add(crack_pssht(), 12.05, 0.7)
add(impact(0.9), 14.5)

# gentle bus compression (tanh) and fade-out
mix = np.stack([L, Rr], 1)
mix = np.tanh(mix * 1.1 / (np.abs(mix).max() * 0.55 + 1e-9)) * 0.9
fade = np.ones(N); fn = int(0.35 * SR); fade[-fn:] = np.linspace(1, 0, fn)
mix *= fade[:, None]
pcm = (mix * 32767).astype('<i2')
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', sys.argv[1], LEN, 's')
