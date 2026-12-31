/* Runs in the background so the page never stutters: takes {id,args}, gives back the packed hero */
importScripts('sculpt.js','frame.js','torso.js','arm.js','leg.js','head.js','hair.js','gear.js','body.js','make.js');
onmessage=e=>{const t=performance.now(),{id,args}=e.data;try{const p=Make.pack(Make.hero(...args));postMessage({id,...p,ms:performance.now()-t},[p.buf])}catch(x){postMessage({id,error:String(x)})}};
