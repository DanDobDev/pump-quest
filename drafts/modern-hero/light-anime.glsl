  float k=nl*.5+.5;k=min(k,mix(.3,1.,sh));k-= (1.-ao)*.42+crease*.6*skinM;if(head&&m==0)k=mix(k,nl*.5+.62-(h.y>101.6&&sh<.3?.3:0.),smoothstep(94.6,95.2,h.y));
  float a=smoothstep(.485,.505,k),b=smoothstep(.2,.225,k),hi=smoothstep(.93,.945,k)*skinM*(head?0.:1.);
  vec3 s1=c*mix(vec3(.62,.4,.46),rimc,.12),s2=c*mix(vec3(.33,.19,.3),rimc*.5,.2);if(m!=0){s1=c*mix(vec3(.5,.48,.62),rimc,.25);s2=c*mix(vec3(.25,.23,.36),rimc*.6,.3);}
  col=mix(mix(s2,s1,b),c*1.12,a);col+=c*hi*.35;
  if(m==0&&crease>.34&&!head)col=mix(col,s2*.55,smoothstep(.34,.42,crease));
  if(m==5){float bnd=h.y+.9*sin(h.x*2.2)+.35*sin(h.x*5.1);float gl=smoothstep(.05,-.05,abs(bnd-104.6)-.42)*step(.35,nl);col=mix(col,c*2.2+.09,gl);}
  if(m==7||m==11){float r=reflect(-v,n).y;col=c*(r>.25?1.35:r>-.1?.75:.35)+(r>.55&&r<.72?.6:0.);}
  float rr=smoothstep(.46,.5,(rim+rim2*.55)*smoothstep(.4,.2,nv)*1.7);col=mix(col,mix(rimc,vec3(1),.45),rr*.85*step(.35,ao));
