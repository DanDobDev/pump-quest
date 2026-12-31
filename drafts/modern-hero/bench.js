/* node bench.js [coarseness] [rounds]: processor ms for a whole hero: first (cold), best from scratch, best when only his shoulders grew */
const M=require('./make.js'),z={};for(const k of 'scbaqhgf')z[k]=.8;const c=()=>process.cpuUsage().user/1e3,r=[],g=[],n=+(process.argv[3]||6);let H;
const go=()=>{const t=c();H=M.hero(z,'anime',{belt:1},{turn:.22},+(process.argv[2]||1.7));return c()-t};
for(let i=0;i<n;i++){M.forget();r.push(go());z.s+=.01;g.push(go())}
M.forget();go();const v=H.parts.reduce((a,p)=>a+p.P.length/3,0),i=H.parts.reduce((a,p)=>a+p.I.length/3,0);
console.log('cold',r[0].toFixed(0),'best',Math.min(...r).toFixed(0),'growth only',Math.min(...g).toFixed(0),'| points',v,'triangles',i,'packed MB',(M.pack(H).buf.byteLength/1e6).toFixed(2),'|',Object.entries(H.times).map(([k,v])=>k+':'+v.toFixed(0)).join(' '));
