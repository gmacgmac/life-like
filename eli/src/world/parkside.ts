import {markings} from './city'
import {shape} from './models'

type Paint=ReturnType<typeof shape>
const white='#fffdf4',bark='#7a5236',wood='#a9743f'
const greens=[['#2f8f45','#46ab52','#6cc75f'],['#3b8a3a','#5aa848','#8ac653'],['#d9798f','#ee9db0','#fbc6d1'],['#2c7f55','#409a67','#62b97e']]
const petals=['#ff5d8f','#ffd23f','#ffffff','#b266ff','#ff8a3c','#5aa9ff']
function tree({add:b,tube}:Paint,x:number,z:number,size:number,k:number){
  const [low,mid,high]=greens[k%4]
  tube([[-.1,.75*size,.75*size,bark,x,z],[.7*size,.42*size,.42*size,undefined,x,z],[3.4*size,.3*size,.3*size,undefined,x+.15,z]],{sides:9})
  for(const [dx,y,dz,w,c] of [[0,4,0,4.6,low],[-1.5,4.6,.6,3.2,low],[1.5,4.5,-.5,3.3,mid],[.3,5.7,.3,3.6,mid],[-.6,6.6,-.2,2.5,high],[.9,6.3,-.7,2,high]] as [number,number,number,number,string][])
    b(x+dx*size,y*size,z+dz*size,w*size,w*size*.82,w*size,c,true)
}
function flowers(b:Paint['add'],x:number,z:number,long:number,k:number){
  b(x,.2,z,1.7,.3,long,'#6b4a30');b(x,.36,z,1.5,.2,long-.2,'#3f8f3f')
  for(let j=0;j*.42<long-.5;j++)for(const d of [-.45,0,.45]){
    const at=z-long/2+.4+j*.42,color=petals[(k+Math.floor(j/3)+(d?1:0))%6]
    b(x+d,.6+.08*((j+k)%3),at,.36,.3,.36,color,true)
  }
}
function duck(b:Paint['add'],x:number,z:number,color:string){
  b(x,-.35,z,.75,.55,1.15,color,true);b(x,.15,z-.4,.45,.45,.45,color,true);b(x,.1,z-.68,.2,.1,.24,'#f39a1e',true)
}
function bench(b:Paint['add'],s:number,z:number){
  for(const j of [-.9,.9])b(s*7.5,.42,z+j,.6,.6,.12,'#39465a')
  b(s*7.4,.75,z,.7,.1,2.4,wood);b(s*7.8,1.25,z,.1,.7,2.4,wood)
}
export function parkside(index:number){
  const paint=shape(),{add:b,tube,mesh}=paint
  markings(b,white,'#f4efdc')
  for(const s of [-1,1]){
    b(s*7,.06,0,2.6,.2,32,'#e6cf9c');b(s*5.86,.15,0,.22,.05,32,white)
    for(const z of [-13,-3,7])flowers(b,s*9.1,z,index%2?4.6:5.6,index+(z+13)/10+(s>0?2:0))
  }
  // Rolling lawns on the right.
  b(38,-.05,0,60,.2,32,'#7cc75a')
  for(let j=0;j<8;j++)b(9+j*7.5+index%2*3,-.03,0,3.4,.2,32,'#89d265')
  for(let j=0;j<5;j++){
    const x=14+(j*13+index*7)%30,z=-13+j*6.5
    tree(paint,x,z,1+((j+index)%3)*.22,index+j)
  }
  b(30+index*3,-1.5,-4,26,9,24,'#6dbb4f',true)
  // The lake on the left, with a grassy bank.
  b(-11.2,-.05,0,3.4,.2,32,'#7cc75a');b(-13.4,-.3,0,1.3,.5,32,'#d9c48e',false)
  b(-62,-.62,0,97,.1,32,'#3aa9cf')
  for(let j=0;j<20;j++)b(-16-(j*29+index*11)%40,-.56,-15+(j*17+index*5)%31,2+j%3,.03,.16,j%3?'#7fd0e6':'#dff6fb')
  for(let j=0;j<5;j++)b(-14.6-j%2*.5,.3,-12+j*6,.12,1.7,.12,'#5f8f3f'),b(-14.6-j%2*.5,1.2,-12+j*6,.24,.7,.24,'#8a5a35',true)
  for(let j=0;j<3;j++)tree(paint,-56-j*6,-10+j*10,2.1,index+j)
  if(index%2===0)for(let j=0;j<4;j++)duck(b,-17-j*.9,-3+j*1.8,j?'#ffe15a':white)
  else{
    // A rowing boat.
    const color=petals[index]
    tube([[-3,0,0,color,-20,-.2],[-2.2,.9,.5,undefined,-20,-.3],[1.6,1,.5,undefined,-20,-.3],[3,0,0,undefined,-20,-.1]],{along:'z',sides:12})
    b(-20,.12,-.4,1.5,.1,3.6,'#e8c894');for(const s of [-1,1])b(-20+s*1.6,.1,.2,2,.08,.12,wood)
  }
  tree(paint,-10.9,index%2?-9:10,.9,index+1);tree(paint,10.9,index%2?11:-9,1,index+2)
  bench(b,index%2?1:-1,1.8)
  if(index===3){
    // A bandstand on the lawn.
    b(19,.4,6,8.4,.9,8.4,white,false)
    for(let j=0;j<8;j++){const a=j*Math.PI/4;b(19+Math.sin(a)*3.7,2.7,6+Math.cos(a)*3.7,.24,3.8,.24,'#d94a64')}
    tube([[4.5,4.7,4.7,white,19,6],[4.9,4.6,4.6,'#d94a64',19,6],[7.6,.3,.3,undefined,19,6],[8.4,0,0,undefined,19,6]],{sides:8,steps:1});b(19,8.4,6,.6,.6,.6,'#ffd23f',true)
  }
  if(index===0)for(let j=0;j<=20;j++){
    // A curved wooden bridge over the water.
    const y=.1+Math.sin(j/20*Math.PI)*2.3,x=-14-j*.9
    b(x,y,12,.94,.2,2.8,wood);for(const s of [-1,1]){b(x,y+1.2,12+s*1.3,.94,.12,.12,'#d94a64');if(j%2===0)b(x,y+.6,12+s*1.3,.12,1.2,.12,'#d94a64')}
  }
  for(const s of [-1,1]){b(s*6.1,1.7,-7,.12,3.4,.12,'#2f5a45');b(s*6.1,3.5,-7,.55,.7,.55,'#fff5cf',true);b(s*6.1,3.95,-7,.7,.14,.7,'#2f5a45')}
  // The city is only a line of rooftops far away.
  for(let j=0;j<4;j++){const h=12+(j*7+index*5)%14;b(72+j*4,h/2,-12+j*8,7,h,7,['#bcd3dc','#a9c5d2'][j%2])}
  return mesh()
}
