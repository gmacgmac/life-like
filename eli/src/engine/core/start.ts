import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {FreeCamera} from '@babylonjs/core/Cameras/freeCamera'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {Color3,Color4} from '@babylonjs/core/Maths/math.color'
import {Viewport} from '@babylonjs/core/Maths/math.viewport'
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight'
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight'
import {StandardMaterial} from '@babylonjs/core/Materials/standardMaterial'
import {block,finish,roadway} from '../../world/city'
import {hero} from '../../characters/runner'
import {object,shape} from '../../world/models'
import {obstacleOpacity} from '../../animation/feedback'
import {follower,lanePull} from '../../animation/steer'
import type {Mood} from '../../characters/face'
import {jumpHeight,length,recoverySeconds,type Race} from '../../gameplay/race'

type Runner=Race['runners'][number]
function feeling(a:Runner):Mood{
  if(a.rank)return a.rank<4?'happy':'tired'
  if(a.slow||a.pit||a.bumped)return 'shock'
  return !a.lives||a.energy<20?'tired':a.sprinting?'focus':'calm'
}
// Portraits are drawn into the frames the interface leaves for them.
type View={race?:Race,hero:number,crown:boolean,paused:boolean,home:boolean,portraits:DOMRect[]}
export function start(canvas:HTMLCanvasElement, tick:(dt:number)=>View){
  const engine=new Engine(canvas,true)
  const scene=new Scene(engine)
  scene.clearColor=new Color4(.31,.72,1,1)
  scene.fogMode=Scene.FOGMODE_LINEAR;scene.fogStart=23;scene.fogEnd=155
  scene.fogColor=new Color3(.72,.87,1)
  const mat=scene.defaultMaterial as StandardMaterial
  mat.specularColor=Color3.Black()
  // Only the nearest surface should show while a multi-part obstacle fades.
  const obstacleMaterial=new StandardMaterial('obstacles',scene)
  obstacleMaterial.specularColor=Color3.Black()
  obstacleMaterial.needDepthPrePass=true
  const sky=new HemisphericLight('sky',new Vector3(0,1,0),scene)
  sky.groundColor=new Color3(.56,.57,.66);sky.intensity=.93
  new DirectionalLight('sun',new Vector3(.6,-1,-.38),scene).intensity=.55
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
  const city=Array.from({length:6},(_,i)=>block(i))
  const blocks:ReturnType<typeof block>[]=[]
  for(let i=0;i<22;i++){
    const m=city[i%6].clone('street')
    blocks.push(m);m.position.z=i*32-32;m.layerMask=3
  }
  city.forEach(m=>m.setEnabled(false))
  let road=roadway(),menuZ=434
  road.layerMask=3
  const line=finish();line.position.z=length;line.layerMask=3
  const shadow=shape();shadow.add(0,.024,0,1.21,.023,.85,'#293245',true)
  const figures=Array.from({length:24},(_,i)=>({id:i%8,bib:i+1,crowned:false,...hero(i%8,i+1),shade:shadow.mesh(),steer:follower(),turn:follower()}))
  const pans=[follower(),follower()]
  const objects=new Map<string,ReturnType<typeof object>>()
  let props:ReturnType<typeof object>[]=[]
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
    const {race:r,hero:id,crown,paused,home,portraits:frames}=tick(dt)
    const live=paused?0:dt
    fly=home?fly+dt:0
    if(!paused)t+=dt
    if(home)menuZ=434-(fly*6)%384
    if(r!==prev){
      road.dispose();road=roadway(r?.items);road.layerMask=3
      figures.forEach((f,i)=>{f.steer.snap(r?.runners[i].lane??0);f.turn.snap(0)})
      pans.forEach((p,i)=>p.snap(r?.runners[i].lane??0))
      const district=Math.floor(((r?.level??1)-1)/10)
      blocks.forEach((m,i)=>{
        m.scaling.y=1+district*.02
        m.scaling.x=(i+district)%3===0?-1:1
        m.position.z=((i+district)%22)*32-32
      })
      mat.diffuseColor=Color3.FromHexString(['#ffffff','#fff0d2','#dbf6ff','#ffdfcc','#f4e8ff'][district%5])
      obstacleMaterial.diffuseColor=mat.diffuseColor
      props.forEach(m=>m.dispose())
      props=r?.items.map(o=>{
        const model=r.extreme&&o.kind==='Skid'?'Tall':o.kind
        if(!objects.has(model)){
          const m=object(model);m.setEnabled(false);objects.set(model,m)
        }
        const m=objects.get(model)!.clone(o.kind)
        if(!o.value&&o.kind!=='Pit')m.material=obstacleMaterial
        m.setEnabled(true);m.position.set(o.lane*3.54,0,o.z);m.layerMask=3
        return m
      })??[]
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
      m.layerMask=(r.runners[0].picked.has(j)?0:1)|(r.runners[1].picked.has(j)?0:2)
      m.rotation.y=m.name==='Coin'?t*4:Math.sin(t*3)*.49
      m.position.y=.08*Math.sin(t*4+j)
    })
    figures.forEach((f,i)=>{
      const a=r?.runners[i],who=a?.hero??id
      const visible=!!r||i===0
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
