import {expect,test} from 'vitest'
import {areaOf,districts,extremeLevel,fruitAt,inHeaven,length,profile,race} from '../src/gameplay/race'
import {areas,seaFog} from '../src/world/areas'
import {blackout,lightning} from '../src/world/surprises'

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
test('every area has its own buildings and, before Coin Heaven, its own surprise that starts after the race does',()=>{
  expect(areas).toHaveLength(districts.length)
  expect(new Set(areas.map(a=>a.block)).size).toBe(areas.length)
  const news=areas.slice(0,-1).map(a=>a.surprise!)
  expect(new Set(news.map(s=>s.news)).size).toBe(areas.length-1)
  for(const s of news){
    expect(s.on(0)).toBe(0)
    // A quick race takes about half a minute.
    expect(Math.max(...Array.from({length:200},(_,i)=>s.on(i/10)))).toBe(1)
  }
  expect(areas.at(-1)!.surprise).toBeUndefined()
})
test('the dark always lifts, and lights and lightning never flash fast',()=>{
  for(const [on,most] of [[blackout,2],[lightning,1]] as const){
    const seen=Array.from({length:12000},(_,i)=>on(i/200))
    expect(seen.every(v=>v>=0&&v<=1)).toBe(true)
    expect(seen.filter(v=>v===0).length/seen.length).toBeGreaterThan(.5)
    // Count how often it rises past the middle within any one second.
    const rises=seen.flatMap((v,i)=>i&&v>.5&&seen[i-1]<=.5?[i]:[])
    for(const at of rises)expect(rises.filter(i=>i>=at&&i<at+200).length).toBeLessThanOrEqual(most)
  }
})
test('fruit and puddles are only in the Market and East Side, clear of hazards and gates',()=>{
  for(let level=1;level<=100;level++)for(const difficulty of [0,extremeLevel]){
    const game=race([profile('A')],level,difficulty),place=districts[areaOf(level)]
    expect(game.fruit.length>0).toBe(place==='Market')
    expect(game.puddles.length>0).toBe(place==='East Side')
    const hazards=game.items.filter(o=>!o.value&&o.z>0)
    for(const f of game.fruit){
      expect(Math.min(...hazards.map(o=>Math.abs(o.z-f.z)))).toBeGreaterThan(6)
      expect(hazards.some(o=>o.kind==='Skid'&&o.z>f.z&&o.z-f.z<26)).toBe(false)
    }
  }
})
test('fruit rolls right across the road and back without jumping',()=>{
  const fruit={z:0,late:1.3,kind:0},seen=Array.from({length:1200},(_,i)=>fruitAt(fruit,i/60))
  expect(Math.min(...seen)).toBeLessThan(-2)
  expect(Math.max(...seen)).toBeGreaterThan(2)
  for(let i=1;i<seen.length;i++)expect(Math.abs(seen[i]-seen[i-1])).toBeLessThan(.04)
})
test('fruit makes a runner wobble and a puddle slows them, but neither costs a heart, and a jump clears both',()=>{
  const meet=(level:number,jump:boolean)=>{
    const game=race([profile('A')],level,0),r=game.runners[0]
    game.items.length=0;game.step(3,[])
    if(game.fruit.length)game.fruit.splice(0,99,...Array.from({length:40},(_,i)=>({z:10,late:i*.155,kind:0})))
    else game.puddles.splice(0,99,{z:10,lane:0})
    let bumped=false,wet=false,slowest=99
    for(let i=0;i<300&&r.z<14;i++){
      if(jump&&r.z>7)game.action(0,'jump')
      game.step(1/60,[])
      bumped||=r.bumped>0;wet||=r.wet>0;if(i>2)slowest=Math.min(slowest,r.speed)
    }
    return {bumped,wet,lives:r.lives,slowed:slowest<r.speed||slowest<7.9}
  }
  expect(meet(41,false)).toEqual({bumped:true,wet:false,lives:3,slowed:true})
  expect(meet(71,false)).toEqual({bumped:false,wet:true,lives:3,slowed:true})
  expect(meet(41,true)).toEqual({bumped:false,wet:false,lives:3,slowed:false})
  expect(meet(71,true)).toEqual({bumped:false,wet:false,lives:3,slowed:false})
})
