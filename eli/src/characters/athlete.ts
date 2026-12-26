import {stumble} from '../animation/feedback'
import {leg} from '../animation/gait'
import {digits,shape,type Ring} from '../world/models'
import {face,type Look,type Mood} from './face'

export type Style=Look&{kit:string,trim:string,shorts:string,sock:string,shoe:string,sole:string,accent:string,
  hairdo:(paint:ReturnType<typeof shape>,style:Style)=>void}
const thigh=.5,shin=.49,ankle=.1,toe=.2,ivory='#fbfcff',ink='#141a2b'
const mixed=(a:number,b:number,t:number)=>a+(b-a)*t

function torso(style:Style,bib:number){
  const b=shape()
  b.tube([
    [-.075,.168,.124,style.trim],[-.055,.174,.13,style.kit],[0,.168,.124],[.09,.158,.114],[.2,.182,.126],[.31,.216,.139],[.39,.234,.139],
    [.445,.236,.126],[.49,.205,.11],[.525,.15,.098],[.55,.104,.088,style.trim],[.566,.088,.082,style.skin],[.595,.074,.076],
    [.65,.07,.072],[.7,.068,.07]
  ],{sides:22})
  for(const s of [-1,1]){
    // A slash of trim down each side, then the race number front and back.
    b.tube([[-.03,.012,.05,style.trim,s*.152],[.12,.014,.05,undefined,s*.152],[.3,.016,.056,undefined,s*.196],[.42,.004,.03,undefined,s*.216]],{sides:10})
    // The number wraps around the chest.
    const middle=s>0?0:Math.PI
    b.tube([[.165,.188,.131,ivory],[.25,.206,.139],[.325,.23,.146,style.accent],[.352,.236,.147]],{sides:10,arc:[middle-.6,middle+.6]})
    digits(b.add,bib,.243,s*.142,.92,ink,false)
  }
  return b.mesh()
}
function hips(style:Style){
  const b=shape()
  b.tube([[-.14,0,0,style.shorts],[-.125,.09,.08],[-.07,.156,.12],[-.02,.168,.123],[.03,.158,.114],[.08,.14,.1]],{sides:22})
  return b.mesh()
}
function arm(style:Style,s:number){
  const a=shape(),f=shape()
  a.tube([[.052,0,0,style.kit,-s*.02],[.044,.04,.042,undefined,-s*.018],[.012,.062,.066,undefined,-s*.006],[-.05,.065,.069],[-.115,.062,.065,style.trim],[-.135,.061,.063,style.skin],
    [-.16,.05,.053],[-.23,.047,.05],[-.29,.042,.044],[-.325,.03,.032],[-.34,0,0]],{sides:14})
  f.tube([[.035,0,0,style.skin],[.02,.032,.034],[-.02,.044,.046],[-.08,.046,.047],[-.16,.037,.038],[-.205,.031,.032,style.accent],
    [-.245,.03,.032,style.skin],[-.262,.026,.03],[-.29,.03,.042],[-.325,.031,.048],[-.36,.027,.042],[-.38,0,0]],{sides:14})
  // Fingers curl into a loose fist, thumb on top.
  for(let j=0;j<4;j++)f.add(-s*.018,-.366+j*.002,.03-j*.021,.045,.036,.022,style.skin,true)
  f.add(-s*.026,-.318,.044,.024,.062,.026,style.skin,true)
  return [a.mesh(),f.mesh()]
}
function legs(style:Style,s:number){
  const a=shape(),f=shape(),o=shape()
  a.tube([[.07,0,0,style.shorts],[.05,.06,.07],[0,.098,.112],[-.1,.104,.113],[-.2,.1,.106,style.trim],[-.225,.1,.106,style.skin],
    [-.226,.078,.084],[-.3,.071,.077],[-.4,.059,.064],[-.47,.054,.06],[-.52,.045,.05],[-.548,0,0]],{sides:16})
  a.tube([[.02,.008,.045,style.trim,s*.098],[-.1,.01,.05,undefined,s*.103],[-.2,.01,.05,undefined,s*.1]],{sides:8})
  f.tube([[.045,0,0,style.skin,0,.004],[.025,.043,.045],[-.03,.054,.058,undefined,0,-.002],[-.11,.06,.069,undefined,0,-.014],
    [-.2,.054,.061,undefined,0,-.012],[-.29,.041,.044,undefined,0,-.004],[-.34,.038,.041,style.accent],[-.352,.041,.044,style.sock],[-.43,.037,.04],[-.5,.039,.045],[-.52,0,0]],{sides:14})
  const side:Parameters<typeof o.tube>[1]={along:'z',sides:18,square:2.6}
  // Sole, then a sculpted upper that is low at the toe and hugs the ankle.
  o.tube([[-.115,0,0,style.sole,0,-.066],[-.108,.036,.02,undefined,0,-.066],[-.05,.05,.03,undefined,0,-.072],[.04,.048,.026,undefined,0,-.077],
    [.13,.057,.024,undefined,0,-.078],[.2,.046,.02,undefined,0,-.07],[.236,.02,.012,undefined,0,-.06],[.242,0,0,undefined,0,-.058]],side)
  o.tube([[-.1,0,0,style.shoe,0,-.02],[-.094,.032,.05,undefined,0,-.012],[-.05,.045,.066,undefined,0,-.004],[.01,.046,.062,undefined,0,-.012],
    [.07,.048,.046,undefined,0,-.03],[.13,.052,.034,undefined,0,-.046],[.19,.042,.026,undefined,0,-.052],[.226,.018,.014,undefined,0,-.054],[.232,0,0,undefined,0,-.054]],{...side,square:2.2})
  o.tube([[.045,.047,.05,style.sock],[.03,.044,.05]],{sides:14})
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
  head.parent=chest;head.position.set(0,.632,.016);head.scaling.setAll(1.1)
  const paint=shape();style.hairdo(paint,style)
  const hair=paint.mesh();hair.parent=head
  if(crown){crown.parent=head;crown.position.set(0,.375,-.014);crown.scaling.setAll(.6)}
  const arms=[-1,1].map(s=>{
    const [upper,lower]=arm(style,s)
    upper.parent=chest;upper.position.set(s*.25,.43,-.004)
    lower.parent=upper;lower.position.y=-.3
    return {upper,lower,s}
  })
  const feet=[-1,1].map(s=>{
    const [upper,lower,foot]=legs(style,s)
    upper.parent=root;upper.position.set(s*.092,-.05,0)
    lower.parent=upper;lower.position.y=-thigh
    foot.parent=lower;foot.position.y=-shin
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
  return {root,head,portrait:{far:1.32,middle:.24},pose,react}
}
