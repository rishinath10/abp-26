"""Unwrap a front-on can mockup (transparent PNG/WebP) into a flat label for the 3D can.

Each image row is a slice of a cylinder: x = cx + r*sin(theta). The visible front
(-60..+60 degrees) is sampled evenly in theta, so the label comes out flat. A photo
only shows the front, so the strip is repeated three times round the can (the logo
appears three times, as on many real cans), with soft blends where the copies meet.
The label is placed in the 3D can's texture height (v 0..1 = can base .. neck).

usage: python3 unwrap.py in.webp out-base   ->  out-base.webp (2048 wide) and out-base-sm.webp
"""
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
im = im.resize((im.width * 3, im.height * 3), Image.LANCZOS)  # sample from a smoother source
a = np.asarray(im).astype(np.float32)
H, W, _ = a.shape
alpha = a[:, :, 3] > 128
rows = [np.where(alpha[y])[0] for y in range(H)]
width = np.array([(r.max() - r.min()) if len(r) else 0 for r in rows])
maxw = width.max()
top = np.where(width >= 0.88 * maxw)[0].min()      # where the shoulder widens out, at the sides
bottom = np.where(width >= 0.885 * maxw)[0].max()   # where the base starts, at the sides
# Shot from slightly above: a printed line round the can is an ellipse, lowest at the front.
# Its sag is about 8% of the can's width at the base and a little less at the top.
b_bot = 0.088 * maxw
b_top = 0.06 * maxw

TH = np.radians(60)
SW = 900                                   # strip width (one third of the can)
theta = np.linspace(-TH, TH, SW)
cos_t, sin_t = np.cos(theta), np.sin(theta)
edges = np.array([(r.min() + 1.5, r.max() - 1.5) if len(r) else (0, 0) for r in rows])
nrows = bottom - top + 1
strip = np.zeros((nrows, SW, 3), np.float32)
for i in range(nrows):
    t = i / (nrows - 1)
    ys = np.clip(top + i + (b_top + (b_bot - b_top) * t) * cos_t, 0, H - 2)
    y0 = np.floor(ys).astype(int); fy = (ys - y0)[:, None]
    xl = edges[y0, 0]; xr = edges[y0, 1]
    xs = (xl + xr) / 2 + (xr - xl) / 2 * sin_t
    x0 = np.clip(np.floor(xs).astype(int), 0, W - 2); fx = (xs - x0)[:, None]
    def px(yy):
        return a[yy, x0, :3] * (1 - fx) + a[yy, x0 + 1, :3] * fx
    strip[i] = px(y0) * (1 - fy) + px(y0 + 1) * fy

# three copies round the can, cross-faded where they meet
o = 90
w = SW - o
full = np.zeros((strip.shape[0], w * 3, 3), np.float32)
ramp = np.linspace(0, 1, o)[None, :, None]
core = strip[:, o:].copy()
core[:, -o:] = strip[:, -o:] * (1 - ramp) + strip[:, :o] * ramp  # right edge fades into the next copy's left edge
for k in range(3):
    full[:, k * w:(k + 1) * w] = core
# centre the first logo at u = 0.5 of the first copy
lab = Image.fromarray(np.clip(full, 0, 255).astype(np.uint8))

# place into the can texture: photo rows fill v = 0.055 .. 0.975, edges extended above and below
TW, TH_ = 2048, 1094
body_h = int(TH_ * (0.975 - 0.055))
lab = lab.resize((TW, body_h), Image.LANCZOS)
tex = Image.new('RGB', (TW, TH_))
y0 = int(TH_ * (1 - 0.975))
tex.paste(lab, (0, y0))
tex.paste(lab.crop((0, 0, TW, 1)).resize((TW, y0)), (0, 0))
# below the print: the label's own background colour, faded in
base = np.median(np.asarray(lab)[-12:].reshape(-1, 3), axis=0)
fill = np.tile(base, (TH_ - y0 - body_h, TW, 1)).astype(np.uint8)
tex.paste(Image.fromarray(fill), (0, y0 + body_h))
last = np.asarray(lab)[-24:].astype(np.float32)
k = np.linspace(0, 1, 24)[:, None, None]
tex.paste(Image.fromarray((last * (1 - k) + base * k).astype(np.uint8)), (0, y0 + body_h - 24))
tex.save(out + '.webp', quality=88, method=6)
tex.resize((1024, 547), Image.LANCZOS).save(out + '-sm.webp', quality=86, method=6)
print(src, 'rows', top, bottom, 'front of first logo at u =', round((SW / 2 - o) / (3 * w), 3))
