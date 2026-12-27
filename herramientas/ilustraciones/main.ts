/* Taller de ilustraciones de la sección final. Con `npm run dev`, abre /herramientas/ilustraciones/:
   cada figura se modela en 3D, se convierte en dibujo y queda como imagen con fondo transparente.
   Hay dos estilos: tinta y color, que es el de la página, y una sola tinta, como pintado sobre la roca (agrega ?estilo=roca). Un clic la descarga. */
import * as T from 'three'
import { barra as barraBase, caja as cajaBase, follaje as follajeBase, pinta as pintaBase, une } from '../../src/escena/piezas'
import { TAU, V, azar } from '../../src/escena/util'

type G = T.BufferGeometry
/** Las piezas de la escena usan «tono»; aquí el material estándar pide «color». */
const adapta = (g: G) => { const o = g.index ? g.toNonIndexed() : g; if (!o.attributes.color) { o.setAttribute('color', o.attributes.tono); o.deleteAttribute('tono'); o.deleteAttribute('tipo') } if (o.attributes.uv) o.deleteAttribute('uv'); return o }
const plano = (g: G) => { const o = g.index ? g.toNonIndexed() : g; o.computeVertexNormals(); return o }
const pinta = (g: G, tono: T.ColorRepresentation) => adapta(pintaBase(plano(g), tono))
const barra = (a: T.Vector3, b: T.Vector3, r0: number, r1: number, tono: T.ColorRepresentation, lados = 7) => adapta(barraBase(a, b, r0, r1, tono, lados))
const caja = (x: number, y: number, z: number, w: number, h: number, d: number, tono: T.ColorRepresentation) => adapta(cajaBase(x, y, z, w, h, d, tono))
const follaje = (...a: Parameters<typeof follajeBase>) => adapta(follajeBase(...a))
const bola = (x: number, y: number, z: number, r: number | [number, number, number], tono: T.ColorRepresentation, a = 12, b = 8) => { const g = new T.SphereGeometry(1, a, b); if (typeof r === 'number') g.scale(r, r, r); else g.scale(...r); return pinta(g.translate(x, y, z), tono) }
const C = new T.Color()
/** Malla de caras sueltas con un color por cara. */
function caras(v: number[], c: number[]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g }
const mete = (v: number[], c: number[], q: T.Vector3[], tono: T.ColorRepresentation, luz = 1) => { C.set(tono).multiplyScalar(luz); for (const i of [0, 1, 2, 0, 2, 3]) { v.push(q[i].x, q[i].y, q[i].z); c.push(C.r, C.g, C.b) } }
/** Cuerpo a lo largo de una curva. tono(t, alto, lado): alto va de 1 (lomo) a -1 (vientre). */
function cuerpo(puntos: [x: number, y: number, z: number, ancho: number, alto: number][], tono: (t: number, alto: number, lado: number) => T.ColorRepresentation, n = 34, m = 24, semilla = 1) {
  const eje = new T.CatmullRomCurve3(puntos.map(p => V(p[0], p[1], p[2]))), r = new T.CatmullRomCurve3(puntos.map(p => V(p[3], p[4], 0))), rnd = azar(semilla), v: number[] = [], c: number[] = []
  const P = (i: number, j: number) => { const t = i / n, o = eje.getPoint(t), d = eje.getTangent(t), k = r.getPoint(t), a = j / m * TAU, lado = V(0, 0, 1), sube = lado.clone().cross(d).normalize(); return o.addScaledVector(sube, Math.cos(a) * Math.max(0.002, k.y)).addScaledVector(lado, Math.sin(a) * Math.max(0.002, k.x)) }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = (j + 0.5) / m * TAU; mete(v, c, [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], tono((i + 0.5) / n, Math.cos(a), Math.sin(a)), 0.9 + rnd() * 0.2) }
  return caras(v, c)
}
/** Pluma o lámina: tira plana de a hacia b, con ancho variable y franjas de color. */
function pluma(a: T.Vector3, b: T.Vector3, ancho: number, cara: T.Vector3, tono: (t: number) => T.ColorRepresentation, comba = 0, n = 14) {
  const d = b.clone().sub(a), l = d.clone().cross(cara).normalize(), v: number[] = [], c: number[] = [], P = (t: number, s: number) => a.clone().addScaledVector(d, t).addScaledVector(l, s * ancho * Math.min(1, 0.45 + t * 1.4) * Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.8) / 0.2) ** 2))).addScaledVector(cara, comba * Math.sin(t * Math.PI) - Math.abs(s) * ancho * 0.18)
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) mete(v, c, s > 0 ? [P(i / n, 0), P((i + 1) / n, 0), P((i + 1) / n, 1), P(i / n, 1)] : [P(i / n, -1), P((i + 1) / n, -1), P((i + 1) / n, 0), P(i / n, 0)], tono((i + 0.5) / n), s > 0 ? 1 : 0.9)
  return caras(v, c)
}
const ojo = (x: number, y: number, z: number, r: number) => [bola(x, y, z, r, '#140d0b', 14, 10), bola(x + r * 0.35, y + r * 0.45, z + r * 0.75, r * 0.28, '#ffffff', 8, 6)]
const hoja = (a: T.Vector3, b: T.Vector3, ancho: number, tono: string) => pluma(a, b, ancho, V(0.15, 0.55, 0.85).normalize(), () => tono, 0.03, 8)
const pata = (x: number, y: number, z: number, h: number, tono: string) => [barra(V(x - 0.03, y, z), V(x + 0.02, y - h * 0.5, z), 0.012, 0.01, tono, 5), barra(V(x + 0.02, y - h * 0.5, z), V(x - 0.01, y - h, z), 0.01, 0.01, tono, 5), ...[-0.05, 0, 0.05].map(k => barra(V(x - 0.01, y - h, z), V(x + 0.05, y - h - 0.035, z + k), 0.009, 0.006, tono, 4))]

interface Pieza { mate: G[]; brillo?: G[]; w: number; h: number; ojo: [number, number, number]; mira: [number, number, number]; suelo?: number }

function cucarachero(): Pieza {
  const pardo = '#9c6238', corona = '#86695a', blanco = '#f3ede2', oscuro = '#3c261c'
  const l: G[] = [cuerpo([[-0.62, -0.02, 0, 0.05, 0.06], [-0.42, 0.02, 0, 0.17, 0.19], [-0.1, 0.1, 0, 0.27, 0.3], [0.18, 0.24, 0, 0.26, 0.29], [0.38, 0.46, 0, 0.18, 0.2], [0.52, 0.6, 0, 0.175, 0.17], [0.68, 0.63, 0, 0.1, 0.1], [0.76, 0.63, 0, 0.035, 0.035]], (t, a, z) => {
    if (t > 0.66) { // cabeza: corona parda, ceja blanca, línea oscura y mejilla rayada
      if (a > 0.72) return corona
      if (a > 0.42) return blanco
      if (a > 0.12) return oscuro
      if (a > -0.45) return t < 0.86 && Math.floor(t * 34 + z * 0) % 2 ? '#6b564a' : blanco
      return blanco
    }
    if (a > 0.05) return pardo
    return a > -0.3 ? '#d9bfa0' : blanco
  }, 40, 28)]
  // cola larga con barras
  for (let i = 0; i < 6; i++) { const k = (i - 2.5) * 0.035; l.push(pluma(V(-0.5, 0 + k * 0.6, k), V(-1.12 + Math.abs(k) * 0.6, -0.42 + k * 1.7, k * 1.6), 0.06, V(-0.35, 0.55, 0.75).normalize(), t => Math.floor(t * 14) % 2 ? '#4a2d1e' : '#b98352', 0.02, 14)) }
  // alas barradas, por capas
  for (const s of [-1, 1]) for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { const k = i / 5; l.push(pluma(V(0.2 - f * 0.12, 0.3 - k * 0.2 - f * 0.02, s * (0.235 + f * 0.01 - k * 0.0)), V(-0.18 - f * 0.17 + k * 0.03, 0.14 - k * 0.2 - f * 0.05, s * (0.285 - f * 0.055)), 0.06, V(0, 0.25, s).normalize(), t => Math.floor(t * 12) % 2 ? '#6b4128' : '#a86c3c', 0.02, 12)) }
  l.push(barra(V(0.73, 0.64, 0), V(0.92, 0.64, 0), 0.035, 0.018, '#4a3a34', 7), barra(V(0.92, 0.64, 0), V(1.04, 0.615, 0), 0.018, 0.004, '#4a3a34', 7))
  l.push(...pata(0.02, -0.14, 0.08, 0.27, '#a5836c'), ...pata(0.16, -0.08, -0.06, 0.31, '#8f705c'))
  const rama = new T.CatmullRomCurve3([V(-1.15, -0.62, 0.05), V(-0.4, -0.46, 0), V(0.3, -0.43, 0), V(1.2, -0.25, -0.05)]), R = rama.getPoints(14); for (let i = 0; i < 14; i++) l.push(barra(R[i], R[i + 1], 0.045 - i * 0.0018, 0.043 - i * 0.0018, i % 2 ? '#6b4a34' : '#5c3f2d', 7))
  for (const [x, y, a, t] of [[1.15, -0.26, 0.9, '#6f8a35'], [1.0, -0.3, -0.7, '#5d7530'], [0.75, -0.34, 1.7, '#7f9a3e'], [-0.95, -0.58, 2.3, '#6f8a35'], [-0.85, -0.56, -1.9, '#5d7530']] as const) l.push(hoja(V(x, y, 0.02), V(x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.26, 0.1), 0.085, t))
  const o = ojo(0.575, 0.645, 0.145, 0.034)
  return { mate: l, brillo: o, w: 1000, h: 680, ojo: [0.45, 0.65, 5.1], mira: [0.03, 0.03, 0] }
}

function colibri(): Pieza {
  const verde = ['#1f9e74', '#2fc08c', '#58d39a', '#1c8a78'], bronce = ['#7f8a3a', '#6b7a34', '#94873c'], rnd = azar(3), de = (l: string[]) => l[(rnd() * l.length) | 0]
  const l: G[] = [], b: G[] = [cuerpo([[-0.5, -0.5, 0, 0.05, 0.05], [-0.34, -0.33, 0, 0.13, 0.14], [-0.14, -0.1, 0, 0.2, 0.22], [0.06, 0.16, 0, 0.2, 0.22], [0.2, 0.38, 0, 0.14, 0.15], [0.32, 0.54, 0, 0.16, 0.155], [0.46, 0.6, 0, 0.1, 0.1], [0.55, 0.62, 0, 0.03, 0.03]], (t, a) => {
    if (t > 0.72 && a > -0.05) return de(bronce)
    if (t > 0.44) return a < 0.3 ? de(verde) : de(bronce)
    return a < 0.25 ? de(['#b9622c', '#a95526', '#c97238']) : de(['#8a7a34', '#9c6a30'])
  }, 36, 26)]
  // cola castaña en abanico
  for (let i = 0; i < 7; i++) { const k = (i - 3) / 3; b.push(pluma(V(-0.42, -0.42, k * 0.04), V(-0.86 + Math.abs(k) * 0.05 + k * 0.12, -0.98 + k * 0.16, k * 0.1), 0.062, V(-0.5, 0.45, 0.75).normalize(), t => t > 0.86 ? '#5a2a18' : i % 2 ? '#9c4a22' : '#b0572a', 0, 10)) }
  // alas abiertas: diez plumas largas cada una
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
    const k = i / 10, o = V(0.02 - k * 0.1, 0.3 - k * 0.1, s * 0.14), a = s > 0 ? 2.05 + k * 0.95 : 1.25 + k * 0.85, r = 1.18 - k * 0.52
    l.push(pluma(o, V(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, s * (0.4 + (1 - k) * 0.25)), 0.075, V(0.2, 0.1, 1).normalize(), t => t < 0.16 ? '#7f8a3a' : i % 2 ? '#5b463b' : '#6d5547', 0.03, 9))
  }
  l.push(barra(V(0.53, 0.625, 0), V(0.72, 0.655, 0), 0.026, 0.015, '#a8483a', 7), barra(V(0.7, 0.652, 0), V(1.2, 0.72, 0), 0.016, 0.005, '#1e1614', 7))
  // flor de campana
  const f = V(1.42, 0.76, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = V(0, Math.cos(a), Math.sin(a)); l.push(pluma(f.clone().addScaledVector(p, 0.05), f.clone().add(V(-0.27, 0, 0)).addScaledVector(p, 0.2), 0.1, V(-0.2, 0, 0).addScaledVector(p, 1).normalize(), t => t > 0.7 ? '#ffb347' : '#e0532c', -0.05, 8)) }
  l.push(barra(f, V(1.56, 0.78, 0), 0.055, 0.03, '#8fa34a', 7)); const q = new T.CatmullRomCurve3([V(1.55, 0.78, 0), V(1.72, 0.7, 0), V(1.7, 0.3, 0), V(1.5, -0.2, 0)]).getPoints(9); for (let i = 0; i < 9; i++) l.push(barra(q[i], q[i + 1], 0.02, 0.02, '#6f8a35', 6))
  l.push(hoja(V(1.71, 0.38, 0), V(1.38, 0.18, 0.1), 0.1, '#6f8a35'), hoja(V(1.66, 0.14, 0), V(1.9, 0.36, 0.1), 0.09, '#5d7530'))
  l.push(...[0.03, 0.09].map(z => barra(V(-0.14, -0.3, z), V(-0.08, -0.4, z + 0.02), 0.012, 0.007, '#2a1e1a', 5)))
  return { mate: l, brillo: [...b, ...ojo(0.375, 0.585, 0.135, 0.032)], w: 900, h: 860, ojo: [0.7, 0.5, 7.1], mira: [0.42, 0.26, 0] }
}

function ceiba(): Pieza {
  const rnd = azar(21), l: G[] = [], verdes = ['#6f8a35', '#5d7530', '#87a043', '#4f6a2c']
  // tronco hinchado con anillos
  l.push(cuerpo([[0, -1.02, 0, 0.42, 0.42], [0.02, -0.75, 0, 0.44, 0.44], [0.0, -0.35, 0, 0.47, 0.47], [-0.03, 0.0, 0, 0.36, 0.36], [0.02, 0.3, 0, 0.19, 0.19], [0.05, 0.55, 0, 0.135, 0.135]], t => Math.floor(t * 30) % 3 === 0 ? '#8f5f49' : Math.floor(t * 30) % 3 === 1 ? '#b57f63' : '#aa745a', 30, 18, 4))
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rnd() * 0.3, d = 0.62 + rnd() * 0.3; const p = [V(Math.cos(a) * 0.3, -0.8, Math.sin(a) * 0.3), V(Math.cos(a) * 0.48, -0.98, Math.sin(a) * 0.48), V(Math.cos(a) * d, -1.07, Math.sin(a) * d)]; l.push(barra(p[0], p[1], 0.1, 0.065, '#9c6a52', 6), barra(p[1], p[2], 0.065, 0.015, '#8f5f49', 6)) }
  const puntas: T.Vector3[] = []
  const crece = (a: T.Vector3, d: T.Vector3, largo: number, r: number, n: number) => {
    const m = a.clone().addScaledVector(d, largo * 0.55).add(V((rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.07)), b = a.clone().addScaledVector(d, largo)
    l.push(barra(a, m, r, r * 0.8, '#8f6450', 6), barra(m, b, r * 0.8, r * 0.6, '#8f6450', 6)); if (n < 2) puntas.push(b); if (!n) return
    for (let i = 0; i < (n > 2 ? 3 : 2); i++) crece(i % 2 ? m : b, V(d.x + (rnd() - 0.5) * 1.5, d.y * 0.55 + 0.1 + rnd() * 0.4, d.z + (rnd() - 0.5) * 1.5).normalize(), largo * 0.68, r * 0.62, n - 1)
  }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; crece(V(0.05, 0.5, 0), V(Math.cos(a), 0.62 + rnd() * 0.35, Math.sin(a)).normalize(), 0.44, 0.075, 3) }
  puntas.forEach((p, i) => { l.push(follaje(i + 5, 9, p, V(0.17, 0.09, 0.17), 0.055, verdes)); if (i % 3 === 0) for (let k = 0; k < 2; k++) { const q = p.clone().add(V((rnd() - 0.5) * 0.24, 0.05 + rnd() * 0.07, (rnd() - 0.5) * 0.24 + 0.06)); l.push(follaje(i * 9 + k, 9, q, V(0.035, 0.03, 0.035), 0.036, ['#ffffff', '#f6b9c4', '#ee8fa3'])) } })
  // terrón con cactus y piedras
  l.push(pinta(new T.CylinderGeometry(1.12, 0.82, 0.2, 13).translate(0, -1.16, 0), '#b9703c'), pinta(new T.CylinderGeometry(0.82, 0.42, 0.24, 11).translate(0, -1.38, 0), '#7a3a20'))
  for (const [x, z, h] of [[0.82, 0.3, 0.42], [-0.82, 0.32, 0.3]]) { l.push(barra(V(x, -1.06, z), V(x, -1.06 + h, z), 0.06, 0.056, '#6b7f45', 8), bola(x, -1.06 + h, z, 0.056, '#7c9150', 8, 6), barra(V(x, -0.95, z), V(x + 0.12, -0.9, z), 0.036, 0.036, '#6b7f45', 6), barra(V(x + 0.12, -0.92, z), V(x + 0.12, -0.96 + h * 0.8, z), 0.036, 0.034, '#6b7f45', 6)) }
  for (const [x, z, r] of [[0.5, 0.75, 0.09], [-0.45, 0.8, 0.12], [-0.6, 0.72, 0.06]]) l.push(pinta(new T.IcosahedronGeometry(r, 0).scale(1.2, 0.7, 1).translate(x, -1.03, z), '#b98a62'))
  return { mate: l, w: 900, h: 960, ojo: [1.2, 1.0, 6.9], mira: [0.03, -0.04, 0] }
}

function guanes(): Pieza {
  const rnd = azar(9), g = new T.IcosahedronGeometry(1, 14), p = g.attributes.position, v = V(), ruido = (x: number, y: number, z: number) => Math.sin(x * 3.1 + y * 1.7) * 0.05 + Math.sin(y * 5.3 + z * 2.2 + 1) * 0.03 + Math.sin(x * 8.1 - y * 6.7) * 0.012
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 / Math.pow(Math.abs(v.x) ** 4.5 + Math.abs(v.y) ** 4.5 + Math.abs(v.z) ** 4.5, 1 / 4.5); v.multiplyScalar(k * (1 + ruido(v.x, v.y, v.z))); p.setXYZ(i, v.x * 1.28 + v.y * 0.08, v.y * 0.98, v.z * 0.42) }
  const o = g.index ? g.toNonIndexed() : g; o.computeVertexNormals(); const q = o.attributes.position, c = new Float32Array(q.count * 3)
  for (let i = 0; i < q.count; i += 3) { const y = q.getY(i), x = q.getX(i), borde = Math.max(Math.abs(x) / 1.28, Math.abs(y)); C.set(borde > 0.93 ? '#8a6346' : Math.sin(y * 9 + Math.sin(x * 3) * 0.8) > 0.55 ? '#e0ad62' : '#d59c50').multiplyScalar(0.92 + rnd() * 0.14); for (let k = 0; k < 3; k++) C.toArray(c, (i + k) * 3) }
  o.setAttribute('color', new T.BufferAttribute(c, 3)); if (o.attributes.uv) o.deleteAttribute('uv')
  // el pigmento se proyecta sobre la roca, con bordes irregulares
  const roca = new T.Mesh(o, new T.MeshBasicMaterial()), rayo = new T.Raycaster(), vv: number[] = [], cc: number[] = []
  const sobre = (x: number, y: number) => { rayo.set(V(x, y, 3), V(0, 0, -1)); const h = rayo.intersectObject(roca)[0]; return V(x, y, (h?.point.z ?? 0.4) + 0.006) }
  const traza = (pts: number[][], ancho = 0.026) => { const fin: number[][] = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.035)); for (let k = 0; k < n; k++) fin.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } fin.push(pts[pts.length - 1])
    const w = fin.map(() => ancho * (0.72 + rnd() * 0.5)), N = fin.map((_, i) => { const a = fin[Math.max(0, i - 1)], b = fin[Math.min(fin.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] })
    for (let i = 0; i < fin.length - 1; i++) mete(vv, cc, [sobre(fin[i][0] - N[i][0] * w[i], fin[i][1] - N[i][1] * w[i]), sobre(fin[i + 1][0] - N[i + 1][0] * w[i + 1], fin[i + 1][1] - N[i + 1][1] * w[i + 1]), sobre(fin[i + 1][0] + N[i + 1][0] * w[i + 1], fin[i + 1][1] + N[i + 1][1] * w[i + 1]), sobre(fin[i][0] + N[i][0] * w[i], fin[i][1] + N[i][1] * w[i])], '#96271c', 0.85 + rnd() * 0.35) }
  const curva = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = TAU, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
  // figuras humanas de brazos en alto
  for (const [x, y, s] of [[-0.78, -0.02, 1], [-0.42, -0.1, 0.78]]) { traza(curva(x, y + 0.34 * s, 0.075 * s, 0.085 * s)); traza([[x, y + 0.25 * s], [x, y - 0.12 * s]], 0.045 * s); traza([[x - 0.2 * s, y + 0.4 * s], [x - 0.17 * s, y + 0.18 * s], [x + 0.17 * s, y + 0.18 * s], [x + 0.2 * s, y + 0.4 * s]]); traza([[x - 0.15 * s, y - 0.42 * s], [x - 0.11 * s, y - 0.18 * s], [x, y - 0.1 * s], [x + 0.11 * s, y - 0.18 * s], [x + 0.15 * s, y - 0.42 * s]]) }
  // óvalo con malla
  traza(curva(0.12, 0.5, 0.32, 0.2)); for (let i = -2; i <= 2; i++) { const h = 0.2 * Math.sqrt(1 - (i * 0.11 / 0.32) ** 2) * 0.8; traza([[0.12 + i * 0.11 - 0.05, 0.5 - h], [0.12 + i * 0.11 + 0.05, 0.5 + h]], 0.016); traza([[0.12 + i * 0.11 + 0.05, 0.5 - h], [0.12 + i * 0.11 - 0.05, 0.5 + h]], 0.016) }
  // sol de rayos, mano, espiral y líneas paralelas
  traza(curva(0.86, 0.48, 0.1, 0.1)); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; traza([[0.86 + Math.cos(a) * 0.14, 0.48 + Math.sin(a) * 0.14], [0.86 + Math.cos(a) * 0.23, 0.48 + Math.sin(a) * 0.23]], 0.017) }
  for (let i = 0; i < 5; i++) { const a = 0.65 + i * 0.42; traza([[0.06 + Math.cos(a) * 0.05, -0.13 + Math.sin(a) * 0.05], [0.06 + Math.cos(a) * (i ? 0.22 : 0.17), -0.13 + Math.sin(a) * (i ? 0.22 : 0.17)]], 0.023) } traza([[0.0, -0.14], [0.11, -0.14]], 0.06); traza([[0.055, -0.15], [0.055, -0.3]], 0.04)
  traza(Array.from({ length: 60 }, (_, i) => { const a = i * 0.27, r = 0.03 + i * 0.0036; return [0.6 + Math.cos(a) * r, -0.1 + Math.sin(a) * r] }), 0.018)
  for (let k = 0; k < 3; k++) traza(Array.from({ length: 23 }, (_, i) => [-0.62 + i * 0.075, -0.6 - k * 0.09 + (i % 2 ? 0.045 : -0.02)]), 0.016)
  for (let i = 0; i < 6; i++) traza([[0.96 + i * 0.032, -0.32], [0.94 + i * 0.032, 0.0 - i * 0.012]], 0.0085)
  return { mate: [o, caras(vv, cc)], w: 1000, h: 820, ojo: [-0.9, 0.55, 5.6], mira: [0.02, 0, 0] }
}

function escalada(): Pieza {
  const l: G[] = [], rnd = azar(12), v: number[] = [], c: number[] = [], A = 26, B = 50
  // pared de arenisca: capas con repisas, borde irregular y espesor
  const capas = ['#c9793f', '#e0ad6e', '#d9955a', '#ecc793', '#b8602f', '#dca063', '#e8bd80', '#c4683a']
  const P = (i: number, j: number) => { const u = i / A * 2 - 1, y = (j / B * 2 - 1) * 1.32, e = 0.86 + 0.07 * Math.sin(y * 4 + (u > 0 ? 1 : 3)) + 0.03 * Math.sin(y * 13), f = (y * 3.1 + 9 + 0.12 * Math.sin(u * 3)) % 1; return V(u * e + Math.sin(j * 5 + i * 9) * 0.008, y + (j === B ? 0.05 * Math.sin(i * 0.9) : 0), 0.1 * Math.sin(y * 1.9 + 0.6) - 0.09 * f + 0.045 * Math.sin(i * 1.3 + Math.floor(y * 3.1 + 9) * 2.1) + (rnd() - 0.5) * 0.02 - Math.abs(u) ** 7 * 0.12) }
  const R0 = Array.from({ length: A + 1 }, (_, i) => Array.from({ length: B + 1 }, (_, j) => P(i, j))), tono = (p: T.Vector3) => capas[Math.floor(p.y * 3.1 + 9 + 0.12 * Math.sin(p.x * 3)) % 8]
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) mete(v, c, [R0[i][j], R0[i + 1][j], R0[i + 1][j + 1], R0[i][j + 1]], tono(R0[i][j]), 0.92 + rnd() * 0.15)
  const atras = (p: T.Vector3) => V(p.x * 0.97, p.y, -0.6)
  for (let j = 0; j < B; j++) mete(v, c, [R0[A][j], atras(R0[A][j]), atras(R0[A][j + 1]), R0[A][j + 1]], tono(R0[A][j]), 0.9)
  for (let i = 0; i < A; i++) mete(v, c, [R0[i][B], R0[i + 1][B], atras(R0[i + 1][B]), atras(R0[i][B])], '#a89a58')
  l.push(caras(v, c), follaje(2, 60, V(-0.4, 1.42, -0.2), V(0.4, 0.11, 0.25), 0.075, ['#6f8a35', '#5d7530', '#8a9a46']), follaje(4, 34, V(0.5, 1.38, -0.25), V(0.28, 0.08, 0.2), 0.07, ['#7d7340', '#8a9a46']))
  const piel = '#b97a55', roja = '#d8402a', pant = '#2f4a5a', z = 0.2
  const cad = V(0.06, -0.12, z + 0.16), pecho = V(0.0, 0.2, z + 0.13), cuello = V(-0.02, 0.31, z + 0.13)
  l.push(barra(cad, pecho, 0.085, 0.115, roja, 9), barra(pecho, cuello, 0.115, 0.05, roja, 9), bola(cad.x, cad.y, cad.z, [0.095, 0.08, 0.085], pant), bola(-0.03, 0.4, z + 0.15, 0.075, piel), bola(-0.03, 0.43, z + 0.15, [0.09, 0.07, 0.095], '#f0b23c'))
  const lim = (a: T.Vector3, b: T.Vector3, c: T.Vector3, r: number, t1: string, t2: string) => l.push(barra(a, b, r, r * 0.85, t1, 8), bola(b.x, b.y, b.z, r * 0.85, t1, 8, 6), barra(b, c, r * 0.8, r * 0.6, t2, 8), bola(c.x, c.y, c.z, r * 0.85, t2, 8, 6))
  lim(V(-0.09, 0.27, z + 0.13), V(-0.27, 0.4, z + 0.17), V(-0.25, 0.66, z + 0.05), 0.042, roja, piel); lim(V(0.09, 0.26, z + 0.13), V(0.29, 0.28, z + 0.2), V(0.41, 0.46, z + 0.04), 0.042, roja, piel)
  lim(V(0.0, -0.15, z + 0.16), V(-0.27, -0.13, z + 0.28), V(-0.3, -0.43, z + 0.06), 0.056, pant, pant); lim(V(0.11, -0.16, z + 0.16), V(0.25, -0.42, z + 0.22), V(0.2, -0.73, z + 0.06), 0.056, pant, pant)
  l.push(bola(-0.32, -0.47, z + 0.08, [0.075, 0.035, 0.045], '#f4ead8', 9, 6), bola(0.22, -0.78, z + 0.08, [0.075, 0.035, 0.045], '#f4ead8', 9, 6), barra(V(-0.03, -0.09, z + 0.24), V(0.14, -0.09, z + 0.24), 0.02, 0.02, '#f0b23c', 6))
  const cu = new T.CatmullRomCurve3([V(0.06, -0.09, z + 0.26), V(0.1, -0.5, z + 0.3), V(-0.04, -0.9, z + 0.18), V(0.06, -1.36, z + 0.16)]); l.push(pinta(new T.TubeGeometry(cu, 40, 0.011, 6), '#1f8a9a'), pinta(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.05, -0.08, z + 0.26), V(0.12, 0.25, z + 0.3), V(0.08, 0.86, z + 0.03)]), 30, 0.011, 6), '#1f8a9a'))
  l.push(pinta(new T.TorusGeometry(0.035, 0.009, 6, 12).translate(0.08, 0.86, z + 0.05), '#d8d4cc'))
  return { mate: l, w: 760, h: 1000, ojo: [2.6, 0.5, 6], mira: [0, 0.05, 0] }
}

function estratos(): Pieza {
  const N = 84, L = 2.6, tonos = ['#5a2417', '#7a2f1c', '#a63f22', '#c4683a', '#b5532c', '#d98f4e', '#e8bd80', '#c9793f', '#ecc98f', '#f3dcae'], v: number[] = [], c: number[] = [], rnd = azar(5)
  const cauce = (z: number) => Math.sin(z * 2.1) * 0.24, alto = (x: number, z: number) => { const d = Math.abs(x - cauce(z)), y = Math.min(1, Math.max(0, (d - 0.1) / 0.92)), g = Math.floor(y * 6) / 6 + Math.pow(y * 6 % 1, 3.2) / 6; return -0.12 + (g * 0.82 + 0.06 * Math.sin(x * 9 + z * 5) * y) - 0.1 * Math.abs(Math.sin(z * 6 + (x > 0 ? 1 : 0))) * y * (1 - y) * 3 }
  const color = (y: number, x: number, z: number) => tonos[Math.max(0, Math.min(9, Math.floor((y + 0.06 * Math.sin(x * 1.7 + z) + 0.95) / 1.72 * 10)))], P = (i: number, j: number) => { const x = (i / N - 0.5) * L, z = (j / N - 0.5) * L * 0.8; return V(x, alto(x, z), z) }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], y = (q[0].y + q[2].y) / 2, agua = Math.abs(q[0].x - cauce(q[0].z)) < 0.1; mete(v, c, q, agua ? '#4f9db8' : y > 0.66 ? (rnd() < 0.5 ? '#8f9a4a' : '#a8a255') : color(y, q[0].x, q[0].z), 0.92 + rnd() * 0.14) }
  // caras cortadas, con las capas a la vista
  const F = 34, base = -0.95; const lado = (A: (k: number) => T.Vector3, n: number) => { for (let k = 0; k < n; k++) for (let f = 0; f < F; f++) { const a = A(k), b = A(k + 1), h = (p: T.Vector3, t: number) => V(p.x, base + (p.y - base) * t, p.z), q = [h(a, f / F), h(b, f / F), h(b, (f + 1) / F), h(a, (f + 1) / F)], y = (q[0].y + q[2].y) / 2; mete(v, c, q, color(y, a.x, a.z), 0.94 + rnd() * 0.1) } }
  lado(k => P(k, N), N); lado(k => P(N, N - k), N)
  const l = [caras(v, c)]; for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * L * 0.96, z = (rnd() - 0.5) * L * 0.76, y = alto(x, z); if (y < 0.55) continue; l.push(follaje(i + 3, 12, V(x, y + 0.045, z), V(0.05, 0.045, 0.05), 0.034, ['#5d7530', '#6f8a35', '#4f6a2c'])) }
  // amonita, recuerdo del mar que hubo aquí
  const am = Array.from({ length: 90 }, (_, i) => { const a = i * 0.2, r = 0.02 + i * 0.0019; return V(-0.72 + Math.cos(a) * r, -0.5 + Math.sin(a) * r, L * 0.4 + 0.01) }); for (let i = 0; i < 89; i++) l.push(barra(am[i], am[i + 1], 0.008 + i * 0.0003, 0.008 + (i + 1) * 0.0003, i % 4 < 2 ? '#f3dcae' : '#dcbc85', 6))
  return { mate: l, w: 1000, h: 820, ojo: [3.3, 3.1, 5.4], mira: [0.03, -0.25, 0] }
}

/** Loza de torno: perfil [radio, altura]. */
const torno = (perfil: number[][], tono: string, n = 40) => { const g = new T.LatheGeometry(perfil.map(([x, y]) => new T.Vector2(x, y)), n); return adapta(pintaBase(g, tono)) }
const PLATO = { w: 900, h: 700, ojo: [0, 2.85, 3.75] as [number, number, number], mira: [0, 0.06, 0] as [number, number, number], suelo: 0 }

function mute(): Pieza {
  const rnd = azar(7), l: G[] = [], b = [torno([[0, 0.03], [0.6, 0.03], [1.12, 0.12], [1.14, 0.15], [0.62, 0.07], [0, 0.07]], '#b8683c'), torno([[0.36, 0.07], [0.44, 0.1], [0.78, 0.34], [0.86, 0.56], [0.88, 0.6], [0.83, 0.6], [0.76, 0.42], [0.5, 0.2], [0, 0.18]], '#f7f0e4'), pinta(new T.CylinderGeometry(0.8, 0.8, 0.02, 40).translate(0, 0.5, 0), '#e08a2a')]
  for (const s of [-1, 1]) b.push(pinta(new T.TorusGeometry(0.11, 0.03, 8, 14, Math.PI).rotateX(Math.PI / 2).rotateY(s * Math.PI / 2).translate(s * 0.85, 0.54, 0), '#f7f0e4'))
  const en = () => { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.7; return [Math.cos(a) * r, Math.sin(a) * r] }
  for (let i = 0; i < 95; i++) { const [x, z] = en(); b.push(bola(x, 0.52, z, [0.045 + rnd() * 0.012, 0.038, 0.04], ['#f6d873', '#f9e6a4', '#f2c94c'][(rnd() * 3) | 0], 8, 6)) }
  for (let i = 0; i < 15; i++) { const [x, z] = en(); l.push(pinta(new T.BoxGeometry(0.095, 0.075, 0.095).rotateY(rnd() * 3).rotateZ(rnd() * 0.5).translate(x, 0.535, z), i % 3 ? '#e2642a' : '#f0dc9a')) }
  for (let i = 0; i < 8; i++) { const [x, z] = en(); l.push(pinta(new T.IcosahedronGeometry(0.095 + rnd() * 0.04, 0).scale(1.25, 0.6, 1).rotateY(rnd() * 3).translate(x * 0.85, 0.545, z * 0.85), ['#8a4a2c', '#a55f3a'][i % 2])) }
  l.push(follaje(5, 60, V(0.02, 0.58, 0.02), V(0.22, 0.045, 0.2), 0.034, ['#5f8f2f', '#7fae3f', '#e9f0d0', '#4a7a2a']))
  return { ...PLATO, mate: l, brillo: b }
}
function cabro(): Pieza {
  const rnd = azar(13), l: G[] = [], b = [torno([[0, 0.02], [0.75, 0.02], [1.2, 0.13], [1.23, 0.17], [1.18, 0.17], [0.76, 0.08], [0, 0.08]], '#9c4a2c')]
  // arroz con pepitoria
  for (let i = 0; i < 420; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()), h = Math.sqrt(1 - r * r * 0.96) * 0.25; l.push(bola(-0.48 + Math.cos(a) * r * 0.4, 0.09 + h, -0.1 + Math.sin(a) * r * 0.42, [0.034, 0.014, 0.014], ['#7a4a2c', '#5c3420', '#96643c', '#c9a06a'][(rnd() * 4) | 0], 5, 4).rotateY(0)) }
  l.push(pinta(new T.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI / 2).scale(0.4, 0.24, 0.42).translate(-0.48, 0.09, -0.1), '#5c3420'))
  // costillas asadas
  for (let i = 0; i < 4; i++) { const x = 0.08 + i * 0.19, g = new T.IcosahedronGeometry(0.17, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.68 + 0.12 * Math.sin(p.getZ(k) * 30)), p.getY(k) * 0.75, p.getZ(k) * 1.7); b.push(pinta(g.rotateY(-0.35).translate(x, 0.2, -0.22 + i * 0.05), ['#8a3f20', '#7a341b', '#9a4c26', '#85391e'][i])); l.push(barra(V(x - 0.06, 0.24, -0.02 + i * 0.05), V(x - 0.2, 0.36, 0.34 + i * 0.05), 0.028, 0.024, '#f3e6cc', 7), bola(x - 0.2, 0.36, 0.34 + i * 0.05, 0.036, '#f3e6cc', 8, 6)) }
  // yuca, limón y ají
  for (const [x, z, a] of [[-0.35, 0.56, 0.3], [-0.1, 0.64, -0.1], [-0.28, 0.72, 0.12]]) l.push(pinta(new T.CylinderGeometry(0.062, 0.075, 0.46, 7).rotateZ(Math.PI / 2).rotateY(a).translate(x, 0.15 + (z > 0.7 ? 0 : 0.02), z), '#f8efcf'))
  l.push(bola(0.74, 0.19, 0.42, [0.13, 0.11, 0.13], '#8fb53a', 14, 10), pinta(new T.CylinderGeometry(0.1, 0.1, 0.01, 14).rotateX(1.1).translate(0.72, 0.24, 0.52), '#d8e88a'))
  b.push(torno([[0, 0.05], [0.13, 0.06], [0.2, 0.2], [0.17, 0.2], [0.11, 0.1], [0, 0.1]], '#f0e2c8', 22).translate(0.42, 0.05, 0.6), pinta(new T.CylinderGeometry(0.165, 0.165, 0.012, 20).translate(0.42, 0.225, 0.6), '#c8371f')); l.push(follaje(8, 16, V(0.42, 0.24, 0.6), V(0.11, 0.012, 0.11), 0.022, ['#5f8f2f', '#f4ead8', '#7fae3f']))
  l.push(follaje(18, 34, V(-0.82, 0.18, 0.38), V(0.17, 0.06, 0.15), 0.06, ['#5f8f2f', '#7fae3f', '#4a7a2a']))
  return { ...PLATO, mate: l, brillo: b }
}
function hormiga(s: number, tono: string) {
  const l = [bola(-0.17, 0.12, 0, [0.15, 0.125, 0.13], tono, 12, 9), bola(0.03, 0.1, 0, [0.075, 0.065, 0.06], '#4a1d12', 9, 7), bola(0.14, 0.11, 0, [0.062, 0.055, 0.07], '#3a1610', 9, 7)]
  for (const z of [-1, 1]) { for (const k of [-0.05, 0.02, 0.08]) l.push(barra(V(k * 0.6 + 0.02, 0.09, z * 0.04), V(k * 1.6, 0.14, z * 0.13), 0.011, 0.009, '#3a1610', 4), barra(V(k * 1.6, 0.14, z * 0.13), V(k * 2.2, 0.0, z * 0.19), 0.009, 0.006, '#3a1610', 4)); l.push(barra(V(0.18, 0.13, z * 0.03), V(0.27, 0.19, z * 0.08), 0.007, 0.005, '#3a1610', 4)) }
  return une(l).scale(s, s, s)
}
function hormigas(): Pieza {
  const rnd = azar(31), rojos = ['#6a2414', '#7d2e18', '#4c1a10', '#8a3a20'], b: G[] = [], l = [torno([[0, 0.02], [0.42, 0.02], [0.72, 0.2], [0.84, 0.44], [0.85, 0.5], [0.78, 0.5], [0.66, 0.28], [0, 0.22]], '#b8683c'), torno([[0.845, 0.43], [0.858, 0.45], [0.858, 0.48], [0.848, 0.5]], '#f0d9a8')]
  l.push(pinta(new T.CylinderGeometry(0.74, 0.6, 0.12, 24).translate(0, 0.36, 0), '#3a1610'))
  for (let i = 0; i < 120; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.68, h = 0.4 + (1 - (r / 0.7) ** 2) * 0.2; b.push(hormiga(0.72 + rnd() * 0.25, rojos[(rnd() * 4) | 0]).rotateZ((rnd() - 0.5) * 1.2).rotateX((rnd() - 0.5) * 1.2).rotateY(rnd() * TAU).translate(Math.cos(a) * r, h, Math.sin(a) * r)) }
  for (const [x, z, a] of [[-0.98, 0.5, 0.5], [0.95, 0.62, 2.4], [0.3, 1.02, -0.3]]) b.push(hormiga(1.15, rojos[1]).rotateY(a).translate(x, 0.01, z))
  for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = 0.95 + rnd() * 0.3; l.push(caja(Math.cos(a) * r, 0.01, Math.sin(a) * r, 0.016, 0.016, 0.016, '#ffffff')) }
  return { ...PLATO, ojo: [0, 3.4, 4.45], mate: l, brillo: b }
}
function bocadillo(): Pieza {
  const l: G[] = [], b: G[] = [], v: number[] = [], c: number[] = [], rnd = azar(17)
  // hoja de bijao abierta, con sus nervios
  const N = 30, M = 18, P = (i: number, j: number) => { const u = i / N * 2 - 1, w = j / M * 2 - 1, an = 0.74 * Math.sqrt(Math.max(0.05, 1 - Math.abs(u) ** 3.2)); return V(u * 1.3, 0.02 + Math.pow(Math.abs(w), 2.4) * 0.3 + Math.pow(Math.abs(u), 4) * 0.22 + (i % 2) * 0.018, w * an + 0.05) }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) mete(v, c, [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], j === 8 || j === 9 ? '#e6cf96' : i % 2 ? '#c9a864' : '#b8954f', 0.92 + rnd() * 0.16)
  l.push(caras(v, c))
  const bloque = (x: number, y: number, z: number, a: number, w = 0.62) => { const k = [['#74211a', 0.12], ['#e3a878', 0.075], ['#86291d', 0.12]] as const; let h = y; for (const [t, e] of k) { b.push(caja(0, h + e / 2, 0, w, e, 0.36, t).rotateY(a).translate(x, 0, z)); h += e } for (let i = 0; i < 26; i++) b.push(caja((rnd() - 0.5) * w * 0.9, h, (rnd() - 0.5) * 0.32, 0.014, 0.01, 0.014, '#f6d9c4').rotateY(a).translate(x, 0, z)) }
  bloque(-0.36, 0.05, 0.02, 0.35); bloque(0.36, 0.05, 0.16, -0.25); bloque(0.02, 0.365, 0.06, 0.08)
  return { ...PLATO, ojo: [0, 3.4, 4.45], mate: l, brillo: b }
}

export const FIGURAS: Record<string, () => Pieza> = { escalada, cucarachero, colibri, ceiba, guanes, estratos, mute, cabro, hormigas, bocadillo }

const R = new T.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true })
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setClearColor(0, 0); R.outputColorSpace = T.LinearSRGBColorSpace

/** Normales suaves, salvo en las aristas marcadas: así las líneas salen solo donde hay un borde de verdad. */
function suaviza(g: G) {
  const p = g.attributes.position, n = new Float32Array(p.count * 3), vecinas = new Map<string, T.Vector3[]>(), a = V(), b = V(), c = V(), cara: T.Vector3[] = []
  const clave = (i: number) => `${Math.round(p.getX(i) * 2000)},${Math.round(p.getY(i) * 2000)},${Math.round(p.getZ(i) * 2000)}`
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2)
    const f = b.clone().sub(a).cross(c.clone().sub(a)); cara.push(f)
    for (let k = 0; k < 3; k++) { const q = clave(i + k), l = vecinas.get(q); if (l) l.push(f); else vecinas.set(q, [f]) }
  }
  for (let i = 0; i < p.count; i++) { const f = cara[(i / 3) | 0].clone().normalize(), s = V(); for (const o of vecinas.get(clave(i))!) if (o.clone().normalize().dot(f) > 0.45) s.add(o); s.normalize().toArray(n, i * 3) }
  g.setAttribute('normal', new T.BufferAttribute(n, 3)); return g
}

// Primero se retrata el modelo en capas de datos: color, normal y distancia, número de pieza y luz.
const dato = (salida: string) => new T.ShaderMaterial({
  side: T.DoubleSide,
  vertexShader: 'attribute vec3 color; attribute float pieza; varying vec3 vC,vN; varying float vZ; flat varying float vP; void main(){ vC=color; vP=pieza; vN=normalMatrix*normal; vec4 m=modelViewMatrix*vec4(position,1.); vZ=-m.z; gl_Position=projectionMatrix*m; }',
  fragmentShader: `varying vec3 vC,vN; varying float vZ; flat varying float vP; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=${salida}; }`,
})
const COLOR = dato('vec4(pow(vC,vec3(1./2.2)),1.)'), NORMAL = dato('vec4(n,vZ)'), PIEZA = dato('vec4(vP,0.,0.,1.)'), LUZ = new T.MeshLambertMaterial({ side: T.DoubleSide })

const U = { A: { value: null as T.Texture | null }, N: { value: null as T.Texture | null }, I: { value: null as T.Texture | null }, L: { value: null as T.Texture | null }, S: { value: null as T.Texture | null }, r: { value: new T.Vector2() }, g: { value: 1 }, franjas: { value: 1 }, salto: { value: 0.09 }, caso: { value: 0 }, arriba: { value: new T.Vector3() }, tinta: { value: new T.Vector3() } }
const COMUN = `precision highp float; varying vec2 v; uniform sampler2D A,N,I,L,S; uniform vec2 r; uniform float g,franjas,salto,caso; uniform vec3 tinta,arriba;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return n(p)*.5+n(p*2.1+7.)*.3+n(p*4.3+3.)*.2; }
float pieza(vec2 p){ return texture2D(I,p/r).r; }
float hay(vec2 p){ return step(.5,pieza(p)); }`
const TRAZOS = `
float linea(vec2 p,float t,float dn,float dc){ float i0=pieza(p); vec4 n0=texture2D(N,p/r); vec3 c0=texture2D(A,p/r).rgb; float s=0.;
 for(int k=0;k<14;k++){ float a=float(k)*.4488; vec2 q=p+vec2(cos(a),sin(a))*t; float i1=pieza(q); vec4 n1=texture2D(N,q/r);
  if((i0<.5)!=(i1<.5)) s++; else if(i0>.5&&(abs(i0-i1)>.1||abs(n0.w-n1.w)>salto||dot(n0.xyz,n1.xyz)<dn||distance(c0,texture2D(A,q/r).rgb)>dc)) s++; }
 return smoothstep(1.,4.5,s); }
float rayas(vec2 p,float ang,float ancho,float lleno){ vec2 d=vec2(cos(ang),sin(ang)); float x=dot(p,d)+(fbm(p*.012)-.5)*ancho*1.6,y=dot(p,vec2(-d.y,d.x)),w=lleno*(.7+.6*n(vec2(y*.02,floor(x/ancho)*7.3))); return 1.-smoothstep(w-.09,w+.09,abs(fract(x/ancho)-.5)*2.); }`
const paso = (cuerpo: string) => new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: COMUN + cuerpo })
/** Empareja los colores de las caras vecinas sin borrar las franjas (filtro de Kuwahara). */
const EMPAREJA = paso(`void main(){ vec2 p=v*r; float i0=pieza(p); if(i0<.5){ gl_FragColor=vec4(0); return; } vec3 mejor=texture2D(A,v).rgb; float menor=1e9;
 for(int k=0;k<8;k++){ float a=float(k)*.7854; vec2 d=vec2(cos(a),sin(a)),e=vec2(-d.y,d.x); vec3 m=vec3(0),s=vec3(0); float c=0.;
  for(int i=0;i<5;i++) for(int j=-2;j<=2;j++){ vec2 q=p+d*float(i)*2.4*g+e*float(j)*.75*g*float(i); if(abs(pieza(q)-i0)<.1){ vec3 t=texture2D(A,q/r).rgb; m+=t; s+=t*t; c++; } }
  if(c>4.){ m/=c; s=abs(s/c-m*m); float x=(s.r+s.g+s.b)/sqrt(c); if(x<menor){ menor=x; mejor=m; } } }
 gl_FragColor=vec4(mejor,1.); }`)
/** Una sola tinta: manchas llenas, bordes raspados y desgaste. caso: 1 arte guane, 2 pared de escalada, 3 corte del cañón. */
const PIGMENTO = paso(TRAZOS + `
void main(){ vec2 p=v*r,q=p+(vec2(fbm(p*.011),fbm(p*.011+50.))-.5)*15.*g+(vec2(n(p*.05),n(p*.05+9.))-.5)*5.*g; float d=hay(q),al; vec3 c=texture2D(A,q/r).rgb; float claro=dot(c,vec3(.3,.59,.11)),luz=texture2D(L,q/r).r;
 float raspado=max(linea(q,(1.8+fbm(p*.02)*1.8)*g,.1,9.),linea(q,1.5*g,.5,mix(9.,.24,franjas))), dentro=hay(q+vec2(7,0)*g)*hay(q-vec2(7,0)*g)*hay(q+vec2(0,7)*g)*hay(q-vec2(0,7)*g);
 al=d*(1.-raspado*dentro)*(1.-step(.66,claro)*step(.45,luz)*franjas*smoothstep(.2,.5,rayas(q,.4,11.*g,.62)));
 if(caso>2.5) { float corte=step(abs(dot(texture2D(N,q/r).xyz,arriba)),.04),t=claro+(n(p*.03)-.5)*.02; al=d*mix(mix(max(step(t,.50),step(luz,.34)),step(t,.23)+step(.31,t)*step(t,.46)+step(.58,t)*step(t,.69),corte),1.,linea(q,2.6*g,.1,9.)); }
 else if(caso>1.5){ if(pieza(q)<1.5) al=d*max(linea(q,3.*g,.35,9.),step(claro,.56)*rayas(q,1.57,15.*g,.42)*.9); }
 else if(caso>.5) al=d*max(smoothstep(.30,.36,c.r-c.g)*step(c.g,.36),linea(q,3.4*g,-.9,9.));
 al*=smoothstep(.17,.23,fbm(p*.05+11.)*.75+fbm(p*.16)*.25)*.95; gl_FragColor=vec4(tinta*(.92+.16*fbm(p*.03))*al,al); }`)

/** Tinta y color: tres tonos planos, algo corridos del contorno, línea de grosor irregular y sombras de rayitas. */
const TINTA = paso(TRAZOS + `
void pon(inout vec4 o,vec3 c,float a){ a=clamp(a,0.,1.); float t=a+o.a*(1.-a); o=vec4(mix(o.rgb,c,a/max(1e-4,t)),t); }
void main(){ vec2 p0=v*r,p=p0+(vec2(fbm(p0*.011),fbm(p0*.011+50.))-.5)*9.*g+(vec2(n(p0*.08),n(p0*.08+9.))-.5)*2.2*g,q=p+vec2(4.,-3.)*g; vec4 o=vec4(0); vec3 negro=vec3(.13,.055,.04);
 float dentro=hay(p),luz=texture2D(L,p/r).r,l=texture2D(L,q/r).r+(n(p*.05)-.5)*.07; vec3 b=texture2D(A,q/r).rgb; b=clamp(mix(vec3(dot(b,vec3(.3,.59,.11))),b,1.22),0.,1.);
 vec3 c=l<.40?mix(b,b*vec3(.66,.46,.44),.85):l>.86?mix(b,vec3(1.,.95,.82),.34):b*1.06;
 pon(o,negro,step(.4,texture2D(S,p/r).r*(1.-dentro))*.26); pon(o,c,hay(q));
 pon(o,negro,(1.-smoothstep(.16,.2,l))*dentro*rayas(p,.9,11.*g,.34)*.8);
 float borde=linea(p,(2.1+2.6*fbm(p0*.013+20.)+(luz<.4?1.1:0.))*g,-.2,9.),fina=linea(p,1.5*g,.45,mix(9.,.3,franjas))*step(.34,n(p0*.02+5.));
 pon(o,negro,max(borde,fina*.9)); gl_FragColor=vec4(o.rgb*o.a,o.a); }`)

const lamina = (w: number, h: number) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
const papel = new T.Mesh(new T.PlaneGeometry(2, 2)), mesa = new T.Scene(), quieta = new T.Camera(); papel.frustumCulled = false; mesa.add(papel)
const ROJO = [0.56, 0.155, 0.095], CLARO = [0.965, 0.88, 0.74]

/** Quita el margen transparente. Los platos lo conservan para quedar todos a la misma escala. */
function recorta(o: HTMLCanvasElement) {
  const d = o.getContext('2d')!.getImageData(0, 0, o.width, o.height).data; let x0 = o.width, y0 = o.height, x1 = 0, y1 = 0
  for (let j = 0; j < o.height; j++) for (let i = 0; i < o.width; i++) if (d[(j * o.width + i) * 4 + 3] > 8) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j) }
  const r = document.createElement('canvas'); r.width = x1 - x0 + 1; r.height = y1 - y0 + 1; r.getContext('2d')!.drawImage(o, -x0, -y0); return r
}
const ROCA = new URLSearchParams(location.search).get('estilo') === 'roca'
/** Modela la figura, la retrata en capas de datos y la dibuja en el estilo elegido. */
function dibuja(f: Pieza, nombre: string) {
  const w = f.w * 2, h = f.h * 2, e = new T.Scene(), cam = new T.PerspectiveCamera(26, f.w / f.h, 0.1, 40), sol = new T.DirectionalLight('#fff', Math.PI)
  cam.position.set(...f.ojo); cam.lookAt(...f.mira); cam.updateMatrixWorld(); U.arriba.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse)
  // los dibujos guanes son parte de la roca: una sola pieza
  const m = new T.Mesh<G, T.Material>(une([...f.mate, ...(f.brillo ?? [])].map((g, i) => { const o = suaviza(adapta(g)); o.setAttribute('pieza', new T.BufferAttribute(new Float32Array(o.attributes.position.count).fill(nombre === 'guanes' ? 1 : i + 1), 1)); return o })), COLOR)
  m.castShadow = m.receiveShadow = true
  sol.position.set(-3.2, 5, 4.2); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); Object.assign(sol.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4 }); sol.shadow.bias = -0.0008; sol.shadow.normalBias = 0.02; e.add(m, sol)
  const [a, n, i, l, s, k] = Array.from({ length: 6 }, () => lamina(w, h))
  for (const [t, q] of [[a, COLOR], [n, NORMAL], [i, PIEZA], [l, LUZ]] as const) { m.material = q; R.setRenderTarget(t); R.clear(); R.render(e, cam) }
  // la sombra que cae sobre la mesa, en su propia capa
  R.setRenderTarget(s); R.clear()
  if (f.suelo !== undefined) { const p = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShadowMaterial({ color: '#fff', opacity: 1 })); p.receiveShadow = true; p.position.y = f.suelo; m.material = new T.MeshBasicMaterial({ color: '#000', side: T.DoubleSide }); e.add(p); R.render(e, cam) }
  U.S.value = s.texture; U.A.value = a.texture; U.N.value = n.texture; U.I.value = i.texture; U.L.value = l.texture; U.r.value.set(w, h); U.g.value = 1
  papel.material = EMPAREJA; R.setRenderTarget(k); R.render(mesa, quieta); R.setRenderTarget(null)
  U.A.value = k.texture; U.g.value = nombre === 'hormigas' ? 0.8 : f.suelo !== undefined ? 1 : 1.15; U.salto.value = nombre === 'ceiba' ? 0.5 : 0.09
  U.franjas.value = ['guanes', 'estratos', 'escalada', 'ceiba'].includes(nombre) ? 0 : 1; U.caso.value = ['', 'guanes', 'escalada', 'estratos'].indexOf(nombre) + (['guanes', 'escalada', 'estratos'].includes(nombre) ? 0 : 1)
  // sobre las capas oscuras la tinta es clara
  U.tinta.value.fromArray(['guanes', 'estratos'].includes(nombre) ? CLARO : ROJO)
  R.setSize(w, h, false); papel.material = ROCA ? PIGMENTO : TINTA; R.clear(); R.render(mesa, quieta)
  const o = document.createElement('canvas'), x = o.getContext('2d')!; o.width = f.w; o.height = f.h; x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, f.w, f.h)
  // pocos niveles de transparencia: no se nota y la imagen pesa mucho menos
  if (ROCA) { const d = x.getImageData(0, 0, f.w, f.h); for (let q = 3; q < d.data.length; q += 4) d.data[q] = Math.round(d.data[q] / 51) * 51; x.putImageData(d, 0, 0) }
  for (const t of [a, n, i, l, s, k]) t.dispose()
  return (f.suelo === undefined ? recorta(o) : o).toDataURL('image/webp', ROCA ? 0.72 : 0.7)
}
for (const [n, f] of Object.entries(FIGURAS)) { const g = document.createElement('figure'), a = document.createElement('a'), i = new Image(); i.src = a.href = dibuja(f(), n); a.download = `${n}.webp`; i.alt = n; if (ROCA && ['guanes', 'estratos'].includes(n)) i.style.background = '#6d2518'; a.append(i); g.append(n, a); document.body.append(g) }
document.body.dataset.listo = 'si'
