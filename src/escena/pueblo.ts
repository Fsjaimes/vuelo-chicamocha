import * as T from 'three'
import type { Relieve } from './relieve'
import { PUEBLO } from './lugares'
import { AGUA, FIJO, LAJA, MATE, MURO, PIEDRA, VENTANA, barra, caja, copias, pinta, une, type Copia } from './piezas'
import { CAL, ROPA, arbolFino, banca, bola, casa, disco, escalera, farol, palma, persona, poligono, puerta, seto, techo, type Casa } from './arquitectura'
import { V, azar } from './util'

type G = T.BufferGeometry
const PIEDRA_RIO = '#8d8a84', LADRILLO = '#9c4c36', VINO = '#6b2a22'

/** Templo de Cepitá: fachada de piedra de río enmarcada en blanco, dos torres delgadas y escalinata de ladrillo. Mira a -z. */
function iglesia() {
  const l: G[] = [], b = '#f1ece2', F = -0.7, c = (x: number, y: number, z: number, w: number, h: number, d: number, t = b, k: number = MATE) => l.push(caja(x, y, z, w, h, d, t, k))
  // nave blanca con contrafuertes y tejado
  c(0, 0.32, 0.12, 0.86, 0.76, 1.5, CAL, MURO); c(0, 0.02, 0.12, 0.88, 0.2, 1.52, VINO); c(0, -0.18, 0.08, 1.4, 0.36, 1.7, '#9c8a74', PIEDRA)
  l.push(techo(1.56, 0.68, 0.26, 1.04).rotateY(Math.PI / 2).translate(0, 0, 0.14)); l.push(poligono([[-0.43, 0.7, 0.87], [0.43, 0.7, 0.87], [0, 0.93, 0.87]], CAL, MURO))
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -0.38 + i * 0.36; c(s * 0.45, 0.26, z + 0.18, 0.06, 0.5, 0.06, CAL, MURO); c(s * 0.432, 0.47, z, 0.012, 0.2, 0.1, '#33251f', VENTANA); c(s * 0.435, 0.36, z, 0.02, 0.012, 0.13); c(s * 0.435, 0.58, z, 0.02, 0.012, 0.13) }
  // cuerpo de la fachada en piedra, con pilastras y cornisas blancas
  c(0, 0.4, F, 1.22, 0.86, 0.13, PIEDRA_RIO, PIEDRA)
  for (const x of [-0.605, -0.375, -0.14, 0.14, 0.375, 0.605]) c(x, 0.41, F - 0.004, 0.034, 0.88, 0.15); c(0, 0.41, F - 0.002, 0.26, 0.86, 0.138)
  for (const [y, h] of [[0.42, 0.022], [0.83, 0.03], [0.855, 0.014]]) c(0, y, F - 0.004, 1.27, h, h > 0.02 && y > 0.8 ? 0.18 : 0.155); c(0, 0.03, F - 0.004, 1.25, 0.06, 0.155, '#d8cfc0')
  // portada con arco, nicho y óculo
  const arco = (x: number, y: number, r: number, z: number, t: string, tipo: number, mango: string) => l.push(pinta(new T.CircleGeometry(r, 18, 0, Math.PI).rotateY(Math.PI).translate(x, y, z), t, tipo), pinta(new T.TorusGeometry(r + 0.008, 0.011, 6, 18, Math.PI).translate(x, y, z), mango))
  puerta(l, 0, 0.02, F - 0.076, -1, 0.15, 0.21, VINO); arco(0, 0.245, 0.083, F - 0.08, '#4a2018', FIJO, '#d8cfc0'); for (const s of [-1, 1]) c(s * 0.095, 0.13, F - 0.08, 0.022, 0.24, 0.02, '#d8cfc0')
  c(0, 0.55, F - 0.074, 0.075, 0.13, 0.006, '#6a655e'); arco(0, 0.615, 0.0375, F - 0.078, '#6a655e', FIJO, b); l.push(persona({ bronce: '#e4dccb', falda: true }).scale(0.11, 0.115, 0.11).rotateY(Math.PI).translate(0, 0.487, F - 0.084)); c(0, 0.48, F - 0.088, 0.11, 0.014, 0.03)
  // frontón del centro con su remate
  const pico = (x: number, y: number, w: number, h: number, z: number, d: number) => { const p = [[-w / 2, 0], [-w * 0.27, h * 0.38], [-w * 0.13, h * 0.62], [-w * 0.09, h], [w * 0.09, h], [w * 0.13, h * 0.62], [w * 0.27, h * 0.38], [w / 2, 0]], v: number[][] = [], q = (i: number, k: number, e = 0) => [x + p[i][0] * (1 + e), y + p[i][1] + e * 0.05, z + k * (d / 2 + e * 0.02)]
    for (const k of [-1, 1]) for (let i = 1; i < 7; i++) v.push(q(0, k), q(k < 0 ? i + 1 : i, k), q(k < 0 ? i : i + 1, k)); l.push(poligono(v, PIEDRA_RIO, PIEDRA))
    for (let i = 0; i < 7; i++) { const a = V(x + p[i][0], y + p[i][1], z), e = V(x + p[i + 1][0], y + p[i + 1][1], z), L = a.distanceTo(e); l.push(caja(0, 0, 0, L + 0.012, 0.018, d + 0.03, b).rotateZ(Math.atan2(e.y - a.y, e.x - a.x)).translate((a.x + e.x) / 2, (a.y + e.y) / 2, z)) } }
  pico(0, 0.865, 0.42, 0.2, F, 0.11); c(0, 1.12, F, 0.05, 0.12, 0.05); c(0, 1.185, F, 0.066, 0.014, 0.066); l.push(bola(0, 1.205, F, 0.022, 0.018, 0.022, b))
  for (const s of [-1, 1]) {
    // torre: cuerpo de piedra con marcos, hueco de campana y remate de lados curvos
    const x = s * 0.49; c(x, 1.05, F, 0.2, 0.4, 0.17, PIEDRA_RIO, PIEDRA); for (const k of [-1, 1]) for (const q of [-1, 1]) c(x + k * 0.1, 1.05, F + q * 0.082, 0.034, 0.4, 0.024)
    c(x, 0.885, F, 0.25, 0.03, 0.21); c(x, 1.245, F, 0.25, 0.024, 0.21); c(x, 1.268, F, 0.3, 0.022, 0.25); c(x, 1.287, F, 0.26, 0.016, 0.22)
    for (const q of [-1, 1]) { c(x, 1.05, F + q * 0.087, 0.1, 0.19, 0.006); c(x, 1.035, F + q * 0.091, 0.07, 0.14, 0.006, '#33251f', VENTANA); l.push(pinta(new T.CircleGeometry(0.035, 12, 0, Math.PI).rotateY(q < 0 ? Math.PI : 0).translate(x, 1.105, F + q * 0.0942), '#33251f', VENTANA)) }
    l.push(pinta(new T.CylinderGeometry(0.012, 0.027, 0.045, 10).translate(x, 1.06, F - 0.1), '#8a6a34'), bola(x, 1.034, F - 0.1, 0.006, 0.006, 0.006, '#5a4424', MATE, 5))
    pico(x, 1.293, 0.21, 0.2, F, 0.12); c(x, 1.505, F, 0.05, 0.022, 0.06); l.push(bola(x, 1.532, F, 0.019, 0.022, 0.019, b), barra(V(x, 1.54, F), V(x, 1.572, F), 0.01, 0.004, b, 7))
  }
  // cruz sobre la nave y puerta de la sacristía
  c(0, 0.99, 0.86, 0.012, 0.13, 0.012, '#4a3a30'); c(0, 1.015, 0.86, 0.07, 0.012, 0.012, '#4a3a30')
  // atrio y escalinata de ladrillo
  c(0, -0.13, F - 0.2, 1.36, 0.3, 0.32, LADRILLO, LAJA); for (let i = 0; i < 4; i++) c(0, -0.13 - (i + 1) * 0.026, F - 0.36 - (i + 0.5) * 0.034, 1.36 + i * 0.05, 0.3, 0.036, i % 2 ? '#a85640' : LADRILLO)
  return une(l)
}

export function creaPueblo(r: Relieve, m: T.Material) {
  const g = new T.Group(), rnd = azar(77), { x, z } = PUEBLO
  const tipos: Casa[] = [{ w: 0.62, h: 0.25, d: 0.4 }, { w: 0.62, h: 0.27, d: 0.4, estilo: 'porton' }, { w: 0.62, h: 0.44, d: 0.4, estilo: 'balcon' }, { w: 0.62, h: 0.26, d: 0.4, estilo: 'tienda' }, { w: 0.44, h: 0.24, d: 0.4 }]
  const l: Copia[][] = tipos.map(() => []), gente: Copia[] = [], arboles: Copia[] = [], palmas: Copia[] = [], faroles: Copia[] = [], bancas: Copia[] = [], obra: G[] = []
  const tonos = ['#ffffff', '#fff6e6', '#ffffff', '#ffeccb', '#f3f6f4', '#ffe2b8', '#ffffff', '#f6dccb']
  /** Una casa con el frente hacia el giro dado; se salta si el terreno cae al río. */
  const pon = (t: number, px: number, pz: number, giro: number, ancho = 1) => {
    const w = tipos[t].w * ancho / 2, c = Math.abs(Math.cos(giro)) > 0.5, h = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => r.altura(px + a * (c ? w : 0.2), pz + b * (c ? 0.2 : w)))), alto = Math.max(...h), bajo = Math.min(...h)
    if (bajo < 0.42 || alto - bajo > 0.3) return
    l[t].push({ p: [px, alto - 0.01, pz], s: [ancho, 0.95 + rnd() * 0.14, 1], r: giro, c: tonos[(rnd() * tonos.length) | 0] })
  }
  const N = Math.PI, S = 0, E = Math.PI / 2, O = -Math.PI / 2, sorteo = () => { const q = rnd(); return q < 0.36 ? 0 : q < 0.6 ? 1 : q < 0.8 ? 2 : 3 }
  // manzanas de afuera: casas pegadas en fila por los cuatro frentes y solar con árboles en el centro
  for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) {
    const cx = x + (i + 0.5) * 1.7, cz = z + (j + 0.5) * 1.7; if (i > -2 && i < 1 && j > -2 && j < 1) continue
    const esquina = Math.abs(i + 0.5) > 1 && Math.abs(j + 0.5) > 1
    for (const [dz, giro] of [[-0.45, N], [0.45, S]]) for (const s of [-1, 1]) if (rnd() > (esquina ? 0.45 : 0.06)) pon(sorteo(), cx + s * 0.325, cz + dz, giro, 1.03)
    for (const [dx, giro] of [[-0.45, O], [0.45, E]]) if (rnd() > (esquina ? 0.45 : 0.1)) pon(4, cx + dx, cz, giro, 1.05)
    for (let k = 0; k < 2; k++) { const a = cx + (rnd() - 0.5) * 0.3, b = cz + (k - 0.5) * 0.26, h = r.altura(a, b); if (h > 0.45) (rnd() < 0.3 ? palmas : arboles).push({ p: [a, h, b], s: 0.34 + rnd() * 0.16, r: rnd() * 6 }) }
  }
  // marco del parque: todas miran hacia adentro
  pon(3, x + 0.5, z - 1.46, S); pon(2, x + 1.14, z - 1.46, S); pon(0, x - 1.24, z - 1.46, S, 0.98)
  for (const k of [-0.84, -0.2, 0.44]) { pon(k === -0.2 ? 1 : k < 0 ? 0 : 3, x + 1.27, z + k, O); pon(k === -0.2 ? 2 : k < 0 ? 3 : 0, x - 1.27, z + k, E) }
  for (const s of [-1, 1]) pon(s < 0 ? 1 : 0, x + s * 1.05, z + 1.12, N, 0.9)
  tipos.forEach((t, i) => l[i].length && g.add(copias(casa(t), l[i], m)))

  // templo
  const zi = z + 1.72; let alto = -9; for (const a of [-0.6, 0, 0.6]) for (const b of [-1, -0.4, 0.2, 0.8]) alto = Math.max(alto, r.altura(x + a, zi + b))
  const yi = alto + 0.13; g.add(copias(iglesia(), [{ p: [x, yi, zi], s: 1 }], m))

  // parque principal: andenes de laja, cuatro jardines, pila en el centro
  const lado = 0.72, zp = z - 0.26; let hp = -9, hb = 99; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const h = r.altura(x + (i / 4 - 1) * lado, zp + (j / 4 - 1) * lado); hp = Math.max(hp, h); hb = Math.min(hb, h) }
  const y = hp + 0.02; obra.push(caja(x, (y + hb - 0.2) / 2, zp, lado * 2, y - hb + 0.2, lado * 2, '#a89a86', PIEDRA), caja(x, y, zp, lado * 2 + 0.03, 0.014, lado * 2 + 0.03, '#a9927a', LAJA))
  const Y = y + 0.007
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const px = x + a * 0.4, pz = zp + b * 0.4, w = 0.44
    obra.push(caja(px, Y + 0.008, pz, w + 0.03, 0.022, w + 0.03, '#c9bda8'), caja(px, Y + 0.013, pz, w, 0.02, w, '#465c26'))
    for (const s of [-1, 1]) obra.push(seto(200 + a * 3 + b * 7 + s, px, Y + 0.015, pz + s * (w / 2 - 0.02), w - 0.04, 0.045, 0.035), seto(230 + a * 3 + b * 7 + s, px + s * (w / 2 - 0.02), Y + 0.015, pz, 0.035, 0.045, w - 0.04))
    obra.push(seto(260 + a + b * 2, px + a * 0.1, Y + 0.012, pz - b * 0.1, 0.14, 0.05, 0.12, ['#e0a02c', '#d8a83a', '#c8364a']))
    // desde el balcón se tiene que ver el templo: ese costado queda despejado
    if (a > 0 || b > 0) arboles.push({ p: [px + a * 0.13, Y + 0.02, pz - 0.02 + (b < 0 ? -0.08 : 0.02)], s: 0.33 + rnd() * 0.05, r: rnd() * 6 }); if (b < 0) palmas.push({ p: [px + a * 0.02, Y + 0.02, pz + 0.12], s: 0.2 + rnd() * 0.05, r: rnd() * 6 })
    bancas.push({ p: [x + a * 0.135, Y, zp + b * 0.34], s: 1, r: a > 0 ? -Math.PI / 2 : Math.PI / 2 }, { p: [x + a * 0.36, Y, zp + b * 0.135], s: 1, r: b > 0 ? Math.PI : 0 })
    faroles.push({ p: [x + a * 0.15, Y, zp + b * 0.15], s: 0.95 }, { p: [x + a * 0.68, Y, zp + b * 0.68], s: 0.95 })
  }
  for (const a of [-1, 1]) palmas.push({ p: [x + a * 0.82, r.altura(x + a * 0.82, z + 0.72), z + 0.72], s: 0.46, r: a })
  obra.push(disco(x, Y + 0.03, zp, 0.115, 0.06, '#b3aa9a', PIEDRA, 20), disco(x, Y + 0.056, zp, 0.1, 0.012, '#3f8f9c', AGUA, 20), barra(V(x, Y, zp), V(x, Y + 0.14, zp), 0.022, 0.014, '#c9bfae', 10), disco(x, Y + 0.14, zp, 0.05, 0.014, '#c9bfae', MATE, 16), barra(V(x, Y + 0.14, zp), V(x, Y + 0.2, zp), 0.011, 0.008, '#c9bfae', 8), bola(x, Y + 0.212, zp, 0.016, 0.018, 0.016, '#c9bfae'))
  // del parque a la calle y al atrio del templo
  for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const px = x + a * (lado + 0.09), pz = zp + b * (lado + 0.09), h = r.altura(px, pz); if (y - h > 0.02) escalera(obra, V(x + a * lado, y - 0.004, zp + b * lado), V(px + a * 0.03, h + 0.005, pz + b * 0.03), 0.26, '#b0a28e') }

  // gente en el parque, el atrio y las calles
  const anda = (px: number, py: number, pz: number) => gente.push({ p: [px, py, pz], s: 0.098 + rnd() * 0.02, r: rnd() * 6.28, c: ROPA[(rnd() * ROPA.length) | 0] })
  for (let i = 0; i < 14; i++) { const e = rnd() < 0.5, q = (rnd() - 0.5) * 1.3, d = (rnd() - 0.5) * 0.14; if (Math.abs(q) > 0.14) anda(x + (e ? q : d), Y, zp + (e ? d : q)) }
  for (let i = 0; i < 6; i++) anda(x + (rnd() - 0.5) * 1.1, yi + 0.02, zi - 0.7 - 0.12 - rnd() * 0.16)
  for (let i = 0; i < 34; i++) { const c = rnd() < 0.5, k = ((rnd() * 5) | 0) - 2, q = (rnd() - 0.5) * 5.6, d = (rnd() - 0.5) * 0.2, px = x + (c ? k * 1.7 + d : q), pz = z + (c ? q : k * 1.7 + d), h = r.altura(px, pz); if (h > 0.45 && Math.abs(px - x) + Math.abs(pz - z) > 1.9 && !(Math.abs(px - x) < 0.75 && pz > z)) anda(px, h + 0.005, pz) }
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const s of [-1, 1]) { const px = x + i * 1.7 + s * 0.15, pz = z + j * 1.7 + (s > 0 ? 0.8 : 0.15), h = r.altura(px, pz); if (h > 0.45 && !(Math.abs(px - x) < 0.95 && pz > z - 1.1 && pz < z + 2.6)) faroles.push({ p: [px, h, pz], s: 1 }) }
  g.add(copias(persona(), gente.filter((_, i) => i % 3 === 0), m), copias(persona({ sombrero: true }), gente.filter((_, i) => i % 3 === 1), m), copias(persona({ falda: true }), gente.filter((_, i) => i % 3 === 2), m))
  g.add(copias(arbolFino(31, ['#4c6a2c', '#5d7a34', '#3e5a24'], true), arboles, m), copias(palma(5, 0.6), palmas, m), copias(farol(), faroles, m), copias(banca(), bancas, m))
  const o = new T.Mesh(une(obra), m); o.layers.enable(1); g.add(o)

  // fincas sueltas sobre la mesa, con corredor y árboles
  const fincas: Copia[] = [], sombra: Copia[] = []
  for (let i = 0; i < 400 && fincas.length < 34; i++) { const a = -60 + rnd() * 62, b = -46 + rnd() * 50, h = r.altura(a, b); if (r.pendiente(a, b) < 0.12 && h > 12 && Math.hypot(a + 28.8, b + 26.8) > 3) { fincas.push({ p: [a, h + 0.02, b], s: 1.1, r: rnd() * 6, c: tonos[(rnd() * tonos.length) | 0] }); for (let k = 0; k < 3; k++) { const q = rnd() * 6.28, d = 0.6 + rnd() * 0.5, px = a + Math.cos(q) * d, pz = b + Math.sin(q) * d; sombra.push({ p: [px, r.altura(px, pz), pz], s: 0.4 + rnd() * 0.25, r: q }) } } }
  g.add(copias(casa({ w: 0.7, h: 0.23, d: 0.32, estilo: 'corredor' }), fincas, m), copias(arbolFino(33, ['#4c5e28', '#5d6c30', '#6d6a34']), sombra, m))
  return g
}
