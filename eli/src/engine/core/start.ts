import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Color3,Color4} from '@babylonjs/core/Maths/math.color'
import {Viewport} from '@babylonjs/core/Maths/math.viewport'
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight'
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight'
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial'
import {finish,roadway} from '../../world/city'
import {areas,type Area} from '../../world/areas'
import {rollingFruit,puddle,splash} from '../../world/hazards'
import type {Show} from '../../world/surprises'
import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {hero} from '../../characters/runner'
import {object,shape} from '../../world/models'
import {obstacleOpacity} from '../../animation/feedback'
import {follower,lanePull} from '../../animation/steer'
import type {Mood} from '../../characters/face'
import {fruitAt,jumpHeight,length,recoverySeconds,type Race} from '../../gameplay/race'

type Runner=Race['runners'][number]
function feeling(a:Runner):Mood{
  if(a.rank)return a.rank<4?'happy':'tired'
  if(a.slow||a.pit||a.bumped)return 'shock'
  return !a.lives||a.energy<20?'tired':a.sprinting?'focus':'calm'
}
// Portraits are drawn into the frames the interface leaves for them.
type View={race?:Race,area:number,hero:number,crown:boolean,paused:boolean,home:boolean,portraits:DOMRect[]}
export function start(canvas:HTMLCanvasElement, tick:(dt:number)=>View){
  const engine=new Engine(canvas,true)
  const scene=new Scene(engine)
  scene.fogMode=Scene.FOGMODE_LINEAR
  const mat=scene.defaultMaterial as StandardMaterial
  mat.specularColor=Color3.Black()
  // Only the nearest surface should show while a multi-part obstacle fades.
  const obstacleMaterial=new StandardMaterial('obstacles',scene)
  obstacleMaterial.specularColor=Color3.Black()
  obstacleMaterial.needDepthPrePass=true
  // Gold catches the sun as you run over it.
  const shine=new StandardMaterial('gold',scene)
  shine.specularColor=new Color3(.75,.6,.3);shine.specularPower=26
  // Signs, lamps and fireworks shine by themselves, whatever the light.
  const glow=new StandardMaterial('glow',scene)
  glow.disableLighting=true;glow.emissiveColor=Color3.White()
  const sky=new HemisphericLight('sky',new Vector3(0,1,0),scene)
  const sun=new DirectionalLight('sun',new Vector3(.6,-1,-.38),scene)
  const cameras=[0,1].map(()=>{
    const c=new FreeCamera('view',Vector3.Zero(),scene)
    c.minZ=.15;c.maxZ=175;c.fov=1.05
    return c
  })
  // Each player's face has its own layer, seen only by that player's portrait camera.
  const portraits=[0,1].map(k=>{
    const camera=new FreeCamera('portrait',Vector3.Zero(),scene)
    camera.minZ=.1;camera.maxZ=6;camera.fov=.5;camera.layerMask=4<<k
    const back=shape();back.add(0,0,0,5,5,.02,'#3d7fe0')
    const wall=back.mesh();wall.layerMask=4<<k;wall.setEnabled(false)
    return {camera,wall,height:follower(1.8)}
  })
  const built=new Map<Area['block'],Mesh[]>()
  let blocks:Mesh[]=[],area=areas[0],shown=-1
  let skyColor=Color3.White(),hazeColor=skyColor,veilColor=skyColor
  let shows:Show[]=[]
  function visit(k:number){
    area=areas[k];shown=k
    if(!built.has(area.block))built.set(area.block,Array.from({length:6},(_,i)=>{
      const m=area.block(i);m.setEnabled(false)
      return m
    }))
    blocks.forEach(m=>m.dispose())
    blocks=Array.from({length:22},(_,i)=>{
      const m=built.get(area.block)![i%6].clone('street')
      m.setEnabled(true);m.layerMask=3
      for(const lights of m.getChildMeshes()){lights.layerMask=3;lights.material=glow}
      m.position.z=((i+k)%22)*32-32
      return m
    })
    sky.groundColor=Color3.FromHexString(area.glow??'#8f91a8')
    skyColor=Color3.FromHexString(area.sky);hazeColor=Color3.FromHexString(area.haze)
    veilColor=Color3.FromHexString(area.veil?.color??area.haze)
  }
  // Fog, or the dark, closes in from far away and takes the sky with it.
  function weather(seconds:number){
    const fog=area.veil?.on(seconds)??0,flash=area.flash?.(seconds)??0,dark=area.veil?.dark?1-fog:1
    const [near,far]=area.see
    scene.fogStart=near+(2-near)*fog;scene.fogEnd=far+(46-far)*fog
    scene.fogColor=Color3.Lerp(Color3.Lerp(hazeColor,veilColor,fog),Color3.White(),flash*.45)
    scene.clearColor=Color4.FromColor3(Color3.Lerp(Color3.Lerp(skyColor,veilColor,Math.min(1,fog*1.3)),Color3.White(),flash*.55),1)
    const [above,beam]=area.light??[.93,.55]
    sky.intensity=above*(.55+.45*dark)+flash*.4;sun.intensity=beam*(.35+.65*dark)
    glow.emissiveColor.setAll(.06+.94*dark)
  }
  let road:Mesh|undefined,menuZ=434
  const line=finish();line.position.z=length;line.layerMask=3
  const shadow=shape();shadow.add(0,.024,0,1.21,.023,.85,'#293245',true)
  const figures=Array.from({length:24},(_,i)=>({id:i%8,bib:i+1,crowned:false,...hero(i%8,i+1),shade:shadow.mesh(),steer:follower(),turn:follower()}))
  const pans=[follower(),follower()]
  const objects=new Map<string,ReturnType<typeof object>>()
  let props:ReturnType<typeof object>[]=[],rolling:Mesh[]=[],puddles:Mesh[]=[]
  const splashes=[0,1].map(()=>{const m=splash();m.setEnabled(false);m.layerMask=3;return m})
  let prev:Race|undefined,t=0,fly=0
  scene.onBeforeCameraRenderObservable.add(camera=>{
    const race=prev
    if(!race||!cameras.includes(camera as FreeCamera))return
    const runner=race.runners[cameras[0]===camera?0:1]
    props.forEach((m,j)=>{
      const item=race.items[j]
      if(item.value||item.kind==='Pit')return
      const end=item.z+m.getBoundingInfo().boundingBox.maximum.z
      m.visibility=obstacleOpacity(
        runner.z-item.z,end-camera.position.z,Math.abs(runner.x-item.lane),
        runner.hitIndex===j
          ?recoverySeconds-runner.slow:undefined
      )
    })
  })
  const resize=new ResizeObserver(()=>engine.resize())
  resize.observe(canvas)
  engine.runRenderLoop(()=>{
    const dt=Math.min(.06,engine.getDeltaTime()/1000)
    const {race:r,area:place,hero:id,crown,paused,home,portraits:frames}=tick(dt)
    const live=paused?0:dt
    fly=home?fly+dt:0
    if(!paused)t+=dt
    if(home)menuZ=434-(fly*6)%384
    if(place!==shown||r!==prev){
      if(place!==shown)visit(place)
      shows.forEach(s=>s.dispose())
      shows=(r?.players??[0]).flatMap((_,i)=>area.surprise?.show?.({mask:1<<i,glow})??[])
      road?.dispose();road=roadway(r?.items,area.road);road.layerMask=3
      if(area.shiny)road.material=shine
    }
    const seconds=r?Math.max(0,r.time):home?fly:0
    weather(seconds)
    shows.forEach((s,i)=>s.step(seconds,r?r.runners[i].z:menuZ))
    if(r!==prev){
      figures.forEach((f,i)=>{f.steer.snap(r?.runners[i]?.lane??0);f.turn.snap(0)})
      pans.forEach((p,i)=>p.snap(r?.runners[i]?.lane??0))
      props.forEach(m=>m.dispose())
      props=r?.items.map(o=>{
        const model=r.extreme&&o.kind==='Skid'?'Tall':o.kind
        if(!objects.has(model)){
          const m=object(model);m.setEnabled(false);objects.set(model,m)
        }
        const m=objects.get(model)!.clone(o.kind)
        if(!o.value&&o.kind!=='Pit')m.material=obstacleMaterial
        // Bigger coins, so they stand out from the golden path.
        if(area.shiny){m.material=shine;m.scaling.setAll(1.35)}
        m.setEnabled(true);m.position.set(o.lane*3.54,0,o.z);m.layerMask=3
        return m
      })??[]
      for(const m of [...rolling,...puddles])m.dispose()
      rolling=r?.fruit.map(o=>{const m=rollingFruit(o.kind);m.layerMask=3;return m})??[]
      puddles=r?.puddles.map((o,i)=>{const m=puddle(i);m.layerMask=3;m.position.set(o.lane*3.54,0,o.z);return m})??[]
      prev=r
    }
    const count=r?.players.length??1
    scene.activeCameras=cameras.slice(0,count)
    const aspect=canvas.clientWidth/canvas.clientHeight
    cameras.slice(0,count).forEach((c,i)=>{
      c.viewport=new Viewport(i/count,0,1/count,1)
      c.layerMask=1<<i
      if(r){
        const runner=r.runners[i]
        // The camera drifts across a moment after the runner, so a lane change feels like a swoop.
        const z=runner.z,x=pans[i].step(runner.lane,9,live)*3.54
        const back=Math.max(5.5,7.6*count/aspect)
        const lift=jumpHeight(runner.jump)
        c.position.set(x*.77,4.28+lift*.67,z-back)
        c.setTarget(new Vector3(x*.76,1.43+lift*.57,z+3.4))
      }else{
        const z=menuZ
        const narrow=aspect<.81
        const lift=home?Math.max(0,1-fly/3.5)**2:0
        c.position.set(narrow?0:-1,1.14+(home?.035*Math.sin(t):0)+lift*25,z-(home?3.53:4.05)-lift*12)
        c.setTarget(new Vector3(narrow?0:-1,1.18+lift*18,z))
      }
    })
    props.forEach((m,j)=>{
      if(!r)return
      const o=r.items[j]
      if(o.kind==='Drop'){m.setEnabled(o.z>0);m.position.set(o.lane*3.54,0,o.z)}
      if(!o.value)return
      m.layerMask=(r.runners[0].picked.has(j)?0:1)|(r.runners[1]?.picked.has(j)?0:2)
      m.rotation.y=m.name==='Coin'?t*4:Math.sin(t*3)*.49
      m.position.y=.08*Math.sin(t*4+j)
    })
    rolling.forEach((m,j)=>{
      const o=r!.fruit[j],x=fruitAt(o,r!.time)*3.54
      m.position.set(x,m.metadata.radius,o.z);m.rotation.z=-x/m.metadata.radius
    })
    splashes.forEach((m,i)=>{
      const a=r?.runners[i],wet=a?.p?a.wet/.8:0
      m.setEnabled(wet>0)
      if(!a||!wet)return
      m.position.set(a.x*3.54,1.1*Math.sin(Math.PI*(1-wet))-.1,a.z);m.scaling.set(1+(1-wet)*1.2,1,1+(1-wet)*1.2)
      m.visibility=Math.min(1,wet*2)
    })
    figures.forEach((f,i)=>{
      const a=r?.runners[i],who=a?.hero??id
      const visible=r?!!a:i===0
      f.root.setEnabled(visible);f.shade.setEnabled(visible)
      if(!visible)return
      const bib=count===2&&i<2?2-i:i+1
      // The champion wears the crown until a runner in this race owns it.
      const crowned=a?a.p?.crown??(a.champion&&!r!.players.some(p=>p.crown)):crown
      if(who!==f.id||bib!==f.bib||crowned!==f.crowned){
        f.root.dispose()
        Object.assign(f,hero(who,bib,crowned),{id:who,bib,crowned})
      }
      const pull=lanePull(a?.turn??4)
      const x=a?f.steer.step(a.lane,pull,live)*3.54:aspect<.81?.93:-1+aspect*(home?.93:1.33)
      const z=a?a.z:menuZ
      f.root.position.set(x,0,z)
      f.shade.position.set(x,0,z)
      // A player turns round at the finish so everyone can see their face.
      f.root.rotation.y=a?f.turn.step(a.p&&a.rank?Math.PI-.25:0,9,live):Math.PI+(home?.20:.38)
      f.pose(a?.rank?0:(a?(r!.time<0?t*4:a.phase):t*7)+i,!!a?.slide,jumpHeight(a?.jump??0),a?Math.max(-1.2,Math.min(1.2,f.steer.speed/(pull*.37))):0,a?!!a.rank||!a.lives:!home,
        {mood:a?.p?feeling(a):'calm',sprint:!!a&&(a.p?a.sprinting:a.speed>11),cheer:!!a?.p&&a.rank>0&&a.rank<4,dt:live})
      if(a?.slow&&!a.jump&&!a.slide&&r?.items[a.hitIndex].kind!=='Pit')f.react(a.slow)
      if(a?.pit){
        const dip=Math.sin(Math.PI*a.pit/.61)
        f.root.position.y-=dip*1.27
        f.root.rotation.x-=dip*.54
      }
      if(!a&&!home){
        f.root.position.y+=.011*Math.sin(t*2)
        f.root.rotation.y+=.085*Math.sin(t*1.4)
      }
      f.root.layerMask=3
      if(r){
        let mask=0
        r.players.forEach((_,k)=>{
          const own=r.runners[k]
          if(k===i||(!a!.rank&& (a!.z>own.z+1||Math.abs(a!.x-own.x)>.65)))mask|=1<<k
        })
        f.root.layerMask=mask
        f.shade.layerMask=mask
        for(const child of f.root.getChildMeshes())child.layerMask=mask
        if(a!.p&&frames[i])for(const m of [f.head.parent as typeof f.head,f.head,...f.head.getChildMeshes()])m.layerMask=mask|4<<i
      }else{
        f.shade.layerMask=3
        for(const child of f.root.getChildMeshes())child.layerMask=3
      }
    })
    portraits.forEach(({camera,wall,height},i)=>{
      const frame=frames[i],shown=!!r&&!!frame?.width&&i<count
      wall.setEnabled(shown)
      if(!shown)return
      const f=figures[i],yaw=f.turn.value,screen=canvas.getBoundingClientRect()
      f.head.computeWorldMatrix(true)
      const {far,middle}=f.portrait,at=Vector3.TransformCoordinates(new Vector3(0,middle,0),f.head.getWorldMatrix()),x=at.x,z=at.z
      const y=height.step(at.y,26,live)
      camera.position.set(x+Math.sin(yaw+.32)*far,y,z+Math.cos(yaw+.32)*far)
      camera.setTarget(new Vector3(x,y,z))
      wall.position.set(x-Math.sin(yaw+.32)*2.4,y,z-Math.cos(yaw+.32)*2.4);wall.rotation.y=yaw+.32
      camera.viewport=new Viewport((frame.left-screen.left)/screen.width,1-(frame.bottom-screen.top)/screen.height,frame.width/screen.width,frame.height/screen.height)
      scene.activeCameras!.push(camera)
    })
    scene.render()
  })
  return ()=>{resize.disconnect();engine.dispose()}
}
