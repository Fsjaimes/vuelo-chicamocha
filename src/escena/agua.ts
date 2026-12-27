import * as T from 'three'
import type { Relieve } from './relieve'
import type { Uniformes } from './uniformes'
import { comun, tinta } from './glsl'

export function creaAgua(u: Uniformes, r: Relieve) {
  const n = r.rio.length, p: number[] = [], uv: number[] = [], ix: number[] = []
  let s = 0
  for (let i = 0; i < n; i++) {
    const [x, z] = r.rio[i], a = r.rio[Math.max(0, i - 1)], b = r.rio[Math.min(n - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz)
    if (i) s += Math.hypot(x - a[0], z - a[1])
    for (const k of [-1, 1]) { p.push(x - tz / l * k * 1.35, 0.07, z + tx / l * k * 1.35); uv.push(s, k * 1.35) }
    if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a, a - 1, a + 1) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix)
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: u, side: T.DoubleSide, transparent: true,
    vertexShader: `varying vec3 w;varying vec2 q;void main(){w=position;q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: comun + tinta + /* glsl */ `varying vec3 w;varying vec2 q;
    float ola(vec2 p){return ns(p*vec2(1.1,2.3)-vec2(uT*1.3,0.))*.5+ns(p*vec2(2.7,4.4)-vec2(uT*2.1,uT*.2))*.32+ns(p*vec2(6.5,9.)-vec2(uT*3.2,0.))*.18;}
    void main(){
      float rev=revelado(w.xz);if(uVista==1.||uVista==2.||rev<.01){gl_FragColor=vec4(OSCURO*2.2,1.);return;}
      float hondo=w.y-altura(w.xz);vec3 v=normalize(w-cameraPosition);float d=distance(w,cameraPosition);
      vec2 k=q+vec2(0.,.35*sin(q.x*.4));float o=ola(k),e=.07,am=.62/(1.+d*.035);
      vec3 N=normalize(vec3((o-ola(k+vec2(e,0.)))*am/e*.28,1.,(o-ola(k+vec2(0.,e)))*am/e*.28));
      vec3 r=reflect(v,N);r.y=abs(r.y)+.02;r=normalize(r);
      // el reflejo camina sobre el mapa de alturas hasta chocar con una pared
      vec3 ref=cielo(r);float t=.6;
      for(int i=0;i<14;i++){vec3 a=w+r*t;float h=altura(a.xz);
        if(a.y<h){vec3 rc=texture2D(uEstr,vec2(a.y/24.,.5)).rgb;ref=rc*(uAmb*.6+uSolC*.42*solRelieve(vec3(a.x,h,a.z)));break;}t=t*1.33+.25;}
      float s=solTotal(w),fr=.04+.96*pow(1.-max(dot(-v,N),0.),4.);
      vec3 fondo=mix(vec3(.30,.225,.13),vec3(.115,.115,.062),smoothstep(.03,.42,hondo));
      vec3 col=fondo*(uAmb*.85+uSolC*.55*s*max(uSol.y,0.));
      col=mix(col,ref,fr*.9);
      col+=uSolC*s*pow(max(dot(r,uSol),0.),260.)*2.5;
      float rap=smoothstep(.52,.8,ns(vec2(q.x*.11,3.)))*.6;
      float esp=smoothstep(.6,.8,o+.12*ns(k*9.-vec2(uT*4.,0.)))*(rap*.55+smoothstep(.13,.02,hondo)*.45)*(1.-smoothstep(9.,34.,d)*.8);
      col=mix(col,vec3(.72,.68,.6)*(uAmb+uSolC*.6*s),clamp(esp,0.,.85));
      gl_FragColor=vec4(niebla(col,w),smoothstep(-.005,.07,hondo)*rev);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = 2
  return m
}
