/* Contact sheet of loot. OUT=dir node loot-look.js out.png '[[name,{gear},growth],...]' '[{view},...]' [coarseness] : one row per hero, up to 4 views a row */
const {execFileSync}=require('child_process'),fs=require('fs'),[,,png,heroes,views,res='1.6',build='1']=process.argv,H=JSON.parse(heroes),V=JSON.parse(views),O=process.env.OUT;
if(build==='1')for(const[n,gear,g=.8,look={}]of H)execFileSync('node',[__dirname+'/build.js',n,'real',JSON.stringify(typeof g==='object'?g:Object.fromEntries([...'scbaqhgf'].map(k=>[k,g]))),JSON.stringify(gear),JSON.stringify(look),res]);
const S=H.flatMap(([n])=>V.map(v=>[n,v]));fs.writeFileSync(O+'/look-page.js','window.SHEET='+JSON.stringify(S)+';'+fs.readFileSync(__dirname+'/sheet.js','utf8'));
execFileSync('node',[__dirname+'/shoot.js',png,'1720',String(Math.ceil(S.length/4)*550),O+'/look-page.js'],{stdio:'inherit'});
