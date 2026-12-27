/** Viento y río hechos con ruido filtrado: no hay archivos de audio que descargar. */
export function creaSonido() {
  const c = new AudioContext(), n = c.sampleRate * 6, b = c.createBuffer(2, n, c.sampleRate)
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.2 } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[n - 4000 + i] * (1 - i / 4000) }
  const total = c.createGain(); total.gain.value = 0; total.connect(c.destination)
  const capa = (tipo: BiquadFilterType, f: number, q: number, vel: number) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 6 - 4000 / c.sampleRate; s.playbackRate.value = vel; const x = c.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(x).connect(g).connect(total); s.start(); return { x, g } }
  const viento = capa('bandpass', 380, 0.7, 0.8), rio = capa('highpass', 900, 0.3, 1.6)
  return {
    activa(si: boolean) { void c.resume(); total.gain.setTargetAtTime(si ? 0.75 : 0, c.currentTime, 0.4) },
    mueve(altitud: number, t: number, velocidad: number) {
      const h = Math.min(1, Math.max(0, (altitud - 640) / 1200))
      viento.g.gain.setTargetAtTime(0.25 + 0.6 * h + Math.min(0.5, velocidad), c.currentTime, 0.5); viento.x.frequency.setTargetAtTime(300 + 180 * Math.sin(t * 0.23) + 300 * h, c.currentTime, 0.6)
      rio.g.gain.setTargetAtTime(1.6 * (1 - h) ** 3, c.currentTime, 0.5)
    },
  }
}
