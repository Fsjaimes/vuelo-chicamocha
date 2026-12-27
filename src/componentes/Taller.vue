<script setup lang="ts">
defineProps<{ triangulos: number }>()
defineEmits<{ volver: [] }>()
const pasos = [
  ['El cañón es el de verdad', 'La forma sale de mediciones de satélite, con un punto de altura cada 30 metros. Un programa en C le agrega las grietas que el satélite no alcanza a ver, soltando 420 mil gotas de agua que tallan la roca.'],
  ['La luz se calcula antes', 'Cada punto guarda qué tan alto está su horizonte en nueve direcciones. Con eso la sombra de las montañas cambia a cualquier hora casi sin costo.'],
  ['El monte se siembra solo', 'Cactus, matorrales y ceibas barrigonas crecen según la altura, la pendiente y la distancia al río. Todo se modela con código, sin archivos 3D externos.'],
  ['El río refleja las paredes', 'El agua recorre el mapa de alturas para saber qué roca refleja, y la profundidad decide dónde aparece la espuma.'],
]
</script>
<template>
  <section class="taller">
    <div class="alto"><h2>Cómo está hecho</h2><p>Todo lo que viste se dibuja en vivo en tu navegador: <b>{{ triangulos ? (triangulos / 1e6).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' millones de triángulos' : 'terreno, río, plantas y pueblo' }}</b> en unos 3 MB de descarga para el terreno.</p></div>
    <ol><li v-for="[t, d] in pasos" :key="t"><h3>{{ t }}</h3><p>{{ d }}</p></li></ol>
    <p class="nota">El relieve, el río, las vías, el teleférico y los lugares están donde quedan en la realidad. La altura está exagerada 1,2 veces; el detalle menor de 30 metros, los colores, las plantas, las estaciones y las casas son una interpretación, y varias cosas se ven más grandes de lo que son.</p>
    <p class="nota">Relieve: <span lang="en">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</span> Las organizaciones a cargo del programa Copernicus, por ley o por delegación, no asumen ninguna responsabilidad por el uso de Copernicus WorldDEM-30. Río, vías y lugares: © colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, con licencia ODbL.</p>
    <footer><p>Diseño y desarrollo: <b>Frank Jaimes</b><br>Vue, TypeScript, Three.js, GLSL y GSAP</p><p><a href="https://github.com/Fsjaimes">github.com/Fsjaimes</a></p><button type="button" class="boton" @click="$emit('volver')">Volver a volar</button></footer>
  </section>
</template>
<style scoped>
.taller{position:relative;z-index:6;background:#a63f22;padding:clamp(56px,8vw,110px) max(4vw,20px) 32px}
.taller>*{max-width:1240px;margin-inline:auto}
.alto{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px 48px;align-items:end}
.alto h2{font-size:clamp(36px,5vw,60px)}.alto p{font-size:20px;line-height:1.45}
ol{list-style:none;padding:0;margin-block:clamp(36px,5vw,64px);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 48px}
li{border-top:2px solid #fff6ea;padding-top:16px}h3{margin:0 0 8px;font:400 22px/1.2 var(--titulo)}li p{max-width:56ch}
.nota{font-size:15px;max-width:1240px}
footer{margin-top:40px;padding-top:24px;display:flex;flex-wrap:wrap;gap:20px 40px;align-items:center;justify-content:space-between}
@media(max-width:760px){.alto,ol{grid-template-columns:minmax(0,1fr)}}
</style>
