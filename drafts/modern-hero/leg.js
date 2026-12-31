/* Legs, glutes and shoes */
const Leg=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,smin,smax}=S;
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  const leg=new Group();
  const T=(t,o)=>add(add(hj,sub(kn,hj),t),o),U=(t,o)=>add(add(kn,sub(an,kn),t),o);
  leg.cone(hj,kn,3.5,2.1,2);
  leg.mus(T(.02,[.1,0,1.7+q*.6]),T(.94,[0,0,1.3+q*.25]),2+q*.85,1.7+q*1.6,[0,0,1],legCut);
  leg.mus(T(.04,[1.8+q*.95,0,.5]),T(.95,[1.35+q*.45,0,.7]),2+q*1.05,1.8+q*1.55,[.85,0,.55],legCut);
  leg.mus(T(.46,[-1.3-q*.2,0,.9+q*.4]),T(1.02,[-1.55,0,1+q*.3]),1.5+q*.95,1.3+q*1.4,[-.7,0,.75],legCut);
  leg.mus(T(-.04,[-1.3,0,-.4]),T(.66,[-1.1,0,-.4]),2+q*.4,2.4+h*.4+q*.3,[-.3,0,1],2);
  leg.mus(T(.12,[1.1,0,-1.7-h*.6]),T(1.05,[1.3,0,-1-h*.15]),1.6+h*.7,1.4+h*1.6,[.35,0,-1],legCut);
  leg.mus(T(.12,[-.9,0,-1.8-h*.6]),T(1.05,[-1.3,0,-1-h*.15]),1.6+h*.6,1.4+h*1.55,[-.3,0,-1],legCut);
  leg.ell([3.9*w+g*.35+wide*.4,hipY+.6-g*.5,-2.4-g*.75],[3.4+g*.75,4.2+g*.75,2.8+g*1.9],1.6);
  leg.ell(add(kn,[0,.2,1.5]),[1.3,1.7,1],.9);
  leg.cone(kn,an,1.75,1.2,1.5);
  leg.mus(U(-.04,[-1.05-f*.55,0,-.9-f*.45]),U(.58,[-.75,0,-1]),1.4+f*.95,1.3+f*1.55,[-.35,0,-1],legCut);
  leg.mus(U(-.04,[1.1+f*.6,0,-.8-f*.45]),U(.52,[.85,0,-1]),1.3+f*.85,1.2+f*1.35,[.45,0,-1],legCut);
  leg.mus(U(.02,[.6,0,.6]),U(.74,[.35,0,.45]),1.1+f*.25,1+f*.35,[.5,0,1],1);
  leg.mus(U(.28,[.05,0,-.9]),U(.9,[0,0,-.9]),1.35+f*.5,1+f*.45,[0,0,-1],1.2);
  /* shoes: a chunky high-top */
  const sw=H?1.32:1,shoe=new Group();
  shoe.cone([an[0],7.6,-1.4],[an[0],3.4,-1.2],2.35*sw,2.6*sw,1.5).ell([an[0]+.3,2.9,2.6],[2.75*sw,2.5*sw,5.6*sw],1.6).ell([an[0]+.45,2.3,6],[2.6*sw,1.75*sw,3*sw],1.4);
  const sole=(x,y,zz)=>{const X=(x-an[0]-.35)/(3.1*sw),Z=(zz-2.4)/(7.6*sw),n=(Math.abs(X)**3+Math.abs(Z)**3)**(1/3);return smax((n-1)*2.9*sw,Math.abs(y-.75)-.85,.5)};
  return{leg,shoe,sole}};
})();
if(typeof module!=='undefined')module.exports=Leg;
