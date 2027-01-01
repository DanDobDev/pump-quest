/* Puts the parts together into one distance function.
   Materials: 0 skin, 1 shorts, 3 shoe, 4 sole, 5 hair, 6 eye, 7 steel, 8 cape, 11 gold, 12 leather, 13 sock */
const Body=(()=>{
const N=typeof module!=='undefined',S=N?require('./sculpt.js'):Sculpt,{cl,mix,smin}=S;
const need=n=>N?require('./'+n.toLowerCase()+'.js'):null;
function make(z,st,gear,look){
  const F=(N?need('Frame'):Frame)(z,st,gear,look),{hipY,hy}=F,P={};
  for(const[n,m]of[['Torso',N||Torso],['Arm',N||Arm],['Leg',N||Leg],['Head',N||Head],['Hair',N||Hair],['Gear',N||Gear]])Object.assign(P,(N?need(n):m)(F));
  const {torso,arm,leg,head}=P,turn=F.look.turn||0,cs=Math.cos(turn),sn=Math.sin(turn);
  /* layer -1 is everything; otherwise only that material, so each gets its own clean-edged mesh */
  let layer=-1,em=0;const ed=new Float64Array(1),put=(v,k)=>{if((layer<0||k===layer)&&v<ed[0]){ed[0]=v;em=k}};
  function headAt(X,y,Z){
    const px=X*cs-Z*sn,pz=X*sn+Z*cs,x=Math.abs(px),skull=head.d(x,y,pz,60),[d,ball]=P.eyesAt(x,y,pz,skull);
    if(layer)put(ball,6);if(layer<0||layer===5){const v=P.hairAt(px,y,pz,skull);put(P.onHair?P.onHair(px,y,pz,skull,v):v,5)}if(layer)P.onHead(px,y,pz,put,skull);return d}
  /* where arm meets body: a firm line beside chest and back once he has muscle, soft over the top of the shoulder.
     The armpit is a clean round vault, never a slit thinner than the mesh can draw */
  const firm=cl((F.s+F.c)/3.2),pit=79.4-F.s*.65,PIT=.58,seam=y=>mix(1+cl((y-76)/5)*1.3,1+2*cl((y-81.5)/4),firm);
  /* distance at a point; each material skips the work it has no use for: skin needs no clothes, hair and eyes need no body */
  function d(X,y,Z){
    const x=Math.abs(X);ed[0]=60;em=0;let d,am=60,core;
    if(layer===5||layer===6){if(y>88)headAt(X,y,Z);return ed[0]}
    if(y>88){d=smin(headAt(X,y,Z),torso.d(x,y,Z,60),.9);am=arm.d(x,y,Z,d+5);d=smin(d,am,seam(y));core=d}
    else{const to=y>hipY-14?torso.d(x,y,Z,60):60,lg=y<hipY+13?leg.d(x,y,Z,60):60;core=smin(to,lg,1.6);am=y>42?arm.d(x,y,Z,60):60;d=y>66?smin(core,am,seam(y)):Math.min(core,am);if(y<pit+4){const g=Math.abs(core-am)*.5,t=Math.max(0,y-pit)*.45;d=-smin(-d,Math.sqrt(g*g+t*t)-PIT,1)}}
    if(layer===0)return d;
    P.onBody(X,y,Z,x,am,core,P,put);
    if(layer<0&&d<=ed[0]){em=0;return d}
    return ed[0]}
  /* the same with the material: [distance, material] */
  const f=(X,y,Z)=>{const v=d(X,y,Z);return[v,layer>0?layer:em]};
  /* how much nearer the arm is than the rest of him: tells a hand from the thigh beside it */
  const arms=(X,y,Z)=>{const x=Math.abs(X);return Math.min(torso.d(x,y,Z,60),leg.d(x,y,Z,60))-arm.d(x,y,Z,60)};
  return{f,d,arms,only:l=>{layer=l},strand:P.strandAt&&((X,y,Z)=>P.strandAt(X*cs-Z*sn,y,X*sn+Z*cs)),hem:F.hem,hc:F.hc,hy,info:F}}
return{make};
})();
if(typeof module!=='undefined')module.exports=Body;
