/* Contact sheet of movement (needs a8 built): breathing, tap to flex, workout finished */
document.body.style.cssText='margin:0;background:radial-gradient(#6b95ea,#1c4db4);display:grid;grid-template-columns:repeat(9,215px)';
const put=async(n,o)=>{const c=await render(n,430,600,{span:134,cy:65,yaw:14,...o}),i=new Image();i.src=c.toDataURL();await i.decode();c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();i.style.width='215px';document.body.append(i)};
for(let k=0;k<9;k++)await put('a8',{t:k*.45});
for(const t of[0,.12,.2,.28,.36,.6,1.6,2.35,2.6])await put('a8',{t,flexAt:0});
for(const t of[0,.14,.24,.36,.6,.75,.88,2.55,2.8])await put('a8',{t,cheerAt:0});
