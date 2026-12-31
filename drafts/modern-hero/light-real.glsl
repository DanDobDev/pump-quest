  vec3 nn=n;
  if(m==0)nn=normalize(n+(head?.03:.05)*(vec3(ns(P*6.),ns(P*6.+9.),ns(P*6.+17.))-.5));
  if(m==1||m==2||m==8){nn=normalize(n+.12*(vec3(ns(P*vec3(1.2,.5,1.2)),ns(P*.9+5.),ns(P+11.))-.5));c*=.92+.08*step(.5,fract((P.x+P.y)*3.));}
  if(m==5){float s=ns(vec3(h.x*9.,h.y*2.2,h.z*4.));nn=normalize(n+.5*(vec3(s,ns(vec3(h.x*9.+7.,h.y*2.,h.z*4.)),ns(h*6.))-.5));c*=.55+.7*s;}
  nl=dot(nn,l);nh=max(dot(nn,hv),0.);float lit1=1.-shd*.85,occ=ao*ao;
  if(m==0){c*=mix(vec3(1.),vec3(.72,.42,.36),crease*.75);c*=mix(vec3(1.),vec3(1.06,.86,.82),ns(P*.55)*.7);float dk=smoothstep(.42,.05,c.r);c=max(mix(vec3(dot(c,vec3(.33))),c,1.08-.4*dk),0.)*mix(vec3(.9,.84,.96),vec3(.92,.95,.9),dk);} /* blood in the hollows, uneven tone, richer colour */
  float df=clamp((nl+.12*skinM)/(1.+.12*skinM),0.,1.);
  vec3 dif=m==0?vec3(df,pow(df,1.22),pow(df,1.32)):vec3(df);dif*=lit1*mix(1.,occ,.55); /* light bleeding through skin is redder */
  vec3 amb=(mix(vec3(.05,.04,.045),mix(rimc,vec3(1.),.4)*.26,n.y*.5+.5)+rimc*.10*max(vn.x,0.))*occ*ao;
  float gl=m==0?.46+.1*ns(P*2.3):rough,a2=gl*gl,sp=pow(nh,2./(a2*a2+.02))*.16/a2*spec*lit1*occ*max(nl,0.);
  col=c*(dif*(m==0?vec3(1.62,1.44,1.5):vec3(1.7,1.62,1.52))+amb*1.5)+sp*vec3(1.,.95,.88)*(m==0?1.1:1.);
  float rk=pow(rim,1.6)*1.5+pow(rim2,2.)*.5;col+=rk*mix(rimc,vec3(1.),.15)*(c*.9+.16)*(m==5?.5:1.);
  if(metal){vec3 r=reflect(-v,n);vec2 q=vec2(dot(r,rt),r.y); /* a made-up studio: dark floor, bright horizon, two soft boxes */
   float env=.08+.5*smoothstep(-.15,.05,q.y)*smoothstep(.5,.1,q.y)+.25*smoothstep(.4,1.,q.y)+2.2*smoothstep(.14,.06,abs(q.x+.45))*smoothstep(-.2,.1,q.y)+1.2*smoothstep(.09,.03,abs(q.x-.62));
   col=c*(env*1.5*mix(vec3(1.),rimc*1.6,.25)+df*.25)*occ+rimc*rk*.5;}
  col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.); /* film-like contrast */
