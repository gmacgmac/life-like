import {expect,test} from 'vitest'
import {areaOf,districts,extremeLevel,inHeaven,length,profile,race} from '../src/gameplay/race'
import {seaFog} from '../src/world/harbour'

test('there are ten areas of ten levels, and Coin Heaven is the last',()=>{
  expect(districts).toHaveLength(10)
  expect([1,10,11,90,91,100].map(areaOf)).toEqual([0,0,1,8,9,9])
  expect([90,91,100].map(inHeaven)).toEqual([false,true,true])
})
test('Coin Heaven has only coins and players, and everyone finishes unhurt on any difficulty',()=>{
  for(let level=91;level<=100;level++)for(const difficulty of [0,1,2,extremeLevel]){
    const a=profile('A'),b=profile('B')
    a.level=b.level=level;a.crown=true
    const game=race([a,b],level,difficulty)
    expect(game.runners.map(r=>r.p)).toEqual([a,b])
    expect(new Set(game.items.map(o=>o.kind))).toEqual(new Set(['Coin']))
    game.step(3,[])
    for(let i=0;i<4000&&game.runners.some(r=>!r.rank);i++)game.step(.05,[i%60<20,false])
    for(const r of game.runners){
      expect(r).toMatchObject({lives:3,z:length,crown:''})
      expect(r.rank).toBeGreaterThan(0)
    }
    expect([a.crown,b.crown,a.championTier,b.championTier]).toEqual([true,false,-1,-1])
    expect(a.level).toBe(Math.min(100,level+1))
  }
})
test('a runner who follows the coins can catch at least one from every row',()=>{
  for(let level=91;level<=100;level++){
    const p=profile('A'),game=race([p],level,0),r=game.runners[0]
    const rows=[...new Set(game.items.map(o=>o.z))]
    game.step(3,[])
    for(let i=0;i<9000&&!r.rank;i++){
      const next=game.items.filter(o=>o.z>r.z+.3)
      const near=next.filter(o=>o.z===next[0].z).sort((a,b)=>Math.abs(a.lane-r.x)-Math.abs(b.lane-r.x))[0]
      if(near&&Math.abs(near.lane-r.lane)>.5)game.action(0,Math.sign(near.lane-r.lane))
      game.step(1/60,[])
    }
    const caught=new Set([...r.picked].map(j=>game.items[j].z))
    expect(caught.size/rows.length).toBeGreaterThan(.95)
  }
})
test('the harbour fog starts clear, rolls in and out, and always clears again',()=>{
  const times=Array.from({length:600},(_,i)=>i/10),fog=times.map(seaFog)
  expect(fog.slice(0,50).every(f=>f===0)).toBe(true)
  expect(Math.max(...fog)).toBe(1)
  expect(Math.min(...fog)).toBe(0)
  for(let i=1;i<fog.length;i++)expect(Math.abs(fog[i]-fog[i-1])).toBeLessThan(.08)
  expect(fog.filter(f=>f===0).length/fog.length).toBeGreaterThan(.3)
})
