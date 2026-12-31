/* One sculpted body for several art styles. Muscles are soft shapes blended into one skin (a distance field), then turned into a mesh. */
const Sculpt=(()=>{
'use strict';
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
class Group{
  constructor(){this.p=[]}
  /* ellipsoid; axes u (r0), v (r1), n (r2) */
  ell(c,r,k=1,ax){this.p.push({t:0,c,r,k,ax,R:Math.max(...r)});return this}
  /* muscle from A to B, w wide, d deep, facing n */
  mus(A,B,w,d,n,k=1,ext=1.08){const u=nor(sub(B,A));let m=nor(add(n,u,-dot(n,u)));const v=cross(m,u);return this.ell(lerp(A,B,.5),[w,len(sub(B,A))/2*ext,d],k,[v,u,m])}
  cone(A,B,a,b,k=1){const ba=sub(B,A);this.p.push({t:1,A,ba,l2:dot(ba,ba),a,b,k,c:lerp(A,B,.5),R:len(ba)/2+Math.max(a,b)});return this}
  /* several shapes that act as one muscle */
  one(g,c,R,k){this.p.push({t:2,g,c,R,k});return this}
  cut(c,r,k=1,ax){this.p.push({t:0,c,r,k,ax,R:Math.max(...r),neg:1});return this}
  d(x,y,z,far=1e9){
    let d=far;
    for(const p of this.p){
      const dx=x-p.c[0],dy=y-p.c[1],dz=z-p.c[2];let e;
      if(p.neg){if(dx*dx+dy*dy+dz*dz>(p.R+p.k+Math.max(0,-d)+3)**2)continue}
      else{const q=d+p.k+p.R;if(q<0||dx*dx+dy*dy+dz*dz>q*q)continue}
      if(p.t===0){let a=dx,b=dy,c=dz;if(p.ax){const[u,v,n]=p.ax;a=dx*u[0]+dy*u[1]+dz*u[2];b=dx*v[0]+dy*v[1]+dz*v[2];c=dx*n[0]+dy*n[1]+dz*n[2]}
        const r=p.r,k0=Math.sqrt((a/r[0])**2+(b/r[1])**2+(c/r[2])**2),k1=Math.sqrt((a/r[0]**2)**2+(b/r[1]**2)**2+(c/r[2]**2)**2);e=k1<1e-9?-Math.min(...r):k0*(k0-1)/k1}
      else if(p.t===2)e=p.g.d(x,y,z,50);
      else{const ax=x-p.A[0],ay=y-p.A[1],az=z-p.A[2],h=cl((ax*p.ba[0]+ay*p.ba[1]+az*p.ba[2])/p.l2);e=Math.hypot(ax-p.ba[0]*h,ay-p.ba[1]*h,az-p.ba[2]*h)-mix(p.a,p.b,h)}
      if(p.neg){const h=Math.max(p.k-Math.abs(d+e),0)/p.k;d=Math.max(d,-e)+h*h*p.k*.25}
      else{const h=Math.max(p.k-Math.abs(d-e),0)/p.k;d=Math.min(d,e)-h*h*p.k*.25}
    }
    return d}
}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const smax=(a,b,k)=>-smin(-a,-b,k);
/* turn a distance function into a mesh (surface nets), only looking near the surface */
function mesh(f,lo,hi,h){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz).fill(9),B=6,at=(i,j,k)=>i+nx*(j+ny*k),rad=B*h*.9;
  const need=new Uint8Array(nx*ny*nz);
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
    const d=f(lo[0]+(i+B/2)*h,lo[1]+(j+B/2)*h,lo[2]+(k+B/2)*h)[0];if(Math.abs(d)>rad*2.2){if(d<0)for(let c=k;c<Math.min(nz,k+B);c++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)V[at(a,b,c)]=-9;continue}
    for(let c=k;c<Math.min(nz,k+B);c++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)V[at(a,b,c)]=f(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h)[0]}
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];
  const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const v=C.map(c=>V[at(i+c[0],j+c[1],k+c[2])]);let m=0;for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(!m||m===255)continue;
    let s=[0,0,0],c=0;for(const[a,b]of E)if(v[a]<0!==v[b]<0){const t=v[a]/(v[a]-v[b]);for(let q=0;q<3;q++)s[q]+=mix(C[a][q],C[b][q],t);c++}
    id[at(i,j,k)]=P.length/3;P.push(lo[0]+(i+s[0]/c)*h,lo[1]+(j+s[1]/c)*h,lo[2]+(k+s[2]/c)*h)}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const v=V[at(i,j,k)]<0;
    if(v!==V[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],v);
    if(v!==V[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],v);
    if(v!==V[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],v)}
  return{P,I}}
/* normals, material, soft corner shadow, light shadow and crease per point */
function finish(f,M,h,light,all=f){
  const n=M.P.length/3,N=new Float32Array(n*3),X=new Float32Array(n*4),e=h*.6;
  for(let i=0;i<n;i++){const x=M.P[i*3],y=M.P[i*3+1],z=M.P[i*3+2],D=(a,b,c)=>f(a,b,c)[0],DA=(a,b,c)=>all(a,b,c)[0];
    const g=nor([D(x+e,y,z)-D(x-e,y,z),D(x,y+e,z)-D(x,y-e,z),D(x,y,z+e)-D(x,y,z-e)]);N.set(g,i*3);
    const d0=f(x,y,z);M.P[i*3]-=g[0]*d0[0]*.8;M.P[i*3+1]-=g[1]*d0[0]*.8;M.P[i*3+2]-=g[2]*d0[0]*.8;
    let ao=0,w=1,W=0;for(const s of[.5,1.2,2.5,4.5]){ao+=w*cl((s-DA(x+g[0]*s,y+g[1]*s,z+g[2]*s))/s);W+=w;w*=.75}
    let sh=1;for(let t=.7;t<34;){const d=DA(x+g[0]*.35+light[0]*t,y+g[1]*.35+light[1]*t,z+g[2]*.35+light[2]*t);sh=Math.min(sh,7*d/t);if(sh<.01)break;t+=cl(d,.35,3)}
    /* how hollow the surface is just here */
    const r=.75,u=nor(Math.abs(g[1])<.9?cross(g,[0,1,0]):cross(g,[1,0,0])),v=cross(g,u);let cv=0;for(const q of[u,v])cv+=D(x+q[0]*r,y+q[1]*r,z+q[2]*r)+D(x-q[0]*r,y-q[1]*r,z-q[2]*r);
    X.set([d0[1],cl(1-ao/W),cl(sh),cv/r],i*4)}
  return{P:new Float32Array(M.P),N,X,I:new Uint32Array(M.I)}}
return{Group,mix,cl,add,sub,nor,cross,lerp,len,dot,smin,smax,mesh,finish};
})();
if(typeof module!=='undefined')module.exports=Sculpt;
