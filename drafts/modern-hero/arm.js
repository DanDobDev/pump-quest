/* Shoulders, arms and hands */
const Arm=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,dot}=S;
return function(F0){
  const {s,a,H,A,cut,sh,el,wr,up,lo}=F0;
  const arm=new Group(),D=s*1.1;
  /* places on the arm: t runs down the bone, then out (away from the body) and front */
  const U=(t,o=0,f=0)=>add(lerp(sh,el,t),[o,0,f]),L=(t,o=0,f=0)=>add(lerp(el,wr,t),[o,0,f]);

  /* upper arm: one lean core, then each muscle sits on it with its own edge */
  arm.cone(sh,el,1.9+a*.35,1.5+a*.25,1.5);
  const bi=new Group(),tri=new Group();
  bi.mus(U(.2,-.2,.5+a*.4),U(1.02,-.1,.9+a*.2),1.5+a*1,1.2+a*1.05,[-.12,0,1],1)          /* whole length */
    .mus(U(.42,-.25,.9+a*.75),U(.92,-.15,1+a*.7),1.35+a*1.1,1.05+a*1.25,[-.12,0,1],1);           /* the peak, low on the arm */
  tri.mus(U(.12,-.7-a*.25,-.9-a*.5),U(.8,-.5-a*.1,-1-a*.5),1.3+a*.95,1.2+a*1.1,[-.4,0,-1],1) /* long head, inside */
     .mus(U(.2,.75+a*.45,-.8-a*.35),U(.72,.75+a*.35,-.9-a*.4),1.2+a*1.02,1.15+a*1.08,[.7,0,-.75],cut*.55) /* side head: the horseshoe */
     .cone(U(.62,0,-1-a*.35),U(1,0,-1.1),1+a*.4,.75+a*.1,.8);                               /* flat tendon to the elbow */
  arm.one(tri,U(.5,0,-1),13,cut*.8).one(bi,U(.6,0,1),13,cut*.8);
  arm.mus(U(.45,.9+a*.45,.15),U(1,.75+a*.15,.3),.75+a*.45,.9+a*.5,[1,0,.1],cut*.6);         /* strip between the two */

  /* shoulder: three heads that fan from the collarbone and blade down to one point on the outer arm */
  const dl=new Group(),ins=U(.5+s*.015+cl(s-a)*.09,1.05+s*.3+a*.4,.05);
  dl.mus(add(sh,[-.6+D*.1,1.2-D*.35,1+D*.5]),lerp(U(.5,.3,1+D*.2),ins,.55),1.8+D*.8,1.6+D*.76,[.25,.1,1],1)
    .mus(add(sh,[-.5+D*.1,1.1-D*.35,-1.1-D*.45]),lerp(U(.5,.3,-1-D*.2),ins,.55),1.75+D*.76,1.55+D*.72,[.25,.1,-1],1)
    .mus(add(sh,[.6+D*.45,1.2-D*.4,0]),ins,1.75+D*.72,1.7+D*.84,[1,.2,0],cut*.8+.15);
  arm.one(dl,U(.25),12,mix(.8,.28,cl(s/1.2)*cl(.2+a/1.2)));

  /* hand directions: d to the fingertips, n out of the back of the hand, t to the thumb.
     The back of the hand turns a little to the front, as relaxed arms do. */
  const d=nor(add(lo,[-.1,0,.02])),n=nor(sub([.8,0,.6],d.map(v=>v*dot(d,[.8,0,.6])))),t=nor(cross(n,d)).map(v=>v*(cross(n,d)[2]<0?-1:1));
  const at=(o,x,y,z)=>add(add(add(o,d,x),t,y),n,z);

  /* elbow: bony point behind, a knob each side */
  arm.ell(add(el,[-.05,.1,-1.25-a*.12]),[.85,1.15,.75],.7).ell(add(el,[-1.25-a*.12,.5,-.1]),[.7,.9,.75],.8).ell(add(el,[.85+a*.3,.4,-.3]),[.65,1.1,.8],1);
  /* forearm: full just under the elbow, then tendons to a flat wrist */
  const hs=H?1.35:1,F=H?1.2:1;
  arm.cone(el,wr,1.45+a*.2,1*F,1.3).cone(L(.45),wr,1.2+a*.2,.95*F,1);
  arm.mus(U(.76,.85+a*.35,.55),add(L(.62),t,.75),(1+a*.62)*F,(1.05+a*.68)*F,[.6,0,.8],cut*.9);      /* top ridge, from above the elbow to the thumb side */
  arm.mus(L(-.05,-.75-a*.3,.35),L(.72,-.35,.1),(1.15+a*.7)*F,(1.15+a*.72)*F,[-.8,0,.5],cut*.7);     /* inside */
  arm.mus(L(0,.6+a*.2,-.75-a*.2),L(.74,.4,-.45),(1.05+a*.6)*F,(1.05+a*.62)*F,[.6,0,-.8],cut*1.1+.3);    /* outside and back */
  arm.cone(L(.06,-.05,-1-a*.12),add(L(.97),t,-.75),.7+a*.1,.62*F,.8).cone(L(.6),at(wr,0,.65,0),.9,.68*F,.9);

  /* hand, about as long as the face: palm, four fingers that curl more toward the little one, thumb */
  const hand=new Group(),P=(x,y,z)=>at(wr,x*hs,y*hs,z*hs);
  const K=[[4.85,1.62,.15],[5,.55,.3],[4.75,-.5,.2],[4.3,-1.45,-.05]];
  K.forEach(([x,y,z],i)=>hand.cone(P(.3,y*.5,0),P(x-.5,y*.96,z-.1),.95*hs,.74*hs,.9));
  hand.ell(P(2.2,1.35,-.75),[.95*hs,1.75*hs,.95*hs],.9,[t,d,n]).ell(P(2.2,-1.2,-.6),[.8*hs,1.9*hs,.85*hs],.9,[t,d,n]);
  const fing=new Group();
  [[1.9,1.25,.95,.13,.42,.66],[2.1,1.4,1,.2,.55,.85],[1.95,1.3,.95,.3,.7,1.02],[1.55,1.0,.85,.4,.82,1.15]].forEach(([l1,l2,l3,a1,a2,a3],i)=>{
    const r=[.6,.62,.6,.52][i],[x,y,z]=K[i],go=(p,l,w)=>[p[0]+l*Math.cos(w),p[1]+(.8-i*.5)*.05*l,p[2]-l*Math.sin(w)];
    const p1=go([x,y,z-.1],l1,a1),p2=go(p1,l2,a2),p3=go(p2,l3,a3);
    fing.cone(P(x-.6,y,z-.1),P(...p1),r*1.06*hs,r*hs,.2).cone(P(...p1),P(...p2),r*hs,r*.93*hs,.2).cone(P(...p2),P(...p3),r*.93*hs,r*.78*hs,.2)});
  hand.one(fing,P(6.3,0,-.6),4.6*hs,.55);
  hand.cone(P(1.1,1.3,-.6),P(3.1,2.6,-1),.9*hs,.74*hs,.8).cone(P(3.1,2.6,-1),P(4.7,3,-1.3),.68*hs,.64*hs,.3).cone(P(4.7,3,-1.3),P(5.8,2.95,-1.6),.64*hs,.48*hs,.3);
  arm.one(hand,P(4.4,0,0),7*hs,1);
  return{arm}};
})();
if(typeof module!=='undefined')module.exports=Arm;
