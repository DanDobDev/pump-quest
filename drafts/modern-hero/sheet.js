/* window.SHEET = [[mesh, {options}], ...] in a grid; {paint:0} shows him before the brush */
document.body.style.cssText='margin:0;background:'+(window.BG||'radial-gradient(#3a4a63,#141a26)')+';display:grid;grid-template-columns:repeat('+(window.COLS||4)+',430px)';
const lose=c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
for(const[n,o]of window.SHEET){const sp=o.span||122,cy=o.cy??57;let c=await render(n,860,1100,{calm:1,span:122,cy:57,iris:[.26,.42,.46],face:2,...o});
  if(o.paint!==0){const H=1100,u=H/sp,p=Paint(c,{r:o.r||Math.max(4.5,Math.min(13,u*.62)),keep:[.5,(100-cy)/sp+.5,9/sp]});lose(c);c=p}
  const i=new Image();i.src=c.toDataURL();await i.decode();lose(c);i.style.width='430px';document.body.append(i)}
