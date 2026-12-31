  float k=nl*.5+.5-(1.-ao)*.3;if(head&&m==0)k=mix(nl*.5+.6,k,neck);k=min(k,mix(1.,.3,shd));
  vec2 sc=mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/dots;float dt=length(fract(sc)-.5),tone=smoothstep(.76,.5,k),dw=.7/dots,dot_=smoothstep(dw,-dw,dt-tone*.72);
  vec3 mid=c*mix(vec3(.55,.3,.34),rimc,.16);col=mix(c*1.2,mid,dot_);
  float hi=pow(nh,16.);col=mix(col,c*1.55+.04,smoothstep(.55,.58,hi)*skin1);
  float e=fwidth(k)*.7+.004,ink=smoothstep(e,-e,k-.36);ink=max(ink,smoothstep(.4,1.,crease)*.85*skin1);
  if(metal){float r=reflect(-v,n).y+vn.x*.35,w=fwidth(r)+.01;col=c*mix(.55,1.25,smoothstep(-w,w,r))+smoothstep(w,-w,abs(vn.x+vn.y*.3+.38)-.07)*.5;ink=smoothstep(w,-w,r+.45);}
  col=mix(col,c*.05+vec3(.004,.004,.014)+rimc*.012,ink*.96);
  float rr=smoothstep(.55,.58+fwidth(rim),rim)*(m==5?.4:.9);col=mix(col,mix(rimc,vec3(1.),.3),rr*(1.-eyeM));if(m==6)col=c;
