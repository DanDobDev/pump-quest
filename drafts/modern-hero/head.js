/* The skull and face. The anime face is smooth because its features are painted on in face.glsl */
const Head=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,smin,smax}=S;
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  const head=new Group(),e=(c,r,k,x)=>head.ell(L(c),r3(r),k*hc,x),co=(a1,b1,r,t,k)=>head.cone(L(a1),L(b1),r*hc,t*hc,k*hc);
  const eyes=[];
  if(A){
    e([0,102.6,-.7],[5,5.4,5.8],1);co([0,99.4,.6],[0,95.3,3.6],3.6,.85,2.5);co([3.3,97.6,.2],[.6,94.9,3.6],.9,.75,2.4);e([0,100.3,1.6],[4.1,3.6,3.55],2);
    co([0,99.6,4.95],[0,98.2,5.75],.16,.3,.9);e([4.75,99.6,-.2],[.55,1.55,1],.5);
  }else{
    const J=H?1.16:1;
    e([0,102.7,-.8],[4.75,5.1,5.9],1);e([0,101.6,1.3],[4.1,4.2,3.6],2);co([0,99,1.4],[0,96.2,2.6],3.5*J,2.5*J,2.5);
    co([3.55*J,97.4,-.6],[1.7*J,94.9,3.3],1*J,.95*J,2);e([0,94.7,3.8],[1.7*J,1.15*J,1.25],1.4);
    co([.5,102.05,4.35],[3.4,102.2,2.95],.62,.6,1.1);e([3.05,99.4,2.9],[1.2,.75,1.2],1.6);e([1.9,97.6,3.1],[1.4,1.6,1.3],1.8);
    co([0,101.5,4.5],[0,98.9,5.7],.42,.5,.9);e([0,98.65,5.65],[.62,.5,.62],.6);e([.8,98.45,4.95],[.42,.42,.65],.5);
    head.cut(L([1.95,100.75,5.75]),r3([1.35,.86,1.25]),1*hc);
    e([0,96.8,3.3],[2.2,1.8,1.55],1.6);e([0,97.02,4.35],[1.35,.36,.55],.3);e([0,96.3,4.3],[1.15,.42,.55],.3);
    e([4.75,100,-.5],[.5,1.75,1.15],.5);head.cut(L([5.3,100.1,-.2]),r3([.42,1,.6]),.4);
    eyes.push(L([1.95,100.72,3.35]),1.32*hc);
  }
  /* eyeball and eyelids at head-local x (already mirrored), y, z: returns [face distance, eyeball distance] */
  const eyesAt=(x,y,pz,d)=>{if(A)return[d,60];
      const lid=Math.hypot(x-eyes[0][0],y-eyes[0][1],pz-eyes[0][2]);
      const ball=lid-eyes[1],ey=(y-eyes[0][1])/hc,ex=(x-eyes[0][0])/hc,open=(H?.58:.5)*Math.sqrt(Math.max(0,1-(ex/1.15)**2));
      const lids=smax(lid-eyes[1]-.16*hc,(open+(ey>0?-.02:-.1)-Math.abs(ey+.02))*hc*.9,.12);
    return[smin(d,lids,.3*hc),ball]};
  return{head,eyesAt}};
})();
if(typeof module!=='undefined')module.exports=Head;
