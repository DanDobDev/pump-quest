/* node build.js <name> <style> <json z> <json gear> <json look> <coarseness: 1 = final, 1.7 = quick> -> $OUT/name.bin and .json, meshes for view.html
   PACK=1 writes the small format the app would use; PARTS=0,5 builds only skin and hair; TIME=1 shows processor ms per material */
const M=require('./make.js'),fs=require('fs');
const [,,name,st,z='{}',gear='{}',look='{}',res='1.7']=process.argv,out=(process.env.OUT||'/tmp')+'/'+name;
const c0=process.cpuUsage().user,H=M.hero(JSON.parse(z),st,JSON.parse(gear),JSON.parse(look),+res,{only:process.env.PARTS?.split(',').map(Number),hide:+(process.env.HIDE??.4),refine:+(process.env.SPLIT??1)}),ms=Math.round((process.cpuUsage().user-c0)/1e3);
let bufs=[],meta;
if(process.env.PACK){const p=M.pack(H);meta={...p.meta,ms};bufs=[Buffer.from(p.buf)]}
else{meta={...H.info,ms,parts:H.parts.map(p=>({v:p.P.length/3,i:p.I.length}))};
  for(const p of H.parts){
    const n=p.P.length/3,X=new Float32Array(n*4);for(let i=0;i<n;i++){X[i*4]=p.m;X.set(p.X.subarray(i*3,i*3+3),i*4+1)}
    for(const a of[p.P,p.N,X,p.I])bufs.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}}
fs.writeFileSync(out+'.bin',Buffer.concat(bufs));fs.writeFileSync(out+'.json',JSON.stringify(meta));
console.log(name,meta.parts.map(p=>p.v).join('+'),ms+'ms processor time');
if(process.env.TIME)console.log(Object.entries(H.times).map(([k,v])=>k+': '+v.toFixed(0)).join('  '));
