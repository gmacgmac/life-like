import {markings} from './city'
import {shape} from './models'

type Paint=ReturnType<typeof shape>
const white='#fbfcff',steel='#33415c',rope='#c99b5a',wood='#8a5a35'
const paints=['#d8432f','#1f6fb2','#f0a92b','#2f8f6b','#8a4fa3','#e6e3da']

function sailboat({add:b,tube}:Paint,x:number,z:number,size:number,hull:string,sail:string){
  const y=-1
  tube([[z-3*size,0,0,hull,x,y],[z-2.7*size,.75*size,.6*size,undefined,x,y],[z,1.1*size,.75*size,undefined,x,y],[z+2.2*size,.7*size,.6*size,undefined,x,y+.1],[z+3.5*size,0,0,undefined,x,y+.45*size]],{along:'z',sides:12})
  b(x,y+.62*size,z-.2,1.7*size,.12,3.6*size,'#e9cf9f')
  b(x,y+3.9*size,z,.12*size,7*size,.12*size,wood)
  // Two triangular sails, one each side of the mast.
  tube([[y+1.2*size,.05,1.35*size,sail,x,z-1.5*size],[y+7.1*size,0,0,undefined,x,z-.12]],{sides:10,steps:1})
  tube([[y+1.2*size,.05,.95*size,white,x,z+1.15*size],[y+6*size,0,0,undefined,x,z+.12]],{sides:10,steps:1})
}
function trawler({add:b,tube}:Paint,x:number,z:number,color:string){
  tube([[z-5,1.4,1,color,x,-.7],[z,1.9,1.2,undefined,x,-.7],[z+3.5,1.3,1.2,undefined,x,-.5],[z+5.6,0,0,undefined,x,.3]],{along:'z',sides:12})
  b(x,.55,z-.4,3.1,.2,8,'#e9cf9f')
  b(x,1.9,z-2,2.2,2.6,2.6,white);b(x,3.35,z-2,2.7,.3,3.1,color)
  for(const s of [-1,1])b(x+s*1.12,2.2,z-2,.06,.9,1.8,'#2a4a6b')
  b(x,2.2,z-.67,1.6,.9,.06,'#2a4a6b');b(x,3.6,z+2.2,.16,6,.16,steel);b(x,5.4,z+1,.12,.12,3,steel)
}
function container(b:Paint['add'],x:number,y:number,z:number,color:string){
  b(x,y+1.3,z,2.5,2.6,7,color)
  for(let j=-3;j<=3;j++)for(const s of [-1,1])b(x+s*1.27,y+1.3,z+j,.05,2.3,.32,'#26324a')
  for(const s of [-.6,.6])b(x+s,y+1.3,z-3.53,.08,2.4,.06,white)
}
function crane({add:b}:Paint,z:number,color:string){
  for(const x of [11.5,20])for(const s of [-1,1])b(x,8.5,z+s*3.4,.75,17,.75,color)
  for(const s of [-1,1])b(15.7,8,z+s*3.4,8.5,.5,.5,color)
  for(const x of [11.5,20])b(x,15.8,z,.6,.6,7,color)
  // The arm reaches right over the road with a container hanging from it.
  b(10,17.3,z,36,1.1,1.5,color);b(15.7,21,z,.7,7.5,.7,color)
  b(21,19,z,3,2.4,2.4,white);b(21,19.2,z-1.25,2.4,1,.06,'#2a4a6b')
  for(const s of [-1,1])b(-3+s*.9,14.5,z,.07,5.5,.07,steel)
  b(-3,10.7,z,6.8,2.4,2.4,'#f0a92b')
}
function warehouse({add:b,tube}:Paint,x:number,z:number,color:string,roof:string){
  b(x,3.6,z,13,7.2,14.6,color)
  tube([[z-7.6,0,0,'#d9dee6',x,7.2],[z-7.59,7.1,3.4,roof,x,7.2],[z+7.6,7.1,3.4,undefined,x,7.2]],{along:'z',sides:4,steps:1})
  for(let j=-6;j<=6;j++)b(x-6.53,3.6,z+j*1.1,.06,7,.12,steel)
  b(x-6.56,2.4,z,.1,4.8,5.4,steel);b(x-6.6,2.4,z,.1,4.5,.14,white)
  for(const s of [-1,1])b(x-6.58,5.6,z+s*5,.1,1.3,1.7,'#9fd4ea')
}
function lighthouse({add:b,tube}:Paint,x:number,z:number){
  for(const [dx,dz,w] of [[0,0,9],[-3,2,6],[3,-2,6],[1,3,5]])b(x+dx,-1.1,z+dz,w,3.4,w,'#6f7885',true)
  tube([[0,2.4,2.4,white,x,z],[3.4,2.1,2.1,'#d8432f',x,z],[6.6,1.85,1.85,white,x,z],[9.8,1.6,1.6,'#d8432f',x,z],[13,1.4,1.4,undefined,x,z]],{sides:18,steps:1})
  b(x,13.2,z,4.2,.4,4.2,steel,true);b(x,14.3,z,2,2.4,2,'#ffe98a',true)
  tube([[15,1.5,1.5,'#d8432f',x,z],[16.6,0,0,undefined,x,z]],{sides:18,steps:1})
}
function gull(b:Paint['add'],x:number,y:number,z:number){
  b(x,y+.2,z,.26,.26,.5,white,true);b(x,y+.42,z-.2,.2,.2,.22,white,true);b(x,y+.4,z-.34,.06,.06,.16,'#f0a92b',true)
  for(const s of [-1,1])b(x+s*.12,y+.24,z+.06,.08,.16,.44,'#9aa6b8',true)
}
export function harbour(index:number){
  const paint=shape(),{add:b,tube,mesh}=paint
  markings(b,white,'#f3f6fa')
  // The sea on the left, below a stone quay.
  b(-68,-1.2,0,118,.1,32,'#1d7fa8')
  for(let j=0;j<26;j++){
    const x=-11-(j*37+index*13)%52,z=-15+(j*23+index*7)%31
    b(x,-1.13,z,1.6+j%4*.7,.03,.16,j%3?'#54b3d1':'#c9eef7')
  }
  b(-7.6,-.55,0,3.4,1.35,32,'#b9b2a4');b(-9.2,-.5,0,.35,1.5,32,'#8f8a80')
  b(-5.95,.2,0,.3,.1,32,white)
  for(let z=-14;z<16;z+=4){
    b(-8.9,.75,z,.16,1.3,.16,steel);b(-8.9,1.45,z,.24,.24,.24,'#f0a92b',true)
  }
  for(const y of [.75,1.3])b(-8.9,y,0,.07,.07,32,rope)
  for(const z of [-10,6]){b(-7.9,.45,z,.5,.8,.5,steel,true);b(-7.9,.8,z,.75,.25,.75,steel,true)}
  gull(b,-7.9,.9,index%2?-10:6)
  // Crab pots, rope and barrels waiting on the quay.
  const pots=-4+index%3*3
  for(const [dx,dy,dz] of [[0,0,0],[0,0,1.1],[0,.75,.5]]){
    b(-7.4+dx,.5+dy,pots+dz,.95,.7,.95,'#d9803a')
    for(const s of [-1,1])b(-7.4+dx,.5+dy,pots+dz+s*.25,1,.74,.08,'#7a3f18')
  }
  for(const z of [11,12.1])tube([[.12,.32,.32,wood,-7.3,z],[.6,.42,.42,steel,-7.3,z],[.7,.42,.42,wood,-7.3,z],[1.15,.32,.32,undefined,-7.3,z],[1.16,0,0,undefined,-7.3,z]],{sides:12,steps:1})
  if(index%3===0)sailboat(paint,-17,-6,1.3,paints[index%5],['#fbfcff','#ff8a5c','#ffd15c'][index%2])
  if(index%3===1)trawler(paint,-14,3,paints[(index+1)%4])
  sailboat(paint,-30-index*3,8,1.6,white,['#ff6f61','#ffd15c','#7fd0ff','#fbfcff','#ff9fc4','#9be27a'][index])
  if(index===2){
    // A cargo ship far out at sea.
    tube([[-15,2.2,2.4,'#27364f',-52,.4],[0,3.2,2.7,undefined,-52,.4],[11,2.6,2.7,undefined,-52,.6],[15.5,0,0,undefined,-52,1.6]],{along:'z',sides:12})
    for(let j=0;j<8;j++)container(b,-53.5+j%2*3,2.6+Math.floor(j/4)*2.6,-7+Math.floor(j/2)%2*8,paints[j%6])
    b(-52,6,-12.5,5,7,3,white)
  }
  if(index===5)lighthouse(paint,-21,-4)
  // The dockyard on the right.
  b(8,.07,0,4.6,.22,32,'#c3c8cf');b(5.86,.18,0,.22,.05,32,white);b(34,-.02,0,48,.1,32,'#96a0ab')
  for(let j=0;j<8;j++)b(9.9,.2,-14+j*4,.25,.06,2,'#f0a92b')
  if(index%3===1)crane(paint,2,['#d8432f','#1f6fb2'][index%2])
  else warehouse(paint,18,index%2?-7:7,['#c96f4a','#5f8fae','#d8c08a','#7aa08a'][index%4],steel)
  for(let j=0;j<(index%3===1?3:5);j++){
    const z=(index%3===1?-11.5:index%2?5:-12)+Math.floor(j/2)%2*7.4*(index%3===1?0:1)
    container(b,12.2+j%2*2.7,Math.floor(j/4)*2.6+(index%3===1&&j===2?2.6:0),z,paints[(j+index)%6])
  }
  // Tall blocks of flats in the distance keep it part of the same city.
  for(let j=0;j<3;j++){
    const h=16+(j*11+index*7)%22
    b(40+j*7,h/2,-10+j*9,8,h,8,['#a9bccd','#bccad6','#98afc4'][j])
    for(let y=3;y<h;y+=3)b(35.95+j*7,y,-10+j*9,.1,1.4,7,'#7f9db6')
  }
  for(const s of [-1,1]){
    b(s*6.5,2.6,s*9,.16,5.2,.16,steel);b(s*6,5.2,s*9,1.3,.12,.12,steel)
    b(s*5.5,4.9,s*9,.5,.6,.5,'#ffe98a',true);b(s*5.5,5.25,s*9,.62,.14,.62,steel,true)
  }
  // A life ring on the lamp post.
  b(-6.5,2,-9.16,.8,.8,.14,'#ff5a3c',true);b(-6.5,2,-9.24,.4,.4,.1,'#1d7fa8',true)
  return mesh()
}
// Fog rolls in off the sea, hangs over the road for a few seconds, then clears.
export function seaFog(seconds:number){
  const t=(seconds-5)%16
  if(seconds<5||t>11)return 0
  const edge=Math.min(1,t/2.6,(11-t)/2.6)
  return edge*edge*(3-2*edge)
}
