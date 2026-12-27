import * as T from 'three'
import type { Uniformes } from './uniformes'
import { mezcla, suave } from './util'

/** Color de la luz según la hora. Entre dos filas se interpola. */
interface Fila { h: number; sol: string; si: number; cenit: string; ci: number; hor: string; hi: number; amb: string; ai: number; brillo: string; bi: number; niebla: number; bruma: number; noche: number }
const f = (h: number, sol: string, si: number, cenit: string, ci: number, hor: string, hi: number, amb: string, ai: number, brillo: string, bi: number, niebla: number, bruma: number, noche: number): Fila =>
  ({ h, sol, si, cenit, ci, hor, hi, amb, ai, brillo, bi, niebla, bruma, noche })
const DIA: Fila[] = [
  f(5.2, '#ffb48a', 0, '#1c2a55', 0.35, '#7a5a78', 0.45, '#5a6aa0', 0.35, '#ff9a60', 0.2, 0.0105, 0.9, 1),
  f(6.1, '#ff9a5c', 1.4, '#4a68b4', 0.62, '#f2a48c', 0.8, '#7f8cc8', 0.62, '#ff8a48', 1, 0.0078, 1, 0.5),
  f(6.8, '#ffab66', 4.2, '#4f7cc8', 0.66, '#f4b79c', 0.82, '#7f96cc', 0.66, '#ff9c50', 1, 0.0066, 0.9, 0),
  f(8.6, '#ffdcaa', 4.3, '#2f74c8', 0.66, '#b4d0e4', 0.78, '#86a6d8', 0.62, '#ffd8a0', 0.6, 0.0046, 0.16, 0),
  f(12, '#fff0d8', 3.9, '#2168be', 0.64, '#a4c8e4', 0.78, '#8cacdc', 0.64, '#fff0d8', 0.35, 0.004, 0, 0),
  f(15.3, '#ffdfa8', 4.1, '#2a6cbc', 0.64, '#c4d2d8', 0.8, '#8ca4d0', 0.62, '#ffd490', 0.6, 0.0046, 0, 0),
  f(17.1, '#ffae60', 4.2, '#3f68b4', 0.6, '#f2bc8c', 0.82, '#8088c0', 0.6, '#ff9444', 0.9, 0.0056, 0, 0.1),
  f(17.75, '#ff8a48', 3.8, '#3c50a0', 0.56, '#f09468', 0.78, '#8c8ed0', 1.05, '#ff7838', 0.9, 0.0062, 0.03, 0.85),
  f(18.55, '#ff6a4a', 0, '#20306c', 0.42, '#a4627c', 0.5, '#5c6cb8', 0.62, '#ff6040', 0.45, 0.0072, 0.12, 1),
  f(19.3, '#9db8ff', 0.5, '#0a1236', 0.3, '#27305e', 0.34, '#45589c', 0.34, '#6078c0', 0.06, 0.0088, 0.25, 1),
  f(21, '#9db8ff', 0.55, '#060c28', 0.3, '#18224a', 0.3, '#3f5296', 0.32, '#5068b0', 0.04, 0.0085, 0.3, 1),
]
const A = new T.Color(), B = new T.Color()
const pon = (d: T.Color, a: string, ai: number, b: string, bi: number, t: number) => d.copy(A.set(a).multiplyScalar(ai)).lerp(B.set(b).multiplyScalar(bi), t)

export function ponHora(u: Uniformes, h: number) {
  let i = 0
  while (i < DIA.length - 2 && h > DIA[i + 1].h) i++
  const a = DIA[i], b = DIA[i + 1], t = T.MathUtils.clamp((h - a.h) / (b.h - a.h), 0, 1)
  pon(u.uSolC.value, a.sol, a.si, b.sol, b.si, t); pon(u.uCenit.value, a.cenit, a.ci, b.cenit, b.ci, t); pon(u.uHor.value, a.hor, a.hi, b.hor, b.hi, t)
  pon(u.uAmb.value, a.amb, a.ai, b.amb, b.ai, t); pon(u.uBrillo.value, a.brillo, a.bi, b.brillo, b.bi, t)
  u.uNiebla.value = mezcla(a.niebla, b.niebla, t); u.uBruma.value = mezcla(a.bruma, b.bruma, t); u.uNoche.value = suave(0, 1, mezcla(a.noche, b.noche, t))
  // +x es el este y +z el sur: el sol sale a la derecha y se inclina hacia el sur
  const g = (h - 5.9) / 12.3 * Math.PI
  u.uSolReal.value.set(Math.cos(g), Math.sin(g), 0.42).normalize()
  if (h > 18.55) u.uSol.value.set(-0.45, 0.62, 0.6).normalize() // luna
  else { u.uSol.value.copy(u.uSolReal.value); u.uSol.value.y = Math.max(0.03, u.uSol.value.y); u.uSol.value.normalize() }
}
