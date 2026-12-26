import {afterEach,beforeEach,expect,test,vi} from 'vitest'
import {championHero,championPace,championTiers,cost,crownPrize,extremeLevel,length,maxGear,profile,race,topPace,type Player} from '../src/gameplay/race'

// Seeded chance, so a tuned race gives the same result every time.
beforeEach(()=>{
  let seed=4711
  vi.spyOn(Math,'random').mockImplementation(()=>(seed=seed*16807%2147483647)/2147483647)
})
afterEach(()=>vi.restoreAllMocks())

const some=[1,2,2,2,0,1,1,1,1],full=Array(9).fill(5),most=Array(9).fill(maxGear)
function start(...players:Player[]){
  const game=race(players,1,extremeLevel)
  game.step(3,[])
  return game
}
function finish(game:ReturnType<typeof race>,index=0){
  game.runners[index].z=length-.1
  game.step(.05,[])
  return game.runners[index]
}

// A runner who follows the money, skids at gates, jumps on cue and hardly ever misses.
function drive(p:Player,level:number,difficulty:number){
  const game=race([p],level,difficulty),r=game.runners[0]
  const cash=game.items.filter(o=>o.kind==='Cash')
  let sprint=true,wait=0
  game.step(3,[])
  for(let i=0;i<3000&&!r.rank&&r.lives;i++){
    if(r.energy<4)sprint=false
    if(r.energy>40)sprint=true
    wait-=1/30
    const next=cash.find(o=>o.z>r.z+.5)
    if(wait<=0){
      if(next&&next.z-r.z<26&&next.lane!==r.lane){game.action(0,Math.sign(next.lane-r.lane));wait=.12}
      // The cue comes early to leave thinking time, and skidding at once would waste speed.
      if(r.warning==='SKID!'&&game.items.some(o=>o.kind==='Skid'&&o.z>r.z&&o.z-r.z<5.6))game.action(0,0)
      if(r.warning==='JUMP!'||r.warning==='BLOCKED!'){game.action(0,'jump');wait=.25}
    }
    game.step(1/30,[sprint])
  }
  return r
}
const wins=(gear:number[],difficulty:number,level:number)=>Array.from({length:30},()=>{
  const p=profile('A');p.gear=[...gear]
  return drive(p,level,difficulty)
}).filter(r=>r.rank===1).length

test.each([['a few upgrades',some],['every upgrade',full]])('with %s a very good runner beats Hard every time but not Extreme',(_,gear)=>{
  expect(wins(gear,2,1)).toBe(30)
  const won=wins(gear,extremeLevel,1)
  // This runner is steadier than a person, so the crown is won less often than this in play.
  expect(won).toBeGreaterThan(12)
  expect(won).toBeLessThan(30)
})
test('every Extreme course before Coin Heaven has a way through without jumping',()=>{
  for(let level=1;level<=90;level++){
    const {items}=race([profile('A')],level,extremeLevel)
    for(const cash of items.filter(o=>o.kind==='Cash')){
      const here=items.filter(o=>o.z===cash.z&&o.lane===cash.lane&&!o.value)
      expect(here.every(o=>o.kind==='Skid')).toBe(true)
    }
  }
})
test('Easy, Medium and Hard have no champion, drops or crown to win',()=>{
  for(const difficulty of [0,1,2]){
    const p=profile('A'),game=race([p],1,difficulty)
    expect(game.runners.some(r=>r.champion||r.hero===championHero)).toBe(false)
    expect(game.items.some(o=>o.kind==='Drop')).toBe(false)
    game.step(3,[])
    expect(finish(game)).toMatchObject({rank:1,prize:49,crown:''})
    expect(p).toMatchObject({crown:false,championTier:-1,extremeBest:{}})
  }
})
test('coming first wins the crown and coins, then the champion comes back faster',()=>{
  const p=profile('A'),r=finish(start(p))
  expect(r).toMatchObject({rank:1,crown:'won'})
  expect(p).toMatchObject({crown:true,championTier:1,money:49+crownPrize,best:{}})
  expect(p.extremeBest[1]).toBe(r.time)
  const before=championPace({...p,championTier:0},4)
  expect(championPace(p,4)).toBeGreaterThan(before)
  expect(finish(start(JSON.parse(JSON.stringify(p)))).crown).toBe('kept')
})
test('no other rival ever beats the champion',()=>{
  for(let level=1;level<=90;level+=9){
    const game=race([profile('A'),profile('B')],level,extremeLevel)
    game.step(3,[])
    // One player far in front draws the tricksters forward; the other soon crashes out.
    game.runners[0].lives=99
    for(let i=0;i<4000&&game.runners.some(r=>r.lives&&!r.rank);i++)game.step(1/30,[true])
    const rivals=game.runners.filter(r=>!r.p).sort((a,b)=>a.rank-b.rank)
    expect(rivals[0].champion).toBe(true)
  }
})
test('the champion stops getting faster',()=>{
  const p=profile('A')
  for(let i=0;i<championTiers+4;i++)finish(start(p))
  expect(p.championTier).toBe(championTiers)
})
test('an upgrade gives the runner more than it gives the champion',()=>{
  const none=championPace(profile('A'),4),all=championPace({...profile('A'),gear:full},4)
  expect(all).toBeGreaterThan(none)
  const own=(gear:number[])=>{const p=profile('A');p.gear=gear;return drive(p,1,0).time}
  expect(length/own(full)-length/own(profile('A').gear)).toBeGreaterThan(all-none)
})
test('the crown is lost only when the champion finishes ahead, or the runner is out',()=>{
  const holder=()=>Object.assign(profile('A'),{crown:true,championTier:2})
  const beaten=holder(),lost=start(beaten)
  finish(lost,lost.runners.findIndex(r=>r.champion))
  expect(finish(lost).crown).toBe('lost')
  expect(beaten).toMatchObject({crown:false,championTier:2})

  const second=holder(),kept=start(second)
  finish(kept,5)
  expect(finish(kept)).toMatchObject({rank:2,crown:'kept',prize:47})
  expect(second.crown).toBe(true)

  const out=holder(),crash=start(out),r=crash.runners[0]
  r.lives=1
  crash.items.splice(0,crash.items.length,{kind:'Bus',lane:0,z:r.z+.1,value:0})
  crash.step(.05,[])
  expect(r).toMatchObject({lives:0,crown:'lost'})
  expect(out.crown).toBe(false)
})
test('rivals drop banana skins with room to react, and jumping clears one',()=>{
  const p=profile('A'),game=start(p),r=game.runners[0]
  const seen=new Map<object,number>()
  for(let i=0;i<900;i++){
    r.lives=3
    game.step(1/30,[true])
    for(const o of game.items)if(o.kind==='Drop'&&o.z>0&&seen.get(o)!==o.z){
      seen.set(o,o.z)
      expect(o.z-r.z).toBeGreaterThan(15)
    }
  }
  expect(seen.size).toBeGreaterThan(1)

  const again=start(profile('B')),b=again.runners[0]
  again.items.splice(0,again.items.length,{kind:'Drop',lane:0,z:4,value:0})
  again.action(0,'jump')
  for(let i=0;i<15;i++)again.step(.05,[])
  expect(b.z).toBeGreaterThan(4)
  expect(b.lives).toBe(3)
})
test('a jump pressed just before landing happens as soon as the runner can jump again',()=>{
  const game=start(profile('A')),r=game.runners[0]
  game.items.length=0
  game.action(0,'jump')
  while(r.jump>.2)game.step(1/60,[])
  expect(game.action(0,'jump')).toBe(true)
  while(r.jump)game.step(1/60,[])
  for(let i=0;i<20;i++)game.step(1/60,[])
  expect(r.jump).toBeGreaterThan(1)
  while(r.jump)game.step(1/60,[])
  for(let i=0;i<60;i++)game.step(1/60,[])
  expect(r.jump).toBe(0)
})
test('one tap on the SKID! cue is enough to get under a gate at any speed',()=>{
  for(const gear of [Array(9).fill(0),full,most]){
    const p=profile('A');p.gear=gear
    const game=start(p),r=game.runners[0]
    r.shield=0
    game.items.splice(0,game.items.length,{kind:'Skid',lane:0,z:30,value:0})
    let tapped=false
    for(let i=0;i<300&&r.z<34;i++){
      if(!tapped&&r.warning==='SKID!'){game.action(0,0);tapped=true}
      game.step(1/60,[true])
    }
    expect(tapped).toBe(true)
    expect(r.lives).toBe(3)
  }
})
test('no banana skin lands where jumping it would mean hitting a gate',()=>{
  const game=start(profile('A')),r=game.runners[0]
  const gates=game.items.filter(o=>o.kind==='Skid')
  let landed=0
  for(let i=0;i<1500;i++){
    r.lives=3
    game.step(1/30,[true])
    for(const o of game.items)if(o.kind==='Drop'&&o.z>0){
      landed++
      expect(gates.some(g=>g.z>o.z&&g.z-o.z<26)).toBe(false)
    }
  }
  expect(landed).toBeGreaterThan(0)
})
test('tall gates stop a jump on Extreme but not on Hard, and a skid clears both',()=>{
  const lives=(difficulty:number,move:0|'jump')=>{
    const game=race([profile('A')],1,difficulty)
    game.step(3,[])
    game.items.splice(0,game.items.length,{kind:'Skid',lane:0,z:3,value:0})
    game.action(0,move)
    for(let i=0;i<15;i++)game.step(.05,[])
    return game.runners[0].lives
  }
  expect([lives(2,'jump'),lives(extremeLevel,'jump'),lives(extremeLevel,0)]).toEqual([3,2,3])
})
test('a blocker bumps and slows a runner without costing a heart',()=>{
  const game=start(profile('A')),r=game.runners[0],rival=game.runners[8]
  game.items.length=0
  Object.assign(rival,{block:3,target:0,lane:0,x:0,z:r.z+.8})
  game.step(.05,[])
  expect(r.bumped).toBeGreaterThan(0)
  const {speed}=r
  game.step(.05,[])
  expect(r.warning).toBe('BUMPED!')
  expect(r.speed).toBeLessThan(speed)
  expect(r.lives).toBe(3)
})
test('only upgrades beyond level five outrun the champion at top speed',()=>{
  const lead=(gear:number[])=>topPace(gear,4)-championPace({...profile('A'),gear,championTier:championTiers},4)
  expect(lead(most)).toBeGreaterThan(lead(full)*1.2)
  let last=lead(full)
  for(let tier=6;tier<=maxGear;tier++){
    const now=lead(Array(9).fill(tier))
    expect(now).toBeGreaterThan(last)
    expect(cost(tier-1)).toBeGreaterThan(cost(tier-2))
    last=now
  }
})
test('the first five shields cost nothing and the rest make the runner wobble',()=>{
  const p=profile('A');p.gear=most
  const game=start(p),r=game.runners[0]
  const crash=()=>{
    r.bumped=0
    game.items.splice(0,game.items.length,{kind:'Bus',lane:0,z:r.z+.1,value:0})
    game.step(.05,[])
    return r.bumped>0
  }
  expect(Array.from({length:maxGear},crash)).toEqual([...Array(5).fill(false),...Array(5).fill(true)])
  expect(r).toMatchObject({shield:0,lives:3})
})
test('a faster runner gets as much time to react as one with five of every upgrade',()=>{
  const warned=(gear:number[])=>{
    const p=profile('A');p.gear=[...gear]
    const game=start(p),r=game.runners[0]
    r.z=100
    game.items.splice(0,game.items.length,{kind:'Bus',lane:0,z:200,value:0})
    let since=0
    const shields=r.shield
    while(r.shield===shields){r.energy=100;game.step(1/60,[true]);if(r.warning&&r.warning!=='SPRINT!')since+=1/60}
    return since
  }
  expect(warned(most)).toBeGreaterThan(warned(full)-.05)
})
