/* The village picture and the resting-muscles figure. Original art, drawn in code with the tools in art.js, which must load first. */
'use strict';
window.PQVillageArt=(()=>{
const INK='#17110B',CREAM='#F1E8CF',W=196,H=132;
const rnd=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
const STONE=['#A09480','#7B6F5E'],PLASTER=['#D8C79C','#B79A62'],WOOD=['#8A6A3A','#61431F'],RED=['#D9543F','#A3271C'],BLUE=['#5BA3D9','#2F5C8A'],GREEN=['#7FAE4F','#4E7A2E'],PURPLE=['#A283D6','#6A4A9C'],GOLD=['#FFCF3F','#E09A24'],STRAW=['#E09A24','#8A6A3A'];
const box=({R},x,y,w,h,[a,b])=>{R(INK,x-1,y-1,w+2,h+2);R(a,x,y,w,h);R(b,x+Math.ceil(w*.62),y,Math.floor(w*.38),h)};
const lit=({R},x,y,w=3,h=4)=>{R(INK,x-1,y-1,w+2,h+2);R('#FFCF3F',x,y,w,h);R('#FFF0A0',x,y,1,h)};
const door=({R},x,base,w=5,h=9)=>{R(INK,x-1,base-h-1,w+2,h+1);R('#61431F',x,base-h,w,h);R('#FFCF3F',x+w-2,base-Math.ceil(h/2),1,1)};
const roof=({P},x,y,w,h,[a,b],o=3)=>{P(INK,x-o-1,y+1,x+w/2,y-h-2,x+w+o+1,y+1);P(a,x-o+1,y,x+w/2,y-h,x+w+o-1,y);P(b,x+w/2,y-h,x+w+o-1,y,x+w*.6,y)};
/* what is left of a building: broken walls, a fallen beam and stones */
function ruin(t,x,base,w,h){
  const {P,R,L}=t,k=h*.62;
  P(INK,x-1,base,x-1,base-k-1,x+w*.18,base-k-3,x+w*.3,base-k*.45-1,x+w*.55,base-k*.3-1,x+w*.75,base-k*.7-1,x+w+1,base-k*.55-1,x+w+1,base);
  P('#7B6F5E',x,base,x,base-k,x+w*.17,base-k-1,x+w*.29,base-k*.45,x+w*.55,base-k*.3,x+w*.75,base-k*.7,x+w,base-k*.55,x+w,base);
  P('#5A5044',x+w*.62,base,x+w*.62,base-k*.45,x+w*.75,base-k*.7,x+w,base-k*.55,x+w,base);
  L(INK,3,x+w*.2,base-1,x+w*.72,base-k*.8);L('#61431F',1.4,x+w*.2,base-1,x+w*.72,base-k*.8);
  for(const [a,b] of [[-3,3],[w*.45,4],[w-1,3]]){R(INK,x+a-1,base-b,6,b+1);R('#A09480',x+a,base-b+1,4,b-1)}
  R('#4E7A2E',x+w*.3,base-2,3,2);R('#7FAE4F',x+w*.85,base-3,2,3);
}
const tree=({P,R,C},x,y,k,fruit)=>{R('#61431F',x-1,y-5,3,5);C(INK,x,y-5-k*.7,k+1,k*.85+1);C('#4E7A2E',x,y-5-k*.7,k,k*.85);C('#7FAE4F',x-1,y-6-k*.8,k*.7,k*.5);if(fruit)for(const [a,b] of [[-3,-6],[2,-9],[3,-5],[-1,-11]])R('#D9543F',x+a,y+b-2,2,2)};

/* Drawn from the back of the village to the front. Each takes (tools, repaired). */
const DRAW=[
  ['tower',(t,on)=>{if(!on)return ruin(t,133,64,12,26);box(t,134,34,11,30,STONE);t.R(INK,131,28,17,7);t.R('#A09480',132,29,15,5);for(const x of [132,137,142])t.R('#A09480',x,26,3,3);lit(t,138,42);lit(t,138,51);t.R(INK,139,14,1,13);t.P('#A3271C',140,14,149,17,140,20)}],
  ['farm',(t,on)=>{const {R,P}=t;P('#61431F',160,66,166,52,196,52,196,66);for(let i=0;i<4;i++){R('#3E3225',163,54+i*3,33,1);if(on)for(let x=164+i;x<195;x+=4){R('#7FAE4F',x,52+i*3,2,2);R(i%2?'#FFCF3F':'#FF7A1F',x,51+i*3,1,1)}}
    if(on){R('#61431F',179,42,1,12);R('#61431F',175,45,9,1);R('#D9543F',177,45,5,5);t.C('#D8C79C',179.5,42,2.2);R('#E09A24',176,39,7,1);R('#E09A24',178,37,3,2)}else for(const x of [167,176,188])R('#4E7A2E',x,54,2,4)}],
  ['windmill',(t,on)=>{const {P,L,R}=t;if(!on)return ruin(t,12,66,15,28);P(INK,11,66,14,37,25,37,28,66);P('#D8C79C',12,65,15,38,20,38,20,65);P('#B79A62',20,65,20,38,24,38,27,65);P(INK,12,38,19.5,28,27,38);P('#A3271C',14,37,19.5,30,25,37);door(t,17,65);lit(t,18,47);
    for(const a of [.5,2.07,3.64,5.21]){const c=Math.cos(a),s=Math.sin(a);L(INK,4,20,39,20+c*17,39+s*17);L(CREAM,2,20+c*4,39+s*4,20+c*16,39+s*16)}R(INK,18,37,4,4);R('#FFCF3F',19,38,2,2)}],
  ['orchard',(t,on)=>{if(on){tree(t,40,66,6,1);tree(t,54,64,7,1);tree(t,47,70,6,1)}else for(const x of [40,47,54]){t.R('#61431F',x,62,3,5);t.R('#8A6A3A',x,62,3,1)}}],
  ['chapel',(t,on)=>{if(!on)return ruin(t,68,66,22,24);box(t,68,48,16,18,STONE);roof(t,68,48,16,9,BLUE);box(t,84,34,8,32,STONE);t.P(INK,82,35,88,19,94,35);t.P('#5BA3D9',84,34,88,22,88,34);t.P('#2F5C8A',88,22,92,34,88,34);t.R(INK,85,37,6,6);t.R('#FFCF3F',87,38,2,4);door(t,86,66,4,9);t.C(INK,76,56,4.5);t.C('#A283D6',76,56,3.4);t.R('#FFCF3F',75.5,53,1,6);t.R('#D9543F',73,55.5,6,1)}],
  ['school',(t,on)=>{if(!on)return ruin(t,102,66,22,18);box(t,102,52,22,14,RED);roof(t,102,52,22,9,STONE);lit(t,105,56);lit(t,117,56);door(t,110,66,5,8);t.R(INK,110,36,7,6);t.R('#D8C79C',111,37,5,5);t.R('#E09A24',113,38,2,3)}],
  ['cottage',(t,on)=>{if(!on)return ruin(t,8,95,20,20);box(t,8,81,20,14,PLASTER);roof(t,8,81,20,11,STRAW);lit(t,11,85);door(t,19,95);t.R(INK,22,68,5,7);t.R('#7B6F5E',23,69,3,6)}],
  ['bakery',(t,on)=>{if(!on)return ruin(t,40,95,24,20);t.R(INK,57,62,7,14);t.R('#A3271C',58,63,5,13);t.C('#C9BFA8',61,57,3);t.C(CREAM,64,52,3.5);box(t,40,80,24,15,PLASTER);roof(t,40,80,24,10,RED);lit(t,44,84,5,4);door(t,55,95);for(let i=0;i<4;i++)t.R(i%2?CREAM:'#D9543F',41+i*3,89,3,2);t.C('#E09A24',46,93,2.4,1.6)}],
  ['hall',(t,on)=>{if(!on)return ruin(t,78,95,36,28);box(t,78,74,36,21,STONE);roof(t,78,74,36,12,PURPLE);box(t,91,54,10,20,STONE);t.P(INK,88,55,96,43,104,55);t.P('#A283D6',91,54,96,46,96,54);t.P('#6A4A9C',96,46,101,54,96,54);t.C(INK,96,61,4);t.C(CREAM,96,61,3);t.R(INK,95.6,59,1,2.6);t.R(INK,96,61,2,1);for(const x of [82,106])lit(t,x,79,4,5);door(t,92,95,8,12);t.R(INK,95.5,83,1,12)}],
  ['forge',(t,on)=>{if(!on)return ruin(t,126,95,22,18);t.R(INK,141,64,7,18);t.R('#5A5044',142,65,5,17);t.C('#7B6F5E',144,59,3);box(t,126,81,22,14,WOOD);roof(t,126,81,22,8,STONE);t.R(INK,129,85,9,10);t.R('#D9543F',130,87,7,8);t.R('#FFCF3F',132,90,3,5);t.R(INK,140,91,7,2);t.R('#C9BFA8',140,90,7,1);t.R('#5A5044',142,93,3,2)}],
  ['stables',(t,on)=>{if(!on)return ruin(t,162,93,26,18);box(t,162,79,26,14,WOOD);roof(t,162,79,26,9,GREEN);for(const x of [165,177]){t.R(INK,x,82,8,11);t.R('#2B2118',x+1,83,6,10);t.R('#8A6A3A',x,88,8,1)}t.P('#B8734B',167,88,167,84,170,82,172,85,170,88);t.R(INK,170,84,1,1)}],
  ['path',(t,on)=>{const {P,C,R}=t,r=rnd(9);if(!on){P('#7A6440',0,104,60,101,130,101,196,97,196,102,130,107,60,107,0,110);return}
    P('#7B6F5E',0,103,60,100,130,100,196,96,196,102,130,108,60,108,0,111);for(let i=0;i<150;i++){const x=r()*196,y=101+r()*7-(x>130?(x-130)*.07:0);R(i%3?'#A09480':'#C9BFA8',Math.floor(x),Math.floor(y),3,1)}}],
  ['stream',({P,R})=>{P('#8A6A3A',146,132,158,112,180,100,196,96,196,132);P('#2F5C8A',150,132,162,114,182,103,196,99,196,132);P('#5BA3D9',156,132,167,117,185,107,196,104,196,120,180,132);const r=rnd(5);for(let i=0;i<16;i++)R('#A9D8F2',Math.floor(162+r()*32),Math.floor(112+r()*19),4,1)}],
  ['bridge',(t,on)=>{const {P,R,L}=t;if(!on){for(const [x,y] of [[158,112],[166,118],[186,118]]){R(INK,x-1,y-6,4,9);R('#61431F',x,y-5,2,7)}return}
    P(INK,146,121,158,108,186,108,196,117,196,127,182,118,162,118,148,129);P('#8A6A3A',148,121,159,110,185,110,196,118,196,122,183,115,161,115,149,126);for(let x=152;x<194;x+=5)R('#61431F',x,111+Math.abs(172-x)*.35,1,5);L(INK,3,147,115,158,102,186,102,196,111);L('#B79A62',1.4,147,115,158,102,186,102,196,111);for(const x of [158,172,186])R('#61431F',x,102,2,8)}],
  ['cottagetwo',(t,on)=>{if(!on)return ruin(t,126,127,18,17);box(t,126,114,18,13,PLASTER);roof(t,126,114,18,9,GREEN);lit(t,129,118);door(t,136,127,4,8)}],
  ['tavern',(t,on)=>{if(!on)return ruin(t,8,128,36,24);box(t,8,108,36,20,PLASTER);roof(t,8,108,36,12,WOOD);for(const x of [16,26,36])t.R('#61431F',x,108,1,20);t.R('#61431F',8,117,36,1);lit(t,11,111);lit(t,20,111);lit(t,30,111);lit(t,11,120,4,5);lit(t,37,120,4,5);door(t,22,128,7,10);t.R(INK,46,109,9,1);t.R(INK,47,110,8,8);t.R('#FFCF3F',48,111,5,6);t.R(CREAM,48,111,5,2);t.R(INK,53,113,2,3)}],
  ['well',(t,on)=>{const {R,P}=t;if(on){R('#61431F',62,109,2,10);R('#61431F',72,109,2,10);P(INK,58,111,68,102,78,111);P('#A3271C',60,110,68,104,68,110);P('#6B1610',68,104,76,110,68,110);R(CREAM,68,110,1,5);R('#8A6A3A',67,114,3,3)}
    R(INK,60,117,17,10);R('#A09480',61,118,15,8);R('#7B6F5E',70,118,6,8);R(on?'#5BA3D9':'#2B2118',63,118,11,2);if(!on){R('#4E7A2E',62,121,4,5);R(INK,75,123,6,4);R('#A09480',76,124,4,3)}}],
  ['statue',(t,on)=>{const {R,C,P}=t;R(INK,88,120,17,8);R('#A09480',89,121,15,6);if(!on){R(INK,93,115,4,5);R('#7B6F5E',94,115,2,5);R(INK,104,124,6,4);R('#E09A24',105,125,4,2);return}
    C(INK,96.5,103,3);C('#FFCF3F',96.5,103,2);P(INK,91,106,102,106,100,114,100,120,93,120,93,114);P('#E09A24',92,107,101,107,99,113,99,120,94,120,94,113);R('#FFCF3F',93,107,4,6);R(INK,85,97,23,3);R('#FFCF3F',86,98,21,1);R(INK,84,94,4,9);R('#E09A24',85,95,2,7);R(INK,105,94,4,9);R('#E09A24',106,95,2,7);R(INK,90,99,2,8);R(INK,101,99,2,8)}],
  ['market',(t,on)=>{const {R}=t;if(!on){R('#61431F',110,116,2,11);R('#61431F',120,120,2,7);R(INK,109,125,14,3);R('#8A6A3A',110,125,12,2);return}
    R('#61431F',110,114,2,14);R('#61431F',122,114,2,14);R(INK,107,109,20,7);for(let i=0;i<6;i++)R(i%2?CREAM:'#D9543F',108+i*3,110,3,5);R(INK,108,121,18,7);R('#8A6A3A',109,122,16,5);for(const [x,c] of [[110,'#D9543F'],[114,'#7FAE4F'],[118,'#FF7A1F'],[122,'#A283D6']])R(c,x,119,3,3)}],
  ['ducks',(t,on)=>{if(on)for(const [x,y] of [[168,124],[178,128],[187,123]]){t.C(CREAM,x,y,3.4,2);t.C(CREAM,x-3,y-3,1.8);t.R('#FF7A1F',x-6,y-3,2,1);t.R(INK,x-3,y-4,1,1)}}],
  ['lanterns',(t,on)=>{for(const x of [4,34,72,120,152]){const y=100;if(on){t.R(INK,x,y-14,2,16);t.R(INK,x-2,y-19,6,7);t.R('#FFCF3F',x-1,y-18,4,5);t.R('#FFF0A0',x,y-17,2,3)}else if(x!==72)t.R('#3E3225',x,y-4,2,6)}}],
  ['bunting',(t,on)=>{if(!on)return;const c=['#D9543F','#FFCF3F','#5BA3D9','#7FAE4F','#A283D6'];[[26,70,64,76],[64,76,97,66],[97,66,137,72],[137,72,176,72]].forEach(([a,b,x,y],k)=>{for(let i=0;i<=6;i++){const u=i/6,q=a+(x-a)*u,z=b+(y-b)*u+Math.sin(u*Math.PI)*5;t.R(INK,q-2,z,6,1);if(i<6)t.P(c[(i+k)%5],q-1,z+1,q+3,z+1,q+1,z+5)}})}]
];
const IDS=DRAW.map(d=>d[0]).filter(x=>x!=='stream');
/* small folk: one more each time something is repaired */
const FOLK=[[52,104],[112,105],[18,105],[84,104],[140,104],[66,103],[34,130],[104,131],[158,104],[118,99],[6,104],[76,130],[130,103],[46,129],[174,100],[26,102],[60,130],[148,103],[122,106],[88,131]];
function folk({R},i){const [x,y]=FOLK[i%FOLK.length],c=['#D9543F','#5BA3D9','#7FAE4F','#A283D6','#E09A24'][i%5];R(INK,x-1,y-9,5,10);R(['#F5C9A3','#B8734B','#E2A27A'][i%3],x,y-8,3,3);R(['#61431F','#17110B','#C9BFA8','#E09A24'][i%4],x,y-9,3,1);R(c,x,y-5,3,4);R('#2B2118',x,y-1,1,2);R('#2B2118',x+2,y-1,1,2)}
const SKY={night:['#1D3350','#2F4C1B'],dawn:['#F5C9A3','#7FAE4F'],day:['#A9D8F2','#7FAE4F'],dusk:['#A283D6','#4E7A2E']};
const cache={};
function scene(done,people,kind=PQArt.when()){
  const key=[...done].sort().join()+people+kind;if(cache.key===key)return cache.url;
  const url=PQArt.make(W,H,t=>{
    const {R,C}=t,r=rnd(31),dark=kind==='night',[sky,hill]=SKY[kind];
    R(sky,0,0,W,H);R({night:'#17110B',dawn:'#5BA3D9',day:'#5BA3D9',dusk:'#3B2660'}[kind],0,0,W,14);for(let x=0;x<W;x+=2)R(sky,x,12,1,1),R(sky,x+1,13,1,1);
    if(dark)for(let i=0;i<30;i++)R(CREAM,Math.floor(r()*W),Math.floor(r()*40),1,1);
    C(dark?CREAM:'#FFCF3F',168,20,7);if(dark)C('#1D3350',171,18,6);else{C(CREAM,58,16,9,3);C(CREAM,64,13,6,3);C(CREAM,118,12,8,2.5)}
    for(let x=0;x<W;x++){const y=Math.round(46+Math.sin(x*.05+1)*5+Math.sin(x*.13)*2);R(dark?'#1D3350':'#2A6B63',x,y,1,H-y)}
    for(let x=0;x<W;x++){const y=Math.round(54+Math.sin(x*.04+3)*3);R(hill,x,y,1,H-y)}
    for(let i=0;i<260;i++)R(r()>.5?(dark?'#4E7A2E':'#4E7A2E'):(dark?'#17110B':'#B9D68A'),Math.floor(r()*W),Math.floor(60+r()*72),r()>.7?1:2,1);
    for(const [id,f] of DRAW)f(t,done.has(id));
    for(let i=0;i<Math.min(people,FOLK.length);i++)folk(t,i);
  },false);
  cache.key=key;return cache.url=url;
}
/* Front and back of a simple figure. col: {shoulders, chest, back, arms} colours */
const body=col=>PQArt.make(96,92,t=>{
  const {P,R,C,L}=t,SK='#B79A62',SH='#8A6A3A';
  [26,70].forEach((x,back)=>{
    C(SK,x,9,6,7);R(SK,x-3,14,6,5);P(SK,x-11,20,x+11,20,x+8,50,x-8,50);
    P(col.shoulders,x-4,18,x-12,19,x-16,24,x-15,30,x-9,28,x-8,21);P(col.shoulders,x+4,18,x+12,19,x+16,24,x+15,30,x+9,28,x+8,21);
    for(const s of [-1,1]){P(col.arms,x+s*15,30,x+s*10,28,x+s*11,43,x+s*16,43);P(SK,x+s*16,44,x+s*11.5,44,x+s*14,58,x+s*18,58);C(SK,x+s*16.5,60,2.4,3)}
    if(back){P(col.back,x-8,19,x+8,19,x+10,31,x+5,46,x-5,46,x-10,31);L(INK,1,x,20,x,46);L(INK,1,x-8,28,x-2,33);L(INK,1,x+8,28,x+2,33)}
    else{P(col.chest,x-9,22,x+9,22,x+9,31,x+4,34,x-4,34,x-9,31);L(INK,1,x,22,x,34);for(const y of [38,42,46])R(SH,x-5,y,10,1);R(SH,x-.5,36,1,13)}
    P('#3E3225',x-9,50,x+9,50,x+9,70,x+2,70,x,56,x-2,70,x-9,70);P(SK,x-8,70,x-3,70,x-3,86,x-7,86);P(SK,x+8,70,x+3,70,x+3,86,x+7,86);R('#61431F',x-9,86,7,3);R('#61431F',x+2,86,7,3);
  });
});
return {scene,body,IDS};
})();
