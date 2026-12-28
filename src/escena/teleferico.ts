import * as T from 'three'
import type { Relieve } from './relieve'
import { BOCA, CARRIL, type Cable } from './lugares'
import { DENTRO, TECHADA, MATE, PIEDRA, VIDRIO, barra, caja, copias, pinta, une, type Copia } from './piezas'
import { BARRO, ROPA, bola, cerca, disco, farol, fique, letrero, manguera, persona, poligono, puerta, seto, techo4, ventana } from './arquitectura'
import { V, azar, limita } from './util'

type G = T.BufferGeometry
const ACERO = '#9ba2a5', OSCURO = '#2c353d', CABLE = '#24201e'

/** Contorno de la cabina: alto, mitad del ancho y mitad del largo. Se ensancha en la mitad, como un diamante. */
const PERFIL = { techo: [[-0.15, 0.07, 0.1], [-0.158, 0.108, 0.142], [-0.172, 0.122, 0.157], [-0.19, 0.127, 0.162]], vidrio: [[-0.19, 0.125, 0.16], [-0.27, 0.141, 0.174], [-0.352, 0.147, 0.178]], franja: [[-0.352, 0.149, 0.18], [-0.4, 0.147, 0.177], [-0.452, 0.138, 0.166]], piso: [[-0.452, 0.138, 0.166], [-0.476, 0.122, 0.148], [-0.482, 0.05, 0.06]] }
const ESQ = 0.034
/** Superficie que une anillos de esquinas redondas. */
function envuelve(anillos: number[][], tono: string, tipo: number) {
  const n = 5, N = n * 4, v: number[] = [], id: number[] = []
  for (const [y, a, b] of anillos) for (let e = 0; e < 4; e++) for (let i = 0; i < n; i++) { const g = (e + i / (n - 1)) * Math.PI / 2, r = Math.min(ESQ, a * 0.9, b * 0.9), sx = e === 0 || e === 3 ? 1 : -1, sz = e < 2 ? 1 : -1; v.push(sx * (a - r) + Math.cos(g) * r, y, sz * (b - r) + Math.sin(g) * r) }
  for (let k = 0; k < anillos.length - 1; k++) for (let i = 0; i < N; i++) { const a = k * N + i, b = k * N + (i + 1) % N, c = a + N, d = b + N; id.push(a, b, c, b, d, c) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(id); g.computeVertexNormals(); return pinta(g, tono, tipo)
}
/** Medidas del contorno a una altura. */
const corte = (y: number) => { const l = [...PERFIL.techo.slice(-1), ...PERFIL.vidrio, ...PERFIL.franja, ...PERFIL.piso]; for (let i = 0; i < l.length - 1; i++) if (y <= l[i][0] && y >= l[i + 1][0] && l[i][0] > l[i + 1][0]) { const t = (l[i][0] - y) / (l[i][0] - l[i + 1][0]); return [l[i][1] + (l[i + 1][1] - l[i][1]) * t, l[i][2] + (l[i + 1][2] - l[i][2]) * t] } return [l[0][1], l[0][2]] }

/** Cabina de ocho puestos: vidrio oscuro, armazón blanco y franja de color. Cuelga del origen, que es el cable. */
function cabina(tono: string, raya: string) {
  const b = '#b3babc', n = '#1d2226', l: G[] = [envuelve(PERFIL.techo, b, MATE), envuelve(PERFIL.vidrio, '#141a1e', VIDRIO), envuelve(PERFIL.franja, tono, MATE), envuelve(PERFIL.piso, '#5a6064', MATE), pinta(new T.BoxGeometry(0.14, 0.004, 0.2).translate(0, -0.15, 0), b)]
  const alturas = [-0.18, -0.23, -0.29, -0.352, -0.4, -0.455]
  // armazón: sigue el contorno por fuera
  const paral = (f: (a: number, c: number) => T.Vector3, r: number, t: string, ys = alturas) => l.push(manguera(ys.map(y => { const [a, c] = corte(y), p = f(a, c); p.y = y; return p }), r, 6, t))
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) paral((a, c) => V(s * (a - 0.009), 0, z * (c - 0.009)), 0.0115, b)
    // puertas corredizas: dos hojas con su junta negra y su marco
    for (const z of [-0.082, 0.082]) paral(a => V(s * (a + 0.001), 0, z), 0.0058, b)
    for (const z of [-0.0045, 0.0045]) paral(a => V(s * (a + 0.001), 0, z), 0.0042, b)
    paral(a => V(s * (a + 0.004), 0, 0), 0.0016, n)
    for (const y of [-0.2, -0.33]) { const [a] = corte(y); l.push(caja(s * (a + 0.001), y, 0, 0.006, 0.01, 0.165, b)) }
    // vidrios bajos de la puerta y agarradera
    for (const z of [-0.043, 0.043]) { const [a] = corte(-0.405); l.push(caja(s * (a + 0.001), -0.4, z, 0.004, 0.06, 0.05, '#141a1e', VIDRIO), caja(s * (corte(-0.3)[0] + 0.007), -0.3, z * 0.42, 0.004, 0.04, 0.004, n)) }
    // rayas de la franja en los dos frentes
    const p = (x: number, y: number) => [x, y, s * (corte(y)[1] + 0.0022)], q = (x: number, w: number, y0: number, y1: number, d: number, t: string) => l.push(poligono([p(x, y0), p(x + w, y0), p(x + w + d, y1), p(x, y0), p(x + w + d, y1), p(x + d, y1)], t, MATE))
    q(-0.075, 0.05, -0.44, -0.366, 0.035, raya); q(-0.012, 0.02, -0.44, -0.366, 0.035, '#f4ead8'); q(0.02, 0.012, -0.44, -0.366, 0.035, raya)
    // topes de caucho, y división de la ventana
    for (const x of [-1, 1]) l.push(bola(x * 0.128, -0.345, s * 0.163, 0.02, 0.013, 0.02, n, MATE, 8)); { const [, c] = corte(-0.25); l.push(caja(0, -0.228, s * (c + 0.0005), 0.215, 0.005, 0.005, n)) }
    // portaesquís del techo, que aquí carga la baranda de rescate
    l.push(barra(V(s * 0.085, -0.142, -0.12), V(s * 0.085, -0.142, 0.12), 0.0045, 0.0045, ACERO, 6)); for (const z of [-0.1, 0, 0.1]) l.push(caja(s * 0.085, -0.15, z, 0.006, 0.018, 0.006, ACERO))
  }
  l.push(caja(0, -0.143, 0, 0.18, 0.012, 0.03, ACERO), caja(0, -0.137, 0, 0.05, 0.02, 0.05, '#7a8186'))
  // brazo curvo: se aparta hacia fuera para librar las poleas
  const arco = new T.CatmullRomCurve3([V(0, -0.135, 0), V(-0.012, -0.108, 0), V(-0.05, -0.085, 0), V(-0.062, -0.05, 0), V(-0.045, -0.012, 0), V(-0.014, 0.004, 0)]); l.push(manguera(arco.getPoints(14), 0.0092, 8, ACERO))
  // pinza que agarra el cable, con sus rodachinas y la palanca amarilla
  l.push(caja(-0.004, 0.007, 0, 0.024, 0.022, 0.085, '#3a4046'), caja(-0.026, 0.02, 0.01, 0.03, 0.008, 0.02, '#e0a62c'))
  for (const z of [-0.034, 0.034]) l.push(pinta(new T.CylinderGeometry(0.013, 0.013, 0.012, 12).rotateZ(Math.PI / 2).translate(-0.004, 0.024, z), n))
  return une(l)
}

/** Torre de un solo tubo con cruceta, trenes de poleas, pasarelas y escalera. */
function torre(r: Relieve, cable: Cable, t: number) {
  const c = cable.en(t), giro = cable.rumbo(t), suelo = r.altura(c.x, c.z), l: G[] = [], y0 = suelo - 0.15, y1 = c.y - 0.075, alto = y1 - suelo
  const ancho = (y: number) => 0.036 + 0.03 * limita((y1 - y) / 4)
  l.push(barra(V(0, y0, 0), V(0, y1, 0), ancho(y0), ancho(y1), ACERO, 16), disco(0, suelo + 0.005, 0, 0.12, 0.17, '#a39a8c', PIEDRA, 14))
  for (let y = suelo + 0.1; y < y1 - 0.15; y += Math.max(0.45, alto / 6)) l.push(disco(0, y, 0, ancho(y) + 0.01, 0.014, '#9aa1a5', MATE, 16))
  // escalera de mano con guarda
  const z = (y: number) => -ancho(y) - 0.016
  for (const s of [-1, 1]) l.push(barra(V(s * 0.015, suelo + 0.14, z(suelo)), V(s * 0.015, y1 + 0.05, z(y1)), 0.0025, 0.0025, '#8b9296', 4))
  for (let y = suelo + 0.16; y < y1; y += 0.036) l.push(caja(0, y, z(y), 0.03, 0.003, 0.003, '#8b9296'))
  // cruceta de cajón con cartelas
  const W = CARRIL - 0.024
  l.push(caja(0, y1 - 0.01, 0, W * 2 + 0.03, 0.045, 0.06, ACERO), caja(0, y1 + 0.016, 0, W * 2 + 0.05, 0.006, 0.075, '#9aa1a5'))
  for (const s of [-1, 1]) {
    l.push(barra(V(s * 0.03, y1 - 0.13, 0), V(s * W * 0.72, y1 - 0.025, 0), 0.011, 0.011, ACERO, 6))
    // pórtico de mantenimiento y pasarela con baranda
    l.push(caja(s * 0.17, y1 + 0.1, 0, 0.014, 0.2, 0.014, ACERO), caja(s * 0.12, y1 - 0.0, 0, 0.065, 0.006, 0.5, '#8b9296'))
    for (const y of [0.05, 0.09]) l.push(barra(V(s * 0.09, y1 + y, -0.25), V(s * 0.09, y1 + y, 0.25), 0.0025, 0.0025, '#d9b23a', 4)); for (let i = 0; i < 6; i++) l.push(barra(V(s * 0.09, y1, -0.25 + i * 0.1), V(s * 0.09, y1 + 0.09, -0.25 + i * 0.1), 0.0025, 0.0025, '#d9b23a', 4))
  }
  l.push(caja(0, y1 + 0.2, 0, 0.6, 0.018, 0.018, ACERO)); for (const s of [-1, 1]) l.push(barra(V(s * 0.17, y1 + 0.12, 0), V(s * 0.26, y1 + 0.195, 0), 0.005, 0.005, ACERO, 4))
  const armazon = une(l).rotateY(giro).translate(c.x, 0, c.z), p: G[] = []
  // cada polea queda justo debajo del cable, así que el tren toma su curva
  const N = 8, paso = 0.052, R = 0.02
  for (const s of [-1, 1]) {
    const eje = Array.from({ length: N }, (_, i) => { const q = cable.carril(t + (i - (N - 1) / 2) * paso / cable.total, s); q.y -= R + 0.009; return q })
    const dentro = (q: T.Vector3, d: number, b: number) => V(q.x - Math.cos(giro) * s * d, q.y - b, q.z + Math.sin(giro) * s * d)
    eje.forEach((q, i) => {
      p.push(pinta(new T.CylinderGeometry(R, R, 0.013, 14).rotateZ(Math.PI / 2).rotateY(giro).translate(q.x, q.y, q.z), '#2a2e31'), pinta(new T.CylinderGeometry(R * 0.55, R * 0.55, 0.016, 10).rotateZ(Math.PI / 2).rotateY(giro).translate(q.x, q.y, q.z), '#c8ccce'))
      if (i) p.push(barra(dentro(eje[i - 1], 0.014, 0), dentro(q, 0.014, 0), 0.0065, 0.0065, '#d9b23a', 6)); if (i % 2) p.push(barra(dentro(q, 0.014, 0), dentro(q, 0.02, 0.034), 0.005, 0.005, ACERO, 5))
      if (i > 1 && i % 2) p.push(barra(dentro(eje[i - 2], 0.02, 0.034), dentro(q, 0.02, 0.034), 0.007, 0.007, ACERO, 6))
    })
  }
  return [armazon, ...p]
}

/** Estación: quiosco grande de teja sobre columnas oscuras, con la rueda roja y los rieles por donde corren las cabinas. */
function estacion(r: Relieve, p: T.Vector3, giro: number, punta: -1 | 0 | 1, gente: Copia[], faroles: Copia[]) {
  const l: G[] = [], Y = p.y, piso = Y - 0.585, ancho = 0.98, z0 = punta === 1 ? -BOCA + 0.12 : punta === -1 ? -1.3 : -BOCA + 0.12, z1 = punta === -1 ? BOCA - 0.12 : punta === 1 ? 1.3 : BOCA - 0.12, zc = (z0 + z1) / 2, largo = z1 - z0, alero = Y + 0.27
  const mundo = (x: number, z: number) => V(p.x + Math.cos(giro) * x + Math.sin(giro) * z, 0, p.z - Math.sin(giro) * x + Math.cos(giro) * z), suelo = (x: number, z: number) => { const q = mundo(x, z); return r.altura(q.x, q.z) }
  let bajo = piso; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) bajo = Math.min(bajo, suelo((i / 3 - 1) * 1.1, zc + (j / 6 - 0.5) * (largo + 0.3)))
  // terraza de piedra con remate ocre y piso de laja
  const nx = 6, nz = 8, cx = (ancho * 2 + 0.2) / nx, cz = (largo + 0.24) / nz, enX = (i: number) => (i - nx / 2) * cx, enZ = (j: number) => zc + (j - nz / 2) * cz
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const y = Math.min(suelo(enX(i), enZ(j)), suelo(enX(i + 1), enZ(j)), suelo(enX(i), enZ(j + 1)), suelo(enX(i + 1), enZ(j + 1))), h = piso - y + 0.12; if (piso - y < 0.62) l.push(caja(enX(i + 0.5), piso - 0.03 - h / 2, enZ(j + 0.5), cx, h, cz, '#a08468', PIEDRA)) }
  if (piso - bajo > 0.6) for (let i = 0; i <= nx; i += 2) for (let j = 0; j <= nz; j += 2) {
    const x = enX(i) * 0.96, z = zc + (enZ(j) - zc) * 0.96, y = suelo(x, z); if (piso - y < 0.4) continue
    l.push(caja(x, (piso + y) / 2 - 0.1, z, 0.06, piso - y + 0.1, 0.06, '#a7a29a'), caja(x, y + 0.02, z, 0.13, 0.12, 0.13, '#a08468', PIEDRA), caja(x, piso - 0.1, z, 0.1, 0.05, 0.1, '#a7a29a'))
  }
  if (piso - bajo > 0.6) { for (let i = 0; i <= nx; i += 2) l.push(caja(enX(i) * 0.96, piso - 0.07, zc, 0.05, 0.06, largo + 0.2, '#98938b')); for (let j = 0; j <= nz; j += 2) l.push(caja(0, piso - 0.07, zc + (enZ(j) - zc) * 0.96, ancho * 2 + 0.16, 0.05, 0.05, '#98938b')) }
  l.push(caja(0, piso - 0.028, zc, ancho * 2 + 0.24, 0.05, largo + 0.28, '#c8923a'), caja(0, piso - 0.008, zc, ancho * 2 + 0.2, 0.02, largo + 0.24, '#94745a', TECHADA))
  // foso de grava alrededor de la rueda y pilar de concreto
  l.push(disco(0, piso + 0.003, 0, 0.5, 0.008, '#8d8a84', DENTRO, 32), disco(0, piso + 0.006, 0, 0.2, 0.03, '#6a4a3c', DENTRO, 24), caja(0, (piso + Y - 0.05) / 2, 0, 0.13, Y - 0.05 - piso, 0.17, '#86827b', DENTRO))
  // rueda: aro doble, rayos y buje
  for (const y of [-0.004, -0.02]) l.push(pinta(new T.TorusGeometry(CARRIL - 0.012, 0.009, 6, 48).rotateX(Math.PI / 2).translate(0, Y + y, 0), '#b8402a', DENTRO))
  for (let i = 0; i < 8; i++) l.push(caja(0.13, 0, 0, 0.25, 0.018, 0.03, '#b8402a', DENTRO).rotateY(i * Math.PI / 4).translate(0, Y - 0.012, 0)); l.push(disco(0, Y - 0.005, 0, 0.05, 0.06, '#8a2c1e', DENTRO, 16))
  // rieles con sus llantas, guardas amarillas y pasarelas
  const a = punta === -1 ? 0.02 : z0 + 0.12, b = punta === 1 ? -0.02 : z1 - 0.12, zm = (a + b) / 2, lr = b - a
  for (const s of [-1, 1]) {
    l.push(caja(s * (CARRIL - 0.055), Y + 0.045, zm, 0.05, 0.05, lr, '#8d959a', DENTRO), caja(s * (CARRIL + 0.012), Y + 0.082, zm, 0.1, 0.012, lr, '#aeb5b9', DENTRO), caja(s * (CARRIL - 0.085), Y + 0.1, zm, 0.006, 0.05, lr, '#d9a92e', DENTRO))
    for (let z = a + 0.03; z < b; z += 0.05) l.push(pinta(new T.CylinderGeometry(0.018, 0.018, 0.014, 10).rotateZ(Math.PI / 2).translate(s * (CARRIL - 0.012), Y + 0.053, z), '#1d2022', DENTRO))
    l.push(barra(V(s * (CARRIL + 0.06), Y + 0.15, a), V(s * (CARRIL + 0.06), Y + 0.15, b), 0.0035, 0.0035, ACERO, 5)); for (let z = a; z <= b + 0.01; z += lr / 8) l.push(barra(V(s * (CARRIL + 0.06), Y + 0.085, z), V(s * (CARRIL + 0.06), Y + 0.15, z), 0.003, 0.003, ACERO, 4))
    // guías de abajo, por donde entra la cabina
    l.push(caja(s * (CARRIL + 0.215), piso + 0.03, zm, 0.012, 0.03, lr, '#9aa1a5', DENTRO))
  }
  // medias lunas de los rieles donde el cable da la vuelta
  if (punta) l.push(pinta(new T.TorusGeometry(CARRIL - 0.055, 0.026, 6, 30, Math.PI).rotateX(Math.PI / 2 * -punta).translate(0, Y + 0.045, 0), '#8d959a', DENTRO))
  for (let i = 0; i < 5; i++) l.push(caja(0, Y + 0.1, a + lr * i / 4, CARRIL * 2 + 0.05, 0.022, 0.03, '#6d757a', DENTRO))
  l.push(caja(0, Y + 0.13, zm, 0.12, 0.05, 0.2, '#2f6fa8', DENTRO))
  // columnas oscuras, bases ocres, tornapuntas y vigas
  const nc = Math.round(largo / 0.5), zs = Array.from({ length: nc + 1 }, (_, i) => z0 + largo * i / nc)
  for (const s of [-1, 1]) {
    zs.forEach((z, i) => {
      l.push(caja(s * ancho, (piso + alero) / 2, z, 0.045, alero - piso, 0.045, OSCURO), caja(s * ancho, piso + 0.025, z, 0.075, 0.06, 0.075, '#c8923a')); l.push(barra(V(s * ancho, alero - 0.2, z), V(s * (ancho - 0.22), alero, z), 0.01, 0.01, OSCURO, 5))
      for (const k of [-1, 1]) if (zs[i + k] !== undefined) l.push(barra(V(s * ancho, alero - 0.16, z), V(s * ancho, alero - 0.01, z + k * 0.16), 0.008, 0.008, OSCURO, 5))
    })
    l.push(caja(s * ancho, alero, zc, 0.04, 0.045, largo + 0.05, OSCURO))
  }
  // cerchas y correas del techo, a la vista desde la cabina
  const H = 0.4, W = ancho + 0.17, caida = (x: number) => alero + 0.02 + H * (1 - Math.abs(x) / W)
  const tope = (x: number, z: number) => Math.min(caida(x), alero + 0.02 + H * Math.max(0, Math.min(1, (largo / 2 + 0.17 - Math.abs(z - zc)) / W))) - 0.045
  for (const z of zs) { l.push(caja(0, alero, z, ancho * 2, 0.03, 0.03, OSCURO)); for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) l.push(barra(V(s * ancho * (1 - k / 4), tope(ancho * (1 - k / 4), z), z), V(s * ancho * (1 - (k + 1) / 4), tope(ancho * (1 - (k + 1) / 4), z), z), 0.009, 0.009, OSCURO, 5)); const y = tope(ancho * 0.5, z); if (y > alero + 0.05) l.push(barra(V(s * ancho * 0.5, alero, z), V(s * ancho * 0.5, y, z), 0.007, 0.007, OSCURO, 5), barra(V(s * ancho * 0.5, alero, z), V(0, tope(0, z), z), 0.006, 0.006, OSCURO, 5)) } }
  for (const x of [-0.8, -0.5, -0.2, 0.2, 0.5, 0.8]) l.push(caja(x, caida(x) - 0.035, zc, 0.014, 0.014, Math.max(0.1, largo + 0.3 - 2 * (W - Math.abs(x))), '#5a4030', DENTRO))
  l.push(techo4(W * 2, alero + 0.02, H, largo + 0.34, BARRO, '#a07e55').translate(0, 0, zc))
  // taquilla al fondo y cerca de madera en los costados abiertos
  const casilla = (z: number, s: number) => { const g: G[] = []; g.push(caja(0, 0.19, 0, 1.1, 0.38, 0.26, '#d9a441'), caja(0, 0.045, 0, 1.108, 0.075, 0.268, '#b5472a'), caja(0, 0.385, 0, 1.16, 0.016, 0.32, '#6c4a34')); puerta(g, -0.38, 0.01, 0.13, 1, 0.11, 0.2, '#5a3424'); for (const x of [-0.08, 0.16, 0.4]) ventana(g, x, 0.2, 0.13, 1, 0.13, 0.11, '#5a3424', false); g.push(caja(0.16, 0.135, 0.155, 0.62, 0.008, 0.05, '#8a5a3a')); l.push(...g.map(o => o.rotateY(s < 0 ? Math.PI : 0).translate(0, piso, z))) }
  if (punta === -1) casilla(z0 + 0.19, 1); if (punta === 1) casilla(z1 - 0.19, -1)
  for (const s of [-1, 1]) { cerca(l, V(s * (ancho + 0.07), piso, z0 - 0.08), V(s * (ancho + 0.07), piso, -0.12)); cerca(l, V(s * (ancho + 0.07), piso, 0.22), V(s * (ancho + 0.07), piso, z1 + 0.08)) }
  for (const z of punta === -1 ? [z0 - 0.1] : punta === 1 ? [z1 + 0.1] : []) cerca(l, V(-ancho - 0.07, piso, z), V(ancho + 0.07, piso, z))
  // jardín pegado a la terraza
  const rnd = azar(Math.round(p.x * 10) + 500)
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, z = zc + (rnd() - 0.5) * largo * 1.1, x = s * (ancho + 0.25 + rnd() * 0.16), y = suelo(x, z); if (y < piso + 0.1 && y > 0.3) l.push(i % 3 ? fique(i + 3).scale(0.42, 0.42, 0.42).translate(x, y, z) : seto(i + 40, x, y - 0.02, z, 0.2, 0.09, 0.16, ['#c8364a', '#d8587a'])) }
  for (let i = 0; i < 9; i++) { const s = rnd() < 0.5 ? 1 : -1, z = zc + (rnd() - 0.5) * (largo - 0.5), q = mundo(s * (0.62 + rnd() * 0.24), z); gente.push({ p: [q.x, piso + 0.004, q.z], s: 0.115 + rnd() * 0.02, r: giro + (s > 0 ? -1 : 1) * Math.PI / 2 + rnd() - 0.5, c: ROPA[(rnd() * ROPA.length) | 0] }) }
  for (const s of [-1, 1]) { const q = mundo(s * (ancho + 0.03), punta === 1 ? z0 - 0.05 : z1 + 0.05); faroles.push({ p: [q.x, piso, q.z], s: 1 }) }
  return { geo: une(l).rotateY(giro).translate(p.x, 0, p.z), piso, alero, z0, z1, mundo }
}

export function creaTeleferico(r: Relieve, cable: Cable, m: T.Material) {
  const g = new T.Group(), N = 22, [mesa, rio, pan] = cable.estaciones
  // el cable es un solo anillo por carril, con más puntos de los que se alcanzan a ver
  const M = 900, h = new T.Mesh(une([-1, 1].map(o => manguera(Array.from({ length: M + 1 }, (_, i) => cable.carril(i / M, o)), 0.0065, 5, CABLE))), m); h.frustumCulled = false; g.add(h)
  const obra: G[] = cable.torres.flatMap(t => torre(r, cable, t)), gente: Copia[] = [], faroles: Copia[] = []
  for (const [e, punta, nombre] of [[mesa, -1, 'MESA DE LOS SANTOS'], [rio, 0, 'RÍO CHICAMOCHA'], [pan, 1, 'PANACHI']] as const) {
    const giro = cable.rumbo(e.t), x = estacion(r, e.p, giro, punta, gente, faroles); obra.push(x.geo)
    // el nombre va en el frente por donde entran las cabinas
    for (const s of punta ? [-punta] : [-1, 1]) { const q = x.mundo(0, s < 0 ? x.z0 - 0.06 : x.z1 + 0.06), o = letrero(nombre, 0.9, 0.105, m); o.position.set(q.x, x.alero - 0.085, q.z); o.rotation.y = giro + (s < 0 ? Math.PI : 0); g.add(o) }
  }
  const fijo = new T.Mesh(une(obra), m); fijo.layers.enable(1); g.add(fijo)
  g.add(copias(persona(), gente.filter((_, i) => i % 2), m), copias(persona({ falda: true, sombrero: true }), gente.filter((_, i) => i % 2 === 0), m), copias(farol(), faroles, m))

  const mallas = [['#c8321f', '#f0b23c'], ['#e9a92c', '#c8321f'], ['#1f5f9c', '#f0b23c']].map(([a, b]) => { const x = new T.InstancedMesh(cabina(a, b), m, Math.ceil(N / 3)); x.frustumCulled = false; x.layers.enable(1); g.add(x); return x })
  const K = new T.Matrix4(), p = V()
  // todas cuelgan del mismo cable: un solo avance las mueve a la vez, también a la tuya, y ninguna alcanza a otra
  const MARCHA = 0.0045, SALIDA = 0.03, LLEGADA = 0.92
  // la vuelta completa: ida (de 0 a 1), media rueda en Panachi, regreso y media rueda en la Mesa
  const curva = Math.PI * CARRIL / cable.total, VUELTA = 2 * (1 + curva)
  let avance = 0, mia = -1, aBordo = false, desdeAvance = 0, tramo = 0
  const lugar = (i: number) => (((i + 0.5) / N * VUELTA + avance) % VUELTA + VUELTA) % VUELTA
  /** Arranca despacio, sigue a ritmo parejo y frena al llegar. */
  const ritmo = (t: number) => { const a = 0.08; return (t < a ? t * t / (2 * a) : t < 1 - a ? t - a / 2 : 1 - a - (1 - t) ** 2 / (2 * a)) / (1 - a) }
  /** viaje: de 0 a 1 mientras vas a bordo; 0 es sin pasajero. Devuelve por dónde va tu cabina. */
  function anda(dt: number, viaje: number) {
    if (viaje > 0) {
      // te subes a la cabina que acaba de salir de la estación
      if (!aBordo) { mia = -1; for (let i = 0; i < N; i++) { const s = lugar(i); if (s >= SALIDA && s < 0.5 && (mia < 0 || s < lugar(mia))) mia = i } desdeAvance = avance; tramo = LLEGADA - lugar(mia) }
      avance = desdeAvance + tramo * ritmo(limita(viaje))
    } else avance += dt * MARCHA
    aBordo = viaje > 0
    return mia < 0 ? SALIDA : limita(lugar(mia), 0, 1)
  }
  /** Lugar y rumbo de una cabina; en las puntas da la vuelta con la rueda. */
  function pos(s: number) {
    if (s < 1) return { p: cable.carril(s, -1), a: cable.rumbo(s) }
    if (s >= 1 + curva && s < 2 + curva) { const u = 1 - (s - 1 - curva); return { p: cable.carril(u, 1), a: cable.rumbo(u) + Math.PI } }
    const fin = s < 1 + curva, e = fin ? pan : mesa, giro = cable.rumbo(e.t) + (fin ? 0 : Math.PI), f = (s - (fin ? 1 : 2 + curva)) / curva * Math.PI, x = -CARRIL * Math.cos(f), z = CARRIL * Math.sin(f)
    return { p: p.set(e.p.x + Math.cos(giro) * x + Math.sin(giro) * z, e.p.y, e.p.z - Math.sin(giro) * x + Math.cos(giro) * z), a: giro + f }
  }
  /** dentro: ya ves tu cabina por dentro, así que la de fuera se esconde. */
  const mueve = (dentro: boolean) => {
    for (let i = 0; i < N; i++) { const { p, a } = pos(lugar(i)); K.makeRotationY(a).setPosition(p.x, dentro && i === mia ? -50 : p.y, p.z); mallas[i % 3].setMatrixAt((i / 3) | 0, K) }
    for (let i = N; i < Math.ceil(N / 3) * 3; i++) mallas[i % 3].setMatrixAt((i / 3) | 0, K.makeTranslation(0, -50, 0))
    mallas.forEach(x => { x.instanceMatrix.needsUpdate = true })
  }
  return { grupo: g, mueve, anda }
}
