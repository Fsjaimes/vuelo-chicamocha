<script setup lang="ts">
defineProps<{ avance: number }>()
</script>
<template>
  <div class="cargador" role="status">
    <p>{{ avance < 1 ? 'Trazando el cañón' : 'Sembrando el monte' }}</p>
    <div><i :style="{ transform: `scaleX(${avance})` }" /></div>
    <span>{{ Math.round(avance * 100) }} %</span>
  </div>
</template>
<style scoped>
.cargador{position:fixed;inset:0;z-index:20;display:grid;align-content:center;justify-items:center;gap:14px;background:#1c0f0d}
p{font:400 clamp(24px,4vw,34px)/1.1 var(--titulo)}
div div{width:min(260px,60vw);height:3px;background:#fff6ea2e}
i{display:block;height:100%;background:var(--sol);transform-origin:0 0;transition:transform .25s}
span{font-variant-numeric:tabular-nums}
</style>
