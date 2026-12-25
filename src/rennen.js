import * as T from 'three';
import {scene,net,vec,clamp,state,project,exp,min,max,abs} from './engine.js';

// Zeitgleicher Wettkampf ohne Kollision der beiden Spuren. Ein Schatten zeigt den empfangenen Standort.
export function race({source,locate,read,show,rule,rank,size=1.79,range=90}){
  let marker,local,ready=false,focus=vec(),latest=[],last=null;
  const target=new T.Object3D();
  let maxData;
  function clear(){if(marker)marker.visible=false;ready=false;last=null}
  function draw(data,dt){
    if(!data){clear();return}
    if(!marker){
      const o=source();marker=o.clone(true);
      const material=new T.MeshBasicMaterial({color:0x5de9ed,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide});
      marker.traverse(m=>{
        if(m.isMesh){m.material=material;m.castShadow=false;m.receiveShadow=false}
        if(m.isSprite||m.isLight||m.isPoints||m.isLine)m.visible=false;
      });
      scene.add(marker);local=material;
    }
    const a=ready?1-exp(-21*dt):1;
    if(last!==data){last=data;if(!ready)latest=data.slice()}
    for(let i=0;i<latest.length;i++)latest[i]+=(data[i]-latest[i])*a;
    target.rotation.set(0,0,0);target.scale.setScalar(1);
    const gap=locate(target,latest,state.time);
    ready=true;marker.visible=Number.isFinite(gap)&&abs(gap)<range;
    if(!marker.visible)return;
    marker.position.copy(target.position);marker.quaternion.copy(target.quaternion);marker.scale.copy(target.scale);
    focus.copy(target.position);focus.y+=size;
    local.opacity=.182+.49*clamp(abs(gap)*.57);
  }
  function overlay(c,w,h,data){
    if(!marker?.visible||!data)return;
    const a=project(focus);
    if(!a.visible||a.x<0||a.x>w||a.y<0||a.y>h)return;
    c.save();c.translate(a.x,a.y-7);
    c.lineWidth=2;c.strokeStyle='#041623';c.fillStyle='#82fff7';
    c.beginPath();c.moveTo(-6,-4);c.lineTo(0,4);c.lineTo(6,-4);c.closePath();c.stroke();c.fill();
    c.restore();
  }
  const sample=()=>read().map(v=>Math.round(v*1000)/1000);
  return {rule,about:rule+' Ihr startet gleichzeitig. Türkis zeigt die andere Person in der Nähe. Ihr könnt euch frei überholen.',
    read:sample,accept:v=>v.length===(maxData??=read().length)&&v.every(n=>abs(n)<1e8),rank,show,
    badge:(v,d)=>v?(d?'Fertig':'Rivale')+' · '+show(v):'Start zu zweit',draw,overlay,clear};
}
