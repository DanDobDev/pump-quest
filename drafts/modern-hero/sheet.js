/* window.SHEET = [[mesh, {options}], ...] in a grid; see run.sh */
document.body.style.cssText='margin:0;background:radial-gradient(#6b95ea,#1c4db4);display:grid;grid-template-columns:repeat('+(window.COLS||4)+',430px)';
for(const[n,o]of window.SHEET){const c=await render(n,860,1100,{calm:1,span:122,cy:57,iris:[.35,.22,.13],...o}),i=new Image();i.src=c.toDataURL();await i.decode();c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();i.style.width='430px';document.body.append(i)}
