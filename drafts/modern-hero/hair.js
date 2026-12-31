/* Hair. look.hair 'none' means shaved */
const Hair=(()=>{
const S=typeof module!=='undefined'?require('./sculpt.js'):Sculpt,{Group,mix,cl,add,sub,nor,cross,lerp,smin,smax}=S;
return function(F0){
  const {s,c,b,a,q,h,g,f,all,legs,A,H,R,cut,legCut,hipY,w,gear,look,sh,el,wr,up,lo,wide,hj,kn,an,hc,hy,L,r3,beltY,hem}=F0;
  const hair=new Group(),style=look.style||'short';
  const HL=(p,q2,r,t,k=.5)=>hair.cone(L(p),L(q2),r*hc,t*hc,k*hc);let spikes=null;
  if(A){
    spikes=[ /* own cut: swept-up blocky spikes with a side fringe; not mirrored */
     [[0,105,0],[2.6,112.6,-1],3,.12],[[2.6,104.8,-.6],[6.6,110.4,-2],2.6,.1],[[-2.6,105,.2],[-3.4,111.6,.6],2.7,.1],[[-3.4,103.6,-1],[-8.2,107.6,-2.2],2.3,.1],[[3.8,102.8,-1.6],[8.4,105.4,-4],2.2,.1],
     [[0,104,-3.4],[1,108.6,-8.4],3.2,.1],[[-2.6,102.6,-3.6],[-5.6,104.4,-8.6],2.6,.1],[[2.6,102,-3.8],[5,101.6,-8.8],2.6,.1],[[0,100,-3.6],[-.8,97,-7.6],2.8,.1],
     [[-1,105.2,3],[-3.6,101.6,5.3],1.7,.08],[[.8,105.6,3],[.6,101.9,5.9],1.6,.08],[[2.6,105,2.6],[4.2,101.6,4.3],1.5,.08],[[-3.6,104,1.4],[-5.2,99.4,2.4],1.3,.08],[[4.2,103.4,1],[5.3,99,1.6],1.2,.08]];
    for(const[p,q2,r,t]of spikes){const m=add(lerp(p,q2,.5),[0,.7,0]);HL(p,m,r*.86,mix(t,r,.5),1.6);HL(m,q2,mix(t,r,.5),t,.2)}
    hair.ell(L([0,103.2,-1.2]),r3([5.25,5.2,5.75]),.6);
  }
  const wave=(x,y,zz)=>Math.sin(x*2.1+Math.sin(zz*1.3)*1.2)*.5+Math.sin(x*4.3+zz*2.2+y*.7)*.3;
  /* x is not mirrored; skull is the distance to the bare head there */
  const hairAt=(px,y,pz,skull)=>{if(look.hair==='none')return 60;
    const x=Math.abs(px),ly=(y-hy)/hc+94,lz=(pz-.4)/hc,lx=x/hc;
    if(A)return hair.d(px,y,pz,30);
      const front=104.3+(lx>2.2?(lx-2.2)*.25:0),line=lz>2.2?front:lz>0?mix(99.6,front,cl(lz/2.2)**2.5):97+cl((lz+4)/4)*2.6;
      const top=cl((ly-102.6)/2.2),tp0=top*top*(3-2*top);let thick=H?mix(.3,1.9,tp0)+wave(px*.9,y,pz)*.24*tp0+cl((lz-.5)/4)*tp0*1.3:mix(.13,1.15,tp0)+wave(px*1.7,y,pz*1.4)*.14*tp0+cl((lz-.5)/4)*tp0*.55;
      thick*=mix(H?.45:.3,1,cl((5.1-lx)/2.6));const ed=ly-line,tp=cl((ed+.1)/(H?1.3:1.1)),hh=smax(skull-thick*hc*(.1+.9*Math.sqrt(tp)),-ed*hc*.8,.12);return hh};
  return{hairAt}};
})();
if(typeof module!=='undefined')module.exports=Hair;
