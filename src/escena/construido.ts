import * as T from 'three'
import type { Relieve } from './relieve'
import { CARRIL, CASA, PUEBLO, PUENTE, sitio, type Cable } from './lugares'
import { ALA, FAROL, MATE, TEJA, VENTANA, VIDRIO, barra, caja, copias, pinta, une, type Copia } from './piezas'
import { TAU, V, azar, limita } from './util'

const poligono = (v: number[][], tono: string, tipo: number) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return pinta(g, tono, tipo) }
/** Techo a dos aguas con alero. */
function techo(w: number, y: number, h: number, d: number, tono = '#a4512f') {
  const a = w / 2, b = d / 2, i = 0.025
  const q = (p: number[], s: number[], t: number[], u: number[]) => [p, s, t, p, t, u]
  return une([
    poligono([...q([-a, y, -b], [a, y, -b], [a, y + h, 0], [-a, y + h, 0]), ...q([-a, y, b], [-a, y + h, 0], [a, y + h, 0], [a, y, b])], tono, TEJA),
    poligono([...q([-a, y - i, -b], [-a, y + h - i, 0], [a, y + h - i, 0], [a, y - i, -b]), ...q([-a, y - i, b], [a, y - i, b], [a, y + h - i, 0], [-a, y + h - i, 0])], '#6a4230', MATE)])
}
export function casa(w: number, h: number, d: number, tono: string, puerta: string) {
  const l = [caja(0, h / 2 - 0.05, 0, w, h + 0.1, d, tono), caja(0, 0.03, 0, w + 0.012, 0.1, d + 0.012, puerta), techo(w * 1.12, h - 0.015, d * 0.36, d * 1.24)]
  l.push(poligono([[-w / 2, h, -d / 2], [-w / 2, h, d / 2], [-w / 2, h + d * 0.3, 0], [w / 2, h, d / 2], [w / 2, h, -d / 2], [w / 2, h + d * 0.3, 0]], tono, MATE))
  for (const s of [-1, 1]) { const z = s * d / 2; l.push(caja(0, h * 0.34, z, w * 0.13, h * 0.68, 0.014, puerta)); for (const x of [-0.31, 0.31]) l.push(caja(x * w, h * 0.55, z, w * 0.18, h * 0.42, 0.012, puerta), caja(x * w, h * 0.55, z + s * 0.004, w * 0.12, h * 0.32, 0.012, '#3a2c24', VENTANA)); l.push(caja(s * w / 2, h * 0.55, 0, 0.012, h * 0.34, d * 0.2, '#3a2c24', VENTANA)) }
  return une(l)
}
function iglesia() {
  const b = '#f3e9d6', l = [caja(0, 0.32, 0.1, 0.72, 0.8, 1.5, b), caja(0, 0.45, -0.7, 0.86, 1, 0.12, b), caja(0, 0.2, -0.77, 0.2, 0.42, 0.03, '#5c3522'), caja(0, 0.66, -0.765, 0.15, 0.15, 0.02, '#3a2c24', VENTANA)]
  l.push(techo(1.62, 0.72, 0.3, 0.9).rotateY(Math.PI / 2).translate(0, 0, 0.12))
  l.push(poligono([[-0.43, 0.95, -0.64], [0, 1.22, -0.64], [0.43, 0.95, -0.64], [-0.43, 0.95, -0.76], [0.43, 0.95, -0.76], [0, 1.22, -0.76]], b, MATE))
  for (const s of [-1, 1]) { const x = s * 0.5; l.push(caja(x, 0.6, -0.68, 0.24, 1.3, 0.26, b), caja(x, 1.28, -0.68, 0.28, 0.04, 0.3, '#d8c6a4'), caja(x, 1.43, -0.68, 0.2, 0.28, 0.22, b), caja(x, 1.43, -0.68, 0.09, 0.18, 0.232, '#3a2c24', VENTANA), pinta(new T.ConeGeometry(0.17, 0.26, 4).rotateY(Math.PI / 4).translate(x, 1.7, -0.68), '#a4512f', TEJA)) }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) l.push(caja(s * 0.362, 0.42, -0.35 + i * 0.32, 0.012, 0.26, 0.09, '#3a2c24', VENTANA))
  return une(l)
}

export function creaPueblo(r: Relieve, m: T.Material) {
  const g = new T.Group(), rnd = azar(77), tipos = [casa(0.62, 0.25, 0.4, '#efe6d4', '#6c3a24'), casa(0.5, 0.27, 0.42, '#f1ead9', '#2f6a64'), casa(0.72, 0.4, 0.42, '#eadcc0', '#8a5a2a')], l: Copia[][] = [[], [], []]
  const { x, z } = PUEBLO
  for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) {
    const cx = x + (i + 0.5) * 1.7, cz = z + (j + 0.5) * 1.7
    if (Math.hypot(cx - x, cz - z) > 3.6) continue
    // cuatro frentes por manzana, mirando a la calle
    for (const [dx, dz, giro] of [[0, -0.44, 0], [0, 0.44, 0], [-0.46, 0, 1], [0.46, 0, 1]]) for (const s of [-0.33, 0.33]) {
      if (giro && Math.abs(s) > 0.3 && rnd() < 0.55) continue
      const px = cx + dx + (giro ? 0 : s), pz = cz + dz + (giro ? s * 0.42 : 0)
      if (Math.abs(px - x) < 0.95 && Math.abs(pz - z) < 0.95 || rnd() < 0.07) continue
      if (Math.abs(px - CASA.x) < 0.62 && Math.abs(pz - CASA.z) < 0.5) continue
      l[(rnd() * 3) | 0].push({ p: [px, r.altura(px, pz) + 0.01, pz], s: [0.92 + rnd() * 0.1, 0.9 + rnd() * 0.35, 0.9], r: giro ? Math.PI / 2 : 0, c: new T.Color().setHSL(0.08 + rnd() * 0.05, 0.35, 0.86 + rnd() * 0.14) })
    }
  }
  tipos.forEach((t, i) => g.add(copias(t, l[i], m)))
  g.add(copias(iglesia(), [{ p: [x, r.altura(x, z + 1.75), z + 1.62], s: 1 }], m))
  const farol = une([barra(V(0, 0, 0), V(0, 0.36, 0), 0.008, 0.006, '#2c2420', 4), pinta(new T.SphereGeometry(0.022, 6, 4).translate(0, 0.37, 0), '#ffe2b0', FAROL)]), f: Copia[] = []
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) f.push({ p: [x + i * 1.7 + 0.2, r.altura(x + i * 1.7, z + j * 1.7), z + j * 1.7 + 0.2], s: 1 })
  g.add(copias(farol, f, m))
  // fincas sueltas sobre la mesa
  const fincas: Copia[] = []
  for (let i = 0; i < 400 && fincas.length < 34; i++) { const a = -60 + rnd() * 62, b = -46 + rnd() * 50; if (r.pendiente(a, b) < 0.12 && r.altura(a, b) > 12) fincas.push({ p: [a, r.altura(a, b), b], s: 1.1, r: rnd() * 3 }) }
  g.add(copias(tipos[0], fincas, m))
  return g
}

const LARGO = 7.6, ESCALA = 0.46
/** Cruza por donde pasa la carretera real, a la altura de las dos orillas. y es la calzada. */
export function posePuente(r: Relieve) {
  const { x, z } = PUENTE, a = sitio(6.8245, -73.0034), b = sitio(6.8237, -73.0047), giro = Math.atan2(a.x - b.x, a.z - b.z), k = LARGO * ESCALA / 2
  const cabo = (s: number) => r.altura(x + Math.sin(giro) * s * k, z + Math.cos(giro) * s * k), base = Math.max(cabo(-1), cabo(1), 0.42) - 0.02
  return { x, z, giro, base, y: base + 0.052 * ESCALA }
}
export function creaPuente(r: Relieve, m: T.Material) {
  const L = LARGO, c = '#94877a', l = [caja(0, 0, 0, 0.62, 0.09, L, c), caja(0, 0.047, 0, 0.5, 0.01, L, '#3c3835')]
  for (const s of [-1, 1]) {
    l.push(caja(s * 0.3, 0.17, 0, 0.022, 0.022, L, '#aaa196'), caja(s * 0.3, 0.11, 0, 0.014, 0.014, L, '#aaa196'))
    for (let i = -14; i <= 14; i++) l.push(caja(s * 0.3, 0.1, i * L / 29, 0.018, 0.16, 0.018, '#aaa196'))
    // arco inferior de concreto
    for (let i = 0; i < 16; i++) { const a = (i / 16 - 0.5) * 5, b = ((i + 1) / 16 - 0.5) * 5, y = (q: number) => -0.06 - 0.6 * (q / 2.5) ** 2; l.push(barra(V(s * 0.2, y(a), a), V(s * 0.2, y(b), b), 0.055, 0.055, c, 6)); if (i % 2) l.push(barra(V(s * 0.2, y(a), a), V(s * 0.2, 0, a), 0.022, 0.022, c, 4)) }
  }
  // raya amarilla de la calzada
  for (let i = -12; i <= 12; i++) l.push(caja(0, 0.053, i * 0.3, 0.012, 0.003, 0.16, '#d9a83a'))
  const { x, z, base, giro } = posePuente(r), p = copias(une(l), [{ p: [x, base, z], s: ESCALA, r: giro }], m)
  return p
}

export function creaTeleferico(r: Relieve, cable: Cable, m: T.Material) {
  const g = new T.Group(), N = 22
  const hilos: T.BufferGeometry[] = []
  for (const o of [-1, 1]) { const p = Array.from({ length: 221 }, (_, i) => { return cable.carril(i / 220, o) }); hilos.push(pinta(new T.TubeGeometry(new T.CatmullRomCurve3(p), 440, 0.011, 4), '#2a2220')) }
  const h = new T.Mesh(une(hilos), m); h.frustumCulled = false; g.add(h)
  // torres
  const todas: T.BufferGeometry[] = []
  cable.pasos.forEach((sitioT, i) => {
    // cada torre se arma en el origen, mirando a +z, y luego se gira hacia el cable
    const t: T.BufferGeometry[] = [], p = V(0, sitioT.y, 0), giro = cable.rumboDe(i), y = r.altura(sitioT.x, sitioT.z) - 0.2
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) t.push(barra(V(p.x + a * 0.13, y, p.z + b * 0.13), V(p.x + a * 0.04, p.y, p.z + b * 0.04), 0.017, 0.013, '#c9c2b8', 4))
    for (let k = 0; k < 6; k++) { const u = k / 6, v = (k + 1) / 6, w = (q: number) => 0.13 - 0.09 * q, yy = (q: number) => y + (p.y - y) * q; for (const s of [-1, 1]) { t.push(barra(V(p.x - w(u) * s, yy(u), p.z - w(u)), V(p.x + w(v) * s, yy(v), p.z - w(v)), 0.007, 0.007, '#c9c2b8', 3), barra(V(p.x - w(u), yy(u), p.z - w(u) * s), V(p.x - w(v), yy(v), p.z + w(v) * s), 0.007, 0.007, '#c9c2b8', 3)) } }
    t.push(caja(p.x, p.y + 0.02, p.z, CARRIL * 2 + 0.14, 0.045, 0.07, '#c4532d'))
    if (i === 0 || i === cable.pasos.length - 1) { const s = i ? 1 : -1, z = p.z + s * 0.7, f = r.altura(sitioT.x + Math.sin(giro) * z, sitioT.z + Math.cos(giro) * z), y0 = f - 0.7, y1 = p.y - 0.75, cara = z - s * 0.5
      // zócalo de piedra, sala con ventanal y andén cubierto a la altura del cable
      t.push(caja(p.x, y0 + 0.35, z, 1.56, 0.7, 1.06, '#8d7a66'), caja(p.x, (y0 + y1) / 2, z, 1.5, y1 - y0, 1, '#efe4d0'))
      t.push(caja(p.x, y1 - 0.34, cara, 1.2, 0.36, 0.02, '#31404a', VIDRIO)); for (let k = -2; k <= 2; k++) t.push(caja(p.x + k * 0.3, y1 - 0.34, cara - s * 0.012, 0.025, 0.4, 0.02, '#6c3a24'))
      // zócalo rojo y ventanas en los otros tres lados
      t.push(caja(p.x, y1 - 0.62, z, 1.53, 0.1, 1.03, '#b5472a'))
      for (const k of [-0.5, 0, 0.5]) t.push(caja(p.x + k, y1 - 0.3, z + s * 0.5, 0.3, 0.26, 0.03, '#6c3a24'), caja(p.x + k, y1 - 0.3, z + s * 0.508, 0.24, 0.2, 0.03, '#3a2c24', VENTANA))
      for (const a of [-1, 1]) for (const k of [-0.25, 0.25]) t.push(caja(p.x + a * 0.75, y1 - 0.3, z + k, 0.03, 0.26, 0.3, '#6c3a24'), caja(p.x + a * 0.758, y1 - 0.3, z + k, 0.03, 0.2, 0.24, '#3a2c24', VENTANA))
      t.push(caja(p.x, y1, cara - s * 0.1, 1.7, 0.06, 1.35, '#a08c74'), caja(p.x, p.y + 0.32, cara + s * 0.1, 1.8, 0.07, 1.5, '#a4512f', TEJA))
      for (const a of [-1, 1]) for (const b of [-0.3, 0.75]) t.push(caja(p.x + a * 0.78, (y1 + p.y + 0.3) / 2, cara + s * b, 0.06, p.y + 0.3 - y1, 0.06, '#6c3a24')) }
    todas.push(une(t).rotateY(giro).translate(sitioT.x, 0, sitioT.z))
  })
  const torres = new T.Mesh(une(todas), m); torres.layers.enable(1); g.add(torres)
  // cabina: piso, techo, ventanas y brazo
  const cab = (tono: string) => une([caja(0, -0.36, 0, 0.24, 0.1, 0.27, tono), caja(0, -0.13, 0, 0.23, 0.035, 0.26, tono), caja(0, -0.235, 0, 0.225, 0.19, 0.255, '#2c3a44', VIDRIO), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => caja(a * 0.112, -0.23, b * 0.127, 0.014, 0.2, 0.014, tono)), barra(V(0, -0.12, 0), V(0, 0.01, 0), 0.01, 0.01, '#2a2220', 4), caja(0, 0.012, 0, 0.05, 0.03, 0.14, '#2a2220')])
  const mallas = ['#d8402a', '#f0b23c', '#e9e2d4'].map(c => { const x = new T.InstancedMesh(cab(c), m, Math.ceil(N / 3)); x.frustumCulled = false; x.layers.enable(1); g.add(x); return x })
  const M = new T.Matrix4()
  // todas cuelgan del mismo cable: un solo avance las mueve a la vez, también a la tuya, y ninguna alcanza a otra
  const MARCHA = 0.0045, SALIDA = 0.03, LLEGADA = 0.92
  let avance = 0, mia = -1, aBordo = false, desdeAvance = 0, tramo = 0
  const lugar = (i: number) => (((i + 0.5) / N + avance) % 1 + 1) % 1
  /** Arranca despacio, sigue a ritmo parejo y frena al llegar. */
  const ritmo = (t: number) => { const a = 0.08; return (t < a ? t * t / (2 * a) : t < 1 - a ? t - a / 2 : 1 - a - (1 - t) ** 2 / (2 * a)) / (1 - a) }
  /** viaje: de 0 a 1 mientras vas a bordo; 0 es sin pasajero. Devuelve por dónde va tu cabina. */
  function anda(dt: number, viaje: number) {
    if (viaje > 0) {
      // te subes a la cabina que acaba de salir de la estación
      if (!aBordo) { mia = -1; for (let i = 0; i < N; i += 2) if (lugar(i) >= SALIDA && (mia < 0 || lugar(i) < lugar(mia))) mia = i; desdeAvance = avance; tramo = LLEGADA - lugar(mia) }
      avance = desdeAvance + tramo * ritmo(limita(viaje))
    } else avance += dt * MARCHA
    aBordo = viaje > 0
    return mia < 0 ? SALIDA : lugar(mia)
  }
  const pos = (i: number) => { const v = i % 2, f = lugar(i), u = v ? 1 - f : f; return { p: cable.carril(u, v ? 1 : -1), a: cable.rumbo(u) } }
  /** dentro: ya ves tu cabina por dentro, así que la de fuera se esconde. */
  const mueve = (dentro: boolean) => {
    for (let i = 0; i < N; i++) { const { p, a } = pos(i), tapa = dentro && i === mia; M.makeRotationY(a).setPosition(p.x, tapa ? -50 : p.y, p.z); mallas[i % 3].setMatrixAt((i / 3) | 0, M) }
    for (let i = N; i < Math.ceil(N / 3) * 3; i++) mallas[i % 3].setMatrixAt((i / 3) | 0, M.makeTranslation(0, -50, 0))
    mallas.forEach(x => { x.instanceMatrix.needsUpdate = true })
  }
  return { grupo: g, mueve, anda }
}

/** mio: la vela propia, sin piloto y con las cuerdas abiertas para la vista en primera persona. */
export function parapente(tonos: string[], mio = false) {
  const l: T.BufferGeometry[] = [], n = 22, P = (a: number, c: number, e: number) => V(Math.sin(a) * 1.0, Math.cos(a) * 0.62 - 0.62 + e * (1 - 0.5 * Math.abs(a)), (c - 0.35) * 0.46 * Math.cos(a * 0.85) + (mio ? 0.62 : 0))
  for (let i = 0; i < n; i++) {
    const a = (i / n - 0.5) * 2.3, b = ((i + 1) / n - 0.5) * 2.3, tono = tonos[Math.abs(i - (n - 1) / 2) < 3 ? 1 : i % 7 === 3 ? 2 : 0], v: number[][] = []
    const perfil = [[0, 0], [0.12, 0.07], [0.35, 0.085], [1, 0], [0.4, -0.01], [0, 0]]
    for (let k = 0; k < 5; k++) { const [c, e] = perfil[k], [d, f] = perfil[k + 1], p = P(a, c, e), q = P(b, c, e), s = P(b, d, f), t = P(a, d, f); v.push(...[p, q, s, p, s, t].map(x => x.toArray())) }
    l.push(poligono(v, tono, MATE))
    if (i % 3 === 1) for (const c of [0.12, 0.7]) l.push(barra(P(a, c, 0), V(Math.sign(a) * (mio ? 0.17 : 0.05), mio ? -1 : -1.12, mio ? 0.3 : 0), 0.0025, 0.0025, '#332a28', 3))
  }
  if (mio) {
    // torso y silla del arnés: cierran el cuerpo al mirar hacia abajo
    const bola = (x: number, y: number, z: number, a: number, b: number, c: number, t: string) => l.push(pinta(new T.SphereGeometry(1, 40, 28).scale(a, b, c).translate(x, y, z), t))
    bola(0, -1.505, -0.075, 0.135, 0.13, 0.08, '#33424c'); bola(0, -1.55, -0.03, 0.165, 0.07, 0.17, '#22303a')
    for (const s of [-1, 1]) {
      l.push(barra(V(0, -1.405, -0.085), V(s * 0.2, -1.36, -0.02), 0.062, 0.046, '#1f7f7a', 28)) // hombros de la chaqueta
      l.push(barra(V(s * 0.085, -1.345, -0.06), V(s * 0.06, -1.47, 0.012), 0.009, 0.009, '#f0b23c', 12)); bola(s * 0.085, -1.345, -0.06, 0.0092, 0.0092, 0.0092, '#f0b23c')
    }
    bola(0, -1.405, -0.085, 0.063, 0.063, 0.063, '#1f7f7a'); l.push(barra(V(-0.07, -1.425, -0.004), V(0.07, -1.425, -0.004), 0.008, 0.008, '#f0b23c', 12))
    // bandas, piernas y botas
    for (const s of [-1, 1]) {
      l.push(barra(V(s * 0.17, -1, 0.3), V(s * 0.1, -1.49, 0.1), 0.0045, 0.0045, '#22303a', 5))
      l.push(barra(V(s * 0.07, -1.505, -0.04), V(s * 0.075, -1.47, 0.3), 0.045, 0.03, '#3a4a54', 20), pinta(new T.SphereGeometry(0.031, 14, 10).translate(s * 0.075, -1.47, 0.3), '#3a4a54'), barra(V(s * 0.075, -1.47, 0.3), V(s * 0.08, -1.62, 0.5), 0.028, 0.02, '#3a4a54', 14))
      l.push(pinta(new T.SphereGeometry(1, 14, 10).scale(0.027, 0.024, 0.055).rotateX(-0.25).translate(s * 0.082, -1.62, 0.54), '#8a3a22'), pinta(new T.SphereGeometry(1, 12, 8).scale(0.028, 0.009, 0.057).rotateX(-0.25).translate(s * 0.082, -1.642, 0.542), '#d8ccb8'))
    }
    return une(l)
  }
  l.push(caja(0, -1.24, 0.02, 0.09, 0.17, 0.12, '#22303a'), pinta(new T.SphereGeometry(0.04, 8, 6).translate(0, -1.11, 0.02), '#e8e0d4'), caja(0, -1.29, -0.12, 0.07, 0.05, 0.2, '#22303a'))
  return une(l)
}
export function creaVuelo(m: T.Material, r: Relieve) {
  const g = new T.Group(), sitios = [[-36, 20, 14, 6], [-13, 15.5, 2, 4.5], [-50, 20.5, 26, 6], [12, 15, -14, 7]] // [x, altura, z, radio]
  const p = [['#d8402a', '#f4ead8', '#f0b23c'], ['#f0b23c', '#d8402a', '#f4ead8'], ['#1f7f7a', '#f4ead8', '#f0b23c'], ['#f4ead8', '#c4532d', '#1f7f7a']].map(t => { const x = new T.Mesh(parapente(t), m); x.scale.setScalar(0.72); x.layers.enable(1); g.add(x); return x })
  const ala = new T.BufferGeometry(); ala.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.12, 0, 0, 0.12, 0.5, 0.05, 0.05, 0, 0, 0.12, 0, 0, -0.12, -0.5, 0.05, 0.05, -0.03, 0, 0.1, 0.03, 0, 0.1, 0, 0, -0.26], 3)); ala.computeVertexNormals()
  const aves = new T.InstancedMesh(pinta(ala, '#1c1614', ALA), m, 14); aves.frustumCulled = false; g.add(aves)
  const O = new T.Object3D()
  const mueve = (t: number, ojo: T.Vector3 | null) => {
    p.forEach((x, i) => { const [cx, y, cz, rad] = sitios[i], a = t * 0.075 + i * 2.1, px = cx + Math.cos(a) * rad, pz = cz + Math.sin(a) * rad * 0.8; x.position.set(px, Math.max(y + Math.sin(t * 0.21 + i) * 0.7, r.altura(px, pz) + 2.4), pz); x.rotation.set(0, -a, 0.26, 'YXZ'); x.visible = !ojo || x.position.distanceTo(ojo) > 1.8 })
    for (let i = 0; i < 14; i++) { const b = i < 8 ? 0 : 1, a = t * (0.11 + b * 0.02) + (i % 8) * 0.19 + b * 3, rad = 9 + (i * 7 % 5) * 0.7, cx = b ? 40 : -34, cz = b ? -30 : 24; O.position.set(cx + Math.cos(a) * rad, (b ? 9 : 15.5) + (i * 5 % 4) * 0.5, cz + Math.sin(a) * rad * 0.7); O.rotation.set(0, -a + Math.PI, 0.3, 'YXZ'); O.scale.setScalar(0.42); O.updateMatrix(); aves.setMatrixAt(i, O.matrix) }
    aves.instanceMatrix.needsUpdate = true
  }
  return { grupo: g, mueve }
}
void TAU
