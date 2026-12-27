import * as T from 'three'
import { limita } from './util'

type Traza = [x: number, z: number][]
/** Punto del río más cercano: distancia, posición y sentido del agua. */
export interface Cauce { d: number; x: number; z: number; tx: number; tz: number }

/**
 * El relieve: una rejilla de alturas de 16 bits y todo lo que se deduce de ella.
 * Sale de datos reales con herramientas/generar.sh. Las alturas se miden desde el río: y = 0 es el agua.
 */
export interface Relieve {
  ancho: number; fondo: number; max: number
  altura(x: number, z: number): number
  /** Igual que altura, pero redondea entre muestras (Catmull-Rom); más lenta. */
  alturaSuave(x: number, z: number): number
  pendiente(x: number, z: number): number
  /** Metros sobre el nivel del mar. */
  metros(x: number, y: number, z: number): number
  /** El río en el sentido del agua, con puntos a distancia pareja. */
  rio: Traza; cauce(x: number, z: number): Cauce
  via: Traza[]; tierra: Traza[]
  texAltura: T.DataTexture; texNormal: T.DataTexture; texLuz: T.Texture; texDetalle: T.Texture
}

async function baja(url: string, avance: (bytes: number) => void) {
  const r = await fetch(url)
  if (!r.ok || !r.body) throw new Error(`No se pudo cargar ${url}`)
  const partes: BlobPart[] = [], lector = r.body.getReader()
  for (;;) {
    const { done, value } = await lector.read()
    if (done) break
    partes.push(value as BlobPart); avance(value.length)
  }
  return createImageBitmap(new Blob(partes, { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
}

export async function cargaRelieve(base: string, avance: (t: number) => void): Promise<Relieve> {
  const total = 2_715_000 // peso aproximado de las tres imágenes
  let bytes = 0
  const suma = (n: number) => avance(Math.min(0.98, (bytes += n) / total))
  const [m, imgA, imgL, imgD] = await Promise.all([
    fetch(base + 'meta.json').then(r => r.json()),
    baja(base + 'altura.webp', suma), baja(base + 'luz.webp', suma), baja(base + 'detalle.webp', suma),
  ])
  const { nx, nz, ancho, fondo, min, max, alto } = m as Record<string, number>, { rio, via, tierra, nivel } = m as { rio: Traza; via: Traza[]; tierra: Traza[]; nivel: { nx: number; nz: number; v: number[] } }

  const lienzo = document.createElement('canvas'); lienzo.width = nx; lienzo.height = nz
  const c = lienzo.getContext('2d', { willReadFrequently: true })!
  c.drawImage(imgA, 0, 0)
  const px = c.getImageData(0, 0, nx, nz).data
  const h = new Float32Array(nx * nz), half = new Uint16Array(nx * nz), n = new Uint8Array(nx * nz * 4)
  for (let i = 0; i < h.length; i++) { h[i] = min + (px[i * 4] * 256 + px[i * 4 + 1]) / 65535 * (max - min); half[i] = T.DataUtils.toHalfFloat(h[i]) }
  const paso = 2 * ancho / nx
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = h[j * nx + Math.max(0, i - 1)], b = h[j * nx + Math.min(nx - 1, i + 1)], d = h[Math.max(0, j - 1) * nx + i], e = h[Math.min(nz - 1, j + 1) * nx + i]
    const x = (a - b) / paso, z = (d - e) / paso, l = 1 / Math.hypot(x, 1, z), k = (j * nx + i) * 4
    n[k] = (x * l * 0.5 + 0.5) * 255; n[k + 1] = (z * l * 0.5 + 0.5) * 255; n[k + 2] = l * 255; n[k + 3] = 255
  }
  const texAltura = new T.DataTexture(half, nx, nz, T.RedFormat, T.HalfFloatType)
  texAltura.minFilter = texAltura.magFilter = T.LinearFilter; texAltura.needsUpdate = true
  const texNormal = new T.DataTexture(n, nx, nz, T.RGBAFormat)
  texNormal.minFilter = T.LinearMipmapLinearFilter; texNormal.magFilter = T.LinearFilter; texNormal.generateMipmaps = true; texNormal.anisotropy = 4; texNormal.needsUpdate = true
  const tex = (img: ImageBitmap, repite: boolean) => {
    const t = new T.Texture(img as unknown as HTMLImageElement); t.flipY = false; t.needsUpdate = true
    if (repite) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8 } else { t.generateMipmaps = false; t.minFilter = T.LinearFilter }
    return t
  }

  const altura = (x: number, z: number) => {
    let u = (x / ancho + 0.5) * nx - 0.5, v = (z / fondo + 0.5) * nz - 0.5
    u = Math.min(nx - 1.001, Math.max(0, u)); v = Math.min(nz - 1.001, Math.max(0, v))
    const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * nx + i
    return (h[k] * (1 - p) + h[k + 1] * p) * (1 - q) + (h[k + nx] * (1 - p) + h[k + nx + 1] * p) * q
  }
  const curva = (a: number, b: number, c: number, d: number, t: number) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  const alturaSuave = (x: number, z: number) => {
    const u = limita((x / ancho + 0.5) * nx - 0.5, 1, nx - 2.001), v = limita((z / fondo + 0.5) * nz - 0.5, 1, nz - 2.001), i = u | 0, j = v | 0, p = u - i
    const fila = (m: number) => { const k = (j + m) * nx + i; return curva(h[k - 1], h[k], h[k + 1], h[k + 2], p) }
    return curva(fila(-1), fila(0), fila(1), fila(2), v - j)
  }
  const pendiente = (x: number, z: number) => Math.hypot(altura(x + 0.2, z) - altura(x - 0.2, z), altura(x, z + 0.2) - altura(x, z - 0.2)) / 0.4
  const metros = (x: number, y: number, z: number) => {
    const u = limita(x / ancho + 0.5, 0, 0.9999) * (nivel.nx - 1), v = limita(z / fondo + 0.5, 0, 0.9999) * (nivel.nz - 1), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * nivel.nx + i, n = nivel.v
    return (n[k] * (1 - p) + n[k + 1] * p) * (1 - q) + (n[k + nivel.nx] * (1 - p) + n[k + nivel.nx + 1] * p) * q + y * alto
  }
  const cauce = (x: number, z: number): Cauce => {
    let d = 1e9, k = 0
    for (let i = 0; i < rio.length; i++) { const e = (rio[i][0] - x) ** 2 + (rio[i][1] - z) ** 2; if (e < d) { d = e; k = i } }
    const a = rio[Math.max(0, k - 1)], b = rio[Math.min(rio.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return { d: Math.sqrt(d), x: rio[k][0], z: rio[k][1], tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l }
  }
  avance(1)
  return { ancho, fondo, max, metros, rio, cauce, via, tierra, altura, alturaSuave, pendiente, texAltura, texNormal, texLuz: tex(imgL, false), texDetalle: tex(imgD, true) }
}
