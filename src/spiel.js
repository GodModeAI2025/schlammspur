import * as T from 'three';
import {PI,TAU,sin,cos,min,max,sqrt,pow,abs,floor,round,hypot,clamp,smooth,mix,damp,vec,scene,camera,random,state,reduced,wrap,held,axes,tap,run,guide,stats,setText,load,store,sound,ambience,impact,moment,finish,flash,view,mmss,$} from './engine.js';
import {group,mesh,mat,unlit,box,rod,disc,torus,orb,loft,bake,grid,shade,paint,instances,glow,clouds,motes,world,label,sprite} from './art.js';
import {cockpit} from './cab.js';
import {rain} from './weather.js';
import {forest,line,slope,height,water} from './wald.js';

const seeds=random(49),drops=Array.from({length:152},()=>Array.from({length:5},()=>seeds()));
const bead=Float32Array.from({length:5500},()=>seeds());
const stages=[0,7.44,13.07,19.5,26.57,32.2],top=32.2;
let bike,shower,arrange,skies,splash,foam,d,v,x,dx,lean,gear,clock,gates,land,high,phase,brake,grip,turn,jerk,level,shift,deep,record;
const sheets=[];
function splashSheet(){
  const texture=paint(512,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#f1ffff00');g.addColorStop(.24,'#edfaff91');g.addColorStop(.58,'#b1cbc69a');g.addColorStop(1,'#789b94d9');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<1900;i++){
      const x=seeds(0,w),y=seeds(0,h),dx=seeds(-8,8);
      c.fillStyle=i%2?'#ffffff61':'#83948c2a';
      c.beginPath();c.ellipse(x,y,seeds(.35,2.03),seeds(1.34,13.92),dx*.019,0,TAU);c.fill();
    }
    c.globalCompositeOperation='destination-in';
    const fade=c.createLinearGradient(0,0,w,0);
    fade.addColorStop(0,'#ffffff00');fade.addColorStop(.14,'#ffffffeb');fade.addColorStop(.63,'#ffffffdd');fade.addColorStop(.95,'#ffffff17');fade.addColorStop(1,'#ffffff00');
    c.fillStyle=fade;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<270;i++){
      c.fillStyle='#25252567';c.beginPath();c.ellipse(seeds(0,w),seeds(0,h),seeds(1,8),seeds(1,41),seeds(-.14,.14),0,TAU);c.fill();
    }
  },false);
  for(const s of [-1,1]){
    const g=grid(40,9,()=>[0,0,0]);
    const o=mesh(camera,g,unlit(0xe4f6fb,{side:T.DoubleSide,map:texture,transparent:true,opacity:.83,depthWrite:false}),0,0,0,false);
    o.frustumCulled=false;o.renderOrder=3;sheets.push({s,o});
  }
  foam=motes(camera,910,0xe1efee,.064,{opacity:.78});
  foam.obj.renderOrder=4;
}
function setup(){
  stats(['time','Zeit'],['meters','Strecke'],['next','Nächstes Tor']);
  skies=world({top:'#445e74',horizon:'#e6efec',ambient:'#e6f4ff',light:'#fff3df',ground:'#807964',sun:[-36,53,-28],
    density:.025,fog:'#acbfbd',shadow:29,map:1536,power:1.66,hemi:2.42,glow:.42,far:320,reflect:.72,exposure:1.06});
  arrange=forest();shower=rain(1088,{extent:19,wind:2.31,opacity:.283,fall:16,length:.57,color:0xdbecff});
  bike=cockpit(true);
  const fair=group(bike.rig),orange=mat(0xff5308,{roughness:.22}),dark=mat(0x28272a);
  const fin=loft(fair,orange,[[-.146,.089,.056],[.024,.139,.092],[.21,.096,.073],[.461,.121,.046],[.541,.093,.017],[.579,.015,.006]],14,0,-.139,-.132);
  fin.rotation.x=-1.42;
  for(const s of [-1,1]){
    box(fair,dark,.032,.048,.374,s*.072,-.109,-.23).rotation.y=-.09*s;
    rod(fair,orange,vec(s*.113,-.17,-.047),vec(s*.167,-.313,.103),.103,9,.068);
    rod(fair,dark,vec(s*.14,-.17,-.137),vec(s*.147,-.366,.122),.024);
  }
  const dirt=mat(0x402c1f,{roughness:.31});
  for(let i=0;i<115;i++){
    const s=i%2?1:-1;
    orb(fair,dirt,seeds(.002,.011),seeds(.002,.007),seeds(.001,.006),s*seeds(.308,.404),seeds(.031,.053),seeds(.044,.144),5);
  }
  bake(fair);fair.traverse(o=>{o.receiveShadow=o.castShadow=false});
  splashSheet();
}
function reset(){
  d=v=x=dx=lean=gates=land=high=phase=brake=grip=turn=jerk=level=shift=deep=0;
  clock=40;gear=1;splash=3;record=Number(load('dist'))||0;
}
function tick(dt,t){
  const axis=axes();
  const gas=clamp(max(axis.y,held('KeyJ')?1:0));
  const stop=clamp(max(-axis.y,held('KeyK')?1:0));
  const curve=(slope(d+4)-slope(d-4))*.125;
  turn=damp(turn,axis.x,10,dt);lean=damp(lean,turn,5.4,dt);
  const pull=held('Space','KeyF')&&abs(curve)<.012&&abs(lean)<.46&&v>9.6&&stop<.16;
  high=damp(high,pull?1:0,pull?3.2:7.8,dt);
  if(pull&&high<.052)sound(217,384,.34,.163,'triangle');
  brake=damp(brake,stop*min(1,v/6),7.58,dt);
  const off=smooth(2.07,3.54,abs(x));
  const push=gas*(10.61-.066*v)-1.21-.044*v-stop*17.82-off*14.22;
  v=clamp(v+push*dt,0,top);
  const old=d;d+=v*dt;
  const acceleration=turn*v*1.52*(1-high*.67)-v*v*curve*.376;
  dx+=dt*(acceleration-3.98*dx-.963*x*(1-off*.36));
  x+=dx*dt;
  land=max(0,land-dt);jerk=max(0,jerk-dt*3.7);
  if(abs(x)>3.4){
    x=Math.sign(x)*3.31;dx=-Math.sign(x)*3.95;v*=.56;
    if(!land){impact(.39);sound(851,36,.38,.53);land=.61}
  }
  const i=floor(d/150);
  if(i>floor(old/150)){
    if(abs(x)<2.33){
      clock+=10;gates++;flash('+10 s',1.04);sound(550,879,.17,.29,'triangle');
    }else{
      flash('Tor verfehlt',1.2,'#ffb398');impact(.23);v*=.77;
    }
  }
  const spot=water(i),limit=spot.d-2.85;
  splash+=dt;
  if(old<limit&&d>=limit&&abs(x-spot.x)<2.18){
    splash=0;deep=(v/top)**1.17*(1-.37*high);
    if(v>top-.05 && high<.21)moment('wasserwand',.453);
    impact(.34*deep);sound(8400,482,.91,.84*deep);sound(685,79,.58,.54*deep);
    v*=1-.09*deep;
  }
  const prev=gear;
  while(gear<5&&v>stages[gear])gear++;
  while(gear>1&&v<stages[gear-1]-.91)gear--;
  shift=max(0,shift-dt);
  if(gear!==prev){shift=.122;sound(707,87,.09,.19)}
  const rpm=mix(34,154,clamp((v-stages[gear-1])/(stages[gear]-stages[gear-1]))*.81+.19*gas);
  ambience(1127+35*v,.137+.009*v,rpm+3.1*sin(46*t),(.053+.097*gas)*(shift?.4:1));
  if(v>9&&sin(d*1.746)+sin(d*.95)>1.78&&!jerk){sound(273,52,.16,.17);jerk=.43}
  clock-=dt;
  if(clock<=1e-8){
    clock=0;
    if(floor(d)>record){record=floor(d);store('dist',record)}
    finish(true,floor(d)+' Meter',gates+' '+(gates===1?'Tor passiert':'Tore passiert')+'   ·   Bestweite '+record+' m','Jedes Holztor bringt zehn weitere Sekunden.');
  }
}
function spray(t){
  const u=splash;
  for(const {o,s} of sheets){
    o.visible=u<.87&&deep>.14;
    if(!o.visible)continue;
    const g=o.geometry,p=g.attributes.position,uv=g.attributes.uv;
    for(let j=0;j<p.count;j++){
      const a=uv.getX(j),b=uv.getY(j);
      const vertical=(.81+.305*sin(3.21*a)+.22*sin(a*22+s)+.11*cos(46*a+s))*deep;
      const xx=-.129+a*1.16+b*(.31+a*1.39)*u+(b*.087)*sin(a*44.91+u*10.2);
      const yy=-.577+b*(vertical*(1-(u-.326)**2*4.74)*smooth(0,.15,u)-u*u*.35);
      p.setXYZ(j,s*xx,yy,-1.34+.28*b+u*.123);
    }
    p.needsUpdate=true;
    o.material.opacity=.96*smooth(.75,.337,u);
  }
  foam.obj.visible=u<1.17&&deep>.13;
  if(foam.obj.visible){
    foam.obj.material.opacity=.814*smooth(1.07,.6,u);
    foam.update((p,i)=>{
      const a=5*i,s=i%2?1:-1,k=bead[a+3],age=max(0,u-bead[a+2]*.147);
      const dx=(.035+1.07*bead[a])+age*(k*2.52-.78);
      const dy=-.477+age*(2+5.73*bead[a+1])*deep-9.83*age**2;
      p.setXYZ(i,s*dx,dy,-2.16+1.14*bead[a+4]+age*1.452);
    });
  }
}
function draw(dt,t){
  arrange(d,t);
  const intro=state.phase==='intro',small=camera.aspect<1;
  const wobble=reduced?0:(.0085+.0111*abs(sin(d*.51))+.056*jerk)*v/top;
  const here=line(d),above=height(d);
  const eye=vec(here+x-.14*lean,above+1.544+.115*high-.132*brake+sin(d*2.1)*wobble,.07);
  const ahead=10+v*.148;
  const focus=vec(line(d+ahead)+x*.63+.67*turn,height(d+ahead)+1.54-.105*ahead+2.01*high-.83*brake,-ahead);
  if(intro){eye.x+=.62;eye.y-=.14;focus.x-=small?0:3.26}
  view(eye,focus,(intro?68:66+v*.335)+(small?8:0),dt,14,lean*.116+.014*dx+cos(34*t)*wobble*.31);
  skies.follow(here,above,-13);shower(t);spray(t);
  bike.move({turn,tilt:high*.3-brake*.161+jerk*.05,dy:.145*high-.058*brake-.016+jerk*.023,
    t,vibe:wobble*.61,z:intro?-.062:-.053,fov:camera.fov});
  bike.show(v,gear);
  const pool=water(floor(d/150)),toWater=pool.d-2.85-d,toGate=150-wrap(d,150);
  const bend=slope(d+v*.85)-slope(d);
  if(toGate<max(15,v*1.1)&&abs(x)>1.65)guide('Tormitte · '+Math.ceil(toGate)+' m',-Math.sign(x)*1.57,abs(x)>=2.33);
  else if(toWater>max(1,v*.08)&&toWater<max(14,v*1.72)&&abs(x-pool.x)<2.18)guide('Pfütze · '+Math.ceil(toWater)+' m',0);
  else if(abs(bend)>.115)guide(bend>0?'Rechtskurve':'Linkskurve',Math.sign(bend)*.96);
  else guide('');
  setText('#time',mmss(max(0,clock)));setText('#meters',floor(d)+' m');setText('#next',Math.ceil(150-wrap(d,150))+' m');
  $('#time').style.color=clock<8?'#ffcfa9':'';
}
function overlay(c,w,h){
  if(state.phase==='intro')return;
  const t=state.time;
  for(let i=0;i<drops.length;i++){
    const [a,b,k,r,s]=drops[i],big=i>33;
    const age=big?splash-.168-s*.18:wrap(t*.27+r,1);
    if(age<0||big&&(age>2.91||deep<.29))continue;
    const x=(a+.0046*sin(3.5*age+r*17))*w,y=(b+age*age*(big?.107+.253*r:.085))*h;
    const radius=(.84+3.23*k*k)*(big?1.96:.803)*clamp(h/711,.76,1.63);
    const center=smooth(.04,.25,hypot(x/w-.5,y/h-.46));
    c.globalAlpha=(big?smooth(2.91,1.71,age)*.84:.56*sin(PI*age))*(.36+.64*center);
    c.beginPath();c.moveTo(x,y);c.lineTo(x+.001*w*cos(r*4),y-radius*(2+age*3.42));c.lineWidth=radius*.49;
    c.strokeStyle='#e2eeee51';c.stroke();
    c.beginPath();c.ellipse(x,y,radius,1.33*radius,.095,0,TAU);
    c.fillStyle='#80939057';c.strokeStyle='#22354374';c.lineWidth=.86;c.fill();c.stroke();
    c.beginPath();c.arc(x,y,radius*.861,.31,2.83);c.strokeStyle='#e6f8f6dd';c.lineWidth=radius*.39;c.stroke();
    c.beginPath();c.arc(x-radius*.23,y-radius*.57,radius*.222,0,TAU);c.fillStyle='#f9ffff';c.fill();
  }
  c.globalAlpha=1;
}
import {race} from './rennen.js';
import {bikeGhost} from './zweirad.js';
const duo=race({
  rule:'Die größere Strecke gewinnt. Jedes passierte Tor verlängert die eigene Zeit.',
  read:()=>[floor(d),d,x,lean,high,gates],show:v=>v[0]+' m · '+v[5]+' Tore',source:()=>bikeGhost(true),size:2.04,
  locate(o,[m,at,lane,roll,lift]){
    o.position.set(line(at)+lane,height(at)+.02,d-at);o.rotation.set(.125*lift,-Math.atan(slope(at)),roll*.36,'YXZ');return at-d;
  }
});
run({duo,id:'schlammspur',title:'Schlamm\nspur',over:'Enduro    /    Dauerregen',start:'Anlassen',
  text:'40 Sekunden auf dem Waldweg. Jedes Holztor bringt zehn dazu.',
  aside:'Alle 150 Meter kommt ein Tor. Auf der Geraden kannst du das Vorderrad hochziehen.',
  keys:'W   Gas    S   Bremse    A / D   Lehnen    ␣   Vorderrad',
  phone:'Links lenken, rechts Gas und Bremse. „Hoch“ auf Geraden.',
  actions:[['KeyJ','Gas','W'],['KeyK','Bremse','S'],['Space','Hoch','␣']],mouseAxis:true,
  motor:'sawtooth',hintDuration:3.61,victory:'Zeit abgelaufen',setup,reset,tick,draw,overlay});
