import * as T from 'three';
import {PI,TAU,sin,cos,min,max,abs,sqrt,floor,round,vec,scene,random,clamp,smooth,mix,wrap} from './engine.js';
import {noiseMap,grid,mesh,mat,group,bake,paint,instances,box,rod,disc,shade,sprite,unlit,label,orb,torus} from './art.js';

function noise(n){
  let x=Math.imul(n,0x6bbf448d)+2331;
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return ((x^(x>>>16))>>>0)/2147483648-1;
}
function hills(t,key){
  const n=floor(t);
  return mix(noise(n+key),noise(n+1+key),smooth(0,1,t-n));
}
export function line(d){
  return smooth(104,172,d)*(16*hills(d/71.67,171)+4.78*hills(d/39.61,21)+1.4*sin(d*.0373));
}
export function slope(d){return (line(d+.49)-line(d-.49))/.98}
export function height(d){return 1.21*sin(d*.0544)+1.72*hills(d/52.94,240)+.116*sin(.334*d)}
export function water(n){
  if(n===0)return {d:99,x:0};
  return {d:150*n+83+noise(72+n)*34,x:noise(124+n)*.94};
}
function firMap(){
  const r=random(23);
  return paint(256,768,(c,w,h)=>{
    c.fillStyle='#594336';c.fillRect(123,19,10,h);
    for(let i=0;i<38;i++){
      const v=i/38,u=17+v*544,wide=12+109*sqrt(v);
      for(const s of [-1,1]){
        const end=r(.44,1)*wide,k=r(9,53);
        c.strokeStyle=['#183226','#2e4b33','#466038','#132e23'][floor(r(0,4))];
        c.lineCap='round';
        for(let l=0;l<22;l++){
          const a=l/21,x=128+s*a*end,y=u+k*(1-(1-a)**2);
          c.lineWidth=r(1.7,5.4);c.beginPath();c.moveTo(x,y);
          c.lineTo(x+s*r(-3,13),y+r(.21,.76)*k*(1-a*.41));c.stroke();
          c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);
          c.lineTo(x+s*r(.5,11),y-r(1,11));c.stroke();
        }
      }
    }
  },false);
}
function fern(){
  const geo=grid(4,26,(u,v,i,j)=>{
    const x=(u-.5)*2,wide=(j%2?.138:.022)*(1-v*.724);
    const tint=new T.Color(i%2?0x7b9d44:0x456323).multiplyScalar(.69+.57*v);
    return [x*wide,.94*v-.76*v**2-.068*x*x,v*.613+abs(x)*wide*.83,tint];
  },false,true);
  return geo;
}
function mudMaps(){
  const r=random(1401);
  const road=paint(768,1536,(c,w,h)=>{
    c.fillStyle='#73482f';c.fillRect(0,0,w,h);
    for(let i=0;i<13200;i++){
      c.fillStyle=i%2?'#36231c4f':'#dfb68237';
      c.beginPath();c.ellipse(r(0,w),r(0,h),r(.6,9),r(1,7),r(-1,1),0,TAU);c.fill();
    }
    for(const k of [.241,.379,.618,.769]){
      for(let j=0;j<68;j++){
        const x=k*w+r(-39,39);
        c.lineWidth=r(.55,6);
        c.strokeStyle=r()<.82?'#27171121':'#f6dab221';
        c.beginPath();c.moveTo(x,-11);
        for(let y=0;y<=h+20;y+=8)c.lineTo(x+14*sin(y*TAU/h+k*4)+r(-1.6,1.6),y);
        c.stroke();
      }
      for(let i=0;i<104;i++){
        c.fillStyle='#1f171344';const x=k*w+14*sin(i*TAU/104+k*4);
        c.save();c.translate(x,i*h/104);c.rotate(i%2?.17:-.17);c.fillRect(-21,0,42,6);c.restore();
      }
    }
    const edge=c.createLinearGradient(0,0,w,0);
    for(const i of [0,.5,1])edge.addColorStop(i,i===.5?'#351f1610':'#28190855');
    c.fillStyle=edge;c.fillRect(0,0,w,h);
  });
  const forest=noiseMap(256,922);
  const ground=mat(0x897d4b,{map:forest,bumpMap:forest,bumpScale:.24,roughness:.74});
  return [mat(0xfae8c3,{map:road,bumpMap:road,bumpScale:.087,roughness:.357,metalness:.133}),ground];
}
function stackedWood(){
  const base=new T.Group(),bark=mat(0x513327),end=mat(0xd19a62),rings=mat(0x795335);
  for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
    const x=(j-(3-i)*.5)*.484,y=i*.41+.212,length=1.67+.12*sin(2*i+j);
    rod(base,bark,vec(x,y,-1.92),vec(x,y,length),.243,10);
    rod(base,end,vec(x,y,length),vec(x,y,length+.035),.199,10);
    torus(base,rings,.117,.012,x,y,length+.039,10);
    torus(base,rings,.057,.009,x,y,length+.039,10);
  }
  return bake(base);
}
function woodGate(){
  const gate=group(),post=mat(0x6f4a32),mark=mat(0xfc9423);
  for(const s of [-1,1]){
    rod(gate,post,vec(s*2.519,-.31,0),vec(s*2.519,4.27,0),.145,9);
    for(let i=0;i<5;i++)disc(gate,mark,.162,.237,2.519*s,.73+i*.414,0,10);
    rod(gate,post,vec(2.51*s,2.69,0),vec(1.34*s,3.98,0),.092);
  }
  box(gate,post,5.87,.326,.287,0,4.02,0);
  const map=paint(576,128,(c,w,h)=>{
    c.fillStyle='#fea637';c.fillRect(0,0,w,h);c.fillStyle='#242624';c.font='900 83px Helvetica, sans-serif';
    c.textAlign='center';c.fillText('+10 SEK',w*.5,96);c.lineWidth=6;c.strokeStyle='#282725';c.strokeRect(7,7,w-14,h-14);
  },false);
  box(gate,mat(0x623720),3.12,.728,.136,0,3.877,.187);
  label(gate,unlit(0xffffff,{map}),3,.659,0,3.886,.259);
  return bake(gate);
}
export function forest(){
  const bark=paint(160,512,c=>{
    const r=random(215);
    c.fillStyle='#775036';c.fillRect(0,0,160,512);
    for(let i=0;i<1300;i++){
      c.fillStyle=i%2?'#24171964':'#c6af8a34';
      c.fillRect(r(0,160),r(-62,512),r(.73,7),r(8,68));
    }
  });
  const pine=firMap(),barks=mat(0xb8a195,{map:bark,bumpMap:bark,bumpScale:.043}),needles=mat(0xffffff,{map:pine,side:T.DoubleSide,alphaTest:.49,bumpMap:null,roughness:.95});
  const firGeo=new T.PlaneGeometry(5.5,17.1);
  const fernGeo=fern(),leaf=mat(0xb6df9e,{vertexColors:true,side:T.DoubleSide,roughness:.33});
  const trunk=new T.CylinderGeometry(.062,.253,8.71,7),grit=new T.DodecahedronGeometry(1,0),rock=mat(0x726857,{roughness:.46,flatShading:true});
  const [trail,ground]=mudMaps(),logs=stackedWood(),gate=woodGate(),chunks=[];
  const surface=mat(0x999faa,{roughness:.087,metalness:.46});
  const pool=mesh(scene,grid(32,12,(u,v,i,j)=>{
    const theta=u*TAU,k=v*(.94+.08*cos(theta*5)+.043*sin(8*theta));
    return [cos(theta)*2.475*k,0,sin(theta)*3.56*k];
  }),surface,0,0,0,false);
  const poolPoints=pool.geometry.attributes.position.array.slice();
  const rings=Array.from({length:14},()=>torus(scene,unlit(0xc5d4ce,{transparent:true,opacity:.57}),.17,.003,0,0,0,15));
  const lichen=mat(0x556829);
  const blade=grid(2,7,(u,v)=>[(u-.5)*.381*(1-v),v,v*v*.472-.089*abs(u-.5)]);
  const grass=mat(0x6a8635,{side:T.DoubleSide,roughness:.49});
  function chunk(){
    const root=group(),N=84;
    function strip(lo,hi,n,m){
      const o=mesh(root,grid(n,50,()=>[0,0,0]),m,0,0,0,false);o.receiveShadow=true;
      const uv=o.geometry.attributes.uv;
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*(m===trail?1:4),uv.getY(j)*(m===trail?4:7));
      return {geo:o.geometry,lo,hi,n,m};
    }
    const ribbons=[strip(-40,-2.83,6,ground),strip(-2.83,2.83,18,trail),strip(2.83,40,6,ground)];
    const inst=(shape,m,count,cast=false)=>instances(root,shape,m,count,()=>{},cast);
    const trunks=inst(trunk,barks,N,true),trees=inst(firGeo,needles,N*2,true);
    const under=inst(blade,grass,220*7);
    const ferns=inst(fernGeo,leaf,23*8),stones=inst(grit,rock,146),moss=inst(grit,lichen,44);
    const pile=logs.clone();root.add(pile);
    const stamp=new T.Object3D();
    function place(obj,i,x,y,z,w,h,d,angle=0,rx=0){
      stamp.position.set(x,y,z);stamp.rotation.set(rx,angle,0,'YXZ');stamp.scale.set(w,h,d);
      stamp.updateMatrix();obj.setMatrixAt(i,stamp.matrix);
    }
    function rebuild(n){
      const from=n*50,r=random(n*738921+492);
      for(const {geo,lo,hi,m} of ribbons){
        const {position:p,uv}=geo.attributes;
        for(let j=0;j<p.count;j++){
          const k=uv.getY(j)/(m===trail?4:7),d=from+k*50,u=uv.getX(j)/(m===trail?1:4),x=mix(lo,hi,u);
          const bump=m===trail?(.034*sin(x*5+.31*sin(.91*d))+.03*sin(d*1.63+x))*sin(u*PI):
            (.138+.218*noise(49*round(d)+round(x*7))+.095*(abs(x)-2.83))*smooth(2.83,6,abs(x));
          p.setXYZ(j,line(d)+x,height(d)+bump,-k*50);
        }
        p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
      }
      for(let i=0;i<N;i++){
        const z=r(0,50),s=i%2?-1:1,side=(i<59?4.07+r()**1.55*16.36:19.1+r()*13.7);
        const x=line(from+z)+side*s,y=height(from+z),k=r(.78,1.53);
        place(trunks,i,x,y+3.68*k,-z,k,k,k);
        for(let l=0;l<2;l++)place(trees,2*i+l,x,y+8.54*k,-z,k,k,k,l*PI/2+r(-.36,.36));
      }
      for(let i=0;i<23;i++){
        const s=i%2?1:-1,z=r(0,50),x=line(from+z)+s*r(2.85,4.28),y=height(from+z)+.024;
        for(let j=0;j<8;j++){
          const k=r(.63,1.93);
          place(ferns,8*i+j,x,y,-z,k,k,k,j*2.4,r(-.539,.21));
        }
      }
      for(let i=0;i<146;i++){
        const z=r(0,50),side=r(1.77,3.14)*(i%2?1:-1),x=line(from+z)+side,y=height(from+z),k=r(.036,.16);
        place(stones,i,x,y,-z,k,k*.66,k*.863,r(0,TAU));
        if(i<44)place(moss,i,line(from+z)+side*1.49,y-.157,-z,r(.31,1.84),r(.133,.53),r(.223,1.377));
      }
      for(let i=0;i<220;i++){
        const side=i%2?1:-1,z=r(0,50),x=line(from+z)+side*(2.66+3.45*r()**2),y=height(from+z)-.069;
        for(let l=0;l<7;l++){
          const k=r(.146,.517);place(under,i*7+l,x,y,-z,k,k,k,l*2.7,r(-.23,.84));
        }
      }
      for(const f of [trees,trunks,ferns,stones,moss,under]){f.instanceMatrix.needsUpdate=true;f.computeBoundingSphere()}
      pile.visible=r()<.82;const side=n%2?1:-1,offset=r(6,43);
      pile.position.set(line(from+offset)+side*4.29,height(from+offset),-offset);pile.rotation.y=-.31*side;
    }
    return {root,n:NaN,rebuild,under,ferns,trees,trunks,stones};
  }
  for(let i=0;i<5;i++)chunks.push(chunk());
  let last=-1;
  return function move(distance,t){
    const first=floor(distance/50)-1;
    for(let i=first;i<first+chunks.length;i++){
      const c=chunks[wrap(i,5)];
      if(c.n!==i){c.n=i;c.rebuild(i)}
      c.root.position.z=distance-i*50;
      c.under.visible=c.ferns.visible=c.stones.visible=c.root.position.z>-61;
      c.trees.castShadow=c.trunks.castShadow=c.root.position.z>-52;
    }
    const after=150*(floor((distance-5)/150)+1);
    gate.visible=after>0;gate.position.set(line(after),height(after),distance-after);gate.rotation.y=-Math.atan(slope(after));
    const n=max(0,floor((distance-7)/150)),poolAt=water(distance>water(n).d+7?n+1:n);
    const {d,x}=poolAt;
    pool.visible=abs(distance-d)<137;pool.position.z=distance-d;
    if(last!==d){
      last=d;
      const p=pool.geometry.attributes.position;
      for(let i=0;i<p.count;i++){
        const shift=poolPoints[i*3+2],z=d-shift;
        p.setXYZ(i,line(z)+x+poolPoints[i*3],height(z)+.055,shift);
      }
      p.needsUpdate=true;pool.geometry.computeVertexNormals();pool.geometry.computeBoundingSphere();
    }
    for(let i=0;i<rings.length;i++){
      const o=rings[i],k=wrap(t*2.66+i*.73,1),off=sin(i*4.5)*2.2;
      o.position.set(line(d+off)+x+cos(i*13.4)*1.44,height(d+off)+.076,distance-d-off);
      o.rotation.x=-PI/2;o.scale.setScalar(k);o.visible=pool.visible;
    }
  };
}
