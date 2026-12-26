import {shape} from './models'

type Paint=ReturnType<typeof shape>
const gold='#ffc62e',bright='#ffe37a',cream='#fff6d6',cloud='#ffffff',shade='#f3dcf4'

function puff(b:Paint['add'],x:number,y:number,z:number,size:number){
  for(const [dx,dy,dz,w,h] of [[0,0,0,3.4,2.1],[-1.5,-.2,.4,2.4,1.5],[1.6,-.15,-.3,2.6,1.6],[.5,.7,.3,2,1.6],[-.7,.55,-.4,1.8,1.4]])
    b(x+dx*size,y+dy*size,z+dz*size,w*size,h*size,w*size*.85,cloud,true)
  b(x,y-.55*size,z,4.4*size,1.1*size,3*size,shade,true)
}
function coinStatue({add:b}:Paint,x:number,y:number,z:number,size:number){
  b(x,y,z,size,size,size*.2,gold,true);b(x,y,z-size*.07,size*.74,size*.74,size*.12,bright,true)
  b(x,y,z-size*.13,size*.13,size*.42,size*.05,'#d98a12')
}
function stack({tube}:Paint,x:number,y:number,z:number,coins:number){
  for(let j=0;j<coins;j++){
    const dx=Math.sin(j*2.3)*.1,at=y+j*.36
    tube([[at,0,0,gold,x+dx,z],[at,.95,.95,undefined,x+dx,z],[at+.3,.95,.95,bright,x+dx,z],[at+.3,0,0,undefined,x+dx,z]],{sides:18,steps:1})
  }
}
function tower({tube,add:b}:Paint,x:number,y:number,z:number,wide:number,high:number,roof:string){
  tube([[y,wide,wide,cream,x,z],[y+high,wide*.88,wide*.88,gold,x,z],[y+high+.4,wide*1.1,wide*1.1,roof,x,z],[y+high+wide*2.6,0,0,undefined,x,z]],{sides:16,steps:1})
  b(x,y+high+wide*2.7,z,.5,.5,.5,bright,true)
  for(const h of [.35,.68])b(x,y+high*h,z-wide*.92,.6,1.2,.3,'#8fd3ff',true)
}
export function heaven(index:number){
  const paint=shape(),{add:b,arch,mesh}=paint
  for(let i=-14;i<16;i+=4)for(const s of [-1,1])b(s*1.77,.007,i,.12,.012,1.95,'#fffbe6')
  for(const s of [-1,1]){
    b(s*5.5,.012,0,.26,.014,32,'#fffbe6')
    b(s*6.05,.16,0,.5,.55,32,cream);b(s*6.05,.47,0,.62,.1,32,gold)
    for(let z=-14;z<16;z+=4){b(s*6.05,.9,z,.2,.8,.2,cream);b(s*6.05,1.4,z,.42,.42,.42,gold,true)}
    b(s*6.05,-1.3,0,.6,2.6,32,'#e9a91c')
    // A sea of cloud on both sides, then bigger banks further out.
    for(let j=0;j<5;j++)puff(b,s*(9.5+(j*5+index)%4),-2.1-(j%3)*.35,-13+j*6.4,1.25+(j+index)%3*.22)
    for(let j=0;j<4;j++)puff(b,s*(19+(j*7+index*3)%8),-3,-12+j*8,2.6)
    for(let j=0;j<2;j++)puff(b,s*(36+(j*9+index*5)%14),-3+(index+j)%2*2,-8+j*16,5)
    puff(b,s*(17+(index*5)%11),11+(index*7)%9,(index*11)%26-13,1.7)
  }
  if(index===0){
    // Golden gate with a giant coin on top.
    for(const s of [-1,1]){b(s*7.4,3.2,0,2.1,7.4,1.5,cream);b(s*7.4,6.9,0,2.6,.5,2,gold)}
    arch(0,7.1,0,6.6,.9,1.1,gold);arch(0,7.1,0,6.1,.5,.8,cream)
    coinStatue(paint,0,15.6,0,3.4)
  }
  if(index===2)['#ff6b7d','#ffa552','#ffe05c','#7fe08a','#6cc6ff','#a98bff'].forEach((c,j)=>arch(0,-3,6,20.4-j*.95,.95,.7,c,44))
  if(index===1||index===4)for(const s of [-1,1]){
    puff(b,s*12,-.6,0,1.7)
    stack(paint,s*11.4,.5,0,9+(index+s)*2);stack(paint,s*13.5,.5,1,5+index);stack(paint,s*12.2,.5,-2,4)
  }
  if(index===3)for(const s of [-1,1]){
    puff(b,s*21,-1,2,3.4)
    tower(paint,s*21,1,2,2.3,11,'#ff8fc0');tower(paint,s*17.6,1,.5,1.5,7,'#a98bff');tower(paint,s*24.6,1,1,1.6,8.5,'#6cc6ff')
  }
  if(index===5)for(const s of [-1,1]){puff(b,s*11.5,-.8,4,1.5);coinStatue(paint,s*11.5,3,4,4.2)}
  return mesh()
}
