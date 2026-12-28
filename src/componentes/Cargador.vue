<script setup lang="ts">
defineProps<{ avance: number }>()
</script>
<template>
  <div class="cargador">
    <p class="titulo" role="status">Cargando el cañón…</p>
    <div class="barra" role="progressbar" aria-label="Carga de la página" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="Math.round(avance * 100)"><i :style="{ transform: `scaleX(${avance})` }" /></div>
    <p class="paso"><span>{{ avance < 1 ? 'Trayendo el relieve' : 'Sembrando el monte' }}</span><b>{{ Math.round(avance * 100) }} %</b></p>
  </div>
</template>
<style scoped>
.cargador{position:fixed;inset:0;z-index:20;display:grid;align-content:center;justify-items:center;gap:20px;padding:24px;background:var(--hondo)}
.titulo{font:400 clamp(26px,4vw,44px)/1.1 var(--titulo);text-align:center}
.barra{width:min(360px,100%);height:6px;border-radius:99px;overflow:hidden;background:#fff6ea2e}
.barra i{display:block;height:100%;border-radius:99px;background:var(--sol);transform-origin:0 0;transition:transform .25s}
.paso{width:min(360px,100%);display:flex;justify-content:space-between;gap:16px}
.paso b{font-variant-numeric:tabular-nums}
</style>
