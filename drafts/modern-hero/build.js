/* node build.js <name> <style> <json z> <json gear> <json look> <coarseness: 1 = final, 1.7 = quick> -> $OUT/name.bin and .json, meshes for view.html */
const S=require('./sculpt.js'),B=require('./body.js'),fs=require('fs');
const [,,name,st,z='{}',gear='{}',look='{}',res='1.7']=process.argv,k=+res,lookO=JSON.parse(look);
const t0=Date.now(),b=B.make(JSON.parse(z),st,JSON.parse(gear),lookO),light=S.nor([-.55,.75,.62]);
const PARTS=process.env.PARTS?.split(',').map(Number); /* PARTS=0,5 builds only skin and hair */
const run=(l,lo,hi,h)=>{if(PARTS&&!PARTS.includes(l))return null;b.only(l);const m=S.mesh(b.f,lo,hi,h);if(!m.P.length)return null;const f=b.f,F=S.finish((x,y,z)=>{b.only(l);return f(x,y,z)},m,h,light,(x,y,z)=>{b.only(-1);return f(x,y,z)});return F};
const g=JSON.parse(gear),I=b.info,hx=I.beltY-20,top=b.hy+20,parts=[
 run(0,[-32,3,-13],[32,b.hy-.6,13],.42*k),run(0,[-8,b.hy-1,-9],[8,b.hy+15,10.5],.17*k),run(5,[-10.5,b.hy-1,-10.5],[10.5,top,12.5],.19*k),
 st!=='anime'&&run(6,[-5,b.hy+3,-2],[5,b.hy+10,8],.14*k),
 run(1,[-13,b.hem-2,-13],[13,I.beltY+2,11],.34*k),run(13,[-11,5,-6],[11,15,4],.25*k),run(3,[-14,-.5,-7],[14,12,13],.28*k),run(4,[-15,-.5,-9],[15,3,14],.28*k),
 g.belt&&run(12,[-13,I.beltY-3,-10],[13,I.beltY+3,10],.25*k),(g.belt||g.crown)&&run(11,[-8,g.belt?I.beltY-3:b.hy+8,-8],[8,b.hy+18,10],.22*k),
 g.cuffs&&run(7,[-32,50,-5],[32,66,7],.25*k),g.cape&&run(8,[-19,11,-20],[19,91,7],.45*k)].filter(Boolean);
const t1=Date.now()-t0;
/* head-local position, so faces can be painted on */
const tn=lookO.turn||0,cs=Math.cos(tn),sn=Math.sin(tn),bufs=[],meta={st,belt:I.beltY,hem:b.hem,hc:b.hc,hy:b.hy,turn:tn,parts:[],ms:t1};
for(const p of parts){meta.parts.push({v:p.P.length/3,i:p.I.length});for(const a of[p.P,p.N,p.X,p.I])bufs.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength))}
fs.writeFileSync((process.env.OUT||'/tmp')+'/'+name+'.bin',Buffer.concat(bufs));fs.writeFileSync((process.env.OUT||'/tmp')+'/'+name+'.json',JSON.stringify(meta));console.log(name,meta.parts.map(p=>p.v).join('+'),t1+'ms');
