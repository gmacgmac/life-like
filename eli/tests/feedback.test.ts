import {expect,test} from 'vitest'
import {obstacleOpacity,stumble} from '../src/animation/feedback'
import {profile,race,recoverySeconds} from '../src/gameplay/race'

test('the same bus can be beside one camera and fading for the other',()=>{
  expect(obstacleOpacity(2,10,1)).toBe(1)
  expect(obstacleOpacity(2,10,0)).toBeCloseTo(.48,1)
  expect(obstacleOpacity(2,10,0,.19)).toBeCloseTo(.5)
  expect(obstacleOpacity(11,1.5,1)).toBeCloseTo(.5)
  expect(obstacleOpacity(14,-1,1)).toBe(0)
})
test('a stumble starts and ends neutral with a hop before the landing',()=>{
  for(const remaining of [0,recoverySeconds]){
    for(const value of Object.values(stumble(remaining)))expect(value).toBeCloseTo(0)
  }
  expect(stumble(recoverySeconds-.18).hop).toBeCloseTo(1)
  expect(stumble(recoverySeconds-.42).bend).toBeCloseTo(1)
  expect(stumble(.45).balance).toBeGreaterThan(0)
})
test('bus hit affects only the struck runner and the final hit can finish animating',()=>{
  const game=race([profile('A'),profile('B')],1,0)
  const [a,b]=game.runners
  game.step(3,[])
  game.items.splice(0,game.items.length,{kind:'Bus',z:1,lane:0,value:0})
  a.lives=1
  for(let i=0;i<3;i++)game.step(.05,[])
  expect(a.lives).toBe(0)
  expect(a.hitIndex).toBe(0)
  expect(a.slow).toBe(recoverySeconds)
  expect(b.slow).toBe(0)
  const z=a.z
  for(let i=0;i<28;i++)game.step(.05,[])
  expect(a.slow).toBe(0)
  expect(a.z).toBe(z)
  expect(b.z).toBeGreaterThan(z)
})
