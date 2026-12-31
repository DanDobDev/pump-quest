#version 300 es
precision highp float;in vec3 P,N;in vec4 X;out vec4 O;
uniform vec3 eye,skin,hairc,rimc,kitc,irisc;uniform int st,face;uniform float out_,turn,hc,hy,belt,hem;uniform vec3 key;uniform float dots;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float d){float w=fwidth(d)*.75+1e-5;return smoothstep(w,-w,d);}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P),l=key;float cs=cos(turn),sn=sin(turn);
 vec3 h=vec3(P.x*cs-P.z*sn,(P.y-hy)/hc+94.,0.);h.z=(P.x*sn+P.z*cs-.4)/hc;h.x/=hc;
 int m=int(X.x+.5);float ao=X.y,sh=X.z,cv=X.w;bool head=h.y>93.9&&length(P.xz)<11.;
 vec3 c=skin;float rough=.42,spec=.35;
 if(m==1){c=kitc;rough=.75;spec=.1;if(P.y>belt-1.9||P.y<hem+.9)c=mix(kitc,rimc,.45);}if(m==2){c=mix(kitc,vec3(1),.12);rough=.7;spec=.1;}if(m==3){c=lin(vec3(.84,.86,.9));rough=.6;spec=.15;}if(m==4){c=lin(vec3(.88));if(P.y<.55)c=rimc*.55;rough=.6;}
 if(m==13){c=lin(vec3(.95));rough=.9;spec=.05;}if(m==5){c=hairc;rough=.45;spec=.4;if(st!=1)c=mix(c,mix(skin*.5,hairc,.55),smoothstep(102.8,99.8,h.y));}if(m==7){c=lin(vec3(.62,.66,.74));rough=.28;spec=1.6;}if(m==11){c=lin(vec3(.98,.74,.25));rough=.25;spec=1.6;}if(m==12){c=lin(vec3(.12,.12,.15));rough=.5;}if(m==8){c=lin(vec3(.72,.1,.16));rough=.85;spec=.08;}
 if(m==3){ /* shoe panels */ float pn=smoothstep(.1,-.1,abs(P.y-4.6-.25*P.z)-.75);if(P.z<3.6)c=mix(c,kitc*1.2+rimc*.25,pn);if(P.z>0.&&P.z<4.5&&abs(fract(P.z*.8)-.5)<.17&&P.y>3.8)c*=.75;}
 vec3 alb=c;float ax=abs(h.x);
 if(out_>0.){vec3 k=st==3?vec3(.004,.004,.012):st==1?c*c*.18+vec3(.004,.003,.01):vec3(.012,.012,.02);O=vec4(pow(k,vec3(1./2.2)),1.);return;}
 float skinM=m==0?1.:0.;
