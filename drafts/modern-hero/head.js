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
    if(!P){ /* real: a drawn rim that curls into the bowl, and the fold inside it */
      const rim=[[.8,.5,.3],[.72,1.05,.34],[.35,1.48,.36],[-.15,1.62,.35],[-.65,1.42,.33],[-.96,.95,.3],[-1.05,.35,.28],[-.95,-.3,.26],[-.55,-1,.24]],tube=(q0,r0)=>{const t=new Group(),at=i=>q0[Math.max(0,Math.min(q0.length-1,i))],q=[];for(let i=0;i<q0.length-1;i++)for(let u=0;u<1;u+=.25)q.push([0,1,2].map(a=>{const[A,B,C,D]=[at(i-1)[a],at(i)[a],at(i+1)[a],at(i+2)[a]];return B+.5*u*(C-A+u*(2*A-5*B+4*C-D+u*(3*B-A-3*C+D)))}));q.push(at(99));q.slice(1).forEach((b,i)=>t.cone(p(...q[i]),p(...b),r0*k*hc,r0*k*hc,.01));g.one(t,p(0,.2,.3),2.2*k*hc,.15*hc)};
      g.cut(p(-.05,.75,.5),r([.62,.72,.36]),.2*hc,ax).cut(p(.2,-.3,.45),r([.5,.6,.55]),.2*hc,ax);tube(rim,.17);tube([[.05,1.05,.2],[-.45,.4,.22],[-.4,-.45,.2],[.1,-.95,.2]],.13)}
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
    /* One smooth mask, drawn as a sculptor draws it: a profile line, an outline seen from the front, and round sections between them.
       The gentle swells (brow, cheekbone, chin) are added to its surface, so nothing looks stuck on. Crisp things are painted in face.glsl. */
    const line=p=>{const n=p.length,m=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)];return(b[1]-a[1])/(b[0]-a[0])});m[0]=m[n-1]=0;
      return y=>{if(y<=p[0][0])return p[0][1];if(y>=p[n-1][0])return p[n-1][1];let i=1;while(y>p[i][0])i++;const[a,f]=p[i-1],[b,g]=p[i],h=b-a,t=(y-a)/h,t2=t*t,t3=t2*t;
        return f*(2*t3-3*t2+1)+m[i-1]*h*(t3-2*t2+t)+g*(3*t2-2*t3)+m[i]*h*(t3-t2)}};
    const J=H?1.08:1,
      front=line([[93.4,3.4],[94.2,4.22],[94.9,4.56],[95.7,4.3],[96.6,4.38],[97.6,4.44],[98.6,4.24],[99.8,3.98],[100.8,4.05],[102,4.42],[103.2,4.5],[104.6,4.32],[106,3.6]]),
      wide=line([[93.4,1.6*J],[94.2,2.1*J],[95.2,2.72*J],[96.4,3.32*J],[97.6,3.68],[98.8,3.97],[99.8,4.16],[101,4.1],[102.4,4.16],[104,4.05],[106,3.5]]);
    const g=(a,b)=>Math.exp(-a*a-b*b);
    const mask={d(px,py,pz){const x=Math.abs(px)/hc,y=(py-F0.hy)/hc+94,z=(pz-.4)/hc,W=wide(y),D=z>0?front(y):3.2,q=2.3;
      const k=Math.pow(Math.pow(x/W,q)+Math.pow(Math.abs(z)/D,q),1/q);let d=(k-1)*Math.min(W,D);
      if(z>.5){const f=Math.min(1,(z-.5)/1.5);d-=f*(.3*g((x-1.75)/1.35,(y-101.95-.1*x)/.5)-.34*g((x-1.95)/1,(y-100.85)/.62)-.3*g((x-.95)/.42,(y-100.9)/.6)+.26*g((x-3.15)/1,(y-99.35)/.75)-.16*g((x-3.1)/1,(y-97.3)/.95)+.2*g(x/1.45,(y-96.75)/1)+.14*g(x/1.15,(y-94.85)/.6))}
      d=smax(d,(94+(4.2-z)*.54-y)*.88,.6);d=smax(d,y-105,1.2);return d*hc*.84}};
    e([0,102.75,-.95],[4.32,4.85,5.35],1);e([0,99.4,-2.2],[3.5,3.4,3.3],1.2);
    head.one(mask,L([0,99.5,1]),8*hc,.7*hc);
    co([2.35,97.6,-2],[2.15,94,-1.9],.8,.85,1.2);                                                        /* muscle from behind the ear into the neck */
    co([0,101.5,3.85],[0,99.1,4.4],.38,.52,.45);co([0,101.7,4.18],[0,99.22,5.2],.26,.21,.4);                                                    /* nose: bridge, tip, wings, and the bit between the nostrils */
    e([0,98.98,5.12],[.31,.28,.33],.5);e([.5,98.77,4.6],[.29,.29,.56],.35);e([0,98.56,4.75],[.24,.24,.46],.5);
    co([0,96.96,4.41],[.35,96.96,4.41],.2,.2,.5);co([.35,96.96,4.41],[1.25,96.72,3.95],.2,.08,.45);co([0,96.3,4.52],[.85,96.42,4.1],.3,.14,.42);     /* lips */
    ear(4.2,99.95,-.9,.84);
    eyes.push(L([2,100.5,2.62]),1.36*hc);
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
