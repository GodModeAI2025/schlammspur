import * as T from 'three';
import {PI,TAU,sin,cos,min,max,vec} from './engine.js';
import {group,mesh,mat,orb,disc,loft,loftGeo,span} from './art.js';

const limbGeo=loftGeo([[-.62,0],[-.54,.78],[-.36,1],[-.09,.94],[.32,.81],[.54,.69],[.63,0]],9);
// Der Blick geht zunächst entlang +Z. Gelenkpunkte bleiben unabhängig von der Orientierung der Gliedmaßen.
export function person(parent,{shirt=0xdd3c29,pants=0x172535,skin=0xb36a44,hair=0x25191b,shoes=0x171f2b,gloves,helmet,sleeve=false,shorts=false}={}){
  const root=group(parent),torso=group(root);
  const cloth=mat(shirt),trousers=mat(pants),body=mat(skin),boot=mat(shoes),glove=gloves?mat(gloves):body;
  loft(torso,cloth,[[-.05,.05,.058],[.02,.155,.13],[.16,.145,.116],[.34,.189,.14],[.46,.21,.115],[.51,.123,.093],[.535,.058,.06]],12);
  loft(torso,trousers,[[-.12,.06,.062],[-.068,.17,.12],[.055,.16,.122],[.083,.13,.115]],12);
  const head=group(torso,0,.57,0);
  disc(head,body,.072,.15,0,-.045,0);
  loft(head,body,[[-.029,0,0,0,.055],[0,.068,.084,0,.031],[.064,.105,.106,0,.011],[.16,.108,.122],[.218,.08,.096],[.235,0]],12);
  const hairMat=mat(helmet||hair);
  loft(head,hairMat,[[.076,.105,.113,0,-.022],[.13,.124,.144,0,-.008],[.2,.121,.136],[.255,.072,.098],[.27,0]],12);
  if(helmet)orb(head,mat(0x1d2634),.117,.056,.073,0,.126,.075);
  const legMat=shorts?body:trousers;
  const limb=m=>mesh(root,limbGeo,m);
  const pairs=[-1,1].map(s=>({
    s,thigh:limb(trousers),shin:limb(legMat),arm:limb(cloth),forearm:limb(sleeve?cloth:body),
    hand:orb(root,glove,.052,.086,.055),foot:orb(root,boot,.07,.057,.137)
  }));
  function pose(pelvis,lean,tilt,yaw,limbs,look=0){
    torso.position.copy(pelvis);torso.rotation.set(lean,yaw,tilt,'YXZ');
    head.rotation.set(-lean*.62,look,-tilt*.53);
    torso.updateMatrix();
    for(const parts of pairs){
      const {s,thigh,shin,foot,arm,forearm,hand}=parts;
      const [knee,ankle,elbow,wrist,angle=0]=limbs(s);
      const hip=vec(s*.098,-.018,0).applyMatrix4(torso.matrix);
      const shoulder=vec(s*.19,.447,0).applyMatrix4(torso.matrix);
      span(thigh,hip,knee,.104);span(shin,knee,ankle,.078);
      span(arm,shoulder,elbow,.07);span(forearm,elbow,wrist,.054);
      hand.position.copy(wrist);hand.quaternion.copy(forearm.quaternion);
      foot.position.copy(ankle);foot.rotation.y=angle;
    }
  }
  pose(vec(0,.92,0),0,0,0,s=>[vec(.11*s,.5,.04),vec(s*.13,.065,0),vec(s*.25,1.08,-.01),vec(s*.256,.79,.052)]);
  return {root,pose,torso,head,pairs};
}
