/* Does anything stick through him? node loot-check.js [coarseness] [sizes 0,0.5,1] [word in the outfit, to test only those]
   Every outfit is built, posed point by point on the processor (same sums as the shader in rig.js) and then checked:
   poke  = points of skin, shorts, hair or socks that lie just in front of a piece of loot that should cover them
   torn  = edges of loot that a pose pulls to more than three times their length: its points follow different bones
   loose = pieces of loot that touch nothing */
const Make=require('./make.js'),Rig=require('./rig.js'),Frame=require('./frame.js');
const [,,res='1.8',sizes='0,0.5,1',only='']=process.argv;
const OUTFITS=[
 {head:'bobble',hands:'gloves',waist:'string',body:'tshirt',feet:'sock',held:'bottle'},
 {head:'sweatband',hands:'mitts',waist:'belt',body:'hoodie',back:'bag',feet:'plimsolls',held:'shaker'},
 {head:'headphones',waist:'girdle',body:'tabard',back:'cloak',feet:'flats',held:'clips'},
 {head:'helm',hands:'gauntlets',waist:'sash',body:'cuirass',back:'towel',feet:'boots',held:'drowned'},
 {head:'crown',hands:'heron',waist:'belt',body:'aegis',back:'mantle',feet:'greaves',held:'hum'},
 {head:'crown',waist:'belt',back:'mantle',held:'bottle'},{waist:'sash',back:'cloak',cuffs:1},{waist:'girdle',back:'bag'},{waist:'string',back:'towel'},
 {body:'hoodie',back:'mantle',waist:'sash'},{body:'cuirass',back:'bag',waist:'girdle'}];
const POSES={rest:null,stand:{},flex:{flex:1},cheer:{cheer:1}},NAME={0:'skin',1:'shorts',2:'trim',3:'shoe',4:'sole',5:'hair',6:'eye',7:'steel',8:'red',11:'gold',12:'black',13:'sock',14:'cream',15:'slate',16:'orange',17:'green',18:'leather',19:'silk',20:'dark',21:'glow',22:'ruby',23:'bronze',24:'plastic',25:'rope',26:'blue',27:'navy'};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* the shader, for one part */
function move(p,w,po){const n=p.P.length/3,P=new Float32Array(n*3),N=new Float32Array(n*3),B=po.q,ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
  for(let i=0;i<n;i++){const o=i*3,q=i*4,up=po.lift[p.P[o]>0?0:1],nn=[p.N[o],p.N[o+1],p.N[o+2]],s=(w.e[q]*po.amt[0]+w.e[q+2]*po.amt[1])/255,sw=w.e[q+3]/255*po.amt[2],gs=po.amt[0]+(po.amt[2]*Rig.LEAN/5*up-po.amt[0])*sw/(sw+w.e[q]/255*po.amt[0]+.02),g=[0,1,2].map(k=>(w.g[q+k]-128)/127.5*gs),cloth=w.g[q+3]===1,gn=g[0]*nn[0]+g[1]*nn[1]+g[2]*nn[2],m=nn.map((v,k)=>v-g[k]+v*gn),ml=Math.hypot(...m),v=nn.map((c,k)=>p.P[o+k]+c*s+(cloth?(w.g[q+k]-128)/127:m[k]/ml)*sw*up);
    const r=[0,0,0,0],d=[0,0,0,0],b0=w.j[q]*8;for(let k=0;k<4;k++){const b=w.j[q+k]*8,a=w.w[q+k]/255*(k&&B[b0]*B[b]+B[b0+1]*B[b+1]+B[b0+2]*B[b+2]+B[b0+3]*B[b+3]<0?-1:1);for(let c=0;c<4;c++){r[c]+=B[b+c]*a;d[c]+=B[b+4+c]*a}}
    const l=Math.hypot(...r);for(let c=0;c<4;c++){r[c]/=l;d[c]/=l}
    const t=(v)=>{const c=cross(r,v).map((x,k)=>x+r[3]*v[k]),e=cross(r,c);return v.map((x,k)=>x+2*e[k])},a=t(v),e=cross(r,d);
    for(let k=0;k<3;k++)P[o+k]=a[k]+2*(r[3]*d[k]-d[3]*r[k]+e[k]);N.set(t(nn),o)}
  return{m:p.m,P,N,I:p.I}}
/* a list of triangles per box of space, to find what a short ray hits. The outside of a triangle is where its normal points */
const CELL=1.5,key=(i,j,k)=>(i+64)+(j+16)*128+(k+64)*32768;
function grid(parts){const G=new Map();parts.forEach((p,pi)=>{for(let t=0;t<p.I.length;t+=3){const c=[0,1,2].map(a=>[0,1,2].map(k=>p.P[p.I[t+k]*3+a])),lo=c.map(v=>Math.floor(Math.min(...v)/CELL)),hi=c.map(v=>Math.floor(Math.max(...v)/CELL));
  for(let k=lo[2];k<=hi[2];k++)for(let j=lo[1];j<=hi[1];j++)for(let i=lo[0];i<=hi[0];i++){const q=key(i,j,k);let l=G.get(q);if(!l)G.set(q,l=[]);l.push(pi,t)}}});return{G,parts}}
/* nearest hit within T of o along d on a triangle that faces the start of the ray: [distance, part] */
function hit({G,parts},o,d,T,cos=.25){let best=T,who=-1,last=null;for(let s=0;s<=T+.4;s+=.4){const c=o.map((v,a)=>Math.floor((v+d[a]*Math.min(s,T))/CELL)),q=key(...c);if(q===last)continue;last=q;const l=G.get(q);if(!l)continue;
  for(let u=0;u<l.length;u+=2){const p=parts[l[u]],t=l[u+1],V=[0,1,2].map(k=>{const v=p.I[t+k]*3;return[p.P[v],p.P[v+1],p.P[v+2]]}),e1=V[1].map((v,a)=>v-V[0][a]),e2=V[2].map((v,a)=>v-V[0][a]),h=cross(d,e2),a=e1[0]*h[0]+e1[1]*h[1]+e1[2]*h[2];if(Math.abs(a)<1e-9)continue;
    const n=cross(e1,e2),nl=Math.hypot(...n),nd=(n[0]*d[0]+n[1]*d[1]+n[2]*d[2])/nl;if(nd>-cos)continue;
    const s0=o.map((v,k)=>v-V[0][k]),f=(s0[0]*h[0]+s0[1]*h[1]+s0[2]*h[2])/a;if(f<0||f>1)continue;const g=cross(s0,e1),w=(d[0]*g[0]+d[1]*g[1]+d[2]*g[2])/a;if(w<0||f+w>1)continue;const r=(e2[0]*g[0]+e2[1]*g[1]+e2[2]*g[2])/a;if(r>=.02&&r<best){best=r;who=l[u]}}}return who<0?null:[best,who]}
module.exports={OUTFITS,POSES,NAME,move,grid,hit};
if(require.main!==module)return;
const worst=[];
for(const g of sizes.split(',').map(Number))for(const gear of OUTFITS){const name=Object.values(gear).join('+');if(only&&!name.includes(only))continue;
  const z=Object.fromEntries([...'scbaqhgf'].map(k=>[k,g])),H=Make.hero(z,'real',gear,{},+res),F=Frame(z,'real',gear,{}),sk=Rig.skeleton(F);
  const W=H.parts.map(p=>{const n=p.P.length/3,X=new Float32Array(n*4).fill(p.m);for(let i=0;i<n;i++)X[i*4+3]=p.X[i*3+2];return Rig.weights(F,sk,p.P,X)}),body=m=>m<7||m===13,grip=[F.wr[0],F.wr[1]-6,F.wr[2]];let line='';
  for(const[pn,o]of Object.entries(POSES)){const po=o?Rig.pose(sk,Rig.at(0,{calm:1,...o})):Rig.rest(sk),Q=H.parts.map((p,i)=>move(p,W[i],po)),L=Q.filter((p,i)=>!body(p.m)),LG=grid(L),poke={};
    Q.forEach((p,i)=>{if(![0,1,5,13].includes(p.m))return;const R=H.parts[i].P;for(let v=0;v<p.P.length/3;v++){const a=v*3;
      if(gear.held&&Math.hypot(Math.abs(R[a])-grip[0],R[a+1]-grip[1],R[a+2]-grip[2])<7)continue; /* fingers do lie in front of what they hold */
      const n=[p.N[a],p.N[a+1],p.N[a+2]],h=hit(LG,[p.P[a]+n[0]*.02,p.P[a+1]+n[1]*.02,p.P[a+2]+n[2]*.02],n.map(k=>-k),1.1,.8);
     
      if(h){const k=NAME[p.m]+'>'+NAME[L[h[1]].m];const e=poke[k]||(poke[k]={n:0,d:0,at:null});e.n++;if(h[0]>e.d){e.d=h[0];e.at=[R[a],R[a+1],R[a+2]].map(Math.round)}}}});
    const t=Object.entries(poke).filter(e=>e[1].n>3).sort((a,b)=>b[1].n*b[1].d-a[1].n*a[1].d).slice(0,5);for(const[k,e]of t)worst.push([e.n*e.d,`size ${g} ${pn} ${name}: ${k} ${e.n} points, up to ${e.d.toFixed(2)} at ${e.at}`]);
    let torn=0,where='';L.forEach(p=>{const R=H.parts[Q.indexOf(p)].P,l=(P,a,b)=>Math.hypot(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2]);for(let t=0;t<p.I.length;t+=3){const a=p.I[t]*3,b=p.I[t+1]*3,d=l(p.P,a,b);if(d>1.2&&d>3*l(R,a,b)){torn++;where=NAME[p.m]+'@'+[R[a],R[a+1],R[a+2]].map(Math.round)}}});
    line+=`  ${pn}: ${t.map(([k,e])=>k+' '+e.n+'/'+e.d.toFixed(1)+'@'+e.at).join(', ')||'clean'}${torn>20?`, TORN ${torn} ${where}`:''}\n`}
  /* pieces that touch nothing: join points that share a triangle, then look for the nearest other thing */
  const A=grid(H.parts);let loose='';H.parts.forEach((p,pi)=>{if(body(p.m))return;const n=p.P.length/3,r=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(r[i]!==i)i=r[i]=r[r[i]];return i};for(let t=0;t<p.I.length;t+=3){r[f(p.I[t])]=f(p.I[t+1]);r[f(p.I[t])]=f(p.I[t+2])}
    const S=new Map();for(let i=0;i<n;i++){const q=f(i);let s=S.get(q);if(!s)S.set(q,s=[]);s.push(i)}
    const near=c=>{const l=A.G.get(key(...c.map(v=>Math.floor(v/CELL))))||[];for(let w=0;w<l.length;w+=2)if(l[w]!==pi){const q=H.parts[l[w]],v=q.I[l[w+1]]*3;if(Math.hypot(q.P[v]-c[0],q.P[v+1]-c[1],q.P[v+2]-c[2])<1.4)return true}return false};
    for(const s of S.values()){let touch=s.length<12;for(let u=0;u<s.length&&!touch;u+=Math.max(1,s.length>>8)){const a=s[u]*3;touch=near([0,1,2].map(k=>p.P[a+k]))||near([0,1,2].map(k=>p.P[a+k]-p.N[a+k]*.8))}
      if(!touch)loose+=` ${NAME[p.m]} ${s.length}pts@${[0,1,2].map(k=>Math.round(p.P[s[0]*3+k]))}`}});
  console.log(`size ${g} ${name}${loose?'\n  LOOSE:'+loose:''}\n${line.trimEnd()}`)}
console.log('\nWorst first:');worst.sort((a,b)=>b[0]-a[0]).slice(0,15).forEach(w=>console.log(' ',w[1]));
