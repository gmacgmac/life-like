import {markings} from './city'
import {letters,shape} from './models'

type Paint=ReturnType<typeof shape>
const brick='#b4624a',stone='#eadcc4',iron='#2f5d62',cream='#fbeecb',dark='#2b2430'
export const trackX=-10
// A railway on tall brick arches, with a little shop under each one.
function viaduct({add:b,tube}:Paint,index:number){
  b(18,5.2,0,12,10.4,32,brick);b(11.9,10.2,0,.7,.5,32,stone);b(11.9,11.2,0,.4,1.6,32,brick);b(11.9,12.05,0,.6,.25,32,stone)
  for(const z of [-16,-8,0,8])b(11.7,4.9,z,.9,9.8,1.3,'#9c503c')
  for(const [j,z] of [-12,-4,4,12].entries()){
    const open=(index+j)%3===0,color=['#2f7f86','#c2403a','#e0a02c','#4d6fb0'][(index*2+j)%4]
    // The round top is a flattened ball behind the straight sides.
    b(11.95,5.6,z,.16,6.2,6.2,stone,true);b(11.95,2.8,z,.14,5.6,6.2,stone)
    b(11.88,5.6,z,.2,5.4,5.4,open?dark:color,true);b(11.86,2.8,z,.2,5.6,5.4,open?dark:color)
    if(open)continue
    b(11.72,1.6,z+1.2,.14,3,1.5,cream);b(11.72,1.9,z-1.1,.14,1.9,2.2,'#ffe3a0');b(11.7,5.2,z,.16,1,.9,'#ffe3a0',true)
    for(let n=0;n<6;n++)b(11.1,3.45,z-2.4+n*.96,1.3,.18,.96,n%2?cream:color)
  }
  // Signals stand on top beside the upper line.
  b(12.6,13.4,index%2?5:-7,.16,4,.16,dark);b(12.6,15.1,index%2?5:-7,.7,1.5,.5,dark)
  b(12.6,15.45,(index%2?5:-7)-.27,.4,.4,.1,index%2?'#44d07a':'#55313a',true);b(12.6,14.8,(index%2?5:-7)-.27,.4,.4,.1,index%2?'#55313a':'#ff5148',true)
  if(index%3===0){
    // A goods train waits up there.
    for(const z of [-10,0,10]){b(17,13,z,3.4,2.8,8.6,['#8f4a3a','#3f6e8c','#6b7a45'][(index+z/10+1)%3]);for(let j=-3;j<=3;j+=2)b(15.27,13,z+j,.08,2.3,.12,dark)}
  }
}
function clock({add:b,tube}:Paint,x:number,z:number){
  tube([[.1,.4,.4,iron,x,z],[.6,.16,.16,undefined,x,z],[3.7,.12,.12,undefined,x,z]],{sides:10,steps:1})
  b(x,4.4,z,1.6,1.6,.42,iron,true);b(x,4.4,z-.14,1.36,1.36,.3,'#fffdf2',true);b(x,4.62,z-.3,.08,.45,.05,dark);b(x+.16,4.4,z-.3,.38,.08,.05,dark)
}
export function station(index:number){
  const paint=shape(),{add:b,arch,mesh}=paint
  markings(b,'#fff6e2',cream)
  // The line beside the road, where the express runs.
  b(-6.6,.07,0,1.8,.22,32,'#cdbfae');b(-5.86,.18,0,.22,.05,32,cream);b(trackX,-.02,0,5.2,.2,32,'#8d8078')
  for(let z=-15.5;z<16;z+=1)b(trackX,.12,z,3.4,.12,.42,'#6b4a35')
  for(const d of [-1,1])b(trackX+d*.95,.24,0,.14,.16,32,'#d5dbe2')
  for(let z=-15;z<16;z+=2)b(-7.3,.65,z,.1,1.1,.1,cream);for(const y of [.55,1.05])b(-7.3,y,0,.07,.09,32,cream)
  // The far platform, its waiting rooms and a frilly wooden roof.
  b(-17,.5,0,8.6,1.1,32,'#d8c8b2');b(-12.85,1.08,0,.3,.08,32,'#ffd23f');b(-22.5,4,0,5,8,32,brick);b(-22.5,8.2,0,5.6,.5,32,stone)
  for(let z=-12;z<16;z+=8){
    b(-19.9,3,z,.2,3.2,2.2,stone);b(-19.8,3,z,.2,2.8,1.8,'#ffe3a0');b(-19.9,2.7,z+4,.2,3.3,1.7,iron)
    b(-15,3.1,z,.24,4.2,.24,iron);b(-15,4.95,z,.16,.16,2.6,iron)
  }
  b(-16.6,5.4,0,6.6,.25,32,iron);for(let z=-15.6;z<16;z+=.8)b(-13.3,5,z,.12,.75,.5,cream)
  b(-14.8,1.45,-5,.9,.7,1.4,'#8a5a35');b(-14.8,1.95,-5,.7,.35,1,'#c2403a')
  b(8.9,.07,0,6.4,.22,32,'#cdbfae');b(5.86,.18,0,.22,.05,32,cream)
  viaduct(paint,index)
  if(index%2===0)clock(paint,7.2,-4)
  else for(const [x,z,c] of [[7.6,-5,'#c2403a'],[8.5,-4.8,'#3f6e8c'],[8,-4,'#8a5a35']] as [number,number,string][]){b(x,.6,z,.75,.85,1.2,c);b(x,1.08,z,.3,.12,.3,dark)}
  for(const z of [6]){b(6.4,2.3,z,.14,4.4,.14,iron);b(6.4,4.7,z,.6,.75,.6,'#ffeeb8',true);b(6.4,5.15,z,.75,.14,.75,iron)}
  if(index===1||index===2){
    // The great glass roof of the station, open to the sky between its ribs.
    for(const z of [-12,-4,4,12]){
      arch(-.5,6.5,z,12,.55,.55,iron,32)
      for(const x of [-12.75,11.75])b(x,3.2,z,.6,6.6,.6,iron)
    }
    for(let j=2;j<11;j+=2){const a=j/12*Math.PI;b(-.5+Math.cos(a)*12.3,6.5+Math.sin(a)*12.3,0,.24,.24,32,iron)}
  }
  if(index===0){
    b(0,11.9,0,22.6,2.4,.5,iron);b(0,13.25,0,23,.3,.8,cream);b(0,10.6,0,23,.3,.8,cream)
    for(const s of [-1,1])b(s*11.2,6,0,.6,12,.6,iron)
    letters(b,'STATION',0,11.9,-.32,.34,cream)
  }
  return mesh()
}
