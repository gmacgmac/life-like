import {markings} from './city'
import {letters,shape} from './models'

type Paint=ReturnType<typeof shape>
const bricks=['#a14b38','#8a4032','#b5613f','#7b3f3a','#a8583a','#93503f'],iron='#26303f',pale='#d9cfc2'
const paints=['#ffcf3a','#ff5f7e','#2bc4c9','#7d5cff','#ff8b38','#53cf6b']
// Pictures painted on the walls. Each point is along the wall, then up it.
function mural(b:Paint['add'],s:number,z:number,k:number){
  const dot=(at:number,y:number,w:number,h:number,c:string,deep=.1)=>b(s*9.93,y,z+at,deep,h,w,c,true)
  const bar=(at:number,y:number,w:number,h:number,c:string,deep=.08)=>b(s*9.93,y,z+at,deep,h,w,c)
  const [one,two,three]=[0,1,2].map(j=>paints[(k+j*2)%6])
  bar(0,6,11.4,6.6,k%2?'#22335c':'#fbeedd')
  if(k%4===0){
    // A big sun over the hills.
    dot(1,6.6,4.4,4.4,'#ffcf3a',.2);for(let j=0;j<12;j++)dot(1+Math.sin(j*.524)*3,6.6+Math.cos(j*.524)*2.5,.6,.6,'#ff8b38',.24)
    dot(-3.4,3.5,4,2.2,two,.26);dot(3.6,3.5,4.6,1.8,three,.3)
  }else if(k%4===1){
    // A smiling cat.
    dot(0,5.8,5.4,4.8,one,.2);for(const e of [-1,1]){dot(e*1.8,8,1.5,2,one,.2);dot(e*1.15,6.4,1,1.3,'#ffffff',.3);dot(e*1.05,6.3,.5,.8,'#1b2340',.4);for(const y of [5,5.5])bar(e*2.7,y,1.7,.13,'#ffffff',.36)}
    dot(0,5.4,.7,.5,'#ff5f7e',.4);dot(0,4.6,1.8,.6,'#1b2340',.34)
  }else if(k%4===2){
    // Rainbow stripes with stars.
    paints.forEach((c,j)=>bar(0,3.3+j*.95,11.4,.95,c,.16));for(const at of [-4,0,4])dot(at,6,1.7,1.7,'#ffffff',.26)
  }else{
    // A fish among bubbles.
    dot(.4,5.8,6,3.4,one,.2);dot(-3.4,5.8,1.6,3.2,two,.2);dot(2,6.4,.9,.9,'#ffffff',.3);dot(2.15,6.4,.4,.5,'#1b2340',.36)
    for(let j=0;j<3;j++)dot(-1.4+j*1.1,5.7,.5,2.2-j*.3,three,.3);for(let j=0;j<4;j++)dot(4.2+j%2*.7,5+j*1,.6,.6,'#9fe3ff',.26)
  }
}
function works({add:b,tube}:Paint,s:number,z:number,k:number){
  const h=11+(k*5)%8,color=bricks[k%6],x=s*17
  b(x,h/2,z,14,h,12.8,color);b(x,h+.2,z,14.4,.5,13.2,pale)
  for(let y=1;y<h;y+=1.1)b(s*9.98,y,z,.06,.07,12.8,'#6d342b')
  for(let y=1;y<h;y+=1.1)b(x,y,z-6.42,14,.07,.06,'#6d342b')
  if(k%2===0)mural(b,s,z,k/2)
  else{
    for(let y=5.4;y<h-1;y+=3.2)for(const j of [-4.2,0,4.2]){b(s*9.95,y,z+j,.12,2.2,2.4,pale);b(s*9.9,y,z+j,.12,1.9,2.1,'#3d5568');for(const e of [-.5,.5])b(s*9.85,y,z+j+e,.08,1.9,.08,pale)}
    // An iron fire escape.
    for(let y=4.1;y<h-2;y+=3.2){
      b(s*9.3,y,z+1.5,1.3,.12,6,iron);b(s*8.7,y+.95,z+1.5,.07,.07,6,iron)
      for(let j=-1.4;j<=4.5;j+=.6)b(s*8.7,y+.48,z+j,.05,.95,.05,iron)
      if(y+3.2<h-2)for(let n=0;n<9;n++)b(s*9.3,y+.3+n*.34,z+4-n*.45,.7,.08,.32,iron)
    }
  }
  // Rolling shutters with a splash of paint.
  for(const j of [-3.6,.6,4.4]){
    b(s*9.92,1.45,z+j,.14,2.7,3,['#5c6b7d','#4b7079','#6d6478'][(k+Math.abs(Math.round(j)))%3])
    for(let y=.4;y<2.7;y+=.32)b(s*9.83,y,z+j,.05,.06,3,'#3b4655')
    if((k+Math.round(j))%2)for(let n=0;n<3;n++)b(s*9.8,1.1+n*.35,z+j-.7+n*.6,.06,.8,.7,paints[(k+n)%6],true)
  }
  if(k%3===0){
    // A water tower on the roof.
    for(const dx of [-1,1])for(const dz of [-1,1])b(s*13+dx,h+1.4,z+dz,.18,2.4,.18,iron)
    tube([[h+2.5,1.8,1.8,'#8a6244',s*13,z],[h+5.4,1.8,1.8,iron,s*13,z],[h+6.8,0,0,undefined,s*13,z]],{sides:14,steps:1})
  }
}
export function eastside(index:number){
  const paint=shape(),{add:b,tube,mesh}=paint
  markings(b,'#eef3f7','#d9b53f')
  for(const s of [-1,1]){
    b(s*8,.07,0,4.6,.22,32,'#8d949d');b(s*5.86,.18,0,.22,.05,32,'#c5ccd3');b(s*17,.05,0,14,.1,32,'#6c737c')
    for(const z of [-8,8])works(paint,s,z,index*4+(s+1)+(z>0?1:0))
    // Bins, a hydrant, wires and drips of light on the wet pavement.
    for(const j of [0,.95])tube([[.15,.38,.38,'#56687a',s*7.9,-.5+j],[1.2,.42,.42,'#718496',s*7.9,-.5+j],[1.35,.44,.44,undefined,s*7.9,-.5+j],[1.36,0,0,undefined,s*7.9,-.5+j]],{sides:12,steps:1})
    b(s*6.5,.55,9,.36,.8,.36,'#e0483c',true);b(s*6.5,.95,9,.42,.3,.42,'#e0483c',true);b(s*6.5,.62,9,.6,.18,.18,'#f0c13a',true)
    for(let j=0;j<6;j++)b(s*(6.5+j%3),.19,-13+j*5.2,1.1+j%2*.6,.012,.7,'#aebcc9',true)
    b(s*6.3,3.2,0,.2,6.4,.2,'#5e4636');b(s*6.3,6,0,2,.14,.14,'#5e4636');for(const d of [-.8,.8])b(s*6.3+d,5.95,0,.04,.04,32,iron)
  }
  if(index%3===2){
    // An old iron footbridge carries the name of the area.
    b(0,11.4,0,22,.4,3,iron);b(0,13,-1.4,22,.16,.16,iron)
    for(let x=-10;x<10;x+=2)for(let n=0;n<5;n++)b(x+n*.4+.2,11.8+(Math.round(x/2)%2?n*.27:1.1-n*.27),-1.4,.42,.14,.12,iron)
    b(0,12.4,-1.6,13.6,1.9,.14,'#1f5f6b');letters(b,'EAST SIDE',0,12.4,-1.73,.3,'#ffe9a8')
  }
  return mesh()
}
