import * as T from 'three'

export const TAU = Math.PI * 2
export const limita = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t
export const suave = (a: number, b: number, v: number) => { v = limita((v - a) / (b - a)); return v * v * (3 - 2 * v) }
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

/** Azar con semilla: el mismo cañón en cada visita. */
export function azar(semilla: number) {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
