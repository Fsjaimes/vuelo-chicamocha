import * as T from 'three'
import type { Relieve } from './relieve'
import type { Uniformes } from './uniformes'
import { comun, tinta } from './glsl'
import { azar, limita } from './util'

/** Columna de estratos: base metamórfica gris y ocre, areniscas rojas y corona clara. */
function estratos() {
  const r = azar(41), N = 512, d = new Uint8Array(N * 4), c = new T.Color(), o = new T.Color()
  const bajo = ['#8a7a66', '#9a8264', '#77695b', '#a88c68', '#857058'], rojo = ['#9c5a40', '#b06a48', '#87503c', '#c08058', '#a4644a', '#74463a'], alto = ['#d0b088', '#c49a70', '#dcc4a0', '#b88860']
  let i = 0
  while (i < N) {
    const y = i / N * 24, g = y < 4.5 ? bajo : y < 11.5 ? (r() < 0.82 ? rojo : bajo) : (r() < 0.7 ? alto : rojo)
    c.set(g[(r() * g.length) | 0]).multiplyScalar(0.85 + r() * 0.3)
    const w = 3 + r() * r() * 26
    for (let k = 0; k < w && i < N; k++, i++) { o.copy(c).multiplyScalar(k < 1.5 ? 0.72 : 1); d.set([o.r * 255, o.g * 255, o.b * 255, 255].map(v => limita(v, 0, 255)), i * 4) }
  }
  const t = new T.DataTexture(d, N, 1); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true
  return t
}

export function creaTerreno(r: Relieve, u: Uniformes, cerca: T.Vector3[], cable: T.Vector3[], fino: boolean) {
  u.uEstr.value = estratos()
  // baldosas con más o menos detalle según lo cerca que les pase la cámara; una falda tapa las uniones
  const CX = 24, CZ = 18, N = 64, lx = r.ancho / CX, lz = r.fondo / CZ, piezas: T.BufferGeometry[] = []
  const paso = (x: number, z: number) => {
    const lejos = (p: T.Vector3[]) => { let d = 1e9; for (const q of p) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(q.x - x) - lx / 2), Math.max(0, Math.abs(q.z - z) - lz / 2))); return d }
    if (lejos(cable) < 3.5) return fino ? 0.5 : 1
    const d = lejos(cerca); return (d < 4 ? 1 : d < 15 ? 2 : d < 45 ? 4 : 8) * (fino ? 1 : 2)
  }
  for (let cz = 0; cz < CZ; cz++) for (let cx = 0; cx < CX; cx++) {
    const x0 = (cx / CX - 0.5) * r.ancho, z0 = (cz / CZ - 0.5) * r.fondo, k = paso(x0 + lx / 2, z0 + lz / 2), n = N / k, h = k < 1 ? r.alturaSuave : r.altura, w = n + 3
    const pos = new Float32Array(w * w * 3), idx: number[] = []
    for (let b = 0, i = 0; b < w; b++) for (let a = 0; a < w; a++, i++) {
      const p = limita(a - 1, 0, n), q = limita(b - 1, 0, n), x = x0 + p / n * lx, z = z0 + q / n * lz, falda = a !== p + 1 || b !== q + 1
      pos[i * 3] = x; pos[i * 3 + 1] = h(x, z) - (falda ? 0.12 + k * 0.14 : 0); pos[i * 3 + 2] = z
      if (a < w - 1 && b < w - 1) idx.push(i, i + w, i + 1, i + 1, i + w, i + w + 1)
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(new Uint32Array(idx), 1)); g.computeBoundingSphere(); piezas.push(g)
  }

  const m = new T.ShaderMaterial({
    uniforms: u, defines: fino ? { FINO: 1 } : {},
    vertexShader: `varying vec3 w;varying vec2 q;void main(){w=position;q=position.xz*2.9;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: comun + tinta + /* glsl */ `
    varying vec3 w;varying vec2 q;
    void main(){
      float d=distance(w,cameraPosition),rev=revelado(w.xz);
      if(rev<.001||uVista==1.){gl_FragColor=vec4(curvas(w),1.);return;}
      if(uVista==2.){
        vec2 g=q/${fino ? 4 : 2}.,f=fwidth(g);vec2 l=1.-smoothstep(vec2(.2),vec2(1.2),abs(fract(g-.5)-.5)/f);
        float a=max(l.x,l.y)*(1.-smoothstep(.3,.8,max(f.x,f.y)))*exp(-d*.012);
        gl_FragColor=vec4(OSCURO+mix(vec3(.9,.3,.14),vec3(1.,.75,.45),smoothstep(0.,18.,w.y))*a*.8,1.);return;}
      vec2 uv=aUv(w.xz);
      vec3 t=texture2D(uNor,uv).xyz;vec3 N0=normalize(vec3(t.x*2.-1.,max(t.z,.05),t.y*2.-1.)),N=N0;
      float ao=celda(uv,9.),flujo=celda(uv,10.);
      vec3 hue=texture2D(uHue,uv).rgb;
      float cerca=1.-smoothstep(10.,55.,d);
      // grano de la roca proyectado de lado y desde arriba
      float lado=smoothstep(.25,.75,abs(N0.x)/(abs(N0.x)+abs(N0.z)+1e-4));
      vec2 pa=vec2(w.x,w.y*1.15)*.33,pb=vec2(w.z,w.y*1.15)*.33,pc=w.xz*.42;
      float ra=mix(texture2D(uDet,pa).r,texture2D(uDet,pb).r,lado);
      float rg=mix(texture2D(uDet,pa*.19).r,texture2D(uDet,pb*.19).r,lado);
      vec3 ta=texture2D(uDet,pc).rgb,tg=texture2D(uDet,w.xz*.061).rgb;
      float ra0=ra,tg0=ta.g;
      // a pocos metros entra una segunda capa de grano, más menuda
      float encima=1.-smoothstep(2.5,11.,d);
      vec2 qc=mat2(.8,.6,-.6,.8)*w.xz*2.6,qa=pa*5.3,qb=pb*5.3;vec3 tf=vec3(.5);float rf=.5;
      if(encima>.01){
        tf=texture2D(uDet,qc).rgb;rf=mix(texture2D(uDet,qa).r,texture2D(uDet,qb).r,lado);
        ta=mix(ta,ta*.4+tf*.6,encima);ra=mix(ra,ra*.5+rf*.5,encima);
      }
      float pared=1.-smoothstep(.72,.91,N0.y+(rg-.5)*.2);
      #ifdef FINO
      if(cerca>.01){
        const float e=.012;
        float rx=mix(texture2D(uDet,pa+vec2(e,0.)).r,texture2D(uDet,pb+vec2(e,0.)).r,lado)-ra0,ry=mix(texture2D(uDet,pa+vec2(0.,e)).r,texture2D(uDet,pb+vec2(0.,e)).r,lado)-ra0;
        vec3 tan_=normalize(mix(vec3(1.,0.,0.),vec3(0.,0.,1.),lado));
        vec3 bp=-(tan_*rx+vec3(0.,1.,0.)*ry)*1.9;
        float gx=texture2D(uDet,pc+vec2(e,0.)).g-tg0,gz=texture2D(uDet,pc+vec2(0.,e)).g-tg0;
        vec3 bs=vec3(-gx,0.,-gz)*(1.-.75*encima)*(1.-smoothstep(5.,20.,d));
        if(encima>.01){
          float fx=texture2D(uDet,qc+vec2(e,0.)).g-tf.g,fz=texture2D(uDet,qc+vec2(0.,e)).g-tf.g;
          bs+=vec3(-(.8*fx+.6*fz),0.,-(-.6*fx+.8*fz))*.9*encima;
          float hx=mix(texture2D(uDet,qa+vec2(e,0.)).r,texture2D(uDet,qb+vec2(e,0.)).r,lado)-rf,hy=mix(texture2D(uDet,qa+vec2(0.,e)).r,texture2D(uDet,qb+vec2(0.,e)).r,lado)-rf;
          bp=bp*(1.-.35*encima)-(tan_*hx+vec3(0.,1.,0.)*hy)*.9*encima;
        }
        N=normalize(N0+mix(bs,bp,pared)*cerca);
      }
      #endif
      // roca por estratos
      float onda=(ns(w.xz*.045)-.5)*2.6+(rg-.5)*.7;
      vec3 roca=texture2D(uEstr,vec2((w.y+onda)/24.,.5)).rgb;roca*=roca*.35+.75;
      roca=mix(roca,vec3(.36,.33,.29),smoothstep(18.,25.,w.y)*.6);
      roca*=.72+.46*ra*mix(.6,1.,cerca)+.3*(rg-.5);
      roca=mix(roca,roca*vec3(.62,.52,.48),smoothstep(.45,.9,flujo)*.45); // escorrentía oscura
      // suelo: tierra clara, matorral seco y verde donde se junta el agua
      vec3 tierra=mix(vec3(.27,.175,.10),vec3(.37,.255,.15),tg.g);
      float ladera=smoothstep(.985,.86,N0.y);tierra=mix(tierra,roca*mix(1.,.8,ladera),mix(.3,.62,ladera));
      float seco=smoothstep(.38,.62,tg.b*.45+ta.b*.35+ns(w.xz*.19)*.35),humedo=smoothstep(.42,.8,flujo)*(1.-smoothstep(.9,1.4,length(N0.xz)));
      vec3 mata=mix(vec3(.165,.165,.075),vec3(.075,.105,.035),clamp(humedo+smoothstep(13.,16.,w.y)*.35,0.,1.));
      vec3 suelo=mix(tierra,mata,seco*(.68+.25*humedo));
      // la mesa está cultivada: lotes de distinto color
      float meseta=smoothstep(9.,11.5,w.y)*(1.-smoothstep(19.,23.,w.y))*(1.-smoothstep(8.,22.,w.x))*smoothstep(.955,.985,N0.y);
      if(meseta>.01){vec2 l=mat2(.88,.47,-.47,.88)*w.xz*vec2(.32,.21);l.x+=.5*mod(floor(l.y),2.);vec2 c=floor(l),fl=fract(l);
        float k=h21(c),bd=min(min(fl.x,1.-fl.x)/.32,min(fl.y,1.-fl.y)/.21);
        vec3 lote=k<.3?vec3(.11,.15,.05):k<.55?vec3(.20,.20,.085):k<.75?vec3(.36,.24,.14):vec3(.29,.27,.13);
        lote*=.85+.3*ta.b+.12*sin((k<.5?l.x:l.y)*70.)*cerca;
        lote=mix(vec3(.05,.075,.028),lote,smoothstep(.05,.14,bd));
        suelo=mix(suelo,lote,meseta*step(.25,h21(c+7.))*.85);}
      suelo*=.72+.5*ta.g;
      // playa de grava junto al río
      float orilla=1.-smoothstep(.12,.42,w.y);
      suelo=mix(suelo,vec3(.31,.255,.195)*(.55+.8*ta.g),orilla*.85);
      suelo*=mix(1.,.5,1.-smoothstep(.08,.16,w.y));
      vec3 col=mix(suelo,roca,pared);
      col*=mix(1.,mix(.62,1.12,ao),ladera); // las cañadas quedan más oscuras que los filos
      col=mix(col,vec3(.075,.07,.068)*(.8+.4*ta.g),hue.g*.92);
      col=mix(col,vec3(.34,.25,.17)*(.7+.5*ta.g),hue.b*.85);
      if(uVista==3.)col=vec3(.42);
      float s=solTotal(w),nl=max(dot(N,uSol),0.);
      float a=ao*ao*(1.-.55*hue.r)*(uVista==3.?1.:mix(1.,.65+.5*ra,pared*cerca));
      vec3 luz=uSolC*nl*s+uAmb*(.45+.55*N.y)*a+uSolC*vec3(.5,.36,.26)*(.16*(1.-.6*N.y)*ao)*smoothstep(0.,.3,uSol.y);
      col*=luz;
      // luces del pueblo sobre el suelo
      col+=vec3(1.,.55,.2)*hue.b*uNoche*.10;
      col=niebla(col,w);
      float borde=1.-smoothstep(0.,1.,abs(rev-.5)*2.);
      gl_FragColor=vec4(mix(curvas(w),col,rev)+vec3(1.,.5,.2)*borde*.35,1.);
    }`,
  })
  const malla = new T.Group(); let tri = 0
  for (const g of piezas) { malla.add(new T.Mesh(g, m)); tri += g.index!.count / 3 }
  return { malla, triangulos: tri }
}
