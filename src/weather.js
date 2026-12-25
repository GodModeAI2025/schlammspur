import * as T from 'three';
import {PI,TAU,sin,cos,min,max,sqrt,pow,abs,floor,vec,scene,camera,random,clamp,wrap,state} from './engine.js';
import {paint,grid,mesh,mat,group,instances,noiseMap} from './art.js';

export function rain(count=1150,{color=0xc4d8ff,extent=30,wind=14,fall=27,opacity=.39,length=.94}={}){
  const r=random(71),a=Float32Array.from({length:count*4},()=>r());
  const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(count*6),3);
  g.setAttribute('position',p.setUsage(T.DynamicDrawUsage));
  const m=new T.LineBasicMaterial({transparent:true,opacity,color,depthWrite:false,toneMapped:false});
  const obj=new T.LineSegments(g,m);scene.add(obj);obj.frustumCulled=false;
  return function shower(t){
    const c=camera.position;
    for(let i=0;i<count;i++){
      const n=i*4,k=.85+a[n+3]*.28;
      const x=wrap(a[n]*2*extent+t*wind*k-c.x,extent*2)-extent+c.x;
      const y=wrap(a[n+1]*extent-t*fall*k-c.y,extent)-extent*.5+c.y;
      const z=wrap(a[n+2]*extent*2+t*wind*.13-c.z,extent*2)-extent+c.z;
      const size=length*(.6+a[n+3]);
      if(x-c.x<.9&&x-c.x>-.9&&z-c.z<.91&&z-c.z>-.92){
        p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x,y,z);continue;
      }
      p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x+wind/fall*size,y-size,z+size*.088);
    }
    p.needsUpdate=true;
  };
}

export function stormSky(c,w,h){
  const r=random(218);
  const g=c.createLinearGradient(0,0,w,0);
  g.addColorStop(0,'#1c1c2a');g.addColorStop(.075,'#342b4c');g.addColorStop(.21,'#936591');
  g.addColorStop(.27,'#392c4e');g.addColorStop(.38,'#100e1a');g.addColorStop(.74,'#24202e');g.addColorStop(1,'#1c1c2a');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  const cloud=noiseMap(256,714);
  c.save();
  c.globalAlpha=.77;c.globalCompositeOperation='multiply';
  for(let i=0;i<5;i++)c.drawImage(cloud.image,i*w*.2,0,w*.2,h*.67);
  c.restore();cloud.dispose();
  for(let j=0;j<390;j++){
    const x=r(-52,w+52),y=r(h*.045,h*.43);
    c.fillStyle='rgba(6,5,16,'+r(.035,.18)+')';c.beginPath();c.ellipse(x,y,r(6,96),r(2,26),0,0,TAU);c.fill();
  }
  const fade=c.createLinearGradient(0,h*.27,0,h*.56);
  fade.addColorStop(0,'#0e071800');fade.addColorStop(.64,'#735e882e');fade.addColorStop(.79,'#82649399');fade.addColorStop(.9,'#514560f8');fade.addColorStop(1,'#4c405b');
  c.fillStyle=fade;c.fillRect(0,0,w,h);
}
