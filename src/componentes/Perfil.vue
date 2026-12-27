<script setup lang="ts">
import { computed } from 'vue'
import { PARADAS } from '../contenido'
const e = defineProps<{ datos: { vuelo: number; suelo: number }[]; p: number; nodo: number }>()
defineEmits<{ ir: [i: number] }>()
const U = PARADAS.length // última parada con nombre
const N = computed(() => e.datos.length - 1)
const y = (v: number) => 58 - v * 2.35
const traza = (k: 'vuelo' | 'suelo') => e.datos.map((d, i) => `${i ? 'L' : 'M'}${(i / N.value * 1000).toFixed(1)} ${y(d[k]).toFixed(1)}`).join('')
const suelo = computed(() => `${traza('suelo')}L1000 60L0 60Z`), vuelo = computed(() => traza('vuelo'))
const x = computed(() => Math.min(1, e.p / U) * 100)
const alto = computed(() => { const f = Math.min(1, e.p / U) * N.value, i = Math.min(N.value - 1, Math.floor(f)), a = e.datos[i].vuelo; return y(a + (e.datos[i + 1].vuelo - a) * (f - i)) })
const nombres = ['Inicio', ...PARADAS.map(s => s.corto ?? s.nombre)]
</script>
<template>
  <nav class="perfil" aria-label="Paradas del vuelo">
    <svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
      <path :d="suelo" fill="#fff6ea2b" /><path :d="vuelo" class="ruta" /><path :d="vuelo" class="ruta hecha" :style="{ clipPath: `inset(-20px ${100 - x}% -20px 0)` }" />
    </svg>
    <span class="punto" :style="{ left: `${x}%`, top: `${alto}px` }" />
    <button v-for="(n, i) in nombres" :id="`ir-${i}`" :key="n" type="button" :aria-current="nodo === i || undefined" :style="{ left: `${i * 100 / U}%` }" @click="$emit('ir', i)"><span>{{ n }}</span></button>
  </nav>
</template>
<style scoped>
.perfil{position:absolute;left:max(4vw,20px);right:max(4vw,20px);bottom:max(14px,env(safe-area-inset-bottom));height:96px;opacity:0;visibility:hidden;transition:opacity .5s,visibility .5s}
.perfil::before{content:"";position:absolute;inset:-50px -100vw -180px;background:linear-gradient(#1c0f0d00,#1c0f0db8 186px);pointer-events:none}
.perfil.ver{opacity:1;visibility:visible}
svg{position:relative;display:block;width:100%;height:60px;overflow:visible}
.ruta{fill:none;stroke:#fff6ea8c;stroke-width:1.5;vector-effect:non-scaling-stroke;stroke-dasharray:2 5}
.hecha{stroke:var(--sol);stroke-width:2.5;stroke-dasharray:none}
.punto{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:var(--sol);box-shadow:0 0 0 5px #ffc24b40}
button{position:absolute;top:0;bottom:0;width:22%;margin-left:-11%;display:flex;align-items:flex-end;justify-content:center;padding:0 0 4px;background:none;border:0;cursor:pointer;font-size:14px;color:#fff6ea;text-shadow:0 1px 3px #1c0f0d,0 0 10px #1c0f0d}
button:first-of-type{margin-left:0;justify-content:flex-start;width:11%}button:last-of-type{margin-left:-11%;width:11%;justify-content:flex-end;text-align:right}
button:hover,button[aria-current]{color:var(--sol)}button[aria-current]{font-weight:700}
@media(max-width:760px){.perfil{height:88px}button span{white-space:nowrap}button:not([aria-current]) span{opacity:0}}
@media(max-height:520px) and (orientation:landscape){.perfil{height:44px;bottom:4px}svg,.punto{display:none}button{align-items:center;padding:0}}
</style>
