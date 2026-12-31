/* Neck, chest, back, stomach and hips */
const Torso=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,smin,smax}=S;
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  const torso=new Group();
  torso.cone([0,72,-.4],[0,81,-.6],6.4+b*.7,6+b*.6,3).ell([0,78,-.5],[9.6+b*1.3+c*.5,11,5.4+c*.3],4)
    .ell([0,64,-.2],[(7+all*.2)*w,11,4.9],3.5).ell([0,hipY+2.6,-.4],[7.7*w+Math.max(q,h)*.55,6.6,5.4],3.5);
  torso.cone([0,86,-1.3],[0,96,.2],3.1+all*1.1,2.9+all*.7,2.5);
  /* trapezius: neck to shoulder */
  torso.cone([1.5,92,-1.6],[9.5+s,86.4,-1.4],1.6+b*.8+s*.2,1.6+b*.5+s*.4,3);
  torso.cone([2.7,94.6,-.4],[.9,87.2,3.3],.75+all*.2,.55,1); /* neck cord */
  torso.cone([1.3,86.6,3.3],[10.4+s,87,.3],.55,.6,1.7); /* collarbone */
  /* chest: two bundles a side so the lower edge is full */
  const ax=[[.95,.1,-.3],[-.1,.99,.04],[.3,-.01,.95]],pec=new Group();
  pec.ell([5+c*.6,79.2-c*.25,3.5+c*.5],[4.9+c*.9,3.5+c*.45,1.6+c*1.35],3,ax).ell([5.6+c*.5,82.2,3.1+c*.4],[5+c*.7,2.6+c*.2,1.4+c*1.15],3,ax).ell([3.7+c*.3,77.6-c*.4,3.8+c*.45],[3.1+c*.5,2.2+c*.4,1.1+c*1.15],2.5,ax)
   .cone([8+c*.7,81.5,2.6+c*.4],[12.2+s*.8,84,.6],1.9+c*.7,1.4+c*.4,3);
  torso.one(pec,[6,80.5,3],12,cut*1.1);
  /* back: lats that taper to the waist, shoulder blades, and the long diamond of the traps */
  const lat=new Group(),trap=new Group();
  lat.ell([7.9+b*1.35,77.5,-2.3],[2.5+b*1.5,6.8,2.7+b*1],4).ell([6+b*.85,69.5,-2.3],[2.2+b*1.05,8,2.3+b*.7],4);torso.one(lat,[7,74,-2],15,cut*1.5);
  torso.ell([6.8+b*.7,80.6,-4.4-b*.55],[3.6+b*.6,2.5+b*.2,1.1+b*1.1],1.5+cut*.5,[[.93,.36,0],[-.36,.93,0],[0,0,1]]).ell([7.8+b*.8,77,-4.2-b*.55],[3+b*.5,1.7+b*.2,1+b*1.1],1.2+cut*.5,[[.9,.43,0],[-.43,.9,0],[0,0,1]]);
  trap.cone([1.4,90,-2.6],[2.3,82,-4.7-b*.5],1.5+b*.4,1.9+b*.8,3).cone([2.3,82,-4.7-b*.5],[.9,70.5,-4.7-b*.2],1.9+b*.75,.7+b*.2,3).cone([1.8,86,-3.2],[8.6+s,86.4,-2.6],1.5+b*.5,1.2+b*.3,3);torso.one(trap,[4,80,-4],14,cut*1.1);
  torso.ell([1.9,63,-3.9],[1.5,9.5,1.4+b*.75],cut);
  /* stomach */
  const d=mix(.35,1.05,all);
  [[73,1.9],[69,1.95],[64.9,2],[60.7,2]].forEach(([y,r],i)=>torso.ell([1.85,y,[6,5.75,5.1,4.6][i]],[1.85,r,.45+d*.68],mix(1.1,.4,all)*(H?1.4:1)));
  torso.ell([1.6,56,4],[1.7,3.4,.6+d*.8],1.2);
  torso.ell([5.9*w,62.8,1.5],[1.8+all*.25,6.8,2.6+d*.5],cut*1.8,[[.9,-.1,-.4],[.1,.99,0],[.4,0,.92]]);
  for(let i=0;i<3;i++)torso.ell([8.3+b*.5-i*.55,74.6-i*2.7,2.9-i*.05],[.2+all*.22,.95,1.6+all*.3],1.3,[[.75,.25,-.6],[-.2,.97,.1],[.6,.05,.8]]);
  return{torso}};
})();
if(typeof module!=='undefined')module.exports=Torso;
