import {stumble} from '../animation/feedback'
import {leg} from '../animation/gait'
import {digits,shape,type Ring} from '../world/models'
import {face,type Look,type Mood} from './face'

export type Style=Look&{kit:string,trim:string,shorts:string,sock:string,shoe:string,sole:string,accent:string,
  // Arms, legs and hands match the skin unless they have their own colour. Robots also show their joints.
  arm?:string,leg?:string,hand?:string,joint?:string,
  // Anything that swings as they run: a ponytail, a bushy tail or a cape.
  tail?:{on:'head'|'chest'|'hips',at:[number,number,number],draw:(paint:Paint)=>void},
  // Height and size of the crown, so it clears the ears or hair.
  crown?:[number,number],
  headwear:(paint:Paint,style:Style)=>void}
type Paint=ReturnType<typeof shape>
const thigh=.44,shin=.43,ankle=.1,toe=.2,ivory='#fbfcff',ink='#141a2b'
// Limbs are drawn at one size, then made shorter or chunkier here.
const sized=(rings:Ring[],long:number,wide:number)=>rings.map(([at,w,d,color,x=0,z=0]):Ring=>[at*long,w*wide,d*wide,color,x*wide,z*wide])
const legLong=.88,legWide=1.26,armWide=1.3
const mixed=(a:number,b:number,t:number)=>a+(b-a)*t

function torso(style:Style,bib:number){
  const b=shape()
  b.tube([
    [-.075,.2,.164,style.trim],[-.055,.212,.178,style.kit,0,.004],[0,.232,.2,undefined,0,.012],[.09,.24,.21,undefined,0,.016],[.2,.236,.196,undefined,0,.01],[.31,.242,.178],[.39,.254,.166],
    [.445,.25,.15],[.49,.218,.132],[.525,.165,.118],[.55,.12,.106,style.trim],[.566,.104,.098,style.arm??style.skin],[.595,.09,.09],
    [.65,.086,.086],[.7,.084,.084]
  ],{sides:22})
  for(const s of [-1,1]){
    // A slash of trim down each side, then the race number front and back.
    b.tube([[-.045,.01,.05,style.trim,s*.208],[0,.012,.054,undefined,s*.224],[.09,.012,.056,undefined,s*.233],[.25,.012,.054,undefined,s*.23],[.4,.004,.03,undefined,s*.244]],{sides:10})
    // The number wraps around the chest.
    const middle=s>0?0:Math.PI
    b.tube([[.165,.244,.21,ivory,0,s>0?.014:.012],[.25,.246,.196,undefined,0,.006],[.325,.25,.183,style.accent],[.352,.254,.178]],{sides:10,arc:[middle-.6,middle+.6]})
    digits(b.add,bib,.243,s>0?.196:-.182,.92,ink,s>0?.27:.12)
  }
  return b.mesh()
}
function hips(style:Style){
  const b=shape()
  b.tube([[-.15,0,0,style.shorts],[-.13,.11,.1],[-.07,.194,.158],[-.02,.206,.166],[.03,.2,.16],[.08,.18,.14]],{sides:22})
  return b.mesh()
}
function arm(style:Style,s:number){
  const skin=style.arm??style.skin,hand=style.hand??skin
  const a=shape(),f=shape()
  a.tube(sized([[.052,0,0,style.kit,-s*.02],[.044,.04,.042,undefined,-s*.018],[.012,.062,.066,undefined,-s*.006],[-.05,.065,.069],[-.115,.062,.065,style.trim],[-.135,.061,.063,skin],
    [-.16,.05,.053],[-.23,.047,.05],[-.29,.042,.044],[-.325,.03,.032],[-.34,0,0]],1,armWide),{sides:14})
  f.tube(sized([[.035,0,0,skin],[.02,.032,.034],[-.02,.044,.046],[-.08,.046,.047],[-.16,.037,.038],[-.205,.031,.032,style.accent],
    [-.245,.03,.032,hand],[-.262,.026,.03],[-.29,.03,.042],[-.325,.031,.048],[-.36,.027,.042],[-.38,0,0]],1,armWide*.98),{sides:14})
  // Fingers curl into a loose fist, thumb on top.
  for(let j=0;j<4;j++)f.add(-s*.018,-.366+j*.002,.03-j*.021,.045,.036,.022,hand,true)
  f.add(-s*.026,-.318,.044,.024,.062,.026,hand,true)
  if(style.joint)f.add(0,0,0,.132,.132,.138,style.joint,true)
  return [a.mesh(),f.mesh()]
}
function legs(style:Style,s:number){
  const skin=style.leg??style.skin
  const a=shape(),f=shape(),o=shape()
  a.tube(sized([[.07,0,0,style.shorts],[.05,.06,.07],[0,.098,.112],[-.1,.104,.113],[-.2,.1,.106,style.trim],[-.225,.1,.106,skin],
    [-.226,.078,.084],[-.3,.071,.077],[-.4,.059,.064],[-.47,.054,.06],[-.52,.045,.05],[-.548,0,0]],legLong,legWide),{sides:16})
  a.tube(sized([[.03,0,0,style.trim,s*.088],[-.02,.006,.034,undefined,s*.096],[-.1,.007,.04,undefined,s*.1],[-.2,.006,.044,undefined,s*.097]],legLong,legWide),{sides:8})
  f.tube(sized([[.045,0,0,skin,0,.004],[.025,.043,.045],[-.03,.054,.058,undefined,0,-.002],[-.11,.06,.069,undefined,0,-.014],
    [-.2,.054,.061,undefined,0,-.012],[-.29,.041,.044,undefined,0,-.004],[-.34,.038,.041,style.accent],[-.352,.041,.044,style.sock],[-.43,.037,.04],[-.5,.039,.045],[-.52,0,0]],legLong,legWide),{sides:14})
  if(style.joint)f.add(0,0,.004,.156,.15,.166,style.joint,true)
  const side:Parameters<typeof o.tube>[1]={along:'z',sides:18,square:2.6}
  // Sole, then a sculpted upper that is low at the toe and hugs the ankle.
  o.tube([[-.115,0,0,style.sole,0,-.066],[-.108,.036,.02,undefined,0,-.066],[-.05,.05,.03,undefined,0,-.072],[.04,.048,.026,undefined,0,-.077],
    [.13,.057,.024,undefined,0,-.078],[.2,.046,.02,undefined,0,-.07],[.236,.02,.012,undefined,0,-.06],[.242,0,0,undefined,0,-.058]],side)
  o.tube([[-.1,0,0,style.shoe,0,-.02],[-.094,.032,.05,undefined,0,-.012],[-.05,.045,.066,undefined,0,-.004],[.01,.046,.062,undefined,0,-.012],
    [.07,.048,.046,undefined,0,-.03],[.13,.052,.034,undefined,0,-.046],[.19,.042,.026,undefined,0,-.052],[.226,.018,.014,undefined,0,-.054],[.232,0,0,undefined,0,-.054]],{...side,square:2.2})
  o.tube([[.05,.052,.056,style.sock],[.03,.05,.056]],{sides:14})

  for(const w of [-1,1]){
    o.tube([[-.075,0,0,style.accent,w*.04,.012],[-.04,.006,.012,undefined,w*.045,-.004],[.02,.007,.014,undefined,w*.047,-.026],
      [.08,.006,.009,undefined,w*.049,-.04],[.12,0,0,undefined,w*.05,-.046]],{along:'z',sides:8})
  }
  for(let j=0;j<4;j++)o.add(0,.034-j*.0165,.05+j*.023,.056,.011,.012,ivory,true)
  o.add(0,.03,-.092,.032,.07,.02,style.accent,true)
  return [a.mesh(),f.mesh(),o.mesh()]
}

export type Motion={mood:Mood,sprint:boolean,cheer:boolean,dt:number}
const resting:Motion={mood:'calm',sprint:false,cheer:false,dt:1/60}

export function athlete(style:Style,bib:number,crown?:ReturnType<ReturnType<typeof shape>['mesh']>){
  const root=hips(style),chest=torso(style,bib),{head,feel}=face(style)
  chest.parent=root;chest.position.y=.075
  head.parent=chest;head.position.set(0,.585,.024);head.scaling.setAll(1.27)
  const paint=shape();style.headwear(paint,style)
  paint.mesh().parent=head
  const hanging=shape();style.tail?.draw(hanging)
  const tail=style.tail&&hanging.mesh()
  // Hair flies back freely, a cape lifts a little, and a bushy tail mostly swishes from side to side.
  const [flow,sway]={head:[1,1],chest:[.42,.3],hips:[-.35,1.3]}[style.tail?.on??'head']
  if(tail&&style.tail){tail.parent={head,chest,hips:root}[style.tail.on];tail.position.set(...style.tail.at)}
  if(crown){
    const [high,size]=style.crown??[.375,.6]
    crown.parent=head;crown.position.set(0,high,-.014);crown.scaling.setAll(size)
  }
  const arms=[-1,1].map(s=>{
    const [upper,lower]=arm(style,s)
    upper.parent=chest;upper.position.set(s*.268,.42,-.004)
    lower.parent=upper;lower.position.y=-.3
    return {upper,lower,s}
  })
  const feet=[-1,1].map(s=>{
    const [upper,lower,foot]=legs(style,s)
    upper.parent=root;upper.position.set(s*.112,-.05,0)
    lower.parent=upper;lower.position.y=-thigh
    foot.parent=lower;foot.position.y=-shin;foot.scaling.set(1.2,1,1.08)
    return {upper,lower,foot,s}
  })
  let effort=0,joy=0,tiredness=0,clock=0
  // Bend one leg. The foot angle is against the ground, so take off everything above it.
  function bend(l:typeof feet[number],hip:number,knee:number,foot:number,pitch:number){
    l.upper.rotation.x=-hip-pitch
    l.lower.rotation.x=knee
    l.foot.rotation.x=foot+hip-knee
    // How far below the hip joint this foot reaches, down on its toes if the heel is up.
    return thigh*Math.cos(hip)+shin*Math.cos(knee-hip)+ankle*Math.cos(foot)+toe*Math.sin(Math.max(0,foot))
  }
  function pose(t:number,slide:boolean,height:number,lean=0,rest=false,motion:Motion=resting){
    const {mood,sprint,cheer,dt}=motion,ease=1-Math.exp(-7*dt)
    clock+=dt
    effort+=(Number(sprint)-effort)*ease
    joy+=(Number(cheer)-joy)*ease
    tiredness+=(Number(mood==='tired')-tiredness)*ease
    feel(mood,dt)
    const air=Math.min(1,height/1.1),smooth=air*air*(3-2*air)
    const stride=t/(Math.PI*2),breath=Math.sin(clock*(2.1+3*tiredness))
    root.rotation.z=0;chest.rotation.set(0,0,0);head.rotation.set(0,0,0)
    let reach=0,pitch=0
    if(slide){
      // Skid like a baseball player: lean back, one leg out in front, one tucked, a hand trailing.
      pitch=-.72
      feet.forEach((l,i)=>bend(l,i?1.32:1.02,i?.12:1.72,i?-.5:.5,pitch))
      root.rotation.z=.14
      reach=.36
      chest.rotation.x=.3;head.rotation.x=.36
      arms.forEach(({upper,lower,s})=>{
        upper.rotation.set(s<0?.75:-.7,0,s*(s<0?.62:.5));lower.rotation.set(s<0?-.25:-.7,0,0)
      })
    }else if(rest){
      const slump=tiredness*(1-joy)
      const jump=joy*Math.abs(Math.sin(clock*5.4))
      pitch=.02+slump*.34
      reach=Math.max(...feet.map(l=>bend(l,.03+slump*.3-joy*.05+l.s*.05,.07+slump*.34+joy*.34*(1-jump),joy*jump*.7,pitch)))
      feet.forEach(l=>l.upper.rotation.z=l.s*(.07+joy*.1))
      reach+=.05+.17*jump
      root.rotation.z=.018*Math.sin(clock*1.3)*(1-joy)
      chest.rotation.x=.02*breath*(1+slump*2)
      head.rotation.set(-.04-slump*.1-joy*.18,.1*Math.sin(clock*.8),-root.rotation.z)
      arms.forEach(({upper,lower,s})=>{
        const wave=Math.sin(clock*10.8+s)
        // Hanging loose, hands on knees when puffed, or both fists in the air.
        upper.rotation.set(mixed(mixed(.04+.02*breath,-.62,slump),-2.75+wave*.12,joy),0,s*mixed(mixed(.13,.1,slump),.42,joy))
        lower.rotation.set(mixed(mixed(-.22,-.16,slump),-.4-wave*.25,joy),0,0)
      })
    }else{
      const land=1-smooth
      pitch=(.1+.13*effort)*land+.2*smooth
      const reaches=feet.map((l,i)=>{
        const run=leg(stride+i*.5,effort)
        // In the air the front knee drives up and the back leg trails, as over a hurdle.
        const front=i===1
        return bend(l,mixed(run.hip,front?1.45:-.35,smooth),mixed(run.knee,front?.95:1.15,smooth),mixed(run.foot,front?.1:.9,smooth),pitch)
      })
      const flight=(.035+.05*effort)*Math.max(0,-Math.cos(stride*Math.PI*4+.5))
      reach=Math.max(...reaches)*land+smooth*(thigh+shin+ankle)*.94+flight*land+.05
      const swing=Math.sin(stride*Math.PI*2-.3)
      root.rotation.y-=swing*(.1+.09*effort)*land
      chest.rotation.y=swing*(.26+.16*effort)*land
      root.rotation.z=.03*Math.cos(stride*Math.PI*2)*land
      head.rotation.set(-pitch*.72+.02*Math.sin(stride*Math.PI*4),-swing*(.16+.07*effort)*land,0)
      arms.forEach(({upper,lower,s})=>{
        const drive=swing*s*(.52+.42*effort)*land
        upper.rotation.set(-pitch*.6-.02+drive-smooth*(s<0?1.5:-.5),0,s*(.13+.5*smooth))
        lower.rotation.set(-1.5+drive*.45+smooth*.5,0,-s*.12)
      })
    }
    root.rotation.x=pitch
    if(tail){
      const moving=slide||rest?0:1
      tail.rotation.set(flow*((.22+.4*effort)*moving+.5*smooth+joy*.2)+.09*Math.sin(stride*Math.PI*4)*moving,
        sway*(.24*Math.sin(stride*Math.PI*2)*moving+.1*Math.sin(clock*1.7)*(1-moving)-lean*.35),0)
    }
    // Tip into the turn from the ankles up, and look where the feet are heading.
    root.rotation.z-=lean*.3
    root.rotation.y+=lean*.42
    chest.rotation.y+=lean*.1
    head.rotation.y+=lean*.24
    head.rotation.z+=lean*.16
    root.position.y=reach+height
  }
  // A bump lifts the hips, then the body folds over a bent leg and the arms windmill for balance.
  function react(remaining:number){
    const {hop,brace,bend:fold,balance,sway}=stumble(remaining)
    root.position.y+=.3*hop-.12*fold
    root.position.z-=.3*brace
    root.position.x+=.14*sway
    root.rotation.x+=.5*fold-.42*brace
    root.rotation.z+=.24*sway
    head.rotation.x-=.3*fold-.12*brace
    for(const {upper,lower,s} of arms){
      upper.rotation.z+=s*(1.05*brace+.85*balance)
      upper.rotation.x+=s*.8*balance*Math.cos(remaining*13)
      lower.rotation.x+=.8*balance
    }
    for(const {upper,lower} of feet){
      upper.rotation.x-=.4*hop+.3*fold
      lower.rotation.x+=.6*hop+.55*fold
    }
  }
  return {root,head,portrait:{far:1.5,middle:.24},pose,react}
}
