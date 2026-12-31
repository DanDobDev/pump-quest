/* What every style's lighting can use */
 float nl=dot(n,l),nv=max(dot(n,v),0.),fr=pow(1.-nv,4.);vec3 hv=normalize(l+v);float nh=max(dot(n,hv),0.);
 vec3 rl=normalize(vec3(.95,.25,-.55)),rl2=normalize(vec3(-.95,.35,-.6));float rim=max(dot(n,rl),0.)*smoothstep(.75,.15,nv),rim2=max(dot(n,rl2),0.)*smoothstep(.65,.1,nv);
 float crease=clamp(-cv*1.4,0.,1.);vec3 col;
