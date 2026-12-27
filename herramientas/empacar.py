"""Convierte la salida de terreno.c en las texturas que carga la web.
Uso: python3 empacar.py salida ../public/terreno (ver "npm run terreno")"""
import json, shutil, sys
import numpy as np
from PIL import Image

ent, sal = sys.argv[1:3]
m = json.load(open(f"{ent}/meta.json"))
q = np.fromfile(f"{ent}/altura.u16", np.uint16).reshape(m["nz"], m["nx"])
# 16 bits repartidos en dos canales; sin pérdida, porque un bit cambia la altura
# los 2 últimos bits (menos de 15 cm) no se notan y pesan mucho
q = q & 0xfffc
rgb = np.zeros((*q.shape, 3), np.uint8)
rgb[..., 0] = q >> 8
rgb[..., 1] = q & 255
Image.fromarray(rgb).save(f"{sal}/altura.webp", lossless=True, quality=100, method=6)
a = np.fromfile(f"{ent}/atlas.u8", np.uint8).reshape(-1, m["nx"] // 2 * 3)
Image.fromarray(a).save(f"{sal}/luz.webp", quality=80, method=6)
shutil.copy(f"{ent}/meta.json", f"{sal}/meta.json")

# grano de roca, tierra y hierba: ruido periódico, así la textura se repite sin costura
rng = np.random.default_rng(7)
N = 512
def ruido(f, sx=1, sy=1):
    g = rng.random((int(f * sy), int(f * sx)))
    y = np.arange(N) / N * g.shape[0]; x = np.arange(N) / N * g.shape[1]
    j = y.astype(int); i = x.astype(int); v = (y - j)[:, None]; u = (x - i)[None]
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); J = (j + 1) % g.shape[0]; I = (i + 1) % g.shape[1]
    return (g[j][:, i] * (1 - u) + g[j][:, I] * u) * (1 - v) + (g[J][:, i] * (1 - u) + g[J][:, I] * u) * v
def suma(f, o, **k): return sum(ruido(f * 2**n, **k) * .5**n for n in range(o))
def celdas(n):
    p = (np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1) + rng.random((n, n, 2))).reshape(-1, 2) / n
    Y, X = np.mgrid[:N, :N] / N; d1 = np.full((N, N), 9.); d2 = d1.copy()
    for a_, b_ in p:
        dx = np.abs(X - a_); dy = np.abs(Y - b_); d = np.hypot(np.minimum(dx, 1 - dx), np.minimum(dy, 1 - dy)) * n
        d2 = np.where(d < d1, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
    return d1, d2
def norm(v): lo, hi = np.percentile(v, [.5, 99.5]); return np.clip((v - lo) / (hi - lo), 0, 1)
d1, d2 = celdas(9); e1, e2 = celdas(26)
# fracturas finas, torcidas con ruido para que no parezcan escamas
wy = ((np.arange(N)[:, None] + (suma(3, 4) - 1) * 90).astype(int)) % N; wx = ((np.arange(N)[None] + (suma(4, 4) - 1) * 70).astype(int)) % N
grieta = np.clip((d2 - d1) * 3, 0, .3)[wy, wx] + np.clip((e2 - e1) * 2, 0, .18)[wy, wx]
roca = norm(suma(3, 7, sy=2.6) + suma(5, 6, sx=2.2) * .55 + grieta * .45)
tierra = norm(suma(8, 6) * .6 + np.clip(.42 - e1, 0, .4) * 1.5)
hierba = norm(suma(24, 4) + ruido(128) * .4)
Image.fromarray((np.stack([roca, tierra, hierba], -1) * 255).astype(np.uint8)).save(f"{sal}/detalle.webp", quality=92, method=6)
