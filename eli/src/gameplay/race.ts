export const names=['Blaze','Nova','Fox','Panda','Volt','Pixel','Sprout','Cosmo']
export const colors=['#ff5025','#ed3988','#ff8627','#e9eaf7','#00c5eb','#9e68ff','#6fd645','#f861bd']
export const upgrades=['Jog speed','Sprint speed','Energy tank','Recharge','Skid speed','Lane change','Crash shield','Speed shoes','Turbo power']
export const districts=['Central','Midtown','Harbour','West End','Market','Uptown','Parkside','East Side','Station','Coin Heaven']
export const areaOf=(level:number)=>Math.floor((level-1)/10)
// The last area has nothing but coins: no hazards, rivals or champion on any difficulty.
export const inHeaven=(level:number)=>areaOf(level)===districts.length-1
export const difficulties=['Easy','Medium','Hard','Extreme']
export const extremeLevel=3
export const championHero=8
export const crownPrize=500
export const championTiers=8
export const profile=(name:string)=>({name,money:0,level:1,hero:0,gear:upgrades.map(()=>0),best:{} as Record<number,number>,
  // Extreme runs its own courses, so its times are kept apart. Tier -1: the champion has not met this runner yet.
  extremeBest:{} as Record<number,number>,crown:false,championTier:-1})
export type Player=ReturnType<typeof profile>
export const unlock=(i:number)=>[1,10,1,20,1,40,1,70][i]
export const cost=(tier:number)=>25*(tier+1)
export const maxGear=10
const firstHalf=5
// The first five levels of an upgrade count in full and the rest count a third, so there is always
// something to save up for without the runner becoming too fast to steer.
const worth=(tier:number)=>Math.min(tier,firstHalf)+Math.max(0,tier-firstHalf)/3
export const length=600
const championEdge=.955
export const recoverySeconds=1.35
const airtime=1.25
// Extreme only: without a pause between jumps, hopping non-stop clears every hazard.
const landing=.25
// A jump pressed just too early is kept and used as soon as the runner can jump again.
const jumpMemory=.4
const skidSeconds=1.2
const bumpSeconds=.7
const turboSpeed=3
// Long enough that a fully upgraded runner who keeps crashing can still lose.
const wobbleSeconds=1.2
const drops=10
const tricksters=3
function paces(levels:number[]){
  const gear=levels.map(worth)
  return {skid:5+gear[4]+gear[7]*.3,jog:8+gear[0]*.55+gear[7]*.3,sprint:13+gear[1]*.7+gear[7]*.3,
    drain:18/(1+gear[2]*.3),fill:12+gear[3]*4}
}
// Average speed of a clean race that skids under every gate and spends every bit of energy.
export function topPace(gear:number[],gates:number){
  const p=paces(gear),sprint=p.sprint+worth(gear[8])/5
  const skidding=gates*skidSeconds,rest=length-skidding*p.skid
  // About half of each skid is spent recharging.
  const burst=Math.min(rest/sprint,(100+skidding*p.fill/2)/p.drain)
  const jogging=(rest-sprint*burst)/(sprint*p.fill/p.drain+p.jog)
  return length/(skidding+burst+jogging*(1+p.fill/p.drain))
}
const noGear=upgrades.map(()=>0)
const tierPace=.3,keepUp=.7
// Upgrades close part of the gap, never all of it. Each race the champion loses makes them faster.
export function championPace(p:{gear:number[],championTier:number},gates:number){
  const base=topPace(noGear,gates)
  return base*championEdge+(topPace(p.gear,gates)-base)*keepUp+Math.max(0,p.championTier)*tierPace
}
// The first meeting is a fair fight however many upgrades the runner already owns.
export function firstTier(gear:number[],gates:number){
  return Math.min(championTiers,(topPace(gear,gates)-topPace(noGear,gates))*(1-keepUp)/tierPace)
}
// The fastest a runner goes with every upgrade at level five, turbo included. Above it, warnings and
// clear stretches of road grow with speed, so faster runners get the same time to react.
const steady=21
const stretch=(distance:number,speed:number)=>distance*Math.max(1,speed/steady)
export function jumpHeight(remaining:number){
  const t=remaining/airtime
  return 4.3*4*t*(1-t)
}
// Ribbons, twists and wide rivers of coins that swoop from lane to lane.
function coinTrail(random:()=>number,value:number){
  const items:{z:number,lane:number,kind:string,value:number}[]=[]
  let pattern=2,left=8,wave=0
  for(let z=11;z<length-6;z+=2.5){
    if(!left--){
      const next=Math.floor(random()*3)
      pattern=next===pattern?(next+1)%3:next
      left=pattern===2?7:19
    }
    wave+=.3
    const swing=Math.sin(wave)
    const lanes=pattern===2?[-1,0,1]:pattern===1&&Math.abs(swing)>.25?[swing,-swing]:[swing]
    for(const lane of lanes)items.push({z,lane,kind:'Coin',value})
  }
  return items
}
export function course(level:number,extreme=false){
  let seed=level*7919
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const items=[] as {z:number,lane:number,kind:string,value:number}[]
  if(inHeaven(level))return coinTrail(random,1+Math.floor(level/20))
  const kinds=['Car','Bus','Telephone','Lamp','Train','Works']
  let lane=0,row=0
  for(let z=38;z<length-15;z+=extreme?29-Math.floor(level*.07):36-Math.floor(level*.13)){
    const move=Math.floor(random()*3)-1
    lane=extreme?move:Math.max(-1,Math.min(1,lane+move))
    const blocked=[-1,0,1].filter(i=>i!==lane)
    if(random()<.5) blocked.reverse()
    const low=random()<(extreme?.25:.32) || z===110
    const add=(lane:number,kind:string,value=0,offset=0)=>items.push({z:z+offset,lane,kind,value})
    const hazard=kinds[Math.floor(random()*6)]
    add(blocked[0],row++%(extreme?2:4)===0?'Pit':hazard)
    if(random()<(extreme?.7+level*.003:.26+level*.005)) add(blocked[1],kinds[Math.floor(random()*6)])
    if(low) add(lane,'Skid')
    for(let i=0;i<4;i++)add(lane,'Coin',1+Math.floor(level/20),-20+i*4)
    add(lane,'Cash',(random()<.75?5:10)*(1+Math.floor(level/20)))
  }
  return items
}
const fruitArea=districts.indexOf('Market'),puddleArea=districts.indexOf('East Side')
// Fruit rolls from kerb to kerb and back all race long. It is a pure function of time, so everyone
// meets the same fruit. Places are in lanes from the middle; beyond 1.6 it is off the road.
export type Fruit={z:number,late:number,kind:number}
const across=2.6,rest=.5,reach=2.35
export function fruitAt(fruit:Fruit,seconds:number){
  const t=(Math.max(0,seconds)+fruit.late)%(2*(across+rest))
  const way=t<across?t/across:t<across+rest?1:t<2*across+rest?1-(t-across-rest)/across:0
  return (way*2-1)*reach
}
export type Puddle={z:number,lane:number}
const wetSeconds=.8
// Just past a row of hazards, never where jumping would mean landing on a gate.
function extras(level:number,items:ReturnType<typeof course>){
  let seed=level*104729
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  const fruit:Fruit[]=[],puddles:Puddle[]=[],area=areaOf(level)
  if(area!==fruitArea&&area!==puddleArea)return {fruit,puddles}
  const hazards=items.filter(o=>!o.value)
  for(const row of new Set(hazards.map(o=>o.z))){
    const z=row+9
    if(z>length-20||hazards.some(o=>Math.abs(o.z-z)<7))continue
    if(area===puddleArea){
      const lane=Math.floor(random()*3)-1
      puddles.push({z,lane})
      if(random()<.35)puddles.push({z:z+2,lane:lane===1?0:lane+1})
    }else if(random()<.75&&!hazards.some(o=>o.kind==='Skid'&&o.z>z&&o.z-z<28)){
      const late=random()*6,kind=Math.floor(random()*4)
      for(let i=0;i<2;i++)fruit.push({z:z+i*.9,late:late+i*.42,kind:(kind+i)%4})
    }
  }
  return {fruit,puddles}
}
export function race(players:Player[],level:number,difficulty:number){
  const heaven=inHeaven(level),extreme=difficulty===extremeLevel&&!heaven
  const items=course(level,extreme)
  const {fruit,puddles}=extras(level,items)
  const hazards=items.length
  // Items never change place in the list, so spare drops wait behind the start until a rival uses one.
  if(extreme)for(let i=0;i<drops;i++)items.push({z:-1000,lane:0,kind:'Drop',value:0})
  const gates=items.filter(o=>o.kind==='Skid').length
  if(extreme)for(const p of players)if(p.championTier<0)p.championTier=firstTier(p.gear,gates)
  // A good or bad day for the champion, so two equal races do not always end the same way.
  const form=.985+Math.random()*.03
  const pace=extreme?Math.max(...players.map(p=>championPace(p,gates)))*form:0
  let dropIn=4
  const runners=Array.from({length:heaven?players.length:24},(_,i)=>{
    const p=players[i]
    const champion=extreme&&i===players.length,trickster=extreme&&!champion&&!p&&i<=players.length+tricksters
    return {p,champion,trickster,hero:champion?championHero:p?.hero??i%8,z:p?0:7-Math.floor((i-players.length)/3)*2,
      lane:p?i:i%3-1,x:p?i:i%3-1,energy:100,slide:0,phase:0,shield:p?.gear[6]||0,
      lives:3,turn:p?4+worth(p.gear[5]):extreme?7:4,sprinting:false,hitIndex:-1,pit:0,jump:0,slow:0,speed:0,skill:Math.random(),stun:0,rank:0,time:0,prize:0,record:false,
      warning:'GO!',picked:new Set<number>(),last:undefined as typeof items[number]|undefined,boost:0,cool:0,
      best:0,crown:'' as ''|'won'|'kept'|'lost',landed:0,wish:0,bumped:0,guard:4,surge:0,surgeCool:3,block:0,target:0,react:0,wet:0}
  })
  let time=-3,finished=0
  // Rivals drop things ahead of the players, so the hazard list is not always in road order.
  function ahead(z:number,lane:number,reach:number){
    let near:typeof items[number]|undefined
    for(const o of items)if(!o.value&&o.lane===lane&&o.z>z&&o.z-z<reach&&(!near||o.z<near.z))near=o
    return near
  }
  // Sabotage invites a jump, and a jump into a gate is a crash.
  function gateAhead(z:number,reach:number){
    return items.some(o=>o.kind==='Skid'&&o.z>z&&o.z-z<reach)
  }
  function sabotage(dt:number){
    const racing=runners.filter(r=>r.p&&r.lives&&!r.rank)
    const rivals=runners.filter(r=>!r.p&&!r.rank&&!r.stun)
    for(const r of racing){
      r.guard-=dt
      if(r.guard>0||r.slow||gateAhead(r.z,stretch(35,r.speed)))continue
      const blocker=rivals.find(o=>!o.champion&&!o.block&&o.z-r.z>5&&o.z-r.z<12)
      if(!blocker)continue
      blocker.block=3.2;blocker.react=0;blocker.target=runners.indexOf(r)
      r.guard=6.5
    }
    dropIn-=dt
    if(dropIn>0||!racing.length)return
    const victim=racing[Math.floor(Math.random()*racing.length)]
    const spare=items.slice(hazards).find(o=>racing.every(r=>o.z<r.z-12))
    // Leave room to see it, and room to land before the next hazard.
    const dropper=rivals.find(o=>o.z-victim.z>18&&o.z-victim.z<48&&o.z<length-20&&
      !items.some(h=>!h.value&&Math.abs(h.z-o.z)<7)&&!gateAhead(o.z,stretch(26,victim.speed)))
    if(!spare||!dropper)return
    spare.z=dropper.z-.6;spare.lane=Math.round(dropper.x)
    dropIn=3.5+Math.random()*2
  }
  function action(i:number,dir:number|"jump"){
    const r=runners[i]
    if(!players[i]||!r.lives||r.rank||r.stun>0||time<0)return
    if(dir==='jump'){
      if(!r.jump&&!r.landed){r.slide=0;r.jump=airtime;r.wish=0;return true}
      if(extreme&&r.jump<jumpMemory&&!r.wish){r.wish=jumpMemory+landing;return true}
    }else if(dir===0){if(!r.jump&&r.slide<=0)r.slide=skidSeconds}
    else r.lane=Math.max(-1,Math.min(1,r.lane+dir))
  }
  type Runner=typeof runners[number]
  // Tricksters stay in sight of the leading player to drop things, then tire before the finish.
  function rivalPace(r:Runner){
    if(r.champion)return pace
    // Only a player may beat the champion, so rivals in front run out of breath near the end.
    if(r.z>length*.7&&runners.some(o=>o.champion&&o.z<r.z+2))return pace*.6
    if(!r.trickster)return pace*(.9+r.skill*.12)
    const leader=Math.max(...runners.filter(o=>o.p&&o.lives).map(o=>o.z),0)
    if(r.z>length*.7||!leader)return pace*.78
    return Math.max(pace*.8,Math.min(pace*1.4,pace+(leader+24+r.skill*8-r.z)*.35))
  }
  function rivalry(r:Runner,dt:number){
    r.surgeCool-=dt
    r.surge=Math.max(0,r.surge-dt)
    if(r.surgeCool<=0&&runners.some(o=>o.p&&o.lives&&o.z>r.z&&o.z-r.z<1.5)){r.surge=1.5;r.surgeCool=9}
    if(r.surge)r.speed+=2.5
    r.block=Math.max(0,r.block-dt)
    if(!r.block)return
    const target=runners[r.target]
    r.speed*=.85
    r.react-=dt
    if(r.react<=0&&r.lane!==target.lane){
      const lane=r.lane+Math.sign(target.lane-r.lane)
      if(!ahead(r.z-1,lane,14)){r.lane=lane;r.react=.65}
    }
    const gap=r.z-target.z
    if(gap>0&&gap<1&&!target.jump&&Math.abs(r.x-target.x)<.5){
      target.bumped=bumpSeconds;target.guard=6.5;r.block=0
    }
  }
  function settle(r:Runner,p:Player){
    if(r.rank===1){
      r.crown=p.crown?'kept':'won'
      p.crown=true
      p.championTier=Math.min(championTiers,p.championTier+1)
      r.prize+=crownPrize
    }else if(p.crown){
      r.crown=runners.some(o=>o.champion&&o.rank)?'lost':'kept'
      p.crown=r.crown==='kept'
    }
  }
  function step(dt:number,held:boolean[]){
    time+=dt
    if(time<0)return
    dt=Math.min(time,dt)
    if(extreme)sabotage(dt)
    runners.forEach((r,i)=>{
      r.slow=Math.max(0,r.slow-dt)
      r.pit=Math.max(0,r.pit-dt)
      if(r.rank||!r.lives)return
      if(r.stun>0){r.stun-=dt;return}
      const p=players[i],g=p?.gear
      const old=r.z
      r.landed=Math.max(0,r.landed-dt)
      if(extreme&&r.jump&&r.jump<=dt)r.landed=landing
      r.jump=Math.max(0,r.jump-dt)
      if(r.wish){r.wish=Math.max(0,r.wish-dt);if(!r.jump&&!r.landed)action(i,'jump')}
      r.bumped=Math.max(0,r.bumped-dt)
      r.wet=Math.max(0,r.wet-dt)
      // A skid started early on Extreme lasts until the gate has passed.
      const under=extreme&&p&&r.slide>0&&ahead(old,r.lane,stretch(8,paces(g!).sprint+turboSpeed))?.kind==='Skid'
      r.slide=Math.max(under?.2:0,r.slide-dt)
      if(p&&g){
        const own=paces(g)
        const sprint=!r.slow&&held[i]&&r.energy>0&&r.slide<=0
        r.sprinting=sprint
        if(sprint&&g[8]&&r.cool<=0){r.boost=worth(g[8]);r.cool=15}
        r.cool-=dt;r.boost-=dt
        r.speed=r.slide?own.skid:sprint?own.sprint+(r.boost>0?turboSpeed:0):own.jog
        if(r.slow)r.speed*=.45
        else if(r.bumped)r.speed*=.55
        r.energy=Math.max(0,Math.min(100,r.energy+dt*(sprint?-own.drain:held[i]?0:own.fill)))
      }else{
        r.speed=extreme?rivalPace(r):6+r.skill*3+difficulty*.85+level*.023
        if(r.bumped)r.speed*=.55
        if(extreme)rivalry(r,dt)
        const threat=ahead(old,r.lane,extreme?r.speed*.95:9)
        // On Extreme a rival also dodges into a lane with a gate, then skids under it.
        if(threat&&(extreme?threat!==r.last:threat.z!==r.last?.z)){
          r.last=threat
          if(r.champion||Math.random()<.76+r.skill*.12+level*.001+difficulty*.035){
            if(threat.kind==='Skid')r.slide=1.65
            else r.lane=[0,1,-1].find(l=>!items.some(o=>o.z===threat.z&&!o.value&&o.lane===l&&!(extreme&&o.kind==='Skid')))??r.lane
          }
        }
      }
      if(r.wet)r.speed*=.7
      r.x+=Math.sign(r.lane-r.x)*Math.min(Math.abs(r.lane-r.x),dt*r.turn)
      r.phase+=dt*r.speed*1.1
      r.z+=dt*r.speed
      // The same rules for everyone, the champion too.
      if(!r.jump){
        if(puddles.some(o=>o.z>old&&o.z<=r.z&&o.lane===Math.round(r.x)))r.wet=wetSeconds
        if(fruit.some(o=>o.z>old&&o.z<=r.z&&Math.abs(fruitAt(o,time)-r.x)<.4))r.bumped=bumpSeconds
      }
      for(const [j,o] of items.entries()){
        if(o.z<=old||o.z>r.z)continue
        // A coin between two lanes can be caught from either.
        if(o.value?Math.abs(r.x-o.lane)>.5:Math.round(r.x)!==o.lane)continue
        if(o.value){
          if(p&&!r.picked.has(j)){r.picked.add(j);p.money+=o.value}
        }else if((!r.jump||extreme&&o.kind==='Skid')&&(o.kind!=='Skid'||!r.slide)){
          if(!p){r.stun=.65;continue}
          if(r.shield){
            // The first five shields cost nothing. The rest save the heart, but the runner wobbles.
            if(p.gear[6]-r.shield>=firstHalf)r.bumped=wobbleSeconds
            r.shield--
            continue
          }
          if(o.kind==='Pit')r.pit=.61
          r.lives--
          r.hitIndex=j
          r.slide=0
          r.slow=recoverySeconds
          r.speed*=.45
          if(!r.lives){r.time=time;if(extreme&&p.crown){p.crown=false;r.crown='lost'}}
          return
        }
      }
      if(r.z>=length){
        r.rank=++finished;r.time=time;r.z=length
        if(p){
          r.prize=(25-r.rank)*2+level
          if(extreme)settle(r,p)
          p.money+=r.prize
          if(r.rank<=3)p.level=Math.max(p.level,Math.min(100,level+1))
          const best=extreme?p.extremeBest:p.best
          r.record=!best[level]||time<best[level]
          if(r.record)best[level]=time
          r.best=best[level]
        }
      }
      if(p){
        const danger=ahead(r.z,r.lane,stretch(24,r.speed))
        const blocker=runners.some(o=>o.block&&o.lane===r.lane&&o.z>r.z&&o.z-r.z<9)
        const safe=items.find(o=>o.kind==='Cash'&&o.z===danger?.z)?.lane??0
        const rolling=fruit.find(o=>o.z>r.z&&o.z-r.z<r.speed*1.2&&!(danger&&danger.z<o.z)&&
          Math.abs(fruitAt(o,time+(o.z-r.z)/r.speed)-r.lane)<.55)
        const wet=puddles.some(o=>o.lane===r.lane&&o.z>r.z&&o.z-r.z<r.speed*.8&&!(danger&&danger.z<o.z))
        r.warning=r.jump?'':r.bumped?'BUMPED!':
          blocker&&!(danger&&danger.z-r.z<r.speed)?'BLOCKED!':
          rolling?(rolling.z-r.z<r.speed*.6?'JUMP!':'FRUIT!'):wet?'PUDDLE!':
          danger?(danger.kind==='Pit'||danger.kind==='Drop'?(danger.z-r.z<r.speed*.87?'JUMP!':danger.kind==='Pit'?'HOLE!':'WATCH OUT!'):danger.kind==='Skid'?(danger.z-r.z<=(extreme?stretch(Math.max(5.6,Math.min(7.9,r.speed*.6)),r.speed):5.6)?'SKID!':extreme?"DON'T JUMP!":'DANGER!'):danger.z-r.z<r.speed*.82?'JUMP!':safe<r.lane?'LEFT!':'RIGHT!'):
          time<1?'GO!':r.energy<18?'JOG!':r.energy>85&&!held[i]?'SPRINT!':''
      }
    })
  }
  return {players,level,extreme,heaven,items,fruit,puddles,runners,step,action,get time(){return time}}
}
export type Race=ReturnType<typeof race>
