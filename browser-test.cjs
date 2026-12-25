// Start, Tastatur, Pause und Einladungsdialog. Der Sololauf lädt keine fremden Dateien.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {pathToFileURL}=require('node:url');
const engines=require('playwright'),assert=require('node:assert/strict');
const slug=require('./package.json').name,pageFile=path.join(__dirname,'index.html');
const html=fs.readFileSync(pageFile),wood=slug==='holzschlag';
const sha256=require('node:crypto').createHash('sha256').update(html).digest('hex');
const results={slug,sha256,checks:[]};
async function check(p,url,engine){
  const outside=[],errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
  p.on('request',req=>{if(req.url()!==url&&!req.url().startsWith('data:'))outside.push(req.url().split('?')[0])});
  p.on('websocket',()=>outside.push('WebSocket'));
  await p.goto(url,{waitUntil:'load',timeout:45000});
  if(errors.length)throw Error(errors.join('\n'));
  await p.locator(wood?'#problem':'#curtain').waitFor({state:'hidden',timeout:15000});
  const accessibility={};
  if(engine==='chromium'&&url.startsWith('http')){
    await p.evaluate(require('axe-core').source);
    const audit=async state=>{
      accessibility[state]=await p.evaluate(async()=>{
        const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
        return r.violations.map(v=>[v.id,v.nodes.slice(0,6).map(n=>n.target.join(','))]);
      });
    };
    await audit('start');p.audit=audit;
  }
  await p.locator(wood?'#online':'[data-online]').click();
  await p.locator('#duo[open][data-step="setup"]').waitFor();
  if(p.audit)await p.audit('online');
  await p.keyboard.press('Escape');
  await p.locator('#duo[open]').waitFor({state:'detached'});
  if(!wood){
    await p.locator('#panels .primary').click();
    await p.keyboard.down('ArrowLeft');
    await p.waitForFunction(()=>Number(document.querySelector('#playfield').dataset.frame)>=6);
    await p.keyboard.up('ArrowLeft');await p.keyboard.press('p');
    await p.locator('body[data-state=paused]').waitFor();
    if(p.audit)await p.audit('pause');
    await p.keyboard.press('Escape');
    await p.locator('body[data-state=playing]').waitFor();
  }else{
    await p.locator('#world').focus();await p.keyboard.press('Space');
    await p.locator('#world[data-pieces="2"]').waitFor();
    await p.locator('#undo').click();
    await p.locator('#world[data-pieces="1"]').waitFor();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
  const mode=url.startsWith('file')?'Datei':'HTTP';
  console.log(slug,engine,mode,JSON.stringify(accessibility));
  return {engine,mode,version:p.context().browser().version(),accessibility};
}
async function main(){
  const srv=http.createServer((req,res)=>res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html));
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
  try{
    for(const engine of (process.env.BROWSERS||'chromium,firefox,webkit').split(',')){
      const b=await engines[engine].launch({headless:true,...(engine==='chromium'?{channel:'chrome'}:{})});
      try{
        for(const addr of [pathToFileURL(pageFile).href,'http://127.0.0.1:'+srv.address().port+'/']){
          const p=await b.newPage({viewport:{width:1160,height:685}});
          try{results.checks.push(await check(p,addr,engine))}
          catch(e){
            console.error(engine,addr.split(':')[0],await p.locator('body').innerText().then(s=>s.slice(0,130)).catch(()=>'-'));
            throw e;
          }finally{await p.close()}
        }
      }finally{await b.close()}
    }
    if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results,null,2)+'\n');
    for(const t of results.checks)for(const problems of Object.values(t.accessibility))assert.deepEqual(problems,[]);
  }finally{srv.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
