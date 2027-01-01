"""Prepara la luce fotografata del banco: python tools/genera-luce.py lab.exr Wood_Color.jpg Wood_Normal.jpg Wood_Roughness.jpg textures/
Luce: «Poly Haven» (CC0) dal pacchetto npm @pmndrs/assets, file hdri/lab.exr. Legno: Wood027 di ambientCG (CC0).
Uscita: luce-laboratorio.jpg (512×1024: quattro fasce, da nitida a del tutto diffusa), legno.jpg, legno-rilievo.jpg (r,g = normale, b = ruvidità)."""
import sys, numpy as np, OpenEXR
from PIL import Image
exr, col, nor, rou, out = sys.argv[1:6]
c = OpenEXR.File(exr).channels(); k = list(c)
a = c[k[0]].pixels if len(k) == 1 else np.stack([c[x].pixels for x in 'RGB'], -1)
a = np.clip(np.asarray(a, np.float64)[..., :3], 0., 60.); H, W, _ = a.shape
a = np.roll(a, round((.8525 - .48) * W), 1)                     # le finestre vanno dove sta la luce principale del banco
def griglia(h, w):
    t = (np.arange(h) + .5) / h * np.pi; u = (np.arange(w) + .5) / w; f = (.5 - u) * 2 * np.pi
    T, F = np.meshgrid(t, f, indexing='ij'); return np.stack([np.sin(T) * np.cos(F), np.sin(T) * np.sin(F), np.cos(T)], -1), np.sin(T)
b = a.reshape(64, H // 64, 128, W // 128, 3).mean((1, 3)); D, s = griglia(64, 128); D = D.reshape(-1, 3); I = b.reshape(-1, 3); s = s.reshape(-1); C = np.maximum(D @ D.T, 0.)
def lobo(n): w = C ** n * s; r = (w @ I) / w.sum(1, keepdims=True); r = r.reshape(64, 128, 3); r = np.concatenate([r[:, -4:], r, r[:, :4]], 1); ch = [np.asarray(Image.fromarray(r[..., i].astype(np.float32)).resize((136 * W // 128, H), Image.BICUBIC))[:, 4 * W // 128:-4 * W // 128] for i in range(3)]; return np.maximum(np.stack(ch, -1), 0)
L = [a, lobo(160), lobo(18), lobo(1)]
g = L[3].mean((0, 1)); eq = (g.mean() / g) ** .9; sc = .33 / L[3][96:160].mean()                                  # luce media sui fianchi degli oggetti; print('bilanciamento', eq, 'scala', sc)
A = np.concatenate(L) * eq * sc; A = (A / (1 + A)) ** (1 / 2.2)
Image.fromarray((A * 255 + .5).clip(0, 255).astype('uint8')).save(out + '/luce-laboratorio.jpg', quality=91, subsampling=0)
Image.open(col).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(out + '/legno.jpg', quality=86)
n = np.asarray(Image.open(nor).convert('RGB').resize((1024, 1024), Image.LANCZOS)).copy(); n[..., 2] = np.asarray(Image.open(rou).convert('L').resize((1024, 1024), Image.LANCZOS)); Image.fromarray(n).save(out + '/legno-rilievo.jpg', quality=84, subsampling=0)
