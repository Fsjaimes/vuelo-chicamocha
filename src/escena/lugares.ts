import type { Relieve } from './relieve'
import { V, mezcla, suave } from './util'

/** De coordenadas reales a la escena: x crece al este y z al sur. Son las mismas cuentas de herramientas/real.py */
export const sitio = (lat: number, lon: number) => ({ x: (lon + 73.025) * 1215.9, z: -(lat - 6.785) * 1216.6 })
/** Ubicaciones de OpenStreetMap. */
export const PUEBLO = sitio(6.7531, -72.9734)
/** La casa del balcón, en un costado de la plaza. */
export const CASA = { x: PUEBLO.x - 0.52, z: PUEBLO.z - 1.25 }
export const PUENTE = sitio(6.8241, -73.00405)
export const MESA = sitio(6.807, -73.0487), RIO = sitio(6.7888, -73.0221), PANACHI = sitio(6.7903, -73.0043)
/** Mirador 360 del Parque Nacional del Chicamocha. */
export const MIRADOR = sitio(6.7951967, -73.0042876)
/** Distancia de cada carril del teleférico al eje de las torres. */
export const CARRIL = 0.27

export function rutaCable(r: Relieve) {
  type P = ReturnType<typeof V>
  const punto = ({ x, z }: { x: number; z: number }, alto: number) => V(x, r.altura(x, z) + alto, z)
  const mesa = punto(MESA, 1.45), rioT = punto(RIO, 2.5), panachi = punto(PANACHI, 1.7)
  const tramo = (a: P, b: P, comba: number, t: number) => V(mezcla(a.x, b.x, t), mezcla(a.y, b.y, t) - comba * 4 * t * (1 - t), mezcla(a.z, b.z, t))
  // el suelo más alto a lo ancho de los dos carriles
  const suelo = (x: number, z: number) => Math.max(...[[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].map(([a, b]) => r.altura(x + a, z + b)))
  // torres intermedias: suben el cable donde la pared se acerca
  const pasos = [mesa]
  for (const [a, b, ts] of [[mesa, rioT, [0.12, 0.5]], [rioT, panachi, [0.5, 0.82]]] as const)
    { for (const t of ts) { const p = tramo(a, b, 0, t); p.y = Math.max(p.y - 0.4, suelo(p.x, p.z) + 2.1); pasos.push(p) } pasos.push(b) }
  // donde el cable pase muy cerca del suelo se añade otra torre
  for (let k = 0; k < 14; k++) {
    let peor = 1.3, donde = -1, sitio = V()
    for (let i = 0; i < pasos.length - 1; i++) for (let t = 0.08; t < 0.93; t += 0.02) {
      const q = tramo(pasos[i], pasos[i + 1], pasos[i].distanceTo(pasos[i + 1]) * 0.018, t), libre = q.y - suelo(q.x, q.z)
      if (libre < peor) { peor = libre; donde = i; sitio = q }
    }
    if (donde < 0) break
    sitio.y = suelo(sitio.x, sitio.z) + 2.1; pasos.splice(donde + 1, 0, sitio)
  }
  const largos = pasos.slice(1).map((p, i) => p.distanceTo(pasos[i])), total = largos.reduce((a, b) => a + b)
  const en = (t: number) => {
    let s = Math.min(0.99999, Math.max(0, t)) * total, i = 0
    while (s > largos[i] && i < largos.length - 1) s -= largos[i++]
    return tramo(pasos[i], pasos[i + 1], largos[i] * 0.018, s / largos[i])
  }
  // el cable dobla en la estación del río: el rumbo cambia poco a poco para que los carriles no se quiebren
  const g1 = Math.atan2(rioT.x - mesa.x, rioT.z - mesa.z), g2 = Math.atan2(panachi.x - rioT.x, panachi.z - rioT.z)
  let codo = 0; for (let i = 0; pasos[i] !== rioT; i++) codo += largos[i]
  codo /= total
  /** Giro alrededor del eje vertical: el cable avanza hacia +z local. */
  const rumbo = (t: number) => mezcla(g1, g2, suave(codo - 0.012, codo + 0.012, t))
  /** Punto del cable sobre un carril: lado -1 es el de ida. */
  const carril = (t: number, lado: number) => { const p = en(t), a = rumbo(t); p.x += Math.cos(a) * CARRIL * lado; p.z -= Math.sin(a) * CARRIL * lado; return p }
  const rumboDe = (i: number) => { const p = pasos[i]; return p === rioT ? (g1 + g2) / 2 : i < pasos.indexOf(rioT) ? g1 : g2 }
  return { en, carril, rumbo, rumboDe, pasos, mesa, rio: rioT, panachi }
}
export type Cable = ReturnType<typeof rutaCable>
