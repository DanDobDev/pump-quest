/* Legs, glutes and training shoes. Everything hangs off the hip, knee and ankle joints in frame.js. */
const Leg=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,smin,smax}=S;
const grow=x=>x*.86+.624*(x/1.95)**4; /* the last steps count most: size 10 must look clearly bigger than size 8 */
const step=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
return function(F0){
  const {H,hipY,w,wide,hj,kn,an}=F0,[q,h,g,f]=['q','h','g','f'].map(k=>grow(F0[k])),legCut=F0.legCut*mix(1,.55,cl(F0.legs));
  const leg=new Group();
  /* T: along the thigh, U: along the shin, 0 to 1; the bone bows forward in the thigh and back in the shin, so he never stands on straight tubes */
  const T=(t,o)=>{const p=add(add(hj,sub(kn,hj),t),o);p[2]+=.9*Math.sin(Math.PI*cl(t));return p},U=(t,o)=>{const p=add(add(kn,sub(an,kn),t),o);p[2]-=.55*Math.sin(Math.PI*cl(t));return p};
  const sharp=legCut*.85;
  /* thigh: bone, then the four parts of the quad */
  leg.cone(hj,T(.5,[0,0,0]),3.8+q*.15,2.95+q*.1,2).cone(T(.5,[0,0,0]),kn,2.95+q*.1,2.1,2);
  leg.mus(T(-.02,[1.2+q*.3,0,1]),T(.84,[.15,0,1.2+q*.3]),2.05+q*.75,1.75+q*1.4,[.1,0,1],legCut); /* front */
  leg.mus(T(.0,[2+q*1.05,0,.1]),T(.93,[1.05+q*.3,0,.6]),2.05+q*1.08,1.95+q*1.38,[.85,0,.5],legCut); /* outer sweep */
  leg.mus(T(.55,[-1-q*.35,0,.9+q*.35]),T(.98,[-1.4-q*.1,0,1.1+q*.22]),1.35+q*.74,1.25+q*1.06,[-.6,0,.8],sharp*1.15,1.15); /* teardrop, inside */
  leg.mus(T(.68,[1.3+q*.4,0,.9+q*.3]),T(.97,[1.35+q*.1,0,1.1+q*.1]),1+q*.45,1+q*.65,[.6,0,.8],sharp); /* teardrop, outside */
  leg.mus(T(-.06,[-1.2,0,-.5]),T(.66,[-1.1-q*.1,0,-.4]),1.8+q*.4,2.2+h*.4+q*.3,[-.3,0,1],2); /* inner thigh */
  /* hamstrings: fullest halfway down, then two cords with a hollow behind the knee */
  leg.mus(T(.1,[1.2+h*.15,0,-1.6-h*.6]),T(.93,[1.35,0,-1.3-h*.3]),1.8+h*.62,1.65+h*1.4,[.35,0,-1],legCut*2);
  leg.mus(T(.1,[-.8,0,-1.6-h*.6]),T(.96,[-1.2,0,-1.3-h*.3]),1.8+h*.55,1.65+h*1.35,[-.3,0,-1],legCut*2.6);
  for(const sx of[1.35,-1.35])leg.cone(T(.8,[sx,0,-1.8-h*.2]),U(.09,[sx*1.05,0,-.9]),.6+h*.08,.55,2);
  /* glutes: the big round one sits low, the upper one runs out to the hip and stops it looking stuck on */
  const gz=-2.1-g*.95;
  leg.ell([3.7*w+g*.42+wide*.45,hipY+.2+g*.12,gz],[3.1+g*.72,3.9+g*.78,2.7+g*1.62],1.7,[[.96,.2,-.2],[-.2,.98,0],[.2,.04,.98]]);
  leg.ell([5*w+g*.45+wide*.5,hipY+4+g*.45,-1.6-g*.45],[2.5+g*.55,3.6+g*.3,2.2+g*.85],2.4,[[.85,.5,0],[-.5,.85,0],[0,0,1]]);
  /* knee: joint, kneecap, the tendon above it, the cord under it and the bump it ties to */
  leg.ell(add(kn,[0,-.1,-.1]),[2.2+(q+f)*.16,2.7,2.05+(q+f)*.05],1.6).ell(add(kn,[0,.2,2.05]),[1.3,1.6,.8],.4).cone(T(.7,[.05,0,1.7+q*.75]),add(kn,[0,1,1.9]),.9+q*.3,.75,1.1).cone(add(kn,[0,-1,1.85]),U(.15,[.05,0,1.75]),.55,.75,.5);
  /* shin and calf: the inner head hangs lower than the outer one, which makes the diamond */
  leg.cone(U(0,[0,0,0]),U(.55,[0,0,0]),1.95,1.6,1.5).cone(U(.5,[0,0,.1]),an,1.6,1.25,1.2).cone(U(.1,[-.15,0,1.1]),U(.8,[-.1,0,.65]),.75,.6,1);
  leg.mus(U(.0,[-.6-f*.2,0,-.6-f*.3]),U(.6,[-1-f*.42,0,-.85-f*.2]),1.65+f*.62,1.6+f*1.2,[-.5,0,-1],legCut*1.4);
  leg.mus(U(-.01,[.65+f*.22,0,-.55-f*.3]),U(.52,[1.05+f*.46,0,-.85-f*.18]),1.55+f*.58,1.5+f*1.06,[.55,0,-1],legCut*2);
  leg.mus(U(.04,[.8+f*.1,0,.5]),U(.72,[.4,0,.4]),1+f*.3,.95+f*.38,[.6,0,1],1);
  leg.mus(U(.25,[0,0,-.7]),U(.86,[0,0,-.55]),1.5+f*.42,.95+f*.35,[0,0,-1],1.1).cone(U(.6,[0,0,-1.15]),add(an,[0,-1.5,-1.35]),.6,.62,.9);

  /* Shoe. Own space: a across (+ is outside), l along (heel -4.4, toe 11.4), y up; toes turned out */
  const k=H?1.25:1,tc=Math.cos(.2),ts=Math.sin(.2),at=fn=>(x,y,z)=>{const p=x-an[0],r=z-an[2];return fn((p*tc-r*ts)/k,y/k,(p*ts+r*tc)/k)*k};
  /* outline from above: narrow heel, pinched waist, wide ball, toe leaning in */
  const pts=[[0,-2,2.35],[.3,2.3,2.2],[.4,6.2,2.95],[0,8.7,2.6]],foot=(a,l)=>{let d=99;for(let i=0;i<3;i++){const[A,B,r]=pts[i],[C,D,s]=pts[i+1],X=C-A,Y=D-B,t=cl(((a-A)*X+(l-B)*Y)/(X*X+Y*Y));d=smin(d,Math.hypot(a-A-X*t,l-B-Y*t)-mix(r,s,t),.8)}return d};
  const up=new Group();
  up.cone([0,8.4,-.35],[0,3,-1.3],2.15,2.55,1.5).ell([.05,3,-1.7],[2.4,3.6,2.75],1).cone([0,6.1,1.1],[.1,3,6.4],1.9,1.75,1.6).ell([.2,2,3.6],[2.6,2.9,5.4],1.6).ell([.15,2,7.6],[2.75,2.15,3.55],1.4);
  const upper=(a,y,l)=>smax(up.d(a,y,l,60),foot(a,l)+.12,.5);
  const collar=l=>6.5+.95*step(-1.6,-3.6,l)+.9*step(-.3,1.8,l);
  const body=(a,y,l,u)=>smin(smax(smax(u,y-collar(l),.75),Math.min(1.8-Math.hypot(a,l+.25),(y-5)*.8),.4), /* open collar */
    smax(smax(Math.abs(l-1.7+(y-7)*.3)-.42,Math.abs(a)-1.55,.5),Math.max(y-8.7,5-y),.6),.3); /* tongue */
  /* raised panels: heel wrap that sweeps forward, and the lace strips */
  const trim=at((a,y,l)=>{const u=upper(a,y,l);if(u>2)return u;const wrap=Math.max((l-1.1+(y-3.2)*.95)*.72,y-collar(l)+.75),strip=Math.max(Math.abs(Math.abs(a-.05)-1.5)-.42,1.7-l,l-6.3,3.2-y);return smax(u-.2,Math.min(wrap,strip),.22)});
  /* laces and sole are one colour. The sole is shaped: heel clip, bevelled heel, toe spring, toe guard */
  const soft=(a,y,l)=>{const u=upper(a,y,l),s=l*.86-y*.5+1,lace=smax(u-.46,Math.max(Math.abs(s-Math.min(3,Math.max(0,Math.round(s/1.12)))*1.12)-.31,Math.abs(a-.05)-1.45,3.4-y),.25);
    const lo=.95*step(7.2,12,l)+.75*step(-2.6,-5,l),hi=1.75+.35*step(3,-1,l)+1.25*step(-1.8,-4.4,l)+.75*step(8.6,11.2,l),e=foot(a,l)-.34+.12*y+.16*step(.32,.1,Math.abs(y-1.15-lo*.6));
    return Math.min(lace,smax(e,Math.max(lo-y,y-hi)*.93,.42))};
  return{leg,shoe:{d:at((a,y,l)=>body(a,y,l,upper(a,y,l)))},sole:at(soft),trim}};
})();
if(typeof module!=='undefined')module.exports=Leg;
