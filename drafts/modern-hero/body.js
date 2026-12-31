/* Puts the parts together into one distance function.
   Materials: 0 skin, 1 shorts, 3 shoe, 4 sole, 5 hair, 6 eye, 7 steel, 8 cape, 11 gold, 12 leather, 13 sock */
const Body=(()=>{
const N=typeof module!=='undefined',S=N?require('./sculpt.js'):Sculpt,{cl,smin}=S;
const need=n=>N?require('./'+n.toLowerCase()+'.js'):null;
function make(z,st,gear,look){
  const F=(N?need('Frame'):Frame)(z,st,gear,look),{hipY,hy}=F,P={};
  for(const[n,m]of[['Torso',N||Torso],['Arm',N||Arm],['Leg',N||Leg],['Head',N||Head],['Hair',N||Hair],['Gear',N||Gear]])Object.assign(P,(N?need(n):m)(F));
  const {torso,arm,leg,head}=P,turn=F.look.turn||0,cs=Math.cos(turn),sn=Math.sin(turn);
  /* layer -1 is everything; otherwise only that material, so each gets its own clean-edged mesh */
  let layer=-1,ed=60,em=0;const put=(v,k)=>{if((layer<0||k===layer)&&v<ed){ed=v;em=k}};
  function headAt(X,y,Z){
    const px=X*cs-Z*sn,pz=X*sn+Z*cs,x=Math.abs(px),skull=head.d(x,y,pz,60),[d,ball]=P.eyesAt(x,y,pz,skull);
    put(ball,6);put(P.hairAt(px,y,pz,skull),5);P.onHead(px,y,pz,put);return d}
  function f(X,y,Z){
    const x=Math.abs(X);ed=60;em=0;let d,am=60,core;
    if(y>88){d=smin(headAt(X,y,Z),torso.d(x,y,Z,60),.9);am=arm.d(x,y,Z,d+2);d=smin(d,am,2.3);core=d}
    else{const to=y>hipY-14?torso.d(x,y,Z,60):60,lg=y<hipY+13?leg.d(x,y,Z,60):60;core=smin(to,lg,1.6);am=y>44?arm.d(x,y,Z,60):60;d=y>66?smin(core,am,1+cl((y-76)/5)*1.3):Math.min(core,am)}
    P.onBody(X,y,Z,x,am,core,P,put);
    if(layer===0)return[d,0];if(layer>0)return[ed,layer];
    return ed<d?[ed,em]:[d,0]}
  return{f,only:l=>{layer=l},hem:F.hem,hc:F.hc,hy,info:F}}
return{make};
})();
if(typeof module!=='undefined')module.exports=Body;
