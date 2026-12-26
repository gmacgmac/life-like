import {markings} from './city'
import {letters,shape} from './models'

type Paint=ReturnType<typeof shape>
const gold='#f4bd3d',cream='#f7e6cb',wine='#8d1f3a'
const shows=['STARS','MAGIC','OPERA','DANCE','COMEDY','CIRCUS','MUSIC','PIRATES','WIZARD','DRAGON','PUPPETS','HEROES']
const fronts=[cream,'#d98a86','#e9c9a0','#a9566a','#efd7d0','#c98f5f']
function theatre({add:b,tube}:Paint,g:Paint['add'],s:number,z:number,k:number){
  const wall=fronts[k%6],h=12+(k*5)%6,trim=k%6===0||k%6===4?gold:cream
  b(s*17,h/2,z,14,h,15.4,wall);b(s*9.8,h,z,1.2,.7,15.8,trim);b(s*9.9,h*.62,z,.7,.35,15.6,trim)
  // Columns with a stage door between them.
  for(const j of [-6.8,-3.9,3.9,6.8])tube([[.2,.62,.62,trim,s*9.5,z+j],[.7,.42,.42,undefined,s*9.5,z+j],[h-.9,.36,.36,undefined,s*9.5,z+j],[h-.3,.66,.66,undefined,s*9.5,z+j]],{sides:12,steps:1})
  for(const j of [-5.3,0,5.3]){
    b(s*9.9,h*.8,z+j,.2,1.9,1.5,'#3c2747');g(s*9.78,h*.8,z+j,.06,1.6,1.2,'#ffd98a')
    b(s*9.75,h*.8+1,z+j,.2,.9,1.7,trim,true)
  }
  b(s*9.85,1.7,z,.3,3.3,6.6,'#4a1526');for(const j of [-2.2,0,2.2])g(s*9.66,1.6,z+j,.06,2.5,1.5,'#ffc46b')
  if(k%3===0){b(s*15,h+.6,z,7,1.2,7,trim);b(s*15,h+1.3,z,6.4,6.4,6.4,k%2?'#4fa08d':'#5a78b8',true);b(s*15,h+5,z,.5,1.6,.5,gold,true)}
  // The canopy, edged with light bulbs, and the name of the show facing the runners.
  b(s*8.3,4.1,z,3.1,1,8,wine);b(s*8.3,4.68,z,3.3,.16,8.2,gold)
  for(let j=-3.75;j<=3.8;j+=.75){g(s*6.7,4.45,z+j,.2,.2,.2,'#fff0b0',true);g(s*6.7,3.75,z+j,.2,.2,.2,'#fff0b0',true)}
  const word=shows[k%12],wide=Math.max(4,word.length*.72+.7),x=s*(6.2+wide/2)
  b(x,6.4,z-4.1,wide,2.1,.35,'#2d1230');letters(g,word,x,6.4,z-4.32,.17,['#ffe14d','#ff9fd0','#8fe9ff'][k%3])
  for(let j=0;j<=wide;j+=wide/8)for(const e of [-1,1])g(x-wide/2+j,6.4+e*1.05,z-4.3,.2,.2,.2,'#fff0b0',true)
  // Red carpet, gold posts and a rope.
  b(s*7.7,.2,z,4,.05,3,'#d4213f')
  for(const j of [-1.8,1.8])for(const x of [6.5,8.5]){b(s*x,.65,z+j,.1,.95,.1,gold);b(s*x,1.17,z+j,.24,.24,.24,gold,true)}
  for(const j of [-1.8,1.8])b(s*7.5,.95,z+j,2,.09,.09,wine)
  // Posters beside the door.
  for(const j of [-5.4,5.4]){b(s*9.5,1.9,z+j,.1,2.3,1.5,gold);b(s*9.42,1.9,z+j,.1,2,1.25,['#3b57b8','#e0533f','#37a07c'][(k+(j>0?1:0))%3]);b(s*9.36,2.1,z+j,.1,.8,.8,'#ffe27a',true)}
}
export function westend(index:number){
  const paint=shape(),{add:b,mesh}=paint,lights=shape(),g=lights.add
  markings(b,'#fff4e0',gold)
  for(const s of [-1,1]){
    b(s*8,.07,0,4.6,.22,32,'#b79aa8');b(s*5.86,.18,0,.22,.05,32,cream)
    for(const z of [-8,8])theatre(paint,g,s,z,index*4+(s+1)+(z>0?1:0))
    // Old street lamps with two globes.
    b(s*6.3,2.4,0,.16,4.8,.16,'#33233f');b(s*6.3,4.6,0,.12,.12,1.5,'#33233f')
    for(const j of [-.75,0,.75])g(s*6.3,j?4.85:5.2,j,.55,.6,.55,'#fff0c4',true)
  }
  // Strings of bulbs hang across the road between the theatres.
  for(const z of index%2?[-15.5]:[-15.5,0])for(let x=-9;x<=9;x+=.9){
    const y=9.2-Math.cos(x/9*Math.PI/2)*1.9
    g(x,y,z,.27,.27,.27,['#ffe27a','#ff9fc4','#9fe8ff'][Math.round(x/.9+10)%3],true)
  }
  if(index===3){
    b(0,12,0,18,3,.5,wine);b(0,13.6,0,18.6,.3,.8,gold);b(0,10.4,0,18.6,.3,.8,gold)
    letters(g,'WEST END',0,12,-.32,.4,'#ffe27a')
  }
  const street=mesh();lights.mesh().parent=street
  return street
}
