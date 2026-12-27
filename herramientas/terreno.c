/* Afina el relieve real y calcula sus mapas de luz.
   ./terreno erosiona salida : base.f32 (datos de 30 m) + detalle fino -> erosion.f32 y flujo.f32
   ./terreno luz salida      : altura.f32 -> altura.u16 y atlas.u8
   Mundo: ancho 264 (x, este) por 198 (z, sur). */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#define NX 1536
#define NZ 1152
#define AN 264.f
#define FO 198.f
#define CEL (AN/NX)
#define LX 768
#define LZ 576
static float H[NZ][NX],F[NZ][NX],S[LZ][LX];
static float cl(float v,float a,float b){return v<a?a:v>b?b:v;}
static float mx(float a,float b,float t){return a+(b-a)*t;}
static float ss(float a,float b,float v){v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v);}
static float hs(int x,int y){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u;h=(h^h>>13)*1274126177u;return(h^h>>16)/4294967295.f;}
static float ns(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);
 return mx(mx(hs(i,j),hs(i+1,j),u),mx(hs(i,j+1),hs(i+1,j+1),u),v);}
static float gr(int i,int j,float x,float y){float a=hs(i,j)*6.2831853f;return cosf(a)*x+sinf(a)*y;}
static float gn(float x,float y){int i=floorf(x),j=floorf(y);float u=x-i,v=y-j,p=u*u*u*(u*(u*6-15)+10),q=v*v*v*(v*(v*6-15)+10);
 return mx(mx(gr(i,j,u,v),gr(i+1,j,u-1,v),p),mx(gr(i,j+1,u,v-1),gr(i+1,j+1,u-1,v-1),p),q)*1.5f;}
#define GIRA(k) {float X=(x*.8f-y*.6f)*k+17.1f;y=(x*.6f+y*.8f)*k+9.7f;x=X;}
static float fbm(float x,float y,int o){float s=0,a=.5;while(o--){s+=a*(.5f+.5f*gn(x,y));GIRA(2.03f);a*=.5f;}return s;}
static float rid(float x,float y,int o){float s=0,a=.5,w=1;while(o--){float n=1-cl(fabsf(gn(x,y))*1.7f,0,1);n*=n*w;w=cl(n*1.7f,0,1);s+=a*n;GIRA(2.07f);a*=.5f;}return s;}
/* capas duras y blandas: de aquí salen los escalones de la roca */
static float blanda(float y,float x,float z){float b=y+ns(x*.05f,z*.05f)*1.4f;float v=ns(b*1.7f,3.3f)*.65f+ns(b*4.3f,8.1f)*.35f;return .12f+.88f*ss(.36,.62,v);}

static uint32_t rs=12345;static float rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return(rs&0xffffff)/16777216.f;}
#define RR 3
static float br[2*RR+1][2*RR+1];
static void gotas(int n){
 float tot=0;for(int j=-RR;j<=RR;j++)for(int i=-RR;i<=RR;i++){float w=fmaxf(0,RR-sqrtf(i*i+j*j));br[j+RR][i+RR]=w;tot+=w;}
 for(int j=0;j<=2*RR;j++)for(int i=0;i<=2*RR;i++)br[j][i]/=tot;
 for(int g=0;g<n;g++){
  float x=rnd()*(NX-9)+4,y=rnd()*(NZ-9)+4,dx=0,dy=0,v=1,w=1,s=0;
  for(int k=0;k<70;k++){
   int i=x,j=y;float u=x-i,q=y-j,a=H[j][i],b=H[j][i+1],c=H[j+1][i],d=H[j+1][i+1];
   float gx=(b-a)*(1-q)+(d-c)*q,gy=(c-a)*(1-u)+(d-b)*u,h=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q;
   dx=dx*.12f-gx*.88f;dy=dy*.12f-gy*.88f;float l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)break;dx/=l;dy/=l;
   x+=dx;y+=dy;if(x<4||y<4||x>NX-6||y>NZ-6)break;
   int i2=x,j2=y;float u2=x-i2,q2=y-j2,h2=H[j2][i2]*(1-u2)*(1-q2)+H[j2][i2+1]*u2*(1-q2)+H[j2+1][i2]*(1-u2)*q2+H[j2+1][i2+1]*u2*q2,dh=h2-h;
   F[j][i]+=w;
   float cap=fmaxf(-dh*v*w*2.2f,.0012f);
   if(s>cap||dh>0){float e=dh>0?fminf(dh,s):(s-cap)*.25f;s-=e;H[j][i]+=e*(1-u)*(1-q);H[j][i+1]+=e*u*(1-q);H[j+1][i]+=e*(1-u)*q;H[j+1][i+1]+=e*u*q;}
   else{float e=fminf((cap-s)*.22f*blanda(h,(i*1.f/NX-.5f)*AN,(j*1.f/NZ-.5f)*FO),-dh);
    for(int jj=-RR;jj<=RR;jj++)for(int ii=-RR;ii<=RR;ii++)H[j+jj][i+ii]-=e*br[jj+RR][ii+RR];s+=e;}
   v=sqrtf(fmaxf(0,v*v-dh*3.5f));if(v>5)v=5;w*=.985f;
  }}
}
static void talud(int n,float m){for(int k=0;k<n;k++)for(int j=1;j<NZ-1;j++)for(int i=1;i<NX-1;i++){
 static const int D[4][2]={{1,0},{-1,0},{0,1},{0,-1}};for(int q=0;q<4;q++){float*b=&H[j+D[q][1]][i+D[q][0]],d=H[j][i]-*b-m;if(d>0){H[j][i]-=d*.2f;*b+=d*.2f;}}}}

static float sam(float x,float z){float u=cl((x/AN+.5f)*LX-.5f,0,LX-1.001f),v=cl((z/FO+.5f)*LZ-.5f,0,LZ-1.001f);int i=u,j=v;u-=i;v-=j;
 return mx(mx(S[j][i],S[j][i+1],u),mx(S[j+1][i],S[j+1][i+1],u),v);}
static float horiz(int i,int j,float az){float x=((i+.5f)/LX-.5f)*AN,z=((j+.5f)/LZ-.5f)*FO,y=S[j][i]+.04f,m=0,c=cosf(az),s=sinf(az);
 for(float t=.3f;t<75;t*=1.075f,t+=.04f){float a=x+c*t,b=z+s*t;if(fabsf(a)>AN/2||fabsf(b)>FO/2)break;float g=(sam(a,b)-y)/t;if(g>m)m=g;}
 return atanf(m)/1.5707963f;}
static void esc(const char*d,const char*n,void*p,size_t s){char f[512];snprintf(f,512,"%s/%s",d,n);FILE*o=fopen(f,"wb");fwrite(p,1,s,o);fclose(o);}
static void lee(const char*d,const char*n,void*p,size_t s){char f[512];snprintf(f,512,"%s/%s",d,n);FILE*o=fopen(f,"rb");if(!o||fread(p,1,s,o)!=s){fprintf(stderr,"no se pudo leer %s\n",f);exit(1);}fclose(o);}

static void detalle(){ /* los datos no ven nada menor de 30 m: grietas y salientes solo donde hay pendiente */
 memcpy(F,H,sizeof H);
 for(int j=1;j<NZ-1;j++)for(int i=1;i<NX-1;i++){float x=(i+.5f)*CEL,z=(j+.5f)*CEL,p=hypotf(F[j][i+1]-F[j][i-1],F[j+1][i]-F[j-1][i])/(2*CEL),k=ss(.12,.8,p);
  H[j][i]+=(rid(x*.32f+3,z*.32f,4)-.4f)*.95f*k+(rid(x*1.1f,z*1.1f+9,3)-.4f)*.3f*k+(fbm(x*.8f,z*.8f,3)-.45f)*.12f;}
 memset(F,0,sizeof F);}
int main(int c,char**v){
 if(c<3)return 1;const char*out=v[2];float mf=0;
 if(!strcmp(v[1],"erosiona")){lee(out,"base.f32",H,sizeof H);detalle();gotas(420000);talud(2,CEL*3.4f);esc(out,"erosion.f32",H,sizeof H);
  for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++)F[j][i]=logf(1+F[j][i]);esc(out,"flujo.f32",F,sizeof F);return 0;}
 lee(out,"altura.f32",H,sizeof H);lee(out,"flujo.f32",F,sizeof F);for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++)mf=fmaxf(mf,F[j][i]);
 float mn=1e9,ma=-1e9;for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++){mn=fminf(mn,H[j][i]);ma=fmaxf(ma,H[j][i]);}
 for(int j=0;j<LZ;j++)for(int i=0;i<LX;i++)S[j][i]=.25f*(H[2*j][2*i]+H[2*j][2*i+1]+H[2*j+1][2*i]+H[2*j+1][2*i+1]);
 /* atlas 3x4: nueve horizontes (este->oeste por el sur), oclusión, flujo, vacío */
 static uint8_t at[LZ*4][LX*3];
 for(int k=0;k<9;k++)for(int j=0;j<LZ;j++)for(int i=0;i<LX;i++)at[(k/3)*LZ+j][(k%3)*LX+i]=(uint8_t)(cl(horiz(i,j,k*3.14159265f/8)*1.25f,0,1)*255);
 for(int j=0;j<LZ;j++)for(int i=0;i<LX;i++){float o=0;for(int k=0;k<12;k++){float a=sinf(horiz(i,j,k*6.2831853f/12)*1.5707963f);o+=1-a*a;}
  at[3*LZ+j][i]=(uint8_t)(o/12*255);
  float f=0;for(int q=0;q<4;q++)f+=F[2*j+(q>>1)][2*i+(q&1)];at[3*LZ+j][LX+i]=(uint8_t)(cl(f/4/mf*1.35f,0,1)*255);}
 static uint16_t q[NZ][NX];for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++)q[j][i]=(uint16_t)((H[j][i]-mn)/(ma-mn)*65535);
 esc(out,"altura.u16",q,sizeof q);esc(out,"atlas.u8",at,sizeof at);
 return 0;
}
