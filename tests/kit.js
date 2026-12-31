/* Shared by the browser tests: serves the app, seeds saved data, runs four tests at a time */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const A=path.join(__dirname,'..'),T={html:'text/html',js:'text/javascript',json:'application/json',png:'image/png',css:'text/css',woff2:'font/woff2'};
const serve=port=>http.createServer((q,r)=>{const p=q.url.split('?')[0].replace('/gym/','')||'index.html';try{const b=fs.readFileSync(path.join(A,p));r.writeHead(200,{'content-type':T[p.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(port);
const DAY=864e5,T0=Date.now()-60*DAY;
const wo=(i,o={})=>({id:'w'+i,start:T0+i*DAY,end:T0+i*DAY+36e5,savedAt:T0+i*DAY+36e5,name:'My workout',exercises:[{id:'bench',name:'Bench press',muscle:'chest',load:'total',step:2.5,sets:[{w:60,r:10,warm:false,t:T0+i*DAY+1e6}]}],...o});
const data=(n,o={},from=0)=>({v:1,plan:{name:'My workout',starter:false,exercises:[{id:'bench',name:'Bench press',muscle:'chest',load:'total',step:2.5,sets:3,reps:10}]},workouts:Array.from({length:n},(_,i)=>wo(from+i)),active:null,lastBackup:null,...o});
module.exports={DAY,T0,wo,data,async run(port,tests){
  const srv=serve(port),U=`http://localhost:${port}/gym/`,b=await chromium.launch(),names=Object.keys(tests).filter(n=>!process.argv[2]||n.includes(process.argv[2]));let bad=0;
  const one=async n=>{const out=[],ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,timezoneId:'Europe/London',acceptDownloads:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(8000);
    const ok=(t,c)=>{out.push((c?'  ok   ':'  FAIL ')+t);if(!c)bad++},a=x=>p.locator(`[data-a="${x}"]`).first();
    try{await p.goto(U);await tests[n]({U,b,ctx,p,ok,a,raw:()=>p.evaluate(()=>JSON.parse(localStorage['pumpquest:data'])),
      seed:async d=>{await p.evaluate(d=>localStorage['pumpquest:data']=d,JSON.stringify(d));await p.reload()},
      file:async d=>{const f=path.join(os.tmpdir(),'pq-'+Math.random().toString(36).slice(2)+'.txt');fs.writeFileSync(f,JSON.stringify(d));await p.setInputFiles('#file',f);await p.waitForSelector('.sheet');fs.unlinkSync(f)},
      yes:async()=>{await p.waitForTimeout(470);await p.locator('[data-m=yes]').click()}});ok('no errors '+errs.join(),!errs.length)}
    catch(e){ok(e.message.split('\n').slice(0,4).join(' '),false)}
    await ctx.close();console.log(n+'\n'+out.join('\n'))};
  /* four at a time */
  const q=[...names];await Promise.all([1,2,3,4].map(async()=>{while(q.length)await one(q.shift())}));
  await b.close();srv.close();console.log(bad?bad+' failed':'All passed');process.exitCode=bad?1:0;
}};
