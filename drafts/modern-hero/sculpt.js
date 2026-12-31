/* One sculpted body for several art styles. Muscles are soft shapes blended into one skin (a distance field), then turned into a mesh.
   Why it is quick: space is split into small blocks, and each Group keeps a short list of the shapes that can matter inside the current block. */
const Sculpt=(()=>{
'use strict';
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
/* The current block: three sizes nested in each other (big, small, one point's surroundings). no = its number, or 0 when none is set and any point may be asked for;
   rad = its radius; centre = we are at its centre right now. Each size picks its shapes from the list of the size above.
   Only distances between points are used, so it also works through mirroring and the turned head. */
const no=new Int32Array(3),rad=new Float64Array(3);let lev=0,centre=false,blocks=0;
const block=(l,r)=>{lev=l;no[l]=++blocks;rad[l]=r;for(let i=l+1;i<3;i++)no[i]=0;centre=true},inside=()=>{centre=false},level=l=>{lev=l},anywhere=()=>{no.fill(0);lev=0;centre=false};
const W=20; /* numbers per shape: kind, blend, is a cut, centre 3, radius, then its own */
class Group{
  constructor(){this.p=[];this.n=0;this.no=new Int32Array(3);this.m=new Int32Array(3);this.at=new Int32Array(3);this.here=new Float64Array(12)}
  /* ellipsoid; axes u (r0), v (r1), n (r2) */
  ell(c,r,k=1,ax){this.p.push({t:0,c,r,k,ax,R:Math.max(...r)});return this}
  /* muscle from A to B, w wide, d deep, facing n */
  mus(A,B,w,d,n,k=1,ext=1.08){const u=nor(sub(B,A));let m=nor(add(n,u,-dot(n,u)));const v=cross(m,u);return this.ell(lerp(A,B,.5),[w,len(sub(B,A))/2*ext,d],k,[v,u,m])}
  cone(A,B,a,b,k=1){const ba=sub(B,A);this.p.push({t:1,A,ba,l2:dot(ba,ba),a,b,k,c:lerp(A,B,.5),R:len(ba)/2+Math.max(a,b)});return this}
  /* several shapes that act as one muscle */
  one(g,c,R,k){this.p.push({t:2,g,c,R,k});return this}
  cut(c,r,k=1,ax){this.p.push({t:0,c,r,k,ax,R:Math.max(...r),neg:1});return this}
  /* shapes as one flat list of numbers */
  pack(){
    const p=this.p,q=this.q=new Float64Array(p.length*W);this.n=p.length;this.li=new Int32Array(p.length*3);this.no.fill(-1);
    p.forEach((s,i)=>{i*=W;q.set([s.t,s.k,s.neg?1:0,...s.c,s.R],i);
      if(s.t===0){const a=s.ax||[[1,0,0],[0,1,0],[0,0,1]];for(let j=0;j<3;j++){for(let m=0;m<3;m++)q[i+7+j*3+m]=a[j][m]/s.r[j];q[i+16+j]=1/s.r[j]}q[i+19]=Math.min(...s.r)}
      else if(s.t===1)q.set([...s.A,...s.ba,1/s.l2,s.a,s.b-s.a],i+7)});
  }
  /* distance to shape i */
  one1(i,x,y,z){
    const q=this.q,o=i*W;
    if(q[o]===0){
      const dx=x-q[o+3],dy=y-q[o+4],dz=z-q[o+5],a=dx*q[o+7]+dy*q[o+8]+dz*q[o+9],b=dx*q[o+10]+dy*q[o+11]+dz*q[o+12],c=dx*q[o+13]+dy*q[o+14]+dz*q[o+15],
        A=a*q[o+16],B=b*q[o+17],C=c*q[o+18],k0=Math.sqrt(a*a+b*b+c*c),k1=Math.sqrt(A*A+B*B+C*C);
      /* deep inside, the formula overstates the distance; at a block centre we need one that never does */
      return k1<1e-9?-q[o+19]:centre&&k0<1?(k0-1)*q[o+19]:k0*(k0-1)/k1}
    if(q[o]===1){const ax=x-q[o+7],ay=y-q[o+8],az=z-q[o+9],u=q[o+10],v=q[o+11],w=q[o+12];let h=(ax*u+ay*v+az*w)*q[o+13];h=h<0?0:h>1?1:h;
      const a=ax-u*h,b=ay-v*h,c=az-w*h;return Math.sqrt(a*a+b*b+c*c)-q[o+14]-q[o+15]*h}
    return this.p[i].g.d(x,y,z,50)}
  /* which shapes can matter within r of here; returns the distance here */
  choose(x,y,z,far,r){
    const q=this.q,li=this.li,n=this.n,to=lev*n,up=lev-1,sub=up>=0&&no[up]>0&&this.no[up]===no[up],from=sub?this.at[up]:0,cnt=sub?this.m[up]:n;let m=to,d=far;
    this.no[lev]=no[lev];this.at[lev]=to;const H=this.here,t=lev*4;H[t]=x;H[t+1]=y;H[t+2]=z;H[t+3]=(r*1.1)**2; /* the list is good this far from here */
    for(let j=0;j<cnt;j++){
      const i=sub?li[from+j]:j,o=i*W,k=q[o+1],neg=q[o+2]!==0,dx=x-q[o+3],dy=y-q[o+4],dz=z-q[o+5],lim=(neg?-d:d)+k+2*r;
      const near=lim+q[o+6];if(near<0||dx*dx+dy*dy+dz*dz>near*near)continue;
      const e=this.one1(i,x,y,z);if(e>lim+(e<0?-e:e)*.15)continue;
      if(!neg&&e+k+2*r<d)m=to; /* swallows everything before it */
      li[m++]=i;
      if(!neg){const g=d-e;if(g>=k)d=e;else if(g>-k){const h=k-(g<0?-g:g);d=(g>0?e:d)-h*h*.25/k}}
      else{const g=d+e,h=k-(g<0?-g:g);d=(g>0?d:-e)+(h>0?h*h*.25/k:0)}
    }
    this.m[lev]=m-to;return d}
  /* distance from a point to the blended shapes; anything beyond `far` may just return far */
  d(x,y,z,far=1e9){
    if(this.n!==this.p.length)this.pack();
    const q=this.q;let d=far;
    let short=false;
    if(no[lev]){
      if(this.no[lev]!==no[lev]){
        /* already a short list one size up: not worth sorting again */
        if(lev===2&&no[1]>0&&this.no[1]===no[1]&&this.m[1]<6){this.no[2]=no[2];this.at[2]=this.at[1];this.m[2]=this.m[1];this.here.copyWithin(8,4,8)}
        else{const D=this.choose(x,y,z,far,centre?rad[lev]:2*rad[lev]);if(centre)return D}}
      /* someone feeling for the body somewhere else entirely gets the full answer */
      const H=this.here,t=lev*4,X=x-H[t],Y=y-H[t+1],Z=z-H[t+2];short=X*X+Y*Y+Z*Z<=H[t+3]}
    if(short){
      /* the same sums as one1, written out here because a call per shape costs more than the sums */
      const li=this.li,s=this.at[lev],t=s+this.m[lev];
      for(let j=s;j<t;j++){
        const o=li[j]*W,kind=q[o],k=q[o+1],dx=x-q[o+3],dy=y-q[o+4],dz=z-q[o+5];let e;
        if(kind===0){
          const a=dx*q[o+7]+dy*q[o+8]+dz*q[o+9],b=dx*q[o+10]+dy*q[o+11]+dz*q[o+12],c=dx*q[o+13]+dy*q[o+14]+dz*q[o+15],A=a*q[o+16],B=b*q[o+17],C=c*q[o+18],k0=a*a+b*b+c*c,k1=A*A+B*B+C*C;
          e=k1<1e-18?-q[o+19]:(k0-Math.sqrt(k0))/Math.sqrt(k1)}
        else if(kind===1){
          const u=q[o+10],v=q[o+11],w=q[o+12];let h=(dx*u+dy*v+dz*w)*q[o+13]+.5;h=h<0?0:h>1?1:h;
          const g=h-.5,a=dx-u*g,b=dy-v*g,c=dz-w*g;e=Math.sqrt(a*a+b*b+c*c)-q[o+14]-q[o+15]*h}
        else e=this.p[li[j]].g.d(x,y,z,50);
        if(q[o+2]===0){const g=d-e;if(g>=k)d=e;else if(g>-k){const h=k-(g<0?-g:g);d=(g>0?e:d)-h*h*.25/k}}
        else{const g=d+e,h=k-(g<0?-g:g);d=(g>0?d:-e)+(h>0?h*h*.25/k:0)}}
      return d}
    for(let i=0;i<this.n;i++){
      const o=i*W,k=q[o+1],dx=x-q[o+3],dy=y-q[o+4],dz=z-q[o+5],neg=q[o+2]!==0,near=q[o+6]+k+(neg?Math.max(0,-d)+3:d);
      if(near<0||dx*dx+dy*dy+dz*dz>near*near)continue;
      const e=this.one1(i,x,y,z);
      if(neg){const h=Math.max(k-Math.abs(d+e),0)/k;d=Math.max(d,-e)+h*h*k*.25}
      else{const h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25}}
    return d}
}
const smin=(a,b,k)=>{const g=Math.abs(a-b),m=a<b?a:b;if(g>=k)return m;const h=k-g;return m-h*h*.25/k};
const smax=(a,b,k)=>-smin(-a,-b,k);

/* A rough map of the distance to everything he is made of, for shadows: looking a value up is far cheaper than asking all the shapes.
   f(x,y,z) = distance. Beyond FAR the exact value never matters. */
const FAR=4.9;
function map(f,lo,hi,h){
  const B=8,[nx,ny,nz]=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h/B)*B+1),V=new Float32Array(nx*ny*nz).fill(NaN),sx=nx,sy=nx*ny,r3=Math.sqrt(3),C=new Float64Array(8);
  const at=(i,j,k)=>{const o=i+sx*j+sy*k,v=V[o];return v===v?v:V[o]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)};
  /* ask at the corners of a cube, and fill in between */
  const corners=(i,j,k,n)=>{let lo=99,hi=-99;for(let q=0;q<8;q++){const v=C[q]=at(i+(q&1)*n,j+(q>>1&1)*n,k+(q>>2)*n);if(v<lo)lo=v;if(v>hi)hi=v}return lo>NEARBY||hi<-NEARBY};
  const blend=(i,j,k,n)=>{for(let c=0;c<n;c++)for(let b=0;b<n;b++){const o=i+sx*(j+b)+sy*(k+c),y=b/n,z=c/n,u=(1-y)*(1-z),v=y*(1-z),w=(1-y)*z,t=y*z,A=C[0]*u+C[2]*v+C[4]*w+C[6]*t,D=(C[1]*u+C[3]*v+C[5]*w+C[7]*t-A)/n;for(let a=0;a<n;a++)V[o+a]=A+D*a}};
  /* a cube of n cells a side: skip it if it is all far away or deep inside; near the surface ask at every point */
  const cube=(i,j,k,n,l)=>{const r=n/2*h*r3,m=n/2*h;block(l,r);const d=f(lo[0]+i*h+m,lo[1]+j*h+m,lo[2]+k*h+m),out=d>r*1.15+FAR;
    if(out||d<-r*1.15-.5){for(let c=k;c<k+n;c++)for(let b=j;b<j+n;b++){const o=i+sx*b+sy*c;V.fill(out?FAR+.1:-2,o,o+n)}return}
    if(n>4){for(let c=0;c<n;c+=4)for(let b=0;b<n;b+=4)for(let a=0;a<n;a+=4)cube(i+a,j+b,k+c,4,1);return}
    inside();if(d>r*1.15+NEARBY){corners(i,j,k,4);blend(i,j,k,4);return}
    for(let c=k;c<k+4;c+=2)for(let b=j;b<j+4;b+=2)for(let a=i;a<i+4;a+=2)if(corners(a,b,c,2))blend(a,b,c,2);else for(let q=0;q<8;q++)at(a+(q&1),b+(q>>1&1),c+(q>>2))};
  for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B)cube(i,j,k,B,0);
  for(let i=0;i<V.length;i++)if(V[i]!==V[i])V[i]=FAR+.1;
  anywhere();
  const x0=lo[0],y0=lo[1],z0=lo[2],s=1/h;
  return(x,y,z)=>{x=(x-x0)*s;y=(y-y0)*s;z=(z-z0)*s;if(!(x>=0&&y>=0&&z>=0&&x<nx-1&&y<ny-1&&z<nz-1))return FAR+.1;
    const i=x|0,j=y|0,k=z|0,o=i+sx*j+sy*k;x-=i;y-=j;z-=k;
    const a=V[o]+(V[o+1]-V[o])*x,b=V[o+sx]+(V[o+sx+1]-V[o+sx])*x,c=V[o+sy]+(V[o+sy+1]-V[o+sy])*x,d=V[o+sy+sx]+(V[o+sy+sx+1]-V[o+sy+sx])*x,e=a+(b-a)*y;return e+(c+(d-c)*y-e)*z}}

/* the big grids are kept between parts, because clearing is cheaper than asking for new memory */
let GV=new Float32Array(0),GI=new Int32Array(0),GS=new Uint8Array(0);
/* Turns a distance function into a finished mesh (surface nets).
   f = distance to this part, far = the rough map of the distance to everything, light = direction, h = cell size, e = how far apart normals look.
   within(x,y,z) = keep only this region, so that two meshes of different fineness can share one material.
   mirror = expect the same shape left and right, and work out only one half (checked at the end; if not, the whole is done). hide = leave out what lies this deep under other materials.
   refine = how many times to split triangles where the shading changes quickly, so creases and shadow edges stay sharp on a coarse mesh; detail = how eagerly. crease = work out creases (only skin shows them).
   P points, N normals, X per point: soft corner shadow, light shadow, crease. */
function mesh(o){let M=half(o);if(!M)M=half({...o,mirror:false});return M}
function half({f,far,within,lo,hi,h,light,e=h*.6,mirror=false,hide=0,refine=0,detail=1,crease=true}){
  const x0=mirror?-h/2:lo[0],[,y0,z0]=lo,nx=Math.ceil((hi[0]-x0)/h)+1,ny=Math.ceil((hi[1]-y0)/h)+1,nz=Math.ceil((hi[2]-z0)/h)+1,tot=nx*ny*nz,sy=nx,sz=nx*ny,B=4,r3=Math.sqrt(3);
  const bx=(nx>>1)+1,by=(ny>>1)+1,bz=(nz>>1)+1; /* pairs of cells */
  if(GV.length<tot){GV=new Float32Array(tot);GI=new Int32Array(tot)}if(GS.length<bx*by*bz)GS=new Uint8Array(bx*by*bz);
  const V=GV,id=GI,seen=GS;V.fill(NaN,0,tot);id.fill(-1,0,tot);seen.fill(0,0,bx*by*bz);
  const [lx,ly,lz]=light,TIP=.75,PROBE=Math.max(crease?TIP:0,e*2,h*.5),todo=[];let wx=0,wy=0,wz=0;
  const at=(i,j,k)=>{const o=i+sy*j+sz*k,v=V[o];return v===v?v:V[o]=f(x0+i*h,y0+j*h,z0+k*h)};
  let P=new Float32Array(3<<15),N=new Float32Array(3<<15),X=new Float32Array(3<<15),Y=mirror?new Float32Array(3<<15):null,cell=new Int32Array(1<<15),raw=new Uint8Array(1<<15),n=0;
  const big=(a,T)=>{const b=new T(a.length*2);b.set(a);return b},grow=()=>{P=big(P,Float32Array);N=big(N,Float32Array);X=big(X,Float32Array);if(mirror)Y=big(Y,Float32Array);cell=big(cell,Int32Array);raw=big(raw,Uint8Array)};
  const v=new Float64Array(8);
  /* one point per cell the surface runs through */
  function point(i,j,k){
    if(within&&!within(x0+(i+.5)*h,y0+(j+.5)*h,z0+(k+.5)*h))return 0;
    let m=0;for(let q=0;q<8;q++)if((v[q]=at(i+(q&1),j+(q>>1&1),k+(q>>2)))<0)m|=1<<q;if(m===0||m===255)return 0;
    let a=0,b=0,c=0,w=0;
    for(let q=0;q<8;q++)for(let s=1;s<8;s<<=1)if(!(q&s)&&(v[q]<0)!==(v[q|s]<0)){const t=v[q]/(v[q]-v[q|s]);a+=(q&1)+(s===1?t:0);b+=(q>>1&1)+(s===2?t:0);c+=(q>>2)+(s===4?t:0);w++}
    if(n===cell.length)grow();
    const o=n*3;a/=w;b/=w;c/=w;const x=mirror&&i===0?0:x0+(i+a)*h,y=y0+(j+b)*h,z=z0+(k+c)*h;P[o]=x;P[o+1]=y;P[o+2]=z;
    /* the slope between the eight corners is a good first guess at the normal */
    const A=1-a,U=1-b,C=1-c;N[o]=mirror&&i===0?0:((v[1]-v[0])*U+(v[3]-v[2])*b)*C+((v[5]-v[4])*U+(v[7]-v[6])*b)*c;
    N[o+1]=((v[2]-v[0])*A+(v[3]-v[1])*a)*C+((v[6]-v[4])*A+(v[7]-v[5])*a)*c;N[o+2]=((v[4]-v[0])*A+(v[5]-v[1])*a)*U+((v[6]-v[2])*A+(v[7]-v[3])*a)*b;
    /* under the shorts, hair or shoes: no need to finish it unless it is next to something that shows */
    if(hide&&far(x,y,z)<-hide&&(!mirror||far(-x,y,z)<-hide))raw[n]=1;else{raw[n]=0;block(2,PROBE);finish(n);level(1)}
    cell[n]=i+sy*j+sz*k;id[cell[n]]=n++;return m}
  /* normal, crease, and the shadows */
  function finish(n){
    /* first slide onto the real surface along the guessed normal, so the shading is worked out where the point ends up */
    const o=n*3;let x=P[o],y=P[o+1],z=P[o+2];const g=cl(f(x,y,z),-h,h)/(Math.sqrt(N[o]*N[o]+N[o+1]*N[o+1]+N[o+2]*N[o+2])||1);inside();x-=N[o]*g;y-=N[o+1]*g;z-=N[o+2]*g;
    /* four corners of a small pyramid give the slope and the distance at once */
    const p=f(x+e,y-e,z-e),q=f(x-e,y-e,z+e),s=f(x-e,y+e,z-e),t=f(x+e,y+e,z+e);
    let a=p-q-s+t,b=t+s-p-q,c=q+t-p-s;if(mirror&&x===0)a=0;const l=1/(Math.sqrt(a*a+b*b+c*c)||1);a*=l;b*=l;c*=l;
    const d0=cl((p+q+s+t)*.25,-h,h);P[o]=x-a*d0;P[o+1]=y-b*d0;P[o+2]=z-c*d0;N[o]=a;N[o+1]=b;N[o+2]=c;
    /* how hollow the surface is just here: compare with four neighbours lying flat on it */
    if(crease){let ux,uy,uz;if(Math.abs(b)<.9){ux=-c;uy=0;uz=a}else{ux=0;uy=c;uz=-b}const m=TIP/Math.sqrt(ux*ux+uy*uy+uz*uz);ux*=m;uy*=m;uz*=m;const vx=b*uz-c*uy,vy=c*ux-a*uz,vz=a*uy-b*ux;
    X[o+2]=(f(x+ux,y+uy,z+uz)+f(x-ux,y-uy,z-uz)+f(x+vx,y+vy,z+vz)+f(x-vx,y-vy,z-vz))/TIP}
    shade(X,o,x,y,z,a,b,c);if(mirror)shade(Y,o,-x,y,z,-a,b,c)}
  /* soft corner shadow (is there open air just above?) and light shadow (walk towards the light) */
  function shade(X,o,x,y,z,a,b,c){
    let ao=0,w=1,W=0;for(let q=0;q<4;q++){const s=AO[q],D=far(x+a*s,y+b*s,z+c*s);ao+=w*cl((s-D)/s);W+=w;w*=.75}
    let sh=1;const X0=x+a*.35,Y0=y+b*.35,Z0=z+c*.35;for(let t=.7;t<34;){const D=far(X0+lx*t,Y0+ly*t,Z0+lz*t);if(D>FAR){t+=3;continue}const s=7*D/t;if(s<sh){sh=s;if(sh<.01)break}t+=D<.35?.35:D>3?3:D}
    X[o]=1-ao/W;X[o+1]=cl(sh)}
  /* a cube of 2x2x2 cells; if the surface leaves through a side, the cube next door must be done too, so no holes */
  function pair(i,j,k,must){
    const s=(i>>1)+bx*((j>>1)+by*(k>>1));if(seen[s])return;
    block(1,h*r3+PROBE);if(Math.abs(f(x0+(i+1)*h,y0+(j+1)*h,z0+(k+1)*h))>h*r3*TIGHT&&!must)return;seen[s]=1;inside();
    for(let c=k;c<k+2&&c<nz-1;c++)for(let b=j;b<j+2&&b<ny-1;b++)for(let a=i;a<i+2&&a<nx-1;a++){const m=point(a,b,c);if(!m)continue;
      if(a===i)next(m&85,85,a-1,b,c);else next(m&170,170,a+1,b,c);if(b===j)next(m&51,51,a,b-1,c);else next(m&204,204,a,b+1,c);if(c===k)next(m&15,15,a,b,c-1);else next(m&240,240,a,b,c+1)}}
  function next(x,bits,a,b,c){if(x&&x!==bits&&a>=0&&b>=0&&c>=0&&a<nx-1&&b<ny-1&&c<nz-1&&!seen[(a>>1)+bx*((b>>1)+by*(c>>1))])todo.push(a&~1,b&~1,c&~1)}
  for(let K=0;K<nz-1;K+=8)for(let J=0;J<ny-1;J+=8)for(let I=0;I<nx-1;I+=8){
    block(0,4*h*r3);if(Math.abs(f(x0+(I+4)*h,y0+(J+4)*h,z0+(K+4)*h))>4*h*r3*SLACK)continue;
    for(let k=K;k<K+8&&k<nz-1;k+=B)for(let j=J;j<J+8&&j<ny-1;j+=B)for(let i=I;i<I+8&&i<nx-1;i+=B){
      block(0,2*h*r3+PROBE);if(Math.abs(f(x0+(i+2)*h,y0+(j+2)*h,z0+(k+2)*h))>2*h*r3*SLACK)continue;
      for(let c=k;c<k+B&&c<nz-1;c+=2)for(let b=j;b<j+B&&b<ny-1;b+=2)for(let a=i;a<i+B&&a<nx-1;a+=2)pair(a,b,c,false)}}
  while(todo.length){const c=todo.pop(),b=todo.pop(),a=todo.pop();no[0]=0;pair(a,b,c,true)}
  no.fill(0);
  /* a square for every grid line that crosses the surface, unless all four corners are hidden */
  let I=new Uint32Array(n*18),used=new Uint8Array(n);let m=0;
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0||raw[a]&raw[b]&raw[c]&raw[d])return;used[a]=used[b]=used[c]=used[d]=1;I[m]=a;I[m+3]=a;if(fl){I[m+1]=b;I[m+2]=c;I[m+4]=c;I[m+5]=d}else{I[m+1]=c;I[m+2]=b;I[m+4]=d;I[m+5]=c}m+=6};
  for(let q=0;q<n;q++){const o=cell[q],i=o%nx,j=(o/nx|0)%ny,k=o/sz|0;if(!i||!j||!k)continue;const s=V[o]<0;
    if(s!==V[o+1]<0)quad(id[o-sy-sz],id[o-sz],id[o],id[o-sy],s);
    if(s!==V[o+sy]<0)quad(id[o-1-sz],id[o-1],id[o],id[o-sz],s);
    if(s!==V[o+sz]<0)quad(id[o-1-sy],id[o-sy],id[o],id[o-1],s)}
  /* keep only the points in use */
  const to=new Int32Array(n);let c=0;
  for(let q=0;q<n;q++)if(used[q]){if(raw[q])alone(q);
    to[q]=c;if(c<q){for(let i=0;i<3;i++){P[c*3+i]=P[q*3+i];N[c*3+i]=N[q*3+i];X[c*3+i]=X[q*3+i];if(mirror)Y[c*3+i]=Y[q*3+i]}raw[c]=raw[q]}c++}
  n=c;I=I.slice(0,m);for(let q=0;q<m;q++)I[q]=to[I[q]];
  /* finish a point outside the block walk; neighbours usually come one after the other, so the last block is often still good */
  function alone(q){const x=P[q*3],y=P[q*3+1],z=P[q*3+2],r=2*h*r3;
    if(!no[0]||(x-wx)**2+(y-wy)**2+(z-wz)**2>r*r){wx=x;wy=y;wz=z;block(0,r+PROBE);f(x,y,z)}no[1]=0;block(2,PROBE);finish(q)}
  for(let g=0;g<refine;g++){
    /* the middle of every edge whose ends look different; a small table finds an edge again from its other triangle */
    let size=1024;while(size<m*2)size*=2;const key=new Float64Array(size),mid=new Int32Array(size),old=n;let out=new Uint32Array(m*2),u=0;
    const split=(a,b)=>{if(a>b){const t=a;a=b;b=t}
      const A=a*3,B=b*3;if(raw[a]|raw[b])return -1;
      const cr=Math.min(X[A+2],X[B+2])<-.12?Math.abs(X[A+2]-X[B+2])*2:0,bend=(1-N[A]*N[B]-N[A+1]*N[B+1]-N[A+2]*N[B+2])*6,sh=Math.abs(X[A+1]-X[B+1]),ao=Math.abs(X[A]-X[B])*2;
      let s=Math.max(cr,bend,sh,ao);if(mirror)s=Math.max(s,Math.abs(Y[A+1]-Y[B+1]),Math.abs(Y[A]-Y[B])*2);if(s*detail<.3)return -1;
      const k=a*4194304+b+1;let q=(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0&size-1;while(key[q]!==0&&key[q]!==k)q=q+1&size-1;if(key[q]===k)return mid[q];
      if(n===cell.length)grow();const o=n*3;for(let i=0;i<3;i++){P[o+i]=(P[A+i]+P[B+i])/2;N[o+i]=N[A+i]+N[B+i]}raw[n]=0;alone(n);key[q]=k;mid[q]=n;return n++};
    const tri=(a,b,c)=>{if(u+3>out.length)out=big(out,Uint32Array);out[u++]=a;out[u++]=b;out[u++]=c};
    for(let q=0;q<m;q+=3){let a=I[q],b=I[q+1],c=I[q+2],x=split(a,b),y=split(b,c),z=split(c,a);
      if(x<0&&y<0&&z<0){tri(a,b,c);continue}
      if(x>=0&&y>=0&&z>=0){tri(a,x,z);tri(x,b,y);tri(z,y,c);tri(x,y,z);continue}
      /* turn it so that the first edge is split, and the last is not */
      while(x<0||z>=0){let t=a;a=b;b=c;c=t;t=x;x=y;y=z;z=t}
      tri(x,b,y<0?c:y);if(y>=0)tri(x,y,c);tri(a,x,c)}
    I=out;m=u;if(n===old)break}
  /* and add the other half, if he really is the same on both sides */
  if(mirror){anywhere();for(let q=0;q<n;q+=61)if(Math.abs(f(-P[q*3],P[q*3+1],P[q*3+2])-f(P[q*3],P[q*3+1],P[q*3+2]))>.03)return null}
  if(mirror){const other=new Int32Array(n),half=n;while(cell.length<half*2)grow();if(I.length<m*2){const J=new Uint32Array(m*2);J.set(I.subarray(0,m));I=J}
    for(let q=0;q<half;q++){if(P[q*3]===0){other[q]=q;continue}const o=q*3,t=n*3;other[q]=n++;
      P[t]=-P[o];N[t]=-N[o];P[t+1]=P[o+1];P[t+2]=P[o+2];N[t+1]=N[o+1];N[t+2]=N[o+2];X[t]=Y[o];X[t+1]=Y[o+1];X[t+2]=X[o+2]}
    for(let q=0;q<m;q+=3){I[m+q]=other[I[q]];I[m+q+1]=other[I[q+2]];I[m+q+2]=other[I[q+1]]}m*=2}
  anywhere();
  return{P:P.slice(0,n*3),N:N.slice(0,n*3),X:X.slice(0,n*3),I:I.slice(0,m)}}
/* corner shadow: how far above the skin to look. Then: how much further than its size a cube may be from the surface before it is skipped
   (some shapes only give a rough distance); the same for the smallest cubes, where missed ones are found through their neighbours;
   and how close to the surface the rough map asks at every point. */
const AO=[.5,1.2,2.5,4.5],SLACK=1.15,TIGHT=.8,NEARBY=.8;
return{Group,mix,cl,add,sub,nor,cross,lerp,len,dot,smin,smax,mesh,map,block,inside,anywhere};
})();
if(typeof module!=='undefined')module.exports=Sculpt;
