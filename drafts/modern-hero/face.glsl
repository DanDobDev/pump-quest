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
   /* ---- real: tints on sculpted features ---- */
   if(h.z>0.){
   float hairy=ns(P*vec3(9,3,9)),bh=ns(vec3(ax*6.-h.y*4.,h.y*3.+ax,side*3.)),k=st==0?1.:0.;
   float br=min(seg(q,vec2(.95,101.95),vec2(2.6,102.4),.36,.3),seg(q,vec2(2.6,102.4),vec2(3.75,101.95),.3,.08));
   c=mix(c,hairc*(.5+.35*bh*k),smoothstep(.1+.08*k,-.1-.06*k,br+k*.22*(bh-.5)));if(br<0.)spec=.1;
   /* lips */
   float my=96.56+.05*h.x+.17*h.x*h.x,lipU=max(h.y-my-.62*(1.-pow(ax/1.5,2.))-.06*smoothstep(.0,.35,ax)*smoothstep(.8,.35,ax),my-h.y),lipL=max(my-.56*(1.-pow(ax/1.4,2.))-h.y,h.y-my);
   c=mix(c,c*vec3(.72,.46,.45),smoothstep(.08,-.1,lipU));c=mix(c,c*vec3(.9,.6,.58),smoothstep(.08,-.1,lipL));if(min(lipU,lipL)<0.)rough=.3;
   c=mix(c,skin*.12,smoothstep(.05,-.04,max(abs(h.y-my)-LW(.045+.03*ax),ax-1.5)));
   /* lash line, following the lids in head.js */
   vec2 e=q-vec2(1.98,100.6);e.y-=e.x*.1;float t=1.-pow(e.x/1.3,2.),up=t<0.?0.:.68*sqrt(t);
   c=mix(c,vec3(.015,.008,.008),smoothstep(.06,-.06,max(abs(e.y-up-.06)-LW(.1),abs(e.x-.03)-1.35)));
   c=mix(c,c*vec3(1.08,.82,.78),smoothstep(1.8,.2,length(vec2(ax-3.,h.y-98.7)))*.25+smoothstep(1.2,.2,length(vec3(h.x,h.y-98.5,h.z-6.)))*.25);
   /* whiskers; clean shaven keeps a faint shadow */
   float soft=smoothstep(.35,-.35,whisk+k*.3*(hairy-.5)),full=smoothstep(.12,-.12,whisk+k*.25*(hairy-.5));
   if(face==0)c=mix(c,c*vec3(.8,.79,.82),soft*.35*k);else if(face==2)c=mix(c,mix(c*.6,hairc,.4),soft*(.55+.35*k*(ns(P*13.)-.5)));else c=mix(c,hairc*(k>.5?.5+.6*hairy:.9),full);
   if(face!=0)rough=.6;
   }}
 }
 if(m==0&&!head&&P.y>70.&&P.y<82.&&n.z>.2){float nd=length(vec2((abs(P.x)-7.9),(P.y-76.6)));c=mix(c,c*vec3(.62,.42,.4),smoothstep(1.,.55,nd)*(st==1?0.:.8));if(st==1)c=mix(c,skin*vec3(.7,.45,.42),aa(nd-.6));}
 if(m==0&&!head&&P.z>0.){float nv=length(vec2(P.x*1.5,(P.y-65.1)));c*=1.-.6*smoothstep(.7,.2,nv)*step(P.y,68.);}
 if(m==6){vec3 vd=normalize(eye-P);vec2 q=vec2(ax-1.98,h.y-100.6);if(h.x<0.)q.x=-q.x;q-=vec2(clamp((vd.x*cs-vd.z*sn)*.8,-.35,.35),.05);float r=length(q)/.68;
  c=vec3(.82,.81,.8);c=mix(c,irisc*(.9+1.5*r*r),smoothstep(1.06,.94,r));c=mix(c,vec3(.01),smoothstep(.46,.4,r)+smoothstep(.16,.0,abs(r-1.))*.7);c*=mix(.4,1.,smoothstep(.6,.1,h.y-100.6));c+=smoothstep(.19,.13,length(q-vec2(-.25,.24)))*1.2;rough=.15;spec=.5;}
