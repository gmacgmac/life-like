import {markings} from './city'
import {letters,shape} from './models'

const walls=['#1d2553','#2a2058','#17305a','#33234f','#211e47'],dim='#0f1433'
const neon=['#ff3fa4','#29e6ff','#b46bff','#ffe14d','#4dffb0','#ff7a3d']
const signs=['PIZZA','ARCADE','HOTEL','MUSIC','TAXI','CINEMA','BOWLING','NOODLES','DISCO','GAMES','DINER','RADIO']
// Everything that shines is a second mesh, so the lights can go out.
export function midtown(index:number){
  const {add:b,mesh}=shape(),lights=shape(),g=lights.add
  markings(b,'#e6ebff','#8a4fd0')
  for(const s of [-1,1]){
    b(s*8,.07,0,4.6,.22,32,'#3a3f6b');b(s*5.86,.18,0,.22,.05,32,'#c9d0ff')
    g(s*5.86,.22,0,.09,.05,32,s>0?neon[0]:neon[1])
    for(const z of [-8,8]){
      const k=index*4+(s+1)+(z>0?1:0),h=16+(k*11)%31,color=neon[k%6],other=neon[(k+2)%6]
      b(s*17,h/2,z,14,h,15.4,walls[k%5]);b(s*18,h+1.5,z,8,3,8,walls[(k+1)%5])
      for(let y=5.2,row=0;y<h-1;y+=2.3,row++){
        for(let j=-6;j<=6;j+=2){
          const on=(k*7+row*5+j*j*3)%8
          if(on<4)g(s*9.97,y,z+j,.08,1.25,1.15,['#ffd98a','#ffc562','#9fe8ff','#ffe9b8'][on])
          else b(s*9.97,y,z+j,.08,1.25,1.15,dim)
          if((on+row)%3===0)g(s*17+j*.95,y,z-7.74,1.1,1.2,.08,'#ffcf78')
        }
      }
      g(s*9.92,h+.05,z,.2,.2,15.4,color);g(s*9.9,h/2+2,z-7.72,.18,h-4,.18,color)
      // Shop windows with a glowing rail above them.
      b(s*9.8,1.75,z,.4,3.4,15.2,dim);b(s*9.2,3.55,z,1.7,.25,13,'#171c40');g(s*8.34,3.55,z,.08,.2,13,other)
      for(let j=-5;j<=5;j+=2.5)g(s*9.56,1.75,z+j,.08,2,1.9,(k+j)%2?'#ffb3d9':'#a8f0ff')
      // A tall sign over the pavement, facing the runners.
      const word=signs[k%12],tall=word.length*2.05+1
      b(s*8.35,5+tall/2,z-3,2.5,tall,.4,dim)
      for(const e of [-1,1]){g(s*8.35+e*1.25,5+tall/2,z-3.1,.13,tall,.3,color);g(s*8.35,5+tall/2+e*tall/2,z-3.1,2.6,.13,.3,color)}
      letters(g,word,s*8.35,5+tall/2,z-3.26,.33,other,true)
    }
    b(s*6.25,2.9,0,.15,5.8,.15,'#0b0f26');b(s*5.6,5.8,0,1.5,.13,.2,'#0b0f26');g(s*5.1,5.66,0,.8,.18,.42,'#fff3c9')
  }
  if(index===2){
    // A glass bridge between two towers.
    b(0,13.2,4,22,3.4,3.6,'#1a2150');for(let x=-9;x<=9;x+=2)g(x,13.3,2.16,1.6,1.7,.08,'#9fe8ff')
    for(const y of [11.5,14.95])g(0,y,2.14,22,.16,.16,neon[0])
  }
  if(index===5){
    b(0,12.6,0,15,3.2,.4,dim);for(const s of [-1,1])b(s*7.2,6,0,.35,12,.35,'#0b0f26')
    letters(g,'MIDTOWN',0,12.6,-.27,.42,neon[1])
    for(const y of [10.95,14.25])g(0,y,-.2,15.2,.16,.16,neon[0])
  }
  const street=mesh();lights.mesh().parent=street
  return street
}
