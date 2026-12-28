import * as T from 'three'
import type { Relieve } from './relieve'
import { PUEBLO } from './lugares'
import { EXPLORAR } from '../contenido'
import { V, limita, mezcla } from './util'

const P = PUEBLO
/** Puntos del vuelo, [ojo, mirada]: uno por parada (0, 1, 2…) y uno intermedio que da forma a la curva. */
export const PUNTOS: [T.Vector3, T.Vector3][] = [
  [V(-66, 20, 60), V(-20, 12.5, 14)], // inicio: cañón arriba desde cerca de Jordán
  [V(-44, 21.5, 38), V(-20, 11, -10)],
  [V(-26, 18.6, 3), V(-21, 11.5, -34)], // el borde de la Mesa de los Santos
  [V(6, 18.5, 9), V(-8, 8, -20)],
  [V(33, 16.4, 1.5), V(5, 7.2, -10.5)], // el teleférico desde el lado de Panachi
  [V(34, 15, -7.5), V(16, 9, -8)],
  [V(28.9, 12.7, -15), V(26.35, 10.75, -9.2)], // Parque Nacional del Chicamocha
  [V(18, 9, -23), V(21, 2.5, -44)],
  [V(29.6, 1.15, -44.6), V(23.5, 1.35, -48.3)], // Pescadero, a ras del río
  [V(45, 11, -22), V(P.x - 6, 3, P.z - 14)],
  [V(P.x - 5.4, 3.6, P.z - 5.2), V(P.x + 0.3, 1.7, P.z + 0.1)], // Cepitá
  [V(38, 25, 32), V(18, 9, -8)],
  [V(18, 30, 36), V(2, 5, -8)], // explorar
]
/** Hora del día en cada parada. */
export const HORAS = [6.7, 8.3, 11.4, 13.6, 15.4, 17.72, 15.9]
export const horaEn = (p: number) => { const i = Math.min(HORAS.length - 2, Math.floor(p)); return HORAS[i] + (HORAS[i + 1] - HORAS[i]) * (p - i) }

export function creaVuelo(r: Relieve) {
  const a = new T.CatmullRomCurve3(PUNTOS.map(k => k[0]), false, 'centripetal'), b = new T.CatmullRomCurve3(PUNTOS.map(k => k[1]), false, 'centripetal'), n = PUNTOS.length - 1
  // cuánto hay que subir en cada tramo para librar los filos; se suaviza para que el vuelo no dé saltos
  const M = 400, o = V(), sube = new Float32Array(M + 1)
  for (let i = 0; i <= M; i++) { a.getPoint(i / M, o); let h = -9; for (let k = 0; k < 9; k++) { const q = k ? 0.7 : 0; h = Math.max(h, r.altura(o.x + Math.cos(k * Math.PI / 4) * q, o.z + Math.sin(k * Math.PI / 4) * q)) } sube[i] = Math.max(0, h + 1 - o.y) }
  const ancha = sube.map((_, i) => Math.max(...sube.subarray(Math.max(0, i - 3), i + 4))), lisa = ancha.map((_, i) => { let s = 0, w = 0; for (let k = -4; k <= 4; k++) { const j = i + k; if (j < 0 || j > M) continue; const e = 5 - Math.abs(k); s += ancha[j] * e; w += e } return s / w })
  return {
    origen: PUNTOS[0],
    en(p: number, ojo: T.Vector3, mira: T.Vector3) {
      const t = limita(p * 2 / n), f = t * M, i = Math.min(M - 1, f | 0)
      a.getPoint(t, ojo); b.getPoint(t, mira)
      ojo.y = Math.max(ojo.y + mezcla(lisa[i], lisa[i + 1], f - i), r.altura(ojo.x, ojo.z) + 0.8)
    },
    /** Modo explorar: gira alrededor del punto de mira. */
    gira(ojo: T.Vector3, mira: T.Vector3, guino: number, cabeceo: number, zoom: number) {
      const s = new T.Spherical().setFromVector3(ojo.clone().sub(mira)); s.theta += guino; s.phi = limita(s.phi + cabeceo, 0.35, 1.42); s.radius *= zoom
      ojo.setFromSpherical(s).add(mira); ojo.x = limita(ojo.x, -115, 115); ojo.z = limita(ojo.z, -85, 85); ojo.y = Math.max(ojo.y, r.altura(ojo.x, ojo.z) + 1.6)
    },
    /** Puntos por donde pasa la cámara: ahí el terreno lleva más detalle. */
    recorrido(k = 100) { return Array.from({ length: k + 1 }, (_, i) => a.getPoint(i / k * 0.9)) },
    perfil(k = 120) {
      const o = V(), m = V()
      return Array.from({ length: k + 1 }, (_, i) => { this.en(i / k * (EXPLORAR - 1), o, m); return { vuelo: o.y, suelo: r.altura(o.x, o.z) } })
    },
  }
}
