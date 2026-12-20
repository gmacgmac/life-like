import {recoverySeconds} from '../gameplay/race'

function smooth(t:number){
  const x=Math.min(1,Math.max(0,t))
  return x*x*(3-2*x)
}

// A contact lifts the hips, followed by knee compression and two balancing steps.
export function stumble(remaining:number){
  const elapsed=recoverySeconds-remaining
  const flight=Math.max(0,Math.min(1,elapsed/.36))
  const hop=4*flight*(1-flight)
  const brace=smooth(elapsed/.12)*(1-smooth((elapsed-.19)/.36))
  const bend=smooth((elapsed-.21)/.21)*(1-smooth((elapsed-.42)/.57))
  const balance=smooth(elapsed/.22)*(1-smooth((elapsed-.43)/(recoverySeconds-.43)))
  const sway=balance*Math.sin(elapsed*11)
  return {hop,brace,bend,balance,sway}
}

// Keep adjacent traffic in the world until the camera passes its far end.
// Occluders on the runner's path need to clear earlier, independently per view.
export function obstacleOpacity(passed:number,farEndFromCamera:number,laneGap:number,hitAge?:number){
  const exit=smooth(farEndFromCamera/3)
  if(hitAge!==undefined)return exit*(1-smooth(hitAge/.38))
  const overlap=1-smooth((laneGap-.36)/.51)
  return exit*(1-overlap*smooth((passed+.35)/4.6))
}
