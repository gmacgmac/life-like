import {expect,test} from 'vitest'
import {profile,race,length} from '../src/gameplay/race'

test('every level before Coin Heaven is finishable by following the money and skidding at gates',()=>{
  for(let level=1;level<=90;level++){
    const p=profile('Test')
    const game=race([p],level,0)
    expect(game.runners).toHaveLength(24)
    const r=game.runners[0]
    const cash=game.items.filter(o=>o.kind==='Cash')
    game.step(3,[false])
    for(let i=0;i<2000&&!r.rank;i++){
      const target=cash.find(o=>o.z>r.z)
      if(target){
        if(r.lane!==target.lane)game.action(0,Math.sign(target.lane-r.lane))
        if(r.warning==='SKID!')game.action(0,0)
      }
      game.step(.05,[r.energy>35])
      if(r.lives<3)throw new Error('Crash on level '+level+' at '+game.time)
    }
    expect(r.rank).toBeGreaterThan(0)
    expect(r.z).toBe(length)
    expect(p.best[level]).toEqual(r.time)
    expect(p.money).toBeGreaterThan(r.prize)
  }
})
test('a crash slows only one player and keeps all money and progress',()=>{
  const a=profile('A'),b=profile('B')
  a.money=b.money=200
  a.gear[0]=1
  const game=race([a,b],1,1)
  game.step(3,[])
  const obstacle=game.items.find(o=>!o.value)!
  const [first,second]=game.runners
  first.x=first.lane=obstacle.lane
  first.z=obstacle.z-.1
  second.z=4
  game.step(.04,[])
  expect([a.money,first.lives,b.money,second.lives]).toEqual([200,2,200,3])
  expect(first.z).toBeGreaterThan(obstacle.z)
  game.step(.05,[])
  expect(first.speed).toBeLessThan(second.speed)
  expect(first.speed).toBeGreaterThan(0)
  expect(second.z).toBeGreaterThan(4)
})
test('podium progress, prize and upgrades survive a profile round trip',()=>{
  const a=profile('Test')
  a.gear[1]=2
  const game=race([a],34,1)
  game.step(3,[])
  const r=game.runners[0]
  r.z=length-.1
  game.step(.05,[true])
  expect(r.rank).toBe(1)
  expect(JSON.parse(JSON.stringify(a))).toMatchObject({level:35,money:r.prize,gear:a.gear})
})
test('release sprint to recover and slow down',()=>{
  const game=race([profile('A')],1,1)
  game.step(3,[])
  game.step(.1,[true])
  const r=game.runners[0]
  const {energy,speed}=r
  game.step(.1,[false])
  expect(r.speed).toBeLessThan(speed)
  expect(r.energy).toBeGreaterThan(energy)
})
test('jump while changing lanes, grab coins and land before the next obstacle',()=>{
  const a=profile('A')
  const game=race([a],1,1)
  game.step(3,[])
  const r=game.runners[0]
  game.items.splice(0,game.items.length,
    {kind:'Bus',lane:1,z:4,value:0},{kind:'Coin',lane:1,z:4,value:5},
    {kind:'Car',lane:1,z:11,value:0})
  game.action(0,'jump')
  game.action(0,1)
  for(let i=0;i<12;i++)game.step(.05,[])
  expect([r.lives,a.money,r.lane]).toEqual([3,5,1])
  game.action(0,'jump')
  for(let i=0;i<17;i++)game.step(.05,[])
  expect([r.jump,r.lives,a.money]).toEqual([0,2,5])
})
test('shield absorbs a hit, three more hits end only one race, retry restores hearts',()=>{
  const a=profile('A'),b=profile('B')
  a.money=123;a.gear[6]=1
  const game=race([a,b],1,1)
  game.step(3,[])
  const [first,second]=game.runners
  for(const o of game.items.filter(o=>!o.value).slice(0,4)){
    first.lane=first.x=o.lane
    first.z=o.z-.1
    game.step(.05,[])
  }
  expect([first.lives,first.shield,a.money]).toEqual([0,0,123])
  const z=first.z,other=second.z
  game.step(.05,[])
  expect(first.z).toBe(z)
  expect(second.z).toBeGreaterThan(other)
  expect(race([a],1,1).runners[0].lives).toBe(3)
})
test('pits appear on every course before Coin Heaven and can be jumped on cue without losing coins',()=>{
  for(let level=1;level<=90;level++){
    const p=profile('Runner')
    const game=race([p],level,1)
    game.step(3,[])
    const pits=game.items.filter(o=>o.kind==='Pit')
    expect(pits.length).toBeGreaterThanOrEqual(4)
    const first=pits[0],r=game.runners[0]
    r.lane=r.x=first.lane
    r.z=first.z-13
    p.money=94
    game.step(.05,[])
    expect(r.warning).toBe('HOLE!')
    for(let frame=0;frame<40;frame++){
      if(r.warning==='JUMP!')game.action(0,'jump')
      game.step(.05,[])
    }
    expect(r.z).toBeGreaterThan(first.z)
    expect(r.lives).toBe(3)
    expect(p.money).toBeGreaterThanOrEqual(94)
  }
})
