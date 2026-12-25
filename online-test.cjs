// Getrennte Browserprozesse, echte PeerJS-Vermittlung und RTCDataChannels. Keine Zugangsdaten protokollieren.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const slug=require('./package.json').name,source=fs.readFileSync(path.join(__dirname,'index.html'));
const evidence=process.argv[2],live=process.env.LIVE==='1';
const stamp=require('node:crypto').createHash('sha256').update(source).digest('hex');
const result={slug,live,sha256:stamp},errors=[];
const click=async(p,id)=>{
  const e=p.locator(id.startsWith('#')?id:'#duo [data-action="'+id+'"]').first();
  await e.evaluate(el=>el.scrollIntoView({block:'center',inline:'center',behavior:'instant'}),undefined,{timeout:4900});
  const b=await e.boundingBox();assert.ok(b,id);
  await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
};
const wait=(p,fn,data,timeout=14000)=>p.waitForFunction(fn,data,{polling:42,timeout});
const at=(p,step,timeout=19000)=>wait(p,step=>{
  const d=document.getElementById('duo');
  return step==='run'?document.body.dataset.duo&&!d.open:d.open&&d.dataset.step===step;
},step,timeout);
const info=p=>p.evaluate(()=>({
  active:document.body.dataset.duo,frame:Number(document.querySelector('#playfield')?.dataset.frame||0),
  state:document.body.dataset.state,room:document.querySelector('#duo[open]')?.dataset.step||'run',
  badge:document.querySelector('#duoBadge')?.textContent,title:document.querySelector('#duoTitle')?.textContent,
  status:document.querySelector('#duoStatus')?.textContent,score:document.querySelector('.duoScores')?.textContent,
  hud:document.querySelector('#hud')?.innerText.replaceAll(/\n+/g,' ')
}));
const loop=(p,n)=>p.evaluate(n=>window.stepFrames(n),n);
const snap=async(p,tag)=>{
  result[tag]=await info(p);
  if(evidence){
    fs.mkdirSync(evidence,{recursive:true});
    assert.equal(await p.locator('#duo[open] .duoLink').count(),0);
    await p.screenshot({path:path.join(evidence,tag+'.jpg'),quality:88});
  }
};
async function test(){
  const pages=[],browsers=[];
  const server=http.createServer((req,res)=>{
    if(req.url!=='/'+slug+'/'){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(source);
  });
  try{
    if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r));
    const url=(live?'https://godmodeai2025.github.io':'http://127.0.0.1:'+server.address().port)+'/'+slug+'/';
    async function open(addr){
      const guest=!!pages.length;
      const browser=await chromium.launch({channel:'chrome',headless:true});
      browsers.push(browser);result.browser=browser.version();
      const p=await browser.newPage({viewport:guest&&process.env.PHONE?{width:390,height:844}:{width:1100,height:650},hasTouch:!!(guest&&process.env.PHONE)});
      pages.push(p);p.setDefaultTimeout(11000);
      p.on('pageerror',e=>errors.push(String(e).slice(0,200)));
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text().replace(/wss:.*/,'Vermittlung').slice(0,180))});
      await p.addInitScript(()=>{
        let jobs=new Map(),seq=0,t=1100;
        window.requestAnimationFrame=cb=>{jobs.set(++seq,cb);return seq};
        window.cancelAnimationFrame=key=>jobs.delete(key);
        window.stepFrames=n=>{
          while(n-->0){
            t+=1000/60;const batch=jobs;jobs=new Map();
            for(const cb of batch.values())cb(t);
          }
        };
        // Nur den vom Browser angelegten Kanal für den Abbruchtest merken.
        const create=RTCPeerConnection.prototype.createDataChannel;
        RTCPeerConnection.prototype.createDataChannel=function(...args){
          window.testChannel=create.apply(this,args);return window.testChannel;
        };
      });
      const response=await p.goto(addr,{waitUntil:'load',timeout:40000});
      assert.ok(response.ok());assert.ok(source.equals(await response.body()),'Website weicht ab');
      await loop(p,2);assert.deepEqual(errors,[]);
      return p;
    }
    const a=await open(url);
    await click(a,'#panels [data-online], #online');
    await at(a,'setup');await click(a,'create');await at(a,'wait');
    const address=await a.locator('.duoLink input').inputValue();
    if(!address.startsWith(url+'#duo=')||!/^[a-f0-9]{32}$/.test(address.split('=')[1]))throw Error('Einladung');
    const b=await open(address);
    const both=fn=>Promise.all(pages.map(p=>fn(p)));
    const meet=(s,t)=>both(p=>at(p,s,t));
    const frames=async n=>{
      for(let left=n;left>0;left-=21)await both(p=>loop(p,Math.min(left,21)));
      assert.deepEqual(errors,[]);
    };
    await at(b,'setup');await click(b,'join');
    await meet('lobby',45000);console.log(slug,'Beitritt');
    await snap(b,'lobby');await click(a,'start');await meet('run');
    assert.equal((await info(a)).active,'1');assert.equal((await info(b)).active,'2');
    await frames(10);
    await click(b,'#duoBadge');await meet('pause');
    const before=(await info(a)).frame;
    await frames(7);assert.equal((await info(a)).frame,before);
    await click(a,'resume');await meet('run');await frames(6);
    await b.evaluate(()=>window.testChannel.close());
    await meet('lost',13000);await meet('pause',50000);
    await click(b,'resume');await meet('run');await frames(5);
    console.log(slug,'Pause, Abbruch, Neuverbindung und Fortsetzen');
    result.reconnected=true;
    await match({a,b,frames,meet,both});
    await meet('results',20000);
    await both(p=>wait(p,()=>document.querySelector('[data-action=again]')));
    await snap(a,'ende-1');await snap(b,'ende-2');
    const scores=await both(p=>p.locator('.duoScores b').allTextContents());
    if(scores[0].length)assert.deepEqual(scores[0],scores[1].slice().reverse());
    await click(b,'again');await click(a,'again');
    await meet('run');await frames(3);
    await click(a,'#duoBadge');await meet('pause');
    await click(a,'leave');await at(b,'closed');await click(b,'leave');
    assert.deepEqual(errors,[]);
    await both(async p=>{
      assert.equal((await info(p)).active,undefined);
      assert.equal(await p.locator('#duo[open]').count(),0);
    });
    result.rematch=true;result.left=true;result.at=new Date().toISOString();
    if(evidence)fs.writeFileSync(path.join(evidence,'pruefung.json'),JSON.stringify(result,null,2)+'\n');
    console.log(slug,'Ergebnis, Revanche und Verlassen in Ordnung',result['ende-1'].title,result['ende-2'].title);
  }catch(e){
    for(const p of pages)console.error(await info(p).catch(()=>'-'));
    console.error(errors);throw e;
  }finally{if(server.listening)server.close();await Promise.all(browsers.map(b=>b.close()))}
}
test().catch(error=>{console.error(String(error).replace(/#duo=\w+/g,'#…'),error.stack?.split('\n').filter(l=>l.trim().startsWith('at ')).join('\n'));process.exitCode=1});

async function match({a,b,frames}){
  await a.keyboard.down('w');await b.keyboard.down('s');
  await frames(199);
  await snap(a,'platz-1');await snap(b,'platz-2');
  assert.match((await info(a)).badge,/Rivale|Fertig/);
  assert.match((await info(b)).badge,/Rivale|Fertig/);
  assert.notEqual((await info(a)).hud,(await info(b)).hud);
  await a.keyboard.up('w');await b.keyboard.up('s');
  await a.keyboard.down('s');await b.keyboard.down('s');
  await frames(2330);
  await a.keyboard.up('s');await b.keyboard.up('s');
}
