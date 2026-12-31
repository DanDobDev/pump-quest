/* Clothes and loot. Each piece calls put(distance, material number) */
const Gear=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,smin,smax}=S;
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  /* worn on the head; px,pz turn with it, ly and hc as in frame.js */
  function onHead(px,y,pz,put){const ly=(y-hy)/hc+94;
    if(gear.crown){const rr=Math.hypot(px/1,pz*.86+.6)-5.55*hc,yy=ly-105.6,tooth=1.2+1.5*Math.abs(((Math.atan2(px,pz)/Math.PI*5+20)%1)*2-1);const cr=smax(Math.abs(rr)-.32,Math.max(-1.1-yy,yy-tooth),.25);put(cr,11)}}
  /* worn on the body: x is mirrored, X is not; arm and core are the distances to the skin; P has the parts */
  function onBody(X,y,Z,x,am,core,P,put){const {torso,shoe,sole}=P;
    if(y<beltY+3&&y>hem-3){
      /* shorts: the same body, one cloth thicker, cut at the hem */
      const flare=cl((beltY-y)/22),fold=Math.sin(x*1.9+y*.35+Z*.6)*.1*flare,sd=smax(core-(.4+flare*(R?.45:H?.6:.4)+fold),Math.max(y-beltY,hem-y+(x-6)*.12),.25);
      put(sd,1)
      if(gear.belt){const bd=smax(core-1.15,Math.abs(y-beltY+.6)-1.6,.4),bk=smax(Math.max(Math.abs(X)-2.6,Math.abs(y-beltY+.6)-2.1),Math.max(core-2,Z<0?9:-9),.4);put(bd,12);put(bk,11)}
    }
    if(gear.cuffs&&y<68&&y>50){const t=-(y-el[1])/(el[1]-wr[1]),cd=smax(am-.42,Math.abs(t-.8)*(el[1]-wr[1])-2.5,.35);put(cd,7)}
    if(y<18){const sd=shoe.d(x,y,Z,60),so=sole(x,y,Z);const top=smax(sd,y-(9.2-(Z>0?1.2:0)),.4);put(top,3);put(so,4);
      const sock=smax(core-.32,Math.max(y-13.4,7-y),.2);put(sock,13)}
    if(gear.cape&&y>10&&y<91){const t=(88-y)/76,wv=Math.sin(X*.62+1)*(.2+t*1.2)+Math.sin(X*.31)*t,zz=-7.4-b*2.2-g*1.5*cl(t*3)-t*3.2-wv*.8+(Math.abs(X)/(11+t*6))**2*2.6,cp=Math.max((Math.abs(Z-zz)-.38)*.75,x-(9.6+s+t*6.5+Math.sin(y*.3)*.2),13-y,y-(88.5-(x>5?(x-5)*.2:0)));put(cp,8);
      if(y>78){const cl2=Math.max(Math.abs(torso.d(x,y,Z,60)-.7)-.35,Math.abs(y-(87.6-(x-3)*-.02))-1.5,x-(9.6+s),-(Z+9),Z-3.4);put(cl2,8)}}
  }
  return{onHead,onBody}};
})();
if(typeof module!=='undefined')module.exports=Gear;
