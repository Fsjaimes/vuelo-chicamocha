import * as T from 'three'
import { comun } from './glsl'
import { CARPINTERIA, DENTRO, FAROL, FIJO, HOJA, LAJA, MATE, MURO, PIEDRA, TEJA, VENTANA, barra, caja, follaje, pinta, une } from './piezas'
import type { Relieve } from './relieve'
import { TAU, V, azar } from './util'

/** Piezas que comparten el pueblo, el parque y las estaciones. Las fachadas miran a +z y se apoyan en y = 0. */
type G = T.BufferGeometry
export const BARRO = '#a9573a', VIGA = '#4a2c20', CAL = '#efe7d6'
export const poligono = (v: number[][], tono: string, tipo: number) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return pinta(g, tono, tipo) }
export const cuadro = (a: number[], b: number[], c: number[], d: number[]) => [a, b, c, a, c, d]
export const bola = (x: number, y: number, z: number, a: number, b: number, c: number, tono: string, tipo = MATE, n = 10) => pinta(new T.SphereGeometry(1, n, Math.max(4, Math.round(n * 0.7))).scale(a, b, c).translate(x, y, z), tono, tipo)
export const disco = (x: number, y: number, z: number, r: number, h: number, tono: string, tipo = MATE, n = 20) => pinta(new T.CylinderGeometry(r, r, h, n).translate(x, y, z), tono, tipo)

/** Tubo que sigue una fila de puntos, sin torcerse: cables, toboganes y mangueras. */
export function manguera(p: T.Vector3[], r: number, lados: number, tono: string, tipo = MATE) {
  const v: number[] = [], nn: number[] = [], t = V(), a = V(), b = V(), aro = p.map((q, i) => {
    t.copy(p[Math.min(p.length - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize(); a.set(t.z, 0, -t.x).normalize(); b.crossVectors(t, a)
    return Array.from({ length: lados + 1 }, (_, k) => { const g = k / lados * TAU, n = a.clone().multiplyScalar(Math.cos(g)).addScaledVector(b, Math.sin(g)); return { n, p: q.clone().addScaledVector(n, r) } })
  })
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < lados; k++) for (const o of [aro[i][k], aro[i + 1][k], aro[i + 1][k + 1], aro[i][k], aro[i + 1][k + 1], aro[i][k + 1]]) { v.push(o.p.x, o.p.y, o.p.z); nn.push(o.n.x, o.n.y, o.n.z) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3))
  return pinta(g, tono, tipo)
}

/** Tejado a dos aguas con alero, caballete y canes de madera. */
export function techo(w: number, y: number, h: number, d: number, tono = BARRO) {
  const a = w / 2, b = d / 2, i = 0.018, l: G[] = []
  l.push(poligono([...cuadro([-a, y, -b], [a, y, -b], [a, y + h, 0], [-a, y + h, 0]), ...cuadro([-a, y, b], [-a, y + h, 0], [a, y + h, 0], [a, y, b])], tono, TEJA))
  l.push(poligono([...cuadro([-a, y - i, -b], [-a, y + h - i, 0], [a, y + h - i, 0], [a, y - i, -b]), ...cuadro([-a, y - i, b], [a, y - i, b], [a, y + h - i, 0], [-a, y + h - i, 0])], '#6a4230', FIJO))
  // cantos del alero y de los costados
  for (const s of [-1, 1]) {
    l.push(poligono(cuadro([-a, y - i, s * b], [a, y - i, s * b], [a, y, s * b], [-a, y, s * b]), '#8a4630', FIJO))
    for (const x of [-a, a]) l.push(poligono(cuadro([x, y - i, s * b], [x, y, s * b], [x, y + h, 0], [x, y + h - i, 0]), '#8a4630', FIJO))
    const n = Math.round(w / 0.062), g = Math.atan2(h, b)
    for (let k = 0; k <= n; k++) l.push(caja(0, 0, 0, 0.011, 0.014, 0.075, VIGA, FIJO).rotateX(s * g).translate((k / n - 0.5) * (w - 0.03), y - i - 0.008 + 0.036 * h / b, s * (b - 0.036)))
  }
  l.push(barra(V(-a, y + h, 0), V(a, y + h, 0), 0.013, 0.013, '#b9674a', 7))
  return une(l)
}
/** Tejado a cuatro aguas. */
export function techo4(w: number, y: number, h: number, d: number, tono = BARRO, abajo = '#8a6a48') {
  const a = w / 2, b = d / 2, c = Math.max(0, b - a), e = Math.max(0, a - b), l: G[] = []
  const p = [[-a, y, -b], [a, y, -b], [a, y, b], [-a, y, b]], q = c > 0 ? [[0, y + h, -c], [0, y + h, -c], [0, y + h, c], [0, y + h, c]] : [[-e, y + h, 0], [e, y + h, 0], [e, y + h, 0], [-e, y + h, 0]]
  for (const [baja, t, k] of [[0, tono, TEJA], [0.02, abajo, DENTRO]] as const) { const f = (o: number[]) => [o[0], o[1] - baja, o[2]]; const v: number[][] = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, s = cuadro(f(p[i]), f(q[i]), f(q[j]), f(p[j])); v.push(...(baja ? s.reverse() : s)) } l.push(poligono(v, t, k)) }
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; l.push(poligono(cuadro([p[i][0], y - 0.02, p[i][2]], [p[j][0], y - 0.02, p[j][2]], p[j], p[i]), '#8a4630', FIJO), barra(V(...p[i] as [number, number, number]), V(...q[i] as [number, number, number]), 0.014, 0.014, '#b9674a', 6)) }
  l.push(barra(V(...q[0] as [number, number, number]), V(...q[2] as [number, number, number]), 0.015, 0.015, '#b9674a', 6))
  return une(l)
}

/** Color de la madera: si no se da, cada copia elige el suyo. */
type Madera = string | undefined
const obra = (l: G[], madera: Madera) => (x: number, y: number, z: number, w: number, h: number, d: number, luz = 1) => l.push(madera ? caja(x, y, z, w, h, d, new T.Color(madera).multiplyScalar(luz), FIJO) : caja(x, y, z, w, h, d, new T.Color(luz, luz, luz), CARPINTERIA))

/** Puerta de dos hojas con tableros, marco y umbral. z es la cara de la pared y s hacia dónde mira. */
export function puerta(l: G[], x: number, y: number, z: number, s: number, w: number, h: number, madera?: Madera) {
  const c = obra(l, madera), m = 0.012
  for (const k of [-1, 1]) {
    c(x + k * (w / 2 + m / 2), y + h / 2, z + s * 0.006, m, h, 0.016, 0.75); c(x + k * w / 4, y + h / 2, z + s * 0.003, w / 2 - 0.003, h, 0.01)
    for (const q of [0.27, 0.72]) c(x + k * w / 4, y + h * q, z + s * 0.009, w * 0.33, h * 0.34, 0.006, 1.35)
  }
  c(x, y + h + m / 2, z + s * 0.006, w + m * 2, m, 0.018, 0.75); l.push(caja(x, y - 0.006, z + s * 0.018, w + 0.05, 0.02, 0.045, '#a59a88', FIJO))
}
/** Ventana de reja: repisa, balaustres y dos postigos abiertos. */
export function ventana(l: G[], x: number, y: number, z: number, s: number, w: number, h: number, madera?: Madera, postigos = true) {
  const c = obra(l, madera), m = 0.01
  l.push(caja(x, y, z + s * 0.002, w, h, 0.006, '#33251f', VENTANA))
  for (const k of [-1, 1]) { c(x + k * (w / 2 + m / 2), y, z + s * 0.008, m, h, 0.018, 0.8); c(x, y + k * (h / 2 + m / 2), z + s * (k < 0 ? 0.014 : 0.01), w + 0.04, m * (k < 0 ? 1.3 : 1), k < 0 ? 0.034 : 0.026, 0.8) }
  const n = Math.max(3, Math.round(w / 0.02)); for (let i = 1; i < n; i++) c(x + (i / n - 0.5) * w, y, z + s * 0.012, 0.004, h, 0.004, 0.9)
  c(x, y, z + s * 0.012, w, 0.005, 0.005, 0.9)
  if (postigos) for (const k of [-1, 1]) l.push(...((g: G[]) => { const q = obra(g, madera); q(0, 0, 0, w * 0.46, h * 0.96, 0.007); for (const v of [-0.23, 0.23]) q(0, v * h, s * 0.004, w * 0.3, h * 0.34, 0.004, 1.35); return g.map(o => o.rotateY(-k * s * 0.35).translate(x + k * (w * 0.72 + 0.012), y, z + s * 0.02)) })([]))
}
/** Balcón de madera con piso, baranda de bolillos y pie derechos. */
export function balcon(l: G[], w: number, piso: number, z: number, vuelo: number, alto: number, madera?: Madera) {
  const c = obra(l, madera), f = z + vuelo
  l.push(caja(0, piso, z + vuelo / 2, w, 0.012, vuelo, '#8a5a3a', FIJO)); for (let i = 0; i < 7; i++) c((i / 6 - 0.5) * (w - 0.02), piso - 0.014, z + vuelo / 2, 0.012, 0.016, vuelo + 0.01, 0.7)
  c(0, piso + 0.085, f - 0.006, w, 0.01, 0.014); c(0, piso + 0.02, f - 0.006, w, 0.006, 0.008); for (const s of [-1, 1]) c(s * (w / 2 - 0.006), piso + 0.085, z + vuelo / 2, 0.012, 0.01, vuelo)
  const n = Math.round(w / 0.022); for (let i = 0; i <= n; i++) c((i / n - 0.5) * (w - 0.012), piso + 0.045, f - 0.006, 0.005, 0.08, 0.005, 0.9)
  for (const i of [-1, -0.33, 0.33, 1]) c(i * (w / 2 - 0.008), piso + alto / 2, f - 0.008, 0.013, alto, 0.013, 0.85)
}

export interface Casa { w: number; h: number; d: number; tono?: string; madera?: string; estilo?: 'sencilla' | 'porton' | 'balcon' | 'tienda' | 'corredor'; /** alto del cimiento de piedra que baja por la ladera */ base?: number }
/** Casa de tapia pisada: muros de cal, zócalo de color, vanos de madera y tejado de barro. */
export function casa({ w, h, d, tono = CAL, madera, estilo = 'sencilla', base = 0.3 }: Casa) {
  const l: G[] = [], c = obra(l, madera), f = d / 2, dos = estilo === 'balcon', bajo = dos ? h * 0.52 : h, corre = estilo === 'corredor' ? 0.17 : 0, k = d * 0.3
  l.push(caja(0, h / 2, 0, w, h, d, tono, MURO), caja(0, -base / 2 + 0.012, corre / 2, w + 0.02, base, d + 0.02 + corre, '#9c8a74', PIEDRA))
  c(0, 0.045, 0, w + 0.007, 0.066, d + 0.007) // zócalo
  for (const s of [-1, 1]) l.push(poligono(s < 0 ? [[-w / 2, h, -f], [-w / 2, h, f], [-w / 2, h + k, 0]] : [[w / 2, h, f], [w / 2, h, -f], [w / 2, h + k, 0]], tono, MURO))
  l.push(techo(w + 0.07, h - 0.014, k + 0.02, d + 0.13))
  const alto = Math.min(0.175, bajo * 0.74), van = (x: number, y = bajo * 0.56) => ventana(l, x * w, y, f, 1, 0.078, Math.min(0.1, bajo * 0.42), madera)
  if (estilo === 'porton') { puerta(l, -0.18 * w, 0.012, f, 1, 0.15, alto * 1.06, madera); van(0.24) }
  else if (estilo === 'tienda') {
    for (const x of [-0.24, 0.24]) { puerta(l, x * w, 0.012, f, 1, 0.1, alto, madera) }
    // toldo de rayas sobre las dos puertas
    for (let i = 0; i < 10; i++) l.push(caja(0, 0, 0, w * 0.088, 0.005, 0.12, i % 2 ? '#efe6d2' : '#c4532d', FIJO).rotateX(0.5).translate((i / 9 - 0.5) * w * 0.8, h * 0.83, f + 0.055))
    for (const x of [-0.42, 0.42]) l.push(barra(V(x * w, h * 0.72, f + 0.108), V(x * w, h * 0.72, f), 0.0025, 0.0025, '#3a3230', 4))
    for (const x of [-0.06, 0.02]) l.push(caja(x * w, 0.035, f + 0.05, 0.035, 0.045, 0.035, '#8a5a3a', FIJO), bola(x * w, 0.064, f + 0.05, 0.016, 0.012, 0.016, x < 0 ? '#d8a02c' : '#c4532d', FIJO, 7))
  } else { puerta(l, 0, 0.012, f, 1, 0.095, alto, madera); van(-0.3); van(0.3) }
  if (dos) { const y = h * 0.54; for (const x of [-0.3, 0, 0.3]) puerta(l, x * w, y + 0.006, f, 1, 0.075, h * 0.34, madera); balcon(l, w * 0.96, y, f, 0.095, h - y - 0.03, madera) }
  if (corre) {
    // corredor de finca: piso, columnas y chambrana
    const z = f + corre; l.push(caja(0, 0.012, f + corre / 2, w + 0.02, 0.014, corre + 0.02, '#a5583c', FIJO))
    l.push(caja(0, 0, 0, w + 0.07, 0.012, corre + 0.12, BARRO, TEJA).rotateX(0.27).translate(0, h - 0.045, f + corre / 2 + 0.035))
    const n = 5; for (let i = 0; i <= n; i++) { const x = (i / n - 0.5) * (w - 0.03); c(x, (h - 0.07) / 2, z, 0.014, h - 0.07, 0.014); if (i < n && i !== 2) { const p = (w - 0.03) / n; c(x + p / 2, 0.075, z, p, 0.007, 0.007); c(x + p / 2, 0.03, z, p, 0.006, 0.006); for (const q of [-1, 1]) l.push(caja(0, 0, 0, Math.hypot(p, 0.045), 0.005, 0.005, madera ?? VIGA, FIJO).rotateZ(q * Math.atan2(0.045, p)).translate(x + p / 2, 0.052, z)) } }
  }
  // vanos de los costados y de atrás
  for (const s of [-1, 1]) l.push(...((g: G[]) => { ventana(g, 0, bajo * 0.56, 0, 1, 0.07, 0.085, madera, false); return g.map(o => o.rotateY(s * Math.PI / 2).translate(s * w / 2, 0, 0)) })([]))
  puerta(l, w * 0.16, 0.012, -f, -1, 0.08, alto, madera); ventana(l, -w * 0.22, bajo * 0.56, -f, -1, 0.075, 0.085, madera, false)
  return une(l)
}

/** Persona de pie, de un metro de alto en su propio espacio. bronce la vuelve estatua. */
export function persona(o: { falda?: boolean; sombrero?: boolean; brazo?: boolean; bronce?: string } = {}) {
  const l: G[] = [], b = o.bronce, piel = b ?? '#a8704c', ropa = b ?? '#ffffff', pant = b ?? '#3a4450', k = b ? MATE : FIJO
  const t = (g: G, tipo = k) => { (g.attributes.tipo.array as Float32Array).fill(tipo); l.push(g) }
  if (o.falda) t(barra(V(0, 0.1, 0), V(0, 0.56, 0), 0.17, 0.085, ropa, 9), MATE)
  for (const s of [-1, 1]) { t(barra(V(s * 0.06, 0, 0.012), V(s * 0.05, 0.5, 0), 0.036, 0.06, o.falda ? piel : pant, 6)); t(bola(s * 0.062, 0.018, 0.03, 0.036, 0.022, 0.065, b ?? '#2a2220', k, 6)) }
  t(barra(V(0, 0.46, 0), V(0, 0.8, 0), 0.09, 0.115, ropa, 8), MATE); t(bola(0, 0.79, 0, 0.118, 0.05, 0.075, ropa, MATE, 8)); t(barra(V(0, 0.8, 0), V(0, 0.88, 0), 0.034, 0.034, piel, 6)); t(bola(0, 0.93, 0, 0.058, 0.074, 0.064, piel, k, 9))
  const brazo = (s: number, codo: T.Vector3, mano: T.Vector3) => { t(barra(V(s * 0.115, 0.79, 0), codo, 0.036, 0.03, ropa, 6), MATE); t(barra(codo, mano, 0.028, 0.02, piel, 6)); t(bola(mano.x, mano.y, mano.z, 0.026, 0.026, 0.026, piel, k, 5)) }
  if (o.brazo) { brazo(1, V(0.2, 0.94, 0.03), V(0.24, 1.2, 0.02)); brazo(-1, V(-0.2, 0.62, 0.05), V(-0.16, 0.6, 0.2)) } else { brazo(1, V(0.17, 0.6, -0.01), V(0.15, 0.43, 0.06)); brazo(-1, V(-0.17, 0.6, 0.01), V(-0.14, 0.44, 0.07)) }
  if (o.sombrero) { t(pinta(new T.CylinderGeometry(0.125, 0.13, 0.012, 12).translate(0, 0.965, 0), b ?? '#bfa468')); t(barra(V(0, 0.965, 0), V(0, 1.04, 0), 0.068, 0.056, b ?? '#bfa468', 9)); t(disco(0, 1.04, 0, 0.056, 0.006, b ?? '#b0955c', k, 9)) }
  else if (!b) t(bola(0, 0.955, -0.012, 0.064, 0.066, 0.066, '#2a1c16', FIJO, 8))
  return une(l)
}
export const ROPA = ['#d8402a', '#f0b23c', '#2f7fc0', '#f4ead8', '#1f8a5a', '#7a4a90', '#e88a5a', '#4a6a8a']

/** Árbol de copa cerrada; con el tronco encalado, como los de las plazas. */
export function arbolFino(semilla: number, tonos: string[], encalado = false, flor?: string[]) {
  const r = azar(semilla), l: G[] = [barra(V(0, -0.1, 0), V(0.02, 0.24, 0.01), 0.05, 0.036, encalado ? '#ece6da' : '#6a5240', 8), barra(V(0.02, 0.24, 0.01), V(0.03, 0.46, 0.02), 0.036, 0.03, '#6a5240', 7)]
  for (let i = 0; i < 6; i++) {
    const a = i / 5 * TAU + r() * 0.6, d = i === 5 ? 0 : 0.21 + r() * 0.05, p = V(Math.cos(a) * d, (i === 5 ? 0.82 : 0.62) + r() * 0.09, Math.sin(a) * d)
    l.push(barra(V(0.03, 0.42, 0.02), p, 0.024, 0.01, '#6a5240', 5), follaje(semilla * 5 + i, 74, p, V(0.2, 0.15, 0.2), 0.05, flor ? [...tonos, ...flor] : tonos))
  }
  return une(l)
}
/** Palma de hojas arqueadas. */
export function palma(semilla: number, alto = 0.75) {
  const r = azar(semilla), l: G[] = [], p: number[] = [], nn: number[] = [], c: number[] = [], K = new T.Color(), tri = (a: T.Vector3, b: T.Vector3, d: T.Vector3) => { for (const q of [a, b, d]) { p.push(q.x, q.y, q.z); nn.push(q.x * 0.5, 0.85, q.z * 0.5) } }
  for (let i = 0; i < 6; i++) l.push(barra(V(0.05 * (i / 6) ** 2, alto * i / 6 - (i ? 0 : 0.1), 0), V(0.05 * ((i + 1) / 6) ** 2, alto * (i + 1) / 6, 0), 0.034 - i * 0.002, 0.026 - i * 0.002, i % 2 ? '#8a7460' : '#7a6450', 8))
  for (let h = 0; h < 15; h++) {
    const a = h * 2.4, alza = 0.9 - h / 15 * 0.85, L = 0.42 + r() * 0.08, e = (t: number) => { const x = t * L; return V(0.05 + Math.cos(a) * x, alto + Math.sin(alza) * x - x * x * 1.5, Math.sin(a) * x) }, lado = V(-Math.sin(a), 0, Math.cos(a))
    for (let k = 1; k < 17; k++) { const t = k / 17, s = e(Math.min(1, t + 0.14)), ancho = 0.1 * Math.sin(Math.PI * (0.12 + t * 0.8)); K.set(['#5f7a34', '#4c6a2c', '#718a3e'][h % 3]).multiplyScalar(0.8 + 0.35 * t); for (const q of [-1, 1]) { tri(e(t - 0.026), e(t + 0.014), s.clone().addScaledVector(lado, q * ancho).add(V(0, -0.028, 0))); for (let j = 0; j < 3; j++) c.push(K.r, K.g, K.b) } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('tono', new T.Float32BufferAttribute(c, 3)); g.setAttribute('tipo', new T.Float32BufferAttribute(new Float32Array(p.length / 3).fill(HOJA), 1)); l.push(g)
  return une(l)
}
/** Fique o motua: roseta de hojas en punta. */
export function fique(semilla: number) {
  const r = azar(semilla), l: G[] = []
  for (let i = 0; i < 22; i++) { const a = i * 2.4, k = 0.25 + i / 22 * 1.05, L = 0.36 + r() * 0.1, f = V(Math.cos(a) * Math.sin(k) * L, Math.cos(k) * L, Math.sin(a) * Math.sin(k) * L), s = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.03), m = f.clone().multiplyScalar(0.45); for (const q of [-1, 1]) l.push(poligono([[0, 0, 0], m.clone().addScaledVector(s, q).add(V(0, 0.012, 0)).toArray(), f.toArray()], q > 0 ? '#7d9680' : '#6a8470', MATE)) }
  return une(l)
}
/** Seto recortado, con flores si se dan sus colores. */
export const seto = (semilla: number, x: number, y: number, z: number, w: number, h: number, d: number, flor: string[] = []) => follaje(semilla, Math.round(60 + 2600 * w * d), V(x, y + h / 2, z), V(w / 2, h * 0.62, d / 2), 0.021, ['#4c6a2c', '#5d7a34', '#3e5a24', ...flor])

export function farol(alto = 0.34) {
  const n = '#26211f'
  return une([caja(0, 0.012, 0, 0.032, 0.03, 0.032, n, FIJO), barra(V(0, 0.02, 0), V(0, alto, 0), 0.007, 0.0045, n, 8), disco(0, alto * 0.36, 0, 0.011, 0.008, n, FIJO, 8), disco(0, alto, 0, 0.015, 0.006, n, FIJO, 8),
    pinta(new T.CylinderGeometry(0.02, 0.012, 0.042, 6).translate(0, alto + 0.024, 0), '#ffe6b8', FAROL), pinta(new T.ConeGeometry(0.029, 0.022, 6).translate(0, alto + 0.055, 0), n, FIJO), bola(0, alto + 0.069, 0, 0.004, 0.006, 0.004, n, FIJO, 5)])
}
export function banca() {
  const l: G[] = []; for (let i = 0; i < 3; i++) l.push(caja(0, 0.034, -0.014 + i * 0.013, 0.15, 0.005, 0.01, '#8a5a3a', FIJO), caja(0, 0.05 + i * 0.013, -0.026 - i * 0.003, 0.15, 0.01, 0.005, '#8a5a3a', FIJO))
  for (const x of [-0.06, 0.06]) l.push(caja(x, 0.018, 0, 0.008, 0.034, 0.04, '#26211f', FIJO), caja(x, 0.05, -0.026, 0.008, 0.06, 0.006, '#26211f', FIJO)); return une(l)
}
/** Cerca de madera con cruces, como la del parque. */
export function cerca(l: G[], a: T.Vector3, b: T.Vector3, tono = '#3a2a22', alto = 0.095) {
  const n = Math.max(1, Math.round(a.distanceTo(b) / 0.15)), y = (k: number) => V(0, k * alto, 0), q = (i: number, k: number) => a.clone().lerp(b, i / n).add(y(k))
  l.push(barra(q(0, 1), q(n, 1), 0.006, 0.006, tono, 5), barra(q(0, 0.12), q(n, 0.12), 0.0045, 0.0045, tono, 4))
  for (let i = 0; i <= n; i++) { l.push(barra(q(i, -0.1), q(i, 1.12), 0.007, 0.007, tono, 5)); if (i < n) l.push(barra(q(i, 0.12), q(i + 1, 1), 0.0045, 0.0045, tono, 4), barra(q(i, 1), q(i + 1, 0.12), 0.0045, 0.0045, tono, 4)) }
}
/** Escalera recta entre dos alturas, con sus costados. */
export function escalera(l: G[], a: T.Vector3, b: T.Vector3, ancho: number, tono = '#b48a62', tipo: number = LAJA) {
  const n = Math.max(2, Math.ceil(Math.abs(b.y - a.y) / 0.028)), g = Math.atan2(b.x - a.x, b.z - a.z), largo = Math.hypot(b.x - a.x, b.z - a.z) / n
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = a.y + (b.y - a.y) * (b.y > a.y ? (i + 1) / n : i / n); l.push(caja(0, 0, 0, ancho, 0.3, largo + 0.004, tono, tipo).rotateY(g).translate(a.x + (b.x - a.x) * t, y - 0.15, a.z + (b.z - a.z) * t)) }
}
/** Explanada nivelada sobre la ladera: muro de piedra, remate y piso de laja. Devuelve la altura del piso. */
export function explanada(l: G[], r: Relieve, x: number, z: number, w: number, d: number, o: { piso?: string; muro?: string; remate?: string; tipo?: number; y?: number } = {}) {
  let alto = -9, bajo = 99; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const h = r.altura(x + (i / 8 - 0.5) * w, z + (j / 8 - 0.5) * d); alto = Math.max(alto, h); bajo = Math.min(bajo, h) }
  const y = o.y ?? alto + 0.03, h = y - bajo + 0.25
  l.push(caja(x, y - 0.03 - h / 2, z, w - 0.03, h, d - 0.03, o.muro ?? '#a08468', PIEDRA), caja(x, y - 0.03, z, w, 0.05, d, o.remate ?? '#c8923a'), caja(x, y + 0.001, z, w - 0.035, 0.018, d - 0.035, o.piso ?? '#94745a', o.tipo ?? LAJA))
  // si el muro queda alto, baja en gradas sembradas
  const gradas = Math.min(3, Math.floor((y - bajo) / 0.36)), rnd = azar(Math.round(x * 31 + z * 17) + 900)
  for (let k = 1; k <= gradas; k++) {
    const q = y - (y - bajo) * k / (gradas + 1), e = k * 0.13, W = w + e * 2, D = d + e * 2, a = q - bajo + 0.25
    l.push(caja(x, q - a / 2, z, W, a, D, o.muro ?? '#a08468', PIEDRA), caja(x, q + 0.004, z, W - 0.03, 0.012, D - 0.03, '#5a6a34'))
    for (let i = 0; i < 26; i++) { const s = rnd() < 0.5 ? -1 : 1, lado = rnd() < W / (W + D), px = x + (lado ? (rnd() - 0.5) * (W - 0.1) : s * (W / 2 - 0.06)), pz = z + (lado ? s * (D / 2 - 0.06) : (rnd() - 0.5) * (D - 0.1)); if (r.altura(px, pz) > q - 0.04) continue; l.push(i % 3 ? seto(700 + i + k * 30, px, q, pz, 0.12, 0.06, 0.09, i % 4 ? [] : ['#c8364a', '#e0a02c']) : fique(i + k * 40).scale(0.2, 0.2, 0.2).translate(px, q, pz)) }
  }
  return y + 0.01
}

/** Letrero con texto pintado; toma la misma luz y la misma niebla que lo demás. */
export function letrero(texto: string, w: number, h: number, m: T.Material, tinta = '#fff4e2', fondo = '#3a2620', letra = 'Georgia,serif') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d')!
  x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle'
  let k = c.height * 0.72; x.font = `700 ${k}px ${letra}`; k *= Math.min(1, 950 / x.measureText(texto).width); x.font = `700 ${k}px ${letra}`; x.fillText(texto, 512, c.height * 0.53)
  const t = new T.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({
    uniforms: { ...(m as T.ShaderMaterial).uniforms, tex: { value: t } },
    vertexShader: comun + 'varying vec3 w,n;varying vec2 q;void main(){vec3 o=modelMatrix[3].xyz;q=uv;vec4 p=modelMatrix*vec4(position,1.);p.xyz=mix(o,p.xyz,revelado(o.xz));w=p.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: comun + 'uniform sampler2D tex;varying vec3 w,n;varying vec2 q;void main(){if(uVista==1.||uVista==2.)discard;vec3 N=normalize(n),c=uVista==3.?vec3(.42):texture2D(tex,q).rgb;c*=uSolC*max(dot(N,uSol),0.)*solTotal(w+N*.03)+uAmb*(.55+.45*N.y)+uSolC*.06+uNoche*.5;gl_FragColor=vec4(niebla(c,w),1.);}',
  }))
}
