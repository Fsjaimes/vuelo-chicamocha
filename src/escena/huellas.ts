import * as T from 'three'
import type { Relieve } from './relieve'
import { PUEBLO } from './lugares'

/** Mapa pintado en un lienzo: rojo = sombra bajo las plantas, verde = asfalto, azul = calles de tierra. */
export function creaHuellas(r: Relieve, matas: { x: number; z: number; s: number }[], fino: boolean) {
  const W = fino ? 4096 : 2048, H = Math.round(W * r.fondo / r.ancho), e = W / r.ancho
  const l = document.createElement('canvas'); l.width = W; l.height = H
  const c = l.getContext('2d')!; c.fillStyle = '#000'; c.fillRect(0, 0, W, H)
  c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round'
  const X = (x: number) => (x / r.ancho + 0.5) * W, Z = (z: number) => (z / r.fondo + 0.5) * H
  const linea = (p: [number, number][], ancho: number, tono: string) => { c.strokeStyle = tono; c.lineWidth = ancho * e; c.beginPath(); p.forEach(([x, z], i) => i ? c.lineTo(X(x), Z(z)) : c.moveTo(X(x), Z(z))); c.stroke() }
  for (const p of r.tierra) linea(p, 0.13, '#009')
  for (const p of r.via) linea(p, 0.26, '#0f0')
  const { x, z } = PUEBLO
  for (let i = -2; i <= 2; i++) { linea([[x + i * 1.7, z - 2.7 + Math.abs(i) * 0.3], [x + i * 1.7, z + 2.9 - Math.abs(i) * 0.4]], 0.34, '#00f'); if (i > -2 && i < 2) linea([[x - 3.7, z + i * 1.7], [x + 3.7, z + i * 1.7]], 0.34, '#00f') }
  c.fillStyle = '#00f'; c.fillRect(X(x - 0.8), Z(z - 0.8), 1.6 * e, 1.6 * e)
  const g = document.createElement('canvas'); g.width = g.height = 32
  const q = g.getContext('2d')!, d = q.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, 'rgba(255,0,0,.95)'); d.addColorStop(0.45, 'rgba(255,0,0,.6)'); d.addColorStop(1, 'rgba(255,0,0,0)'); q.fillStyle = d; q.fillRect(0, 0, 32, 32)
  for (const m of matas) { const k = m.s * e * 2.6; c.drawImage(g, X(m.x) - k / 2, Z(m.z) - k / 2, k, k) }
  const t = new T.CanvasTexture(l); t.flipY = false; t.anisotropy = 4
  return t
}
