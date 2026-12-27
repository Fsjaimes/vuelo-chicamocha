/** Funciones que comparten todos los shaders: cielo, niebla, sol y sombras. */
export const comun = /* glsl */ `
uniform sampler2D uAlt,uNor,uLuz,uDet,uHue,uEstr,uSM;
uniform vec2 uDim,uRevC; uniform mat4 uSMm;
uniform vec3 uSol,uSolReal,uSolC,uCenit,uHor,uAmb,uBrillo;
uniform float uNiebla,uBruma,uNoche,uT,uVista,uRev,uAmanece,uSMon;

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}

vec2 aUv(vec2 p){return p/uDim+.5;}
float altura(vec2 p){return texture2D(uAlt,aUv(p)).r;}

vec3 cielo(vec3 d){
  float y=max(d.y,0.);
  vec3 c=mix(uHor,uCenit,1.-exp(-y*3.6));
  float s=max(dot(d,uSolReal),0.);
  return c+uBrillo*(pow(s,6.)*.16+pow(s,30.)*.32+pow(s,220.)*.7);
}

// Horizontes precalculados: la sombra del relieve sale de comparar ángulos
float celda(vec2 uv,float k){return texture2D(uLuz,(vec2(mod(k,3.),floor(k/3.+.01))+clamp(uv,.002,.998))/vec2(3.,4.)).r;}
float solRelieve(vec3 w){
  vec2 uv=aUv(w.xz);
  float a=clamp(atan(uSol.z,uSol.x)/3.14159265*8.,0.,7.999),k=floor(a);
  float hz=mix(celda(uv,k),celda(uv,k+1.),a-k)/1.25*1.5707963;
  float s=smoothstep(hz-.03,hz+.05,asin(clamp(uSol.y,-1.,1.)));
  return mix(s,1.,smoothstep(1.,6.,w.y-altura(w.xz)));
}
float sombraCerca(vec3 w){
  if(uSMon<.5)return 1.;
  vec4 q=uSMm*vec4(w,1.);vec3 p=q.xyz*.5+.5;
  vec2 b=abs(q.xy);float f=smoothstep(.8,.98,max(b.x,b.y));if(f>=1.||p.z>1.)return 1.;
  // disco de 16 muestras girado al azar: borde suave y sin dientes
  float s=0.,g=h21(w.xz*41.+w.y*17.)*6.2831853;const float e=1./2048.;
  for(int i=0;i<16;i++){float k=float(i),a=k*2.3999632+g;s+=step(p.z-.0014,texture2D(uSM,p.xy+vec2(cos(a),sin(a))*sqrt((k+.5)/16.)*e*3.6).r);}
  return mix(s/16.,1.,f);
}
float nubes(vec2 p){return smoothstep(.5,.78,fb(p*.021+uT*vec2(.0045,.002)));}
float solTotal(vec3 w){return solRelieve(w)*sombraCerca(w)*(1.-.5*nubes(w.xz+uSol.xz/max(uSol.y,.25)*14.)*smoothstep(.12,.4,uSol.y));}

vec3 niebla(vec3 c,vec3 w){
  vec3 v=w-cameraPosition;float d=length(v);v/=d;
  float bajo=exp(-max(w.y,0.)*.07);
  float f=1.-exp(-pow(d*uNiebla*(.7+.6*bajo),1.45));
  // bruma que se queda en el fondo del cañón al amanecer
  float m=0.;
  if(uBruma>.01){
    float n=fb(w.xz*.085+uT*vec2(.018,.006));
    float techo=2.6+n*4.2;
    m=uBruma*smoothstep(techo,techo-3.2,w.y)*smoothstep(.28,.72,n+.12)*(1.-exp(-max(d-4.,0.)*.05));
  }
  vec3 aire=cielo(normalize(vec3(v.x,max(v.y,0.)*.3+.03,v.z)));
  c=mix(c,aire,f);
  return mix(c,aire*.75+uAmb*.35,clamp(m,0.,.92));
}
float revelado(vec2 p){return 1.-smoothstep(uRev-5.,uRev,distance(p,uRevC));}
`

export const tinta = /* glsl */ `
const vec3 OSCURO=vec3(.0135,.006,.0055);
vec3 curvas(vec3 w){
  float d=distance(w,cameraPosition),e=w.y/.55,fw=max(fwidth(e),1e-4);
  float l=1.-smoothstep(.3,1.3,abs(fract(e-.5)-.5)/fw),M=1.-step(.5,abs(mod(floor(e+.5),5.)));
  float fade=exp(-d*.0125)*(1.-smoothstep(.35,.9,fw));
  vec3 c=mix(vec3(.55,.2,.1),vec3(1.,.72,.42),smoothstep(0.,18.,w.y));
  return OSCURO+c*l*(.5+1.1*M)*fade;
}
`
