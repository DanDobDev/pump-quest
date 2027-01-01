/* The skull and face. Anime and comic: clean planes, since eyes, brows and mouth are painted on in face.glsl. Real: the features are sculpted.
   look.face 'beard' also adds a little thickness, so a beard changes his outline. */
const Head=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,smin,smax,cl,nor,cross}=S;
return function(F0){
  const {A,H,look,hc,L,r3,st}=F0,C=st==='comic',P=A||C,beard=look.face==='beard';
  const head=new Group(),e=(c,r,k,x)=>head.ell(L(c),r3(r),k*hc,x),co=(a1,b1,r,t,k)=>head.cone(L(a1),L(b1),r*hc,t*hc,k*hc),cut=(c,r,k,x)=>head.cut(L(c),r3(r),k*hc,x);
  /* ear: a tilted shell that stands off the head, with a rim, a bowl and a lobe */
  const ear=(x,y,z,k)=>{const n=nor([.9,.05,.42]),up=nor([.12,.97,-.22]),u=cross(up,n),v=cross(n,u),ax=[u,v,n];
    const g=new Group(),p=(a,b,c)=>L([x+(u[0]*a+v[0]*b+n[0]*c)*k,y+(u[1]*a+v[1]*b+n[1]*c)*k,z+(u[2]*a+v[2]*b+n[2]*c)*k]),r=q=>r3(q.map(t=>t*k));
    g.ell(p(0,.25,0),r([1.12,1.55,.42]),.3*hc,ax).ell(p(.25,-1.35,.05),r([.55,.7,.36]),.5*hc,ax).cut(p(.12,.35,.5),r([.68,1.05,.42]),.25*hc,ax).ell(p(.72,-.1,.2),r([.26,.5,.26]),.25*hc,ax);
    head.one(g,L([x,y,z]),2.6*k*hc,.35*hc)};
  const eyes=[];
  if(P){ /* painted faces; the comic one has a heavier jaw and brow */
    const J=C?1.13:1;
    e([0,102.7,-.8],[5,5.3,5.8],1);e([0,100.3,1.1],[4.35,4.2,3.75],1.6);
    co([(C?3.42:3.2)*J,97.2,-.3],[.95*J,95.05,3.75],1.05*J,.8*J,1.5);e([0,95,4],[1.3*J,.95,1.05],1);                   /* jaw and chin */
    e([0,97.1,3],[2.1,1.9,2],1.6);e([3,98.7,2.3],[1.2,1,1.3],1.4);                                   /* mouth area, cheekbone */
    co([.5,101.5,4.3],[3.1,101.6,2.75],.5,.45,1.1);cut([2,99.8,6.1],[1.5,1.1,1.5],1);                /* brow, then a shallow dip for the eye */
    co([0,100.6,4],[0,98.5,4.75],.55,.6,.8);co([0,100.9,4.65],[0,98.3,5.85],.2,.2,.8);e([0,98.05,5.55],[.52,.3,.6],.45);                      /* nose */
    e([0,96.85,5],[.95,.24,.42],.45);e([0,96.15,4.85],[.8,.27,.42],.4);                              /* lips, for the side view */
    ear(4.75,99.75,-.75,1);
  }else{
    /* planes of the head, as a painter blocks them in: brow, cheek and jaw are flat facets that meet in soft edges.
       Each curve is [height, how far out], read at the height of the point. */
    const curve=p=>y=>{if(y<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(y<p[i][0]){const t=(y-p[i-1][0])/(p[i][0]-p[i-1][0]),u=t*t*(3-2*t);return p[i-1][1]+(p[i][1]-p[i-1][1])*(u*.6+t*.4)}return p[p.length-1][1]};
    const J=H?1.1:1,front=curve([[93.6,3],[95,3.5],[97.4,3.55],[99,3.95],[99.9,4.02],[101,3.8],[101.7,4.25],[103.2,4.12],[105.4,3.3]]),
      cheek=curve([[93.6,2.65*J],[95,3.2*J],[97.2,3.45],[98.4,4.12],[99.5,4.42],[100.2,4.4],[101,4.1],[101.8,4.28],[103.2,4.15],[105.4,3.5]]),
      side=curve([[93.6,2.2*J],[95.2,3.05*J],[96.7,3.72*J],[98.1,3.85],[99.9,4.38],[101.6,4.32],[103.4,4.3],[105.6,3.8]]);
    const mask={d(px,py,pz){const x=Math.abs(px)/hc,y=(py-F0.hy)/hc+94,z=(pz-.4)/hc,k=.5;
      let d=smax(z-front(y),x*.6+z*.8-cheek(y),k);d=smax(d,x*.975+z*.222-side(y),.7);
      d=smax(d,(94.05+(4.1-z)*.56-y)*.872,.55);d=smax(d,-1.9-z,1);d=smax(d,y-105,1);return d*hc*.86}};
    e([0,102.75,-.95],[4.55,4.85,5.35],1);e([0,99.4,-2.2],[3.5,3.4,3.3],1.2);
    head.one(mask,L([0,99.5,1]),8*hc,.8*hc);
    co([2.5,97,-1.9],[2.7,94,-1.9],1,1.2,1.6);                                                             /* muscle from behind the ear into the neck */
    e([0,97.2,2.6],[2.15,2,1.8],1.9);                                                                   /* mouth area */
    e([.35,95,3.6],[1.1*J,.9,.9],1.5);                                                              /* a square chin, with a faint cleft */
    co([.75,101.72,4.28],[3.15,102.02,2.95],.4,.34,.7);                                                    /* brow ridge */
    cut([1.75,101,5.5],[1.3,.5,1.5],.7);                                                              /* socket */
    co([0,101.8,4.0],[0,98.9,4.7],.42,.62,.7);co([0,101.4,4.45],[0,99.05,5.4],.17,.27,.5);                  /* bridge: long and straight, a little broken at the top */
    e([0,100.7,4.72],[.36,.5,.3],.4);
    e([0,98.72,5.42],[.44,.42,.5],.45);e([.58,98.5,4.8],[.33,.34,.56],.4);e([0,98.22,5],[.34,.26,.55],.4); /* tip, wings, and the bit between the nostrils */
    co([.3,96.82,4.55],[1.4,96.78,3.95],.22,.08,.35);co([0,95.98,4.52],[.85,96.2,4.15],.33,.16,.3);        /* lips */
    ear(4.4,99.9,-.9,.92);
    eyes.push(L([1.85,100.55,2.86]),1.4*hc);
  }
  if(beard)co([3.3,97.2,.7],[.9,95,4],1.1,1.1,1.2);
  /* eyeball and eyelids at head-local x (already mirrored), y, z: returns [face distance, eyeball distance] */
  const eyesAt=(x,y,pz,d)=>{if(P)return[d,60];
    const r=Math.hypot(x-eyes[0][0],y-eyes[0][1],pz-eyes[0][2]),ball=r-eyes[1];
    /* closed lids over the ball; face.glsl draws the opening and the eye itself, so there is no separate eyeball */
    return[smin(d,ball-.05*hc,.8*hc),60]};
  return{head,eyesAt}};
})();
if(typeof module!=='undefined')module.exports=Head;
