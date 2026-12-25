// Aufruf mit Playwright und installiertem Google Chrome. Optional als Argument einen Bilderordner angeben.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const output=process.argv[2],id=process.argv[3]||'Probe';
const url=pathToFileURL(path.resolve(__dirname,'index.html')).href;
const viewport={width:1152,height:648};
async function test(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport});
    const errors=[],shots=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(String(e))});
    p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,800))}});
    // Nur der Animationstakt wird vorgegeben. Die Anwendung läuft mit ihren eigenen Regeln.
    await p.addInitScript(()=>{
      let queue=new Map(),num=0,t=1100;
      window.requestAnimationFrame=cb=>{queue.set(++num,cb);return num};
      window.cancelAnimationFrame=key=>queue.delete(key);
      window.stepFrames=n=>{
        while(n-->0){
          t+=1000/60;
          const jobs=queue;queue=new Map();
          for(const cb of jobs.values())cb(t);
        }
      };
    });
    await p.goto(url,{waitUntil:'load',timeout:45000});
    assert.deepEqual(errors,[]);
    const inspect=()=>p.evaluate(()=>{
      const e=document.getElementById('playfield');
      return {phase:document.body.dataset.state,frame:Number(e.dataset.frame||0),moment:e.dataset.moment||'',guide:document.getElementById('guide').textContent,hud:document.getElementById('hud').innerText.replaceAll(/\n+/g,' '),msg:document.querySelector('#flash:not([hidden])')?.textContent||'',title:document.querySelector('h1').innerText};
    });
    const advance=async n=>{
      for(let left=n;left>0;left-=120)await p.evaluate(k=>window.stepFrames(k),Math.min(120,left));
      assert.deepEqual(errors,[]);
    };
    const held=new Set();
    async function keys(...next){
      for(const k of [...held])if(!next.includes(k)){await p.keyboard.up(k);held.delete(k)}
      for(const k of next)if(!held.has(k)){await p.keyboard.down(k);held.add(k)}
    }
    const play=async(n,...list)=>{await keys(...list);await advance(n)};
    const click=async selector=>{
      const b=await p.locator(selector).first().boundingBox();assert.ok(b,selector);
      await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
    };
    async function shot(tag=''){
      const point=await inspect();shots.push(point);
      console.log(shots.length,point.frame,point.phase,point.moment,point.hud.slice(0,110),point.msg);
      if(output){
        fs.mkdirSync(path.join(output,id),{recursive:true});
        await p.screenshot({path:path.join(output,id,String(shots.length).padStart(2,'0')+'.jpg'),quality:90});
      }
      if(tag)assert.equal(point.moment,tag);
      return point;
    }
    await advance(2);assert.equal((await shot()).phase,'intro');
    await click('#panels .primary');await advance(1);
    assert.equal((await inspect()).phase,'playing');
    await p.keyboard.press('p');await advance(2);assert.equal((await inspect()).phase,'paused');
    await p.keyboard.press('Escape');
    await route({p,play,advance,keys,shot,inspect,click});
    assert.equal(shots.length,12);
    assert.equal(shots.at(-1).phase,'ending');
    assert.ok(shots[3].guide.includes('Pfütze · 35 m'),shots[3].guide);
    assert.ok(shots[4].guide.includes('Linkskurve'),shots[4].guide);
    assert.ok(shots[6].guide.includes('Rechtskurve'),shots[6].guide);
    assert.ok(shots.filter(s=>s.moment).length>=2);
    assert.deepEqual(errors,[]);
    if(output)fs.writeFileSync(path.join(output,id,'fahrt.json'),JSON.stringify(shots,null,2)+'\n');
    await keys();await click('#panels .primary');await advance(2);
    const fresh=await inspect();assert.equal(fresh.phase,'playing');assert.equal(fresh.frame,2);
    // Überlappende Quellen dürfen sich erst beim letzten Loslassen ausschalten.
    const action=p.locator('#touch .action').first();
    if(await action.count()){
      const code=await action.getAttribute('data-key');
      await p.keyboard.down(code);await click('#touch .action');
      assert.ok(await action.evaluate(b=>b.classList.contains('pressed')),'Tastatur bleibt aktiv');
      await p.keyboard.up(code);
      assert.ok(!await action.evaluate(b=>b.classList.contains('pressed')));
      await p.mouse.down();await p.keyboard.down(code);await p.keyboard.up(code);
      assert.ok(await action.evaluate(b=>b.classList.contains('pressed')),'Zeiger bleibt aktiv');
      await p.mouse.up();
      assert.ok(!await action.evaluate(b=>b.classList.contains('pressed')));
    }
    if(typeof stress==='function')await stress({p,play,advance,keys,inspect,click});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1});

async function route({p,play,advance,shot,inspect,keys}){
  await play(88,'w');await shot();
  await play(53,'w','Space');await shot();
  await play(92,'w');await shot();
  for(let i=0;i<80&&!(await inspect()).moment;i++)await advance(2);
  await advance(12);await shot('wasserwand');await advance(9);await shot('wasserwand');
  await advance(63);await shot();
  await advance(44);const gate=await shot();assert.equal(gate.msg,'+10 s');
  await play(103,'w');await shot();
  await play(61,'s','d');await shot();
  await play(144,'s');await shot();
  await play(3600);assert.match((await shot()).title,/Meter/i);
}
async function stress({p,play,advance,inspect}){
  await play(1440,'w');const far=parseInt(await p.locator('#meters').textContent());
  assert.ok(far>495,far+' m');assert.equal((await inspect()).phase,'playing');
  await play(236,'a','s');const stop=await p.locator('#meters').textContent();
  await play(119,'s');assert.equal(await p.locator('#meters').textContent(),stop);
  await p.keyboard.press('p');await p.keyboard.press('2');
  await play(373,'w');await play(39,'w','d');
  assert.equal((await inspect()).msg,'Tor verfehlt');
}
