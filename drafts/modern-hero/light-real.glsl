  vec3 nn=n;float g=ns(P*3.)*.5+ns(P*7.)*.3;if(m==0){nn=normalize(n+(head?.025:.05)*(vec3(ns(P*6.),ns(P*6.+9.),ns(P*6.+17.))-.5));}
  if(m==1||m==2){nn=normalize(n+.12*(vec3(ns(P*vec3(1.2,.5,1.2)),ns(P*.9+5.),ns(P+11.))-.5));c*=.92+.08*step(.5,fract((P.x+P.y)*3.));}
  if(m==5){float s=ns(vec3(h.x*9.,h.y*2.2,h.z*4.));nn=normalize(n+.5*(vec3(s,ns(vec3(h.x*9.+7.,h.y*2.,h.z*4.)),ns(h*6.))-.5));c*=.55+.7*s;}
  nl=dot(nn,l);nh=max(dot(nn,hv),0.);
  float w=skinM*.28;float df=clamp((nl+w)/(1.+w),0.,1.)*mix(sh,1.,.06);
  vec3 dif=vec3(df);if(m==0)dif=pow(vec3(df),vec3(.82,1.05,1.12)); /* light bleeding through skin is redder */
  vec3 amb=mix(vec3(.10,.09,.10),mix(rimc,vec3(1.),.45)*.34,n.y*.5+.5)*pow(ao,2.1);
  float sp=pow(nh,2./(rough*rough))*(.6/(rough*rough))*.18*spec*sh*(m==0?.85+.25*ns(P*2.3):1.);
  c*=mix(vec3(1.),vec3(.82,.6,.55),min(1.,crease*1.7)*.8*skinM);if(m==0)c*=.96+.08*ns(P*1.3)*vec3(1.,.9,.88);
  col=c*(dif*vec3(2.3,2.15,1.98)+amb*1.55+rimc*(rim*2.6+rim2*1.1)*ao)+sp*vec3(1.,.95,.88)*1.1+rimc*fr*.22*ao+(rim*rimc+rim2*rimc*.4)*.22*(1.-rough)*ao;
  if(m==7||m==11){vec3 r=reflect(-v,n);float e=smoothstep(-.2,.5,r.y)*.9+smoothstep(.3,.36,r.x)*smoothstep(.62,.55,r.x)*1.8;col=c*(e*1.3+.22+df*.5)*ao+rimc*rim*1.4+sp;}
  col=col*(1.+col*.12)/(1.+col*.55);
