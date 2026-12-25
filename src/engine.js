import * as T from 'three';
import {net,online} from './duo.js';
export {net};
export const PI=Math.PI,TAU=2*PI,{sin,cos,abs,min,max,sqrt,pow,floor,round,exp,atan2,hypot}=Math;
export const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
export const mix=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t*t*(3-2*t);
export const smooth=(a,b,t)=>ease(clamp((t-a)/(b-a)));
export const damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
export const wrap=(v,m)=>((v%m)+m)%m;
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function random(seed=12){
  const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  return (a=0,b=1)=>mix(a,b,next());
}
export const $=q=>document.querySelector(q);
export const canvas=$('#playfield'),overlay=$('#overlay'),ink=overlay.getContext('2d');
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,800);
export const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.add(camera);
export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const state={time:0,frame:0,phase:'loading',width:1,height:1,ratio:1,touch:matchMedia('(pointer:coarse)').matches,fps:60};
export const keys=new Set(),pressed=new Set();
export const pointer={x:0,y:0,dx:0,dy:0,down:false,moved:false,mode:''};
export const pad={x:0,y:0};
export const held=(...list)=>list.some(k=>keys.has(k));
export const tap=(...list)=>list.some(k=>pressed.has(k));
export function axes(){
  const x=Number(held('ArrowRight','KeyD'))-Number(held('ArrowLeft','KeyA'));
  const y=Number(held('ArrowUp','KeyW'))-Number(held('ArrowDown','KeyS'));
  return {x:x||pad.x,y:y||pad.y};
}
export function setText(selector,value){
  const el=typeof selector==='string'?$(selector):selector;
  const s=String(value);if(el&&el.textContent!==s)el.textContent=s;
}
export function meter(id,v){$(id).style.transform='scaleX('+clamp(v).toFixed(4)+')'}
export function stats(...labels){
  const box=document.createElement('div');box.className='stats';
  for(const [id,title] of labels){
    const column=document.createElement('div');column.className='item';
    const name=document.createElement('span');name.className='label';name.textContent=title;
    const value=document.createElement('b');value.className='num';value.id=id;
    column.append(name,value);box.append(column);
  }
  $('#hud').prepend(box);return box;
}
// Winkel im Uhrzeigersinn ab der Fahrtrichtung. Nur eine Anzeige, ohne Lenkeingriff.
export function guide(text,angle,urgent=false){
  const sign=$('#guide');
  sign.hidden=!text;
  setText(sign.lastElementChild,text);
  if(!text)return;
  const arrow=sign.firstElementChild;
  arrow.hidden=angle==null;
  if(!arrow.hidden)arrow.style.transform='rotate('+angle.toFixed(2)+'rad)';
  sign.classList.toggle('urgent',urgent);
}
export function mmss(seconds){
  const t=max(0,Math.ceil(seconds));
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
let screenTime=0,shake=0,freeze=0,momentLeft=0;
export function flash(message,time=1,color=''){
  screenTime=time;
  const node=$('#flash');node.hidden=false;node.textContent=message;
  node.style.color=color||'var(--accent)';
}
export function impact(amount=.16,stop=0){
  if(!reduced){shake=max(shake,amount);freeze=max(freeze,stop)}
}
export function moment(tag,seconds=1){
  canvas.dataset.moment=tag;momentLeft=seconds;
}
export function view(at,look,fov,dt,speed=7,roll=0){
  const k=dt>0?1-exp(-speed*dt):1;
  camera.position.lerp(at,k);camera.fov=mix(camera.fov,fov,k);
  camera.lookAt(look);if(!reduced)camera.rotateZ(roll);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
const ndc=vec();
export function project(pos){
  ndc.copy(pos).project(camera);
  return {x:(1+ndc.x)*state.width/2,y:(1-ndc.y)*state.height/2,visible:ndc.z>=-1&&ndc.z<=1,z:ndc.z};
}
export function load(key,value=0){
  try{return JSON.parse(localStorage.getItem('spiel/'+game.id+'/'+key))??value}catch{return value}
}
export function store(key,value){
  try{localStorage.setItem('spiel/'+game.id+'/'+key,JSON.stringify(value));return true}catch{return false}
}
let ctx,mixBus,wind,source,windTone,motor,engineGain,noiseBuffer,muted=false;
function audioReady(){
  if(!window.AudioContext||muted)return;
  if(!ctx){
    ctx=new AudioContext();
    mixBus=ctx.createGain();mixBus.gain.value=.5;
    const guard=ctx.createDynamicsCompressor();mixBus.connect(guard).connect(ctx.destination);
    noiseBuffer=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate);
    const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    source=ctx.createBufferSource();source.buffer=noiseBuffer;source.loop=true;
    windTone=ctx.createBiquadFilter();windTone.type='lowpass';windTone.frequency.value=300;
    wind=ctx.createGain();wind.gain.value=0;source.connect(windTone).connect(wind).connect(mixBus);source.start();
    motor=ctx.createOscillator();motor.type=game.motor||'triangle';
    engineGain=ctx.createGain();engineGain.gain.value=0;
    motor.connect(engineGain).connect(mixBus);motor.start();
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
}
function quiet(){
  if(!ctx)return;
  wind.gain.setTargetAtTime(0,ctx.currentTime,.065);
  engineGain.gain.setTargetAtTime(0,ctx.currentTime,.065);
}
export function ambience(hz,strength,pitch=50,hum=0){
  if(!ctx||muted||state.phase!=='playing')return;
  const t=ctx.currentTime;
  windTone.frequency.setTargetAtTime(clamp(hz,20,9000),t,.08);
  wind.gain.setTargetAtTime(clamp(strength),t,.06);
  motor.frequency.setTargetAtTime(clamp(pitch,14,5000),t,.052);
  engineGain.gain.setTargetAtTime(clamp(hum,0,.4),t,.04);
}
export function sound(freq=420,end=100,duration=.24,volume=.24,type='noise',delay=0){
  if(!ctx||muted)return;
  const start=ctx.currentTime+delay,stop=start+duration;
  const gain=ctx.createGain();let voice,f;
  if(type==='noise'){
    voice=ctx.createBufferSource();voice.buffer=noiseBuffer;voice.loop=duration>1.8;
    const filter=ctx.createBiquadFilter();filter.type='lowpass';f=filter.frequency;
    voice.connect(filter).connect(gain);
  }else{
    voice=ctx.createOscillator();voice.type=type;f=voice.frequency;voice.connect(gain);
  }
  f.setValueAtTime(max(freq,10),start);f.exponentialRampToValueAtTime(max(end,10),stop);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(max(.0002,volume),start+min(.18,duration*.08));
  gain.gain.exponentialRampToValueAtTime(.0001,stop);
  gain.connect(mixBus);voice.start(start);voice.stop(stop+.05);
}
export function thud(k=1){
  sound(160,34,.34,.45*k,'sine');sound(1850,90,.23,.47*k);
}
function showAudio(){
  $('#audio').setAttribute('aria-pressed',String(!muted));
  $('#waves').setAttribute('d',muted?'M16 9l6 6m-6 0 6-6':'M15 8q4 4 0 8M18 5q7 7 0 14');
}
$('#audio').onclick=()=>{
  muted=!muted;
  if(muted)quiet();else audioReady();
  if(ctx)mixBus.gain.setTargetAtTime(muted?0:.5,ctx.currentTime,.025);
  store('muted',muted);showAudio();canvas.focus({preventScroll:true});
};
const sources=new Map();
let stickId=null,lookId=null,anchor=null;
function resetInput(){
  keys.clear();pressed.clear();pad.x=pad.y=pointer.dx=pointer.dy=0;
  pointer.down=pointer.moved=false;
  stickId=lookId=null;sources.clear();
  $('#stick span').style.transform='none';
  for(const btn of $('#touch').children)btn.classList.remove('pressed');
}
// Eine Taste und mehrere Finger können dieselbe Funktion gleichzeitig halten.
function press(k,source=k){
  sources.set(source,k);
  if(keys.has(k))return;
  pressed.add(k);keys.add(k);
  for(const b of $('#touch').children)if(b.dataset.key===k)b.classList.add('pressed');
}
function release(source){
  const k=sources.get(source);
  if(!sources.delete(source))return;
  for(const other of sources.values())if(other===k)return;
  keys.delete(k);
  for(const b of $('#touch').children)if(b.dataset.key===k)b.classList.remove('pressed');
}
function actions(list){
  for(const [key,name,hint] of list){
    const b=document.createElement('button');
    b.type='button';b.className='action';b.dataset.key=key;
    b.setAttribute('aria-label',name);b.textContent=name;
    if(hint){const k=document.createElement('kbd');k.textContent=hint;b.prepend(k)}
    b.onpointerdown=e=>{
      if(state.phase!=='playing')return;
      e.preventDefault();e.stopPropagation();
      b.setPointerCapture(e.pointerId);press(key,e.pointerId);
    };
    const up=e=>release(e.pointerId);
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;
    b.onclick=e=>{if(!e.detail&&state.phase==='playing')pressed.add(key)};
    $('#touch').append(b);
  }
}
function coords(e){
  const x=2*e.clientX/state.width-1,y=1-2*e.clientY/state.height;
  pointer.dx+=x-pointer.x;pointer.dy+=y-pointer.y;
  pointer.x=x;pointer.y=y;pointer.moved=true;
}
function stick(e){
  const x=(e.clientX-anchor.x)/48,y=(anchor.y-e.clientY)/48,m=max(1,hypot(x,y));
  pad.x=x/m;pad.y=y/m;
  $('#stick span').style.transform='translate('+pad.x*33+'px,'+(-pad.y*33)+'px)';
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
  if(state.phase!=='playing')return;
  const touch=e.pointerType!=='mouse';
  if(touch){state.touch=true;document.body.classList.add('touch')}
  canvas.setPointerCapture(e.pointerId);
  if(touch&&game.stick!==false&&e.clientX<state.width*.52&&stickId===null){
    stickId=e.pointerId;
    const rect=$('#stick').getBoundingClientRect();
    const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
    anchor=hypot(cx-e.clientX,cy-e.clientY)<65?{x:cx,y:cy}:{x:e.clientX,y:e.clientY};
    stick(e);return;
  }
  if(lookId!==null)return;
  lookId=e.pointerId;
  coords(e);pointer.dx=pointer.dy=0;pointer.down=true;pointer.mode=e.pointerType;
  if(game.mouseAxis&&!touch){pad.x=clamp(pointer.x*1.52,-1,1);pad.y=clamp(pointer.y*1.52,-1,1)}
  if(game.mouseKey)press(game.mouseKey,e.pointerId);
  game.point?.(pointer.x,pointer.y,e.button);
});
canvas.addEventListener('pointermove',e=>{
  if(state.phase!=='playing')return;
  if(e.pointerId===stickId){stick(e);return}
  if(e.pointerId!==lookId&&e.pointerType!=='mouse')return;
  coords(e);pointer.mode=e.pointerType;
  if(game.mouseAxis&&e.pointerType==='mouse'&&(e.buttons||game.hover)){
    pad.x=clamp(pointer.x*1.52,-1,1);pad.y=clamp(pointer.y*1.52,-1,1);
  }
});
function pointerUp(e){
  if(e.pointerId===stickId){
    pad.x=pad.y=0;stickId=null;$('#stick span').style.transform='none';
  }
  if(e.pointerId===lookId){
    if(game.mouseKey)release(e.pointerId);
    pointer.down=false;lookId=null;
    if(game.mouseAxis&&!game.hover&&e.pointerType==='mouse')pad.x=pad.y=0;
    game.lift?.(pointer.x,pointer.y);
  }
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,pointerUp);
let game,menuActions=[],noticeTime=0;
function panel(mode){
  parked=false;
  state.phase=document.body.dataset.state=mode;
  const live=mode==='playing';
  $('#panels').hidden=live;$('#panels').className=mode;
  $('#pause').hidden=!live;$('#touch').hidden=!live||!game.actions?.length;
  $('#stick').hidden=!live||game.stick===false;
  $('#hud').hidden=!live;
  $('#coach').hidden=!live||noticeTime<=0;
  $('#flash').hidden=!live||screenTime<=0;
  if(!live)quiet();resetInput();
}
export function menu(mode,{title,over='',text='',aside='',options=[],node}){
  panel(mode);menuActions=options;
  setText('#eyebrow',over);setText('h1',title);
  setText('#lead',text);setText('#aside',aside);
  $('#slot').replaceChildren(...(node?[node]:[]));
  const buttons=$('.panel-buttons');buttons.replaceChildren();
  for(const [i,[name,action]] of options.entries()){
    const b=document.createElement('button');
    b.className=i===0?'primary':'secondary';b.textContent=name;b.dataset.index=i;b.type='button';
    if(action===net.open)b.dataset.online="";
    b.onclick=()=>{audioReady();action()};
    buttons.append(b);
  }
}
export function resume(){
  panel('playing');canvas.focus({preventScroll:true});lastFrame=0;
}
function begin(){
  acc=state.time=state.frame=0;freeze=shake=screenTime=momentLeft=0;
  canvas.dataset.moment='';
  noticeTime=game.hintDuration??4.6;
  setText('#coach',state.touch&&game.phone?game.phone:game.keys);
  resume();game.reset();game.draw?.(0,0);
}
export function finish(won,title,text,aside=''){
  if(state.phase!=='playing')return;
  if(net.active){
    if(net.guest&&game.duo.shared)return;
    document.body.dataset.result=won?'won':'lost';
    panel('ending');$('#panels').hidden=true;net.done(won,title,text);
    return;
  }
  menu('ending',{over:won?game.victory||'Ziel erreicht':game.loss||'Runde beendet',title,text,aside,options:[[game.again||'Noch einmal',begin],['Zum Start',intro]]});
  document.body.dataset.result=won?'won':'lost';
}
function intro(){
  document.body.dataset.result='';canvas.dataset.moment='';
  state.frame=state.time=0;screenTime=momentLeft=freeze=shake=0;
  menu('intro',{title:game.title,text:game.text,over:game.over,aside:game.aside,options:[[game.start||'Spielen',begin],...(game.extra||[]),...(game.duo?[['Online zu zweit',net.open]]:[])]});
  game.reset();game.draw?.(0,0);
}
function pause(){
  if(net.active){net.pause();return}
  if(state.phase!=='playing')return;
  menu('paused',{title:'Pause',text:game.keys,aside:game.phone,options:[['Weiter',resume],['Neu starten',begin],['Zum Start',intro]]});
}
$('#pause').onclick=pause;
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!game||net.getPending?.())return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return;
    if(state.phase==='paused')resume();else if(state.phase==='playing')pause();
    return;
  }
  if(state.phase!=='playing'){
    if(e.repeat)return;
    const index=/^Digit[123]$/.test(e.code)?+e.code.slice(-1)-1:(['Enter','Space'].includes(e.code)&&!e.target.closest('button')?0:-1);
    if(index>=0&&menuActions[index]){e.preventDefault();audioReady();menuActions[index][1]()}
    return;
  }
  if(e.target.closest('button')&&['Space','Enter'].includes(e.code))return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat)press(e.code);
});
window.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();pause();$('#curtain').hidden=false;$('#retry').hidden=false;setText('#load','Die Grafikverbindung wurde unterbrochen. Lade die Seite neu.');
});

let lastFrame=0,acc=0,frameSeconds=0,frames=0,parked=false;
function resize(){
  parked=false;
  state.width=innerWidth;state.height=innerHeight;
  const density=min(devicePixelRatio||1,2);
  overlay.width=round(state.width*density);overlay.height=round(state.height*density);
  ink.setTransform(density,0,0,density,0,0);
  camera.aspect=state.width/state.height;
  camera.updateProjectionMatrix();renderer.setPixelRatio(state.ratio);renderer.setSize(state.width,state.height,false);
  game?.resize?.();
  if(state.phase==='intro')game.draw?.(0,0);
}
function loop(ms){
  // Standbilder nur beim Wechsel und nach einer Größenänderung neu zeichnen.
  if(parked)return requestAnimationFrame(loop);
  parked=state.phase!=='playing'&&!game.idle;
  const elapsed=lastFrame?max(0,(ms-lastFrame)/1000):1/60;
  lastFrame=ms;
  const delta=min(.1,elapsed);
  if(state.phase==='playing'&&!net.hold&&!net.ended){
    if(freeze>0)freeze=max(0,freeze-delta);
    else{
      acc=min(.17,acc+delta);
      while(acc>=1/60-1e-8&&state.phase==='playing'&&freeze<=0){
        acc-=1/60;state.time=++state.frame/60;
        if(momentLeft>0&&(momentLeft-=1/60)<=0)canvas.dataset.moment='';
        if(noticeTime>0&&(noticeTime-=1/60)<=0)$('#coach').hidden=true;
        if(screenTime>0){
          screenTime-=1/60;
          $('#flash').style.opacity=String(clamp(screenTime*5));
          if(screenTime<=0)$('#flash').hidden=true;
        }
        if(net.guest&&game.duo.control)game.duo.control(1/60,state.time);
        else game.tick(1/60,state.time);
        if(net.active&&!net.ended&&state.phase==='playing'){
          if(game.duo.sync)game.duo.sync();
          else if(state.frame%4===1)net.send(game.duo.read());
        }
        pressed.clear();pointer.dx=pointer.dy=0;pointer.moved=false;
      }
    }
    canvas.dataset.frame=String(state.frame);
    game.draw?.(delta,state.time);
    if(net.active){game.duo.draw?.(net.there,delta);net.updateBadge()}
    if(elapsed<.22){
      frameSeconds+=elapsed;frames++;
      if(frameSeconds>=1.35){
        state.fps=round(frames/frameSeconds);
        if(state.fps<49&&state.ratio>.65){
          state.ratio=max(.65,state.ratio*.83);renderer.setPixelRatio(state.ratio);
        }
        frames=frameSeconds=0;
      }
    }
  }else if(state.phase==='intro')game.idle?.(delta,ms*.001);
  ink.clearRect(0,0,state.width,state.height);
  const old=shake>.0001?camera.quaternion.clone():null;
  if(old){
    const t=state.time;
    camera.rotateX(shake*.045*sin(t*100));camera.rotateZ(shake*.04*cos(t*84));shake*=exp(-delta*11);
  }
  if(game.render)game.render();else renderer.render(scene,camera);
  game.overlay?.(ink,state.width,state.height);
  if(net.active&&!net.hold&&!net.ended)game.duo.overlay?.(ink,state.width,state.height,net.there);
  if(old)camera.quaternion.copy(old);
  requestAnimationFrame(loop);
}
export function run(config){
  game=config;
  const maxRatio=game.maxRatio??1.6;
  state.ratio=max(.75,min(devicePixelRatio||1,maxRatio,sqrt(2350000/(innerWidth*innerHeight))));
  muted=!!load('muted',false);showAudio();
  if(state.touch)document.body.classList.add('touch');
  resize();addEventListener('resize',resize);
  game.setup?.();actions(game.actions||[]);
  if(game.duo)online({...game.duo,id:game.id,keys:state.touch?game.phone:game.keys,
    audio:audioReady,start:begin,freeze(){resetInput();quiet()},
    thaw(){resetInput();lastFrame=0;canvas.focus({preventScroll:true})},
    leave(){game.duo.clear?.();intro()},
    final(won,values){
      document.body.dataset.result=won?'won':'lost';panel('ending');$('#panels').hidden=true;
      game.duo.final?.(won,values);game.draw?.(0,state.time);
    }
  });
  intro();
  if(game.render)game.render();else renderer.render(scene,camera);
  $('#curtain').hidden=true;
  requestAnimationFrame(loop);
}
