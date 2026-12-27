import * as T from 'three'
import type { Relieve } from './relieve'
import { PUEBLO, PUENTE } from './lugares'
import { PUNTOS } from './camara'
import { enParque } from './parque'
import { MATE, barra, copias, follaje, pinta, une, type Copia } from './piezas'
import { TAU, V, azar } from './util'

const SECO = ['#6d6a34', '#7d7340', '#585a2c', '#8a7c48'], VERDE = ['#4c5e28', '#5d6c30', '#3e5224']

function cactus(semilla: number) {
  const r = azar(semilla), l: T.BufferGeometry[] = [], tono = '#5b6b3e'
  const col = (a: T.Vector3, b: T.Vector3, g: number) => { l.push(barra(a, b, g, g * 0.92, tono, 7)); l.push(pinta(new T.SphereGeometry(g * 0.92, 7, 4, 0, TAU, 0, Math.PI / 2).translate(b.x, b.y, b.z), '#74804c')) }
  col(V(0, -0.1, 0), V(0, 1, 0), 0.075)
  for (let i = 0; i < 4; i++) { const a = r() * TAU, y = 0.22 + r() * 0.4, d = 0.16 + r() * 0.08, x = Math.cos(a) * d, z = Math.sin(a) * d; l.push(barra(V(0, y, 0), V(x, y + 0.07, z), 0.05, 0.055, tono, 6)); col(V(x, y + 0.04, z), V(x * 1.08, y + 0.28 + r() * 0.4, z * 1.08), 0.055) }
  return une(l)
}
/** Ceiba barrigona: el árbol de tronco hinchado propio de este cañón. */
function ceiba(semilla: number) {
  const r = azar(semilla), perfil = [[0.13, -0.08], [0.15, 0.05], [0.2, 0.22], [0.215, 0.38], [0.17, 0.56], [0.09, 0.72], [0.06, 0.84]].map(([x, y]) => new T.Vector2(x, y))
  const l = [pinta(new T.LatheGeometry(perfil, 10), '#a4745a')]
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU + r() * 0.6, d = 0.24 + r() * 0.16, m = V(Math.cos(a) * d * 0.55, 0.93 + r() * 0.05, Math.sin(a) * d * 0.55), f = V(Math.cos(a) * d, 1.08 + r() * 0.12, Math.sin(a) * d)
    l.push(barra(V(0, 0.8, 0), m, 0.035, 0.022, '#96705a', 4), barra(m, f, 0.022, 0.01, '#96705a', 4), follaje(semilla * 7 + i, 18, f, V(0.2, 0.08, 0.2), 0.062, VERDE))
  }
  return une(l)
}
function arbol(semilla: number, tonos: string[], n = 120) {
  const r = azar(semilla), l = [barra(V(0, -0.1, 0), V(0.04, 0.45, 0.02), 0.045, 0.03, '#5c4634')]
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + r(), p = V(Math.cos(a) * 0.24, 0.66 + r() * 0.12, Math.sin(a) * 0.24); l.push(barra(V(0.04, 0.42, 0.02), p, 0.026, 0.012, '#5c4634', 4), follaje(semilla * 5 + i, n / 4, p, V(0.27, 0.15, 0.27), 0.075, tonos)) }
  return une(l)
}
const mata = (s: number, t: string[]) => follaje(s, 28, V(0, 0.32, 0), V(0.5, 0.36, 0.5), 0.2, t)
function piedra(semilla: number) {
  const g = new T.IcosahedronGeometry(0.5, 1), p = g.attributes.position, v = V()
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.75 + 0.45 * Math.abs(Math.sin(v.x * 7 + semilla) * Math.cos(v.z * 6 + v.y * 5 + semilla)); p.setXYZ(i, v.x * k * 1.2, v.y * k * 0.75, v.z * k) }
  g.computeVertexNormals(); return pinta(g, '#9a7a5c', MATE)
}

export function creaVegetacion(r: Relieve, m: T.Material, fino: boolean) {
  const rnd = azar(2024), grupo = new T.Group(), sombras: { x: number; z: number; s: number }[] = []
  const especies = [
    { g: [mata(1, SECO), mata(2, VERDE)], n: fino ? 17000 : 5000, s: [0.1, 0.3] },
    { g: [cactus(3), cactus(8)], n: fino ? 1500 : 500, s: [0.22, 0.55] },
    { g: [arbol(4, SECO), arbol(9, VERDE)], n: fino ? 2300 : 700, s: [0.3, 0.68] },
    { g: [ceiba(5)], n: fino ? 150 : 60, s: [0.5, 0.95] },
    { g: [piedra(6), piedra(12)], n: fino ? 2600 : 800, s: [0.07, 0.34] },
  ]
  // el monte se reparte en baldosas, para no dibujar las que quedan fuera de cuadro
  const FX = 12, FRANJAS = FX * 9, orilla = r.rio.filter(([x, z]) => x > -75 && x < 80 && z < 62)
  const rutas = [...r.via, ...r.tierra], ce = 1.5, vias = new Set<string>()
  for (const p of rutas) for (const [x, z] of p) vias.add(`${Math.round(x / ce * 3)},${Math.round(z / ce * 3)}`)
  const enVia = (x: number, z: number) => { const a = Math.round(x / ce * 3), b = Math.round(z / ce * 3); return vias.has(`${a},${b}`) }
  const vista = PUNTOS[8][0] // Pescadero
  let tri = 0
  const menudas: { malla: T.Object3D; x: number; z: number }[] = []
  especies.forEach((e, k) => e.g.forEach((g, gi) => {
    const franjas: Copia[][] = Array.from({ length: FRANJAS }, () => [])
    for (let i = 0, puestos = 0; puestos < e.n / e.g.length && i < e.n * 14; i++) {
      const [rx, rz] = orilla[(rnd() * orilla.length) | 0], an = rnd() * TAU, d = 1.1 + Math.pow(rnd(), k === 2 && gi ? 2.8 : 1.7) * 34, x = rx + Math.cos(an) * d, z = rz + Math.sin(an) * d
      const y = r.altura(x, z), p = r.pendiente(x, z)
      if (y < 0.17 || Math.abs(x) > r.ancho * 0.49 || Math.abs(z) > r.fondo * 0.49 || p > (k === 4 ? 1.1 : k === 3 ? 0.7 : 0.95) || (k === 3 && y > 9)) continue
      if (Math.hypot(x - PUEBLO.x, z - PUEBLO.z) < 4.6) continue
      if (enVia(x, z) || Math.hypot(x - PUENTE.x, z - PUENTE.z) < 1.2) continue
      if (Math.hypot(x - vista.x, z - vista.z) < 1.4) continue // la cámara pasa por aquí
      const s = e.s[0] + (e.s[1] - e.s[0]) * Math.pow(rnd(), 1.6), alto = y > 13 ? 0.8 : 1
      const t = new T.Color().setHSL(0.09 + rnd() * 0.05, 0.12, 0.78 + rnd() * 0.22)
      if (enParque(x, z)) { puestos++; continue }
      franjas[((z / r.fondo + 0.5) * 9 | 0) * FX + ((x / r.ancho + 0.5) * FX | 0)].push({ p: [x, y - 0.02, z], s: [s * alto, s * alto * (0.85 + rnd() * 0.35), s * alto], r: rnd() * TAU, c: t })
      sombras.push({ x, z, s: s * [1, 0.35, 0.95, 0.75, 0.9][k] }); puestos++
    }
    franjas.forEach((f, i) => { if (!f.length) return; const c = copias(g, f, m); grupo.add(c); if (k === 0 || k === 4) menudas.push({ malla: c, x: ((i % FX + 0.5) / FX - 0.5) * r.ancho, z: ((((i / FX) | 0) + 0.5) / 9 - 0.5) * r.fondo }); tri += f.length * g.attributes.position.count / 3 })
  }))
  // arboleda del pueblo
  const pueblo: Copia[] = []
  for (let i = 0; i < 46; i++) { const a = rnd() * TAU, d = 3.7 + rnd() * 1.5, x = PUEBLO.x + Math.cos(a) * d, z = PUEBLO.z + Math.sin(a) * d * 0.85; if (r.altura(x, z) > 0.3) { pueblo.push({ p: [x, r.altura(x, z), z], s: 0.42 + rnd() * 0.4, r: a }); sombras.push({ x, z, s: 0.7 }) } }
  for (const [a, b] of [[0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) pueblo.push({ p: [PUEBLO.x + a, r.altura(PUEBLO.x, PUEBLO.z), PUEBLO.z + b], s: 0.5, r: a * 9 })
  grupo.add(copias(arbol(21, VERDE, 200), pueblo, m))
  /** Los matorrales y piedras lejanos miden un par de píxeles: no vale la pena dibujarlos. */
  const cuida = (o: T.Vector3) => { for (const e of menudas) e.malla.visible = Math.hypot(e.x - o.x, e.z - o.z, o.y) < 62 }
  return { grupo, sombras, cuida, triangulos: tri }
}
