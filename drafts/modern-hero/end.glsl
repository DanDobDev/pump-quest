 if(glow>0.)col=mix(c*1.25,vec3(1),.35*pow(nv,2.));
 if(m!=6)col*=mix(.7,1.,smoothstep(-4.,45.,P.y));
 /* light up one muscle group. P must be the standing-still position; gz holds the growth, so the patch grows with the muscle */
 if(lit>0&&(m==0||m==1)){
  float x=abs(P.x),y=P.y,z=P.z,back=smoothstep(.15,-.35,n.z),front=smoothstep(-.1,.3,n.z);vec3 p=vec3(x,y,z),u=elb-sho;float t=dot(p-sho,u)/dot(u,u),ax2=mix(sho.x,elb.x,clamp(t,0.,2.));
  float arm=smoothstep(-.8,.5,x-ax2+1.6+gz[3]*1.1+gz[0]*.35*smoothstep(.6,.1,t)),th=smoothstep(kne.y-1.,kne.y+3.,y)*smoothstep(belt-3.,belt-8.,y),w=0.;
  if(lit==1)w=arm*smoothstep(.66,.46,t+.08*abs(n.z))*smoothstep(-.32,-.12,t);
  if(lit==2)w=front*(1.-arm)*smoothstep(1.1,.85,length(vec2((x-5.2-gz[1]*.5)/(6.4+gz[1]*.8),(y-79.6)/(5.4+gz[1]*.5))));
  if(lit==3)w=max(back,smoothstep(.55,.8,abs(n.x))*smoothstep(1.,-1.,z)*step(y,82.))*(1.-arm)*smoothstep(60.,66.,y)*smoothstep(92.,88.,y);
  if(lit==4)w=arm*smoothstep(.36,.5,t+.08*abs(n.z))*smoothstep(1.72,1.55,t);
  if(y<belt&&x<kne.x+5.+gz[4]*2.){ /* not the hands */
   if(lit==5)w=th*smoothstep(-.35,.05,n.z);if(lit==6)w=th*back*smoothstep(belt-10.,belt-14.,y);if(lit==7)w=back*smoothstep(belt-15.,belt-11.,y)*smoothstep(belt+.5,belt-2.,y);if(lit==8)w=smoothstep(11.,15.,y)*smoothstep(kne.y-.5,kne.y-4.,y)*smoothstep(.75,.3,n.z);}
  float lu=dot(col,vec3(.3,.55,.15));col=mix(col,litc*(.12+1.25*sqrt(lu))+vec3(lu*lu*.3),w*.8*lita)+litc*w*lita*edge*.4;}
 O=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}
