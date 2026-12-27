import * as T from 'three'
import type { Relieve } from './relieve'
import { MIRADOR } from './lugares'
import { casa } from './construido'
import { FAROL, TEJA, VENTANA, barra, caja, copias, follaje, pinta, une, type Copia } from './piezas'
import { TAU, V, azar } from './util'

const BRONCE = '#4a3a2e', VARA = '#dcd8d0', OCRE = '#dda13a', LADRILLO = '#b5472a', PISO = '#b48a62', PIEDRA = '#c9a878', TIERRA = '#a56a42'

/** Figura de pie; con brazo, lo levanta como los comuneros del monumento. */
function figura(alto: number, tono: string, brazo = false, piel = tono) {
  const a = alto, l = [barra(V(0, 0, 0), V(0, a * 0.5, 0), a * 0.1, a * 0.13, tono, 6), barra(V(0, a * 0.5, 0), V(0, a * 0.82, 0), a * 0.13, a * 0.1, tono, 6), pinta(new T.SphereGeometry(a * 0.09, 7, 5).translate(0, a * 0.92, 0), piel)]
  if (brazo) l.push(barra(V(a * 0.1, a * 0.76, 0), V(a * 0.24, a * 1.16, 0), a * 0.035, a * 0.03, tono, 4), barra(V(-a * 0.1, a * 0.76, 0), V(-a * 0.3, a * 0.62, 0), a * 0.035, a * 0.03, tono, 4))
  return une(l)
}
/** Jinete con lanza sobre un caballo que se levanta; avanza hacia -x. */
function jinete(s: number) {
  const b = BRONCE, l = [pinta(new T.SphereGeometry(1, 9, 7).scale(0.09, 0.045, 0.04).rotateZ(-0.35).translate(0, 0.15, 0), b), barra(V(-0.06, 0.17, 0), V(-0.12, 0.26, 0), 0.034, 0.02, b, 6), barra(V(-0.115, 0.26, 0), V(-0.17, 0.23, 0), 0.02, 0.012, b, 5), barra(V(0.08, 0.13, 0), V(0.14, 0.06, 0), 0.012, 0.004, b, 4)]
  for (const z of [-0.022, 0.022]) l.push(barra(V(0.055, 0.12, z), V(0.075, 0, z), 0.015, 0.009, b, 4), barra(V(-0.06, 0.16, z), V(-0.13, 0.13, z), 0.013, 0.009, b, 4), barra(V(-0.13, 0.13, z), V(-0.125, 0.07, z), 0.009, 0.007, b, 4))
  l.push(figura(0.17, b, true).translate(0.005, 0.17, 0), barra(V(0.07, 0.18, 0.04), V(-0.1, 0.46, 0.04), 0.004, 0.003, b, 3))
  return une(l).scale(s, s, s)
}

/** Monumento a la Santandereanidad: la hoja de tabaco con los comuneros y la explosión de rocas. */
function monumento() {
  const rnd = azar(1781), l: T.BufferGeometry[] = [], N = 26
  // la hoja sale del cerro y sube hacia el cañón, en -x
  const eje = (t: number) => V(0.3 - t * 2.05, -0.1 + t * 0.62 + t * t * 0.32, 0), ancho = (t: number) => 0.3 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.75 + 0.012
  const v: number[] = [], P = (t: number, s: number) => { const e = eje(t), w = ancho(t); return [e.x, e.y + Math.abs(s) * w * 0.3, s * w] }
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const a = i / N, b = (i + 1) / N, q = [P(a, 0), P(b, 0), P(b, s), P(a, s)]; v.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); l.push(pinta(g, '#5a4634'))
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N; l.push(barra(eje(a), eje(b), 0.03 * (1.2 - a), 0.03 * (1.2 - b), BRONCE, 6))
    for (const s of [-1, 1]) { l.push(barra(V(...P(a, s) as [number, number, number]), V(...P(b, s) as [number, number, number]), 0.012, 0.012, BRONCE, 4)); if (i % 2 && a < 0.92) l.push(barra(eje(a), V(...P(Math.min(1, a + 0.07), s) as [number, number, number]), 0.009, 0.006, BRONCE, 4)) }
  }
  // apoyos inclinados
  for (const t of [0.3, 0.5]) for (const s of [-1, 1]) { const e = eje(t); l.push(barra(V(0.1 - t * 0.5, -0.5, s * 0.1), V(e.x, e.y, s * 0.08), 0.022, 0.016, BRONCE, 5)) }
  const sobre = (o: T.BufferGeometry, t: number, z: number) => { const e = eje(t); l.push(o.translate(e.x, e.y + Math.abs(z) * 0.3 + 0.01, z)) }
  sobre(jinete(1.25), 0.9, 0); sobre(jinete(1), 0.7, 0.09); sobre(jinete(1), 0.62, -0.1)
  for (let i = 0; i < 16; i++) { const t = 0.12 + rnd() * 0.44; sobre(figura(0.15 + rnd() * 0.05, BRONCE, rnd() > 0.35).rotateY(rnd() * 1.6 - 0.8), t, (rnd() - 0.5) * 1.5 * ancho(t)) }
  // dos mástiles levantan una figura por encima de la punta
  const punta = eje(0.97); for (const z of [-0.07, 0.07]) l.push(barra(V(punta.x + 0.08, punta.y - 0.02, z), V(punta.x + 0.04, punta.y + 0.62, z), 0.013, 0.013, VARA, 5))
  l.push(jinete(1.15).rotateZ(-0.35).translate(punta.x + 0.04, punta.y + 0.56, 0))
  // la explosión: varas de acero que levantan rocas
  const c = V(1.15, -0.12, 0.05)
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4, k = Math.sqrt((i + 0.5) / 30) * 1.05, d = V(Math.sin(k) * Math.cos(a), Math.cos(k), Math.sin(k) * Math.sin(a) * 0.9), largo = 0.62 + rnd() * 0.62 * (1.15 - k * 0.4), o = c.clone().add(V(d.x * 0.16, 0, d.z * 0.16)), f = o.clone().addScaledVector(d, largo)
    l.push(barra(o, f, 0.0125, 0.0095, VARA, 5))
    for (const t of i % 3 ? [1] : [1, 0.62]) { const q = o.clone().lerp(f, t); l.push(pinta(new T.DodecahedronGeometry(0.036 + rnd() * 0.02).scale(1.25, 0.8, 1).rotateY(a).translate(q.x, q.y, q.z), i % 2 ? '#a8683f' : '#c08a58')) }
  }
  return une(l)
}

/** Capilla de un campanario con cruz. */
function capilla() {
  const l = [casa(0.62, 0.24, 0.36, '#f3e6cb', '#6c3a24'), caja(-0.42, 0.24, 0, 0.17, 0.62, 0.3, OCRE), caja(-0.42, 0.57, 0, 0.2, 0.03, 0.33, LADRILLO)]
  for (const z of [-0.07, 0.07]) l.push(caja(-0.42, 0.46, z, 0.18, 0.1, 0.06, '#3a2c24', VENTANA))
  l.push(caja(-0.42, 0.67, 0, 0.012, 0.17, 0.012, '#3a2a22'), caja(-0.42, 0.7, 0, 0.012, 0.012, 0.09, '#3a2a22'))
  return une(l)
}
/** Arco de la entrada: dos torres de piedra con tensores y el letrero. */
function arco() {
  const l: T.BufferGeometry[] = []
  for (const s of [-1, 1]) { l.push(caja(s * 0.4, 0.33, 0, 0.13, 0.9, 0.13, '#e0b765'), caja(s * 0.4, 0.8, 0, 0.16, 0.05, 0.16, '#a4512f')); for (const k of [0.1, 0.2, 0.3]) l.push(barra(V(s * 0.35, 0.72, 0), V(s * (0.36 - k), 0.5, 0), 0.006, 0.006, '#3a2a22', 3)) }
  l.push(caja(0, 0.44, 0.06, 1.1, 0.12, 0.05, '#6c3a24'), caja(0, 0.44, 0.088, 0.78, 0.035, 0.006, '#fff6ea'), caja(0, 0.05, 0, 0.7, 0.14, 0.16, OCRE))
  return une(l)
}
/** Chiva: el bus de madera que sube al mirador. */
function chiva() {
  const l = [caja(0, 0.075, 0, 0.34, 0.07, 0.13, '#d8402a'), caja(0.04, 0.115, 0, 0.27, 0.014, 0.136, '#f0b23c'), caja(0.04, 0.19, 0, 0.29, 0.02, 0.15, '#f0b23c'), caja(-0.16, 0.1, 0, 0.09, 0.07, 0.11, '#2f7fc0'), caja(0.05, 0.21, 0, 0.22, 0.022, 0.1, '#1f8a5a')]
  for (const x of [-0.09, 0, 0.09, 0.17]) for (const z of [-0.06, 0.06]) l.push(caja(x, 0.15, z, 0.012, 0.07, 0.012, '#f4ead8'))
  for (const x of [-0.12, 0.11]) for (const z of [-0.06, 0.06]) l.push(pinta(new T.CylinderGeometry(0.032, 0.032, 0.025, 10).rotateX(Math.PI / 2).translate(x, 0.032, z), '#221c1a'))
  return une(l)
}

export function creaParque(r: Relieve, m: T.Material) {
  const g = new T.Group(), rnd = azar(264), l: T.BufferGeometry[] = [], gente: Copia[] = [], arboles: Copia[] = []
  /** Explanada nivelada sobre la ladera, con muro. Devuelve la altura del piso. */
  const explanada = (x: number, z: number, w: number, d: number, piso = PISO, muro = OCRE) => {
    let alto = -9, bajo = 99; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) { const h = r.altura(x + (i / 6 - 0.5) * w, z + (j / 6 - 0.5) * d); alto = Math.max(alto, h); bajo = Math.min(bajo, h) }
    const y = alto + 0.03; l.push(caja(x, (y + bajo - 0.25) / 2, z, w - 0.04, y - bajo + 0.25, d - 0.04, TIERRA), caja(x, y - 0.08, z, w, 0.16, d, muro), caja(x, y, z, w + 0.03, 0.02, d + 0.03, piso)); return y + 0.01
  }
  const baranda = (a: T.Vector3, b: T.Vector3) => { const n = Math.max(2, Math.round(a.distanceTo(b) / 0.11)), e = V(0, 0.1, 0); l.push(barra(a.clone().add(e), b.clone().add(e), 0.007, 0.007, '#3a2a22', 4), barra(a.clone().addScaledVector(e, 0.5), b.clone().addScaledVector(e, 0.5), 0.004, 0.004, '#3a2a22', 3)); for (let i = 0; i <= n; i++) { const q = a.clone().lerp(b, i / n); l.push(barra(q, q.clone().add(e), 0.006, 0.006, '#3a2a22', 4)) } }
  const pon = (o: T.BufferGeometry, x: number, y: number, z: number, giro = 0) => l.push(o.rotateY(giro).translate(x, y, z))
  const grupoGente = (x: number, y: number, z: number, w: number, d: number, n: number) => { for (let i = 0; i < n; i++) gente.push({ p: [x + (rnd() - 0.5) * w, y, z + (rnd() - 0.5) * d], s: 0.9 + rnd() * 0.25, r: rnd() * TAU, c: ['#d8402a', '#f0b23c', '#2f7fc0', '#f4ead8', '#1f8a5a', '#7a4a90', '#e88a5a'][(rnd() * 7) | 0] }) }

  // plaza central con sus casas de teja, la capilla y el museo
  const yp = explanada(25.9, -8.05, 1.15, 0.8)
  grupoGente(25.9, yp, -8.05, 0.9, 0.6, 22); baranda(V(25.34, yp, -8.43), V(25.34, yp, -7.67)); baranda(V(26.46, yp, -7.67), V(25.34, yp, -7.67))
  for (const [x, z, c] of [[25.6, -8.2, '#d8402a'], [25.78, -7.88, '#f4ead8'], [26.1, -7.86, '#f0b23c'], [26.2, -8.22, '#d8402a']] as const) l.push(barra(V(x, yp, z), V(x, yp + 0.15, z), 0.004, 0.004, '#f4ead8', 4), pinta(new T.ConeGeometry(0.09, 0.05, 8).translate(x, yp + 0.16, z), c))
  for (const [x, z] of [[25.45, -7.76], [26.36, -8.36]]) l.push(barra(V(x, yp, z), V(x, yp + 0.26, z), 0.007, 0.005, '#2c2420', 4), pinta(new T.SphereGeometry(0.018, 6, 4).translate(x, yp + 0.27, z), '#ffe2b0', FAROL))
  const suelta = (o: T.BufferGeometry, x: number, z: number, w: number, d: number, giro: number) => { let b = -9, c = 99; for (const i of [-0.5, 0, 0.5]) for (const j of [-0.5, 0, 0.5]) { const h = r.altura(x + i * w, z + j * d); b = Math.max(b, h); c = Math.min(c, h) } l.push(caja(x, (b + c) / 2 - 0.08, z, w, b - c + 0.2, d, TIERRA), caja(x, b - 0.03, z, w + 0.03, 0.1, d + 0.03, LADRILLO)); pon(o, x, b + 0.02, z, giro) }
  suelta(capilla(), 26.85, -7.72, 0.42, 1.1, Math.PI / 2)
  suelta(casa(0.95, 0.25, 0.4, '#f3e6cb', '#6c3a24'), 26.8, -8.72, 0.45, 1, Math.PI / 2)
  suelta(casa(0.78, 0.2, 0.36, OCRE, '#6c3a24'), 25.02, -8.12, 0.4, 0.82, Math.PI / 2)
  suelta(casa(0.7, 0.2, 0.34, '#f3e6cb', LADRILLO), 25.05, -7.2, 0.38, 0.74, Math.PI / 2)
  // monumento, sobre dos terrazas ocres
  const ym = explanada(25.95, -9.75, 0.95, 0.85), y2 = explanada(26.95, -9.7, 0.7, 0.75, '#7d7340')
  baranda(V(25.5, ym, -9.34), V(26.4, ym, -9.34)); grupoGente(25.95, ym, -9.5, 0.8, 0.22, 9)
  const mo = monumento(); l.push(mo.translate(25.75, Math.max(ym, y2 + 0.05), -9.8))
  // entrada, parqueadero y chiva
  const ye = explanada(27.75, -6.95, 0.7, 1, PISO, PIEDRA); pon(arco(), 27.72, ye, -6.95, Math.PI / 2); grupoGente(27.95, ye, -6.95, 0.25, 0.8, 7)
  const yc = explanada(28.05, -8.3, 0.9, 1.35, '#6f6a66', PIEDRA)
  for (let i = 0; i < 10; i++) for (const x of [27.8, 28.3]) if (rnd() < 0.85) { const c = ['#d8402a', '#e9e6e0', '#31404a', '#2f6fa8', '#b9b4ac'][(rnd() * 5) | 0], z = -8.86 + i * 0.125; l.push(caja(x, yc + 0.03, z, 0.15, 0.035, 0.07, c), caja(x + 0.01, yc + 0.058, z, 0.08, 0.026, 0.062, '#2a3238')) }
  pon(chiva(), 28.05, yc, -7.78, 0.2)
  // acuaparque: piscinas, toboganes y parasoles
  const ya = explanada(28.45, -5.2, 1.7, 1.3, '#e2cfa8', PIEDRA)
  for (const [x, z, a, b] of [[28.15, -5.45, 0.4, 0.27], [28.85, -5.3, 0.3, 0.4], [28.2, -4.85, 0.3, 0.16]]) l.push(pinta(new T.CylinderGeometry(1, 1, 0.012, 28).scale(a + 0.03, 1, b + 0.03).translate(x, ya + 0.004, z), '#f7f1e4'), pinta(new T.CylinderGeometry(1, 1, 0.012, 28).scale(a, 1, b).translate(x, ya + 0.01, z), '#35b3cf'))
  for (const [c, dz, k] of [['#f0b23c', 0, 1], ['#d8402a', 0.12, -1], ['#2f7fc0', 0.24, 1]] as const) { const p = Array.from({ length: 9 }, (_, i) => V(28.95 - i * 0.085, ya + 0.5 * (1 - i / 8) ** 1.2 + 0.03, -4.86 + dz + Math.sin(i * 1.3) * 0.07 * k)); l.push(pinta(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, 0.024, 7), c)) }
  for (const z of [-4.88, -4.6]) for (const x of [28.9, 29.05]) l.push(barra(V(x, ya, z), V(x, ya + 0.56, z), 0.01, 0.01, '#6c3a24', 4))
  l.push(caja(28.975, ya + 0.52, -4.74, 0.2, 0.02, 0.34, '#a08c74'), pinta(new T.ConeGeometry(0.22, 0.12, 4).rotateY(Math.PI / 4).translate(28.975, ya + 0.72, -4.74), '#a4512f', TEJA)); grupoGente(28.4, ya, -5.75, 1.3, 0.12, 9)
  for (let i = 0; i < 7; i++) l.push(pinta(new T.ConeGeometry(0.075, 0.045, 8).translate(27.78 + i * 0.22, ya + 0.14, -5.78), i % 2 ? '#f0b23c' : '#f4ead8'), barra(V(27.78 + i * 0.22, ya, -5.78), V(27.78 + i * 0.22, ya + 0.13, -5.78), 0.004, 0.004, '#f4ead8', 3))
  // mirador 360: plataforma redonda en lo más alto del filo
  const mi = poseMirador(r), R0 = 0.4
  l.push(pinta(new T.CylinderGeometry(R0, R0, 0.03, 28).translate(mi.x, mi.y - 0.015, mi.z), '#8a6748'), pinta(new T.CylinderGeometry(R0 * 0.8, R0 * 0.95, 0.7, 20).translate(mi.x, mi.y - 0.38, mi.z), PIEDRA))
  for (let i = 0; i < 28; i++) { const q = (k: number, y: number) => V(mi.x + Math.cos(k / 28 * TAU) * R0 * 0.96, mi.y + y, mi.z + Math.sin(k / 28 * TAU) * R0 * 0.96); l.push(barra(q(i, 0.105), q(i + 1, 0.105), 0.0045, 0.0045, '#5a3826', 5), barra(q(i, 0.055), q(i + 1, 0.055), 0.0025, 0.0025, '#5a3826', 4)); if (i % 2) l.push(barra(q(i, 0), q(i, 0.105), 0.0045, 0.0045, '#5a3826', 5)) }

  const todo = new T.Mesh(une(l.map(o => o.index ? o.toNonIndexed() : o)), m); todo.layers.enable(1); g.add(todo)
  g.add(copias(figura(0.11, '#ffffff', false, '#c99a78'), gente, m))
  for (const [x, z] of [[24.75, -7.65], [24.7, -8.8], [26.45, -9.15], [26.6, -7.0], [27.35, -9.3], [27.4, -7.7], [27.35, -6.2], [28.7, -6.5], [29.0, -7.0], [27.45, -4.4], [28.9, -8.9], [26.4, -10.5], [25.3, -10.6]]) arboles.push({ p: [x, r.altura(x, z) - 0.02, z], s: 0.3 + rnd() * 0.22, r: rnd() * TAU })
  const copa = une([barra(V(0, -0.1, 0), V(0, 0.5, 0), 0.045, 0.03, '#5c4634'), follaje(91, 110, V(0, 0.72, 0), V(0.36, 0.28, 0.36), 0.085, ['#4c5e28', '#5d6c30', '#3e5224'])]); g.add(copias(copa, arboles, m))
  return g
}

/** Piso del mirador 360: donde se para el visitante. */
export function poseMirador(r: Relieve) {
  const { x, z } = MIRADOR; let h = -9; for (let i = 0; i < 9; i++) { const q = i ? 0.42 : 0; h = Math.max(h, r.altura(x + Math.cos(i * TAU / 8) * q, z + Math.sin(i * TAU / 8) * q)) }
  return { x, z, y: h + 0.12 }
}
/** Zonas del parque sin monte silvestre. */
export const enParque = (x: number, z: number) => (x > 24.5 && x < 29.5 && z > -10.4 && z < -4.3) || Math.hypot(x - MIRADOR.x, z - MIRADOR.z) < 1.1
