/* The face, eyes and skin marks. st: 0 real, 1 anime, 3 comic. h = head-local position, ax = |h.x|, c = colour so far.
   face: 0 clean shaven, 1 beard, 2 stubble, 3 moustache */
 float eyeM=0.; /* 1 on painted eyes and brows: rim light should skip them */
 if(m==0&&head){
  float px=fwidth(h.y)+1e-5;                       /* one pixel in head units: thin lines never get thinner than this, so he reads when small */
  #define LW(w) max(w,px*.55)
  float side=h.x>0.?1.:-1.;vec2 q=vec2(ax,h.y),f=h.xy;
  /* he looks at you, within reason */
  vec3 vd=normalize(eye-P);vec2 gaze=vec2(clamp((vd.x*cs-vd.z*sn)*.55,-.26,.26),0.);
  /* whiskers: up the jaw to the ear, round the mouth, with a bare patch under the lip */
  float cheek=h.y-mix(100.2,97.15,smoothstep(.7,3.4,h.z))-.18*sin(ax*2.2),jawB=max(cheek,.75-h.z);
  float mth=length(vec2(h.x/1.5,(h.y-96.55)/.62))-1.;
  float tacheD=h.z<3.?9.:max(abs(h.y-(97.42-.17*ax*ax))-.34*(1.15-.32*ax),ax-1.95);
  float whisk=min(max(jawB,-mth),tacheD);if(face==3)whisk=tacheD;
  float jt=smoothstep(-1.1,3.9,h.z),jy=mix(96.55,94.1,jt*(.65+.35*jt));whisk=max(whisk,jy-.3-h.y); /* jy: the jaw's lower edge, ear to chin */
  if(st!=0&&st!=2){
   /* ---- anime and comic: painted on. The comic eye is narrower with a smaller iris and a heavier brow ---- */
   float C=st==3?1.:0.;
   vec3 ink=skin*skin*.12+vec3(.012,.004,.008),shade=skin*vec3(.62,.4,.44);
   /* light the face as a smooth egg, so shadows are one clean shape. The nose and ears keep their own */
   vec3 eg=normalize(vec3(h.x/21.,(h.y-100.)/42.,h.z/25.));eg=vec3(eg.x*cs+eg.z*sn,eg.y,eg.z*cs-eg.x*sn);
   float keep=max(smoothstep(4.65,5.05,h.z)*smoothstep(1.,.6,ax)*smoothstep(97.6,97.9,h.y),max(smoothstep(4.5,4.75,ax),smoothstep(95.8,95.,h.y)));n=normalize(mix(mix(n,eg,.8),n,keep));
   if(h.z>0.){
   if(face==2)c=mix(c,mix(skin,hairc,.2)*vec3(.8,.82,.86),aa(whisk));else if(face==1||face==3)c=mix(c,hairc,aa(whisk));
   vec2 e=q-vec2(2.05,99.85);e.y-=e.x*.1;
   float top=mix(.72,.54,C)-mix(.34,.28,C)*pow(abs(e.x+.12)/1.35,2.4),bot=mix(-.68,-.5,C)+mix(.42,.3,C)*pow(abs(e.x-.1)/1.3,2.);
   float eyeD=max(max(e.y-top,bot-e.y),abs(e.x)-1.34+.5*e.y*e.y);
   vec2 ir=vec2(e.x*side-gaze.x,e.y-.05);float iD=length(ir*vec2(1.12,mix(.9,1.1,C)))-mix(.82,.64,C);
   vec3 ic=mix(irisc*.3,irisc*1.5,smoothstep(.5,-.65,e.y));ic=mix(ic,irisc*.1,aa(abs(iD+.05)-.08));ic=mix(ic,vec3(.008,.008,.016),aa(length(ir*vec2(1.2,.95))-mix(.34,.26,C)));
   ic=mix(ic,vec3(1),aa(length(ir-vec2(-.3,.34))-.23));ic=mix(ic,irisc*1.9+.12,aa(length(ir-vec2(.3,-.4))-.13)*(1.-C));
   vec3 ey=mix(vec3(.94,.96,1.)*mix(.55,1.,smoothstep(.02,.1,top-.26-e.y)),ic,aa(iD));c=mix(c,ey,aa(eyeD));eyeM=step(length(vec2((ax-1.1)/2.5,(h.y-99.3)/2.1)),1.);
   /* top lid: thick, thicker outward, with a flick. Then the lower lid and the fold above */
   float lw=LW(.17+.05*e.x);c=mix(c,ink,aa(max(abs(e.y-top-lw*.45)-lw,abs(e.x-.03)-1.33)));
   c=mix(c,ink,aa(seg(e,vec2(1.2,.44),vec2(1.55,.6),LW(.17),.04)));
   c=mix(c,skin*.3,aa(max(abs(e.y-bot+.03)-LW(.05),abs(e.x-.45)-.7+2.*abs(e.y-bot+.03))));
   c=mix(c,shade,aa(max(abs(e.y-top-.5)-.045,abs(e.x-.15)-.95)));
   /* brow: thick at the nose end, a low arch, tapering out */
   vec2 b=q;b.y-=h.x>0.?.16*smoothstep(1.,2.6,ax):0.;float bw=mix(1.,1.15,C);  /* one brow sits a touch higher */
   float br=min(seg(b,vec2(.95,101.6),vec2(2.65,102.05),LW(.31*bw),LW(.29*bw)),seg(b,vec2(2.65,102.05),vec2(3.8,101.6),LW(.29*bw),.06));c=mix(c,mix(hairc*.4,ink,.25),aa(br));eyeM=max(eyeM,step(br,0.));
   /* nose: its shape casts its own shadow, so only the underside is drawn */
   c=mix(c,ink*1.6,aa(seg(f,vec2(-.32,97.86),vec2(.3,97.86),LW(.05),LW(.07))));
   /* mouth: one corner up */
   float my=96.42+.1*h.x+.12*h.x*h.x;c=mix(c,ink,aa(max(abs(h.y-my)-LW(.12*(1.-pow(abs(h.x-.1)/1.42,4.))),abs(h.x-.1)-1.42)));
   c=mix(c,ink,aa(seg(f,vec2(1.38,96.8),vec2(1.56,96.9),LW(.06),.03)));
   c=mix(c,shade,aa(max(abs(h.y-95.78)-.09,abs(h.x-.05)-.5+abs(h.y-95.78)*1.5))*(face==1?0.:1.));
   }
   /* jaw line, from under the ear to the chin, so the head reads as separate from the neck */
   if(face!=1)c=mix(c,skin*.38,aa(max(abs(h.y-jy)-LW(.07),h.z-4.2))*smoothstep(-1.,.4,h.z)*step(.35,abs(n.x)-n.y));
   /* ear: the fold inside the rim */
   if(ax>4.3){vec2 r=vec2(h.z+.75,h.y-99.9);float d=length(r*vec2(1.25,.85))-.72;c=mix(c,shade,min(aa(d),1.-aa(length((r-vec2(-.05,-.3))*vec2(1.5,1.))-.5)));}
  }else{
   /* ---- real: colour on sculpted features, and an eye worked out per pixel so its edge is clean on any mesh ---- */
   if(h.z>0.){
   float fine=smoothstep(.16,.03,px),hairy=mix(.5,ns(vec3(h.x*11.,h.y*4.,h.z*11.)),fine);
   vec2 e=vec2(ax-1.85,h.y-100.55)*1.1;e.y-=e.x*.09;float up=lidUp(e.x),dn=lidDn(e.x),inW=smoothstep(1.32,1.2,abs(e.x));
   /* skin zones: rosier cheeks, nose and lids, a cooler jaw */
   float rosy=smoothstep(1.9,.2,length(vec2(ax-3.,h.y-98.9)))*.55+smoothstep(1.1,.2,length(vec3(h.x,h.y-98.6,h.z-5.6)))*.5;
   c*=mix(vec3(1.),vec3(1.05,.87,.84),rosy*.5);
   c*=mix(vec3(1.),vec3(.86,.74,.72),smoothstep(1.05,.3,length(e*vec2(.62,1.)-vec2(0.,.12)))*mix(.2,.55,smoothstep(.13,.05,px))); /* lids */
   /* relief as a tilt of the surface */
   float E=max(.03,px*.6),r0=relief(f);vec2 gr=vec2(relief(f+vec2(E,0))-r0,relief(f+vec2(0,E))-r0)/E;gr=clamp(gr,-1.2,1.2)*mix(.0,1.,smoothstep(.085,.04,px)); /* softer when he is small, or lids read as spectacles */n=normalize(n-HW*vec3(gr,0.)*smoothstep(1.,2.6,h.z)*.8);
   /* nostrils and the crease round the wings */
   c*=1.-mix(.5,1.,smoothstep(.13,.05,px))*vec3(.5,.6,.62)*smoothstep(.3,.08,length(vec2((ax-.42)*.95,(h.z-5.3)*.6)))*smoothstep(98.6,98.3,h.y)*smoothstep(97.6,97.9,h.y);
   /* lips */
   float my=mouthY(h.x),lx=ax/1.72,uT=.44*(1.-pow(min(lx,1.),1.7))+.045*bell(ax-.34,.22),lT=.58*(1.-pow(min(ax/1.5,1.),2.2)),dy=h.y-my;
   lipM=dy>0.?smoothstep(.09,-.09,dy-uT):smoothstep(.12,-.1,-dy-lT);lipM*=smoothstep(1.72,1.4,ax);
   c=mix(c,c*(dy>0.?vec3(.78,.55,.54):vec3(.9,.6,.59)),lipM);
   c*=1.-smoothstep(1.3,.15,abs(dy)/LW(.075))*smoothstep(1.82,1.5,ax)*vec3(.6,.72,.72);
   c*=1.-.16*bell(h.y-my+.86,.16)*smoothstep(.9,.2,ax);
   /* brow: hairs that fan up at the nose end and lie flat toward the temple */
   vec2 b=q;b.y-=h.x>0.?.07*smoothstep(1.2,2.6,ax):0.;float bt=clamp((b.x-.82)/2.95,0.,1.),by=101.52+.95*bt-.85*bt*bt*bt*(.55+.35*bt),bh=mix(.36,.13,smoothstep(.35,1.,bt))*smoothstep(-.02,.14,bt);
   float hx=b.x*7.-(b.y-by)*mix(2.,9.,bt),strand=mix(.55,ns(vec3(hx*1.3,b.y*1.6,side*3.)),fine),bd=abs(b.y-by)-max(bh,px*.7);
   float bm=smoothstep(.13,-.13,bd+.2*(.55-strand))*smoothstep(.72,.98,b.x)*smoothstep(3.86,3.6,b.x);
   c=mix(c,mix(hairc,skin*.18,.35)*(.45+.5*strand),bm*.92);stub=bm;
   /* an old nick through his left brow */
   {float d=abs(h.x-2.55-(h.y-101.9)*.35);float k=smoothstep(.13,.05,d)*smoothstep(1.05,.75,abs(h.y-101.85));c=mix(c,skin*vec3(1.12,.88,.84),k*.85);stub*=1.-k;}
   /* whiskers; clean shaven keeps a faint cool shadow */
   float soft=smoothstep(.5,-.5,whisk+.35*(hairy-.5)),full=smoothstep(.3,-.25,whisk+.4*(hairy-.5)),ln=mix(.5,ns(vec3(h.x*9.+h.y,h.y*2.4,h.z*7.)),fine);
   if(face!=3&&face!=1)full=0.;if(face==0)c=mix(c,c*vec3(.86,.87,.92),soft*.4*(1.-lipM));
   else if(face==2)c=mix(c,mix(skin*.42,hairc*.8,.55),soft*(1.-lipM)*(.42+.3*fine*(ns(P*15.)-.5)));
   else c=mix(c,mix(hairc,skin*.15,.2)*(.4+.75*ln),full*(1.-lipM*.9));
   stub=max(stub,face==1||face==3?full*(1.-lipM):face==2?soft*.5:0.);
   /* the eye: follow the line of sight to the ball behind the lids */
   vec3 vl=normalize(transpose(HW)*v),o=vec3(h.x-1.85*side,h.y-100.55,h.z-2.86);float od=dot(o,vl),q2=1.4*1.4-dot(o,o)+od*od;
   float open_=min(up-e.y,e.y-dn),em=smoothstep(-px*.5,px*.5,open_)*step(abs(e.x),1.265);
   if(em>0.&&q2>0.){
    vec3 s=(o-vl*(od-sqrt(q2)))/1.4;vec2 ga=clamp(vec2(vl.x*.75,vl.y*.4),-.3,.3);vec2 g2=s.xy*1.4-ga-vec2(.035*side,.02);float r=length(g2)/.56;
    vec3 wc=vec3(.52,.49,.47)*mix(.72,1.,smoothstep(.13,.05,px))*mix(.6,1.,smoothstep(.02,.3,skin.g))*mix(vec3(1.),vec3(.9,.66,.62),smoothstep(.75,1.25,abs(e.x)));
    float an=atan(g2.y,g2.x),fib=mix(.5,ns(vec3(an*7.,r*2.,side)),smoothstep(.06,.015,px));
    vec3 ic=irisc*(.55+.9*fib*smoothstep(.3,.7,r)+1.2*smoothstep(.2,-.6,g2.y)*smoothstep(1.,.6,r));ic*=mix(1.,.22,smoothstep(.72,1.,r));ic=mix(ic,vec3(.006),smoothstep(.45,.38,r));
    vec3 ec=mix(wc,ic,smoothstep(1.04+px,.93-px,r));
    ec*=mix(.32,1.,smoothstep(0.,.32,up-e.y))*mix(.7,1.,smoothstep(0.,.12,e.y-dn)); /* shade from the lid and lashes */
    c=mix(c,ec,em);eyeR=em;eyeM=1.;n=normalize(mix(n,HW*s,em));
   }
   /* lash line, heavier to the outside, and the pink wet edge below */
   float lw=LW(.055+.03*e.x);c=mix(c,vec3(.012,.007,.006),smoothstep(1.,-.2,(abs(e.y-up-lw*.5)-lw*.6)/max(px,.05))*smoothstep(1.36,1.22,abs(e.x+.02))*.93);
   c=mix(c,skin*vec3(.45,.27,.25),bell(e.y-dn+.015,max(.045,px*.4))*smoothstep(1.3,1.,abs(e.x-.05))*mix(.15,.55,smoothstep(.13,.05,px)));
   }}
 }
 if(m==0&&!head&&P.y>70.&&P.y<82.&&n.z>.2){float nd=length(vec2((abs(P.x)-7.9),(P.y-76.6)));c=mix(c,c*vec3(.62,.42,.4),smoothstep(.78,.4,nd)*(st==1?0.:.8));if(st==1)c=mix(c,skin*vec3(.7,.45,.42),aa(nd-.6));}
 if(m==0&&!head&&P.z>0.){float nv=length(vec2(P.x*1.5,(P.y-65.1)));c*=1.-.6*smoothstep(.7,.2,nv)*step(P.y,68.);}
