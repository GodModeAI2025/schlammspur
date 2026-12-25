import * as T from 'three';
import {PI,TAU,sin,cos,abs,min,max,sqrt,pow,floor,round,exp,atan2,hypot,clamp,mix,smooth,vec,scene,camera,renderer,state,random} from './engine.js';

export function group(parent=scene,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function paint(w,h,draw,wrap=true){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  const c=a.getContext('2d');draw(c,w,h);
  const texture=new T.CanvasTexture(a);
  texture.colorSpace=T.SRGBColorSpace;
  if(wrap)texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;return texture;
}
export function noiseMap(size=256,seed=8){
  const r=random(seed);
  return paint(size,size,(c,w,h)=>{
    const im=c.createImageData(w,h),a=im.data;
    const bands=Array.from({length:7},(_,i)=>Float32Array.from({length:4**(i+2)},()=>r(-1,1)));
    for(let i=0;i<w*h;i++){
      const x=i%w,y=floor(i/w);let v=0;
      for(let j=0;j<7;j++){
        const f=4<<j,X=x*f/w,Y=y*f/h,s=floor(X),t=floor(Y),u=smooth(0,1,X-s),b=smooth(0,1,Y-t);
        const row=n=>mix(bands[j][n*f+s],bands[j][n*f+(s+1)%f],u);
        v+=mix(row(t),row((t+1)%f),b)*(.35-.04*j);
      }
      a[i*4]=a[i*4+1]=a[i*4+2]=clamp(128+v*108+r(-10,10),0,255);a[i*4+3]=255;
    }
    c.putImageData(im,0,0);
  });
}
let plaster;
export function mat(color,opts={}){
  if(!plaster){
    const raw=noiseMap(128);
    plaster=paint(128,128,c=>{
      c.fillStyle='#fff';c.fillRect(0,0,128,128);c.globalAlpha=.16;c.drawImage(raw.image,0,0);
    });
  }
  return new T.MeshStandardMaterial({color,map:plaster,bumpMap:plaster,bumpScale:.041,roughness:.78,...opts});
}
export function unlit(color,opts={}){return new T.MeshBasicMaterial({color,...opts})}
export function mesh(parent,geo,material,x=0,y=0,z=0,shadow=true){
  const o=new T.Mesh(geo,material);o.position.set(x,y,z);
  o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;
}
const shapes=new Map();
function saved(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
export function box(parent,m,w,h,d,x=0,y=0,z=0,shadow=true){
  const o=mesh(parent,saved('b',()=>new T.BoxGeometry()),m,x,y,z,shadow);
  o.scale.set(w,h,d);return o;
}
export function disc(parent,m,r,h,x=0,y=0,z=0,segments=16,rt=r){
  const o=mesh(parent,saved('c'+segments+'/'+rt/r,()=>new T.CylinderGeometry(rt/r,1,1,segments)),m,x,y,z);
  o.scale.set(r,h,r);return o;
}
export function orb(parent,m,w,h,d,x=0,y=0,z=0,n=12){
  const o=mesh(parent,saved('o'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.7))),m,x,y,z);
  o.scale.set(w,h,d);return o;
}
export function torus(parent,m,r,t,x=0,y=0,z=0,n=22){
  return mesh(parent,saved('t'+[r,t,n],()=>new T.TorusGeometry(r,t,7,n)),m,x,y,z);
}
export function grid(nx,ny,position,flip=false,colors=false){
  const g=new T.BufferGeometry(),v=[],uv=[],indices=[],rgb=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,w=j/ny;
    const p=position(u,w,i,j);
    v.push(p[0],p[1],p[2]);uv.push(u,w);
    if(colors)rgb.push(p[3].r,p[3].g,p[3].b);
    if(i===nx||j===ny)continue;
    const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;
    if(flip)indices.push(a,c,b,b,c,d);else indices.push(a,b,c,b,d,c);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
// Geschlossene Form aus elliptischen Querschnitten [Höhe, Breite, Tiefe, Versatz X, Versatz Z].
export function loftGeo(rings,n=14){
  const g=grid(n,rings.length-1,(u,v,i,j)=>{
    const [y,a,b=a,x=0,z=0]=rings[j];
    return [x+a*sin(u*TAU),y,z+b*cos(u*TAU)];
  });
  const norms=g.attributes.normal,p=vec(),q=vec();
  for(let i=0;i<rings.length;i++){
    const start=i*(n+1),end=start+n;
    p.fromBufferAttribute(norms,start).add(q.fromBufferAttribute(norms,end)).normalize();
    norms.setXYZ(start,p.x,p.y,p.z);norms.setXYZ(end,p.x,p.y,p.z);
  }
  return g;
}
export function loft(parent,m,rings,n=14,x=0,y=0,z=0){
  return mesh(parent,loftGeo(rings,n),m,x,y,z);
}
const up=vec(0,1,0),diff=vec();
export function span(o,a,b,r1=1,r2=r1){
  diff.subVectors(b,a);
  o.position.lerpVectors(a,b,.5);o.scale.set(r1,diff.length(),r2);
  o.quaternion.setFromUnitVectors(up,diff.normalize());return o;
}
export function rod(parent,m,a,b,r=.04,n=9,rEnd=r){
  return span(disc(parent,m,r,1,0,0,0,n,rEnd),a,b,r);
}
export function tube(parent,m,pts,r=.05,n=6,s=pts.length*3){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),s,r,n),m);
}
export function instances(parent,geometry,material,count,place,cast=true){
  const o=new T.InstancedMesh(geometry,material,count);parent.add(o);
  o.castShadow=cast;o.receiveShadow=true;
  const dummy=new T.Object3D();
  for(let i=0;i<count;i++){
    dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
    const color=place(dummy,i);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);
    if(color?.isColor)o.setColorAt(i,color);
  }
  return o;
}

export function world({top='#2366b1',horizon='#c8eeff',ground='#61636a',light='#fff0cd',ambient=horizon,hemi=1.55,
  sun=[-40,60,-45],power=3.1,fog=horizon,density=.006,exposure=1,shadow=42,map=1024,glow=1,reflect=.38,skyPaint,far=800}={}){
  camera.far=far;camera.updateProjectionMatrix();renderer.toneMappingExposure=exposure;
  const sunVector=vec(...sun),dir=sunVector.clone().normalize();
  const sky=paint(1024,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,top);g.addColorStop(.24,top);g.addColorStop(.5,horizon);
    g.addColorStop(.525,horizon);g.addColorStop(.73,ground);g.addColorStop(1,ground);
    c.fillStyle=g;c.fillRect(0,0,w,h);
    skyPaint?.(c,w,h);
    if(glow>0){
      const x=w*(.5+atan2(dir.z,dir.x)/TAU),y=h*(.5-Math.asin(dir.y)/PI);
      for(const px of [x,x-w,x+w]){
        const halo=c.createRadialGradient(px,y,1,px,y,130*glow);
        halo.addColorStop(0,'#ffffff');halo.addColorStop(.037,light);
        halo.addColorStop(.048,light+'bb');halo.addColorStop(.28,light+'57');halo.addColorStop(1,light+'00');
        c.fillStyle=halo;c.fillRect(px-180*glow,y-180*glow,360*glow,360*glow);
      }
    }
  },false);
  sky.mapping=T.EquirectangularReflectionMapping;
  scene.background=sky;
  if(reflect>0){scene.environment=sky;scene.environmentIntensity=reflect}
  scene.fog=new T.FogExp2(fog,density);
  const sunlight=new T.DirectionalLight(light,power);
  const air=new T.HemisphereLight(ambient,ground,hemi);
  scene.add(sunlight,sunlight.target,air);
  if(shadow>0){
    renderer.shadowMap.enabled=true;sunlight.castShadow=true;
    const cam=sunlight.shadow.camera;
    Object.assign(cam,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:.2,far:sunVector.length()+shadow*2.7});
    cam.updateProjectionMatrix();
    sunlight.shadow.mapSize.set(map,map);sunlight.shadow.bias=-.0002;sunlight.shadow.normalBias=.021;
  }
  function follow(x=0,y=0,z=0){
    sunlight.target.position.set(x,y,z);
    sunlight.position.copy(sunlight.target.position).add(sunVector);
  }
  follow();
  return {sunlight,air,follow,sky};
}
let puff;
export function spotMap(){
  return puff??=paint(96,96,c=>{
    const f=c.createRadialGradient(48,48,0,48,48,48);
    for(const [k,col] of [[0,'#fff'],[.18,'#ffffffcc'],[.46,'#ffffff45'],[1,'#ffffff00']])f.addColorStop(k,col);
    c.fillStyle=f;c.fillRect(0,0,96,96);
  },false);
}
export function sprite(parent,map,color,w,h,x=0,y=0,z=0,opacity=1,add=false){
  const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity,depthWrite:false,
    blending:add?T.AdditiveBlending:T.NormalBlending}));
  s.position.set(x,y,z);s.scale.set(w,h,1);parent.add(s);return s;
}
export function glow(parent,color,w,h,x=0,y=0,z=0,opacity=.65){
  return sprite(parent,spotMap(),color,w,h,x,y,z,opacity,true);
}
export function shade(parent,w,d,x=0,y=.02,z=0,opacity=.58){
  const o=mesh(parent,saved('p',()=>new T.PlaneGeometry(1,1)),unlit(0x050516,{map:spotMap(),depthWrite:false,transparent:true,opacity}),x,y,z,false);
  o.scale.set(w,d,1);o.rotation.x=-PI/2;return o;
}
export function clouds(parent,x,y,z,w,h,seed=32,base='#94b6d4',highlight='#fffdf2'){
  const r=random(seed);
  const tex=paint(768,384,(c,b,a)=>{
    const puffs=[];
    for(let i=0;i<38;i++){
      const px=r(95,b-95),mid=1-abs(px/b-.5)*2;
      const py=291-r(0,125)*mid,radius=r(28,66)*(1+mid*.48);
      puffs.push([px,py,radius]);
      for(let j=0;j<18;j++){
        const a=r(0,TAU);
        puffs.push([px+cos(a)*radius*.85,py+sin(a)*radius*.7,radius*r(.14,.41)]);
      }
    }
    puffs.sort((a,b)=>a[1]-b[1]);
    for(const [px,py,k] of puffs){
      const grad=c.createLinearGradient(px,py-k,px,py+k);
      grad.addColorStop(0,highlight+'d9');grad.addColorStop(.42,highlight+'ce');grad.addColorStop(1,base+'d5');
      c.fillStyle=grad;c.beginPath();c.ellipse(px,py,k,k*.73,0,0,TAU);c.fill();
    }
    c.globalCompositeOperation='source-atop';
    const veil=c.createLinearGradient(0,0,0,a);
    veil.addColorStop(0,highlight+'bc');veil.addColorStop(.38,highlight+'45');veil.addColorStop(.79,base+'c3');veil.addColorStop(1,base);
    c.fillStyle=veil;c.fillRect(0,0,b,a);
  },false);
  const s=sprite(parent,tex,0xffffff,w,h,x,y,z,.97);
  s.material.fog=false;s.renderOrder=-5;return s;
}

export function motes(parent,n,color,size,{map=spotMap(),opacity=.85,add=false,depthWrite=false}={}){
  const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(3*n),3);
  g.setAttribute('position',p.setUsage(T.DynamicDrawUsage));
  const m=new T.PointsMaterial({color,map,size,transparent:true,opacity,depthWrite,blending:add?T.AdditiveBlending:T.NormalBlending});
  const obj=new T.Points(g,m);parent.add(obj);obj.frustumCulled=false;
  return {obj,p,update(fn){
    for(let i=0;i<n;i++)fn(p,i);p.needsUpdate=true;
  }};
}

// Starr verbundene Teile in lokalen Koordinaten zusammenfassen. Bewegliche Teile bleiben in eigenen Gruppen.
export function bake(root){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),sets=new Map(),tmp=vec(),color=new T.Color();
  root.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;
    const m=o.material;
    if(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial)return;
    const key=[m.type,m.map?.uuid,m.bumpMap?.uuid,m.bumpScale,m.roughness,m.metalness,m.transparent,m.opacity,m.emissive?.getHex(),m.emissiveIntensity,m.side,m.depthWrite,m.alphaTest,m.fog,m.toneMapped,o.castShadow].join('/');
    if(!sets.has(key)){
      const flat=m.clone();flat.color.set(0xffffff);flat.vertexColors=true;
      sets.set(key,{flat,cast:o.castShadow,list:[],vertices:0,count:0});
    }
    const s=sets.get(key),g=o.geometry;
    s.vertices+=g.attributes.position.count;
    s.count+=g.index?.count||g.attributes.position.count;
    s.list.push(o);
  });
  for(const s of sets.values()){
    const n=s.vertices,pos=new Float32Array(3*n),norm=new Float32Array(3*n),uv=new Float32Array(2*n),tint=new Float32Array(3*n);
    const indices=new (n>65534?Uint32Array:Uint16Array)(s.count);
    let at=0,k=0;
    for(const o of s.list){
      const world=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);
      const normal=new T.Matrix3().getNormalMatrix(world);
      const g=o.geometry,v=g.attributes;
      for(let j=0;j<v.position.count;j++){
        const i=j+at;
        tmp.fromBufferAttribute(v.position,j).applyMatrix4(world).toArray(pos,3*i);
        if(v.normal)tmp.fromBufferAttribute(v.normal,j).applyNormalMatrix(normal).toArray(norm,3*i);
        if(v.uv){uv[2*i]=v.uv.getX(j);uv[2*i+1]=v.uv.getY(j)}
        color.copy(o.material.color);
        if(v.color&&o.material.vertexColors){
          color.r*=v.color.getX(j);color.g*=v.color.getY(j);color.b*=v.color.getZ(j);
        }
        color.toArray(tint,i*3);
      }
      if(g.index)for(const j of g.index.array)indices[k++]=j+at;
      else for(let j=0;j<v.position.count;j++)indices[k++]=j+at;
      at+=v.position.count;o.removeFromParent();
    }
    const g=new T.BufferGeometry();
    for(const [key,data,stride] of [['position',pos,3],['normal',norm,3],['color',tint,3],['uv',uv,2]])g.setAttribute(key,new T.BufferAttribute(data,stride));
    g.setIndex(new T.BufferAttribute(indices,1));mesh(root,g,s.flat,0,0,0,s.cast);
  }
  return root;
}
export function label(parent,m,w,h,x=0,y=0,z=0){
  const o=mesh(parent,saved('p',()=>new T.PlaneGeometry(1,1)),m,x,y,z,false);
  o.scale.set(w,h,1);return o;
}
