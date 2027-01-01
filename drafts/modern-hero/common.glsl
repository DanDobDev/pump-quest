#version 300 es
precision highp float;in vec3 P,N,W;in vec4 X;out vec4 O;
uniform vec3 eye,skin,hairc,rimc,kitc,irisc;uniform int st,face;uniform float out_,turn,hc,hy,belt,hem;uniform vec3 key;uniform float dots;
/* one muscle group lit up: lit 1-8 = shoulders chest back arms quads hamstrings glutes calves, 0 none */
uniform int lit;uniform vec3 litc,sho,elb,kne;uniform float lita,gz[8];uniform vec3 wkey;/* where the shadow light really is, in the world */uniform int cut; /* haircut: 0 short 1 buzz 2 long 3 curly 4 bun */
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
/* ---- the real face: curves in head units, x measured from the middle of the eye (or the nose for the mouth) ---- */
const vec3 EYE=vec3(2.,100.5,2.62);const float EYER=1.36,EYEW=1.16;
float lidUp(float x){float t=x/EYEW;t=1.-t*t;return t<0.?0.:.385*pow(t,.58)*(1.-.1*x);}
float lidDn(float x){float t=x/EYEW;t=1.-t*t;return t<0.?0.:-.285*pow(t,.8)*(1.+.2*x);}
float mouthY(float x){float a=abs(x);return 96.62+.02*x+.064*x*x+.013*x*x*x*x-.05*exp(-a*a*9.);}
/* lowest point of the hair going round the head: the same shape as line() in hair.js */
float hairLine(float ax,float z){return z<-1.6?mix(95.8,101.25,smoothstep(-4.6,-1.6,z)):z<1.1?mix(101.25,99.5,smoothstep(-.5,.3,z)):mix(mix(99.5,102.6,smoothstep(1.1,1.75,z)),104.9+.2*smoothstep(.3,1.9,ax)-1.5*smoothstep(1.9,4.1,ax),smoothstep(1.6,2.9,z));}
/* brush dabs fixed to his body: every point belongs to the nearest of some scattered dabs, and a whole dab shares one random colour and tilt */
vec3 dab(vec3 p){vec3 i=floor(p),f=p-i,b=vec3(0.);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),q=i+g,r=vec3(h1(q),h1(q+7.3),h1(q+3.9));vec3 o=g+r-f;float e=dot(o,o);if(e<d){d=e;b=r;}}return b;}
float bell(float d,float w){d/=w;return exp(-d*d);}
/* the shadows his features throw on his own face: a few simple solids stand in for brow, nose, lips, so the shapes stay clean and still follow the light. p, l in head space; 0 shadow to 1 light */
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
float solids(vec3 p,float t,float y,float near){p.x=abs(p.x);float d=cap(p,vec3(0.,101.7,4.05),vec3(0.,98.95,5.2),.24,.38);d=min(d,length((p-vec3(.5,98.55,4.75))/vec3(.42,.36,.6))*.38-.38)+near;
 d=min(d,cap(p,vec3(.6,101.9,4.0),vec3(2.9,102.,3.1),.44,.36)+max(t-1.,0.)+2.*max(100.6-y,0.));return d;}
float thrown(vec3 p,vec3 l){float t=.3,s=1.,nr=2.*smoothstep(.02,.2,p.x*sign(l.x))*smoothstep(.02,.15,abs(l.x));for(int i=0;i<14;i++){float d=solids(p+l*t,t,p.y,nr);s=min(s,.5+7.*d/t*.5);if(s<.0||t>4.)break;t+=clamp(d,.1,.6);}return smoothstep(0.,1.,clamp(s,0.,1.));}
void main(){
 vec3 n=normalize(N),v=normalize(eye-W);
 /* stage lights stay put while he turns, so key is written as seen from the camera: right, up, towards us */
 vec3 fw=normalize(vec3(eye.x,0.,eye.z)),rt=vec3(fw.z,0.,-fw.x),l=rt*key.x+vec3(0.,key.y,0.)+fw*key.z,vn=vec3(dot(n,rt),n.y,dot(n,fw));
 float cs=cos(turn),sn=sin(turn);
 vec3 h=vec3(P.x*cs-P.z*sn,(P.y-hy)/hc+94.,0.);h.z=(P.x*sn+P.z*cs-.4)/hc;h.x/=hc;
 int m=int(X.x+.5);float ao=X.y,cv=X.w;bool head=h.y>93.9&&length(P.xz)<11.;
 vec3 c=skin;float rough=.42,spec=.35;
 if(m==1){c=kitc;rough=.75;spec=.1;if(P.y>belt-1.9||(abs(P.z+.9)<.9&&abs(n.x)>.55&&abs(P.x)>4.))c=st==0?lin(vec3(.5,.33,.16)):mix(kitc,rimc,.45);}if(m==2){c=mix(kitc,rimc,.75);rough=.5;spec=.3;}if(m==3){c=mix(kitc,rimc,.12);rough=.7;spec=.15;}if(m==4){c=lin(vec3(.88));if(P.y<.55)c=mix(kitc,rimc,.12);rough=.6;}
 if(m==13){c=lin(vec3(.95));rough=.9;spec=.05;}if(m==5){c=hairc;rough=.45;spec=.4;if(st>1)c=mix(c,mix(skin*.5,hairc,.55),smoothstep(102.8,99.8,h.y));}if(m==7){c=lin(vec3(.62,.66,.74));rough=.28;spec=1.6;}if(m==11){c=lin(vec3(.98,.74,.25));rough=.25;spec=1.6;}if(m==12){c=lin(vec3(.12,.12,.15));rough=.5;}if(m==8){c=lin(vec3(.72,.1,.16));rough=.85;spec=.08;}
 /* loot: 14 on. metal = steel-like shading, glow = lights itself */
 bool metal=m==7||m==11||m==20||m==23||m==29;float glow=0.;
 if(m>=14){vec3 t=m==14?vec3(.93,.9,.82):m==15?vec3(.3,.42,.6):m==16?vec3(.95,.5,.16):m==17?vec3(.16,.42,.28):m==18?vec3(.5,.29,.16):m==19?vec3(.5,.2,.66):m==20?vec3(.27,.29,.37):m==21?vec3(.35,.95,.95):m==22?vec3(.93,.16,.4):m==23?vec3(.36,.6,.52):m==24?vec3(.45,.76,.95):m==25?vec3(.82,.63,.38):m==26?vec3(.16,.32,.74):m==27?vec3(.16,.22,.37):m==28?vec3(.72,.64,.52):m==29?vec3(.78,.55,.27):vec3(.31,.15,.11);
  c=lin(t);rough=m==20||m==23||m==29?.32:m==22||m==24?.18:m==19?.35:m==18?.5:.85;spec=m==20||m==23||m==29?1.4:m==30?.5:m==22||m==24?1.2:m==19?.6:m==18?.3:.08;if(m==21)glow=1.;}

 /* ink on his right upper arm: two bands and a row of peaks between them */
 if(m==0&&st==0&&P.x<0.&&P.y>60.&&P.y<86.){vec3 p=vec3(-P.x,P.yz),u=elb-sho;float t=dot(p-sho,u)/dot(u,u);vec3 q=p-sho-u*t;if(length(q)<4.3+gz[3]*1.1+gz[0]*.4&&q.x>-2.2-gz[3]*.55){float a=atan(q.z,q.x)/6.2832,s=(t-.6)*15.,k=abs(fract(a*6.)-.5)*3.2;float w=.03+fwidth(s)*.7;
  float ik=max(smoothstep(w,-w,abs(s+1.9)-.28),max(smoothstep(w,-w,abs(s-1.5)-.34),smoothstep(w,-w,max(abs(s-.1-k+.9)-.34,s-1.3))));c=mix(c,c*vec3(.1,.2,.25),ik*.9);}}
 vec3 alb=c;float ax=abs(h.x);
 /* close-cropped hair and every hairline: the cap of hair leaves the skin at a very flat angle and is coloured as skin with more and more hair on it, so there is no edge. scalp: 1 there */
 float scalp=0.;if(m==5&&st==0){if(cut==1)scalp=1.;else{float ed=h.y-hairLine(ax,h.z),top=1.-smoothstep(1.,2.4,ed),on=smoothstep(1.2,1.11,length((h-vec3(0.,102.6,-.65))/vec3(4.7,4.9,5.35)));
   scalp=cut==0?mix(1.,smoothstep(2.3,2.66,cv),smoothstep(1.2,2.2,h.z))*mix(max(on,smoothstep(102.6,101.4,h.y))*smoothstep(104.9,103.2,h.y),on*top,smoothstep(1.8,3.2,h.z)):on*top;}cv=clamp(cv,-4.,4.);}
 if(out_>0.){vec3 k=st==3?c*.02+vec3(.003,.003,.01):c*c*.16+vec3(.004,.002,.01);O=vec4(pow(k,vec3(1./2.2)),1.);return;}
 float skinM=m==0?1.:0.;

 /* turns a direction from head space to the world and back, whatever pose he is in: found from how the drawn triangle moved */
 mat3 HW=mat3(1.);if(st==0&&(head||m==5)){vec3 a=dFdx(P),b=dFdy(P),A=dFdx(W),B=dFdy(W),p2=cross(a,b),w2=cross(A,B);float k=length(p2)*length(a);
  mat3 T=mat3(cs,0.,-sn,0.,1.,0.,sn,0.,cs);
  if(k>1e-14){a=normalize(a);p2=normalize(p2);A=normalize(A);w2=normalize(w2);HW=mat3(A,cross(w2,A),w2)*transpose(mat3(a,cross(p2,a),p2));}
  HW=HW*T;}
 float eyeR=0.,lipM=0.,stub=0.; /* real style: 1 on the wet eye, the lips, whiskers */
