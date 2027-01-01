/* the head big, six ways round, then at phone size. window.M = mesh, window.V = options for all */
document.body.style.cssText='margin:0;background:radial-gradient(#3a4a63,#141a26);display:flex;flex-wrap:wrap;width:1650px;align-items:center';
const M=window.M||'r8',V=window.V||{},add=async(w,h,o,k=1)=>{const c=await painted(M,w*k,h*k,{cy:101.5,span:21,...V,...o}),i=new Image();i.src=c.toDataURL();await i.decode();c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();i.style.width=w+'px';document.body.append(i)};
for(const o of window.QUICK?[{yaw:0},{yaw:30},{yaw:-40}]:[{yaw:0},{yaw:30},{yaw:-40},{yaw:90},{yaw:30,paint:0},{yaw:0,paint:0}])await add(550,550,{cx:-3.4*Math.cos(o.yaw*Math.PI/180)-.6*Math.sin(o.yaw*Math.PI/180),cy:100.8,span:19,...o});
await add(380,460,{yaw:20,span:120,cy:56},2);await add(380,460,{yaw:20,span:60,cy:84},2);
