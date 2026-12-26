import {markings} from './city'
import {letters,shape} from './models'

type Paint=ReturnType<typeof shape>
const wood='#a5693a',plank='#c98d56',white='#fffaf0'
const covers=['#e8453c','#2f9e6e','#f08a24','#2f7fd0','#c94fa0','#e0b21c']
const houses=['#f6c667','#f29a80','#8fcbb0','#f3e0b8','#a9c4e8','#eeb0c0']
const fruits:[string,number][]=[['#ff9a1f',.3],['#e2382e',.29],['#ffd93b',.27],['#7ac142',.3],['#8d4bb0',.24],['#ff6f61',.3]]
const goods=['FRUIT','BREAD','FISH','HONEY','TOYS','HATS']
function stall({add:b,tube}:Paint,s:number,z:number,k:number){
  const x=s*7.6,color=covers[k%6]
  for(const j of [-2.4,2.4])for(const d of [-1,1])b(x+d*1.05,1.5,z+j,.13,3,.13,wood)
  b(x,.95,z,2,.16,5.2,plank);b(x-s*.95,.5,z,.1,.95,5.2,color)
  // Crates tipped full of fruit.
  for(let j=0;j<4;j++){
    const [paint,size]=fruits[(k+j)%6],at=z-1.9+j*1.27
    b(x,1.15,at,1.8,.3,1.15,wood)
    for(let n=0;n<7;n++)b(x-.62+n%3*.6+(n>5?.02:0),1.36+(n>5?.24:0),at-.27+Math.floor(n/3)%2*.52,size*2,size*2,size*2,paint,true)
  }
  // A curved cover with stripes.
  tube(Array.from({length:10},(_,j)=>[z-2.9+j*.645,1.65,.95,j%2?white:color,x,2.95] as [number,number,number,string,number,number]),{along:'z',sides:10,steps:1,arc:[-Math.PI/2,Math.PI/2]})
  for(let j=0;j<9;j++)b(x-s*1.62,2.82,z-2.58+j*.645,.06,.42,.6,j%2?white:color)
  b(x,4.35,z-2.7,2.7,.95,.14,wood);letters(b,goods[k%6],x,4.35,z-2.82,.13,white)
}
export function market(index:number){
  const paint=shape(),{add:b,tube,mesh}=paint
  markings(b,white,'#f6d48a')
  for(const s of [-1,1]){
    b(s*8,.07,0,4.6,.22,32,'#dcc3a0');b(s*5.86,.18,0,.22,.05,32,white)
    for(const z of [-8,8]){
      const k=index*4+(s+1)+(z>0?1:0),h=6.5+(k*3)%4,color=houses[k%6]
      b(s*17,h/2,z,13.6,h,15,color)
      // Tiled roofs that slope towards the road.
      tube([[z-7.8,0,0,'#f7ead2',s*17,h],[z-7.79,7.6,3.3,'#c8573a',s*17,h],[z+7.8,7.6,3.3,undefined,s*17,h]],{along:'z',sides:4,steps:1})
      for(const j of [-5,0,5]){
        b(s*10.12,h-1.8,z+j,.12,1.7,1.4,'#fff6e2');b(s*10.05,h-1.8,z+j,.1,1.4,1.1,'#6b93ad')
        for(const e of [-1,1])b(s*10.03,h-1.8,z+j+e*.95,.12,1.7,.5,covers[(k+1)%6])
        b(s*9.95,h-2.85,z+j,.5,.3,1.9,wood)
        for(let n=-2;n<=2;n++)b(s*9.85,h-2.6,z+j+n*.36,.36,.36,.36,['#ff5d8f','#ffd54a','#ff8a3c'][(n+k+2)%3],true)
      }
      b(s*10.1,1.5,z,.2,2.9,2.2,covers[(k+3)%6])
      stall(paint,s,z-3.9,k);stall(paint,s,z+3.4,k+3)
    }
    // Baskets and barrels between the stalls.
    for(const z of [-.3,15.6]){
      tube([[.15,.42,.42,wood,s*6.8,z],[.9,.55,.55,undefined,s*6.8,z],[.91,0,0,undefined,s*6.8,z]],{sides:12,steps:1})
      for(let n=0;n<5;n++)b(s*6.8+Math.sin(n*1.26)*.28,1,z+Math.cos(n*1.26)*.28,.44,.44,.44,fruits[(index+n%2*2)%6][0],true)
    }
  }
  // Little flags zigzag over the road.
  for(const [z,turn] of [[-12,1],[-4,-1],[4,1],[12,-1]])for(let j=0;j<=16;j++){
    const x=-9+j*1.125,y=7.6-Math.cos(x/9*Math.PI/2)*1.5,at=z+turn*x*.42
    b(x,y+.05,at,1.16,.06,.06,'#7a5a3a')
    if(j%16)tube([[y-.85,0,0,covers[(j+index)%6],x,at],[y,.42,.05,undefined,x,at]],{sides:4,steps:1})
  }
  if(index===1){
    for(const s of [-1,1])b(s*6.4,5,0,.4,10,.4,wood)
    b(0,9.9,0,14,2.6,.35,wood);b(0,9.9,-.1,13.4,2,.3,'#2f9e6e');letters(b,'MARKET',0,9.9,-.32,.34,white)
  }
  return mesh()
}
