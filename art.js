/* Every picture in the app except the character: icons, foes, textures and the camp scene.
   Original art, drawn here in code on tiny canvases and scaled up, so there are no image files to load. */
'use strict';
window.PQArt=(()=>{
const INK='#17110B';
const PAL=['#17110B','#2B2118','#3E3225','#5A5044','#7B6F5E','#A09480','#C9BFA8','#F1E8CF','#D8C79C','#B79A62','#8A6A3A','#61431F','#FFCF3F','#E09A24','#FFF0A0','#A3271C','#D9543F','#6B1610','#4E7A2E','#7FAE4F','#2F4C1B','#B9D68A','#2F5C8A','#5BA3D9','#A9D8F2','#1D3350','#6A4A9C','#A283D6','#3B2660','#E2A27A','#B8734B','#F5C9A3','#FF7A1F','#2A6B63','#5FB3A1'];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const PALR=PAL.map(rgb),near=new Map();
function snap(r,g,b){
  const k=r<<16|g<<8|b;let n=near.get(k);if(n)return n;
  let best=1e9;for(const p of PALR){const d=(p[0]-r)**2*.8+(p[1]-g)**2+(p[2]-b)**2*.7;if(d<best){best=d;n=p}}
  near.set(k,n);return n;
}
function tools(g){
  const poly=(c,...a)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.fill()};
  return {g,P:poly,R:(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},
    C:(c,x,y,r,ry=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,7);g.fill()},
    L:(c,w,...a)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}};
}
/* Draw smooth, then harden: solid edges, a small set of colours, and a dark outline. */
function make(w,h,fn,line=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});fn(tools(g));
  const im=g.getImageData(0,0,w,h),d=im.data,on=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){const j=i*4;if(d[j+3]<120){d[j+3]=0;continue}const s=snap(d[j],d[j+1],d[j+2]);d[j]=s[0];d[j+1]=s[1];d[j+2]=s[2];d[j+3]=255;on[i]=1}
  if(line)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(on[i])continue;
    if((x&&on[i-1])||(x<w-1&&on[i+1])||(y&&on[i-w])||(y<h-1&&on[i+w])){const j=i*4;d[j]=23;d[j+1]=17;d[j+2]=11;d[j+3]=255}}
  g.putImageData(im,0,0);return c.toDataURL();
}

/* ---------- icons, 24 x 24 ---------- */
const bar=({R},c,c2)=>{R('#7B6F5E',2,11,20,2);R('#C9BFA8',2,11,20,1);R(c,4,6,3,12);R(c2,4,6,1,12);R(c,17,6,3,12);R(c2,17,6,1,12);R(c,8,8,2,8);R(c,14,8,2,8)};
const ICONS={
  camp:({P,L})=>{P('#B79A62',12,3,22,20,2,20);P('#8A6A3A',12,3,22,20,14,20);P('#2B2118',12,9,16,20,8,20);L('#D8C79C',1.5,12,2,2,20)},
  hero:({P,R,C})=>{C('#7B6F5E',12,11,8,8);R('#7B6F5E',4,11,16,9);C('#A09480',10,9,5,5);R('#A09480',5,11,3,8);R('#17110B',6,12,12,3);R('#17110B',11,12,2,8);R('#5A5044',16,15,4,5);P('#A3271C',11,1,14,1,14,6,11,6);R('#FFCF3F',4,17,2,2)},
  quests:({R,C})=>{R('#D8C79C',6,4,13,16);R('#F1E8CF',6,4,3,16);C('#B79A62',7,4,3,2);R('#B79A62',5,3,14,2);R('#B79A62',5,19,15,3);R('#61431F',10,8,7,1);R('#61431F',10,11,6,1);R('#61431F',10,14,7,1);C('#A3271C',16,18,2.5)},
  plan:t=>bar(t,'#A3271C','#D9543F'),
  history:({R})=>{R('#61431F',4,3,16,18);R('#8A6A3A',4,3,3,18);R('#F1E8CF',7,18,12,2);R('#FFCF3F',10,7,7,1);R('#FFCF3F',10,9,7,1);R('#FFCF3F',12,12,3,3)},
  shoulders:({P,C})=>{P('#5BA3D9',2,19,2,10,8,4,16,4,22,10,22,19,17,19,17,13,7,13,7,19);C('#A9D8F2',7,9,3.5);C('#A9D8F2',17,9,3.5);C('#2F5C8A',12,11,3,2)},
  chest:({P,L})=>{P('#D9543F',3,5,21,5,20,14,15,20,9,20,4,14);P('#A3271C',12,5,21,5,20,14,15,20,12,20);L('#6B1610',1.5,12,6,12,19);L('#6B1610',1.5,5,13,11,14,13,14,19,13);P('#F5C9A3',5,7,9,7,6,10)},
  back:({P,L})=>{P('#A283D6',2,5,8,3,16,3,22,5,17,15,15,21,9,21,7,15);P('#6A4A9C',12,3,16,3,22,5,17,15,15,21,12,21);L('#3B2660',1.5,12,4,12,20);L('#3B2660',1.2,5,8,11,11);L('#3B2660',1.2,19,8,13,11)},
  arms:({P,C})=>{P('#E09A24',5,21,3,13,6,3,12,3,13,7,9,8,9,12,14,9,20,11,21,17,17,21);C('#FFCF3F',15,13,4.5,3.5);C('#FFF0A0',14,12,1.5)},
  /* an arm held out straight, the back of it bulging underneath, a dumbbell in the fist */
  triceps:({P,C,R})=>{P('#E09A24',1,3,6,3,18,8,18,12,12,14,7,19,2,17);P('#FFCF3F',4,9,13,11,11,15,7,18,3,15);C('#FFF0A0',6,13,1.5,1);R('#8A6A3A',12,10,1,3);R('#C9BFA8',18,3,2,16);R('#7B6F5E',16,2,6,4);R('#C9BFA8',16,2,6,1);R('#7B6F5E',16,16,6,4);R('#C9BFA8',16,16,6,1);P('#E2A27A',16,8,22,8,22,13,16,13);R('#B8734B',18,10,4,1)},
  /* a fist round a bar on top of a thick forearm */
  forearms:({P,R})=>{R('#C9BFA8',1,5,22,2);R('#7B6F5E',1,7,22,1);P('#E2A27A',7,2,17,2,18,4,18,9,16,11,8,11,6,9,6,4);R('#B8734B',9,3,1,6);R('#B8734B',12,3,1,6);R('#B8734B',15,3,1,6);P('#E09A24',9,11,15,11,19,16,18,23,6,23,5,16);P('#FFCF3F',9,11,11,11,10,17,11,23,7,23,6,16);R('#8A6A3A',14,14,1,8)},
  legs:({P,R})=>{R('#61431F',5,1,14,2);P('#5A5044',5,3,19,3,20,9,13,9,12,7,11,9,4,9);P('#5FB3A1',4,9,11,9,10,15,10,20,6,20,5,15);P('#5FB3A1',13,9,20,9,19,15,18,20,14,20,14,15);P('#2A6B63',9,9,11,9,10,15,10,20,8,20,8,15);P('#2A6B63',18,9,20,9,19,15,18,20,16,20,17,15);R('#2A6B63',5,14,5,1);R('#2A6B63',14,14,5,1);R('#A3271C',4,20,6,2);R('#A3271C',14,20,6,2)},
  /* one lower leg from the side, up on its toes on a step */
  calves:({P,R,C})=>{P('#5FB3A1',8,1,15,1,15,5,19,8,19,12,15,17,16,19,10,20,9,14,8,8);P('#2A6B63',13,4,15,5,19,8,19,12,15,17,14,12);R('#B9D68A',15,7,2,3);P('#A3271C',10,16,17,15,18,18,12,21,4,21,4,19);R('#8A6A3A',2,21,12,2)},
  core:({P,R})=>{P('#2A6B63',3,1,21,1,20,8,18,13,19,20,5,20,6,13,4,8);R('#5FB3A1',7,4,4,4);R('#5FB3A1',13,4,4,4);R('#5FB3A1',8,9,3,4);R('#5FB3A1',13,9,3,4);R('#5FB3A1',8,14,3,4);R('#5FB3A1',13,14,3,4);R('#B9D68A',7,4,2,1);R('#B9D68A',13,4,2,1);R('#61431F',5,20,14,3);R('#FFCF3F',10,20,4,3)},
  other:t=>bar(t,'#7B6F5E','#C9BFA8'),
  flame:({P})=>{P('#D9543F',12,1,19,10,20,16,16,22,8,22,4,16,5,10,9,12);P('#FF7A1F',12,7,16,13,16,18,14,21,9,21,7,17,9,13,11,14);P('#FFF0A0',12,13,14,18,12,21,10,19)},
  star:({P})=>{P('#FFCF3F',12,1,15,9,23,9,17,14,19,22,12,17,5,22,7,14,1,9,9,9);P('#FFF0A0',12,1,12,12,1,9,9,9)},
  crown:({P,R,C})=>{P('#FFCF3F',2,6,7,12,12,3,17,12,22,6,20,19,4,19);R('#E09A24',4,17,16,3);C('#A3271C',12,14,2);C('#5BA3D9',7,15,1.3);C('#5BA3D9',17,15,1.3)},
  sword:({P,L,R})=>{L('#A09480',4,20,4,9,15);L('#F1E8CF',1.6,19,3.5,8.5,14);L('#FFCF3F',3,5,12,12,19);L('#61431F',3,8,16,4,20);R('#A3271C',2,19,4,3)},
  shield:({P})=>{P('#2F5C8A',3,3,21,3,21,12,12,22,3,12);P('#5BA3D9',3,3,12,3,12,22,3,12);P('#FFCF3F',11,3,13,3,13,21,11,21);P('#FFCF3F',3,8,21,8,21,10,3,10)},
  lock:({R,L})=>{L('#A09480',2.6,7,12,7,6,10,3,14,3,17,6,17,12);R('#7B6F5E',4,11,16,11);R('#A09480',4,11,16,2);R('#17110B',11,14,2,5)},
  loot:({R,P})=>{P('#8A6A3A',3,10,5,4,19,4,21,10);R('#61431F',3,10,18,11);R('#8A6A3A',3,12,18,3);R('#FFCF3F',10,9,4,6);R('#E09A24',4,4,2,17);R('#E09A24',18,4,2,17)},
  medal:({P,C})=>{P('#A3271C',6,1,11,1,13,10,9,11);P('#D9543F',13,1,18,1,15,11,11,10);C('#E09A24',12,16,6.5);C('#FFCF3F',11,15,4.5)},
  map:({P,L,C})=>{P('#D8C79C',2,5,9,3,15,5,22,3,22,19,15,21,9,19,2,21);P('#B79A62',9,3,15,5,15,21,9,19);L('#61431F',1.4,5,16,9,12,14,14,17,9);C('#A3271C',18,8,2)},
  helm:({C,R,P})=>{C('#A09480',12,11,8.5,8.5);R('#A09480',4,11,17,9);R('#C9BFA8',5,8,4,11);R('#17110B',7,12,10,2);R('#7B6F5E',11,3,2,17)},
  body:({P,R})=>{P('#7B6F5E',3,4,9,3,12,7,15,3,21,4,20,12,18,21,6,21,4,12);P('#A09480',3,4,9,3,12,7,12,21,6,21,4,12);R('#FFCF3F',6,17,12,2)},
  gloves:({P,R})=>{P('#8A6A3A',6,3,16,3,17,12,20,14,19,18,16,17,15,22,7,22,6,14);R('#B79A62',6,3,5,9);R('#FFCF3F',6,8,11,2)},
  belt:({R})=>{R('#61431F',2,8,20,8);R('#8A6A3A',2,8,20,2);R('#FFCF3F',8,6,8,12);R('#2B2118',10,9,4,6)},
  boots:({P,R})=>{P('#61431F',7,2,14,2,14,14,21,17,21,21,7,21);R('#8A6A3A',7,2,3,17);R('#B79A62',7,2,7,3);R('#2B2118',7,20,14,2)},
  cape:({P})=>{P('#A3271C',7,3,17,3,21,21,16,19,12,22,8,19,3,21);P('#D9543F',7,3,12,3,10,20,8,19,3,21);P('#FFCF3F',7,2,17,2,17,5,7,5)},
  ring:({L,P,C})=>{C('#FFCF3F',12,15,7.5);g0(C);P('#5BA3D9',12,1,17,5,12,10,7,5);P('#A9D8F2',12,1,12,6,7,5)},
  dumbbell:t=>bar(t,'#2F5C8A','#5BA3D9'),
  eye:({P,C})=>{P('#F1E8CF',1,12,7,6,17,6,23,12,17,18,7,18);C('#2F5C8A',12,12,5);C('#5BA3D9',12,11,3);C('#17110B',12,12,2.2)},
  boulder:({P,L})=>{P('#7B6F5E',3,14,6,6,13,3,20,7,22,15,18,21,6,21);P('#A09480',3,14,6,6,13,3,14,10,8,14);L('#5A5044',1.4,14,10,16,16,13,21)},
  skull:({C,R})=>{C('#F1E8CF',12,10,8.5,8);R('#F1E8CF',7,15,10,6);R('#C9BFA8',15,15,2,6);C('#17110B',8.5,11,2.4);C('#17110B',15.5,11,2.4);R('#17110B',11,14,2,2);R('#17110B',9,18,1,3);R('#17110B',12,18,1,3);R('#17110B',15,18,1,3)},
  door:({R,C})=>{R('#7B6F5E',4,2,16,20);R('#61431F',6,4,12,18);R('#8A6A3A',6,4,4,18);R('#2B2118',10,4,1,18);R('#2B2118',14,4,1,18);C('#FFCF3F',16,13,1.4)},
  anvil:({P,R})=>{P('#7B6F5E',1,6,8,5,22,5,22,10,16,12,16,16,19,21,5,21,8,16,8,12,4,10);R('#C9BFA8',7,5,15,2);R('#5A5044',8,16,8,2)},
  up:({P,R})=>{P('#7FAE4F',12,2,21,12,3,12);R('#7FAE4F',8,12,8,9);R('#B9D68A',8,12,2,9)},
  disk:({R,P,L})=>{R('#61431F',3,6,18,15);R('#8A6A3A',3,6,18,3);R('#D8C79C',6,11,12,7);L('#A09480',2,8,6,8,3,16,3,16,6);R('#A3271C',10,13,4,3)},
};
/* cut a hole through whatever is drawn */
function g0(C){C('#2B2118',12,15,4.2)}

/* ---------- foes, 64 x 64. Each is a build with its own colours ---------- */
let state=''; /* '', 'hurt' or 'beaten', set while a foe is drawn */
const eyes=(t,x1,x2,y,c='#FFCF3F')=>{for(const x of [x1,x2]){
  if(state==='beaten'){t.C('#F1E8CF',x,y,4.5,4);t.L(INK,2,x-3,y-3,x+3,y+3);t.L(INK,2,x+3,y-3,x-3,y+3);continue}
  if(state==='hurt'&&x===x2){t.C('#6A4A9C',x,y,5,4.5);t.L(INK,2,x-4,y,x+4,y);continue}
  t.C('#17110B',x,y,4,3.5);t.C(c,x,y,2.4,2);t.R('#17110B',x-.5,y-2,1.5,4)}};
const BUILDS={
  golem(t,[a,b,c],e){const {P,C,R,L}=t;
    P(b,15,30,20,16,44,16,50,30,46,46,19,46);P(a,15,30,20,16,32,16,30,46,19,46);
    P(b,4,28,14,20,18,30,14,50,4,52);P(a,4,28,14,20,14,34,8,48,4,50);P(b,60,28,50,20,46,30,50,50,60,52);
    P(b,18,46,30,46,29,61,16,61);P(b,34,46,46,46,48,61,35,61);P(c,34,46,46,46,48,61,40,61);
    P(a,23,6,40,5,44,18,32,22,21,18);P(b,34,5,40,5,44,18,34,22);
    P(c,46,30,50,30,46,46,34,46);L(c,1.6,24,26,30,32,27,40);L(c,1.6,38,24,42,32);eyes(t,28,37,13,e);R(INK,28,18,9,1.6)},
  ogre(t,[a,b,c],e){const {P,C,R,L}=t;
    C(b,32,40,19,17);C(a,28,37,15,14);P('#61431F',15,46,49,46,46,56,18,56);R('#E09A24',28,47,8,5);
    C(b,10,34,7,10);C(a,9,31,5,7);C(b,54,34,7,10);C(c,9,46,5);C(c,55,46,5);
    P(c,18,54,29,54,29,62,15,62);P(c,35,54,46,54,49,62,35,62);
    C(b,32,16,12,11);C(a,29,14,9,8);P(b,20,13,12,7,20,18);P(b,44,13,52,7,44,18);
    eyes(t,27,37,14,e);R(INK,25,21,14,3);P('#F1E8CF',26,23,29,23,27.5,17);P('#F1E8CF',35,23,38,23,36.5,17);
    L('#8A6A3A',5,57,48,60,16);C('#7B6F5E',59,13,4.5,7);t.R('#C9BFA8',57,8,2,3)},
  beast(t,[a,b,c],e){const {P,C,R}=t;
    C(b,34,40,20,14);C(a,30,36,16,10);P(b,16,46,25,46,24,61,14,61);P(b,42,46,52,44,54,61,43,61);P(c,28,50,36,50,35,60,27,60);
    P(c,52,34,61,20,60,38);C(b,22,24,15,14);C(a,19,21,11,10);P(c,9,16,3,3,18,11);P(c,28,11,42,3,35,19);P('#F1E8CF',7,11,3,3,12,10);P('#F1E8CF',36,8,42,3,38,12);
    C(c,17,31,9,6);eyes(t,15,28,21,e);R(INK,10,33,14,2);P('#F1E8CF',11,33,14,33,12.5,38);P('#F1E8CF',19,33,22,33,20.5,38)},
  wyrm(t,[a,b,c],e){const {P,C,R,L}=t;
    P(c,30,30,60,6,62,34,52,32,46,42);P(b,28,30,8,8,2,36,14,34,20,42);
    L(b,13,22,56,44,54,46,42,32,38,28,24);L(a,7,22,54,42,52,43,42,30,37,26,24);P(b,18,50,24,62,4,60);
    P(b,14,12,34,7,40,18,30,28,12,25);P(a,14,12,28,8,26,20,12,22);P(c,30,8,40,2,37,14);P(c,24,8,31,1,30,11);
    eyes(t,20,30,16,e);R(INK,12,23,14,1.8);P('#F1E8CF',14,23,17,23,15.5,28);C('#F1E8CF',38,46,2);C('#F1E8CF',42,49,2)},
  knight(t,[a,b,c],e){const {P,C,R,L}=t;
    P('#6B1610',18,22,46,22,54,60,10,60);P(b,17,24,47,24,42,46,22,46);P(a,17,24,32,24,31,46,22,46);
    C(b,14,27,7);C(a,13,25,5);C(b,50,27,7);P(c,22,46,31,46,30,62,20,62);P(c,33,46,42,46,44,62,34,62);
    P(b,22,6,42,6,44,20,32,26,20,20);P(a,22,6,32,6,32,26,20,20);R(INK,24,13,16,4);R(e,27,14,3,2);R(e,34,14,3,2);P('#A3271C',30,0,35,0,34,7,31,7);
    L('#C9BFA8',4,55,46,55,8);R('#E09A24',50,44,10,3);R('#61431F',53,47,4,7);P(b,2,30,18,30,18,44,10,54,2,44);P(e,8,33,12,33,12,47,8,47)},
  blob(t,[a,b,c],e){const {P,C,R}=t;
    C(b,32,42,25,18);R(b,7,42,50,16);C(b,32,28,16,16);C(a,26,28,12,13);C(a,24,42,14,10);C('#F1E8CF',22,20,3,4);
    C(c,46,50,7,5);C(c,16,53,4,3);eyes(t,26,40,30,e);R(INK,24,39,18,4);P('#F1E8CF',26,39,30,39,28,42);P('#F1E8CF',36,39,40,39,38,42)},
};
Object.assign(BUILDS,{
  /* a stack of plates nobody put back */
  plates(t,[a,b,c],e){const {C,R}=t;const d=(x,y,r,p,q)=>{C(INK,x,y,r+1.2);C(q,x,y,r);C(p,x-1,y-1,r-2.5);C(q,x,y,r*.42);C(INK,x,y,r*.2)};
    d(14,48,12,'#5BA3D9','#2F5C8A');d(50,48,12,'#7FAE4F','#4E7A2E');d(10,26,8,'#FFCF3F','#E09A24');d(55,25,8,'#C9BFA8','#7B6F5E');d(45,9,6,'#A283D6','#6A4A9C');
    C(INK,32,36,21);C(b,32,36,20);C(a,30,34,17);C(b,31,35,13);C(a,30,34,12);eyes(t,25,38,31,e);R(INK,23,40,17,5);for(const x of [24,30,36])R('#F1E8CF',x,40,3,3)},
  wraith(t,[a,b,c],e){const {P,C,R}=t;
    C(b,32,20,16,16);P(b,16,18,48,18,54,50,48,62,42,52,36,63,30,53,23,62,18,51,9,60);P(a,17,18,32,18,28,50,23,58,19,48,12,54);C(a,28,17,11,12);
    P(b,46,30,61,22,59,34,48,42);P(a,18,30,3,22,5,34,16,42);P('#A9D8F2',22,34,42,34,40,48,24,48);P('#F1E8CF',24,36,33,36,26,46);
    eyes(t,25,38,18,e);C(INK,32,28,4,3)},
  sage(t,[a,b,c],e){const {P,C,R,L}=t;
    P(b,20,26,44,26,54,62,10,62);P(a,20,26,31,26,28,62,10,62);C('#E2A27A',32,17,12,11);C('#F5C9A3',30,15,9,8);P('#C9BFA8',20,20,44,20,40,38,32,47,24,38);P('#F1E8CF',20,20,32,20,32,46,24,38);
    P(b,17,12,47,12,38,6,34,0,27,6);R('#FFCF3F',18,10,28,3);eyes(t,27,38,17,e);R(INK,28,25,9,2);
    L(b,7,46,32,55,22);C('#F5C9A3',56,19,3.5);R('#F5C9A3',56,8,3,10);P('#D8C79C',3,38,22,36,23,56,4,58);R('#61431F',7,42,12,1.5);R('#61431F',7,46,11,1.5);R('#61431F',7,50,12,1.5);C('#F5C9A3',21,46,3)},
  duke(t,[a,b,c],e){const {P,C,R,L}=t;
    P('#F1E8CF',8,14,56,14,58,34,6,34);P('#C9BFA8',34,14,56,14,58,34,34,34);C('#E2A27A',32,24,12,12);C('#F5C9A3',30,22,9,9);
    P(b,20,17,44,17,36,6,54,3,30,0);C('#F1E8CF',54,5,3.5);R('#F1E8CF',19,15,26,4);R(INK,23,24,7,2);R(INK,35,24,7,2);C(INK,33,31,3,2.4);
    P(b,4,36,60,36,62,62,2,62);P(a,4,36,30,36,30,62,2,62);R('#F1E8CF',4,35,56,6);for(const [x,y] of [[12,48],[24,55],[38,47],[50,55]])P('#FFCF3F',x,y-3,x+3,y,x,y+3,x-3,y);C('#F5C9A3',20,38,4);C('#F5C9A3',44,38,4)},
  mesa(t,[a,b,c],e){const {P,R,L}=t;
    P(b,10,14,54,14,58,36,63,61,1,61,7,36);P(a,10,14,31,14,28,36,26,61,1,61,7,36);P('#7FAE4F',8,10,56,10,57,17,48,20,42,16,34,20,26,16,18,20,8,17);R('#B9D68A',8,10,48,2);
    L(c,2,46,24,49,40,46,54);L(c,2,14,42,18,52);L(c,2,5,52,60,52);t.R(c,17,25,30,3);eyes(t,24,41,31,e);R(INK,22,42,20,3)},
  orb(t,[a,b,c],e){const {C,L,R,P}=t;
    t.g.save();t.g.translate(32,32);t.g.rotate(-.35);C('#E09A24',0,0,31,9);C(c,0,0,25,5);t.g.restore();
    C(INK,32,32,20);C(b,32,32,19);C(a,28,28,14);C(c,42,42,5,3);C(c,24,45,3,2);
    t.g.save();t.g.translate(32,32);t.g.rotate(-.35);t.g.beginPath();t.g.rect(-32,1,64,12);t.g.clip();C('#FFCF3F',0,0,31,9);C(b,0,0,25,4);t.g.restore();
    eyes(t,24,39,25,e);P('#F1E8CF',10,6,12,10,16,12,12,14,10,18,8,14,4,12,8,10);P('#F1E8CF',55,48,56,51,59,52,56,53,55,56,54,53,51,52,54,51)},
});
const SKINS=[['#A09480','#7B6F5E','#5A5044'],['#7FAE4F','#4E7A2E','#2F4C1B'],['#D9543F','#A3271C','#6B1610'],['#5BA3D9','#2F5C8A','#1D3350'],['#A283D6','#6A4A9C','#3B2660'],['#5FB3A1','#2A6B63','#1D3350'],['#E09A24','#8A6A3A','#61431F']];

/* Under half health: a black eye, cracks and a plaster. Beaten: keeled over, seeing stars. */
function foePose(t,build,skin,eye,st){
  const {g,L,P,R}=t,draw=()=>(BUILDS[build]||BUILDS.golem)(t,SKINS[skin%SKINS.length],eye);
  state=st;g.save();
  try{
    if(st==='beaten'){g.translate(32,40);g.rotate(1.25);g.scale(.8,.8);g.translate(-32,-34)}
    draw();
    if(st){
      g.globalCompositeOperation='source-atop'; /* only on the body */
      L(INK,1.6,46,24,41,30,45,34,39,42);L(INK,1.6,14,36,20,40,17,46);L(INK,1.6,41,30,36,31);
      g.translate(24,43);g.rotate(-.5);R('#E2A27A',-9,-3,18,6);R('#F5C9A3',-9,-3,18,2);R('#B8734B',-3,-3,6,6);
    }
  }finally{g.restore();state=''}
  if(st==='beaten')for(const [x,y] of [[14,8],[32,3],[50,9]])P('#FFCF3F',x,y-4,x+1.5,y-1.5,x+4,y,x+1.5,y+1.5,x,y+4,x-1.5,y+1.5,x-4,y,x-1.5,y-1.5);
}

/* ---------- textures ---------- */
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
/* textures keep their own exact shades, so they are drawn without snapping */
function flat(base,dots,seed,brick){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=rnd(seed);
  g.fillStyle=base;g.fillRect(0,0,64,64);
  for(let i=0;i<520;i++){g.fillStyle=dots[Math.floor(r()*dots.length)];g.fillRect(Math.floor(r()*64),Math.floor(r()*64),1+Math.floor(r()*3),1)}
  if(brick)for(let y=0;y<64;y+=16){g.fillStyle=brick;g.fillRect(0,y,64,1);for(let x=(y/16%2)*16;x<64;x+=32)g.fillRect(x,y,1,16)}
  return c.toDataURL();
}

/* ---------- camp scene, 196 x 160: the sky follows the real time of day ---------- */
const SKY={night:['#0E1626','#16233A','#1D3350','#28425F'],dawn:['#2F4A78','#7B6A94','#D08A78','#F0BE86'],day:['#4A86B8','#6BA4CC','#93C1DA','#BFDCE2'],dusk:['#2B2550','#6A3F6E','#B8583F','#E89A45']};
const when=(h=new Date().getHours())=>h<5||h>=21?'night':h<9?'dawn':h<17?'day':'dusk';
function scene(kind=when()){
  const W=196,H=160,c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),{P,R,C}=tools(g),r=rnd(77),s=SKY[kind],dark=kind==='night';
  s.forEach((x,i)=>R(x,0,i*26,W,i===3?90:26));
  for(let b=1;b<4;b++)for(let x=0;x<W;x+=2)R(s[b],x+(b%2),b*26-2,1,1),R(s[b],x,b*26-1,1,1);
  if(dark)for(let i=0;i<46;i++)R(r()>.7?'#FFF0A0':'#A9D8F2',Math.floor(r()*W),Math.floor(r()*70),1,1);
  if(dark){disc('#F1E8CF',158,22,9);disc('#0E1626',162,19,8)}else disc(kind==='day'?'#FFF0A0':'#FFCF3F',kind==='dusk'?26:kind==='day'?160:97,kind==='day'?18:60,9);
  function disc(col,x,y,q){for(let j=-q;j<=q;j++){const w=Math.floor(Math.sqrt(q*q-j*j));R(col,x-w,y+j,w*2+1,1)}}
  const m=(x)=>dark?x[1]:x[0];
  const ridge=(col,base,amp,f,o)=>{for(let x=0;x<W;x++){const y=Math.round(base+Math.sin(x*f+o)*amp+Math.sin(x*f*2.7+o)*amp*.45);R(col,x,y,1,H-y)}};
  ridge(m(['#6F8A93','#22334A']),76,9,.045,1);ridge(m(['#55774F','#1D3A35']),90,6,.06,3);
  /* the stone hall */
  const w1=m(['#8B806E','#4A4338']),w2=m(['#6B6153','#373128']),w3=m(['#A79B86','#5A5044']);
  R(w1,120,54,60,60);R(w2,152,54,28,60);R(w1,112,40,20,74);R(w2,124,40,8,74);R(w1,170,40,20,74);R(w2,182,40,8,74);
  for(const x of [112,119,126,170,177,184])R(w1,x,35,4,6);for(let x=134;x<168;x+=8)R(w1,x,49,5,6);
  for(let y=46;y<112;y+=8)for(let x=112+(y/8%2)*5;x<190;x+=11)if(r()>.45&&(y>58||x<130||x>170))R(r()>.5?w3:w2,x,y,6,1);
  R(INK,144,86,16,28);R(INK,146,83,12,3);R('#61431F',145,88,14,26);R('#8A6A3A',145,88,1,26);R('#2B2118',152,88,1,26);
  const lit=dark||kind==='dusk'?'#FFCF3F':'#2B2118';for(const [x,y] of [[119,56],[177,56],[136,66],[164,66]]){R(INK,x-1,y-1,6,9);R(lit,x,y,4,7)}
  R('#A3271C',147,58,10,18);R('#D9543F',147,58,3,18);R('#FFCF3F',150,63,4,4);P('#A3271C',147,76,157,76,152,81);
  R(INK,121,16,1,20);P('#A3271C',122,16,136,20,122,25);
  /* pines */
  const pine=(x,y,k)=>{const a=m(['#3F6B35','#1B3A2B']),b=m(['#2F4C1B','#122A20']);R('#3E3225',x-1,y-4,3,6);for(let i=0;i<4;i++){const q=k*(1-i*.2),t=y-5-i*k*.62;P(b,x-q,t,x+q,t,x,t-k);P(a,x-q,t,x,t,x,t-k)}};
  pine(12,112,17);pine(32,108,13);pine(92,106,11);pine(74,109,14);pine(50,112,18);
  /* ground */
  const g1=m(['#5B8437','#2C4A2A']),g2=m(['#6F9A45','#37592F']),g3=m(['#4A6E2C','#223B22']);
  R(g1,0,110,W,50);for(let i=0;i<330;i++)R(r()>.5?g2:g3,Math.floor(r()*W),110+Math.floor(r()*50),2+Math.floor(r()*3),1);
  const d1=m(['#9A7A4B','#5E4A30']),d2=m(['#B08E5A','#6D573A']);
  for(let j=-13;j<=13;j++){const w=Math.floor(74*Math.sqrt(1-j*j/170));R(d1,98-w,144+j,w*2,1);for(let i=0;i<7;i++)R(d2,98-w+Math.floor(r()*w*2),144+j,3,1)}
  P(d1,146,114,158,114,140,134,112,134);
  /* rack of plates */
  R(INK,11,112,3,30);R(INK,41,112,3,30);R('#8A6A3A',12,112,2,29);R('#8A6A3A',42,112,2,29);R('#C9BFA8',4,120,48,2);R('#5A5044',4,122,48,1);
  for(const [x,col,q] of [[6,'#A3271C',22],[10,'#2F5C8A',16],[45,'#A3271C',22],[41,'#2F5C8A',16]]){R(INK,x-1,121-q/2-1,5,q+2);R(col,x,121-q/2,3,q);R('#F1E8CF',x,121-q/2,1,q)}
  /* fire pit */
  for(const [x,y] of [[152,146],[157,149],[164,150],[171,149],[176,146]]){R(INK,x-1,y-1,8,6);R('#7B6F5E',x,y,6,4);R('#A09480',x,y,3,1)}
  R(INK,155,142,20,5);R('#61431F',156,143,18,3);R('#8A6A3A',158,143,8,1);
  return c.toDataURL();
}
/* three campfire frames side by side */
const fire=()=>make(72,28,({P,g})=>{for(let f=0;f<3;f++){g.save();g.translate(f*24,0);const k=[0,3,-2][f],q=[0,-3,2][f];
  P('#D9543F',12+k,2+Math.abs(k),18,12,20,20,16,26,8,26,4,20,6,13,9,14+q);P('#FF7A1F',12+q,9,16,17,15,25,9,25,7,19,10,17);P('#FFF0A0',12+k/2,16,14,21,12,25,10,22);g.restore()}});

const cache={},safe=(k,f)=>{if(k in cache)return cache[k];try{return cache[k]=f()}catch{return cache[k]=''}};
/* Icons and textures become CSS once, so screens only need a class name. */
function install(){
  let css='';
  for(const k in ICONS){const u=safe('i-'+k,()=>make(24,24,ICONS[k]));if(u)css+=`.i-${k}{background-image:url(${u})}`}
  const v={dirt:safe('dirt',()=>flat('#211A13',['#261E16','#1C1610','#2A2219'],5)),stone:safe('stone',()=>flat('#4A4238',['#50483D','#443C32','#564D41'],9)),panel:safe('panel',()=>flat('#30281F',['#332B21','#2C241B','#372E24'],3)),paper:safe('paper',()=>flat('#D8C79C',['#D3C194','#DDCDA4','#CFBC8D'],7)),fire:safe('fire',fire)};
  css+=':root{'+Object.entries(v).map(([k,u])=>u?`--t-${k}:url(${u});`:'').join('')+'}';
  const s=document.createElement('style');s.textContent=css;document.head.append(s);
}
return {install,make,ICONS,BUILDS,SKINS,when,
  scene:()=>{const k=when();return safe('scene-'+k,()=>scene(k))},
  foe:(build,skin=0,eye='#FFCF3F',st='')=>safe(`foe-${build}-${skin%SKINS.length}-${eye}-${st}`,()=>make(64,64,t=>foePose(t,build,skin,eye,st)))};
})();
