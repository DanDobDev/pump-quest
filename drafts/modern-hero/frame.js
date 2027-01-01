/* Sizes, proportions and joints that every part of the body shares. Growth z: s c b a q h g f = shoulders, chest, back, arms, quads, hamstrings, glutes, calves, each 0 to 1. Feet at y 0, he is about 107 tall, front is +z. */
const Frame=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{mix,cl,sub,nor}=S;
return function(z,st,gear={},look={}){
  const G=1.95,[s,c,b,a,q,h,g,f]=['s','c','b','a','q','h','g','f'].map(k=>(z[k]||0)*G),all=cl((s+c+b+a)/4/G),legs=cl((q+h+g+f)/4/G);
  const A=st==='anime',H=st==='hero',R=st==='real'||st==='comic',cut=mix(1.4,.4,all)*(H?1.35:A?.9:1),legCut=mix(1.4,.42,legs)*(H?1.3:1);
  const hipY=A?55.8:H?49.5:53;
  const w=A?.88:H?.92:.97; /* waist and hip width */
  /* joints: shoulder, elbow, wrist, hip, knee, ankle (his left side; the right mirrors it) */
  const sh=[12.5+s*.75+b*.65+c*.3,84.9-s*.45,-.8],out=(A?3:3.1)+b*.65+s*.3+a*.5,wide=Math.max(q,h)*.95,el=[sh[0]+out,68.2,-1.6],wr=[el[0]-.3+wide*.55+(H?.4:0),54.4,2.9],up=nor(sub(el,sh)),lo=nor(sub(wr,el));
  const hj=[4.4*w+wide,hipY,-.2],kn=[5.5+wide*.9,29.4,.6],an=[6.2+wide*.7,5.6,-1.3];
  /* head: sizes are written for a head whose chin is at 94; L() puts them in place */
  const hc=H?1.24:A?1.06:1.05+.06*all,hy=92.4,L=(p)=>[p[0]*hc,hy+(p[1]-94)*hc,p[2]*hc+.4],r3=r=>r.map(v=>v*hc);
  const beltY=hipY+4.1,hem=hipY-11.5;
  return{s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem,st}};
})();
if(typeof module!=='undefined')module.exports=Frame;
