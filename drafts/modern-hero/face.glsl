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
   /* ---- real: painted. Every edge here is worked out per pixel, so it is as crisp as the picture allows. Light and shadow come in light-real.glsl ---- */
   if(ax>3.95&&length(vec2((h.z+.85)/1.15,(h.y-99.95)/1.75))<1.1){vec2 r=vec2((h.z+.85)*1.25,(h.y-100.05)*.95);float w=.06,o1=length(r*vec2(1.,.72))-.78,o2=length((r-vec2(.05,.05))*vec2(1.,.72))-.56,bowl=length((r-vec2(.16,-.38))*vec2(1.15,.85))-.4;
    c*=mix(vec3(1.),vec3(.62,.42,.4),.75*smoothstep(w,-w,max(o1,-o2))*smoothstep(-1.1,-.3,r.y));c*=mix(vec3(1.),vec3(.4,.22,.21),.85*smoothstep(.1,-.1,bowl));}
   if(h.z>0.){
   float big=smoothstep(.13,.05,px),fine=smoothstep(.09,.03,px); /* big: 1 close up, 0 when he is small */
   /* an edge at least a pixel wide whichever way the skin leans, so far brow and lashes stay smooth where the face turns away */
   float pxs=px*.6+.45*min(fwidth(ax),.12);
   #define ED(d,s) smoothstep(max(s,px*.6),-max(s,px*.6),d)
   #define EX(d,s) smoothstep(max(s,pxs),-max(s,pxs),d)
   vec2 e=vec2(ax-EYE.x,h.y-EYE.y);e.y-=e.x*.115;float up=lidUp(e.x),dn=lidDn(e.x);
   /* skin: three soft zones, light and golden above, rosy across the middle, cooler round the jaw */
   c*=mix(vec3(1.),vec3(1.02,.91,.89),.45*smoothstep(1.7,.1,length(vec2(ax-2.9,(h.y-98.8)*1.15)))+.5*smoothstep(1.,.1,length(vec2(h.x,(h.y-98.7)*.9))));
   c*=mix(vec3(1.),vec3(1.03,1.02,.98),smoothstep(102.,104.,h.y));c*=mix(vec3(1.),vec3(.94,.97,1.03),smoothstep(98.2,96.2,h.y+.25*ax));
   /* cheekbone: under a line from the ear to the corner of the mouth the cheek turns away, one light plane with a drawn upper edge */
   {float u=clamp((ax-1.9)/2.1,0.,1.),b_=mix(97.55,99.5,u)+.25*u*(1.-u)*4.-h.y;c*=mix(vec3(1.),vec3(.84,.7,.68),smoothstep(-.1,.22,b_)*smoothstep(2.6,.4,b_)*smoothstep(.0,.6,u));}
   /* eye socket: one soft warm pool, darkest under the inner end of the brow */
   c*=mix(vec3(1.),vec3(.66,.46,.43),.8*smoothstep(1.,.2,length(vec2((e.x+.1)/1.7,(e.y-.42)/.72))));
   /* lid fold */
   {float fy=up+.25+.06*e.x,w=LW(.04)*(1.-.5*abs(e.x));c*=mix(vec3(1.),vec3(.42,.26,.25),ED(abs(e.y-fy)-w,.1)*smoothstep(1.15,.75,abs(e.x-.05))*mix(.35,1.,big));
    c*=mix(vec3(1.),vec3(1.16,1.1,1.08),ED(max(up-e.y,e.y-fy+.04),.04)*big*.6);}
   /* lips */
   float my=mouthY(h.x),lx=ax/1.62,dy=h.y-my,uT=.34*(1.-pow(min(lx,1.),1.7))+.07*bell(ax-.3,.24)-.02*bell(ax,.14),lT=.48*(1.-pow(min(ax/1.47,1.),2.3));
   lipM=dy>0.?ED(dy-uT,.05):ED(-dy-lT,.07);lipM*=smoothstep(1.64,1.42,ax);
   c=mix(c,skin*mix(dy>0.?vec3(.4,.19,.18):vec3(.8,.42,.4),dy>0.?vec3(.55,.3,.29):vec3(.86,.5,.47),big),lipM*.9);
   c=mix(c,skin*vec3(.16,.06,.06),ED(abs(dy)-LW(.045*(1.-.75*lx*lx)+.02*bell(ax,.35)),.03)*smoothstep(1.7,1.2,ax)*.88);
   /* nostrils */
   c=mix(c,skin*vec3(.13,.055,.055),ED(length(vec2((ax-.33)/.15,(h.z-4.84)/.25))-1.,.35)*smoothstep(98.8,98.64,h.y)*smoothstep(98.,98.2,h.y)*.6);
   /* a breath of the fold from nose to mouth corner */
   {float u=clamp((98.55-h.y)/1.6,0.,1.);c*=mix(vec3(1.),vec3(.8,.62,.6),.55*bell(ax-1.08-.62*u-.1*u*u,.13)*smoothstep(0.,.25,u)*smoothstep(1.,.55,u));}
   /* the soft pocket of shade under the lower lip */
   {float u=ax/.95;c*=mix(vec3(1.),vec3(.5,.34,.35),.72*smoothstep(.16,-.1,abs(h.y-96.+.1*u*u)-.15*(1.-u*u)));}
   /* ear: the fold inside the rim, then the bowl */
   /* whiskers: one even cool tone with a soft edge; a beard is hair */
   float ln=mix(.5,ns(vec3(h.x*9.+h.y,h.y*2.4,h.z*7.)),fine),hairy=mix(.5,ns(vec3(h.x*11.,h.y*4.,h.z*11.)),fine);
   float soft=smoothstep(.75,-.9,whisk),full=face==1||face==3?smoothstep(.25,-.2,whisk+.2*(hairy-.5)):0.;
   if(face==0)c=mix(c,c*vec3(.88,.9,.95),soft*.4*(1.-lipM));
   else if(face==2)c=mix(c,c*mix(vec3(.25,.25,.28),vec3(.38,.41,.48),big),soft*(1.-lipM)*(.9+.22*fine*(ns(P*13.)-.5)));
   else c=mix(c,mix(hairc,skin*.15,.2)*(.4+.75*ln),full*(1.-lipM*.9));
   stub=face==1||face==3?full*(1.-lipM):soft*.5;
   /* brow: one tapered shape on the bone, its edge cut by a few hairs */
   {float t=(ax-.86)/2.75,by=101.57+.74*t-.69*t*t*t,bh=mix(.28,.31,smoothstep(0.,.3,t))*(1.-.86*smoothstep(.36,1.,t)),sl=ax*5.-(h.y-by)*mix(1.5,7.,clamp(t,0.,1.)),st_=mix(.5,ns(vec3(sl*1.5,h.y*1.3,side*3.)),fine);
    float bd=max(abs(h.y-by)-max(bh,px*.9),(t-1.)*2.75);bd=max(bd,(.1+.45*(h.y-by)+.5*(h.y-by)*(h.y-by)-t*2.75)*.85);float bm=EX(bd+.025*(.5-st_)*fine,mix(.05,.13,smoothstep(.05,-.25,h.y-by)))*mix(.78,1.,smoothstep(-.05,.28,t+.12*(st_-.5)));
    c=mix(c,mix(hairc*.55,skin*.1,.3)*(.7+.6*st_),bm*.95);stub=max(stub,bm);}
   /* the eye: follow the line of sight to the ball behind the lids */
   vec3 vl=normalize(transpose(HW)*v),o=vec3(h.x-EYE.x*side,h.y-EYE.y,h.z-EYE.z);float od=dot(o,vl),q2=EYER*EYER-dot(o,o)+od*od;
   float open_=min(up-e.y,e.y-dn),em=smoothstep(-pxs*.7,pxs*.7,open_)*step(abs(e.x),EYEW);
   if(em>0.){
    vec3 s=(o-vl*(od-sqrt(max(q2,0.))))/EYER;vec2 ga=vec2(clamp(vl.x*.3,-.16,.16),0.),g2=s.xy*EYER-ga-vec2(-.02*side,.04);float r=length(g2)/.475;
    vec3 wc=vec3(.47,.395,.345)*mix(.34,1.,smoothstep(.02,.22,skin.g))*mix(vec3(1.),vec3(.8,.58,.55),smoothstep(.5,1.1,abs(e.x)));
    float an=atan(g2.y,g2.x),fib=mix(.5,ns(vec3(an*6.,r*2.,side)),fine);
    vec3 ic=irisc*vec3(1.05,.66,.56)*(.3+.4*fib*smoothstep(.35,.7,r)+1.*smoothstep(.25,-.7,g2.y/.5)*smoothstep(1.,.55,r)*smoothstep(.3,.6,r));ic*=mix(1.,.18,smoothstep(.7,.98,r));ic=mix(ic,vec3(.004),smoothstep(.47,.4,r));
    vec3 ec=mix(wc,ic,smoothstep(1.03+pxs,.95-pxs,r));
    ec*=mix(vec3(.2,.16,.17),vec3(1.),smoothstep(.0,.3,up-e.y)); /* shade from lid and lashes */
    float cl_=smoothstep(.1+pxs*.4,.06-pxs*.4,length(g2-vec2(-.14,.13)))*smoothstep(.9,.75,abs(vl.x));ec=mix(ec,vec3(1.1),cl_);ec+=vec3(.2,.24,.24)*smoothstep(.16,.02,length(g2-vec2(.15,-.18)))*big*.3;
    c=mix(c,ec,em);eyeR=em;eyeM=1.;stub*=1.-em;
   }
   /* lashes: a strong dark line, thin at the nose, thick and lifted at the outer corner. Below: only a soft edge */
   float tk=mix(.03,.13,smoothstep(-1.1,.5,e.x))*mix(1.,.55,smoothstep(.75,1.25,e.x)),ly=abs(e.x)<EYEW?up:0.;ly+=.04*max(e.x-1.,0.);
   c=mix(c,vec3(.014,.007,.006),EX(max(abs(e.y-ly-LW(tk)*.45)-LW(tk)*smoothstep(1.3,1.05,e.x),max(-e.x-1.14,e.x-1.28)),.04)*mix(.7,.96,smoothstep(-1.1,-.6,e.x)));
   c*=mix(vec3(1.),vec3(.42,.24,.22),ED(abs(e.y-dn+.01)-LW(.022),.04)*smoothstep(-1.1,-.2,e.x)*smoothstep(1.2,1.,e.x)*mix(.3,.8,big));
   c*=mix(vec3(1.),vec3(.8,.62,.6),.5*bell(e.y-dn+.3+.05*e.x,.1)*smoothstep(1.1,.2,abs(e.x+.15))*big);
   }}
 }
 if(m==0&&!head&&P.y>70.&&P.y<82.&&n.z>.2){float nd=length(vec2((abs(P.x)-7.9),(P.y-76.6)));c=mix(c,c*vec3(.62,.42,.4),smoothstep(.78,.4,nd)*(st==1?0.:.8));if(st==1)c=mix(c,skin*vec3(.7,.45,.42),aa(nd-.6));}
 if(m==0&&!head&&P.z>0.){float nv=length(vec2(P.x*1.5,(P.y-65.1)));c*=1.-.6*smoothstep(.7,.2,nv)*step(P.y,68.);}
