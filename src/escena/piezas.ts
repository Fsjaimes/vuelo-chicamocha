import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Uniformes } from './uniformes'
import { comun } from './glsl'
import { TAU, azar } from './util'

/** Tipo de superficie, por vértice. El shader decide con esto cómo pintarla. */
export const MATE = 0, TEJA = 1, VENTANA = 2, HOJA = 3, FAROL = 4, VIDRIO = 5, ALA = 6, DENTRO = 7

/** Un único material para todo lo que no es terreno: menos programas y luz coherente. */
export function materialPiezas(u: Uniformes) {
  return new T.ShaderMaterial({
    uniforms: u, side: T.DoubleSide,
    vertexShader: comun + /* glsl */ `
    attribute vec3 tono;attribute float tipo;varying vec3 w,n,c,lp;varying float k,az;
    void main(){
      mat4 m=modelMatrix;c=tono;k=tipo;
      #ifdef USE_INSTANCING
      m=m*instanceMatrix;
      #endif
      vec3 o=m[3].xyz;az=h21(o.xz*3.7);
      #ifdef USE_INSTANCING_COLOR
      if(tipo<.5||tipo==3.)c*=instanceColor;
      #endif
      vec3 p=position;lp=position;
      if(tipo==6.)p.y+=abs(p.x)*sin(uT*(7.+az*3.)+az*40.)*.55*smoothstep(-.3,.4,sin(uT*.6+az*30.));
      vec4 q=m*vec4(p,1.);
      if(tipo==3.){float a=length(q.xyz-o);q.xz+=a*.045*vec2(sin(uT*1.4+q.x*2.+q.y*3.),cos(uT*1.1+q.z*2.));}
      q.xyz=mix(o,q.xyz,revelado(o.xz));
      w=q.xyz;n=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: comun + /* glsl */ `
    varying vec3 w,n,c,lp;varying float k,az;
    void main(){
      if(uVista==1.||uVista==2.)discard;
      vec3 N=normalize(n);bool hoja=k>2.5&&k<3.5;if(!gl_FrontFacing&&!hoja)N=-N;
      vec3 col=c;float d=distance(w,cameraPosition);
      if(k>.5&&k<1.5){float t=fract((abs(n.x)>abs(n.z)?w.z:w.x)*17.);col*=mix(.92,.62+.55*sin(t*3.1416),1.-smoothstep(5.,22.,d));col*=.85+.3*ns(w.xz*9.);}
      else if(k<.5)col*=.9+.2*ns(w.xz*5.+w.y*7.);
      if(uVista==3.)col=vec3(.42);
      float s=solTotal(w+N*.03),nl=dot(N,uSol);
      float l=hoja?max(nl*.55+.45,0.)*.8:max(nl,0.);
      float ao=celda(aUv(w.xz),9.);ao=mix(ao*ao,1.,smoothstep(1.,6.,w.y-altura(w.xz)));
      vec3 luz=uSolC*l*s+uAmb*(.55+.45*N.y)*ao+uSolC*vec3(.5,.36,.26)*.1*ao*smoothstep(0.,.3,uSol.y);
      if(k>6.5)luz=uAmb*(.8+.2*N.y)+uSolC*(l*s*.4+.12); // bajo techo: luz pareja
      if(hoja)luz+=uSolC*vec3(.5,.6,.15)*pow(max(dot(normalize(w-cameraPosition),uSol),0.),3.)*.5*s;
      col*=luz;
      if(uVista!=3.){
        if(k>1.5&&k<2.5)col=mix(col,vec3(1.,.52,.17)*2.3,uNoche*step(.28,fract(az*7.+floor(lp.x*9.)*.37+floor(lp.y*9.)*.61)));
        if(k>3.5&&k<4.5)col=mix(col,vec3(1.,.55,.2)*5.,uNoche);
        if(k>4.5&&k<5.5){vec3 r=reflect(normalize(w-cameraPosition),N);col=mix(col,cielo(vec3(r.x,abs(r.y),r.z)),.55);col+=vec3(1.,.6,.25)*uNoche*.8;}
      }
      gl_FragColor=vec4(niebla(col,w),1.);
    }`,
  })
}

const col = new T.Color()
export function pinta(g: T.BufferGeometry, tono: T.ColorRepresentation, tipo = MATE) {
  const o = g.index ? g.toNonIndexed() : g, n = o.attributes.position.count, a = new Float32Array(n * 3), k = new Float32Array(n).fill(tipo)
  col.set(tono); for (let i = 0; i < n; i++) col.toArray(a, i * 3)
  o.setAttribute('tono', new T.BufferAttribute(a, 3)); o.setAttribute('tipo', new T.BufferAttribute(k, 1)); o.deleteAttribute('uv')
  return o
}
export const caja = (x: number, y: number, z: number, w: number, h: number, d: number, tono: T.ColorRepresentation, tipo = MATE) => pinta(new T.BoxGeometry(w, h, d).translate(x, y, z), tono, tipo)
export const une = (l: T.BufferGeometry[]) => mergeGeometries(l, false)!

/** Barra entre dos puntos, para cables, ramas y torres. */
export function barra(a: T.Vector3, b: T.Vector3, r0: number, r1: number, tono: T.ColorRepresentation, lados = 5) {
  const g = new T.CylinderGeometry(r1, r0, a.distanceTo(b), lados, 1, true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()))
  return pinta(g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), tono)
}

/** Follaje: triángulos sueltos con normales de esfera, para que la copa se vea llena. */
export function follaje(semilla: number, n: number, centro: T.Vector3, radio: T.Vector3, tam: number, tonos: string[]) {
  const r = azar(semilla), p: number[] = [], nn: number[] = [], c: number[] = [], a = new T.Vector3(), e = new T.Vector3(), f = new T.Vector3()
  for (let i = 0; i < n; i++) {
    const u = r() * TAU, y = r() * 2 - 1, l = Math.sqrt(1 - y * y), q = Math.pow(r(), 0.35)
    a.set(Math.cos(u) * l * q, y * q, Math.sin(u) * l * q)
    const nv = a.clone().add(new T.Vector3(0, 0.35, 0)).normalize(), b = a.multiply(radio).add(centro).clone()
    e.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); f.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(e).normalize()
    const s = tam * (0.6 + r() * 0.8); col.set(tonos[(r() * tonos.length) | 0]).multiplyScalar(0.65 + 0.45 * q)
    for (const [x, z] of [[-0.8, -0.5], [0.8, -0.5], [0, 0.9]]) { p.push(b.x + (e.x * x + f.x * z) * s, b.y + (e.y * x + f.y * z) * s, b.z + (e.z * x + f.z * z) * s); nn.push(nv.x, nv.y, nv.z); c.push(col.r, col.g, col.b) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('tono', new T.Float32BufferAttribute(c, 3)); g.setAttribute('tipo', new T.Float32BufferAttribute(new Float32Array(p.length / 3).fill(HOJA), 1))
  return g
}

export interface Copia { p: [number, number, number]; s: number | [number, number, number]; r?: number; c?: T.ColorRepresentation }
const O = new T.Object3D()
export function copias(g: T.BufferGeometry, l: Copia[], m: T.Material) {
  const x = new T.InstancedMesh(g, m, l.length)
  l.forEach((o, i) => {
    O.position.set(...o.p); O.rotation.set(0, o.r ?? 0, 0)
    if (typeof o.s === 'number') O.scale.setScalar(o.s); else O.scale.set(...o.s)
    O.updateMatrix(); x.setMatrixAt(i, O.matrix); x.setColorAt(i, col.set(o.c ?? '#fff'))
  })
  x.computeBoundingSphere(); x.layers.enable(1) // capa 1: proyecta sombra
  return x
}
