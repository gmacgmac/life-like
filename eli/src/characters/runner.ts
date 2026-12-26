import {stumble} from '../animation/feedback'
import {shape} from '../world/models'
import {colors,championHero} from '../gameplay/race'

const inkDark='#142038',ivory='#fff9eb',rubberDark='#243049',lemon='#ffe244'

function face(i:number,skin:string,c:string){
  const ink=inkDark
  const head=shape()
  const oval=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>
    head.add(x,y,z,w,h,d,color,true)
  const champion=i===championHero
  const human=i<2||champion,bot=i===4||i===5,animal=i===2||i===3
  const hair=champion?'#d68c00':i?'#251e36':'#442131'
  oval(0,0,0,.74,.75,.7,skin)
  for(const s of [-1,1]){
    if(human){
      oval(.355*s,-.039,0,.13,.18,.11,skin)
      oval(.37*s,-.038,.036,.065,.105,.052,'#cf7256')
      oval(.29*s,.112,-.08,.155,.32,.39,hair)
    }else if(animal){
      oval(s*.268,.27,-.035,.245,i===2?.39:.245,.2,i===2?c:ink)
      oval(s*.268,.293,.037,.132,i===2?.24:.125,.08,'#e58672')
      oval(s*.145,-.012,.302,.224,.235,.078,i===2?ivory:ink)
      oval(s*.089,-.126,.314,.24,.198,.153,ivory)
    }else if(bot){
      oval(s*.342,0,0,.237,.325,.315,ink)
      oval(s*.413,0,0,.135,.253,.259,c)
      oval(s*.466,0,0,.048,.145,.16,ivory)
    }else{
      oval(s*.292,.251,0,.142,.34,.142,i===6?'#268753':'#6732ad')
      oval(s*.303,.433,0,.164,.163,.16,lemon)
      oval(s*.305,.16,.146,.072,.085,.092,ivory)
    }
  }
  if(human){
    oval(0,.093,-.155,.755,.626,.5,hair)
    if(i===0){
      // A dome, contrasting trim and a curved peak form a single cap.
      oval(0,.229,-.023,.827,.49,.807,c)
      oval(0,.164,.005,.835,.114,.806,'#b3221d')
      oval(0,.164,.299,.768,.071,.513,c)
      oval(0,.465,-.024,.094,.056,.094,ivory)
      oval(0,.29,.368,.141,.136,.03,ivory)
      oval(0,.295,.384,.071,.071,.02,c)
      oval(0,.164,-.395,.231,.073,.049,ink)
    }else if(champion){
      oval(0,.237,0,.809,.361,.745,hair)
      oval(0,.185,0,.83,.1,.761,ivory)
    }else{
      oval(0,.237,0,.809,.361,.745,hair)
      oval(0,.185,0,.83,.13,.761,c)
      oval(0,.41,-.243,.39,.387,.41,hair)
      for(let k=-2;k<=2;k++)oval(k*.115,.18+.015*k,.233,.203,.196,.184,hair)
    }
  }else if(bot){
    oval(0,.03,.145,.754,.56,.541,ink)
    oval(0,.394,0,.081,.212,.081,ink)
    oval(0,.516,0,.139,.139,.139,lemon)
    oval(0,0,-.308,.406,.179,.124,ink)
    for(const x of [-.09,0,.09])oval(x,0,-.367,.046,.079,.025,'#80ffff')
  }
  for(const s of [-1,1]){
    const x=.136*s
    if(bot){
      oval(x,.02,.397,.077,.168,.043,'#78ffff')
      continue
    }
    const z=animal?.356:.325
    oval(x,-.009,z,.136,.176,.071,ivory)
    oval(x,-.005,z+.027,.097,.144,.054,ink)
    oval(x-.015,.028,z+.052,.034,.042,.02,'#ffffff')
    oval(x,.089,.321,.126,.027,.04,human?hair:ink)
  }
  if(!bot){
    oval(0,-.091,animal?.393:.346,.107,.071,.068,animal?ink:skin)
    for(let j=-5;j<=5;j++){
      const x=j*.019
      oval(x,-.188+x*x*3,(animal?.382:.306)-x*x*.6,.032,.026,.027,ink)
    }
  }
  return head.mesh()
}

// Sits above every runner's hair, cap or ears.
function crown(){
  const {add,mesh}=shape()
  const points=10
  for(let k=0;k<points;k++){
    const a=k/points*Math.PI*2,x=Math.sin(a)*.3,z=Math.cos(a)*.3
    add(x,.05,z,.24,.15,.24,'#ffc814',true)
    add(x,.16,z,.14,.27,.14,'#ffdf3d',true)
    add(x,.3,z,.085,.085,.085,k%2?'#ff3b5c':'#fff6c9',true)
  }
  return mesh()
}

export function hero(i:number,bib=1,crowned=false){
  const champion=i===championHero
  const ink=champion?'#e09a08':inkDark,rubber=champion?'#f0ad12':rubberDark
  const c=champion?'#ffc21c':colors[i],skin=['#d57d50','#ffb686',c,ivory,c,c,c,c,'#ffd766'][i]
  const accent=['#ffcf30','#68ffff',ink,'#00b98b',lemon,'#ff998e',ink,'#732dc1',ivory][i]
  const b=shape()
  b.add(0,0,0,.54,.321,.399,ink,true)
  b.add(0,.291,0,.596,.74,.445,c,true)
  b.add(0,.477,0,.678,.344,.426,c,true)
  b.add(0,.089,0,.537,.095,.398,accent,true)
  b.add(0,.651,0,.247,.264,.243,skin,true)
  b.add(0,.61,0,.381,.107,.33,ink,true)
  for(const s of [-1,1]){
    b.add(s*.225,.31,0,.098,.51,.268,accent,true)
    // Reflective race bib on the front and back of the singlet.
    b.add(0,.372,s*.204,.31,.304,.081,ivory,true)
    const digits=String(bib)
    const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
    for(const [k,digit] of [...digits].entries()){
      const x=(k-(digits.length-1)/2)*.101
      for(const bar of segments[Number(digit)]){
        const flat='agd'.includes(bar)
        const dx=flat?0:'bc'.includes(bar)?.032:-.032
        const dy=flat?(1-'agd'.indexOf(bar))*.069:'bf'.includes(bar)?.034:-.034
        b.add(-s*(x+dx),.372+dy,s*.244,flat?.081:.022,flat?.021:.081,.012,inkDark)
      }
    }
  }
  const root=b.mesh(),head=face(i,skin,c)
  head.parent=root
  head.position.set(0,.985,.024)
  if(crowned){
    const gold=crown()
    gold.parent=head;gold.position.y=.4
  }
  const limbs=[-1,1,-1,1].map((s,j)=>{
    const arm=j>1,a=shape(),f=shape()
    if(arm){
      a.add(0,-.15,0,.177,.438,.18,skin,true)
      a.add(0,-.047,0,.228,.315,.239,c,true)
      a.add(0,-.15,0,.205,.06,.211,accent,true)
      f.add(0,-.149,0,.157,.379,.16,skin,true)
      f.add(0,-.24,0,.162,.092,.167,ink,true)
      f.add(0,-.345,0,.179,.212,.19,skin,true)
      f.add(-s*.063,-.32,.055,.088,.131,.086,skin,true)
    }else{
      a.add(0,-.199,0,.224,.563,.249,ink,true)
      a.add(0,-.099,0,.265,.391,.305,rubber,true)
      a.add(s*.118,-.11,0,.036,.25,.073,c,true)
      f.add(0,-.161,0,.18,.453,.198,ink,true)
      f.add(0,-.313,0,.16,.226,.164,ivory,true)
      f.add(0,-.249,0,.168,.048,.171,c,true)
    }
    const upper=a.mesh(),lower=f.mesh()
    upper.parent=root;upper.position.set(s*(arm?.348:.145),arm?.492:0,0)
    lower.parent=upper;lower.position.y=arm?-.317:-.409
    if(arm)return {upper,lower,s,arm}
    const shoe=shape(),o=shoe.add
    o(0,-.087,.077,.247,.089,.481,rubber,true)
    o(0,-.056,.078,.255,.103,.496,ivory,true)
    o(0,.006,.136,.235,.151,.348,c,true)
    o(0,.045,-.004,.223,.214,.255,c,true)
    o(0,.033,-.101,.199,.125,.099,accent,true)
    for(const z of [.066,.113,.16])o(0,.107-z*.245,z,.153,.029,.026,ivory,true)
    for(const side of [-1,1])o(side*.107,.012,.096,.027,.048,.174,ivory,true)
    for(const z of [-.045,.043,.131,.219])o(0,-.119,z,.169,.028,.048,accent,true)
    const foot=shoe.mesh()
    foot.parent=lower;foot.position.y=-.401
    return {upper,lower,s,arm,foot}
  })
  function react(remaining:number){
    const {hop,brace,bend,balance,sway}=stumble(remaining)
    // Root is at the hips. Recoil towards the camera, then catch the body over a bent leg.
    root.position.y+=.32*hop-.155*bend
    root.position.z-=.34*brace
    root.position.x+=.14*sway
    root.rotation.x+=.45*brace-.59*bend
    root.rotation.z+=.21*sway
    head.rotation.x+=.19*brace+.29*bend
    head.rotation.z-=.12*sway
    for(const {upper,lower,foot,arm,s} of limbs){
      if(arm){
        upper.rotation.z+=s*(.92*brace+.7*balance)
        upper.rotation.x+=s*.75*balance-.78*bend
        lower.rotation.x+=.66*balance
      }else if(foot){
        const knee=.81*hop+.95*bend
        const hip=-.54*hop-.45*brace+.09*bend+s*.38*sway
        upper.rotation.x+=hip
        lower.rotation.x+=knee
        foot.rotation.x-=hip+knee+.45*brace-.59*bend
      }
    }
  }
  return {root,react,pose(t:number,slide:boolean,height:number,lean=0,rest=false){
    const lift=Math.min(1,height*.73)
    const stride=rest||slide?0:1-lift
    const pitch=slide?.57:-.134*stride-.18*lift
    root.position.y=slide?.52:.94+height+stride*.078*Math.cos(t)**2
    root.rotation.x=pitch
    root.rotation.z=-lean*.182+Math.sin(t)*.035*stride
    head.rotation.x=-pitch*.8+.037*Math.sin(2*t)*stride
    head.rotation.y=lean*.3+.043*Math.cos(t)*stride
    head.rotation.z=-root.rotation.z*.55
    for(const {upper,lower,foot,arm,s} of limbs){
      const swing=Math.cos(t)*s
      const flex=(1-Math.sin(t)*s)/2
      upper.rotation.z=s*(arm?.137+lift*.68:.021)
      if(arm){
        upper.rotation.x=slide?.6:.25+stride*(.17+swing*.88)-lift*(1.1+s)
        lower.rotation.x=slide?-.45:-.34-stride*(.96-.16*swing)-lift*.78
      }else if(foot){
        const knee=slide?2.54:.065+1.55*flex**2*stride+lift*(1.57+s*.31)
        const hip=slide?-1.35:-(swing*.85+.46*flex+.17)*stride-lift*(1.12+s*.53)
        upper.rotation.x=hip-pitch
        lower.rotation.x=knee
        // Keep the planted sole level, then roll onto the toe as the heel rises.
        foot.rotation.x=slide?-.41:-(hip+knee)*.89+flex*stride*.91+lift*.36
      }
    }
  }}
}
