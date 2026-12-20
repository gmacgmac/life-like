import {expect,test} from 'vitest'
import {layout,press} from '../src/engine/input/keyboard'
import {race,profile} from '../src/gameplay/race'

test('solo arrows and space control the only runner',()=>{
  const game=race([profile('P1')],1,0)
  game.step(3,[])
  press(game,'ArrowLeft')
  press(game,'KeyF')
  expect(game.runners[0]).toMatchObject({lane:-1,jump:0})
  expect(press(game,'Space')).toBe(true)
})
test.each(['KeyF','ShiftLeft'])('left side jumps with %s and right side jumps independently',key=>{
  const players=[profile('P1'),profile('P2')]
  const sides=layout(2)
  const game=race(sides.map(c=>players[c.player]),1,0)
  const [left,right]=game.runners
  expect([left.p.name,right.p.name]).toEqual(['P2','P1'])
  game.step(3,[])
  press(game,'KeyA')
  expect(left.lane).toBe(-1)
  expect(right.lane).toBe(1)
  press(game,'ArrowLeft')
  expect(right.lane).toBe(0)
  expect(press(game,key)).toBe(true)
  expect(right.jump).toBe(0)
  expect(press(game,'ShiftRight')).toBe(true)
  game.step(.1,sides.map(c=>c.sprint==='KeyW'))
  expect(left.jump).toBeGreaterThan(0)
  expect(right.jump).toBeGreaterThan(0)
  expect(left.speed).toBeGreaterThan(right.speed)
})
