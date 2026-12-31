 col*=mix(.62,1.,smoothstep(-4.,40.,P.y));
 O=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}