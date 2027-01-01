/* window.SHEET = [[mesh, {options}], ...] in a grid; {paint:0} shows him before the brush */
document.body.style.cssText='margin:0;background:'+(window.BG||'radial-gradient(#3a4a63,#141a26)')+';display:grid;grid-template-columns:repeat('+(window.COLS||4)+',430px)';
for(const[n,o]of window.SHEET){const c=await painted(n,860,1100,o),i=new Image();i.src=c.toDataURL();await i.decode();c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();i.style.width='430px';document.body.append(i)}
