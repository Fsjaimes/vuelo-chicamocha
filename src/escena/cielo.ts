import * as T from 'three'
import type { Uniformes } from './uniformes'
import { comun } from './glsl'

export function creaCielo(u: Uniformes) {
  const m = new T.Mesh(new T.SphereGeometry(320, 48, 24), new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, depthWrite: false,
    vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: comun + /* glsl */ `varying vec3 d;
    void main(){
      vec3 n=normalize(d),osc=vec3(.0135,.006,.0055);
      if(uVista==1.||uVista==2.||uAmanece<.002){gl_FragColor=vec4(osc,1.);return;}
      vec3 c=cielo(n);float s=dot(n,uSolReal);
      // estrellas
      if(uNoche>.02&&n.y>0.){vec2 p=n.xz/(n.y+.35)*95.,i=floor(p);float k=h21(i);vec2 o=fract(p)-.5-.6*(vec2(h21(i+3.),h21(i+9.))-.5);
        c+=vec3(.85,.9,1.)*step(.972,k)*smoothstep(.13,.0,length(o))*(.5+.5*sin(uT*2.+k*400.))*uNoche*smoothstep(.02,.3,n.y)*1.1;
        float l=dot(n,normalize(vec3(-.45,.62,.6)));c+=vec3(.9,.95,1.)*(smoothstep(.99955,.9997,l)*2.4+pow(max(l,0.),900.)*.35)*uNoche;}
      // dos capas de nubes en un techo plano
      if(n.y>.015){
        vec2 p=n.xz/(n.y+.09);
        float a=fb(p*.85+uT*vec2(.006,.002)),b=fb(p*vec2(.35,1.7)+11.+uT*.003);
        float den=smoothstep(.5,.86,a)*.85,vel=smoothstep(.46,.85,b)*.4;
        float gr=fb(p*.85+uT*vec2(.006,.002)+uSolReal.xz*.14);
        vec3 luz=uSolC*.24*clamp(1.15-(gr-.35)*1.6,.12,1.2)+uAmb*.62+uBrillo*pow(max(s,0.),8.)*.9;
        float f=smoothstep(.015,.2,n.y);
        c=mix(c,luz,(den+vel*(1.-den))*f*.9);}
      c+=uSolC*4.*smoothstep(.99935,.99965,s)*step(0.,n.y+.02);
      gl_FragColor=vec4(mix(osc,c,uAmanece),1.);
    }`,
  }))
  m.frustumCulled = false; m.renderOrder = -1
  return m
}
