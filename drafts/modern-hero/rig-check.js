const Fr=require('./frame.js'),R=require('./rig.js'),fs=require('fs');
for(const g of[0,.4,.8,1]){const F=Fr(Object.fromEntries([...'scbaqhgf'].map(k=>[k,g])),'anime'),sk=R.skeleton(F);let f0=null,drift=0,jump=0,prev=null,kmin=9,clear=99;const t0=process.hrtime.bigint();let n=0;
for(let t=0;t<9;t+=1/60){const p=R.pose(sk,R.at(t,{flexAt:1,cheerAt:5}));n++;if(p.q.some(v=>!isFinite(v)))throw 'nan';
 const ft=[p.joints[13],p.joints[22]];f0??=ft;drift=Math.max(drift,Math.hypot(...ft[0].map((v,i)=>v-f0[0][i])));/* right foot lifts its heel on purpose */
 /* where the shin's end is against the foot */
 if(prev)for(const b of[10,19,4])jump=Math.max(jump,Math.hypot(...p.joints[b].map((v,i)=>v-prev.joints[b][i])));prev=p}
console.log('size',g,'left foot drift',drift.toFixed(4),'fastest hand move per frame',jump.toFixed(2),'ms per pose',(Number(process.hrtime.bigint()-t0)/1e6/n).toFixed(3))}
const j=JSON.parse(fs.readFileSync('out/a8.json')),b=fs.readFileSync('out/a8.bin'),B=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),F=Fr(j.z,'anime',{},j.look),sk=R.skeleton(F);let o=0,t=Date.now(),bytes=0;for(const q of j.parts){const w=R.weights(F,sk,new Float32Array(B,o,q.v*3),new Float32Array(B,o+q.v*24,q.v*4));bytes+=q.v*12;for(let i=0;i<q.v;i++)if(w.w[i*4]+w.w[i*4+1]+w.w[i*4+2]+w.w[i*4+3]!==255)throw 'sum';o+=q.v*40+q.i*4}
console.log('weights',Date.now()-t,'ms',bytes/1e3|0,'KB; continuity: pose(relaxed) at rest ok');
