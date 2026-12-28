<script setup lang="ts">
import { computed, ref } from 'vue'
import { TRAMOS, useVuelo } from './useVuelo'
import { EXPLORAR, GIRO, MIRADORES, PARADAS } from './contenido'
import Cargador from './componentes/Cargador.vue'
import Perfil from './componentes/Perfil.vue'
import Explorar from './componentes/Explorar.vue'
import Santander from './componentes/Santander.vue'

const lienzo = ref<HTMLCanvasElement | null>(null), pista = ref<HTMLElement | null>(null)
const v = useVuelo(lienzo, pista), { ui, nodo, perfil } = v
const activa = (i: number) => ui.abierto && !ui.desde && Math.abs(ui.p - i) < 0.2
const velo = computed(() => ui.desde ? 0 : Math.max(0, Math.min(1, (ui.p - 0.55) / 0.35)) * (1 - Math.max(0, Math.min(1, (ui.p - EXPLORAR + 0.7) / 0.4))) * (Math.abs(ui.p - nodo.value) < 0.3 ? 1 : 0.4))
</script>

<template>
  <canvas ref="lienzo" class="escena" aria-hidden="true" />
  <div class="velo" :style="{ opacity: velo }" />
  <Cargador v-if="!ui.abierto" :avance="ui.carga" />

  <header :class="{ ver: ui.abierto, fuera: ui.fuera }">
    <button type="button" class="marca" @click="v.irA(0)">Cañón del Chicamocha</button>
    <div>
      <span class="reloj">{{ ui.reloj }}<i v-if="ui.altitud"> · {{ ui.altitud }}</i></span>
      <button id="sonido" type="button" class="redondo" :aria-pressed="ui.sonido" :aria-label="ui.sonido ? 'Silenciar' : 'Activar sonido'" @click="v.alternaSonido">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path v-if="ui.sonido" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /><path v-else d="m16 9.5 5 5m0-5-5 5" /></svg>
      </button>
    </div>
  </header>

  <main>
    <div ref="pista" class="pista" :style="{ height: `${TRAMOS * 170 + 100}vh` }">
      <div class="cuadro">
        <Perfil v-if="perfil.length" :class="{ ver: ui.abierto && !ui.desde && ui.p < EXPLORAR - 0.4 }" :datos="perfil" :p="ui.p" :nodo="nodo" @ir="v.irA" />
        <section class="inicio" :class="{ activa: activa(0) }">
          <h1 :class="{ oculto: ui.palabra }">Chicamocha</h1>
          <p class="sube">{{ ui.error || 'Un día entero volando sobre el gran cañón de Santander, del borde de la Mesa hasta el río.' }}</p>
          <p class="sube acciones"><button id="empezar" type="button" class="boton" @click="v.irA(1)">Empezar el vuelo</button><button id="saltar" type="button" class="enlace" @click="v.irA(EXPLORAR)">Explorar por mi cuenta</button></p>
        </section>

        <section v-for="(s, i) in PARADAS" :key="s.id" class="parada" :class="{ activa: activa(i + 1) }">
          <h2 :aria-label="s.nombre"><span v-for="(w, k) in s.nombre.split(' ')" :key="k" aria-hidden="true"><i :style="{ '--k': k }">{{ w }}</i> </span></h2>
          <p class="sube">{{ s.texto }}</p>
          <p class="sube dato"><b>{{ s.dato }}</b><span>{{ s.pie }}</span></p>
          <p v-if="!ui.error" class="sube"><button :id="s.mirador" type="button" class="boton" @click="v.subeA(s.mirador)">{{ MIRADORES[s.mirador].entra }}</button></p>
        </section>

        <Explorar v-if="!ui.error" :activa="activa(EXPLORAR)" :vista="ui.vista" :hora="ui.hora" :reloj="ui.reloj" :arrastre="v.arrastre" @vista="v.ponVista" @hora="v.ponHora" @acerca="v.acerca" />
      </div>
    </div>
    <Santander @ir="v.irA" />
  </main>

  <div v-if="ui.desde" class="mirada" v-on="v.mirada" />
  <div v-if="ui.desde" class="viaje"><p>{{ MIRADORES[ui.desde].pista ?? 'Arrastra para mirar alrededor' }}</p><div><button v-if="GIRO[ui.desde][0] === Infinity" id="atras" type="button" class="boton oscuro" @click="v.daVuelta">{{ ui.atras ? 'Mirar al frente' : 'Mirar atrás' }}</button><button id="salir" type="button" class="boton" @click="v.cierraCabina">{{ MIRADORES[ui.desde].sale }}</button></div></div>
</template>
