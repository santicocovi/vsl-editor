"""brand_from_assets.py IMG_OR_DIR [...] [--out palette.json] [--sheet palette.jpg]
Reads the client's brand images (logo, brand board, product mockups, screenshots of their site) and proposes the
`colors` block of client.config.json. Never invents a brand: it only measures the pixels it is given.

How it picks:
- k-means (k=8) on the non-transparent, non-near-white/near-black pixels of every image (white/black are kept apart:
  the system already uses them for captions and the card ink);
- the most saturated frequent colour -> `key` (the big highlighted word, ref2 yellow role);
- a second, hue-distant colour -> `gold` (secondary accent); a red-ish one if present -> `red` (strikes), else keep #E80004;
- contrast of key on the dark scrim (#000 at 60 %) and on the light card is printed: key must read on video (>= 4.5:1).
Output: JSON with the proposal + all swatches, and a contact sheet so a human can check it before it goes in the config."""
import sys, json, os, colorsys
import numpy as np, cv2

args = sys.argv[1:]
out = args[args.index("--out") + 1] if "--out" in args else None
sheet = args[args.index("--sheet") + 1] if "--sheet" in args else None
paths = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or args[i - 1] not in ("--out", "--sheet"))]
files = []
for p in paths:
    if os.path.isdir(p):
        files += [os.path.join(p, f) for f in sorted(os.listdir(p)) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))]
    else:
        files.append(p)
if not files: sys.exit("no images")

px = []
for f in files:
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im is None: continue
    if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGRA)
    if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
    s = 400 / max(im.shape[:2]); im = cv2.resize(im, None, fx=min(1, s), fy=min(1, s), interpolation=cv2.INTER_AREA)
    a = im[..., 3].reshape(-1); rgb = im[..., 2::-1].reshape(-1, 3)
    px.append(rgb[a > 200])
P = np.concatenate(px).astype(np.float32)
lum = P.mean(1); chroma = P.max(1) - P.min(1)
col = P[(chroma > 40) & (lum > 25) & (lum < 240)]
if len(col) < 200: sys.exit("almost no colour in these images (logo only black/white?): keep the default palette and tell the user")
K = min(8, max(2, len(col) // 500))
_, lab, cen = cv2.kmeans(col, K, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5), 4, cv2.KMEANS_PP_CENTERS)
cnt = np.bincount(lab.ravel(), minlength=K) / len(col)
hexc = lambda c: "#%02X%02X%02X" % tuple(int(round(v)) for v in c)
def hsv(c): return colorsys.rgb_to_hsv(*(np.array(c) / 255))
def lumi(c):
    c = np.array(c) / 255; c = np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def contrast(a, b): la, lb = sorted([lumi(a), lumi(b)], reverse=True); return (la + 0.05) / (lb + 0.05)
sw = sorted([{"hex": hexc(c), "share": round(float(s), 3), "sat": round(float(hsv(c)[1]), 2), "hue": int(round(float(hsv(c)[0]) * 360))} for c, s in zip(cen, cnt)], key=lambda d: -d["share"])
score = lambda d: d["share"] * (0.3 + d["sat"])
key = max(sw, key=score)
hd = lambda a, b: min(abs(a - b), 360 - abs(a - b))
rest = [d for d in sw if d is not key and hd(d["hue"], key["hue"]) > 30]
gold = max(rest, key=score) if rest else key
reds = [d for d in sw if (d["hue"] < 15 or d["hue"] > 345) and d["sat"] > 0.6]
red = reds[0]["hex"] if reds else "#E80004"
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
scrim = [int(255 * 0.0)] * 3; card = [225, 223, 219]
prop = {"key": key["hex"], "gold": gold["hex"], "red": red}
report = {"files": files, "proposal": prop,
          "contrast": {"key_on_dark_scrim": round(float(contrast(rgb(key["hex"]), scrim)), 2), "key_on_light_card": round(float(contrast(rgb(key["hex"]), card)), 2)},
          "swatches": sw,
          "notes": ["key on dark scrim must be >= 4.5; on the light card the system draws key words with a dark outline/shadow",
                    "white, black, card greys stay as in the template (captions / cards)",
                    "confirm with the user before writing client.config.json"]}
print(json.dumps(report, indent=1))
if out: json.dump(report, open(out, "w"), indent=1)
if sheet:
    W = 140; img = np.full((W + 40, W * len(sw), 3), 255, np.uint8)
    for i, d in enumerate(sw):
        c = rgb(d["hex"])[::-1]; img[:W, i * W:(i + 1) * W] = c
        tag = "KEY" if d is key else "GOLD" if d is gold else ""
        cv2.putText(img, f'{d["hex"]} {d["share"]:.0%} {tag}', (i * W + 4, W + 26), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (0, 0, 0), 1)
    cv2.imwrite(sheet, img)
