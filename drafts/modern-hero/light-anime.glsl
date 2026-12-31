  /* how lit each point is, then cut into flat steps: deep shade, shade, light, shine */
  float k=nl*.5+.5-(1.-ao)*.22;
  if(m==0)k=mix(nl*.5+.62,k,neck);            /* the face stays open and simple */
  k=min(k,mix(1.,.42,shd));
  float e=fwidth(k)*.7+.004,a=smoothstep(-e,e,k-.66),b=smoothstep(-e,e,k-.4);
  vec3 s1=c*mix(vec3(.60,.36,.40),rimc,.14),s2=c*mix(vec3(.34,.18,.27),rimc*.6,.2);
  if(m!=0){s1=c*mix(vec3(.46,.44,.58),rimc,.22);s2=c*mix(vec3(.22,.2,.34),rimc*.5,.3);}
  col=mix(mix(s2,s1,b),c*(1.1+(m==0?.4*smoothstep(.45,.08,c.r):0.))+rimc*.008,a);
  float hi=pow(nh,18.);col+=c*smoothstep(.55,.55+fwidth(hi)+.02,hi)*(.28+.35*smoothstep(.45,.08,c.r))*skin1;
  if(m==0&&!head)col=mix(col,c*vec3(.24,.09,.1),smoothstep(.35,1.,crease)*.8); /* brush line in the deep cuts */
  if(m==5){float bnd=h.y+.7*sin(h.x*2.2),gl=aa(abs(bnd-104.6)-.34*vn.z)*smoothstep(.2,.3,nl);col=mix(col,c*1.7+.05,gl*.8);}
  if(metal){float r=reflect(-v,n).y+vn.x*.35,w=fwidth(r)+.01;col=c*mix(mix(vec3(.3,.3,.42),vec3(.72),smoothstep(-w,w,r+.25)),vec3(1.25),smoothstep(-w,w,r-.12))+smoothstep(w,-w,abs(vn.x+vn.y*.3+.38)-.07)*.6;}
  float rr=smoothstep(.55,.55+fwidth(rim)+.03,rim)*(m==5?.35:.8);col=mix(col,mix(rimc,vec3(1),.4),rr*(1.-eyeM));
