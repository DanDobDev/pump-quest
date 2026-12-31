float k=nl*.5+.5;k=min(k,mix(.3,1.,sh));k-=(1.-ao)*.45+min(1.,crease*1.8)*.5*skinM;if(m==5)k-=.12*step(.55,ns(vec3(h.x*3.,h.y*.8,h.z*2.)));
  vec2 sc=mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/dots;float dt=length(fract(sc)-.5);float tone=smoothstep(.72,.4,k);float dot_=smoothstep(.06,-.06,dt-tone*.62);
  vec3 mid=c*mix(vec3(.6,.32,.38),rimc,.15);col=mix(c*1.25,mid,dot_);col=mix(col,c*1.7+.05,smoothstep(.9,.91,k)*step(.5,nh)*(head?0.:1.));
  float ink=smoothstep(.40,.375,k);col=mix(col,mix(vec3(.006,.006,.02),rimc*.05,.6),ink);float rr=smoothstep(.42,.46,(rim+rim2*.6)*1.5);col=mix(col,mix(rimc,vec3(1.),.25),rr*step(.25,ao));if(m==6)col=c;
