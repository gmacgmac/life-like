import {shape,type Ring} from '../world/models'

export type Mood='calm'|'focus'|'tired'|'shock'|'happy'
// How far the lids close, how high the brows sit, how they tilt (inner end down is positive), and the mouth.
const moods:Record<Mood,{lids:number,lift:number,tilt:number,mouth:number}>={
  calm:{lids:.16,lift:0,tilt:.06,mouth:0},
  focus:{lids:.32,lift:-.011,tilt:.34,mouth:1},
  tired:{lids:.46,lift:.004,tilt:-.24,mouth:2},
  shock:{lids:0,lift:.026,tilt:-.1,mouth:3},
  happy:{lids:.2,lift:.016,tilt:-.06,mouth:4}
}
// A robot's eyes and mouth glow in the iris colour. A higher square makes a boxier head.
export type Look={skin:string,shade:string,lip:string,iris:string,hair:string,
  species?:'person'|'animal'|'robot'|'creature',muzzle?:string,patch?:string,square?:number,gentle?:boolean}
const ink='#141a2b',white='#ffffff',mouthInk='#5a1626'

// A curved line of small beads, for lips and lash lines.
function curve(add:ReturnType<typeof shape>['add'],wide:number,bend:number,y:number,z:number,thick:number,color:string,wrap=4.2){
  for(let j=-7;j<=7;j++){
    const u=j/7,x=u*wide
    add(x,y+u*u*bend,z-x*x*wrap,wide/3.6,thick*(1.12-.45*u*u),.018,color,true)
  }
}
const skull:Ring[]=[
  // Full, round cheeks that tuck into a soft chin.
  [.026,0,0,undefined,0,.034],[.031,.066,.058,undefined,0,.034],[.052,.114,.108,undefined,0,.026],
  [.09,.152,.146,undefined,0,.016],[.14,.174,.166,undefined,0,.009],[.2,.176,.173,undefined,0,.004],
  [.27,.166,.177,undefined,0,-.004],[.34,.15,.175,undefined,0,-.01],[.405,.123,.147,undefined,0,-.016],
  [.445,.072,.09,undefined,0,-.02],[.462,0,0,undefined,0,-.02]
]
// Without hair on top the crown of the head is fuller.
const dome:Ring[]=[...skull.slice(0,7),
  [.34,.157,.178,undefined,0,-.008],[.4,.137,.155,undefined,0,-.012],[.44,.1,.116,undefined,0,-.014],[.462,.052,.06,undefined,0,-.015],[.468,0,0,undefined,0,-.015]]
const box:Ring[]=[
  [.026,0,0,undefined,0,.01],[.03,.13,.13,undefined,0,.01],[.05,.156,.155,undefined,0,.008],[.09,.166,.166,undefined,0,.005],[.2,.17,.172,undefined,0,.003],
  [.34,.168,.172],[.415,.162,.166],[.445,.142,.146],[.452,0,0]]

// The origin is where the neck meets the skull. The runner looks along +z.
export function face(look:Look){
  const base=shape(),{add,tube}=base
  const {species='person',square=2,muzzle=look.skin,patch=look.shade}=look
  const robot=species==='robot',animal=species==='animal',boxy=square>3
  tube((boxy?box:species==='person'?skull:dome).map((r,i)=>i?r:[r[0],r[1],r[2],look.skin,r[4],r[5]]),{sides:24,square})
  if(robot)tube([[.07,boxy?.17:.135,boxy?.15:.128,ink,0,.026],[.1,.166,.16,undefined,0,.018],[.14,.18,.173,undefined,0,.012],[.2,.182,.18,undefined,0,.007],
    [.27,.172,.184,undefined,0,-.001],[.315,boxy?.176:.168,.184,undefined,0,-.003]],{sides:18,square,arc:boxy?[-.78,.78]:[-.95,.95]})
  for(const s of [-1,1]){
    if(robot){
      add(s*.066,.232,.187,.062,.084,.02,look.iris,!boxy)
      continue
    }
    if(species==='person'){
      add(s*.174,.212,-.012,.042,.092,.062,look.skin,true)
      add(s*.186,.212,-.004,.02,.054,.034,look.shade,true)
    }
    if(look.patch)add(s*.08,.226,.118,.135,.15,.1,patch,true)
    // Eye socket, eyeball, iris, pupil and two catch lights.
    add(s*.066,.238,.141,.11,.09,.05,patch,true)
    add(s*.066,.236,.149,.096,.078,.048,white,true)
    add(s*.062,.235,.168,.054,.061,.022,look.iris,true)
    add(s*.062,.235,.176,.031,.037,.013,ink,true)
    add(s*.062+.012,.249,.182,.015,.016,.006,white,true)
    add(s*.062-.01,.224,.182,.007,.008,.005,white,true)
  }
  if(animal){
    add(0,.13,.15,.2,.125,.15,muzzle,true)
    add(0,.176,.222,.056,.038,.032,ink,true)
  }else if(!robot)tube([[.176,.006,.004,look.skin,0,.16],[.186,.025,.018,undefined,0,.17],[.203,.021,.019,undefined,0,.172],
    [.235,.012,.013,undefined,0,.164],[.27,.008,.008,undefined,0,.156]],{sides:12})
  if(!animal&&!robot)add(0,.182,.172,.04,.012,.02,look.shade,true)
  const head=base.mesh()

  // The lid hangs from the top of the eye, so stretching it down closes the eye.
  const lidShape=shape()
  for(const s of [-1,1]){
    lidShape.add(s*.066,-.5,0,.106,1,.056,robot?ink:look.patch??look.skin,!robot)
    if(!robot)lidShape.add(s*.066,-.94,.014,.094,.13,.038,ink,true)
  }
  const lids=lidShape.mesh()
  lids.parent=head;lids.position.set(0,.281,robot?.174:.152)
  const brows=[-1,1].map(s=>{
    const b=shape()
    for(let j=0;j<6;j++){
      const u=j/5
      b.add(s*(u-.5)*.078,.012*Math.sin(u*Math.PI*.8),-.012*u*u,.026,.021*(1.1-.6*u),.018,robot?look.iris:look.hair,true)
    }
    const m=b.mesh()
    m.parent=head;m.position.set(s*.067,.298,robot?.186:.166)
    if(look.gentle)m.scaling.y=.7
    return {m,s}
  })
  const [y,z,wrap]=animal?[.106,.221,5]:robot?[.118,.184,boxy?.7:3]:[.112,.166,4.2]
  const [lip,inside,teeth]=robot?[look.iris,look.iris,ink]:[look.lip,mouthInk,white]
  const mouths=[
    // Calm: a small confident smile.
    (a:typeof add)=>curve(a,.046,.012,y,z,.011,lip,wrap),
    // Focus: jaw set, teeth just showing.
    (a:typeof add)=>{curve(a,.044,-.002,y,z-.001,.026,inside,wrap);curve(a,.036,0,y+.001,z+.005,.014,teeth,wrap)},
    // Tired: puffing.
    (a:typeof add)=>{a(0,y-.004,z,.05,.044,.024,lip,true);a(0,y-.004,z+.006,.034,.03,.02,inside,true)},
    // Shock: a big round O.
    (a:typeof add)=>{a(0,y-.012,z-.002,.066,.082,.026,lip,true);a(0,y-.012,z+.005,.05,.066,.022,inside,true)},
    // Happy: a wide open grin.
    (a:typeof add)=>{
      curve(a,.062,.022,y-.008,z-.001,.046,inside,wrap);curve(a,.054,.02,y+.004,z+.006,.016,teeth,wrap)
      if(!robot)a(0,y-.024,z+.004,.044,.018,.016,'#e2596b',true)
    }
  ].map((draw,i)=>{
    const m=shape();draw(m.add)
    const mesh=m.mesh();mesh.parent=head;mesh.setEnabled(!i)
    return mesh
  })
  const now={...moods.calm},gentle=Number(!!look.gentle)
  let clock=Math.random()*3,shown=0
  return {head,feel(mood:Mood,dt:number){
    const to=moods[mood],ease=1-Math.exp(-11*dt)
    clock=(clock+dt)%3.7
    now.lids+=(to.lids-now.lids)*ease;now.lift+=(to.lift-now.lift)*ease;now.tilt+=(to.tilt-now.tilt)*ease
    const blink=mood==='shock'?0:Math.max(0,1-Math.abs(clock-.09)/.09)
    lids.scaling.y=.014+.08*Math.max(now.lids-gentle*.12,blink)
    for(const {m,s} of brows){m.position.y=.298+now.lift;m.rotation.z=s*(now.tilt-gentle*.24)}
    if(shown!==to.mouth){mouths[shown].setEnabled(false);mouths[to.mouth].setEnabled(true);shown=to.mouth}
  }}
}
