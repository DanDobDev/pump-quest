  float X_z=X.z;vec3 nn=n;if(head&&h.z>1.){float u=smoothstep(1.7,.6,length(vec2(ax-2.,(h.y-99.9)*1.1)));ao=mix(ao,1.,u*.75);shd*=1.-.6*u;X_z=mix(X_z,max(X_z,.8),u*.7);}float body=smoothstep(95.5,90.,h.y);bool sk=m==0||scalp>0.;
  /* hairline: from skin to hair over a short way at the front, a long fade up the sides of the short cut */
  float rootM=0.;if(cut<5&&(scalp>0.||m==0&&h.y>95.&&head)){vec2 rh=rootHair(h,ax,hairIn(h,ax),max(fwidth(h.y)+fwidth(h.z),1e-4),cut);
   c=mix(m==5?skin:c,mix(hairc,skin*.35,.18)*(.46+.3*rh.y),rh.x*(1.-eyeM));stub=max(stub,rh.x);rootM=rh.x;}
  float pxw=length(fwidth(P)),fd=smoothstep(.35,.08,pxw); /* fine detail fades out when he is small, or it would sparkle */
  float csh=(1.-X_z)*smoothstep(.95,.995,dot(l,wkey));shd=max(shd*.85,csh*.75);
  if(sk&&eyeR<.5)nn=normalize(n+.045*fd*(vec3(ns(P*7.),ns(P*7.+9.),ns(P*7.+17.))-.5)+.05*(vec3(ns(P*1.1),ns(P*1.1+9.),ns(P*1.1+17.))-.5));
  if(m==1||m==2||m==8){nn=normalize(n+.12*(vec3(ns(P*vec3(1.2,.5,1.2)),ns(P*.9+5.),ns(P+11.))-.5));c*=mix(1.,.92+.08*step(.5,fract((P.x+P.y)*3.)),fd);}
  nl=dot(nn,l);nh=max(dot(nn,hv),0.);float nv2=max(dot(nn,v),0.),lit1=1.-shd,occ=mix(1.,ao,.6);
  float fill=max(dot(nn,normalize(rt*.8+fw*.55+vec3(0.,.05,0.))),0.);
  /* key: warm white. fill: dim and cool from the other side. sky and ground: what is left in the shadows */
  /* painted: dabs of two sizes tilt the surface and shift its colour, so light falls in strokes and planes instead of smooth gradients */
  float face_w=head?1.:0.;float near_=smoothstep(.2,.07,pxw);vec3 d1=dab(P*vec3(1.,.6,1.)*mix(mix(.34,.55,near_),.95,face_w)),d2=dab(P*mix(1.3,2.6,face_w)+31.);vec3 dj=(d1-.5)*.62+(d2-.5)*.38;
  if(eyeR<.5){nn=normalize(nn+dj*mix(mix(.13,.18,near_),.18,face_w)*(1.-.6*lipM));nl=dot(nn,l);nh=max(dot(nn,hv),0.);nv2=max(dot(nn,v),0.);}
  vec3 kc=vec3(1.,.88,.72)*1.7,fc=mix(rimc,vec3(.5,.45,.8),.5)*.3,sky=mix(rimc,vec3(.55,.5,.85),.5)*.42,gnd=vec3(.30,.16,.17);
  vec3 amb=mix(gnd,sky,nn.y*.5+.5);
  vec3 r=reflect(-v,nn);float fz=pow(1.-nv2,5.);
  if(sk){
   float lum=dot(c,vec3(.3,.55,.15)),dk=smoothstep(.3,.05,lum);
   if(eyeR<.5){c=mix(vec3(lum),c,mix(.92,.82,dk))*mix(vec3(1.),vec3(1.,.985,1.03),1.-dk); /* real skin is less orange than a swatch */
    c*=mix(vec3(1.),vec3(1.03,.92,.9),(ns(P*.45)-.35)*.7);c*=1.+.07*fd*(ns(P*11.)-.5);
    c*=mix(vec3(1.),vec3(.74,.55,.5),crease*.8*skinM);}
   /* light spreads inside skin: red reaches furthest round the edge of a shadow */
   vec3 wr=vec3(.22,.08,.05)*(1.-eyeR),df=clamp((nl+wr)/(1.+wr),0.,1.);df=mix(df,df*df*(1.5-.5*df),sk?mix(.35,1.,body):.35); /* the body gets steeper light and shade than the face, so muscles read */
   {float q=dot(df,vec3(.3333))*lit1,e=.055;vec3 T=vec3(.14,.42,.72);float st4=.03+.27*smoothstep(T.x-e,T.x+e,q)+.34*smoothstep(T.y-e,T.y+e,q)+.3*smoothstep(T.z-e,T.z+e,q);df=mix(df,vec3(st4)/max(lit1,.25),mix(.62,.45,face_w)*(1.-eyeR));
    /* a hot red seam where light turns to shadow, cold violet beyond it */
    c*=mix(vec3(1.),vec3(1.1,.72,.64),bell(q-.17,.13)*mix(.7,.4,face_w)*(1.-eyeR));c*=mix(vec3(1.),vec3(.8,.78,1.12),smoothstep(.16,.02,q)*.75);
    c*=1.+(dj.x*vec3(.16,.05,-.04)+dj.y*vec3(-.05,.04,.16)+dj.z*.16)*(1.-eyeR)*mix(1.,.4,face_w);}
   vec3 sh3=pow(vec3(lit1),vec3(.8,1.,1.08)),aoc=pow(vec3(ao),mix(vec3(1.05,1.4,1.5),vec3(1.35,1.75,1.85),body));
   col=c*(df*sh3*kc*(1.+.12*body)*mix(vec3(1.),aoc,.8)+(fill*fc*mix(.9,.75,body)+amb*mix(.5,.4,body))*aoc);
   if(eyeR>.5){
    col=c*(kc*.55*(.35+.65*max(nl,0.))+amb*.7+fill*fc);
    vec2 q3=vec2(dot(r,rt),r.y);col+=vec3(1.,.97,.92)*1.5*smoothstep(.13,.07,length(q3-vec2(-.36,.40)))+.03*smoothstep(.2,.5,r.y);
   }else{
    /* two shines: a soft sheen everywhere, a tighter one on oily spots and lips */
    float oil=head?smoothstep(2.2,.4,length(vec2(h.x*1.2,h.y-99.5)))*.5+lipM*.8:0.;oil*=1.-stub;
    float g1=.5+.08*(ns(P*2.3)-.5),a1=g1*g1,k1=nh*nh*(a1*a1-1.)+1.,D1=a1*a1/(3.14*k1*k1),a2=.09,k2=nh*nh*(a2*a2-1.)+1.,D2=a2*a2/(3.14*k2*k2);
    float F=.028+.5*pow(1.-max(dot(hv,v),0.),5.),vis=.25/(.35+.65*nv2);
    col+=kc*(D1*mix(1.15,.8,dk)+D2*oil*.35)*F*vis*3.2*max(nl,0.)*lit1*occ*(1.-.9*stub);
    col+=sky*(.02+.28*fz)*smoothstep(-.2,.7,r.y)*aoc*(1.-.8*stub);
   }
  }
  /* ---- the face is lit like a painting: a few big shapes. The sculpted slope is eased towards a plain egg, so cheeks and forehead turn in one sweep; brow, nose and lips throw drawn shadows ---- */
  if(m==0||scalp>0.){float ear0=smoothstep(3.95,4.2,ax)*smoothstep(1.2,.95,length(vec2((h.z+.85)/1.15,(h.y-99.95)/1.75))),fw_=smoothstep(93.7,94.9,h.y+.35*max(h.z-1.,0.))*step(length(P.xz),11.);if(fw_>0.){
   mat3 WH=transpose(HW);vec3 lh=WH*l;lh.z=mix(mix(.36,lh.z,smoothstep(.1,.6,lh.z)),lh.z,smoothstep(0.,-2.5,h.z));lh=normalize(lh);vec3 vh=normalize(WH*v),N0=normalize(WH*n),eg=normalize(vec3(h.x/19.,(h.y-100.)/46.,(h.z+.4)/25.));
   float ear_=ear0,nose_=smoothstep(1.15,.7,ax)*smoothstep(98.1,98.5,h.y)*smoothstep(102.,101.4,h.y)*step(0.,h.z),eg_=mix(mix(.74,.97,smoothstep(1.2,.6,length(vec2(h.x/1.3,(h.y-95.75)/.6)))),.95,smoothstep(1.7,.7,length(vec2(ax-2.5,(h.y-98.9)*.8))))*(1.-ear_)*(1.-.5*nose_*smoothstep(0.,.3,abs(lh.x))-.25*nose_)*max(smoothstep(-.85,-.35,N0.y),smoothstep(1.2,.8,length(vec2(h.x/1.3,(h.y-95.8)/.5)))*smoothstep(3.,3.8,h.z))*(1.-.3*lipM);
   /* the side of the nose away from the light is one drawn plane, from the brow to the wing */
   float xe=mix(.78,.48,smoothstep(98.9,100.9,h.y)),sx=-h.x*sign(lh.x),nside=smoothstep(.12,.24,sx)*smoothstep(xe+.1,xe-.1,sx)*smoothstep(98.4,98.65,h.y)*smoothstep(101.9,101.,h.y)*smoothstep(0.,.13,abs(lh.x))*step(0.,h.z);
   eg_=mix(eg_,.9,max(scalp,smoothstep(2.6,3.3,ax)*smoothstep(99.8,101.,h.y)*(1.-ear_)));
   vec3 N1=normalize(mix(N0,eg,eg_)+(vec3(ns(h*1.6),ns(h*1.6+9.),ns(h*1.6+17.))-.5)*.05);
   float q=dot(N1,lh),th=ear_>.5||h.z<0.?1.:thrown(h+N0*.1,lh);th*=1.-nside*mix(.6,1.,smoothstep(.15,.35,abs(lh.x)));th*=mix(1.,smoothstep(.12,-.05,-sign(h.x)*lh.x),smoothstep(.8,-.2,h.z)*smoothstep(2.7,3.8,ax));
   /* brush strokes: short flat dabs that run down and out across the planes; they nudge the edge of the light and the colour a little */
   float stv=smoothstep(.2,.07,pxw)*(1.-eyeR)*(1.-lipM)*(1.-ear_);vec3 stk=(dab(vec3((h.x*.8+h.y*.45*sign(h.x))*1.5,(h.y*.85-ax*.5)*.62,h.z*.9)+3.)-.5)*stv;q+=.03*stk.x;
   float e1=mix(max(mix(.05,.12,nose_),pxw*.5),.3,max(ear_,.8*max(smoothstep(1.6,-.4,h.z)*smoothstep(98.,97.,h.y),smoothstep(-.3,-.8,N0.y)*step(h.y,96.)))),lt=smoothstep(.1-e1,.1+e1,q)*th,mid_=smoothstep(.34,.6,q)*th,hi_=smoothstep(.78,.97,q)*th;
   /* the hair shades the brow a little, so the hairline sits in the picture */
   if(cut<5&&h.z>.8)c*=mix(vec3(1.),vec3(.60,.40,.35),.7*smoothstep(-.9,.1,hairIn(h,ax))*smoothstep(1.1,2.4,h.z)*(1.-rootM));
   vec3 A=c,warm=vec3(1.,.87,.72)*1.7;
   float sky_=.5+.5*N1.y,bnc=max(dot(N1,normalize(vec3(.75*sign(-lh.x+1e-4),-.25,.35))),0.);
   vec3 sh_=mix(vec3(.30,.17,.19),vec3(.34,.30,.44),sky_)*.95+vec3(.10,.10,.17)*bnc;      /* shadow: cool above, warm below, a little bounce at the far edge */
   vec3 co_=sh_+warm*(.44*lt*mix(vec3(1.06,.93,.88),vec3(1.),mid_)+.34*mid_+.12*hi_);
   co_*=mix(vec3(1.),vec3(1.12,.74,.66),bell(smoothstep(.1-e1*2.,.1+e1*3.,q)*th-.45,.3)*.6);               /* warm seam at the edge of the shadow */
   co_*=mix(1.,mix(.45,1.,ao),max(ear_,smoothstep(0.,-.5,N0.y)*.4));
   co_*=1.+.45*smoothstep(-.15,-.7,N0.y)*smoothstep(1.3,.9,ax)*smoothstep(97.9,98.2,h.y)*step(h.y,99.5); /* light thrown back up under the nose */
   co_*=1.+.075*stk.y+vec3(.035,0.,-.05)*stk.z;
   vec3 cf=A*co_;
   if(eyeR<.5&&stub<.9){ /* painted lights: bridge and tip of the nose, lower lip, cheekbone */
    vec2 f=h.xy;float sd=sign(lh.x);float hlt=.45*smoothstep(.2,.04,length((f-vec2(.09*sd,99.14))*vec2(1.,.9)))*smoothstep(5.2,5.45,h.z)+.25*smoothstep(.1,.02,abs(h.x-.07*sd))*smoothstep(99.3,99.8,h.y)*smoothstep(101.2,100.6,h.y)+.3*lipM*smoothstep(.13,.03,abs(h.y-96.4))*smoothstep(.62,.2,abs(h.x-.12*sd));
    hlt+=.2*smoothstep(1.,.1,length(vec2(ax-2.75+(h.y-99.35)*.5,(h.y-99.35)*2.4)))*mid_+.1*smoothstep(1.3,.2,length(vec2(h.x-.5*sd,(h.y-103.2)*.9)));
    cf+=vec3(1.,.9,.78)*.5*hlt*step(0.,h.z)*th*dot(A,vec3(.4,.5,.1))*2.;}
   cf+=vec3(.62,.44,.36)*(.03*mid_+.07*hi_+.02*sky_)*smoothstep(.3,.05,dot(skin,vec3(.3,.55,.15)))*min(dot(A,vec3(1.))/dot(skin,vec3(1.)),1.)*(1.-stub)*(1.-eyeR); /* dark skin shows more sheen */
   if(eyeR>0.)cf=mix(cf,A*mix(vec3(.74,.70,.74),vec3(1.5,1.42,1.3),mix(.12,1.,lt)),eyeR);
   col=mix(col,cf,fw_);}
   /* under the jaw the neck falls into shade on both sides, so the jaw line always reads */
   if(h.y>90.&&length(P.xz)<11.){float jt2=smoothstep(-1.1,3.9,h.z),jl=mix(96.5,94.05,jt2*(.65+.35*jt2));col*=mix(vec3(1.),vec3(.64,.50,.52),smoothstep(.1,-.2,h.y-jl)*smoothstep(-3.2,-.3,h.y-jl)*smoothstep(-1.8,.3,h.z)*(1.-ear0));}}
  if(m==5&&scalp<1.){
   vec3 under=col,c=hairc;
   /* strands run in planes that fan round a line from the face to the nape, so they sweep back over the top and down behind */
   vec3 ha=vec3(0.,-.64,-.77),hp=h-vec3(0.,96.4,0.);hp-=ha*dot(hp,ha);vec3 nH=normalize(transpose(HW)*n);
   float al=dot(h-vec3(0.,96.4,0.),ha),u=atan(hp.x,dot(hp,vec3(0.,.77,-.64)));u+=.07*(ns(h*.45)-.5)+.02*(ns(h*1.1)-.5);
   vec3 gu=normalize(cross(ha,hp));float ok=1.;
   /* on a lock, the strand worked out with the mesh, so they follow its curve */
   float sc=u*5.5,lk=cv==0.?0.:smoothstep(2.69,2.6,cv);
   if(lk>.5){vec3 dx=dFdx(h),dy=dFdy(h),gn=cross(dx,dy);vec3 g=(cross(dy,gn)*dFdx(cv)+cross(gn,dx)*dFdy(cv))/max(dot(gn,gn),1e-20);g-=nH*dot(g,nH);float gl=length(g);
    ok=smoothstep(.2,.5,gl)*smoothstep(2.6,1.7,gl)*smoothstep(.25,.9,seam_);gu=normalize(mix(gu*(dot(gu,g)<0.?-1.:1.),g/max(gl,1e-4),.7*ok));sc=cv;} /* steeper than that is the seam between two locks: no strands there */
   float rr=length(hp),pu=max(fwidth(h.x)+fwidth(h.y),1e-4); /* one pixel, in head units */
   float s1=mix(.5,ns(vec3(sc*7.5,h.y*.22,h.z*.22)),smoothstep(.2,.05,pu)),s2=mix(.5,ns(vec3(sc*19.,h.y*.3+9.,h.z*.3)),smoothstep(.1,.025,pu)),s3=ns(vec3(u*14.,h.y*.12+5.,h.z*.12));
   if(cut==1){s1=mix(.5,ns(h*vec3(9.,7.,9.)),smoothstep(.12,.03,pu));s2=s1;s3=.5;}
   float s=s1*.42+s2*.33+s3*.25;s1=mix(.5,s1,ok);s2=mix(.5,s2,ok);s=mix(.3,clamp((s-.5)*1.15+.5,0.,1.),ok);
   vec3 bn=normalize(nH+gu*((s1-.5)*.8+(s2-.5)*.9+(s3-.5)*.35)*(cut==1?.4:1.)),T=normalize(HW*cross(gu,nH)),nw=normalize(HW*bn);
   if(Q>.6)ao=max(ao,.85*smoothstep(.62,.9,Q));float aoh=mix(.3,1.,ao),root=smoothstep(.25,.95,ao);c=mix(vec3(dot(hairc,vec3(.3,.55,.15))),hairc,.8)*mix(vec3(.74,.70,.67),vec3(1.08),smoothstep(.2,.8,s))*mix(.5,1.,root)*mix(.62,1.,smoothstep(.0,.7,seam_));
   float hl=dot(nw,l),wd=clamp((hl+.35)/1.35,0.,1.),TL=dot(T,l),sl=sqrt(max(1.-TL*TL,0.));
   vec3 T1=normalize(T+n*(.10+(s-.5)*.45)),T2=normalize(T+n*(-.16+(s-.5)*.6));float h1_=dot(T1,hv),h2_=dot(T2,hv),k1=pow(sqrt(max(1.-h1_*h1_,0.)),90.),k2=pow(sqrt(max(1.-h2_*h2_,0.)),22.),face_=smoothstep(-.1,.5,dot(n,l));
   col=c*(kc*.85*mix(wd*wd,sl*wd,.35)*lit1*occ+(max(dot(nw,normalize(rt*.8+fw*.55)),0.)*fc+amb*.95)*aoh*mix(aoh,1.,.3));
   float mt=1.-.8*scalp;col+=kc*face_*lit1*ao*mt*(k1*.022*vec3(1.,.95,.9)*(.4+1.2*s)+k2*.32*(hairc*vec3(1.1,1.,.85)+.012)*(.3+1.4*s));
   col=mix(col,under,scalp);
  }else if(!sk){
   if(!metal&&m>5){float L=dot(c,vec3(.3,.55,.15));c=mix(vec3(L),c,.8)*mix(vec3(.8,.76,.72),vec3(.62),smoothstep(.35,.0,L));}
   float df=max(nl,0.);{float q=df;df=mix(q,.05+.3*smoothstep(.1,.2,q)+.35*smoothstep(.4,.52,q)+.3*smoothstep(.72,.84,q),.6);}c*=1.+dj.x*vec3(.2,.08,0.)+dj.z*.28+dj.y*vec3(-.05,.02,.18);float a1=rough*rough,k1=nh*nh*(a1*a1-1.)+1.,D1=a1*a1/(3.14*k1*k1);
   col=c*(kc*.95*df*lit1*occ+(fill*fc+amb*.75)*ao*ao)+kc*min(D1,6.)*spec*.09*df*lit1*occ+sky*fz*.12*spec*occ;
  }
  float rk=(smoothstep(.25,.5,rim+dj.x*.25)*1.5+smoothstep(.35,.6,rim2+dj.y*.25)*.3)*(eyeR>.5?0.:1.);col+=rk*mix(rimc,vec3(.2,.75,1.),.6)*(c*.45+.05)*(m==5?.1:m==0&&h.y>93.9&&length(P.xz)<11.?.0:1.);
  if(metal){vec2 q=vec2(dot(r,rt),r.y); /* a made-up studio: dark floor, bright horizon, two soft boxes */
   float env=.17+.5*smoothstep(-.15,.05,q.y)*smoothstep(.5,.1,q.y)+.25*smoothstep(.4,1.,q.y)+2.2*smoothstep(.14,.06,abs(q.x+.45))*smoothstep(-.2,.1,q.y)+1.2*smoothstep(.09,.03,abs(q.x-.62));
   c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.8)*vec3(.74,.68,.62);env=mix(env,.1+.3*smoothstep(.3,.4,env)+.5*smoothstep(.7,.85,env)+1.4*smoothstep(1.4,1.7,env),.6);
   col=c*(env*1.5*mix(vec3(1.),rimc*1.6,.08)+max(nl,0.)*.25*lit1)*mix(1.,ao,.8)+rimc*rk*.5;}
  /* film-like shoulder, half on brightness and half per colour, so bright skin neither bleaches nor turns orange */
  {float L=dot(col,vec3(.3,.55,.15))+1e-5;vec3 a=col,t1=(a*(2.51*a+.03))/(a*(2.43*a+.59)+.14);float t2=(L*(2.51*L+.03))/(L*(2.43*L+.59)+.14);col=clamp(mix(t1,min(col*t2/L,1.),.45),0.,1.);}
