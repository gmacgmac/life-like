import type {Race} from '../../gameplay/race'

// Order the runners, viewports and HUD by keyboard side. Keep P1 on arrows in both modes.
const arrows={
  player:0,move:['ArrowLeft','ArrowDown','ArrowRight'],sprint:'ArrowUp',
  jump:['Space','ShiftRight'],help:'← → Move · ↑ Sprint · ↓ Skid · Space / Right Shift Jump'
}
const letters={
  player:1,move:['KeyA','KeyS','KeyD'],sprint:'KeyW',
  jump:['KeyF','ShiftLeft'],help:'A D Move · W Sprint · S Skid · F / Left Shift Jump'
}
export function layout(count:number){
  return count===2?[letters,arrows]:[arrows]
}

export function press(game:Race,code:string){
  for(const [side,c] of layout(game.players.length).entries()){
    const j=c.move.indexOf(code)
    if(j>=0)game.action(side,j-1)
    if(c.jump.includes(code))return game.action(side,'jump')
  }
}
