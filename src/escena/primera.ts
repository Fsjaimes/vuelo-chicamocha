import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Uniformes } from './uniformes'
import { comun } from './glsl'
import { DENTRO, MATE, barra, caja, pinta, une } from './piezas'
import { V, limita } from './util'

/** Vidrio que deja ver al otro lado: solo aporta el reflejo del cielo y, en el piso, los puntos antideslizantes. */
function materialVidrio(u: Uniformes) {
  return new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `varying vec3 w,n,lp;void main(){lp=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: comun + /* glsl */ `
    varying vec3 w,n,lp;
    void main(){
      vec3 v=normalize(w-cameraPosition),N=normalize(n),r=reflect(v,N);
      float f=pow(1.-abs(dot(v,N)),4.),a=.035+.4*f;vec3 col=cielo(vec3(r.x,abs(r.y),r.z));
      if(lp.y<.02){vec2 g=fract(lp.xz/.022)-.5;float p=1.-smoothstep(.09,.15,length(g));col=mix(col,uAmb+uSolC*.25,p);a=mix(a+.03,.34,p);}
      gl_FragColor=vec4(col,a);
    }`,
  })
}

/** Medidas de tu cabina: mitad del ancho, mitad del largo y alto. El ojo va un poco atrás para ver el piso. */
const W = 0.19, L = 0.28, H = 0.37, OJO = V(0, 0.215, -0.1)

export function creaCabina(u: Uniformes, m: T.Material) {
  const rojo = '#c8321f', blanco = '#c3c9ca', crema = '#f1e8d8', acero = '#b9bdc0', madera = '#b9824e', l: T.BufferGeometry[] = []
  const c = (x: number, y: number, z: number, w: number, h: number, d: number, t: string) => l.push(caja(x, y, z, w, h, d, t, DENTRO))
  const tubo = (a: T.Vector3, b: T.Vector3, r: number, t: string, tipo = DENTRO) => { const g = barra(a, b, r, r, t, 10); (g.attributes.tipo.array as Float32Array).fill(tipo); l.push(g) }
  // marco del piso con dos travesaños, y viga y techo arriba
  for (const s of [-1, 1]) { c(s * (W - 0.008), 0, 0, 0.022, 0.022, L * 2, acero); c(0, 0, s * (L - 0.008), W * 2, 0.022, 0.022, acero); c(0, 0.001, s * 0.095, W * 2, 0.012, 0.009, acero) }
  for (const s of [-1, 1]) { c(s * (W - 0.005), H - 0.025, 0, 0.024, 0.05, L * 2, blanco); c(0, H - 0.008, s * (L - 0.005), W * 2, 0.018, 0.02, blanco) }
  // techo macizo solo al centro, donde cuelga el brazo; adelante y atrás son claraboyas para ver el cable y las estaciones
  c(0, H + 0.004, -0.05, W * 2, 0.014, 0.22, crema); for (const z of [-0.16, 0.06]) c(0, H - 0.004, z, W * 2 - 0.03, 0.014, 0.012, blanco)
  // esquinas, parales de los costados y zócalo
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) c(a * (W - 0.006), H / 2, b * (L - 0.006), 0.022, H, 0.022, blanco)
    for (const z of [-0.095, 0.095]) c(a * (W - 0.002), H / 2, z, 0.01, H, 0.012, blanco)
    c(a * (W - 0.002), 0.05, 0, 0.01, 0.085, L * 2, rojo)
    // banca de listones, sin tapa por debajo para no tapar el piso
    for (let i = 0; i < 3; i++) c(a * (W - 0.024 - i * 0.021), 0.098, 0, 0.017, 0.007, L * 2 - 0.09, madera)
    for (const z of [-0.2, 0, 0.2]) c(a * (W - 0.045), 0.09, z, 0.07, 0.009, 0.009, acero)
    tubo(V(a * (W - 0.02), 0.185, -L + 0.02), V(a * (W - 0.02), 0.185, L - 0.02), 0.0035, acero)
    tubo(V(-W + 0.02, 0.15, a * (L - 0.022)), V(W - 0.02, 0.15, a * (L - 0.022)), 0.0045, acero)
    // agarraderas que cuelgan del techo
    tubo(V(a * 0.085, H - 0.022, -L + 0.03), V(a * 0.085, H - 0.022, L - 0.03), 0.0035, acero)
    for (const z of [0.03, 0.19, -0.2]) { c(a * 0.085, H - 0.043, z, 0.004, 0.04, 0.01, '#3a3230'); l.push(pinta(new T.TorusGeometry(0.013, 0.0026, 8, 20).rotateY(Math.PI / 2).translate(a * 0.085, H - 0.075, z), '#3a3230', DENTRO)) }
  }
  // brazo que sube hasta el cable
  tubo(V(0, H, 0), V(0, 0.45, 0), 0.012, '#2a2220', MATE)
  const v = [caja(0, 0, 0, W * 2 - 0.02, 0.006, L * 2 - 0.02, '#fff'), caja(0, H, 0.17, W * 2 - 0.02, 0.003, 0.21, '#fff'), caja(0, H, -0.22, W * 2 - 0.02, 0.003, 0.11, '#fff')]
  for (const s of [-1, 1]) v.push(caja(s * W, 0.205, 0, 0.003, 0.235, L * 2 - 0.02, '#fff'), caja(0, 0.17, s * L, W * 2 - 0.02, 0.32, 0.003, '#fff'))
  const grupo = new T.Group(), caja3 = new T.Mesh(une(l), m), vidrio = new T.Mesh(une(v), materialVidrio(u)), p = V()
  caja3.frustumCulled = vidrio.frustumCulled = false; vidrio.renderOrder = 4; grupo.add(caja3, vidrio); grupo.visible = false
  /** Pone la cabina alrededor del ojo; se mece apenas, como colgada. */
  function pon(ojo: T.Vector3, rumbo: number, s: number) {
    grupo.rotation.set(Math.sin(s * 0.6) * 0.006, rumbo, Math.sin(s * 0.83) * 0.009, 'YXZ'); grupo.position.copy(ojo).sub(p.copy(OJO).applyEuler(grupo.rotation))
  }
  return { grupo, pon }
}

/** Brazos del piloto con los mandos del freno, en el espacio de la vela. El origen de cada brazo es el codo. */
export function creaBrazos(m: T.Material) {
  const grupo = new T.Group(), piel = '#b9764f', guante = '#2b3238', manga = '#1f7f7a', ribete = '#f0b23c'
  const hueso = (l: T.BufferGeometry[], pts: T.Vector3[], r: number[], t: string) => pts.forEach((p, i) => { l.push(pinta(new T.SphereGeometry(r[i] * 1.01, 24, 16).translate(p.x, p.y, p.z), t)); if (i) l.push(barra(pts[i - 1], p, r[i - 1], r[i], t, 24)) })
  const HOMBRO = V(0.2, -1.36, -0.02), CODO = V(0.235, -1.33, 0.19), MANO = V(0.15, -1.15, 0.36)
  const lados = [-1, 1].map(s => {
    const l: T.BufferGeometry[] = [], muneca = MANO.clone().sub(CODO).multiply(V(s, 1, 1)), q = (x: number, y: number, z: number) => muneca.clone().add(V(x * s, y, z))
    const antes = muneca.clone().multiplyScalar(0.9)
    hueso(l, [HOMBRO.clone().sub(CODO).multiply(V(s, 1, 1)), V(), antes], [0.045, 0.036, 0.027], manga)
    l.push(barra(muneca.clone().multiplyScalar(0.83), antes, 0.0315, 0.0305, ribete, 24)); hueso(l, [antes, q(0, 0.012, 0.004)], [0.0235, 0.024], guante)
    // dorso de la mano hacia ti; los dedos se cierran hacia delante sobre el mando
    l.push(pinta(new RoundedBoxGeometry(0.076, 0.074, 0.032, 5, 0.014).translate(0, 0, 0).applyMatrix4(new T.Matrix4().makeTranslation(muneca.x, muneca.y + 0.045, muneca.z + 0.004)), guante))
    for (let i = 0; i < 4; i++) {
      const x = -0.0285 + i * 0.019, a = [0.004, 0.008, 0.006, 0][i] // el dedo del medio es el más largo
      // guante sin dedos: cubre hasta el nudillo y desde ahí se ve la piel
      hueso(l, [q(x, 0.066, 0), q(x, 0.079, 0.003)], [0.0122, 0.0118], guante)
      hueso(l, [q(x, 0.078, 0.003), q(x, 0.104 + a, 0.016), q(x, 0.096 + a, 0.043), q(x, 0.066, 0.05), q(x, 0.052, 0.034)], [0.0105, 0.0103, 0.0098, 0.0092, 0.0085], piel)
    }
    hueso(l, [q(-0.034, 0.03, 0.006), q(-0.05, 0.05, 0.022), q(-0.04, 0.066, 0.046)], [0.0135, 0.0125, 0.0105], piel)
    // mando: barra forrada y cinta en triángulo
    l.push(barra(q(-0.055, 0.074, 0.03), q(0.055, 0.074, 0.03), 0.008, 0.008, '#c8321f', 12))
    for (const k of [-1, 1]) l.push(barra(q(k * 0.053, 0.074, 0.03), q(0, 0.15, 0.03), 0.0042, 0.0042, '#c8321f', 8))
    const brazo = new T.Mesh(une(l), m), hilo = new T.Mesh(barra(V(0, 0, 0), V(0, 1, 0), 0.0022, 0.0022, '#332a28', 5), m)
    brazo.position.copy(CODO).multiply(V(s, 1, 1)); brazo.frustumCulled = hilo.frustumCulled = false; grupo.add(brazo, hilo)
    return { s, brazo, hilo, tope: q(0, 0.15, 0.03), alto: V(s * 0.62, -0.13, 0.84), baja: 0 }
  })
  const a = V(), d = V(), Y = V(0, 1, 0)
  /** Para virar se hala el mando de ese lado; siempre hay un vaivén pequeño. */
  function mueve(ladeo: number, s: number, angosto: boolean) {
    for (const b of lados) {
      const meta = limita(ladeo * b.s * 1.5, -0.08, 0.34) + Math.sin(s * 0.9 + b.s) * 0.018; b.baja += (meta - b.baja) * 0.08
      b.brazo.position.x = b.s * (CODO.x - (angosto ? 0.055 : 0)) // en pantallas verticales las manos se juntan para caber
      b.brazo.rotation.x = b.baja; b.brazo.updateMatrix()
      a.copy(b.tope).applyMatrix4(b.brazo.matrix); d.copy(b.alto).sub(a); b.hilo.position.copy(a); b.hilo.scale.set(1, d.length(), 1); b.hilo.quaternion.setFromUnitVectors(Y, d.normalize())
    }
  }
  return { grupo, mueve }
}
