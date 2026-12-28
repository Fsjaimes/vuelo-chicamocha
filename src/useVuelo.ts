import { onBeforeUnmount, onMounted, reactive, ref, shallowRef, type Ref } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { Mando, Vista } from './escena/Escena'
import { EXPLORAR, GIRO, type Desde } from './contenido'
import { creaSonido } from './sonido'

gsap.registerPlugin(ScrollTrigger)
export const TRAMOS = EXPLORAR

/** Une el scroll, la interfaz y la escena. Los componentes solo leen y escriben este estado. */
export function useVuelo(lienzo: Ref<HTMLCanvasElement | null>, pista: Ref<HTMLElement | null>) {
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches
  const movil = Math.min(innerWidth, innerHeight) < 600 || matchMedia('(pointer:coarse)').matches
  const mando: Mando = { p: 0, hora: null, vista: 'final', revelado: 0, amanece: 0, cabina: 0, desde: 'cabina', giro: [0, 0], guino: 0, cabeceo: 0, zoom: 1, raton: [0, 0], quieto }
  const ui = reactive({ carga: 0, listo: false, abierto: false, error: '', p: 0, reloj: '', altitud: '', vista: 'final' as Vista, hora: 15.9, desde: '' as Desde | '', fuera: false, atras: false, sonido: false, palabra: false })
  const perfil = shallowRef<{ vuelo: number; suelo: number }[]>([]), nodo = ref(0)
  let lenis: Lenis | null = null, sonido: ReturnType<typeof creaSonido> | null = null, viaje: gsap.core.Tween | null = null, mira: gsap.core.Tween | null = null, desfase = [0, 0], linea: gsap.core.Timeline | null = null, id = 0, vivo = true

  /** Línea de tiempo del vuelo: en cada parada la cámara descansa y luego sigue. */
  function trazaRuta() {
    linea = gsap.timeline({ defaults: { ease: 'sine.inOut' }, scrollTrigger: { trigger: pista.value, start: 'top top', end: 'bottom bottom', scrub: true } })
    for (let i = 0; i < TRAMOS; i++) { linea.to(mando, { p: i + 1, duration: 1 }); linea.addLabel(`p${i + 1}`, '+=0.17'); linea.to({}, { duration: 0.34 }) }
  }
  const yDe = (i: number) => i === 0 ? 0 : linea?.scrollTrigger?.labelToScroll(`p${i}`) ?? 0
  function irA(i: number) { cierraCabina(); const y = yDe(i); if (lenis) lenis.scrollTo(y, { duration: 1.4 + Math.abs(i - ui.p) * 1.1, easing: t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2 }); else scrollTo(0, y) }

  function ponVista(v: Vista) { mando.vista = ui.vista = v }
  function ponHora(h: number) { ui.hora = h; mando.hora = h }
  /** Duración del recorrido en segundos; los que no aparecen son miradores quietos. */
  const DURA: Partial<Record<Desde, number>> = { cabina: 100, parapente: 80 }
  function subeA(d: Desde) {
    ui.desde = mando.desde = d; ui.atras = false; mira?.kill(); mando.giro = [0, 0]; desfase = [0, 0]; lenis?.stop(); document.documentElement.style.overflow = 'hidden'
    viaje?.kill(); mando.cabina = 0.001; const dura = DURA[d]
    if (dura) viaje = gsap.to(mando, { cabina: 1, duration: dura, delay: 0.8, ease: 'none', onComplete: () => { gsap.delayedCall(2.5, () => { if (ui.desde === d && mando.cabina === 1) cierraCabina() }) } })
  }
  function cierraCabina() { if (!ui.desde) return; if (movil) mando.raton = [0, 0]; desfase = [0, 0]; viaje?.kill(); mando.cabina = 0; ui.desde = ''; document.documentElement.style.overflow = ''; lenis?.start() }
  function alternaSonido() { sonido ??= creaSonido(); ui.sonido = !ui.sonido; sonido.activa(ui.sonido) }

  /** Arrastrar para girar en el modo explorar; el movimiento vertical en pantallas táctiles sigue siendo scroll. */
  const arrastre = {
    pointerdown(e: PointerEvent) { const el = e.currentTarget as HTMLElement; el.setPointerCapture(e.pointerId); el.dataset.x = `${e.clientX}`; el.dataset.y = `${e.clientY}` },
    pointermove(e: PointerEvent) {
      const el = e.currentTarget as HTMLElement; if (!el.hasPointerCapture(e.pointerId)) return
      gsap.to(mando, { guino: mando.guino - (e.clientX - +el.dataset.x!) * 0.009, cabeceo: e.pointerType === 'touch' ? mando.cabeceo : Math.max(-0.55, Math.min(0.5, mando.cabeceo - (e.clientY - +el.dataset.y!) * 0.006)), duration: 0.5, ease: 'power2.out', overwrite: true })
      el.dataset.x = `${e.clientX}`; el.dataset.y = `${e.clientY}`
    },
    keydown(e: KeyboardEvent) {
      const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (!d) return
      e.preventDefault(); gsap.to(mando, { guino: mando.guino + d[0], cabeceo: Math.max(-0.55, Math.min(0.5, mando.cabeceo + d[1])), duration: 0.4 })
    },
  }
  /** En primera persona, arrastrar (o las flechas) gira la mirada. */
  function giraMirada(dx: number, dy: number) {
    mira?.kill()
    const [lados, arriba, abajo] = GIRO[mando.desde]
    mando.giro = [Math.max(-lados, Math.min(lados, mando.giro[0] + dx)), Math.max(-abajo, Math.min(arriba, mando.giro[1] + dy))]
    ui.atras = Math.cos(mando.giro[0]) < 0
  }
  /** Da media vuelta, o vuelve al frente si ya se está mirando atrás. */
  function daVuelta() {
    const T = Math.PI * 2, g = mando.giro[0], meta = ui.atras ? Math.round(g / T) * T : (Math.floor(g / T) + 0.5) * T, o = { x: g, y: mando.giro[1] }
    ui.atras = !ui.atras; mira?.kill(); mira = gsap.to(o, { x: meta, y: 0, duration: quieto ? 0 : 1.3, ease: 'power2.inOut', onUpdate: () => { mando.giro = [o.x, o.y] } })
  }
  const cursor = (e: PointerEvent) => [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]
  const mirada = {
    pointerdown: arrastre.pointerdown,
    pointermove(e: PointerEvent) {
      const el = e.currentTarget as HTMLElement; if (!el.hasPointerCapture(e.pointerId)) return
      const k = 1.5 / Math.min(innerWidth, innerHeight)
      giraMirada((e.clientX - +el.dataset.x!) * k, (e.clientY - +el.dataset.y!) * k); el.dataset.x = `${e.clientX}`; el.dataset.y = `${e.clientY}`
    },
    // al soltar, la vista se queda donde está aunque el cursor haya terminado en otro sitio
    pointerup(e: PointerEvent) { if (e.pointerType === 'mouse') { const [x, y] = cursor(e); desfase = [x - mando.raton[0], y - mando.raton[1]] } },
  }
  const acerca = (k: number) => gsap.to(mando, { zoom: Math.max(0.45, Math.min(1.35, mando.zoom * k)), duration: 0.6 })

  function abre() {
    ui.abierto = true
    if (quieto) { mando.revelado = 400; mando.amanece = 1; return }
    gsap.timeline().to(mando, { revelado: 300, duration: 5, ease: 'power2.in' }, 0.5).to(mando, { amanece: 1, duration: 3, ease: 'power1.inOut' }, 2.4)
  }

  onMounted(async () => {
    history.scrollRestoration = 'manual'; scrollTo(0, 0)
    trazaRuta()
    const tecla = (e: KeyboardEvent) => {
      if (!ui.desde) return
      if (e.key === 'Escape') return cierraCabina()
      const d = { ArrowLeft: [0.18, 0], ArrowRight: [-0.18, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (d) { e.preventDefault(); giraMirada(d[0], d[1]) }
    }; addEventListener('keydown', tecla)
    if (!movil && !quieto) addEventListener('pointermove', e => { if (ui.desde && e.buttons) return; const [x, y] = cursor(e); mando.raton = [x - desfase[0], y - desfase[1]] })
    if (!quieto) { lenis = new Lenis({ autoRaf: false, lerp: 0.085 }); lenis.on('scroll', ScrollTrigger.update) }
    let e: import('./escena/Escena').Escena | null = null
    try {
      const [{ cargaRelieve }, { creaEscena }] = await Promise.all([import('./escena/relieve'), import('./escena/Escena')])
      const r = await cargaRelieve(import.meta.env.BASE_URL + 'terreno/', t => { ui.carga = Math.max(ui.carga, t) })
      await new Promise(f => setTimeout(f, 30)) // deja pintar el 100 %
      e = creaEscena(lienzo.value!, r, mando, movil)
      perfil.value = e.vuelo.perfil(); ui.palabra = await e.ponPalabra()
    } catch (x) { console.warn(x); ui.error = 'Este navegador no pudo abrir la escena 3D, pero puedes leer el recorrido.' }
    ui.listo = true

    let antes = 0, reloj = 0, ultimaP = 0
    const cuadro = (ahora: number, unico = false) => {
      const dt = Math.min(0.1, (ahora - antes) / 1000 || 0.016); antes = ahora
      lenis?.raf(ahora)
      const fuera = scrollY > (pista.value?.offsetHeight ?? 0) - 4 // el pie tapa la escena
      ui.fuera = scrollY > (pista.value?.offsetHeight ?? 0) - 80
      if (e && (!fuera || unico)) { e.dibuja(ahora / 1000, dt); if (!unico) e.cuida(dt) }
      if (mando.p < EXPLORAR - 0.4 && mando.hora !== null) mando.hora = null
      if (mando.p < EXPLORAR - 0.4 && ui.vista !== 'final') ponVista('final')
      ui.p = mando.p; nodo.value = Math.round(mando.p)
      if (e && (ahora - reloj > 90 || unico)) {
        reloj = ahora; const h = e.estado.hora, m = Math.floor(h % 1 * 12) * 5
        ui.reloj = `${Math.floor(h)}:${String(m).padStart(2, '0')}`; ui.altitud = `${e.estado.altitud.toLocaleString('es-CO')} m`
        if (ui.sonido) sonido?.mueve(e.estado.altitud, ahora / 1000, Math.abs(mando.p - ultimaP) * 6); ultimaP = mando.p
      }
    }
    const bucle = (t: number) => { if (!vivo) return; cuadro(t); id = requestAnimationFrame(bucle) }
    if (import.meta.env.MODE === 'prueba') {
      Object.assign(window, { ver(o: Partial<Mando>, t = 20) { vivo = false; cancelAnimationFrame(id); gsap.globalTimeline.clear(); Object.assign(mando, { revelado: 400, amanece: 1 }, o); ui.abierto = true; ui.desde = mando.cabina ? mando.desde : ''; if (o.cabina) for (let i = 0; i < 40; i++) cuadro(t * 1000 + i * 100, true); else cuadro(t * 1000, true); return e?.info() } })
      return
    }
    abre(); id = requestAnimationFrame(bucle)
  })
  onBeforeUnmount(() => { vivo = false; cancelAnimationFrame(id); lenis?.destroy(); ScrollTrigger.getAll().forEach(s => s.kill()) })
  return { ui, nodo, perfil, irA, ponVista, ponHora, subeA, cierraCabina, daVuelta, alternaSonido, arrastre, mirada, acerca }
}
