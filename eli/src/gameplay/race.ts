export const names=['Blaze','Nova','Fox','Panda','Volt','Pixel','Sprout','Cosmo']
export const colors=['#ff5025','#ed3988','#ff8627','#e9eaf7','#00c5eb','#9e68ff','#6fd645','#f861bd']
export const upgrades=['Jog speed','Sprint speed','Energy tank','Recharge','Skid speed','Lane change','Crash shield','Speed shoes','Turbo power']
export const districts=['Central','Midtown','Harbour','West End','Market','Uptown','Parkside','East Side','Station','Downtown']
export const profile=(name:string)=>({name,money:0,level:1,hero:0,gear:upgrades.map(()=>0),best:{} as Record<number,number>})
export type Player=ReturnType<typeof profile>
export const unlock=(i:number)=>[1,10,1,20,1,40,1,70][i]
export const cost=(tier:number)=>25*(tier+1)
export const length=600
export const recoverySeconds=1.35
const airtime=1.25
export function jumpHeight(remaining:number){
  const t=remaining/airtime
  return 4.3*4*t*(1-t)
}
export function course(level:number){
  let seed=level*7919
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const items=[] as {z:number,lane:number,kind:string,value:number}[]
  const kinds=['Car','Bus','Telephone','Lamp','Train','Works']
  let lane=0,row=0
  for(let z=38;z<length-15;z+=36-Math.floor(level*.13)){
    lane=Math.max(-1,Math.min(1,lane+Math.floor(random()*3)-1))
    const blocked=[-1,0,1].filter(i=>i!==lane)
    if(random()<.5) blocked.reverse()
    const low=random()<.32 || z===110
    const add=(lane:number,kind:string,value=0,offset=0)=>items.push({z:z+offset,lane,kind,value})
    const hazard=kinds[Math.floor(random()*6)]
    add(blocked[0],row++%4===0?'Pit':hazard)
    if(random()<.26+level*.005) add(blocked[1],kinds[Math.floor(random()*6)])
    if(low) add(lane,'Skid')
    for(let i=0;i<4;i++)add(lane,'Coin',1+Math.floor(level/20),-20+i*4)
    add(lane,'Cash',(random()<.75?5:10)*(1+Math.floor(level/20)))
  }
  return items
}
export function race(players:Player[],level:number,difficulty:number){
  const items=course(level)
  const runners=Array.from({length:24},(_,i)=>{
    const p=players[i]
    return {p,hero:p?.hero??i%8,z:p?0:7-Math.floor((i-players.length)/3)*2,
      lane:p?i:i%3-1,x:p?i:i%3-1,energy:100,slide:0,phase:0,shield:p?.gear[6]||0,
      lives:3,hitIndex:-1,pit:0,jump:0,slow:0,speed:0,skill:Math.random(),stun:0,rank:0,time:0,prize:0,record:false,
      warning:'GO!',picked:new Set<number>(),last:-1,boost:0,cool:0}
  })
  let time=-3,finished=0
  function action(i:number,dir:number|"jump"){
    const r=runners[i]
    if(!players[i]||!r.lives||r.rank||r.stun>0||time<0)return
    if(dir==='jump'){
      if(!r.jump){r.slide=0;r.jump=airtime;return true}
    }else if(dir===0){if(!r.jump&&r.slide<=0)r.slide=1.2}
    else r.lane=Math.max(-1,Math.min(1,r.lane+dir))
  }
  function step(dt:number,held:boolean[]){
    time+=dt
    if(time<0)return
    dt=Math.min(time,dt)
    runners.forEach((r,i)=>{
      r.slow=Math.max(0,r.slow-dt)
      r.pit=Math.max(0,r.pit-dt)
      if(r.rank||!r.lives)return
      if(r.stun>0){r.stun-=dt;return}
      const p=players[i],g=p?.gear
      const old=r.z
      r.jump=Math.max(0,r.jump-dt)
      r.slide=Math.max(0,r.slide-dt)
      if(p){
        const sprint=!r.slow&&held[i]&&r.energy>0&&r.slide<=0
        if(sprint&&g[8]&&r.cool<=0){r.boost=g[8];r.cool=15}
        r.cool-=dt;r.boost-=dt
        r.speed=r.slide?5+g[4]:sprint?13+g[1]*.7+(r.boost>0?3:0):8+g[0]*.55
        r.speed+=g[7]*.3
        if(r.slow)r.speed*=.45
        r.energy=Math.max(0,Math.min(100,r.energy+dt*(sprint?-18/(1+g[2]*.3):held[i]?0:12+g[3]*4)))
      }else{
        r.speed=6+r.skill*3+difficulty*.85+level*.023
        const threat=items.find(o=>!o.value&&o.z>old&&o.z-old<9&&o.lane===r.lane)
        if(threat&&threat.z!==r.last){
          r.last=threat.z
          if(Math.random()<.76+r.skill*.12+level*.001+difficulty*.035){
            if(threat.kind==='Skid')r.slide=1.65
            else r.lane=[0,1,-1].find(l=>!items.some(o=>o.z===threat.z&&!o.value&&o.lane===l))??r.lane
          }
        }
      }
      r.x+=Math.sign(r.lane-r.x)*Math.min(Math.abs(r.lane-r.x),dt*(4+(g?.[5]||0)))
      r.phase+=dt*r.speed*1.1
      r.z+=dt*r.speed
      for(const [j,o] of items.entries()){
        if(o.z<=old||o.z>r.z||Math.round(r.x)!==o.lane)continue
        if(o.value){
          if(p&&!r.picked.has(j)){r.picked.add(j);p.money+=o.value}
        }else if(!r.jump&&(o.kind!=='Skid'||!r.slide)){
          if(!p){r.stun=.65;continue}
          if(r.shield){r.shield--;continue}
          if(o.kind==='Pit')r.pit=.61
          r.lives--
          r.hitIndex=j
          r.slide=0
          r.slow=recoverySeconds
          r.speed*=.45
          if(!r.lives)r.time=time
          return
        }
      }
      if(r.z>=length){
        r.rank=++finished;r.time=time;r.z=length
        if(p){
          r.prize=(25-r.rank)*2+level
          p.money+=r.prize
          if(r.rank<=3)p.level=Math.max(p.level,Math.min(100,level+1))
          r.record=!p.best[level]||time<p.best[level]
          if(r.record)p.best[level]=time
        }
      }
      if(p){
        const danger=items.find(o=>!o.value&&o.z>r.z&&o.z-r.z<24&&o.lane===r.lane)
        const safe=items.find(o=>o.kind==='Cash'&&o.z===danger?.z)?.lane??0
        r.warning=r.jump?'':danger?(danger.kind==='Pit'?(danger.z-r.z<r.speed*.87?'JUMP!':'HOLE!'):danger.kind==='Skid'?(danger.z-r.z<=5.6?'SKID!':'DANGER!'):danger.z-r.z<r.speed*.82?'JUMP!':safe<r.lane?'LEFT!':'RIGHT!'):
          time<1?'GO!':r.energy<18?'JOG!':r.energy>85&&!held[i]?'SPRINT!':''
      }
    })
  }
  return {players,level,items,runners,step,action,get time(){return time}}
}
export type Race=ReturnType<typeof race>
