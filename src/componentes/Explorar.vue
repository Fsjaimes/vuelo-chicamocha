<script setup lang="ts">
import type { Vista } from '../escena/Escena'
defineProps<{ activa: boolean; vista: Vista; hora: number; reloj: string; arrastre: Record<string, (e: never) => void> }>()
defineEmits<{ vista: [v: Vista]; hora: [h: number]; acerca: [k: number] }>()
const vistas: [Vista, string][] = [['final', 'Final'], ['luz', 'Solo luz'], ['curvas', 'Curvas'], ['malla', 'Malla']]
</script>
<template>
  <section class="explorar" :class="{ activa }">
    <div class="agarre" tabindex="0" role="application" aria-label="Vista del cañón. Usa las flechas para girar." v-on="arrastre" />
    <div class="panel">
      <h2>Ahora vuela tú</h2>
      <p>Arrastra para girar, mueve el sol o quítale capas al cañón.</p>
      <label for="hora">Hora del día <output for="hora">{{ reloj }}</output></label>
      <input id="hora" type="range" min="5.6" max="20.5" step="0.05" :value="hora" @input="$emit('hora', +($event.target as HTMLInputElement).value)">
      <div class="capas" role="group" aria-label="Capa visible">
        <button v-for="[k, n] in vistas" :id="`capa-${k}`" :key="k" type="button" :aria-pressed="vista === k" @click="$emit('vista', k)">{{ n }}</button>
      </div>
    </div>
    <div class="zoom"><button id="acercar" type="button" class="redondo" aria-label="Acercar" @click="$emit('acerca', 0.8)">+</button><button id="alejar" type="button" class="redondo" aria-label="Alejar" @click="$emit('acerca', 1.25)">−</button></div>
  </section>
</template>
<style scoped>
.explorar{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .6s,visibility .6s}
.explorar.activa{opacity:1;visibility:visible}
.agarre{position:absolute;inset:0;cursor:grab;touch-action:pan-y}.agarre:active{cursor:grabbing}
.panel{position:absolute;left:max(4vw,20px);bottom:28px;width:min(380px,calc(100% - 40px));padding:22px;background:#1c0f0deb;border-radius:6px;display:grid;gap:12px}
h2{font-size:28px}
label{display:flex;justify-content:space-between;font-weight:600;margin-top:4px}output{color:var(--sol);font-variant-numeric:tabular-nums}
input{appearance:none;width:100%;height:44px;margin:-10px 0 -4px;background:linear-gradient(90deg,#4a5f9c,#f7bd97 9%,#8fc0e6 25%,#9fcdf0 50%,#f0c088 74%,#e8683c 83%,#2a2c66 90%,#0a1236) center/100% 12px no-repeat;cursor:pointer}
input::-webkit-slider-thumb{appearance:none;width:24px;height:24px;border-radius:50%;background:var(--sol);border:3px solid #1c0f0d}
input::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--sol);border:3px solid #1c0f0d}
.capas{display:grid;grid-template-columns:repeat(4,auto);gap:4px}
.capas button{min-height:44px;padding:0 6px;border:0;border-radius:4px;background:#fff6ea1f;color:inherit;font-size:15px;font-weight:600;cursor:pointer}
.capas button:hover{background:#fff6ea38}.capas [aria-pressed=true]{background:var(--sol);color:#1c0f0d}
.zoom{position:absolute;right:max(4vw,20px);bottom:28px;display:grid;gap:8px}.zoom button{font-size:22px;background:#1c0f0deb}
@media(max-width:760px){.panel{left:16px;bottom:16px;width:calc(100% - 32px);padding:16px}.zoom{right:16px;bottom:auto;top:76px}}
@media(max-height:520px) and (orientation:landscape){.panel{bottom:12px;padding:14px 16px;width:340px;gap:6px}h2{font-size:22px}.zoom{bottom:12px}}
</style>
