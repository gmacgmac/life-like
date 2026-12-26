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
import {jumpHeight,length,recoverySeconds,type Race} from '../../gameplay/race'

export function start(canvas:HTMLCanvasElement, tick:(dt:number)=>{race?:Race,hero:number,crown:boolean,paused:boolean,home:boolean}){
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
  const city=Array.from({length:6},(_,i)=>block(i))
  const blocks:ReturnType<typeof block>[]=[]
  for(let i=0;i<22;i++){
    const m=city[i%6].clone('street')
    blocks.push(m);m.position.z=i*32-32
  }
  city.forEach(m=>m.setEnabled(false))
  let road=roadway(),menuZ=434
  const line=finish();line.position.z=length
  const shadow=shape();shadow.add(0,.024,0,1.21,.023,.85,'#293245',true)
  const figures=Array.from({length:24},(_,i)=>({id:i%8,bib:i+1,crowned:false,...hero(i%8,i+1),shade:shadow.mesh()}))
  const objects=new Map<string,ReturnType<typeof object>>()
  let props:ReturnType<typeof object>[]=[]
  let prev:Race|undefined,t=0,fly=0
  scene.onBeforeCameraRenderObservable.add(camera=>{
    const race=prev
    if(!race)return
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
    const {race:r,hero:id,crown,paused,home}=tick(dt)
    fly=home?fly+dt:0
    if(!paused)t+=dt
    if(home)menuZ=434-(fly*6)%384
    if(r!==prev){
      road.dispose();road=roadway(r?.items)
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
        m.setEnabled(true);m.position.set(o.lane*3.54,0,o.z)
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
        const z=runner.z,x=runner.x*3.54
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
      const x=a?a.x*3.54:aspect<.81?.93:-1+aspect*(home?.93:1.33)
      const z=a?a.z:menuZ
      f.root.position.set(x,0,z)
      f.shade.position.set(x,0,z)
      f.root.rotation.y=a?0:Math.PI+(home?.20:.38)
      f.pose(a?.rank?0:(a?(r!.time<0?t*4:a.phase):t*7)+i,!!a?.slide,jumpHeight(a?.jump??0),a?a.lane-a.x:0,a?!!a.rank||!a.lives:!home)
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
      }else{
        f.shade.layerMask=3
        for(const child of f.root.getChildMeshes())child.layerMask=3
      }
    })
    scene.render()
  })
  return ()=>{resize.disconnect();engine.dispose()}
}
