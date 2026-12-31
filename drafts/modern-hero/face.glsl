/* The face, eyes and skin marks. st: 0 real, 1 anime, 3 comic. h = head-local position, ax = |h.x|, c = colour so far */
 if(m==0&&head&&h.z>0.){
  if(st==1){
   /* anime face, painted on */
   vec2 q=vec2(ax,h.y);float side=h.x>0.?1.:-1.;
   vec2 e=q-vec2(2.02,99.75);e.y-=e.x*.13;
   float top=.78-.34*pow(abs(e.x+.1)/1.25,2.2),bot=-.62+.3*pow(abs(e.x)/1.15,2.);
   float eyeD=max(max(e.y-top,bot-e.y),abs(e.x)-1.2);
   vec3 white=vec3(.95,.97,1.);vec2 ir=vec2((e.x*side-.05+0.)*1.12,e.y-.04);float iD=length(ir*vec2(1.18,.92))-.72;
   vec3 ic=mix(irisc*.28,irisc*1.35,smoothstep(.55,-.6,e.y));ic=mix(ic,irisc*.12,aa(abs(iD+.04)-.07));ic=mix(ic,vec3(.01,.01,.02),aa(length(ir*vec2(1.3,.95))-.3));
   ic=mix(ic,vec3(1),aa(length(e*vec2(side,1.)-vec2(-.26,.36))-.2));ic=mix(ic,vec3(1),aa(length(e*vec2(side,1.)-vec2(.3,-.32))-.1));
   vec3 ey=mix(white*mix(.62,1.,smoothstep(.75,.25,e.y)),ic,aa(iD));c=mix(c,ey,aa(eyeD));
   float lash=max(abs(e.y-top-.06)-.15*(1.-.25*(1.3-e.x)),abs(e.x-.08)-1.38);c=mix(c,vec3(.02,.012,.02),aa(lash));
   c=mix(c,vec3(.02,.012,.02),aa(seg(e,vec2(1.2,.34),vec2(1.52,.72),.12,.02)));c=mix(c,skin*.3,aa(max(abs(e.y-bot+.02)-.045,abs(e.x-.35)-.62)));
   c=mix(c,skin*.4,aa(max(abs(e.y-top-.42)-.035,abs(e.x-.1)-1.)));
   c=mix(c,hairc*.35,aa(seg(q,vec2(.72,101.35),vec2(3.35,102.05),.3,.1)));
   if(face==1){float jb=h.y-(97.35-.35*cos(h.x*1.9)+smoothstep(2.6,3.9,ax)*3.);c=mix(c,hairc,aa(max(max(jb,94.35-h.y),-(length(vec2(h.x*.62,h.y-96.35))-.62))));}
   c=mix(c,skin*skin*.35,aa(seg(vec2(h.x,h.y),vec2(-.85,96.55),vec2(1.05,96.72),.06,.09)));c=mix(c,skin*.42,aa(seg(vec2(h.x,h.y),vec2(-.35,95.95),vec2(.35,95.95),.03,.03)));
   c=mix(c,skin*.42,aa(seg(vec2(h.x,h.y),vec2(.18,97.95),vec2(-.28,97.9),.05,.02)));
  }else{
   float br=seg(vec2(ax,h.y),vec2(.75,102.1),vec2(2.5,102.62),st==2?.5:.36,st==2?.42:.3),b2=seg(vec2(ax,h.y),vec2(2.5,102.62),vec2(3.65,102.05),st==2?.42:.3,.1);
   float bm=smoothstep(.12,-.16,min(br,b2)+(st!=2?.22*(ns(P*vec3(7,3,7))-.5):0.));c=mix(c,hairc*.6,bm*(st==0?.85:1.));if(bm>.5)spec=.1;
   float lp=smoothstep(.12,-.15,length(vec2(h.x/1.5,(h.y-96.66)/.62))-1.);c=mix(c,skin*.22,smoothstep(.16,.02,seg(vec2(ax,h.y),vec2(0.,96.66),vec2(1.45,96.72),.02,.0)));c=mix(c,c*vec3(.86,.55,.52),lp*(st==0?.75:.6));
   float bd=smoothstep(98.8,96.6,h.y+ax*-.12)*smoothstep(1.,1.5,length(vec2(h.x/1.7,(h.y-96.6)/.9)))*smoothstep(1.,3.,h.z)*smoothstep(93.6,95.,h.y);if(st==0)c=mix(c,c*vec3(.62,.6,.62),bd*(.55+.3*ns(P*9.)));else c=mix(c,c*vec3(.8,.78,.8),bd*.7);if(face==1)c=mix(c,hairc*(.55+.5*ns(P*vec3(8,3,8))),smoothstep(.15,.45,bd));
   float lashd=length(vec2((ax-1.95)/1.25,(h.y-100.75)/.62))-1.;c*=mix(1.,.55,smoothstep(.45,.0,abs(lashd))*.8);
   c=mix(c,c*vec3(1.08,.82,.78),smoothstep(1.8,.2,length(vec2(ax-3.,h.y-98.9)))*.25+smoothstep(1.4,.2,length(vec3(h.x,h.y-98.6,h.z-6.)))*.3);
  }}
 if(m==0&&!head&&P.y>70.&&P.y<82.&&n.z>.2){float nd=length(vec2((abs(P.x)-7.9),(P.y-76.6)));c=mix(c,c*vec3(.62,.42,.4),smoothstep(1.,.55,nd)*(st==1?0.:.8));if(st==1)c=mix(c,skin*vec3(.7,.45,.42),aa(nd-.6));}
 if(m==0&&!head&&P.z>0.){float nv=length(vec2(P.x*1.5,(P.y-65.1)));c*=1.-.6*smoothstep(.7,.2,nv)*step(P.y,68.);}
 if(m==6){vec3 ce=vec3(1.95,100.72,2.95);vec2 q=vec2(ax-1.95,h.y-100.72);if(h.x<0.)q.x=-q.x;q.x-=.0;float r=length(q-vec2(-.12,0.))/(st==2?.68:.56);
  c=vec3(.8,.79,.78);c=mix(c,irisc*(.35+.9*r),smoothstep(1.06,.94,r));c=mix(c,vec3(.01),smoothstep(.5,.4,r)+smoothstep(.12,.0,abs(r-1.))*.6);c*=mix(.35,1.,smoothstep(.62,.05,q.y));c+=smoothstep(.16,.1,length(q-vec2(-.3,.22)))*1.2;rough=.15;spec=.5;}
