#!/usr/bin/env python3
"""Prépare une photo pour « l'objectif » (mise au point en direct).

  python3 preparer-photo.py <image> <nom> <largeur max> [--sujet] [--lumieres N]

Fabrique dans ../scenes/ :
  <nom>.webp         la photo
  <nom>-prof.webp    la carte de profondeur (blanc = proche)
  <nom>-sujet.webp   la découpe des personnes (avec --sujet)
  <nom>.json         les points de lumière (ronds de bokeh) et la taille

Modèles libres, à télécharger à côté dans modeles/ (jamais publiés) :
  depth.onnx     Depth Anything V2 Small (Apache 2.0)
  birefnet.onnx  BiRefNet portrait (MIT)
"""
import sys, os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
import onnxruntime as ort
ort.set_default_logger_severity(4)
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "..", "scenes")
MOD = os.environ.get("MODELES", os.path.join(ICI, "modeles"))
MOY, ECT = np.array([.485, .456, .406], np.float32), np.array([.229, .224, .225], np.float32)

def norme(im, l, h): return ((np.asarray(im.resize((l, h), Image.BICUBIC), np.float32) / 255 - MOY) / ECT).transpose(2, 0, 1)[None]

def profondeur(im, grand=1036):
    k = grand / max(im.size); l, h = (max(14, round(v * k / 14) * 14) for v in im.size)
    d = ort.InferenceSession(f"{MOD}/depth.onnx", providers=["CPUExecutionProvider"]).run(None, {"pixel_values": norme(im, l, h)})[0][0]
    a, b = np.percentile(d, .4), np.percentile(d, 99.6)
    d = np.clip((d - a) / (b - a), 0, 1)
    # bords francs : un contour doit passer d'un coup du sujet au fond, sinon un liseré net apparaît au milieu du flou
    for _ in range(3):
        mi, ma = nd.minimum_filter(d, 7), nd.maximum_filter(d, 7); e = ma - mi
        t = np.where(e > 1e-4, (d - mi) / np.maximum(e, 1e-4), 0.5); t = np.clip((t - .3) / .4, 0, 1); t = t * t * (3 - 2 * t)
        f = np.clip((e - .05) / .08, 0, 1); d = d * (1 - f) + (mi + e * t) * f
    return d

def sujet(im):
    d = ort.InferenceSession(f"{MOD}/birefnet.onnx", providers=["CPUExecutionProvider"]).run(None, {"input_image": norme(im, 1024, 1024)})[0][0, 0]
    return 1 / (1 + np.exp(-d)) if d.min() < -.01 or d.max() > 1.01 else d

def lumieres(im, d, n, m=None):
    """Les points les plus brillants, bien répartis : [x, y, r, v, b, profondeur, force]."""
    l = 1400; h = round(l * im.height / im.width); a = np.asarray(im.resize((l, h), Image.LANCZOS), np.float32) / 255
    lin = a ** 2.2; L = lin @ np.array([.3, .55, .15], np.float32); fond = nd.gaussian_filter(L, 16); p = nd.gaussian_filter(L, 1.2) - fond
    pts = []; pic = p == nd.maximum_filter(p, 13); ys, xs = np.nonzero(pic & (p > .05)); o = np.argsort(-p[ys, xs]); pris = np.zeros((h // 20 + 2, l // 20 + 2), int)
    for i in o:
        y, x = ys[i], xs[i]
        if m is not None and m[int(y / h * (m.shape[0] - 1)), int(x / l * (m.shape[1] - 1))] > .35: continue   # pas sur les gens
        if pris[y // 20, x // 20] >= 1: continue
        pris[y // 20, x // 20] += 1
        z = a[max(0, y - 4):y + 5, max(0, x - 4):x + 5].reshape(-1, 3); c = z.mean(0); c = c / max(c.max(), .01)
        dy, dx = int(y / h * (d.shape[0] - 1)), int(x / l * (d.shape[1] - 1))
        pts.append([round(x / l, 4), round(y / h, 4), *(round(float(v), 2) for v in c), round(float(d[dy, dx]), 2), round(float(min(1, p[y, x] * 1.6)), 2)])
        if len(pts) >= n: break
    return pts

src, nom, large = sys.argv[1], sys.argv[2], int(sys.argv[3]); opt = sys.argv[4:]
im = Image.open(src); im = im.convert("RGB")
if im.width > large: im = im.resize((large, round(im.height * large / im.width)), Image.LANCZOS)
os.makedirs(SORTIE, exist_ok=True); im.save(f"{SORTIE}/{nom}.webp", quality=80, method=6)
d = profondeur(im); lp = 1100 if im.width >= im.height else 760
Image.fromarray((d * 255).astype(np.uint8)).resize((lp, round(lp * im.height / im.width)), Image.BICUBIC).save(f"{SORTIE}/{nom}-prof.webp", quality=86, method=6)
m = nd.maximum_filter(np.clip(sujet(im), 0, 1), 9) if "--sujet" in opt else None
if m is not None: Image.fromarray((nd.minimum_filter(m, 9) * 255).astype(np.uint8)).resize((lp, round(lp * im.height / im.width)), Image.BICUBIC).save(f"{SORTIE}/{nom}-sujet.webp", quality=80, method=6)
n = int(opt[opt.index("--lumieres") + 1]) if "--lumieres" in opt else 0
json.dump({"l": im.width, "h": im.height, "lumieres": lumieres(im, d, n, m) if n else []}, open(f"{SORTIE}/{nom}.json", "w"), separators=(",", ":"))
print(nom, im.size, [f"{f} {os.path.getsize(os.path.join(SORTIE, f)) // 1024}Ko" for f in sorted(os.listdir(SORTIE)) if f.startswith(nom + ".") or f.startswith(nom + "-")])
