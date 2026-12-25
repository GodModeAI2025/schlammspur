import * as T from 'three';
import {PI,TAU,sin,cos,min,max,vec,camera,random,round,state,clamp} from './engine.js';
import {mesh,mat,group,box,rod,bake,unlit,loft,loftGeo,disc,torus,orb,paint,label,glow,tube} from './art.js';

export function mitt(parent,s=1,muddy=false){
  const wrist=group(parent);
  const glove=mat(muddy?0x553b2b:0x151b26,{roughness:.65}),panel=mat(muddy?0x392824:0x304356);
  const cuff=mat(muddy?0xdc4617:0xff9d43),thread=mat(0xe1e0cf);
  const outer=mat(muddy?0x373f3d:0x263346);
  const arm=loft(wrist,outer,[[-.09,.051,.041],[0,.055,.043],[.07,.064,.057],[.24,.076,.073],[.36,.091,.092]],13);
  arm.position.set(s*.034,-.042,.115);arm.rotation.set(1.95,0,-s*.55,'YXZ');
  const hand=loft(wrist,glove,[[-.054,.031,.011],[-.037,.048,.033],[0,.062,.047],[.062,.056,.046],[.097,.05,.04],[.139,.048,.035],[.15,.016,.018]],14);
  hand.rotation.x=1.88;hand.position.y=.008;
  const band=loft(wrist,cuff,[[.09,.053,.041],[.099,.054,.044],[.108,.052,.04]],13);band.rotation.x=1.88;band.position.y=.008;
  const pad=orb(wrist,panel,.051,.018,.067,0,.033,.039);pad.rotation.x=.33;
  for(let i=0;i<4;i++){
    const x=(i-1.42)*.0251*s;
    const finger=loft(wrist,glove,[[-.029,0],[-.022,.013,.014],[.017,.014,.025],[.037,.014,.019],[.043,.005,.006]],8,x,0,-.021+.002*i);
    finger.rotation.x=.23;
    orb(wrist,panel,.011,.01,.021,x,.035,-.005,8);
    rod(wrist,thread,vec(x-.006,.036,.01),vec(x+.005,.037,.01),.0014,5);
  }
  const thumb=orb(wrist,glove,.023,.023,.056,-s*.046,-.016,.031);thumb.rotation.y=.72*s;
  for(let i=0;i<3;i++)rod(wrist,cuff,vec(-s*.025,.064-i*.003,.019+i*.012),vec(s*.021,.064-i*.003,.028+i*.012),.002,6);
  if(muddy){
    const r=random(61+s);
    for(let i=0;i<29;i++)orb(wrist,panel,r(.001,.008),.001,r(.003,.012),r(-.047,.047),r(.034,.051),r(-.012,.077),5);
  }
  return wrist;
}
export function cockpit(motor=false){
  camera.near=.025;
  const rig=group(camera),fixed=group(rig),steel=mat(0x454954,{metalness:.69,roughness:.3}),dark=mat(0x11151c),silver=mat(0xa6a7a5,{roughness:.3,metalness:.44}),accent=mat(motor?0xff580d:0xe9a33b);
  tube(fixed,steel,[vec(-.43,0,.086),vec(-.269,0,.041),vec(-.14,-.035,0),vec(0,-.036,0),vec(.14,-.035,0),vec(.269,0,.041),vec(.43,0,.086)],.018,10,26);
  rod(fixed,dark,vec(0,-.034,.028),vec(0,-.095,.135),.038,10);
  rod(fixed,accent,vec(0,-.08,.121),vec(0,-.43,.178),.048,13);
  disc(fixed,silver,.033,.022,0,-.077,.127,12);
  for(const s of [-1,1]){
    rod(fixed,dark,vec(s*.248,0,.04),vec(s*.45,0,.09),.025,10);
    rod(fixed,accent,vec(s*.252,0,.041),vec(s*.268,0,.046),.027,10);
    rod(fixed,silver,vec(s*.26,.002,.033),vec(s*.27,-.015,-.029),.008,8);
    rod(fixed,silver,vec(s*.27,-.015,-.029),vec(s*.414,-.032,-.005),.007,8);
    const hand=mitt(fixed,s,motor);hand.position.set(s*.343,0,.063);hand.rotation.y=-s*.18;
    tube(fixed,dark,[vec(.26*s,0,.025),vec(.22*s,.039,-.085),vec(.104*s,.055,-.132),vec(-.068*s,-.053,-.119),vec(0,-.156,-.113)],.0046);
    box(fixed,steel,.025,.069,.059,s*.073,-.044,0);
    for(const z of [-1,1])disc(fixed,silver,.008,.01,s*.073,-.009,z*.017,7);
    if(motor){
      const cover=orb(fixed,accent,.138,.047,.093,.37*s,-.018,-.042,14);
      cover.rotation.y=-s*.45;
      rod(fixed,silver,vec(.21*s,-.055,0),vec(.18*s,-.29,-.16),.035);
    }
  }
  const monitor=group(fixed,0,.026,-.036);monitor.rotation.x=-.58;
  box(monitor,dark,.179,.121,.043);
  box(monitor,mat(0x41414b,{roughness:.88}),.177,.118,.008,0,0,.021);
  bake(fixed);
  const screen=paint(360,204,c=>{},false);
  const panel=label(rig,unlit(0xffffff,{map:screen,toneMapped:false,fog:false}),.157,.092,0,.042,-.011);
  panel.rotation.x=-.58;
  const c=screen.image.getContext('2d');let last='';
  rig.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
  return {rig,show(speed,gear=0){
    const value=String(round(speed*3.6)),now=value+'/'+gear;if(last===now)return;last=now;
    c.fillStyle='#061820';c.fillRect(0,0,360,204);c.textAlign='center';
    c.font='900 148px Helvetica, sans-serif';c.fillStyle=motor?'#ffd88d':'#cefff7';c.fillText(value,130,148);
    c.font='800 34px Helvetica, sans-serif';c.fillText('km/h',279,gear?70:123);
    if(gear){c.font='800 48px Helvetica, sans-serif';c.fillStyle='#ff752a';c.fillText('G'+gear,281,136)}
    for(let i=0;i<16;i++){
      c.fillStyle=i/16<speed/(motor?32:16)?'#feaa47':'#25434d';c.fillRect(22+i*20,169,16,11);
    }
    screen.needsUpdate=true;
  },move({turn=0,tilt=0,dy=0,t=0,vibe=0,z=0,fov=71}){
    const aspect=camera.aspect,zoom=clamp(aspect/1.18,.34,1);
    const k=Math.tan(fov*PI/360)/Math.tan(71*PI/360);
    rig.scale.setScalar(zoom*k);
    rig.position.set(.03*turn,(-.277+dy+sin(28*t)*vibe)*k,-.62+z);
    rig.rotation.set(tilt,-turn*.28,turn*.092+sin(42*t)*vibe);
  }};
}
