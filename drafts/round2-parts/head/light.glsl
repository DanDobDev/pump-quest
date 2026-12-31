/* What every style's lighting can use. Everything here is worked out per pixel, so edges stay clean on a coarse mesh; only the real style uses the light shadow worked out per point (X.z), because it is soft there. */
 float nl=dot(n,l),nv=max(dot(n,v),0.),fr=pow(1.-nv,4.);vec3 hv=normalize(l+v);float nh=max(dot(n,hv),0.);
 /* rim: a band down the side away from the key light, and a fainter one on the near side */
 float edge=smoothstep(.3,.95,1.-max(vn.z,0.)),open=smoothstep(.62,.9,ao),rim=edge*smoothstep(.1,.75,vn.x+vn.y*.25)*open,rim2=edge*smoothstep(.3,.9,-vn.x+vn.y*.25)*open;
 float crease=smoothstep(.06,.5,-cv),neck=smoothstep(95.8,93.6,h.y);
 /* the head's shadow on the neck and chest: does the way to the light pass through an egg the size of the head? */
 float shd=0.;if(m==0){vec3 er=vec3(4.3,6.3,4.9)*hc,o=(P-vec3(0.,hy+7.*hc,.6))/er,d=l/er;float t=max(-dot(o,d)/dot(d,d),0.),q=length(o+d*t);float w=st==0?.22:fwidth(q)+.012;shd=smoothstep(1.+w,1.-w,q)*step(.01,t)*neck;}
 /* and the shorts' shadow on the thigh */
 if(m==0&&P.y<hem+4.){float d=P.y-(hem-1.1+.5*vn.x);shd=max(shd,smoothstep(-(st==0?1.2:.1),.1,d));}
 float skin1=m==0&&!head?1.:0.;vec3 col;
