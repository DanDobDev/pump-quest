/* Shoulders, arms and hands */
const Arm=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,dot}=S;
const grow=x=>x*.86+.624*(x/1.95)**4; /* the last steps count most: size 10 must look clearly bigger than size 8 */
return function(F0){
  const {H,A,sh,el,wr,up,lo}=F0,s=grow(F0.s),a=grow(F0.a),cut=F0.cut*mix(1,.95,cl(a/2.2)),sc=cl(s/2)*mix(.55,1,cl(a/1.2)); /* big shoulders on thin arms ease into them instead of sitting there like a ball */
  const arm=new Group(),D=s*1.1,lean=1-cl(a/.9),slope=1-cl(s/.9); /* lean, slope: 1 on day one. A slim man's arm still swells and narrows, and his shoulder rounds off downward */
  /* places on the arm: t runs down the bone, then out (away from the body) and front */
  const U=(t,o=0,f=0)=>add(lerp(sh,el,t),[o,0,f]),L=(t,o=0,f=0)=>add(lerp(el,wr,t),[o,0,f]);

  /* upper arm: one lean core, then each muscle sits on it with its own edge */
  arm.cone(sh,el,2.05+a*.55,1.55+a*.3-lean*.5,1.5);
  const bi=new Group(),tri=new Group();
  bi.mus(U(.04,-.25,.35+a*.34),U(1,-.05,.75+a*.2),1.5+a*.84+lean*.08,1.2+a*.86-lean*.5,[-.12,0,1],1)          /* whole length */
    .mus(U(.36,-.2,.8+a*.66),U(.96,-.1,.9+a*.58),1.35+a*.86,1.05+a*1.02,[-.12,0,1],1.8);           /* the peak, low on the arm */
  tri.mus(U(.12,-.7-a*.25,-.9-a*.5),U(.84,-.45-a*.1,-1-a*.45),1.3+a*.92+lean*.08,1.2+a*1.02-lean*.5,[-.4,0,-1],1) /* long head, inside */
     .mus(U(.12,.5+a*.24,-.8-a*.4),U(.82,.6+a*.16,-.85-a*.42),1.25+a*.9,1.15+a*.94-lean*.3,[.6,0,-.8],cut*.8) /* side head: the horseshoe */
     .cone(U(.62,0,-1-a*.35),U(1,0,-1.1),1+a*.4,.75+a*.1,1);                               /* flat tendon to the elbow */
  arm.one(tri,U(.5,0,-1),13,cut).one(bi,U(.55,0,1),13,cut*1.15);
  arm.mus(U(.4,.5+a*.3,.1),U(1.06,.7+a*.18,.3),.9+a*.5-lean*.2,.9+a*.45-lean*.25,[1,0,.1],cut);         /* strip between the two */

  /* shoulder: one cap, widest a hand below the collarbone, whose three heads run down to one point on the outer arm with shallow valleys between them */
  const dl=new Group(),ins=U(.6,.7+s*.1+a*.4,.05);
  dl.mus(add(sh,[-.3+D*.18-slope*.1,1-D*.02+s*.12-slope*.35,0]),U(.38,.75+D*.46+slope*.12,0),2.3+D*.93,2.2+D*.68-slope*.3,[0,0,1],1)                       /* the round of the cap */
    .mus(add(sh,[-1+D*.1,.7-D*.02+s*.08,1.05+D*.62]),lerp(U(.56,.2,.9+D*.1),ins,.5),1.6+D*.6,1.35+D*.6,[.2,0,1],mix(1.5,.38,sc))   /* front head */
    .mus(add(sh,[-.9+D*.1,.7-D*.02+s*.08,-1.15-D*.6]),lerp(U(.56,.2,-.9-D*.1),ins,.5),1.6+D*.58,1.35+D*.58,[.2,0,-1],mix(1.5,.38,sc)) /* rear head */
    .mus(add(sh,[.5+D*.5+slope*.55,.5-D*.1+s*.08-slope*1.5,0]),ins,1.6+D*.66+slope*.2,1.55+D*.72-slope*.25,[1,.15,0],mix(1.2,.4,sc));                                    /* side head */
  arm.one(dl,U(.25),13,mix(1.6,.5,sc));

  /* hand directions: d to the fingertips, n out of the back of the hand, t to the thumb.
     The back of the hand turns a little to the front, as relaxed arms do. */
  const d=nor(add(lo,[-.1,0,.02])),n=nor(sub([.8,0,.6],d.map(v=>v*dot(d,[.8,0,.6])))),t=nor(cross(n,d)).map(v=>v*(cross(n,d)[2]<0?-1:1));
  const at=(o,x,y,z)=>add(add(add(o,d,x),t,y),n,z);

  /* elbow: bony point behind, a knob each side */
  arm.ell(add(el,[-.05,.1,-1.25-a*.12]),[.85,1.15,.75],.7).ell(add(el,[-1.25-a*.12,.5,-.1]),[.7,.9,.75],.8).ell(add(el,[.85+a*.3,.4,-.3]),[.65,1.1,.8],1);
  /* forearm: full just under the elbow, then tendons to a flat wrist */
  const hs=H?1.35:1,F=H?1.2:1;
  arm.cone(el,wr,1.45+a*.2-lean*.1,(1-lean*.17)*F,1.3).cone(L(.45),wr,1.2+a*.2-lean*.16,(.95-lean*.14)*F,1);
  arm.mus(U(.72,.8+a*.32,.5),add(L(.62),t,.75),(1.1+a*.62+lean*.2)*F,(1.1+a*.68)*F,[.6,0,.8],cut*1.2+.35);      /* top ridge, from above the elbow to the thumb side */
  arm.mus(L(-.05,-.75-a*.3,.35),L(.72,-.35,.1),(1.15+a*.7+lean*.25)*F,(1.15+a*.72)*F,[-.8,0,.5],cut*1.1+.35);     /* inside */
  arm.mus(L(0,.6+a*.2,-.75-a*.2),L(.74,.4,-.45),(1.05+a*.6+lean*.12)*F,(1.05+a*.62)*F,[.6,0,-.8],cut*1.1+.3);    /* outside and back */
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
