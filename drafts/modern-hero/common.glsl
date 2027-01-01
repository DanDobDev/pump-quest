#version 300 es
precision highp float;in vec3 P,N,W;in vec4 X;in float Q;out vec4 O;
uniform vec3 eye,skin,hairc,rimc,kitc,irisc;uniform int st,face;uniform float out_,turn,hc,hy,belt,hem;uniform vec3 key;uniform float dots;
/* one muscle group lit up: lit 1-8 = shoulders chest back arms quads hamstrings glutes calves, 0 none */
uniform int lit;uniform vec3 litc,sho,elb,kne;uniform float lita,gz[8];uniform vec3 wkey;/* where the shadow light really is, in the world */uniform int cut; /* haircut: 0 short 1 buzz 2 long 3 curly 4 bun 5 none */
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
/* ---- the real face: curves in head units, x measured from the middle of the eye (or the nose for the mouth) ---- */
const vec3 EYE=vec3(2.,100.5,2.62);const float EYER=1.36,EYEW=1.16;
float lidUp(float x){float t=x/EYEW;t=1.-t*t;return t<0.?0.:.325*pow(t,.6)*(1.-.13*x);}
float lidDn(float x){float t=x/EYEW;t=1.-t*t;return t<0.?0.:-.265*pow(t,.85)*(1.+.28*x);}
float mouthY(float x){float a=abs(x);return 96.62+.02*x+.07*x*x+.013*x*x*x*x-.05*exp(-a*a*9.);}
/* lowest point of the hair going round the head: the same shape as line() in hair.js */
float hairLine(float ax,float z){return z<-1.6?mix(95.8,101.25,smoothstep(-4.6,-1.6,z)):z<1.1?mix(101.25,99.5,smoothstep(-.5,.3,z)):mix(mix(99.5,102.6,smoothstep(.95,1.85,z)),104.9+.2*smoothstep(.3,1.9,ax)-1.5*smoothstep(1.9,4.1,ax),smoothstep(1.6,2.9,z));}
/* how far inside the hairline a point is, measured straight across it; below 0 outside */
float hairIn(vec3 h,float ax){float z=h.z,ed=9.,y0=hairLine(ax,z);vec2 a=vec2(-1.5,hairLine(ax,z-1.5)-h.y);for(int i=1;i<=12;i++){float q=float(i)*.25-1.5;vec2 b=vec2(q,hairLine(ax,z+q)-h.y);ed=min(ed,seg(vec2(0.),a,b,0.,0.));a=b;}float g=(hairLine(ax+.06,z)-y0)/.06;return(h.y<y0?-ed:ed)/sqrt(1.+g*g);}
/* how much hair covers the skin at a point near the hairline. Skin and the thin cap of hair both use it, so there is no edge where one mesh takes over from the other. x cover, y strand */
vec2 rootHair(vec3 h,float ax,float ed,float pu,int cut){
 float z=h.z,front=smoothstep(1.5,2.6,z),hr=mix(.5,ns(vec3(h.x*14.,h.y*3.5,h.z*14.)),smoothstep(.16,.04,pu));
 float a=atan(h.x,h.y-100.)*4.5+.35*ed,n1=ns(vec3(a*3.,ed*.5,3.)),n2=mix(.5,ns(vec3(a*22.,ed*.7,9.)),smoothstep(.16,.04,pu));
 float fr=smoothstep(.0,.6,ed+(.1+.34*n1+.26*n2)*mix(1.,.55,smoothstep(1.6,2.8,ax)));
 float sd=smoothstep(-.25,cut==0?.65:.9,ed+.16*(hr-.5));
 if(cut==0){float fy=mix(mix(95.8,100.5,smoothstep(-5.,-1.5,z)),98.9,smoothstep(-.7,.9,z));sd*=smoothstep(-.3,2.6,h.y-fy);}
 float d=mix(sd,fr,front);if(cut==1)d=.93*mix(smoothstep(-.2,1.,ed+.35*(hr-.5)),fr,front);
 return vec2(clamp(d+(hr-.5)*mix(.28,.5,front)*smoothstep(0.,.25,d)*(1.05-d),0.,.97),mix(hr,n2,front*smoothstep(1.2,.4,ed)));}
/* brush dabs fixed to his body: every point belongs to the nearest of some scattered dabs, and a whole dab shares one random colour and tilt */
vec3 dab(vec3 p){vec3 i=floor(p),f=p-i,b=vec3(0.);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),q=i+g,r=vec3(h1(q),h1(q+7.3),h1(q+3.9));vec3 o=g+r-f;float e=dot(o,o);if(e<d){d=e;b=r;}}return b;}
float bell(float d,float w){d/=w;return exp(-d*d);}
/* the shadows his features throw on his own face: a few simple solids stand in for brow, nose, lips, so the shapes stay clean and still follow the light. p, l in head space; 0 shadow to 1 light */
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
float solids(vec3 p,float t,float y,float near){p.x=abs(p.x);float d=cap(p,vec3(0.,101.7,4.05),vec3(0.,99.12,5.12),.22,.33);d=min(d,length((p-vec3(.46,98.76,4.72))/vec3(.38,.32,.56))*.34-.34)+near;
 d=min(d,cap(p,vec3(.6,101.9,4.0),vec3(2.9,102.,3.1),.44,.36)+max(t-1.,0.)+2.*max(100.6-y,0.));return d;}
float thrown(vec3 p,vec3 l){float t=.3,s=1.,nr=max(2.*smoothstep(-.12,.3,p.x*sign(l.x))*smoothstep(.02,.15,abs(l.x)),2.*smoothstep(.85,.6,abs(p.x))*smoothstep(98.4,98.7,p.y)*smoothstep(102.,101.4,p.y)*smoothstep(4.,4.3,p.z));nr=max(nr,1.2*smoothstep(97.5,96.9,p.y)); /* nor does it reach the lips; and the nose throws none on itself: its far side is drawn in light-real.glsl */for(int i=0;i<14;i++){float d=solids(p+l*t,t,p.y,nr);s=min(s,.5+7.*d/t*.5);if(s<.0||t>4.)break;t+=clamp(d,.1,.6);}return smoothstep(0.,1.,clamp(s,0.,1.));}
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
 float scalp=0.,seam_=1.;if(m==5&&st==0){seam_=clamp(Q/.6,0.,1.);if(cut==1)scalp=1.;else{float ed=h.y-hairLine(ax,h.z),top=1.-smoothstep(1.,2.4,ed),on=smoothstep(1.2,1.11,length((h-vec3(0.,102.6,-.65))/vec3(4.7,4.9,5.35)));
   scalp=cut==0?mix(max(on,smoothstep(102.6,101.4,h.y))*smoothstep(105.1,102.4,h.y),on*top,smoothstep(1.8,3.2,h.z)):on*top;}scalp*=1.-smoothstep(.65,.85,Q);cv=clamp(cv,-4.,4.);}
 if(out_>0.){vec3 k=st==3?c*.02+vec3(.003,.003,.01):c*c*.16+vec3(.004,.002,.01);O=vec4(pow(k,vec3(1./2.2)),1.);return;}
 float skinM=m==0?1.:0.;

 /* turns a direction from head space to the world and back, whatever pose he is in: found from how the drawn triangle moved */
 mat3 HW=mat3(1.);if(st==0&&(head||m==5)){vec3 a=dFdx(P),b=dFdy(P),A=dFdx(W),B=dFdy(W),p2=cross(a,b),w2=cross(A,B);float k=length(p2)*length(a);
  mat3 T=mat3(cs,0.,-sn,0.,1.,0.,sn,0.,cs);
  if(k>1e-14){a=normalize(a);p2=normalize(p2);A=normalize(A);w2=normalize(w2);HW=mat3(A,cross(w2,A),w2)*transpose(mat3(a,cross(p2,a),p2));}
  HW=HW*T;}
 float eyeR=0.,lipM=0.,stub=0.; /* real style: 1 on the wet eye, the lips, whiskers */
