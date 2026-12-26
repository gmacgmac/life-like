import {beforeAll,expect,test} from 'vitest'
import {NullEngine} from '@babylonjs/core/Engines/nullEngine'
import {Scene} from '@babylonjs/core/scene'
import '@babylonjs/core/Materials/standardMaterial'
import {follower,lanePull} from '../src/animation/steer'
import {loop} from '../src/animation/gait'
import {hero} from '../src/characters/runner'
import {championHero,names,profile,race} from '../src/gameplay/race'

beforeAll(()=>{new Scene(new NullEngine())})
const motion={mood:'calm' as const,sprint:false,cheer:false,dt:1/60}

test('a lane change starts and stops gently and never swings past the lane',()=>{
  const x=follower(),path=[0]
  for(let i=0;i<60;i++)path.push(x.step(1,lanePull(4),1/60))
  const moves=path.slice(1).map((v,i)=>v-path[i]),fastest=Math.max(...moves)
  expect(moves[0]).toBeLessThan(fastest*.6)
  expect(moves.every(m=>m>=0)).toBe(true)
  expect(Math.max(...path)).toBeLessThanOrEqual(1)
  expect(path.at(-1)).toBeCloseTo(1,3)
})
test('a lane change looks the same at any frame rate',()=>{
  const slow=follower(),fast=follower()
  for(let i=0;i<6;i++)slow.step(1,13,1/30)
  for(let i=0;i<24;i++)fast.step(1,13,1/120)
  expect(slow.value).toBeCloseTo(fast.value,6)
})
test('the drawn runner crosses the line when the race says so, with and without upgrades',()=>{
  for(const upgrade of [0,5]){
    const p=profile('A');p.gear[5]=upgrade
    const game=race([p],1,0),r=game.runners[0],drawn=follower()
    game.step(3,[])
    game.action(0,1)
    let counted=0,seen=0
    for(let i=1;i<200;i++){
      game.step(1/400,[])
      drawn.step(r.lane,lanePull(r.turn),1/400)
      if(!counted&&Math.round(r.x)===1)counted=i/400
      if(!seen&&drawn.value>=.5)seen=i/400
    }
    expect(Math.abs(counted-seen)).toBeLessThan(.01)
  }
})
test('a stride joins up with the next one',()=>{
  const values=[1,3,2,5]
  expect(loop(values,.999999)).toBeCloseTo(loop(values,0),3)
  expect(loop(values,2.25)).toBeCloseTo(3)
})
const everyone=[...names,'the champion'].flatMap((name,i)=>[[name,'jogging',i,false],[name,'sprinting',i,true]] as const)
test.each(everyone)('the feet of %s meet the road without sinking into it while %s',(_,__,i,sprint)=>{
  const f=hero(i),lowest:number[]=[]
  for(let i=0;i<60;i++)f.pose(0,false,0,0,false,{...motion,sprint})
  for(let i=0;i<48;i++){
    f.pose(i/48*Math.PI*2,false,0,0,false,{...motion,sprint,dt:0})
    f.root.computeWorldMatrix(true)
    lowest.push(Math.min(...f.root.getChildMeshes().map(m=>{
      m.computeWorldMatrix(true)
      const p=m.getVerticesData('position')!,w=m.getWorldMatrix().m
      let low=9
      for(let k=0;k<p.length;k+=3)low=Math.min(low,p[k]*w[1]+p[k+1]*w[5]+p[k+2]*w[9]+w[13])
      return low
    })))
  }
  expect(Math.min(...lowest)).toBeGreaterThan(-.03)
  expect(Math.min(...lowest)).toBeLessThan(.05)
  expect(Math.max(...lowest)).toBeLessThan(.16)
})

test('every runner and the champion can wear the crown through every move and mood',()=>{
  expect(names.length).toBe(championHero)
  for(let i=0;i<=championHero;i++){
    const f=hero(i,24,true),plain=hero(i,24).root.getChildMeshes().length
    expect(f.root.getChildMeshes().length).toBe(plain+1)
    for(const mood of ['calm','focus','tired','shock','happy'] as const){
      f.pose(1,false,0,.5,false,{...motion,mood})
      f.pose(1,true,0,0,false,{...motion,mood})
      f.pose(1,false,1,0,false,{...motion,mood})
      f.pose(0,false,0,0,true,{...motion,mood,cheer:true})
      f.react(.5)
      for(const m of [f.root,...f.root.getChildMeshes()])
        expect([...m.rotation.asArray(),...m.position.asArray()].every(Number.isFinite)).toBe(true)
    }
  }
})
