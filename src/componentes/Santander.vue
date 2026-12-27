<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { CAPAS, FUENTES, SABORES } from '../contenido'

defineEmits<{ ir: [parada: number] }>()
const imagenes = import.meta.glob<string>('../imagenes/*.webp', { eager: true, query: '?url', import: 'default' })
const imagen = (n: string) => imagenes[`../imagenes/${n}.webp`]
/** Filo de cada capa: una línea quebrada distinta, como los estratos de la pared. */
const filo = (n: number) => { let d = 'M0 60'; for (let i = 0; i <= 24; i++) d += `L${i * 60} ${(26 + 13 * Math.sin(i * 0.9 + n * 2.1) + 9 * Math.sin(i * 2.3 + n * 5)).toFixed(1)}`; return d + 'V60Z' }
/** Trazo del sismógrafo: casi quieto, con dos sacudidas. */
const pulso = Array.from({ length: 241 }, (_, i) => { const g = (c: number, a: number) => a * Math.exp(-(((i - c) / 13) ** 2)); return `${i ? 'L' : 'M'}${i * 5} ${(50 + (2 + g(70, 24) + g(176, 40)) * Math.sin(i * 1.9) * Math.cos(i * 0.37)).toFixed(1)}` }).join('')

const capas = ref<HTMLElement | null>(null)
let ojo: IntersectionObserver | null = null
onMounted(() => {
  ojo = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { e.target.classList.add('vista'); ojo?.unobserve(e.target) } }, { threshold: 0.3 })
  capas.value?.querySelectorAll('.capa').forEach(e => ojo!.observe(e))
})
onBeforeUnmount(() => ojo?.disconnect())
</script>

<template>
  <div class="santander">
    <section class="abre">
      <h2>El mundo ya puso los ojos en Santander</h2>
      <p>En noviembre de 2026, el Cañón del Chicamocha entró en la lista de los 100 sitios de patrimonio geológico mundial que elige la Unión Internacional de Ciencias Geológicas. Baja por sus capas: cada una guarda una historia.</p>
    </section>

    <div ref="capas">
      <section v-for="(c, i) in CAPAS" :key="c.id" class="capa" :class="c.id">
        <svg class="filo" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path :d="filo(i)" /></svg>
        <div class="cuento"><p class="donde">{{ c.donde }}</p><h3>{{ c.titulo }}</h3><p class="texto">{{ c.texto }}</p></div>
        <div v-if="c.figuras" class="figuras" :class="{ dos: c.figuras.length > 1 }"><figure v-for="f in c.figuras" :key="f.archivo" :class="f.archivo"><img :src="imagen(f.archivo)" :alt="f.alt" :width="f.w" :height="f.h" loading="lazy" decoding="async"><figcaption v-if="f.nombre">{{ f.nombre }}</figcaption></figure></div>
        <svg v-if="c.id === 'fondo'" class="pulso" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path :d="pulso" /></svg>
      </section>
    </div>

    <section class="mesa-puesta">
      <h2>Y llega con hambre</h2>
      <ul><li v-for="p in SABORES" :key="p.archivo"><img :src="imagen(p.archivo)" :alt="p.alt" :width="p.w" :height="p.h" loading="lazy" decoding="async"><h3>{{ p.nombre }}</h3><p>{{ p.texto }}</p></li></ul>
      <p class="aviso"><b>Antes de ir:</b> de diciembre a abril suele llover menos. Lleva agua, sombrero y protector solar, y confirma horarios y precios con cada lugar, porque cambian.</p>
    </section>

    <footer>
      <div class="cierre"><p>Hecho con cariño por Santander.<br><b>Frank Jaimes</b> · <a href="https://github.com/Fsjaimes">github.com/Fsjaimes</a></p><button id="volver" type="button" class="boton" @click="$emit('ir', 0)">Volver a volar</button></div>
      <details><summary>De dónde salen los datos</summary><ul><li v-for="[t, m, u] in FUENTES" :key="u">{{ t }}: <a :href="u" target="_blank" rel="noopener">{{ m }}</a></li></ul></details>
      <p class="nota">El relieve, el río, las vías y el teleférico están donde quedan en la realidad. La altura está exagerada 1,2 veces; los colores, las plantas, las estaciones y las casas son una interpretación.</p>
      <p class="nota">Relieve: <span lang="en">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</span> Las organizaciones a cargo del programa Copernicus, por ley o por delegación, no asumen ninguna responsabilidad por el uso de Copernicus WorldDEM-30. Río, vías y lugares: © colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, con licencia ODbL.</p>
    </footer>
  </div>
</template>

<style scoped>
.santander{--lado:max(4vw,20px,calc((100vw - 1240px)/2));position:relative;z-index:6;overflow:clip;background:#f6e7cc;color:var(--hondo)}
section,footer{position:relative;padding-inline:var(--lado)}
h3{margin:0;font:400 22px/1.2 var(--titulo)}ul{list-style:none;margin:0;padding:0}
.abre{padding-block:clamp(64px,9vw,128px) clamp(72px,9vw,120px);display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px 56px;align-items:end}
.abre h2{font-size:clamp(36px,5.4vw,72px);text-wrap:balance}.abre p{font-size:20px;line-height:1.5}

.capa{padding-block:clamp(56px,7vw,96px) clamp(88px,10vw,140px);background:var(--c);color:var(--t)}
.capa{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px clamp(32px,6vw,96px);align-items:center}.aire .cuento,.cuevas .cuento{order:2}.capa.aire{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)}
/* las figuras se asoman a la capa siguiente */
.figuras{position:relative;z-index:2;display:flex;justify-content:center}.escalada,.ceiba,.estratos{margin-bottom:clamp(-104px,-7vw,-56px)}figure{margin:0}figure img{display:block;width:100%;height:auto}figcaption{margin-top:10px;font-weight:600;text-align:center;font-size:16px}
.escalada{width:min(100%,430px)}.ceiba{width:min(100%,520px)}.guanes,.estratos{width:min(100%,640px)}
.dos{gap:clamp(20px,3vw,44px);align-items:flex-end}.dos figure{flex:1}
/* el dibujo aparece de izquierda a derecha, como si lo estuvieran dibujando */
.figuras figure{-webkit-mask:linear-gradient(90deg,#000 42%,#0000 58%) 100% 0/250% 100%;mask:linear-gradient(90deg,#000 42%,#0000 58%) 100% 0/250% 100%;transition:-webkit-mask-position 1.6s ease-out .2s,mask-position 1.6s ease-out .2s}.figuras.figuras figure:last-child:not(:first-child){transition-delay:.6s}.vista figure{-webkit-mask-position:0 0;mask-position:0 0}
.filo{position:absolute;left:0;bottom:calc(100% - 1px);width:100%;height:clamp(26px,4.4vw,60px);fill:var(--c)}
.donde{font-weight:700}.capa h3{margin:8px 0 14px;font-size:clamp(28px,3.9vw,50px);line-height:1.08;text-wrap:balance}.texto{font-size:18px;max-width:54ch}
.mesa{--c:#ecc98f;--t:#1c0f0d}.aire{--c:#dfa45c;--t:#1c0f0d}.ladera{--c:#cf7f3f;--t:#1c0f0d}.cuevas{--c:#a63f22;--t:#fff6ea}.roca{--c:#6d2518;--t:#fff6ea}.fondo{--c:#1c0f0d;--t:#fff6ea}
.cuento>*{opacity:0;transform:translateY(24px);transition:opacity .7s,transform .9s cubic-bezier(.16,1,.3,1)}
.cuento>:nth-child(2){transition-delay:.08s}.cuento>:nth-child(3){transition-delay:.18s}
.vista .cuento>*{opacity:1;transform:none}
.fondo{padding-bottom:clamp(190px,20vw,260px)}
.pulso{position:absolute;left:0;bottom:40px;width:100%;height:130px;fill:none;stroke:var(--sol);stroke-width:2.5}.pulso path{vector-effect:non-scaling-stroke}
.pulso{clip-path:inset(0 100% 0 0);transition:clip-path 3.6s linear .4s}
.vista .pulso{clip-path:inset(0)}

.mesa-puesta{padding-block:clamp(64px,8vw,112px)}
.mesa-puesta ul{margin:clamp(28px,4vw,48px) 0 clamp(36px,5vw,64px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:36px 28px}.mesa-puesta img{display:block;width:100%;height:auto;margin-bottom:10px}.mesa-puesta h3{font-size:21px;margin-bottom:6px}
.aviso{max-width:70ch;font-size:18px}
footer{padding-block:48px 36px;background:var(--hondo);color:var(--tinta)}
.cierre{display:flex;flex-wrap:wrap;gap:20px 40px;align-items:center;justify-content:space-between;margin-bottom:28px}
summary{min-height:44px;display:list-item;padding-block:9px;font-weight:700;cursor:pointer}details ul{columns:2;column-gap:48px;padding-bottom:16px;font-size:15px}details li{break-inside:avoid;padding-block:4px}
.nota{font-size:14px;margin-top:12px;color:#e6d6c4}
.santander :focus-visible{outline-color:currentColor}
@media(max-width:900px){.mesa-puesta ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:760px){.abre,.capa,.capa.aire{grid-template-columns:minmax(0,1fr)}.aire .cuento,.cuevas .cuento{order:0}.escalada{width:280px}.ceiba{width:min(100%,340px)}.dos{gap:12px}figcaption{font-size:14px}details ul{columns:1}.abre p{font-size:18px}}
@media(max-width:480px){.mesa-puesta ul{gap:32px 16px}.mesa-puesta h3{font-size:18px}.mesa-puesta li p{font-size:15px;line-height:1.45}}
</style>
