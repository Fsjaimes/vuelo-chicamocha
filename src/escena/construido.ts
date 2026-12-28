import * as T from 'three'
import type { Relieve } from './relieve'
import { PUENTE, sitio } from './lugares'
import { ALA, MATE, barra, caja, copias, pinta, une } from './piezas'
import { poligono } from './arquitectura'
import { V } from './util'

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
