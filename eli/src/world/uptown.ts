import {markings} from './city'
import {shape} from './models'

type Paint=ReturnType<typeof shape>
const gold='#efb52e',white='#fdfdff',stone='#e3e6f0',slate='#4d5a78',glass='#7d9cc4'
function house({add:b,tube}:Paint,s:number,z:number,k:number){
  const h=9.6+k%3*1.6,x=s*18,face=s*11.5,front=[white,'#f3f0ea','#eef2fb'][k%3]
  b(x,h/2,z,13,h,14.6,front);b(face,h,z,.9,.55,15,stone);b(face,3.75,z,.5,.3,14.8,stone)
  // A slate roof with little windows and tall chimneys.
  b(x,h+1.3,z,12,2.2,13.8,slate);b(x,h+2.5,z,11,.25,12.8,gold)
  for(const j of [-4,0,4]){b(face+s*.4,h+1.35,z+j,.8,1.7,1.5,white);b(face-s*.02,h+1.35,z+j,.1,1.2,.95,glass)}
  for(const j of [-6,6]){b(x,h+3.2,z+j,1.6,2.6,1,stone);for(const d of [-.4,.4])b(x+d,h+4.8,z+j,.4,.7,.4,'#c98f6a')}
  for(let y=5.4;y<h-1;y+=3)for(const j of [-5.4,-2.7,0,2.7,5.4]){
    b(face-s*.02,y,z+j,.14,2.1,1.5,stone);b(face-s*.08,y,z+j,.12,1.8,1.15,glass);b(face-s*.13,y,z+j,.08,.08,1.15,white);b(face-s*.13,y,z+j,.08,1.8,.08,white)
  }
  for(const j of [-5.4,5.4]){b(face-s*.02,1.95,z+j,.14,2.3,2,stone);b(face-s*.08,1.95,z+j,.12,2,1.6,glass);b(face-s*.13,1.95,z+j,.08,2,.09,white)}
  // A porch on round columns, with steps up to a bright door.
  for(const j of [-1.7,1.7])tube([[.2,.36,.36,white,s*9.9,z+j],[3.3,.28,.28,undefined,s*9.9,z+j],[3.5,.42,.42,undefined,s*9.9,z+j]],{sides:14,steps:1})
  b(s*10.5,3.75,z,2.2,.5,4.6,white);b(s*10.5,4.08,z,2.4,.14,4.8,gold)
  for(let j=0;j<3;j++)b(s*(10.9-j*.5),.55-j*.17,z,1.4,.18,3.4,stone)
  b(face-s*.05,2,z,.2,2.9,1.6,['#1f3f8f','#a3213f','#1f6b57','#3a3a46'][k%4]);b(face-s*.2,1.95,z-.5,.16,.16,.16,gold,true);b(face-s*.05,3.45,z,.16,.7,1.9,gold,true)
  // Round bushes in pots.
  for(const j of [-2.6,2.6]){b(s*9.6,.5,z+j,.7,.65,.7,white);b(s*9.6,1.3,z+j,1.15,1.15,1.15,'#3f8f58',true);b(s*9.6,2.15,z+j,.75,.75,.75,'#4da569',true)}
}
export function uptown(index:number){
  const paint=shape(),{add:b,arch,mesh}=paint
  markings(b,white,gold)
  for(const s of [-1,1]){
    b(s*8.6,.07,0,5.8,.22,32,'#dfe3ec');b(s*5.86,.18,0,.22,.05,32,white)
    for(const z of [-8,8]){
      const k=index*4+(s+1)+(z>0?1:0)
      house(paint,s,z,k)
      // Golden railings, open in front of each door.
      for(const e of [-1,1]){
        for(let j=1.9;j<=7.9;j+=.5){b(s*8.3,.95,z+e*j,.07,1.5,.07,gold);b(s*8.3,1.78,z+e*j,.15,.24,.15,gold,true)}
        for(const y of [.4,1.5])b(s*8.3,y,z+e*4.9,.09,.09,6,gold)
        b(s*8.3,1.1,z+e*1.7,.5,2,.5,white);b(s*8.3,2.35,z+e*1.7,.55,.55,.55,gold,true)
      }
      b(s*9.1,.6,z+7.9,1,.95,1.6,'#46975f')
    }
    b(s*6.4,2.3,0,.16,4.6,.16,slate);b(s*6.4,4.9,0,.6,.8,.6,'#fff2c4');b(s*6.4,5.4,0,.8,.16,.8,gold);b(s*6.4,5.62,0,.26,.34,.26,gold,true)
  }
  if(index%3===1){
    // Tall golden gates stand open across the road.
    for(const s of [-1,1]){
      b(s*7,3.6,0,1.3,7.2,1.3,white);b(s*7,7.35,0,1.7,.35,1.7,gold);b(s*7,8,0,1,1,1,gold,true)
      for(let j=0;j<5;j++)b(s*6.35,2.1+j*.12,-.8-j*.55,.08,3.9+j*.24,.08,gold)
      for(const y of [.6,3.7])b(s*6.35,y,-1.9,.1,.1,2.7,gold)
    }
    arch(0,7,0,6,.24,.24,gold,36);arch(0,7,0,5.1,.16,.2,gold,36)
    for(let j=1;j<12;j++){const a=j/12*Math.PI;b(Math.cos(a)*5.65,7+Math.sin(a)*5.65,0,.42,.42,.16,gold,true)}
    b(0,13.6,0,1.1,1.1,.4,gold,true)
  }
  return mesh()
}
