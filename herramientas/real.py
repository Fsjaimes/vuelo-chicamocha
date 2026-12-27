"""Relieve real del cañón a partir de Copernicus DEM GLO-30 y OpenStreetMap.
  python real.py base   datos salida   -> base.f32 y trazos.json
  python real.py cierra datos salida   -> altura.f32 (río, vía, puente y pueblo) y meta.json
Mundo: 1 unidad = 90,9 m en planta y 75 m en altura (exageración vertical de 1,21)."""
import json, sys
import numpy as np, tifffile
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, minimum_filter
from scipy.spatial import cKDTree

NX, NZ, AN, FO = 1536, 1152, 264., 198.
LAT0, LON0, KX, KZ, ALTO = 6.785, -73.025, 1215.9, 1216.6, 75.
paso, datos, sal = sys.argv[1:4]
mundo = lambda lat, lon: ((lon - LON0) * KX, -(lat - LAT0) * KZ)
ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
X, Z = np.meshgrid(((np.arange(NX) + .5) / NX - .5) * AN, ((np.arange(NZ) + .5) / NZ - .5) * FO)
rej = np.stack([X.ravel(), Z.ravel()], 1)

def lee():
    t = np.concatenate([tifffile.imread(f"{datos}/Copernicus_DSM_COG_10_N06_00_W{w}_00_DEM.tif") for w in ("074", "073")], 1)
    return t[400:1200, 3000:4100].astype(float), 400, 3000   # filas desde 7° N, columnas desde 74° O
def toma(t, f0, c0, x, z):
    lat, lon = LAT0 - z / KZ, LON0 + x / KX
    return map_coordinates(t, [(7 - lat) * 3600 - f0, (lon + 74) * 3600 - c0], order=3, mode="nearest")
def reparte(p, d):
    p = np.asarray(p, float); l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; ok = np.r_[True, np.diff(l) > 1e-6]; p, l = p[ok], l[ok]
    s = np.linspace(0, l[-1], max(2, int(l[-1] / d))); return np.stack([np.interp(s, l, p[:, k]) for k in (0, 1)], 1)
def dentro(p, m=1.): return (np.abs(p[:, 0]) < AN / 2 + m) & (np.abs(p[:, 1]) < FO / 2 + m)

if paso == "base":
    osm = {e["id"]: e for e in json.load(open("lugares-osm.json"))["elements"]}
    linea = lambda i: [mundo(q["lat"], q["lon"]) for q in osm[i]["geometry"]]
    dem = lee()
    # el río, en el sentido del agua: de Cepitá a Jordán
    r = reparte(sum((linea(i) for i in (244467406, 1422165366, 1422165365, 1422162620, 1422162619)), []), .3)
    r = r[dentro(r, 3)]; r = gaussian_filter1d(r, 2, axis=0, mode="nearest")
    bajo = minimum_filter(dem[0], 3); niv = map_coordinates(bajo, [(7 - (LAT0 - r[:, 1] / KZ)) * 3600 - dem[1], ((LON0 + r[:, 0] / KX) + 74) * 3600 - dem[2]], order=1)
    niv = gaussian_filter1d(np.minimum.accumulate(niv), 12, mode="nearest")
    print("río", len(r), "puntos; baja de", round(niv[0]), "a", round(niv[-1]), "m")
    # las alturas se miden desde el nivel del río más cercano, que así queda en y = 0
    g = 33, 44; gz, gx = np.meshgrid(np.linspace(-FO / 2, FO / 2, g[0]), np.linspace(-AN / 2, AN / 2, g[1]), indexing="ij")
    d2 = (gx[..., None] - r[:, 0]) ** 2 + (gz[..., None] - r[:, 1]) ** 2; w = 1 / (d2 + 6) ** 1.5; N = (w * niv).sum(-1) / w.sum(-1)
    B = map_coordinates(N, [(Z + FO / 2) / FO * (g[0] - 1), (X + AN / 2) / AN * (g[1] - 1)], order=1)
    h = (toma(*dem, X, Z) - gaussian_filter(B, 6)) / ALTO
    h.astype(np.float32).tofile(f"{sal}/base.f32")
    def vias(sel): return [q for e in osm.values() if sel(e["tags"]) for q in [reparte([mundo(a["lat"], a["lon"]) for a in e["geometry"]], .25)] if dentro(q).any()]
    asfalto = vias(lambda t: t.get("highway") == "trunk"); tierra = vias(lambda t: t.get("highway") in ("unclassified", "tertiary", "secondary"))
    R = lambda p: np.round(np.asarray(p), 2).tolist()
    json.dump({"rio": R(r), "via": [R(p[dentro(p)]) for p in asfalto], "tierra": [R(p[dentro(p)]) for p in tierra if dentro(p).sum() > 1], "puente": R(linea(166077833)), "cable": R(linea(1000874771)), "nivel": {"nx": g[1], "nz": g[0], "v": np.round(N).astype(int).ravel().tolist()}}, open(f"{sal}/trazos.json", "w"))
    print("altura", h.min(), h.max())
else:
    T = json.load(open(f"{sal}/trazos.json")); h = np.fromfile(f"{sal}/erosion.f32", np.float32).reshape(NZ, NX).astype(float); base = np.fromfile(f"{sal}/base.f32", np.float32).reshape(NZ, NX)
    print("diferencia media con los datos: %.1f m" % (np.abs(h - base).mean() * ALTO))
    en = lambda a, p: map_coordinates(a, [(p[:, 1] / FO + .5) * NZ - .5, (p[:, 0] / AN + .5) * NX - .5], order=1, mode="nearest")
    mez = lambda a, b, t: a + (b - a) * t
    rng = np.random.default_rng(3); ruido = gaussian_filter(rng.random((NZ, NX)), 3); ruido = (ruido - .5) / ruido.std()
    # la vía: un perfil suave tallado en la ladera
    for p in T["via"] + T["tierra"]:
        p = np.array(p)
        if len(p) < 4: continue
        y = np.maximum(gaussian_filter1d(en(h, p), 5, mode="nearest"), .45)
        d, i = cKDTree(p).query(rej, distance_upper_bound=.8); ok = np.isfinite(d); w = 1 - ss(.16, .75, d[ok]); v = h.ravel(); v[ok] = mez(v[ok], y[i[ok]], w); h = v.reshape(NZ, NX)
    # terraza de Cepitá
    px, pz = mundo(6.7531, -72.9734); m = np.hypot(X - px, Z - pz) < 3; yp = max(.75, float(np.median(h[m]))); print("Cepitá a", round(yp, 2), "sobre el río; desnivel real", h[m].min(), h[m].max())
    h = mez(h, yp + .02 * ruido, 1 - ss(3.7, 6.5, np.hypot(X - px, Z - pz)))
    # playa y lecho
    d, _ = cKDTree(np.array(T["rio"])).query(rej); d = d.reshape(NZ, NX)
    h = mez(.17 + .03 * ruido + .25 * np.maximum(d - 1, 0), h, ss(.9, 2.3, d)); h = np.where(d > 1.2, np.maximum(h, .12), h)
    h = mez(-.3, h, ss(.42, .95, d + .06 * ruido))
    h.astype(np.float32).tofile(f"{sal}/altura.f32")
    json.dump({"nx": NX, "nz": NZ, "ancho": AN, "fondo": FO, "min": float(h.min()), "max": float(h.max()), "alto": ALTO, **{k: v if k in ("nivel", "cable", "puente") else v[::2] if k == "rio" else [p[::2] + p[-1:] for p in v] for k, v in T.items()}}, open(f"{sal}/meta.json", "w"), separators=(",", ":"))
