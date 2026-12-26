// Follows a target the way a runner changes lane: eases off, swoops, eases in, never overshoots.
export function follower(start=0){
  let value=start,speed=0
  return {
    get value(){return value},
    get speed(){return speed},
    snap(to:number){value=to;speed=0},
    // Exact critically damped step, so the path is the same at any frame rate.
    step(target:number,pull:number,dt:number){
      const gap=value-target,push=(speed+pull*gap)*dt,fade=Math.exp(-pull*dt)
      value=target+(gap+push)*fade
      speed=(speed-pull*push)*fade
      return value
    }
  }
}
// The race moves at a steady lanes-per-second. This pull is half way across at the same moment.
export const lanePull=(lanesPerSecond:number)=>lanesPerSecond*3.36
