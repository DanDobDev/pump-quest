/* Shoulders, arms and hands */
const Arm=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,smin,smax}=S;
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  const arm=new Group();
  const D=s*1.1;
  arm.cone(sh,el,2+a*.3,1.55+a*.25,1.5);
  arm.mus(add(sh,[-.2,1.3,1.1+D*.35]),add(sh,[1.1,-9-s*1.2,1.1]),1.9+D*.8,1.6+D*.9,[.1,0,1],cut);
  arm.mus(add(sh,[.7+D*.4,1.6+D*.2,-.1]),add(sh,[2.1+s*.4,-10-s*1.2,0]),2.1+D*.8,1.9+D*1.15,[1,.2,0],cut);
  arm.mus(add(sh,[-.2,1.2,-1.2-D*.3]),add(sh,[1.1,-8.8-s,-1.3]),1.9+D*.7,1.5+D*.9,[.1,0,-1],cut);
  const at=(t,o)=>add(add(sh,sub(el,sh),t),o);
  arm.mus(at(.22,[-.3,0,.7+a*.6]),at(1,[0,0,1+a*.35]),1.55+a*1.2,1.35+a*1.65,[-.1,0,1],cut);
  arm.mus(at(.14,[-.7-a*.2,0,-.9-a*.5]),at(.88,[-.5,0,-1-a*.3]),1.4+a*1.1,1.35+a*1.35,[-.35,0,-1],cut);
  arm.mus(at(.22,[.8+a*.6,0,-.8-a*.3]),at(.84,[.8+a*.2,0,-.9-a*.2]),1.2+a*1,1.1+a*1.2,[.75,0,-.7],cut);
  arm.mus(at(.5,[.9+a*.4,0,.4]),at(1.04,[.9,0,.6]),.85+a*.55,.8+a*.6,[1,0,.25],cut);
  const lt=(t,o)=>add(add(el,sub(wr,el),t),o);
  const F=H?1.3:1;arm.cone(el,wr,1.35+a*.2,(1.2+a*.12)*F,1.3);
  arm.mus(at(.84,[.9+a*.3,0,.7]),lt(.66,[.7,0,.35]),(1.2+a*.85)*F,(1.15+a*.85)*F,[.8,0,.7],cut);
  arm.mus(lt(-.06,[-.7-a*.3,0,.3]),lt(.78,[-.45,0,.1]),(1.25+a*.85)*F,(1.25+a*.8)*F,[-.8,0,.5],cut);
  arm.mus(lt(0,[.4,0,-.9-a*.2]),lt(.72,[.45,0,-.6]),1.1+a*.65,1+a*.65,[.4,0,-1],cut);
  /* hand: loose fist */
  const hs=(H?1.5:A?.94:1),P=add(wr,lo,3.3*hs),hb=o=>add(P,[o[0]*hs,o[1]*hs,o[2]*hs]);
  arm.cone(wr,add(wr,lo,1.6),1.25+a*.1,1.3*hs,1.2);arm.ell(hb([.2,.1,.1]),[1.12*hs,2.3*hs,1.9*hs],1.4);
  [[1.45,0],[.5,-.3],[-.45,-.25],[-1.35,.15]].forEach(([dz,dy],i)=>{const r=(.62-(i===3?.08:0))*hs,k=hb([.45,-1.8+dy*.6,dz]),m=hb([.35,-3.9+dy,dz*.95+.15]),t=hb([-1,-4.5+dy,dz*.88+.35]),e=hb([-1.35,-3.2+dy,dz*.85+.4]);arm.cone(k,m,r*1.05,r,.35);arm.cone(m,t,r,r*.92,.3);arm.cone(t,e,r*.92,r*.8,.3)});
  arm.cone(hb([-.2,.9,1.5]),hb([-.75,-1.3,2.5]),.85*hs,.72*hs,.7);arm.cone(hb([-.75,-1.3,2.5]),hb([-1.2,-3,2.05]),.7*hs,.56*hs,.3);
  return{arm}};
})();
if(typeof module!=='undefined')module.exports=Arm;
