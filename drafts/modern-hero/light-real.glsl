  vec3 nn=n,vv=v;bool sk=m==0;
  float pxw=length(fwidth(P)),fd=smoothstep(.35,.08,pxw); /* fine detail fades out when he is small, or it would sparkle */
  float csh=(1.-X.z)*smoothstep(.95,.995,dot(l,wkey));shd=max(shd*.85,csh*.75);
  if(sk&&eyeR<.5)nn=normalize(n+.045*fd*(vec3(ns(P*7.),ns(P*7.+9.),ns(P*7.+17.))-.5)+.05*(vec3(ns(P*1.1),ns(P*1.1+9.),ns(P*1.1+17.))-.5));
  if(m==1||m==2||m==8){nn=normalize(n+.12*(vec3(ns(P*vec3(1.2,.5,1.2)),ns(P*.9+5.),ns(P+11.))-.5));c*=mix(1.,.92+.08*step(.5,fract((P.x+P.y)*3.)),fd);}
  nl=dot(nn,l);nh=max(dot(nn,hv),0.);float nv2=max(dot(nn,v),0.),lit1=1.-shd,occ=mix(1.,ao,.6);
  float fill=max(dot(nn,normalize(rt*.8+fw*.55+vec3(0.,.05,0.))),0.);
  /* key: warm white. fill: dim and cool from the other side. sky and ground: what is left in the shadows */
  vec3 kc=vec3(1.,.95,.88)*1.5,fc=mix(rimc,vec3(1.),.45)*.34,sky=mix(rimc,vec3(1.),.55)*.5,gnd=vec3(.30,.22,.19);
  vec3 amb=mix(gnd,sky,nn.y*.5+.5);
  vec3 r=reflect(-v,nn);float fz=pow(1.-nv2,5.);
  if(sk){
   float lum=dot(c,vec3(.3,.55,.15)),dk=smoothstep(.3,.05,lum);
   if(eyeR<.5){c=mix(vec3(lum),c,mix(.98,.84,dk))*mix(vec3(1.),vec3(1.,.985,1.03),1.-dk); /* real skin is less orange than a swatch */
    c*=mix(vec3(1.),vec3(1.03,.92,.9),(ns(P*.45)-.35)*.7);c*=1.+.07*fd*(ns(P*11.)-.5);
    c*=mix(vec3(1.),vec3(.84,.7,.66),crease*.62);}
   /* light spreads inside skin: red reaches furthest round the edge of a shadow */
   vec3 wr=vec3(.30,.13,.09)*(1.-eyeR),df=clamp((nl+wr)/(1.+wr),0.,1.);df=df*df*(1.4-.4*df)*.45+df*.55;
   vec3 sh3=pow(vec3(lit1),vec3(.8,1.,1.08)),aoc=pow(vec3(ao),vec3(1.05,1.45,1.55));
   col=c*(df*sh3*kc*mix(vec3(1.),aoc,.78)+(fill*fc*.9+amb*.5)*aoc);
   if(eyeR>.5){
    col=c*(kc*.55*(.35+.65*max(nl,0.))+amb*.7+fill*fc);
    vec2 q3=vec2(dot(r,rt),r.y);col+=vec3(1.,.97,.92)*1.5*smoothstep(.13,.07,length(q3-vec2(-.36,.40)))+.03*smoothstep(.2,.5,r.y);
   }else{
    /* two shines: a soft sheen everywhere, a tighter one on oily spots and lips */
    float oil=head?smoothstep(2.2,.4,length(vec2(h.x*1.2,h.y-99.5)))*.5+lipM*.8:0.;oil*=1.-stub;
    float g1=.5+.08*(ns(P*2.3)-.5),a1=g1*g1,k1=nh*nh*(a1*a1-1.)+1.,D1=a1*a1/(3.14*k1*k1),a2=.09,k2=nh*nh*(a2*a2-1.)+1.,D2=a2*a2/(3.14*k2*k2);
    float F=.028+.5*pow(1.-max(dot(hv,v),0.),5.),vis=.25/(.35+.65*nv2);
    col+=kc*(D1*.95+D2*oil*.35)*F*vis*3.2*max(nl,0.)*lit1*occ*(1.-.75*stub);
    col+=sky*(.02+.28*fz)*smoothstep(-.2,.7,r.y)*aoc*(1.-.6*stub);
   }
  }else if(m==5){
   /* strands run in planes that fan round a line from the face to the nape, so they sweep back over the top and down behind */
   vec3 ha=vec3(0.,-.64,-.77),hp=h-vec3(0.,96.4,0.);hp-=ha*dot(hp,ha);vec3 nH=normalize(transpose(HW)*n);
   float al=dot(h-vec3(0.,96.4,0.),ha),u=atan(hp.x,dot(hp,vec3(0.,.77,-.64)));u+=.07*(ns(h*.45)-.5)+.02*(ns(h*1.1)-.5);
   vec3 gu=normalize(cross(ha,hp));
   /* on a lock, the strand worked out with the mesh, so they follow its curve */
   float sc=u*5.5,lk=cv==0.?0.:smoothstep(3.95,3.5,cv);
   if(lk>.5){vec3 dx=dFdx(h),dy=dFdy(h),gn=cross(dx,dy);vec3 g=(cross(dy,gn)*dFdx(cv)+cross(gn,dx)*dFdy(cv))/max(dot(gn,gn),1e-20);g-=nH*dot(g,nH);float gl=length(g);
    if(gl>.3&&gl<2.6){gu=normalize(mix(gu*(dot(gu,g)<0.?-1.:1.),g/gl,.7));sc=cv;}} /* steeper than that is the seam between two locks */
   float rr=length(hp),pu=max(fwidth(h.x)+fwidth(h.y),1e-4); /* one pixel, in head units */
   float s1=mix(.5,ns(vec3(sc*7.5,h.y*.22,h.z*.22)),smoothstep(.2,.05,pu)),s2=mix(.5,ns(vec3(sc*19.,h.y*.3+9.,h.z*.3)),smoothstep(.1,.025,pu)),s3=ns(vec3(u*14.,h.y*.12+5.,h.z*.12));
   if(cut==1){s1=mix(.5,ns(h*vec3(9.,7.,9.)),smoothstep(.12,.03,pu));s2=s1;s3=.5;}
   float s=s1*.42+s2*.33+s3*.25;s=clamp((s-.5)*1.45+.5,0.,1.);
   vec3 bn=normalize(nH+gu*((s1-.5)*.8+(s2-.5)*.9+(s3-.5)*.35)*(cut==1?.4:1.)),T=normalize(HW*cross(gu,nH)),nw=normalize(HW*bn);
   float aoh=mix(.3,1.,ao),root=smoothstep(.25,.95,ao);c=mix(vec3(dot(hairc,vec3(.3,.55,.15))),hairc,.8)*mix(vec3(.55,.49,.45),vec3(1.1),smoothstep(.2,.8,s))*mix(.5,1.,root);
   /* the hairline (same shape as line() in hair.js) thins out to skin; short cuts fade up the sides */
   float ed=h.y-(h.z<-1.6?mix(95.8,101.6,smoothstep(-4.6,-1.6,h.z)):h.z<1.5?mix(101.6,99.3,smoothstep(.2,1.5,h.z)):mix(99.3,104.6+.55*smoothstep(.5,2.4,ax)-1.2*clamp((ax-3.3)/1.2,0.,1.),smoothstep(1.5,3.,h.z)));
   float fh=cut==0||cut==1?mix(4.2,.7,smoothstep(1.2,2.6,h.z)):.5,flush=smoothstep(1.26,1.13,length((h-vec3(0.,102.7,-.8))/vec3(4.75,5.,5.75)));if(cut<2)flush=max(flush,smoothstep(103.4,101.6,h.y)*smoothstep(3.,2.,h.z));float fade=smoothstep(fh,-.1,ed)*(.9-.35*(s-.5));if(cut==1)fade=max(fade,.22+.25*s);if(cut==0){float fy=mix(96.2,101.7,smoothstep(-7.,-1.2,h.z));fade=mix(smoothstep(fy+4.6,fy-.6,h.y)*(.92-.3*(s-.5)),fade,smoothstep(.2,1.6,h.z));}fade=max(fade,smoothstep(.45,.05,ed)*(cut==1?1.:smoothstep(3.,1.8,h.z)))*flush;if(cut!=1)fade*=smoothstep(3.,1.8,h.z); /* only hair that lies on the skull */
   c=mix(c,mix(hairc,skin,mix(.6,.95,smoothstep(.5,.1,ed)*smoothstep(3.,1.5,h.z)))*.85,fade);
   float hl=dot(nw,l),wd=clamp((hl+.35)/1.35,0.,1.),TL=dot(T,l),sl=sqrt(max(1.-TL*TL,0.));
   vec3 T1=normalize(T+n*(.10+(s-.5)*.45)),T2=normalize(T+n*(-.16+(s-.5)*.6));float h1_=dot(T1,hv),h2_=dot(T2,hv),k1=pow(sqrt(max(1.-h1_*h1_,0.)),90.),k2=pow(sqrt(max(1.-h2_*h2_,0.)),22.),face_=smoothstep(-.1,.5,dot(n,l));
   col=c*(kc*.85*mix(wd*wd,sl*wd,.35)*lit1*occ+(max(dot(nw,normalize(rt*.8+fw*.55)),0.)*fc+amb*.7)*aoh*aoh);
   float mt=(cut==1?.25:1.)*(1.-.8*fade);col+=kc*face_*lit1*ao*mt*(k1*.022*vec3(1.,.95,.9)*(.4+1.2*s)+k2*.24*(hairc+.015)*(.3+1.4*s));
  }else{
   float df=max(nl,0.),a1=rough*rough,k1=nh*nh*(a1*a1-1.)+1.,D1=a1*a1/(3.14*k1*k1);
   col=c*(kc*.95*df*lit1*occ+(fill*fc+amb*.75)*ao*ao)+kc*min(D1,6.)*spec*.09*df*lit1*occ+sky*fz*.12*spec*occ;
  }
  float rk=(pow(rim,1.8)*1.25+pow(rim2,2.)*.35)*(eyeR>.5?0.:1.);col+=rk*mix(rimc,vec3(1.),.25)*(c*.75+.07)*(m==5?.55:1.);
  if(metal){vec2 q=vec2(dot(r,rt),r.y); /* a made-up studio: dark floor, bright horizon, two soft boxes */
   float env=.17+.5*smoothstep(-.15,.05,q.y)*smoothstep(.5,.1,q.y)+.25*smoothstep(.4,1.,q.y)+2.2*smoothstep(.14,.06,abs(q.x+.45))*smoothstep(-.2,.1,q.y)+1.2*smoothstep(.09,.03,abs(q.x-.62));
   col=c*(env*1.5*mix(vec3(1.),rimc*1.6,.08)+max(nl,0.)*.25*lit1)*mix(1.,ao,.8)+rimc*rk*.5;}
  /* film-like shoulder, half on brightness and half per colour, so bright skin neither bleaches nor turns orange */
  {float L=dot(col,vec3(.3,.55,.15))+1e-5;vec3 a=col,t1=(a*(2.51*a+.03))/(a*(2.43*a+.59)+.14);float t2=(L*(2.51*L+.03))/(L*(2.43*L+.59)+.14);col=clamp(mix(t1,min(col*t2/L,1.),.45),0.,1.);}
