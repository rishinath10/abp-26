# Synthesised sound effects for the Tiger Power TikTok promo (no third-party samples).
import numpy as np, wave
sr = 44100
rng = np.random.default_rng(7)

def save(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    s = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(f"public/tiger/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(s.tobytes())

def onepole(x, a):  # simple low-pass
    y = np.zeros_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

# Whoosh: noise swept through a resonant band, rising then falling.
n = int(sr * 0.45); t = np.arange(n) / sr
noise = rng.standard_normal(n)
env = np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 2
lp1 = onepole(noise, 0.25); lp2 = onepole(noise, 0.06)
whoosh = (lp1 - lp2) * env * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t))
save("whoosh", whoosh)

# Can crack: sharp metallic click + pressure release hiss + fizz crackle.
n = int(sr * 1.6); t = np.arange(n) / sr
click = np.zeros(n); k = int(sr * 0.012)
click[:k] = rng.standard_normal(k) * np.exp(-np.arange(k) / (sr * 0.002))
click += np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.01) * 0.6
hiss_n = rng.standard_normal(n)
hiss = (hiss_n - onepole(hiss_n, 0.15)) * np.exp(-t / 0.18) * np.clip(t / 0.01, 0, 1)
fizz = np.zeros(n)
for _ in range(900):
    p = int(rng.uniform(0.03, 1.5) * sr); L = int(sr * 0.002)
    if p + L < n:
        fizz[p:p + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / 25) * np.exp(-(p / sr) / 0.6)
save("crack", click * 1.2 + hiss * 0.8 + fizz * 0.5)
print("ok")
