import type {Material} from '@babylonjs/core/Materials/material'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {shape} from './models'
import {trackX} from './station'

// A surprise comes round again and again: how strong it is, from 0 to 1, at each second of a race.
export type Timing=(seconds:number)=>number
const smooth=(t:number)=>t*t*(3-2*t)
export const turns=(first:number,every:number,lasts:number,ramp=1):Timing=>seconds=>{
  const t=(seconds-first)%every
  return seconds<first||t>lasts?0:smooth(Math.min(1,t/ramp,(lasts-t)/ramp))
}
const turn=(seconds:number,first:number,every:number)=>seconds<first?-1:Math.floor((seconds-first)/every)
// The lights dip twice, go out for a few seconds and come back. The dips are slow and few, because
// fast flashing can make some people ill.
export const blackout:Timing=seconds=>{
  const t=(seconds-6)%15
  if(seconds<6||t>5.6)return 0
  const at=[[0,0],[.35,.6],[.8,.05],[1.25,.75],[1.6,.2],[2.1,1],[4.8,1],[5.6,0]]
  const k=at.findIndex(([when])=>when>=t),[b,to]=at[Math.max(1,k)],[a,from]=at[Math.max(1,k)-1]
  return from+(to-from)*smooth((t-a)/(b-a))
}
// One soft flash of lightning at a time, for the same reason.
export const lightning:Timing=seconds=>{
  const t=(seconds-4)%9
  return seconds<4||t>.9?0:t<.08?t/.08:(1-(t-.08)/.82)**2
}

// What one player sees: moved along with them, and drawn only by their own camera.
export type Show={step:(seconds:number,z:number)=>void,dispose:()=>void}
export type Stage={mask:number,glow:Material}
type Paint=ReturnType<typeof shape>
const party=['#ff4f7b','#ffd23f','#36c5f0','#6fdc6f','#b678ff','#ff8b38']
const spread=(seed:number)=>{let s=seed;return ()=>(s=s*16807%2147483647)/2147483647}
function cast(meshes:Mesh[],mask:number){
  for(const m of meshes)for(const part of [m,...m.getChildMeshes()])part.layerMask=mask
  return ()=>meshes.forEach(m=>m.dispose())
}
// Things that fall fill a box of air. Copies of the box are stacked round the runner without a gap.
const high=15,deep=26
function falling(stage:Stage,amount:Timing,fall:number,sway:number,count:number,flake:(p:Paint,x:number,y:number,z:number,k:number)=>void,glows=false):Show{
  const p=shape(),random=spread(count*7+1)
  for(let k=0;k<count;k++)flake(p,(random()-.5)*32,random()*high,random()*deep,k)
  const first=p.mesh(),tiles=Array.from({length:6},(_,i)=>i?first.clone('falling'):first)
  if(glows)tiles.forEach(m=>m.material=stage.glow)
  const dispose=cast(tiles,stage.mask)
  return {dispose,step(seconds,z){
    const now=amount(seconds),drop=(seconds*fall)%high
    tiles.forEach((m,i)=>{
      m.setEnabled(now>0);m.visibility=now
      m.position.set(Math.sin(seconds*.9+i)*sway,(i%2)*high-drop,(Math.floor((z-9)/deep)+Math.floor(i/2))*deep)
    })
  }}
}
const together=(...shows:Show[]):Show=>({step:(s,z)=>shows.forEach(o=>o.step(s,z)),dispose:()=>shows.forEach(o=>o.dispose())})
const bit=(p:Paint,x:number,y:number,z:number,size:number,color:string,sides=4)=>
  p.tube([[y-size,0,0,color,x,z],[y,size,size,undefined,x,z],[y+size,0,0,undefined,x,z]],{sides,steps:1})

export const snowfall=turns(4,22,17,2.5),confetti=turns(4,16,10,1),rainfall=turns(2,1e6,1e6,2)
export const snow=(stage:Stage)=>falling(stage,snowfall,2.6,.8,330,(p,x,y,z,k)=>bit(p,x,y,z,.045+k%4*.017,'#ffffff',6),true)
export function parade(stage:Stage):Show{
  const paper=falling(stage,confetti,3.1,.7,300,(p,x,y,z,k)=>{
    const flat=k%3
    p.add(x,y,z,flat?.17:.03,flat===1?.03:.12,flat===2?.03:.17,party[k%6])
  })
  // Giant balloons float down the street: a star, a bear and a rainbow ball.
  const shapes=[
    (p:Paint)=>{for(let k=0;k<5;k++){const a=k*Math.PI*.4;p.add(Math.sin(a)*1.7,Math.cos(a)*1.7,0,1.7,1.7,1,'#ffd23f',true);p.add(Math.sin(a)*2.5,Math.cos(a)*2.5,0,.9,.9,.7,'#ffe58a',true)}
      p.add(0,0,0,3.2,3.2,1.8,'#ffd23f',true);for(const s of [-1,1])p.add(s*.55,.3,-.82,.34,.5,.2,'#2a2440',true);p.add(0,-.5,-.8,.9,.24,.2,'#e2503f',true)},
    (p:Paint)=>{p.add(0,-1.3,0,3.2,3.2,2.6,'#c98a55',true);p.add(0,-1.3,-.8,2,2.1,1.4,'#f3d3a4',true);p.add(0,1.2,0,2.7,2.5,2.4,'#c98a55',true)
      for(const s of [-1,1]){p.add(s*1.1,2.3,0,1,1,.7,'#c98a55',true);p.add(s*1.7,-.7,-.4,1.1,1.6,1,'#b97a48',true);p.add(s*1,-2.8,-.6,1.2,1.1,1.6,'#b97a48',true);p.add(s*.55,1.5,-1.05,.3,.42,.2,'#2a2440',true)}
      p.add(0,.85,-1.1,1.1,.8,.7,'#f3d3a4',true);p.add(0,1.05,-1.45,.4,.3,.25,'#2a2440',true)},
    (p:Paint)=>party.forEach((c,k)=>p.tube(Array.from({length:9},(_,j)=>{const a=-Math.PI/2+j*Math.PI/8;return [Math.sin(a)*2.5,Math.cos(a)*2.5,Math.cos(a)*2.5,c,0,0] as [number,number,number,string,number,number]}),{sides:4,steps:1,arc:[k*Math.PI/3,(k+1)*Math.PI/3]}))
  ]
  const floats=shapes.map((draw,k)=>{
    const p=shape();draw(p)
    for(const s of [-1,1])p.add(s*.6,-5.2,0,.04,5.4,.04,'#f4f4f4')
    const m=p.mesh();m.metadata=k
    return m
  })
  const dispose=cast(floats,stage.mask)
  let last=-1,from=0
  return together(paper,{dispose,step(seconds,z){
    const k=turn(seconds,3,16),t=(seconds-3)%16
    if(k!==last){last=k;from=z}
    floats.forEach((m,i)=>{
      m.setEnabled(k>=0&&t<13)
      const side=(i+k)%2?1:-1
      // Low enough to be seen under the score, and high enough to run beneath.
      m.position.set(side*(4.9+Math.sin(t*.6+i)*.5),6.6+Math.sin(t*1.3+i*2)*.35+Math.max(0,2-t)*4,from+58+i*26+t*7)
      m.rotation.y=Math.sin(t*.7+i)*.25
    })
  }})
}
export const rockets=turns(3,14,9,.6)
export function fireworks(stage:Stage):Show{
  const pairs=[['#ff5f8f','#ffd9e4'],['#ffd23f','#fff4c4'],['#5fd8ff','#e2f8ff'],['#8dff8a','#e8ffe0'],['#c58bff','#f0e0ff'],['#ff9b45','#ffe6c9']]
  const bursts=pairs.map(([color,tip],n)=>{
    const p=shape()
    // Points spread evenly over a ball, each with a tail towards the middle.
    for(let k=0;k<64;k++){
      const y=1-(k+.5)/32,r=Math.sqrt(1-y*y),a=k*2.4
      for(const [far,size,c] of [[1,.055,tip],[.86,.04,color],[.72,.028,color]] as [number,number,string][])bit(p,Math.cos(a)*r*far,y*far,Math.sin(a)*r*far,size+(n%2)*.01,c)
    }
    const m=p.mesh();m.material=stage.glow;m.applyFog=false
    return {m,last:-1,x:0,y:0,z:0}
  })
  const dispose=cast(bursts.map(b=>b.m),stage.mask)
  const life=2.7,rise=.55
  return {dispose,step(seconds,z){
    const now=rockets(seconds)
    bursts.forEach((b,i)=>{
      const clock=seconds+i*life/bursts.length,k=Math.floor(clock/life),t=clock-k*life
      if(k!==b.last){
        b.last=k
        const s=k*7+i*3
        b.x=[-6,5,-1,7,-8,2,-4][s%7];b.y=[11,15,20,13,22,10,17][(s+2)%7];b.z=z+72+s%5*7
      }
      const open=Math.max(0,(t-rise)/(life-rise)),size=t<rise?.25:.25+(6.2+i%3)*(1-(1-open)**3)
      b.m.setEnabled(now>0)
      b.m.visibility=now*(1-open**2.5)
      b.m.scaling.setAll(size)
      b.m.position.set(b.x,t<rise?b.y*smooth(t/rise):b.y-open*open*3,b.z)
    })
  }}
}
export const flight=turns(3,18,15,1)
export function balloons(stage:Stage):Show{
  const looks=[['#ff5f5f','#ffffff'],['#ffd23f','#ff8b38'],['#4fb7ff','#ffffff'],['#b678ff','#ffd23f'],['#53c97a','#fff2b0'],['#ff7fb4','#8f6bff']]
  const fleet=looks.map(([one,two])=>{
    const p=shape()
    for(let k=0;k<12;k++)p.tube([[0,.55,.55,k%2?one:two],[1.6,1.9,1.9],[3.6,2.9,2.9],[5.4,2.6,2.6],[6.6,1.4,1.4],[7,0,0]],{sides:2,arc:[k*Math.PI/6,(k+1)*Math.PI/6]})
    for(const x of [-.42,.42])for(const z of [-.42,.42])p.add(x,-.6,z,.05,1.4,.05,'#6b4a35')
    p.add(0,-1.6,0,1.15,.85,1.15,'#a9743f');p.add(0,-1.15,0,1.3,.16,1.3,'#7a4e2a');p.add(0,-.4,0,.3,.5,.3,'#ffb13b',true)
    for(const x of [-.25,.28]){p.add(x,-.95,0,.34,.6,.34,x<0?'#3f6eb8':'#e0533f',true);p.add(x,-.6,0,.3,.3,.3,'#e9b48c',true)}
    return p.mesh()
  })
  const dispose=cast(fleet,stage.mask)
  let last=-1,from=0
  return {dispose,step(seconds,z){
    const k=turn(seconds,3,18),t=(seconds-3)%18
    if(k!==last){last=k;from=z}
    fleet.forEach((m,i)=>{
      const lift=Math.max(0,t-i*.8),side=(i+k)%2?1:-1
      m.setEnabled(k>=0&&lift>0&&t<16)
      m.position.set(side*(11+(i*5)%9),-7+Math.min(19,lift*3)+Math.sin(t+i)*.3,from+62+i*21+t*4.5)
      m.rotation.y=t*.12+i
    })
  }}
}
// Rain in streaks, and a bolt of lightning at the end of the street.
export function storm(stage:Stage):Show{
  const rain=falling(stage,rainfall,24,.1,420,(p,x,y,z)=>p.add(x,y,z,.014,.8,.014,'#cfe4f7'),true)
  const p=shape();let x=0,y=30
  for(let k=0;k<9;k++){
    const to=x+[1.9,-1.2,2.1,-2.4,1.5,-1.8,2.3,-1.4,.9][k],steps=9
    for(let j=0;j<steps;j++)p.add(x+(to-x)*j/steps,y-j*.38,0,.55-k*.04,.6,.2,'#fff7c9')
    if(k===3||k===5)for(let j=0;j<12;j++)p.add(x+(k===3?-1:1)*j*.3,y-j*.42,0,.26,.5,.2,'#fff7c9')
    x=to;y-=3.4
  }
  const bolt=p.mesh();bolt.material=stage.glow;bolt.applyFog=false
  const dispose=cast([bolt],stage.mask)
  let last=-1
  return together(rain,{dispose,step(seconds,z){
    const now=lightning(seconds),k=turn(seconds,4,9)
    bolt.setEnabled(now>.05);bolt.visibility=Math.min(1,now*1.6)
    if(k!==last){last=k;bolt.position.set(k%2?-4:3,0,z+105)}
  }})
}
export const express=turns(4,14,6,.3)
export function train(stage:Stage):Show{
  const p=shape(),red='#c22f36',dark='#262a38',brass='#f0b93a',cream='#fbeecb'
  const wheels=(z:number,size:number)=>{for(const s of [-1,1]){p.add(s*1.02,size/2+.28,z,.2,size,size,dark,true);p.add(s*1.13,size/2+.28,z,.08,size*.45,size*.45,brass,true)}}
  // The engine points up the road, so its front is at the far end.
  p.tube([[-1.2,1.12,1.12,red,0,2.35],[4.8,1.12,1.12,dark,0,2.35],[5.5,1.12,1.12,undefined,0,2.35],[5.7,.9,.9,brass,0,2.35],[5.75,0,0,undefined,0,2.35]],{along:'z',sides:18,steps:1})
  for(const z of [.6,2.8])p.tube([[z,1.17,1.17,brass,0,2.35],[z+.18,1.17,1.17,undefined,0,2.35]],{along:'z',sides:18,steps:1})
  p.add(0,1.05,1.6,2.1,.35,8.6,dark);p.add(0,2.7,-2.5,2.5,3,2.6,red);p.add(0,4.3,-2.5,2.9,.25,3.1,dark)
  for(const s of [-1,1])p.add(s*1.27,3.2,-2.4,.06,1.1,1.4,'#ffe3a0')
  p.tube([[3.3,.32,.32,dark,0,4.4],[4.3,.36,.36,undefined,0,4.4],[4.5,.58,.58,brass,0,4.4],[4.75,.5,.5,undefined,0,4.4]],{sides:14,steps:1});p.add(0,3.6,1.9,.9,.9,.9,brass,true)
  p.add(0,.75,5.8,2.4,.4,.4,red);for(const z of [.2,2,3.8])wheels(z,1.5);wheels(5,.9);wheels(-2.6,1)
  p.add(0,2.1,-6,2.4,2,3.4,red);p.add(0,3.15,-6,2,.5,3,dark);wheels(-6.9,1);wheels(-5.1,1)
  for(let k=0;k<4;k++){
    const z=-13.6-k*11.4
    p.add(0,2.5,z,2.5,2.7,10.6,red);p.add(0,3,z,2.56,1.35,10.62,cream);p.add(0,4,z,2.7,.35,10.8,dark)
    for(let j=-4;j<=4;j+=1.6)for(const s of [-1,1])p.add(s*1.3,3.05,z+j,.05,.95,1.1,'#7fb7d6')
    for(const d of [-3.6,-2.4,2.4,3.6])wheels(z+d,.9)
  }
  const engine=p.mesh(),puffs=Array.from({length:7},(_,k)=>{
    const c=shape();for(const [x,y,z,w] of [[0,0,0,2],[.7,.3,.5,1.5],[-.7,.2,-.4,1.6],[.1,.7,-.1,1.4]])c.add(x,y,z,w,w*.85,w,'#ffffff',true)
    const m=c.mesh();m.metadata=k
    return m
  })
  const dispose=cast([engine,...puffs],stage.mask)
  let last=-1,from=0
  return {dispose,step(seconds,z){
    const k=turn(seconds,4,14),t=(seconds-4)%14,on=k>=0&&t<6
    if(k!==last){last=k;from=z}
    const at=from-46+t*42
    engine.setEnabled(on);engine.position.set(trackX,0,at)
    puffs.forEach((m,i)=>{
      const age=(t*1.6+i/7)%1,born=t-age/1.6*2
      m.setEnabled(on&&born>0);m.visibility=(1-age)*.85
      m.scaling.setAll(.5+age*1.5)
      m.position.set(trackX+Math.sin(i*2)*.4,5.2+age*4,from-46+born*42+4.4)
    })
  }}
}
// The moon hangs at the end of the street all night.
export function moon(stage:Stage):Show{
  const p=shape();p.add(0,0,0,9,9,1,'#fff6d8',true)
  for(const [x,y,w] of [[-1.6,1.2,1.7],[1.4,-.6,2.1],[-.6,-2,1.2],[1.6,2.1,1]])p.add(x,y,-.44,w,w,.3,'#eadfb8',true)
  const m=p.mesh();m.material=stage.glow;m.applyFog=false
  return {dispose:cast([m],stage.mask),step:(_,z)=>{m.position.set(3.2,19,z+150)}}
}
