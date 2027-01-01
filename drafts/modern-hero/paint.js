/* Turns a finished picture of him into a painting. Three passes on the graphics chip, used once per still picture:
   1 which way the form runs at each point (structure tensor), 2 the same, blurred, 3 brush dabs that follow it: of eight wedges round a point, the calmest one wins (anisotropic Kuwahara),
   then bristle streaks, a little canvas, and edges kept crisp. o.r = brush size in pixels, o.keep = [x,y,radius] in 0..1 where the brush is finer (the face). */
const Paint=(()=>{
const V=`#version 300 es
in vec2 a;out vec2 t;void main(){t=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
H=`#version 300 es
precision highp float;in vec2 t;out vec4 O;uniform sampler2D s,q;uniform vec2 px;uniform float r;uniform vec3 keep;
`,T=H+`vec3 c(float x,float y){return texture(s,t+px*vec2(x,y)*1.5).rgb;}
void main(){vec3 u=(c(1.,-1.)+2.*c(1.,0.)+c(1.,1.)-c(-1.,-1.)-2.*c(-1.,0.)-c(-1.,1.))/4.,v=(c(-1.,1.)+2.*c(0.,1.)+c(1.,1.)-c(-1.,-1.)-2.*c(0.,-1.)-c(1.,-1.))/4.;O=vec4(dot(u,u),dot(v,v),dot(u,v)*.5+.5,1.);O.xy=sqrt(O.xy);}`,
B=H+`void main(){vec3 a=vec3(0.);float w=0.;for(int j=-4;j<=4;j++)for(int i=-4;i<=4;i++){float k=exp(-float(i*i+j*j)/9.);vec3 e=texture(s,t+px*vec2(i,j)*r*.45).xyz;a+=vec3(e.xy*e.xy,e.z*2.-1.)*k;w+=k;}a/=w;O=vec4(sqrt(a.xy),a.z*.5+.5,1.);}`,
K=H+`float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec4 c0=texture(s,t);vec3 g=texture(q,t).xyz;g=vec3(g.xy*g.xy,g.z*2.-1.)+vec3(.0026,.0004,-.00095)*.55; /* where nothing runs any way, strokes lean gently one way */
 float d=sqrt((g.x-g.y)*(g.x-g.y)+4.*g.z*g.z),l1=.5*(g.x+g.y+d),A=d/(g.x+g.y+1e-4);vec2 tv=l1-g.x+abs(g.z)>1e-5?normalize(vec2(l1-g.x,-g.z)):vec2(.35,.94);
 vec2 asp=vec2(t.x/px.x,t.y/px.y);float fine=1.-smoothstep(.75,1.25,length((t-keep.xy)/vec2(px.x,px.y)*px.y)/max(keep.z,1e-4));float R=r*mix(1.,.3,fine);
 float a=R*clamp(1.+A*1.1,1.,2.),b=R/clamp(1.+A*1.1,1.,2.);
 vec4 m[8];vec3 v2[8];for(int i=0;i<8;i++){m[i]=vec4(0.);v2[i]=vec3(0.);}
 for(int j=-7;j<=7;j++)for(int i=-7;i<=7;i++){vec2 e=vec2(i,j)/7.;float l=dot(e,e);if(l>1.)continue;vec2 o=tv*e.y*a+vec2(tv.y,-tv.x)*e.x*b;vec4 c=texture(s,t+o*px);c.rgb/=max(c.a,.02);float an=atan(e.y,e.x)*1.27324+8.,w0=exp(-l*2.2);
  for(int k=0;k<2;k++){int z=int(mod(floor(an)+float(k),8.));float f=l<.002?1.:(k==0?1.-fract(an):fract(an));float w=w0*f*(c.a+1e-4);m[z]+=vec4(c.rgb,1.)*w;v2[z]+=c.rgb*c.rgb*w;}}
 vec4 o=vec4(0.);for(int k=0;k<8;k++){vec3 mu=m[k].rgb/max(m[k].w,1e-4),s2=abs(v2[k]/max(m[k].w,1e-4)-mu*mu);float w=1./(1.+pow(900.*(s2.r+s2.g+s2.b),4.));w*=min(m[k].w*.5,1.)+1e-5;o+=vec4(mu,1.)*w; /* a wedge that looks past his outline has no say, or the edge goes dirty */}
 vec3 c=mix(o.rgb/o.w,c0.rgb/max(c0.a,.02),.6*fine); /* on the face the drawing shows through the paint, so eyes and lips keep their fine edge */
 /* bristles: thin streaks along the stroke, stronger in the lights, as thick paint would be */
 vec2 st=vec2(dot(asp,vec2(tv.y,-tv.x)),dot(asp,tv));float br=n(st*vec2(1.1,.07)*8./r)*.6+n(st*vec2(2.3,.13)*8./r+9.)*.4,lu=dot(c,vec3(.3,.55,.15));
 c*=1.+(br-.5)*mix(.07,.15,lu)*mix(1.,.35,fine);c+=(n(asp*.9)-.5)*.012;
 O=vec4(clamp(c,0.,1.)*c0.a,c0.a);}`;
return function(src,o={}){const W=src.width,Hh=src.height,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('webgl2',{premultipliedAlpha:true,alpha:true,preserveDrawingBuffer:true});
  const pr=f=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,f]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.log(g.getShaderInfoLog(x));g.attachShader(p,x)}g.linkProgram(p);return p};
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);
  const tex=d=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(d)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,d);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,W,Hh,0,g.RGBA,g.UNSIGNED_BYTE,null);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.LINEAR);return t};
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);const S=tex(src);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);const t1=tex(),t2=tex(),fb=g.createFramebuffer();
  const run=(f,a,out,q)=>{const p=pr(f);g.bindAttribLocation(p,0,'a');g.linkProgram(p);g.useProgram(p);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a);if(q){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,q);g.uniform1i(g.getUniformLocation(p,'q'),1)}
    g.uniform2f(g.getUniformLocation(p,'px'),1/W,1/Hh);g.uniform1f(g.getUniformLocation(p,'r'),o.r||7);const k=o.keep||[0,0,0];g.uniform3f(g.getUniformLocation(p,'keep'),k[0],k[1],k[2]);
    if(out){g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,out,0)}else g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,Hh);g.drawArrays(g.TRIANGLES,0,3)};
  run(T,S,t1);run(B,t1,t2);run(K,S,null,t2);return c}})();
/* him, drawn and then painted. Same options as render() in view.html, plus r (brush size) and paint:0 to leave the brush out */
async function painted(n,W,H,o={}){const sp=o.span||122,cy=o.cy??57,lose=c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  const c=await render(n,W,H,{calm:1,span:122,cy:57,iris:[.26,.42,.46],face:2,...o});if(o.paint===0)return c;
  const u=H/sp,yw=(o.yaw||0)*Math.PI/180,hx=-3.4*Math.cos(yw)-.6*Math.sin(yw), /* he stands on one leg, so his head is a little to his right */p=Paint(c,{r:o.r||Math.max(4.5,Math.min(13,u*.62)),keep:[.5+(hx-(o.cx||0))/sp*H/W,(100.5-cy)/sp+.5,9.5/sp]});lose(c);return p}
