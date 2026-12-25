import * as T from 'three';
import {PI,vec} from './engine.js';
import {mat,torus,tube,loft,bake} from './art.js';
import {person} from './people.js';

// Außenansicht der Gegenstelle für die beiden Lenkerperspektiven.
export function bikeGhost(motor=false){
  const root=new T.Group(),m=mat(0x71e9e9);
  const rider=person(root,{helmet:0x81d8d8});
  const reach=motor?.72:.55;
  for(const s of [-1,1]){
    torus(root,m,.318,motor?.073:.032,0,.37,reach*s,22).rotation.y=PI/2;
    tube(root,m,[vec(s*.15,1.05,.51),vec(s*.07,.81,.41),vec(s*.06,.37,reach)],.035);
  }
  tube(root,m,[vec(0,.37,-reach),vec(0,.87,-.25),vec(0,.42,-.07),vec(0,.88,.414),vec(0,.37,reach)],.048);
  tube(root,m,[vec(0,.37,-reach),vec(0,.42,-.07)],.034);
  tube(root,m,[vec(-.29,1.04,.52),vec(0,1.02,.47),vec(.29,1.04,.52)],.028);
  if(motor)loft(root,m,[[.34,.1,.15],[.66,.25,.5],[.86,.24,.68],[.97,.11,.41]],9);
  rider.pose(vec(0,1.02,-.24),.61,0,0,s=>[vec(s*.16,.71,.285),vec(s*.168,.41+.113*s,-.073),vec(s*.28,1.19,.25),vec(s*.25,1.05,.52)]);
  root.rotation.y=PI;
  const outer=new T.Group();outer.add(root);bake(outer);
  return outer;
}
