/* him in an old ironworks gym at dusk. The room is drawn as plain shapes, then painted with a broad brush; he stands in front */
const W=1200,H=1500,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),G=(a,b,r,st)=>{const g=x.createRadialGradient(a,b,0,a,b,r);st.forEach(([t,k])=>g.addColorStop(t,k));return g};let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const P=window.POSTER||{};
let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16222e');g.addColorStop(.55,'#25333c');g.addColorStop(.78,'#3a3232');g.addColorStop(1,'#15161c');x.fillStyle=g;x.fillRect(0,0,W,H);
/* the great round window */
const wx=640,wy=520,wr=430;x.fillStyle=G(wx,wy,wr*1.9,[[0,'rgba(255,190,110,.75)'],[.45,'rgba(230,130,70,.35)'],[1,'rgba(40,40,60,0)']]);x.fillRect(0,0,W,H);
x.save();x.beginPath();x.arc(wx,wy,wr,0,7);x.clip();x.fillStyle=G(wx-60,wy+150,wr*1.5,[[0,'#ffe9b8'],[.35,'#f6b56b'],[.7,'#c4684a'],[1,'#5d4256']]);x.fillRect(0,0,W,H);
for(let i=0;i<16;i++){x.fillStyle=['rgba(120,70,78,.45)','rgba(255,214,150,.35)','rgba(86,62,88,.4)'][i%3];x.beginPath();x.ellipse(wx+(R()-.5)*850,wy-330+i*34,130+R()*190,14+R()*22,-.06,0,7);x.fill()}
x.fillStyle='rgba(74,50,66,.85)';for(let i=0;i<19;i++){const w=30+R()*46,h=70+R()*170,X=wx-wr+i*48;x.fillRect(X,wy+wr-60-h,w,h+60);if(R()>.6)x.fillRect(X+w*.4,wy+wr-130-h,9,80)}x.restore();
x.strokeStyle='#14181f';x.lineWidth=34;x.beginPath();x.arc(wx,wy,wr+8,0,7);x.stroke();x.lineWidth=13;x.beginPath();x.arc(wx,wy,wr*.55,0,7);x.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6+.13;x.beginPath();x.moveTo(wx+Math.cos(a)*wr*(i%2?.55:.18),wy+Math.sin(a)*wr*(i%2?.55:.18));x.lineTo(wx+Math.cos(a)*wr,wy+Math.sin(a)*wr);x.stroke()}x.strokeStyle='rgba(255,196,120,.5)';x.lineWidth=5;x.beginPath();x.arc(wx,wy,wr-12,0,7);x.stroke();
/* columns, pipes, chains */
for(const[X,w]of[[-20,130],[1085,150]]){g=x.createLinearGradient(X,0,X+w,0);g.addColorStop(0,'#10151c');g.addColorStop(X<300?.85:.15,'#33363d');g.addColorStop(1,'#1a1f27');x.fillStyle=g;x.fillRect(X,0,w,H);x.fillStyle='#8a5b36';for(let i=0;i<7;i++)for(const k of[.25,.75]){x.beginPath();x.arc(X+w*k,90+i*190,9,0,7);x.fill()}x.fillStyle='#151b23';for(let i=0;i<5;i++)x.fillRect(X-12,40+i*290,w+24,46)}
x.lineCap='round';for(const[X,y]of[[215,330],[1005,420]])for(let i=0;i<y/26;i++){x.strokeStyle=i%2?'#0f141b':'#2b2c31';x.lineWidth=8;x.beginPath();x.ellipse(X,i*26,i%2?4:10,15,0,0,7);x.stroke()}
/* floor, and light across it */
g=x.createLinearGradient(0,1170,0,H);g.addColorStop(0,'#5c4238');g.addColorStop(.4,'#35302f');g.addColorStop(1,'#14151a');x.fillStyle=g;x.fillRect(0,1170,W,H);x.fillStyle=G(620,1290,620,[[0,'rgba(255,180,100,.5)'],[1,'rgba(255,150,80,0)']]);x.save();x.translate(0,1290*.72);x.scale(1,.28);x.fillRect(0,1000,W,2200);x.restore();x.strokeStyle='rgba(12,14,18,.55)';x.lineWidth=5;for(let i=-9;i<10;i++){x.beginPath();x.moveTo(620+i*90,1170);x.lineTo(620+i*240,H);x.stroke()}
/* racks: dumbbells left, a loaded bar right */
const plate=(X,Y,r,k)=>{x.fillStyle='#11151b';x.beginPath();x.ellipse(X,Y,r*k,r,0,0,7);x.fill();x.strokeStyle='rgba(240,160,90,.55)';x.lineWidth=5;x.beginPath();x.ellipse(X,Y,r*k-4,r-4,0,-1.9,.3);x.stroke();x.fillStyle='#7c5635';x.beginPath();x.ellipse(X,Y,r*k*.25,r*.25,0,0,7);x.fill()};
for(const y of[960,1080,1200]){x.fillStyle='#191e26';x.fillRect(100,y+26,290,20);for(let i=0;i<3;i++){const X=145+i*92;x.fillStyle='#3a3c42';x.fillRect(X-12,y-8,42,15);plate(X-14,y,30-i*2,.5);plate(X+32,y,30-i*2,.5)}}x.fillStyle='#191e26';x.fillRect(104,930,18,350);x.fillRect(372,930,18,350);
x.fillStyle='#262b33';x.fillRect(880,760,24,530);x.fillRect(1060,760,24,530);x.fillStyle='#7d828a';x.fillRect(840,862,330,13);plate(900,868,118,.34);plate(868,868,90,.34);
/* beams of light, then dust */
x.globalCompositeOperation='screen';for(const[a,w]of[[-.5,60],[-.2,90],[.12,70]]){x.save();x.translate(wx,wy);x.rotate(a);g=x.createLinearGradient(0,0,0,900);g.addColorStop(0,'rgba(255,190,110,.16)');g.addColorStop(1,'rgba(255,170,90,0)');x.fillStyle=g;x.beginPath();x.moveTo(-w,0);x.lineTo(w,0);x.lineTo(w*2.4,900);x.lineTo(-w*2.4,900);x.fill();x.restore()}x.globalCompositeOperation='source-over';
const room=Paint(c,{r:15}),o=document.createElement('canvas');o.width=W;o.height=H;const y=o.getContext('2d');y.drawImage(room,0,0);
/* a darker room behind him, so he stands out, and his shadow */
y.fillStyle='rgba(10,16,26,.22)';y.fillRect(0,0,W,H);
const fx=W/2+(P.x||0);if(!P.close){y.save();y.translate(fx+40,1392);y.scale(1,.16);const q=y.createRadialGradient(0,0,0,0,0,330);q.addColorStop(0,'rgba(4,6,12,.85)');q.addColorStop(1,'rgba(4,6,12,0)');y.fillStyle=q;y.beginPath();y.arc(0,0,330,0,7);y.fill();y.restore()}
const h=await painted(P.mesh||'r8',W,H,{yaw:22,span:129,cy:55,rim:[1,.72,.42],...P.o});y.drawImage(h,P.x||0,0);
for(let i=0;i<90;i++){y.fillStyle=`rgba(255,${190+R()*50|0},130,${.15+R()*.5})`;y.beginPath();y.arc(R()*W,R()*H,1+R()*3,0,7);y.fill()}
const q=y.createRadialGradient(W/2,H*.45,500,W/2,H*.5,1150);q.addColorStop(0,'rgba(8,10,20,0)');q.addColorStop(1,'rgba(8,10,20,.75)');y.fillStyle=q;y.fillRect(0,0,W,H);
document.body.style.margin=0;document.body.append(o);
