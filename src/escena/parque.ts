import * as T from 'three'
import type { Relieve } from './relieve'
import { MIRADOR } from './lugares'
import { AGUA, FIJO, LAJA, MATE, PIEDRA, VIDRIO, barra, caja, copias, pinta, une, type Copia } from './piezas'
import { ROPA, arbolFino, banca, bola, casa, cerca, cuadro, disco, escalera, explanada, farol, fique, letrero, manguera, palma, persona, poligono, puerta, seto, techo, techo4, ventana } from './arquitectura'
import { TAU, V, azar } from './util'

type G = T.BufferGeometry
const BRONCE = '#7d6248', VARA = '#d4d2cc', OCRE = '#d9a441', LADRILLO = '#b5472a', PIEDRA_OCRE = '#c9a468', CAFE = '#5a3424'

/** Caballo en bronce que se levanta sobre las patas; avanza hacia -x. Mide cerca de un metro de largo. */
function caballo() {
  const b = BRONCE, l: G[] = [], h = (p: number[][], g: number[]) => { for (let i = 0; i < p.length - 1; i++) { const a = V(...p[i] as [number, number, number]), c = V(...p[i + 1] as [number, number, number]); l.push(barra(a, c, g[i], g[i + 1], b, 8), bola(c.x, c.y, c.z, g[i + 1], g[i + 1], g[i + 1], b, MATE, 7)) } }
  l.push(pinta(new T.SphereGeometry(1, 14, 10).scale(0.34, 0.155, 0.135).rotateZ(-0.42).translate(0, 0.62, 0), b), bola(0.24, 0.52, 0, 0.17, 0.165, 0.14, b, MATE, 12), bola(-0.23, 0.73, 0, 0.14, 0.16, 0.125, b, MATE, 12))
  h([[-0.26, 0.78, 0], [-0.37, 0.95, 0], [-0.42, 1.09, 0]], [0.115, 0.085, 0.07]) // cuello
  l.push(barra(V(-0.41, 1.1, 0), V(-0.62, 0.98, 0), 0.07, 0.038, b, 8), bola(-0.62, 0.98, 0, 0.04, 0.038, 0.034, b, MATE, 7)); for (const z of [-0.03, 0.03]) l.push(pinta(new T.ConeGeometry(0.018, 0.07, 5).translate(-0.4, 1.19, z), b))
  for (let i = 0; i < 7; i++) { const t = i / 6; l.push(poligono([[-0.4 + t * 0.2, 1.16 - t * 0.33, 0], [-0.3 + t * 0.2, 1.17 - t * 0.32, 0.015], [-0.33 + t * 0.2, 1.04 - t * 0.32, 0]], '#5f4936', MATE)) } // crin
  h([[0.36, 0.56, 0], [0.48, 0.55, 0], [0.56, 0.4, 0], [0.55, 0.2, 0]], [0.04, 0.045, 0.035, 0.008]) // cola
  for (const z of [-0.085, 0.085]) { h([[0.26, 0.48, z], [0.2, 0.3, z], [0.31, 0.16, z], [0.26, 0.02, z]], [0.095, 0.055, 0.036, 0.034]); h([[-0.27, 0.68, z], [-0.46, 0.68 + z, z], [-0.43, 0.5 + z, z], [-0.36, 0.46 + z, z]], [0.07, 0.045, 0.03, 0.032]) }
  return une(l)
}
/** Jinete con lanza sobre su caballo. s es el alto del conjunto. */
function jinete(s: number) {
  const b = BRONCE, l = [caballo(), persona({ bronce: b, brazo: true, sombrero: true }).scale(0.62, 0.62, 0.62).rotateY(-Math.PI / 2).translate(0.02, 0.5, 0), barra(V(0.34, 0.5, 0.16), V(-0.22, 1.75, 0.16), 0.012, 0.01, b, 5), pinta(new T.ConeGeometry(0.026, 0.1, 5).rotateZ(0.42).translate(-0.24, 1.79, 0.16), b)]
  return une(l).scale(s, s, s)
}

/** Monumento a la Santandereanidad: la hoja de tabaco con los comuneros y la explosión de rocas. */
function monumento() {
  const rnd = azar(1781), l: G[] = [], N = 40
  // la hoja sale del cerro y sube hacia el cañón, en -x
  const eje = (t: number) => V(0.3 - t * 2.05, -0.1 + t * 0.62 + t * t * 0.32, 0), ancho = (t: number) => 0.32 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.75 + 0.012
  // borde ondulado y nervios marcados, como una hoja seca
  const P = (t: number, s: number) => { const e = eje(t), w = ancho(t) * (1 + 0.05 * Math.sin(t * 46)), k = Math.abs(s); return [e.x + k * 0.05, e.y + k * w * 0.3 + Math.sin(t * 46 + s) * 0.012 * k, s * w] }, Q = (t: number, s: number) => V(...P(t, s) as [number, number, number])
  const v: number[][] = [], S = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1]; for (let i = 0; i < N; i++) for (let j = 0; j < 6; j++) v.push(...cuadro(P(i / N, S[j]), P((i + 1) / N, S[j]), P((i + 1) / N, S[j + 1]), P(i / N, S[j + 1])))
  l.push(poligono(v, '#8c6e50', MATE))
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N; l.push(barra(eje(a), eje(b), 0.03 * (1.2 - a), 0.03 * (1.2 - b), BRONCE, 8))
    for (const s of [-1, 1]) { l.push(barra(Q(a, s), Q(b, s), 0.008, 0.008, BRONCE, 5)); if (i % 3 === 1 && a < 0.92) for (const [c, d] of [[0, 0.5], [0.5, 1]]) l.push(barra(Q(Math.min(1, a + 0.08 * c), s * c), Q(Math.min(1, a + 0.08 * d), s * d), 0.0075 - c * 0.003, 0.0055 - c * 0.002, BRONCE, 5)) }
  }
  // armazón que la sostiene por debajo
  for (const t of [0.26, 0.4, 0.54]) for (const s of [-1, 1]) { const e = eje(t); l.push(barra(V(0.16 - t * 0.75, -0.5, s * 0.12), V(e.x, e.y - 0.01, s * 0.09), 0.018, 0.013, '#5a4838', 7), barra(V(e.x, e.y - 0.01, s * 0.09), V(eje(t + 0.12).x, eje(t + 0.12).y - 0.01, -s * 0.06), 0.008, 0.008, '#5a4838', 5)) }
  const sobre = (o: G, t: number, z: number) => { const e = eje(t); l.push(o.translate(e.x, e.y + Math.abs(z) * 0.3 + 0.012, z)) }
  sobre(jinete(0.36), 0.9, 0); sobre(jinete(0.3), 0.72, 0.1); sobre(jinete(0.3), 0.62, -0.1)
  for (let i = 0; i < 22; i++) { const t = 0.1 + rnd() * 0.44, h = 0.16 + rnd() * 0.05; sobre(persona({ bronce: i % 4 ? BRONCE : '#6a523c', brazo: rnd() > 0.35, falda: i % 3 === 0, sombrero: i % 3 === 1 }).scale(h, h, h).rotateY(-Math.PI / 2 + rnd() * 1.4 - 0.7), t, (rnd() - 0.5) * 1.5 * ancho(t)) }
  // dos mástiles levantan una figura por encima de la punta
  const punta = eje(0.97); for (const z of [-0.06, 0.06]) l.push(barra(V(punta.x + 0.08, punta.y - 0.02, z), V(punta.x + 0.05, punta.y + 0.5, z * 0.7), 0.009, 0.007, VARA, 8))
  l.push(jinete(0.36).rotateZ(-0.3).translate(punta.x + 0.03, punta.y + 0.44, 0))
  // la explosión: varas de acero que levantan rocas
  const c = V(1.15, -0.12, 0.05)
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4, k = Math.sqrt((i + 0.5) / 46) * 1.1, d = V(Math.sin(k) * Math.cos(a), Math.cos(k), Math.sin(k) * Math.sin(a) * 0.9), largo = 0.6 + rnd() * 0.66 * (1.15 - k * 0.4), o = c.clone().add(V(d.x * 0.16, 0, d.z * 0.16)), f = o.clone().addScaledVector(d, largo)
    l.push(barra(o, f, 0.0075, 0.0045, VARA, 6))
    for (const t of i % 3 ? [1] : [1, 0.66]) {
      const q = o.clone().lerp(f, t), e = 0.024 + rnd() * 0.022, g = new T.IcosahedronGeometry(e, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const n = 0.82 + 0.36 * Math.abs(Math.sin(p.getX(j) * 160 + i) * Math.cos(p.getZ(j) * 140 + p.getY(j) * 90)); p.setXYZ(j, p.getX(j) * n * 1.25, p.getY(j) * n * 0.85, p.getZ(j) * n) }
      g.computeVertexNormals(); l.push(pinta(g.rotateY(a).translate(q.x, q.y, q.z), ['#a8683f', '#c08a58', '#8f6a52'][i % 3]))
    }
  }
  l.push(disco(c.x, c.y + 0.02, c.z, 0.2, 0.09, '#a8a096', PIEDRA, 18))
  return une(l)
}

/** Capilla de un campanario con cruz. */
function capilla() {
  const l = [casa({ w: 0.62, h: 0.24, d: 0.36, tono: '#f3e6cb', madera: CAFE, base: 0.1 }), caja(-0.42, 0.29, 0, 0.16, 0.6, 0.28, OCRE), caja(-0.42, 0.045, 0, 0.17, 0.09, 0.29, LADRILLO), caja(-0.42, 0.42, 0, 0.18, 0.014, 0.3, '#f3e6cb')]
  // espadaña con dos vanos, sus campanas y tejadillo
  for (const z of [-0.065, 0.065]) for (const s of [-1, 1]) l.push(caja(-0.42 + s * 0.081, 0.49, z, 0.004, 0.09, 0.055, '#2c211c', FIJO), pinta(new T.CylinderGeometry(0.008, 0.02, 0.034, 9).translate(-0.42 + s * 0.09, 0.5, z), '#c79a3e', FIJO))
  l.push(techo(0.36, 0.585, 0.06, 0.24).rotateY(Math.PI / 2).translate(-0.42, 0, 0)); l.push(caja(-0.42, 0.72, 0, 0.01, 0.13, 0.01, '#3a2a22', FIJO), caja(-0.42, 0.745, 0, 0.01, 0.01, 0.07, '#3a2a22', FIJO))
  return une(l)
}
/** Restaurante de dos pisos: abajo piedra, arriba muros blancos y ocres con ventanales de madera. */
function restaurante() {
  const l: G[] = [caja(0, 0.11, 0, 1.02, 0.24, 0.44, '#b59a74', PIEDRA), caja(-0.25, 0.34, 0, 0.52, 0.24, 0.44, '#f3ead8'), caja(0.26, 0.34, 0, 0.5, 0.24, 0.44, OCRE), caja(0, 0.225, 0, 1.05, 0.016, 0.47, CAFE), caja(0, -0.08, 0, 1.03, 0.16, 0.45, '#9c8a74', PIEDRA)]
  for (const s of [-1, 1]) {
    const z = s * 0.22; puerta(l, -0.02, 0.0, z, s, 0.13, 0.17, CAFE); for (const x of [-0.38, -0.2, 0.2, 0.38]) ventana(l, x, 0.12, z, s, 0.1, 0.09, CAFE, false)
    for (const x of [-0.36, -0.14, 0.14, 0.36]) { l.push(caja(x, 0.35, z + s * 0.002, 0.17, 0.13, 0.008, '#17242a', VIDRIO)); for (const k of [-1, 0, 1]) l.push(caja(x + k * 0.083, 0.35, z + s * 0.008, 0.009, 0.14, 0.014, CAFE)); for (const y of [0.283, 0.417]) l.push(caja(x, y, z + s * 0.008, 0.18, 0.01, 0.014, CAFE)); for (let k = 0; k < 9; k++) l.push(caja(x + (k / 8 - 0.5) * 0.16, 0.308, z + s * 0.014, 0.004, 0.05, 0.004, CAFE)) }
  }
  for (const s of [-1, 1]) for (const z of [-0.1, 0.1]) l.push(caja(s * 0.511, 0.35, z, 0.006, 0.12, 0.13, '#17242a', VIDRIO), caja(s * 0.515, 0.285, z, 0.012, 0.01, 0.15, CAFE), caja(s * 0.515, 0.415, z, 0.012, 0.01, 0.15, CAFE), caja(s * 0.515, 0.35, z, 0.012, 0.13, 0.008, CAFE))
  l.push(techo4(1.18, 0.455, 0.17, 0.6)); return une(l)
}
/** Arco de la entrada: dos torres de piedra con tensores, el letrero y las banderas. */
function arco() {
  const l: G[] = []
  for (const s of [-1, 1]) {
    l.push(caja(s * 0.42, 0.42, 0, 0.12, 0.92, 0.12, PIEDRA_OCRE, PIEDRA), caja(s * 0.42, 0.885, 0, 0.145, 0.02, 0.145, '#b88a48'), caja(s * 0.42, 0.9, 0, 0.09, 0.02, 0.09, PIEDRA_OCRE)); for (const z of [-0.03, 0.03]) l.push(bola(s * 0.42, 0.78, z * 2.4, 0.016, 0.02, 0.016, '#d8d4c8', FIJO, 7))
    for (const k of [0.07, 0.15, 0.23, 0.31]) for (const z of [-0.055, 0.055]) l.push(barra(V(s * 0.365, 0.77, z), V(s * (0.365 - k), 0.5, z), 0.0035, 0.0035, '#2c2420', 4))
  }
  l.push(caja(0, 0.45, 0, 1.12, 0.105, 0.15, '#4a2c20'), caja(0, 0.505, 0, 1.14, 0.01, 0.17, '#3a2218'), caja(0, 0.035, 0, 0.72, 0.09, 0.17, OCRE), caja(0, 0.082, 0, 0.74, 0.012, 0.19, LADRILLO), seto(71, 0, 0.08, 0, 0.64, 0.06, 0.11, ['#c8364a', '#e0a02c', '#d8587a']))
  for (const [i, t] of [['#f2c230', '#1f4f9c', '#c8321f'], ['#2f8a4a', '#f2c230', '#c8321f'], ['#1f5f3a', '#f4ead8', '#1f5f3a']].entries()) { const x = 0.62 + i * 0.09; l.push(barra(V(x, -0.02, 0), V(x, 0.62, 0), 0.005, 0.0035, '#c8c8c4', 6)); t.forEach((c, k) => { const v: number[][] = []; for (let j = 0; j < 5; j++) { const q = (a: number, b: number) => [x + 0.004 + a * 0.024, 0.6 - (k + b) * 0.028 - a * 0.005, Math.sin(a * 1.3 + i) * 0.012]; v.push(...cuadro(q(j, 0), q(j, 1), q(j + 1, 1), q(j + 1, 0))) } l.push(poligono(v, c, FIJO)) }) }
  return une(l)
}
/** Chiva: el bus de madera que sube al mirador. */
function chiva() {
  const l: G[] = [caja(0.03, 0.055, 0, 0.36, 0.022, 0.125, '#2a2624'), caja(0.05, 0.096, 0, 0.3, 0.062, 0.135, '#d8402a'), caja(0.05, 0.216, 0, 0.33, 0.012, 0.152, '#f0b23c'), caja(0.05, 0.204, 0, 0.32, 0.014, 0.146, '#c8321f'), caja(-0.135, 0.11, 0, 0.07, 0.075, 0.118, '#2f6fc0'), caja(-0.186, 0.088, 0, 0.05, 0.045, 0.1, '#f0b23c'), caja(-0.213, 0.085, 0, 0.006, 0.035, 0.075, '#cfd2d2'), caja(-0.217, 0.058, 0, 0.012, 0.014, 0.122, '#cfd2d2'), caja(-0.115, 0.17, 0, 0.012, 0.06, 0.125, '#1b2830', VIDRIO)]
  for (const s of [-1, 1]) {
    const z = s * 0.0685
    // tablero pintado: rombos y franjas
    for (let i = 0; i < 6; i++) { const x = -0.075 + i * 0.05; l.push(caja(0, 0, 0, 0.026, 0.026, 0.003, ['#f0b23c', '#2f6fc0', '#1f8a5a'][i % 3]).rotateZ(Math.PI / 4).translate(x, 0.098, z), caja(x, 0.165, s * 0.066, 0.011, 0.075, 0.011, i % 2 ? '#f0b23c' : '#2f8a5a')) }
    for (const y of [0.068, 0.127]) l.push(caja(0.05, y, z, 0.3, 0.007, 0.004, '#f4ead8')); l.push(bola(-0.213, 0.09, s * 0.043, 0.006, 0.012, 0.012, '#fff2d0', MATE, 7))
    for (const x of [-0.165, 0.13]) l.push(pinta(new T.CylinderGeometry(0.036, 0.036, 0.026, 16).rotateX(Math.PI / 2).translate(x, 0.036, s * 0.058), '#1f1b1a'), pinta(new T.CylinderGeometry(0.018, 0.018, 0.028, 12).rotateX(Math.PI / 2).translate(x, 0.036, s * 0.058), '#d8d4c8'))
    l.push(barra(V(-0.09, 0.25, s * 0.066), V(0.2, 0.25, s * 0.066), 0.003, 0.003, '#1f8a5a', 5))
  }
  for (let i = 0; i < 5; i++) l.push(caja(-0.06 + i * 0.055, 0.125, 0, 0.014, 0.045, 0.12, '#8a5a3a'))
  for (const [x, z, w, c] of [[-0.03, 0.02, 0.05, '#b98a4e'], [0.04, -0.025, 0.06, '#c4532d'], [0.09, 0.02, 0.045, '#5d7a34'], [0.15, -0.01, 0.055, '#d8b06a']] as const) l.push(bola(x, 0.238, z, w * 0.55, 0.022, 0.03, c, MATE, 8))
  for (let i = 0; i < 3; i++) l.push(barra(V(0.216, 0.08 + i * 0.05, -0.03), V(0.216, 0.08 + i * 0.05, 0.03), 0.003, 0.003, '#cfd2d2', 5))
  return une(l)
}
/** Carro: el tono de cada copia pinta la carrocería. */
function carro() {
  const l: G[] = [caja(0, 0.028, 0, 0.158, 0.026, 0.07, '#fff'), caja(-0.004, 0.036, 0, 0.13, 0.02, 0.066, '#fff'), caja(0.004, 0.0705, 0, 0.066, 0.004, 0.054, '#fff')]
  l.push(poligono([...cuadro([-0.045, 0.045, 0.031], [0.052, 0.045, 0.031], [0.036, 0.07, 0.027], [-0.028, 0.07, 0.027]), ...cuadro([0.052, 0.045, -0.031], [-0.045, 0.045, -0.031], [-0.028, 0.07, -0.027], [0.036, 0.07, -0.027]), ...cuadro([-0.045, 0.045, -0.031], [-0.045, 0.045, 0.031], [-0.028, 0.07, 0.027], [-0.028, 0.07, -0.027]), ...cuadro([0.052, 0.045, 0.031], [0.052, 0.045, -0.031], [0.036, 0.07, -0.027], [0.036, 0.07, 0.027])], '#1b2830', VIDRIO))
  for (const x of [-0.048, 0.048]) for (const z of [-0.031, 0.031]) l.push(pinta(new T.CylinderGeometry(0.0145, 0.0145, 0.012, 12).rotateX(Math.PI / 2).translate(x, 0.0145, z), '#1c1a19', FIJO)); for (const z of [-0.024, 0.024]) l.push(caja(-0.0795, 0.032, z, 0.002, 0.008, 0.012, '#fff2d0', FIJO), caja(0.0795, 0.032, z, 0.002, 0.008, 0.012, '#a8241a', FIJO))
  return une(l)
}
/** Sombrilla de gajos con su mesa y cuatro bancos. */
function sombrilla(a: string, b: string, mesa = true) {
  const l: G[] = [barra(V(0, 0, 0), V(0, 0.17, 0), 0.0035, 0.0035, '#e8e2d4', 6)]
  for (let i = 0; i < 8; i++) { const p = (k: number) => [Math.cos(k / 8 * TAU) * 0.088, 0.138, Math.sin(k / 8 * TAU) * 0.088]; l.push(poligono([[0, 0.176, 0], p(i + 1), p(i)], i % 2 ? a : b, FIJO)); const q = p(i), s = p(i + 1); l.push(poligono(cuadro(q, s, [s[0], 0.128, s[2]], [q[0], 0.128, q[2]]), i % 2 ? a : b, FIJO)) }
  if (mesa) { l.push(disco(0, 0.052, 0, 0.036, 0.005, '#e8e2d4', FIJO, 14)); for (let i = 0; i < 4; i++) l.push(disco(Math.cos(i * TAU / 4 + 0.8) * 0.06, 0.028, Math.sin(i * TAU / 4 + 0.8) * 0.06, 0.013, 0.005, '#8a5a3a', FIJO, 8), barra(V(Math.cos(i * TAU / 4 + 0.8) * 0.06, 0, Math.sin(i * TAU / 4 + 0.8) * 0.06), V(Math.cos(i * TAU / 4 + 0.8) * 0.06, 0.028, Math.sin(i * TAU / 4 + 0.8) * 0.06), 0.003, 0.003, '#3a3230', 4)) }
  return une(l)
}

export function creaParque(r: Relieve, m: T.Material) {
  const g = new T.Group(), rnd = azar(264), l: G[] = [], gente: Copia[] = [], arboles: Copia[] = [], palmas: Copia[] = [], fiques: Copia[] = [], faroles: Copia[] = [], bancas: Copia[] = [], carros: Copia[] = [], mesas: Copia[] = [], soles: Copia[] = []
  const piso = (x: number, z: number, w: number, d: number, o = {}) => explanada(l, r, x, z, w, d, o)
  const pon = (o: G, x: number, y: number, z: number, giro = 0) => l.push(o.rotateY(giro).translate(x, y, z))
  const alguien = (x: number, y: number, z: number) => gente.push({ p: [x, y, z], s: 0.105 + rnd() * 0.025, r: rnd() * TAU, c: ROPA[(rnd() * ROPA.length) | 0] })
  const grupoGente = (x: number, y: number, z: number, w: number, d: number, n: number) => { for (let i = 0; i < n; i++) alguien(x + (rnd() - 0.5) * w, y, z + (rnd() - 0.5) * d) }
  const luz = (x: number, y: number, z: number, s = 1) => faroles.push({ p: [x, y, z], s })

  // plaza central: laja, pila, mesas con sombrilla y vista al cañón
  const yp = piso(25.9, -8.1, 1.15, 0.84), oeste = 25.34
  cerca(l, V(oeste, yp, -8.5), V(oeste, yp, -7.7)); cerca(l, V(oeste, yp, -7.7), V(25.98, yp, -7.7))
  l.push(disco(25.86, yp + 0.03, -8.1, 0.1, 0.06, '#b9a68a', PIEDRA, 22), disco(25.86, yp + 0.056, -8.1, 0.085, 0.012, '#3f9fb0', AGUA, 22), barra(V(25.86, yp, -8.1), V(25.86, yp + 0.13, -8.1), 0.018, 0.011, '#c9bfae', 10), disco(25.86, yp + 0.13, -8.1, 0.042, 0.012, '#c9bfae', MATE, 14), bola(25.86, yp + 0.15, -8.1, 0.014, 0.018, 0.014, '#c9bfae'))
  for (const [x, z] of [[25.52, -8.32], [25.5, -7.92], [26.2, -7.84], [26.28, -8.36], [25.75, -8.42]]) mesas.push({ p: [x, yp, z], s: 1, r: rnd() * 3 })
  grupoGente(25.9, yp, -8.1, 0.95, 0.64, 20); for (const [x, z] of [[25.4, -7.76], [26.4, -8.46], [25.4, -8.46], [26.4, -7.76]]) luz(x, yp, z)
  bancas.push({ p: [25.42, yp, -8.12], s: 1, r: Math.PI / 2 }, { p: [25.7, yp, -7.78], s: 1, r: Math.PI })
  for (const x of [26.06, 26.38]) l.push(caja(x, yp + 0.02, -8.47, 0.16, 0.045, 0.06, '#c8923a'), seto(80 + x, x, yp + 0.035, -8.47, 0.14, 0.05, 0.045, ['#c8364a', '#e0a02c']))
  // velas de sombra amarillas y rojas
  for (const [x, z, t] of [[26.25, -8.12, '#f0b23c'], [26.05, -8.05, '#c8321f']] as const) { const q = [[x - 0.13, 0.25, z - 0.12], [x + 0.16, 0.19, z - 0.06], [x - 0.02, 0.27, z + 0.17]].map(p => [p[0], yp + p[1], p[2]]); l.push(poligono(q, t, FIJO)); for (const p of q) l.push(barra(V(p[0], yp, p[2]), V(p[0], p[1] + 0.012, p[2]), 0.005, 0.004, CAFE, 6)) }

  /** Construcción sobre su propio zócalo de piedra. */
  const suelta = (o: G, x: number, z: number, w: number, d: number, giro: number) => { let b = -9, c = 99; for (const i of [-0.5, 0, 0.5]) for (const j of [-0.5, 0, 0.5]) { const h = r.altura(x + i * w, z + j * d); b = Math.max(b, h); c = Math.min(c, h) } const y = b + 0.02; l.push(caja(x, (y + c) / 2 - 0.12, z, w + 0.06, y - c + 0.24, d + 0.06, '#a08468', PIEDRA), caja(x, y - 0.012, z, w + 0.1, 0.026, d + 0.1, '#94745a', LAJA)); pon(o, x, y, z, giro); return y }
  suelta(capilla(), 26.88, -7.62, 0.44, 1.12, Math.PI / 2)
  suelta(restaurante(), 26.86, -8.78, 0.5, 1.08, Math.PI / 2)
  suelta(casa({ w: 0.62, h: 0.21, d: 0.34, tono: OCRE, madera: CAFE, estilo: 'corredor', base: 0.1 }), 25.5, -8.93, 0.6, 0.66, Math.PI / 2)
  suelta(casa({ w: 0.6, h: 0.2, d: 0.32, tono: '#f3e6cb', madera: LADRILLO, estilo: 'tienda', base: 0.1 }), 26.86, -5.92, 0.4, 0.68, -Math.PI / 2)
  suelta(casa({ w: 0.5, h: 0.2, d: 0.3, tono: OCRE, madera: CAFE, base: 0.1 }), 26.95, -5.15, 0.36, 0.56, -Math.PI / 2)

  // monumento, sobre dos terrazas
  const ym = piso(25.95, -9.75, 0.95, 0.85), y2 = piso(26.95, -9.72, 0.72, 0.78, { piso: '#5f7a34', tipo: MATE })
  cerca(l, V(25.5, ym, -9.34), V(25.78, ym, -9.34)); cerca(l, V(26.12, ym, -9.34), V(26.4, ym, -9.34)); grupoGente(25.95, ym, -9.48, 0.8, 0.22, 11); luz(25.52, ym, -9.4); luz(26.38, ym, -9.4); bancas.push({ p: [26.26, ym, -9.42], s: 1, r: Math.PI })
  l.push(monumento().translate(25.75, Math.max(ym, y2 + 0.05), -9.8)); for (let i = 0; i < 8; i++) fiques.push({ p: [26.68 + rnd() * 0.56, y2, -10.02 + rnd() * 0.6], s: 0.28 + rnd() * 0.2, r: rnd() * 6 })
  escalera(l, V(25.95, yp, -8.52), V(25.95, ym, -9.33), 0.24, '#94745a')

  // entrada con el letrero, parqueadero y chiva
  const ye = piso(27.75, -6.95, 0.72, 1.1); pon(arco(), 27.72, ye, -6.95, Math.PI / 2); grupoGente(27.95, ye, -6.95, 0.25, 0.9, 9)
  for (const s of [-1, 1]) { const o = letrero('Parque Nacional del Chicamocha', 1.08, 0.098, m, '#fff4e2', '#4a2c20'); o.position.set(27.72 + s * 0.0775, ye + 0.45, -6.95); o.rotation.y = s * Math.PI / 2; g.add(o) }
  for (const s of [-1, 1]) { l.push(caja(27.98, ye + 0.02, -6.95 + s * 0.49, 0.2, 0.05, 0.09, LADRILLO), seto(90 + s, 27.98, ye + 0.04, -6.95 + s * 0.49, 0.18, 0.06, 0.075)); palmas.push({ p: [27.52, ye, -6.95 + s * 0.46], s: 0.4, r: s }) }
  const yc = piso(28.05, -8.32, 0.94, 1.42, { piso: '#5e5b59', tipo: MATE, remate: LADRILLO })
  for (const x of [27.79, 28.31]) { for (let i = 0; i <= 9; i++) l.push(caja(x, yc + 0.001, -8.95 + i * 0.125, 0.18, 0.003, 0.005, '#d8d4c8')); for (let i = 0; i < 9; i++) if (rnd() < 0.86) carros.push({ p: [x + (rnd() - 0.5) * 0.012, yc + 0.002, -8.888 + i * 0.125], s: 1, r: x < 28 ? 0 : Math.PI, c: ['#c8321f', '#e9e6e0', '#3a4650', '#2f6fa8', '#b9b4ac', '#e9e6e0'][(rnd() * 6) | 0] }) }
  pon(chiva(), 28.06, yc, -7.76, 0.12); for (let i = 0; i < 3; i++) alguien(28.0 + i * 0.07, yc, -7.86)
  // columnas ocres que marcan el parqueadero
  for (let i = 0; i < 6; i++) l.push(caja(28.5, yc + 0.16, -8.92 + i * 0.24, 0.045, 0.4, 0.045, PIEDRA_OCRE, PIEDRA), caja(28.5, yc + 0.365, -8.92 + i * 0.24, 0.058, 0.014, 0.058, '#b88a48'))
  escalera(l, V(27.5, ye, -7.42), V(27.18, yp - 0.5 < ye ? ye + 0.12 : ye, -7.55), 0.18)

  // acuaparque: piscinas, toboganes, asoleadoras y palmas
  const ya = piso(28.45, -5.2, 1.74, 1.34, { piso: '#857a6a' })
  const pila = (f: (a: number) => [number, number], x: number, z: number, tono: string) => { const forma = (k: number) => { const s = new T.Shape(); for (let i = 0; i <= 48; i++) { const [a, b] = f(i / 48 * TAU), h = Math.hypot(a, b), e = (h + k) / h; if (i) s.lineTo(a * e, -b * e); else s.moveTo(a * e, -b * e) } return s }; const capa = (k: number, h: number, t: string, tipo: number) => l.push(pinta(new T.ExtrudeGeometry(forma(k), { depth: h, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(x, ya, z), t, tipo)); capa(0.026, 0.012, '#cfc8ba', MATE); capa(0, 0.0135, tono, AGUA); capa(-0.09, 0.0145, '#1b86a8', AGUA) }
  pila(a => { const q = 1 + 0.16 * Math.sin(a * 2 + 0.6) + 0.07 * Math.sin(a * 3); return [Math.cos(a) * 0.4 * q, Math.sin(a) * 0.25 * q] }, 28.1, -5.42, '#2aa6c4')
  pila(a => { const q = 1 + 0.1 * Math.sin(a * 2 + 2); return [Math.cos(a) * 0.28 * q, Math.sin(a) * 0.36 * q] }, 28.86, -5.36, '#35b3cf'); pila(a => [Math.cos(a) * 0.3, Math.sin(a) * 0.16 * (1 + 0.15 * Math.sin(a * 2))], 28.2, -4.84, '#35b3cf')
  // hongo de agua en la piscina de los niños
  l.push(barra(V(28.1, ya, -4.86), V(28.1, ya + 0.1, -4.86), 0.007, 0.007, '#f4ead8', 7), pinta(new T.SphereGeometry(0.055, 16, 6, 0, TAU, 0, Math.PI / 2).scale(1, 0.55, 1).translate(28.1, ya + 0.095, -4.86), '#d8402a'))
  for (const [c, dz, k] of [['#e9a92c', 0, 1], ['#c8321f', 0.12, -1], ['#2468a8', 0.24, 1]] as const) {
    const curva = new T.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => V(28.95 - i * 0.068, ya + 0.5 * (1 - i / 10) ** 1.15 + 0.028, -4.86 + dz + Math.sin(i * 1.1) * 0.085 * k))), p = curva.getPoints(70)
    l.push(manguera(p, 0.024, 12, c)); for (let i = 8; i < 66; i += 9) { const q = p[i]; l.push(barra(V(q.x, ya, q.z), V(q.x, q.y - 0.02, q.z), 0.0045, 0.0045, '#d8d4c8', 5)); l.push(pinta(new T.TorusGeometry(0.0255, 0.0025, 5, 14).lookAt(p[i + 1].clone().sub(q)).translate(q.x, q.y, q.z), '#f4ead8')) }
  }
  // torre de los toboganes, con escalera en zigzag
  for (const z of [-4.9, -4.58]) for (const x of [28.9, 29.08]) l.push(caja(x, ya + 0.36, z, 0.016, 0.72, 0.016, CAFE)); l.push(caja(28.99, ya + 0.49, -4.74, 0.22, 0.018, 0.36, '#a08c74'), techo4(0.32, ya + 0.72, 0.13, 0.46).translate(28.99, 0, -4.74)); cerca(l, V(29.09, ya + 0.5, -4.91), V(29.09, ya + 0.5, -4.57), CAFE, 0.08)
  escalera(l, V(29.17, ya, -4.6), V(29.17, ya + 0.25, -4.86), 0.07, '#a08c74', MATE); escalera(l, V(29.25, ya + 0.25, -4.86), V(29.25, ya + 0.5, -4.6), 0.07, '#a08c74', MATE)
  for (let i = 0; i < 8; i++) { const x = 27.74 + i * 0.2; soles.push({ p: [x, ya, -5.78], s: 1, r: rnd() * 3 }); for (const d of [-0.042, 0.042]) l.push(caja(x + d, ya + 0.02, -5.71, 0.034, 0.008, 0.075, '#f4f0e6'), caja(0, 0, 0, 0.034, 0.008, 0.045, '#f4f0e6').rotateX(0.7).translate(x + d, ya + 0.034, -5.765)) }
  for (const [x, z] of [[27.68, -4.64], [27.68, -5.2], [28.56, -4.62], [29.22, -5.72], [28.5, -5.05], [29.24, -5.1]]) palmas.push({ p: [x, ya, z], s: 0.46 + rnd() * 0.12, r: rnd() * 6 }); grupoGente(28.4, ya, -5.66, 1.4, 0.08, 9); grupoGente(28.5, ya, -4.98, 0.5, 0.2, 5)
  for (const [a, b] of [[[27.6, -5.85], [27.6, -4.55]], [[27.6, -4.55], [28.7, -4.55]]]) cerca(l, V(a[0], ya, a[1]), V(b[0], ya, b[1]), '#d8d4c8', 0.075); for (const [x, z] of [[27.66, -5.8], [29.26, -5.8], [27.66, -4.6]]) luz(x, ya, z)

  // mirador 360: plataforma redonda en lo más alto del filo
  const mi = poseMirador(r), R0 = 0.4, M = '#5a3826'
  l.push(disco(mi.x, mi.y - 0.012, mi.z, R0, 0.024, '#a8825c', LAJA, 40), disco(mi.x, mi.y - 0.03, mi.z, R0 + 0.012, 0.018, '#6c4630', MATE, 40), pinta(new T.CylinderGeometry(R0 * 0.8, R0 * 0.95, 0.7, 28).translate(mi.x, mi.y - 0.38, mi.z), PIEDRA_OCRE, PIEDRA))
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; l.push(barra(V(mi.x + Math.cos(a) * R0 * 0.8, mi.y - 0.16, mi.z + Math.sin(a) * R0 * 0.8), V(mi.x + Math.cos(a) * R0 * 0.99, mi.y - 0.035, mi.z + Math.sin(a) * R0 * 0.99), 0.008, 0.008, M, 6)) }
  for (let i = 0; i < 40; i++) { const q = (k: number, y: number) => V(mi.x + Math.cos(k / 40 * TAU) * R0 * 0.96, mi.y + y, mi.z + Math.sin(k / 40 * TAU) * R0 * 0.96); l.push(barra(q(i, 0.105), q(i + 1, 0.105), 0.005, 0.005, M, 7)); for (const y of [0.03, 0.055, 0.08]) l.push(barra(q(i, y), q(i + 1, y), 0.0014, 0.0014, '#b8bcbe', 5)); if (i % 4 === 0) l.push(barra(q(i, 0), q(i, 0.105), 0.005, 0.005, M, 7), bola(q(i, 0).x, mi.y + 0.11, q(i, 0).z, 0.007, 0.007, 0.007, M, MATE, 7)) }
  // catalejos y tableros que nombran el paisaje
  for (const a of [2.5, 4.1]) { const x = mi.x + Math.cos(a) * 0.32, z = mi.z + Math.sin(a) * 0.32, d = V(Math.cos(a), 0.05, Math.sin(a)); l.push(barra(V(x, mi.y, z), V(x, mi.y + 0.1, z), 0.007, 0.005, '#3a4650', 8), barra(V(x, mi.y + 0.115, z).addScaledVector(d, -0.022), V(x, mi.y + 0.115, z).addScaledVector(d, 0.03), 0.009, 0.012, '#3a4650', 10)) }
  for (const a of [1.2, 3.3, 5.3]) l.push(caja(0, 0, 0, 0.1, 0.005, 0.05, '#3f6a4a').rotateX(0.5).rotateY(-a + Math.PI / 2).translate(mi.x + Math.cos(a) * 0.35, mi.y + 0.085, mi.z + Math.sin(a) * 0.35), caja(mi.x + Math.cos(a) * 0.35, mi.y + 0.04, mi.z + Math.sin(a) * 0.35, 0.008, 0.08, 0.008, M))

  // jardines: árboles, palmas y fiques entre las terrazas
  for (const [x, z] of [[24.6, -7.9], [24.55, -9.2], [26.5, -9.1], [26.62, -6.72], [27.38, -9.42], [27.3, -8.2], [27.35, -6.2], [28.72, -6.5], [29.0, -7.1], [27.35, -4.4], [28.95, -8.9], [26.35, -10.6], [25.3, -10.7], [26.4, -6.1], [27.4, -5.5]]) arboles.push({ p: [x, r.altura(x, z) - 0.02, z], s: 0.34 + rnd() * 0.24, r: rnd() * TAU })
  for (let i = 0; i < 90; i++) { const x = 24.5 + rnd() * 4.8, z = -10.6 + rnd() * 6.2, en = (a: number, b: number, w: number, d: number) => Math.abs(x - a) < w / 2 + 0.07 && Math.abs(z - b) < d / 2 + 0.07; if ([[25.9, -8.1, 1.15, 0.84], [25.95, -9.75, 0.95, 0.85], [26.95, -9.72, 0.72, 0.78], [27.75, -6.95, 0.72, 1.1], [28.05, -8.32, 0.94, 1.42], [28.45, -5.2, 1.74, 1.34], [26.88, -7.62, 0.6, 1.2], [26.86, -8.78, 0.6, 1.2], [25.5, -8.93, 0.8, 0.8], [26.86, -5.92, 0.5, 0.8], [26.95, -5.15, 0.5, 0.7], [25.3, -6.45, 2.8, 2.4], [25.95, -8.95, 0.3, 0.9]].some(q => en(q[0], q[1], q[2], q[3]))) continue
    const y = r.altura(x, z); if (i % 3) fiques.push({ p: [x, y, z], s: 0.22 + rnd() * 0.26, r: rnd() * 6 }); else l.push(seto(300 + i, x, y - 0.015, z, 0.13 + rnd() * 0.1, 0.07, 0.12 + rnd() * 0.08, i % 2 ? ['#c8364a', '#d8587a'] : ['#e0a02c'])) }

  const todo = new T.Mesh(une(l.map(o => o.index ? o.toNonIndexed() : o)), m); todo.layers.enable(1); g.add(todo)
  g.add(copias(persona(), gente.filter((_, i) => i % 3 === 0), m), copias(persona({ sombrero: true }), gente.filter((_, i) => i % 3 === 1), m), copias(persona({ falda: true }), gente.filter((_, i) => i % 3 === 2), m))
  g.add(copias(arbolFino(91, ['#4c6a2c', '#5d7a34', '#3e5a24'], false, ['#6d8a3c']), arboles, m), copias(palma(7), palmas, m), copias(fique(12), fiques, m), copias(farol(), faroles, m), copias(banca(), bancas, m), copias(carro(), carros, m), copias(sombrilla('#d8402a', '#d3c7ae'), mesas, m), copias(sombrilla('#2f7fc0', '#d3c7ae', false), soles, m))
  return g
}

/** Piso del mirador 360: donde se para el visitante. */
export function poseMirador(r: Relieve) {
  const { x, z } = MIRADOR; let h = -9; for (let i = 0; i < 9; i++) { const q = i ? 0.42 : 0; h = Math.max(h, r.altura(x + Math.cos(i * TAU / 8) * q, z + Math.sin(i * TAU / 8) * q)) }
  return { x, z, y: h + 0.12 }
}
/** Zonas del parque sin monte silvestre. */
export const enParque = (x: number, z: number) => (x > 24.1 && x < 29.5 && z > -10.4 && z < -4.3) || Math.hypot(x - MIRADOR.x, z - MIRADOR.z) < 1.1
