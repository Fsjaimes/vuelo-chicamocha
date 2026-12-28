import type { Relieve } from './relieve'
import { V, mezcla, suave } from './util'

/** De coordenadas reales a la escena: x crece al este y z al sur. Son las mismas cuentas de herramientas/real.py */
export const sitio = (lat: number, lon: number) => ({ x: (lon + 73.025) * 1215.9, z: -(lat - 6.785) * 1216.6 })
/** Ubicaciones de OpenStreetMap. Cepitá va unos metros más arriba de su punto exacto: a esta escala las casas son grandes y las últimas caían al río. */
const cepita = sitio(6.7531, -72.9734)
export const PUEBLO = { x: cepita.x + 0.5, z: cepita.z - 1.5 }
/** La casa del balcón, en un costado de la plaza. */
export const CASA = { x: PUEBLO.x - 0.52, z: PUEBLO.z - 1.25 }
export const PUENTE = sitio(6.8241, -73.00405)
export const MESA = sitio(6.807, -73.0487), RIO = sitio(6.7888, -73.0221), PANACHI = sitio(6.7903, -73.0043)
/** Mirador 360 del Parque Nacional del Chicamocha. */
export const MIRADOR = sitio(6.7951967, -73.0042876)
/** Distancia de cada carril del teleférico al eje de las torres. */
export const CARRIL = 0.27

/** Distancia de la rueda a la boca de la estación: ahí adentro el cable va a nivel. */
export const BOCA = 1.05

export function rutaCable(r: Relieve) {
  type P = ReturnType<typeof V>
  /** estacion: el centro de la rueda. boca: donde el cable sale del techo. torre: un apoyo del camino. */
  type Nodo = { p: P; clase: 'estacion' | 'boca' | 'torre' }
  const punto = ({ x, z }: { x: number; z: number }, alto: number) => V(x, r.altura(x, z) + alto, z)
  // la de la Mesa se retira un poco del borde, para que quepa entera en lo plano
  const g1 = Math.atan2(RIO.x - MESA.x, RIO.z - MESA.z), mesa = punto({ x: MESA.x - Math.sin(g1) * 0.8, z: MESA.z - Math.cos(g1) * 0.8 }, 1.1), rioT = punto(RIO, 1.35), panachi = punto(PANACHI, 1.2)
  const g2 = Math.atan2(panachi.x - rioT.x, panachi.z - rioT.z)
  const tramo = (a: P, b: P, comba: number, t: number) => V(mezcla(a.x, b.x, t), mezcla(a.y, b.y, t) - comba * 4 * t * (1 - t), mezcla(a.z, b.z, t))
  // el suelo más alto a lo ancho de los dos carriles
  const suelo = (x: number, z: number) => Math.max(...[[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].map(([a, b]) => r.altura(x + a, z + b)))
  const boca = (p: P, g: number, s: number): Nodo => ({ p: V(p.x + Math.sin(g) * s * BOCA, p.y, p.z + Math.cos(g) * s * BOCA), clase: 'boca' })
  const comba = (a: Nodo, b: Nodo) => a.clase === 'estacion' || b.clase === 'estacion' ? 0 : a.p.distanceTo(b.p) * 0.018
  const nodos: Nodo[] = [{ p: mesa, clase: 'estacion' }]
  // torres intermedias: suben el cable donde la pared se acerca
  for (const [de, a, g, ts] of [[mesa, rioT, g1, [0.12, 0.5]], [rioT, panachi, g2, [0.5, 0.82]]] as const) {
    const s = boca(de, g, 1), l = boca(a, g, -1)
    nodos.push(s, ...ts.map((t): Nodo => { const p = tramo(s.p, l.p, 0, t); p.y = Math.max(p.y - 0.4, suelo(p.x, p.z) + 2.1); return { p, clase: 'torre' } }), l, { p: a, clase: 'estacion' })
  }
  // donde el cable pase muy cerca del suelo se añade otra torre; al lado de una estación puede ir más bajo
  const bocas = nodos.filter(n => n.clase === 'boca').map(n => n.p)
  for (let k = 0; k < 14; k++) {
    let peor = 0, donde = -1, sitio = V()
    for (let i = 0; i < nodos.length - 1; i++) {
      const a = nodos[i], b = nodos[i + 1]; if (a.clase === 'estacion' || b.clase === 'estacion') continue
      for (let t = 0.08; t < 0.93; t += 0.02) {
        const q = tramo(a.p, b.p, comba(a, b), t), cerca = Math.min(...bocas.map(o => Math.hypot(o.x - q.x, o.z - q.z)))
        if (cerca < 0.7) continue
        const pide = mezcla(0.95, 1.3, suave(0.7, 3, cerca)), falta = pide - (q.y - suelo(q.x, q.z))
        if (falta > peor) { peor = falta; donde = i; sitio = q; sitio.y += falta + mezcla(0.12, 0.8, suave(0.7, 4, cerca)) }
      }
    }
    if (donde < 0) break
    nodos.splice(donde + 1, 0, { p: sitio, clase: 'torre' })
  }
  const largos = nodos.slice(1).map((n, i) => n.p.distanceTo(nodos[i].p)), total = largos.reduce((a, b) => a + b)
  const crudo = (s: number) => {
    s = Math.min(total * 0.99999, Math.max(0, s)); let i = 0
    while (s > largos[i] && i < largos.length - 1) s -= largos[i++]
    return tramo(nodos[i].p, nodos[i + 1].p, comba(nodos[i], nodos[i + 1]), s / largos[i])
  }
  /** En cada apoyo el cable no se quiebra: se curva sobre el tren de poleas. */
  const en = (t: number) => { const s = t * total, m = Math.min(0.3, s, total - s), p = V(); for (let k = -3; k <= 3; k++) p.add(crudo(s + k / 3 * m)); return p.divideScalar(7) }
  // el cable dobla en la estación del río: el rumbo cambia poco a poco para que los carriles no se quiebren
  const donde = nodos.map((_, i) => largos.slice(0, i).reduce((a, b) => a + b, 0) / total), codo = donde[nodos.findIndex(n => n.p === rioT)]
  /** Giro alrededor del eje vertical: el cable avanza hacia +z local. */
  const rumbo = (t: number) => mezcla(g1, g2, suave(codo - 0.012, codo + 0.012, t))
  /** Punto del cable sobre un carril: lado -1 es el de ida. */
  const carril = (t: number, lado: number) => { const p = en(t), a = rumbo(t); p.x += Math.cos(a) * CARRIL * lado; p.z -= Math.sin(a) * CARRIL * lado; return p }
  /** Lugares de los apoyos en el cable, de 0 a 1. */
  const torres = donde.filter((_, i) => nodos[i].clase === 'torre')
  return { en, carril, rumbo, torres, total, estaciones: [{ t: 0, p: mesa }, { t: codo, p: rioT }, { t: 1, p: panachi }] }
}
export type Cable = ReturnType<typeof rutaCable>
