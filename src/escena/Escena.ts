import * as T from 'three'
import { BloomEffect, EffectComposer, EffectPass, NoiseEffect, RenderPass, SMAAEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect, BlendFunction } from 'postprocessing'
import type { Relieve } from './relieve'
import { creaUniformes } from './uniformes'
import { creaTerreno } from './terreno'
import { creaCielo } from './cielo'
import { creaAgua } from './agua'
import { creaVegetacion } from './vegetacion'
import { creaHuellas } from './huellas'
import { creaPuente, creaVuelo as creaVoladores } from './construido'
import { creaPueblo } from './pueblo'
import { creaTeleferico } from './teleferico'
import { creaVuelo, horaEn } from './camara'
import { EXPLORAR, type Desde } from '../contenido'
import { creaParque } from './parque'
import { creaMiradores } from './miradores'
import { rutaCable } from './lugares'
import { materialPiezas } from './piezas'
import { ponHora } from './luz'
import { V, limita, mezcla, suave } from './util'

export type Vista = 'final' | 'curvas' | 'malla' | 'luz'
const VISTAS: Record<Vista, number> = { final: 0, curvas: 1, malla: 2, luz: 3 }

/** Estado que la interfaz escribe y la escena lee en cada cuadro. */
export interface Mando { p: number; hora: number | null; vista: Vista; revelado: number; amanece: number; /** avance de la vista en primera persona; 0 es apagada */ cabina: number; desde: Desde; giro: [number, number]; guino: number; cabeceo: number; zoom: number; raton: [number, number]; quieto: boolean }

export function creaEscena(lienzo: HTMLCanvasElement, r: Relieve, mando: Mando, movil: boolean) {
  const fino = !movil
  const R = new T.WebGLRenderer({ canvas: lienzo, antialias: false, stencil: false, powerPreference: 'high-performance' })
  R.info.autoReset = false; R.shadowMap.enabled = false
  let dpr = Math.min(devicePixelRatio || 1, movil ? 1.5 : 1.75); R.setPixelRatio(dpr)
  const escena = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, 0.04, 700), u = creaUniformes(r), vuelo = creaVuelo(r), cable = rutaCable(r), piezas = materialPiezas(u)

  const cielo = creaCielo(u), terreno = creaTerreno(r, u, vuelo.recorrido(), Array.from({ length: 80 }, (_, i) => cable.en(i / 79)), fino), agua = creaAgua(u, r), veg = creaVegetacion(r, piezas, fino)
  u.uHue.value = creaHuellas(r, veg.sombras, fino)
  const tele = creaTeleferico(r, cable, piezas), aire = creaVoladores(piezas, r)
  const miradores = creaMiradores(r, cable, piezas, u)
  escena.add(miradores.grupo, cielo, terreno.malla, agua, veg.grupo, creaPueblo(r, piezas), creaPuente(r, piezas), creaParque(r, piezas), tele.grupo, aire.grupo)
  u.uRevC.value.set(vuelo.origen[0].x + 34, vuelo.origen[0].z)

  /* Sombras cercanas: solo árboles, casas y cabinas. Las del relieve ya vienen calculadas. */
  const SM = 2048, luzCam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 120), negro = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide })
  const mapa = new T.WebGLRenderTarget(SM, SM, { depthTexture: new T.DepthTexture(SM, SM, T.UnsignedIntType), generateMipmaps: false })
  luzCam.layers.set(1); u.uSM.value = mapa.depthTexture; u.uSMon.value = fino ? 1 : 0
  const foco = V(), dir = V()
  function sombras() {
    const alto = limita(cam.position.y - r.altura(cam.position.x, cam.position.z), 2, 16), m = mezcla(9, 30, (alto - 2) / 14)
    cam.getWorldDirection(dir); foco.copy(cam.position).addScaledVector(dir, m * 0.85); foco.y = r.altura(foco.x, foco.z)
    const paso = m * 2 / SM * 8; foco.set(Math.round(foco.x / paso) * paso, foco.y, Math.round(foco.z / paso) * paso)
    luzCam.left = luzCam.bottom = -m; luzCam.right = luzCam.top = m; luzCam.updateProjectionMatrix()
    luzCam.position.copy(foco).addScaledVector(u.uSol.value, 60); luzCam.lookAt(foco); luzCam.updateMatrixWorld()
    u.uSMm.value.multiplyMatrices(luzCam.projectionMatrix, luzCam.matrixWorldInverse)
    escena.overrideMaterial = negro; R.setRenderTarget(mapa); R.clear(); R.render(escena, luzCam); R.setRenderTarget(null); escena.overrideMaterial = null
  }

  /* La palabra vive dentro de la escena: las montañas la tapan */
  let palabra: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | null = null
  function ubicaPalabra() {
    if (!palabra) return
    const [a, b] = vuelo.origen, d = 80, f = b.clone().sub(a).setY(0).normalize(), w = 2 * d * Math.tan(cam.fov * Math.PI / 360) * cam.aspect * (cam.aspect < 1 ? 0.92 : 0.86)
    palabra.scale.setScalar(w); palabra.position.copy(a).addScaledVector(f, d); palabra.position.y = 14.4 + w * 0.08 + (cam.aspect < 1 ? 1.5 : 0); palabra.lookAt(a.x, palabra.position.y, a.z)
  }
  async function ponPalabra() {
    const F = '"Dela Gothic One"'; if (!(await document.fonts.load(`100px ${F}`, 'CHICAMOCHA')).length) return false
    const c = document.createElement('canvas'); c.width = 2048; c.height = 330
    const x = c.getContext('2d')!; x.font = `300px ${F}`; x.font = `${300 * 2000 / x.measureText('CHICAMOCHA').width}px ${F}`; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('CHICAMOCHA', 1024, 300)
    const t = new T.CanvasTexture(c); t.anisotropy = 8; t.premultiplyAlpha = true
    palabra = new T.Mesh(new T.PlaneGeometry(1, 330 / 2048), new T.MeshBasicMaterial({ map: t, transparent: true, premultipliedAlpha: true, depthWrite: false, color: new T.Color(1.6, 1.4, 1.12), toneMapped: false }))
    palabra.renderOrder = 3; escena.add(palabra); ubicaPalabra(); return true
  }

  const comp = new EffectComposer(R, { frameBufferType: T.HalfFloatType, multisampling: 0 })
  comp.addPass(new RenderPass(escena, cam))
  const grano = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false }); grano.blendMode.opacity.value = 0.045
  comp.addPass(new EffectPass(cam, new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.35, luminanceSmoothing: 0.3, intensity: 0.55, radius: 0.72 }), new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), new VignetteEffect({ offset: 0.28, darkness: 0.36 }), grano))
  comp.addPass(new EffectPass(cam, new SMAAEffect()))
  R.toneMappingExposure = 1.25

  let ancho = 1, alto = 1, campo = 46
  function mide() {
    ancho = lienzo.clientWidth || innerWidth; alto = lienzo.clientHeight || innerHeight; R.setPixelRatio(dpr); comp.setSize(ancho, alto, false)
    cam.aspect = ancho / alto; cam.fov = campo = ancho < alto ? 62 : 46; cam.updateProjectionMatrix(); ubicaPalabra()
  }
  // en el celular la barra del navegador aparece y desaparece: solo se rehace si el lienzo cambió de verdad
  mide(); addEventListener('resize', () => { if (lienzo.clientWidth !== ancho || lienzo.clientHeight !== alto) mide() })

  const ojo = V(), mira = V(), oc = V(), mc = V(); const angulo = new T.Euler(0, 0, 0, 'YXZ'); let sx = 0, sy = 0, gx = 0, gy = 0, tubo = 0, hora = 7, tc = 0
  const estado = { hora: 7, altitud: 0, enCabina: 0 }
  function dibuja(t: number, dt: number) {
    const p = mando.p, q = mando.quieto ? 20 : t
    R.info.reset()
    vuelo.en(p, ojo, mira)
    const libre = suave(EXPLORAR - 0.15, EXPLORAR, p)
    if (libre > 0) vuelo.gira(ojo, mira, mando.guino * libre, mando.cabeceo * libre, mezcla(1, mando.zoom, libre))
    // en primera persona: cabina, parapente, puente o balcón
    tubo += (Math.sign(mando.cabina) - tubo) * Math.min(1, dt * 2.6); if (mando.cabina > 0) tc = mando.cabina
    const enCable = mando.desde === 'cabina' && tubo > 0.002, lugar = tele.anda(mando.quieto ? 0 : dt, mando.desde === 'cabina' ? mando.cabina : 0)
    let ladeo = 0
    if (tubo > 0.002) { const e = suave(0, 1, tubo); ladeo = miradores.pose(mando.desde, enCable ? lugar : tc, q, oc, mc) * e; ojo.lerp(oc, e); mira.lerp(mc, e) }
    const k = Math.min(1, dt * 2.6), giro = mezcla(0.06, 0.75, tubo); sx += (mando.raton[0] - sx) * k; sy += (mando.raton[1] - sy) * k
    cam.position.copy(ojo); cam.lookAt(mira)
    const g = Math.min(1, dt * 12), e = suave(0, 1, tubo); gx += (mando.giro[0] - gx) * g; gy += (mando.giro[1] - gy) * g
    angulo.setFromQuaternion(cam.quaternion); angulo.y += Math.atan2(Math.sin(gx), Math.cos(gx)) * e - sx * giro; angulo.x = limita(angulo.x + gy * e - sy * giro * 0.6, -1.45, 1.45); angulo.z = 0
    cam.quaternion.setFromEuler(angulo); if (ladeo) cam.rotateZ(ladeo * Math.cos(gx))
    if (!mando.quieto) { cam.rotateZ(Math.sin(t * 0.31) * 0.0022); cam.position.y += Math.sin(t * 0.47) * 0.018 }
    // con techo o vela encima hace falta más campo de visión; lo que llevas se mueve con la cámara
    const lleva = mando.desde === 'cabina' || mando.desde === 'parapente'; cam.fov = mezcla(campo, ancho < alto ? 76 : 62, lleva ? e : 0)
    dir.copy(cam.position).sub(ojo).add(oc); miradores.acompana(mando.desde, tubo, dir, V().copy(mc), -ladeo, q, ancho < alto)
    const cor = suave(0.5, 1, p) * (1 - suave(EXPLORAR - 0.6, EXPLORAR - 0.1, p)) * (1 - tubo)
    if (ancho > 760 && ancho > alto) cam.setViewOffset(ancho, alto, -ancho * 0.13 * cor, 0, ancho, alto); else cam.setViewOffset(ancho, alto, 0, alto * 0.17 * cor, ancho, alto)

    const meta = mando.hora ?? horaEn(p); hora = mando.hora === null ? meta : hora + (meta - hora) * Math.min(1, dt * 5)
    ponHora(u, hora); u.uT.value = q; u.uVista.value = VISTAS[mando.vista]; u.uRev.value = mando.revelado; u.uAmanece.value = mando.amanece
    tele.mueve(enCable && tubo > 0.3); aire.mueve(q, tubo > 0.1 ? ojo : null); cielo.position.copy(cam.position); cam.updateMatrixWorld()
    if (palabra) { const o = (1 - suave(0.1, 0.4, p)) * suave(0.35, 1, mando.amanece); palabra.material.opacity = o; palabra.visible = o > 0.01 }
    if (fino && mando.vista !== 'curvas' && mando.vista !== 'malla' && u.uSMon.value) sombras()
    veg.cuida(cam.position)
    comp.render(dt)
    estado.hora = hora; estado.altitud = Math.round(r.metros(ojo.x, ojo.y, ojo.z) / 10) * 10; estado.enCabina = tubo
  }
  /** Si el equipo no da abasto, baja la resolución antes que la fluidez. */
  let lento = 0, cuadros = 0
  function cuida(dt: number) {
    if (++cuadros < 40) return
    lento = lento * 0.95 + dt * 0.05
    if (cuadros > 100 && lento > 0.027 && dpr > 0.7) { dpr = Math.max(0.7, dpr * 0.82); mide(); cuadros = 20; lento = 0; if (dpr < 1) u.uSMon.value = 0 }
  }
  return { dibuja, cuida, ponPalabra, estado, vuelo, cable, info: () => ({ triangulos: R.info.render.triangles, llamadas: R.info.render.calls }) }
}
export type Escena = ReturnType<typeof creaEscena>
