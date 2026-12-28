import * as T from 'three'
import type { Relieve } from './relieve'
import type { Desde } from '../contenido'
import { CASA, PUEBLO, type Cable } from './lugares'
import { FAROL, MURO, PIEDRA, TEJA, barra, caja, follaje, pinta, une } from './piezas'
import { BARRO, puerta, ventana } from './arquitectura'
import { parapente, posePuente } from './construido'
import { poseMirador } from './parque'
import { creaBrazos, creaCabina } from './primera'
import type { Uniformes } from './uniformes'
import { V, limita, mezcla, suave } from './util'

/** Casa de dos pisos en la plaza de Cepitá; el balcón mira a la iglesia. */
function casaBalcon() {
  const w = 0.82, h = 0.56, piso = 0.28, vuelo = 0.25, madera = '#6c3a24', b = '#f3ead8'
  const l = [caja(0, h / 2, -0.21, w, h, 0.42, b, MURO), caja(0, 0.045, -0.21, w + 0.008, 0.07, 0.428, '#6b2a22'), caja(0, -0.13, -0.21, w + 0.02, 0.28, 0.44, '#9c8a74', PIEDRA)]
  // piso del balcón, viguetas y baranda
  l.push(caja(0, piso, vuelo / 2, w, 0.018, vuelo, '#8a5a3a'))
  for (let i = 0; i < 9; i++) l.push(caja((i / 8 - 0.5) * w * 0.96, piso - 0.018, vuelo / 2, 0.016, 0.02, vuelo, madera))
  const z = vuelo - 0.012, alto = piso + 0.108
  l.push(caja(0, alto, z, w, 0.012, 0.018, madera), caja(0, piso + 0.024, z, w, 0.008, 0.01, madera))
  for (let i = 0; i <= 40; i++) l.push(barra(V((i / 40 - 0.5) * w * 0.98, piso, z), V((i / 40 - 0.5) * w * 0.98, alto, z), 0.0032, 0.0032, madera, 5))
  for (const s of [-1, 1]) { l.push(caja(s * w / 2 * 0.985, alto, vuelo / 2, 0.016, 0.012, vuelo, madera)); for (let i = 1; i < 10; i++) l.push(barra(V(s * w / 2 * 0.985, piso, i / 10 * vuelo), V(s * w / 2 * 0.985, alto, i / 10 * vuelo), 0.0032, 0.0032, madera, 5)) }
  for (const x of [-0.4, -0.15, 0.15, 0.4]) l.push(caja(x, 0.26, z, 0.014, 0.54, 0.014, madera))
  // alero de teja con sus varas, y tejado
  l.push(caja(0, 0, 0, w * 1.12, 0.014, 0.33, BARRO, TEJA).rotateX(0.3).translate(0, 0.547, 0.13))
  for (let i = 0; i < 13; i++) l.push(caja(0, 0, 0, 0.012, 0.014, 0.32, madera).rotateX(0.3).translate((i / 12 - 0.5) * w * 1.06, 0.534, 0.13))
  for (const s of [-1, 1]) l.push(caja(0, 0, 0, w * 1.12, 0.02, 0.27, BARRO, TEJA).rotateX(s * 0.42).translate(0, 0.63, -0.21 + s * 0.115))
  // puertas y ventanas hacia la plaza
  for (const y of [0.01, piso + 0.012]) { puerta(l, 0, y, 0, 1, 0.11, 0.2, madera); for (const s of [-1, 1]) ventana(l, s * 0.27, y + 0.125, 0, 1, 0.09, 0.11, madera) }
  // la espalda y los costados también tienen ventanas: así se ve la casa desde el aire
  for (const y of [0.01, piso + 0.012]) for (const x of [-0.27, 0, 0.27]) if (x || y > 0.1) ventana(l, x, y + 0.125, -0.42, -1, 0.09, 0.11, madera); else puerta(l, x, y, -0.42, -1, 0.1, 0.19, madera)
  for (const s of [-1, 1]) { const g: T.BufferGeometry[] = []; for (const y of [0.01, piso + 0.012]) for (const x of [-0.1, 0.1]) ventana(g, x, y + 0.125, 0, 1, 0.07, 0.1, madera, false); l.push(...g.map(o => o.rotateY(s * Math.PI / 2).translate(s * w / 2, 0, -0.21))) }
  // materas con flores sobre el piso, contra la baranda, y un farol en la pared
  for (const [i, x] of [-0.33, -0.2, 0.2, 0.33].entries()) l.push(barra(V(x, piso + 0.01, z - 0.026), V(x, piso + 0.05, z - 0.026), 0.013, 0.019, '#b4603c', 9), follaje(60 + i, 130, V(x, piso + 0.08, z - 0.024), V(0.03, 0.03, 0.024), 0.0058, i % 2 ? ['#4c5e28', '#c8364a', '#5d6c30'] : ['#4c5e28', '#e0a02c', '#d8583a']))
  l.push(pinta(new T.SphereGeometry(0.012, 8, 6).translate(0.13, piso + 0.2, 0.02), '#ffe2b0', FAROL))
  return une(l)
}

/** El vuelo en parapente: sale del borde de la Mesa, cruza el cañón por encima del cable y baja hacia el río. */
const RUTA = [[-26, 18.2, 0], [-21, 17.2, -12], [-14, 16, -22], [-6, 14.6, -27], [3, 13, -22], [6, 11.6, -12], [2, 10.2, -3], [-5, 9, 4], [-10, 7.8, 9], [-9, 6.4, 15], [-3, 5, 14], [-1.5, 3.4, 9]].map(p => V(...p as [number, number, number]))

export function creaMiradores(r: Relieve, cable: Cable, m: T.Material, u: Uniformes) {
  const grupo = new T.Group(), curva = new T.CatmullRomCurve3(RUTA, false, 'centripetal'), p = V(), q = V(), eje = V()
  curva.arcLengthDivisions = 400
  const N = 200, sube = Array.from({ length: N + 1 }, (_, i) => { curva.getPointAt(i / N, p); let h = -9; for (let a = 0; a < 8; a++) h = Math.max(h, r.altura(p.x + Math.cos(a * Math.PI / 4), p.z + Math.sin(a * Math.PI / 4))); return Math.max(0, h + 1.5 - p.y) })
  const ancho = sube.map((_, i) => Math.max(...sube.slice(Math.max(0, i - 6), i + 7))), liso = ancho.map((_, i) => { const v = ancho.slice(Math.max(0, i - 6), i + 7); return v.reduce((a, b) => a + b) / v.length })
  const vuela = (t: number, o: T.Vector3) => { t = limita(t); curva.getPointAt(t, o); const f = Math.min(N - 0.001, t * N), i = f | 0; o.y += mezcla(liso[i], liso[i + 1], f - i); return o }

  // tu propia vela: se ve al mirar hacia arriba; al frente, las manos en los mandos; abajo, las piernas
  const vela = new T.Mesh(parapente(['#f0b23c', '#d8402a', '#f4ead8'], true), m); vela.scale.setScalar(0.36); vela.visible = false; vela.frustumCulled = false; grupo.add(vela)
  const brazos = creaBrazos(m); vela.add(brazos.grupo)
  const cabina = creaCabina(u, m); grupo.add(cabina.grupo); let rumbo = 0
  const casa = new T.Mesh(casaBalcon(), m); casa.position.set(CASA.x, r.altura(CASA.x, CASA.z), CASA.z); casa.layers.enable(1); grupo.add(casa)
  const pu = posePuente(r), agua = r.cauce(pu.x, pu.z), alto = poseMirador(r)

  /** Coloca ojo y mirada (en la cabina, t es su lugar en el cable); devuelve la inclinación del cuerpo. */
  function pose(desde: Desde, t: number, s: number, ojo: T.Vector3, mira: T.Vector3) {
    if (desde === 'cabina') {
      const v = t; ojo.copy(cable.carril(v, -1)); rumbo = cable.rumbo(v); ojo.y -= 0.24
      ojo.y = Math.max(ojo.y, r.altura(ojo.x, ojo.z) + 0.9)
      // de frente y un poco hacia abajo: se ven el ventanal y el comienzo del piso de vidrio
      // y cuando el cable trepa, la mirada sube con él para ver llegar la estación
      const cuesta = p.copy(cable.carril(Math.min(1, v + 0.05), -1)).sub(ojo).normalize().y, baja = limita(cuesta * (cuesta > 0 ? 0.85 : 0.35) - 0.3, -0.52, 0.06)
      mira.set(ojo.x + Math.sin(rumbo) * 10, ojo.y + baja * 10, ojo.z + Math.cos(rumbo) * 10)
      return 0
    }
    if (desde === 'puente') {
      // de pie sobre la calzada, junto a la baranda que mira río arriba
      const lado = -Math.sign(Math.cos(pu.giro) * agua.tx - Math.sin(pu.giro) * agua.tz) || -1
      ojo.set(pu.x + Math.cos(pu.giro) * lado * 0.045, pu.y + 0.155, pu.z - Math.sin(pu.giro) * lado * 0.045)
      mira.set(ojo.x - agua.tx * 5, ojo.y + 0.1, ojo.z - agua.tz * 5); return 0
    }
    if (desde === 'mirador') { ojo.set(alto.x - 0.06, alto.y + 0.19, alto.z + 0.12); mira.set(ojo.x - 1.8, ojo.y - 0.4, ojo.z + 4.6); return 0 }
    if (desde === 'balcon') { ojo.set(CASA.x + 0.02, casa.position.y + 0.425, CASA.z + 0.045); mira.set(PUEBLO.x + 0.05, ojo.y + 0.16, PUEBLO.z + 0.9); return 0 }
    const e = mezcla(t, suave(0, 1, t), 0.35); vuela(e, ojo); vuela(Math.min(1, e + 0.03), mira); vuela(Math.max(0, Math.min(1, e + 0.03) - 0.06), q)
    if (e > 0.97) { curva.getTangentAt(1, eje); mira.addScaledVector(eje, (e - 0.97) * 100) }
    const a1 = Math.atan2(ojo.x - q.x, ojo.z - q.z), a2 = Math.atan2(mira.x - ojo.x, mira.z - ojo.z), vira = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1))
    ojo.y += Math.sin(s * 0.5) * 0.05; mira.y -= 0.35
    return e > 0.96 || e < 0.03 ? 0 : -limita(vira * 0.55, -0.3, 0.3)
  }
  /** Lo que llevas contigo: la cabina o la vela con tus manos. dentro va de 0 a 1 mientras la cámara entra. */
  function acompana(desde: Desde, dentro: number, ojo: T.Vector3, mira: T.Vector3, ladeo: number, s: number, angosto: boolean) {
    cabina.grupo.visible = desde === 'cabina' && dentro > 0.3; if (cabina.grupo.visible) cabina.pon(ojo, rumbo, s)
    vela.visible = desde === 'parapente' && dentro > 0.93; if (!vela.visible) return
    brazos.mueve(ladeo, s, angosto)
    vela.rotation.set(0, Math.atan2(mira.x - ojo.x, mira.z - ojo.z), ladeo, 'YXZ'); p.set(0, 1.12 * 0.36, 0).applyEuler(vela.rotation); vela.position.copy(ojo).add(p)
  }
  return { grupo, pose, acompana, vuela }
}
