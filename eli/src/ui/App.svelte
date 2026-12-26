<script lang="ts">
  import {layout,press} from '../engine/input/keyboard'
  import {onMount} from 'svelte'
  import {start} from '../engine/core/start'
  import {mix,storeMix,preferences,chime,jumpSound,bump,splash,sounds} from '../engine/audio/music'
  import {profile,race,names,colors,upgrades,districts,areaOf,inHeaven,unlock,cost,maxGear,championTiers,length,difficulties,extremeLevel,crownPrize,type Race,type Player} from '../gameplay/race'
  import {areas} from '../world/areas'
  import './style.css'
  let canvas:HTMLCanvasElement
  const key='urban-dash-v1'
  // Fill in anything a save from an older version does not have yet.
  const stored:Player[]|null=JSON.parse(localStorage.getItem(key)??'null')
  let list:Player[]=$state(stored?.map(p=>({...profile(p.name),...p}))??[profile('Player 1'),profile('Player 2')])
  let ids=$state([0,1]),count=$state(1),edit=$state(0),page=$state('home')
  let p=$derived(list[ids[edit]])
  let team=$derived(ids.slice(0,count).map(i=>list[i]))
  let max=$derived(Math.max(...team.map(x=>x.level)))
  let level=$state(1),diff=$state(1),sound=$state(preferences()),paused=$state(false)
  let run=$state.raw<Race>(),hud=$state.raw<Race['runners']>([]),clock=$state(0)
  const keys=new Set<string>()
  const controls=$derived(layout(count))
  // How long to enjoy the finish before the results cover it.
  const finale=2.6
  let finishing=0
  const portraits:HTMLElement[]=$state([])
  // A different area on the title screen each time.
  let stop=$state(Math.floor(Math.random()*areas.length))
  let place=$derived(run?areaOf(run.level):page==='home'?stop:areaOf(Math.min(level,max)))
  // Say what is happening as a surprise starts, then get out of the way.
  const newsSeconds=4
  let news=$derived.by(()=>{
    const s=areas[place].surprise
    return run&&page==='race'&&s&&s.on(clock)>0&&!s.on(clock-newsSeconds)?s.news:''
  })
  let flash=$derived(!!run&&page==='race'&&(areas[place].flash?.(clock)??0)>0)
  let saved='',error=$state('')
  function save(){
    const s=JSON.stringify(list)
    if(s!==saved){try{localStorage.setItem(key,s);saved=s}catch{error='Save unavailable'}}
  }
  function toggle(channel:keyof typeof sound){
    sound[channel]=!sound[channel]
    try{storeMix(sound)}catch{error='Audio preference could not be saved'}
    if(channel==='effects'&&sound.effects)chime()
  }
  function go(to:string){
    save();if(to==='home')stop=(stop+1)%areas.length
    page=to;paused=false;keys.clear()
    if(to!=='results')run=undefined
    mix(sound)
  }
  function setup(n:number){
    count=n;edit=0;level=Math.max(...ids.slice(0,n).map(i=>list[i].level));go('setup')
  }
  function play(){
    go('race')
    run=race(controls.map(c=>team[c.player]),Math.min(level,max),diff)
    hud=run.runners.slice(0,count).map(r=>({...r}));clock=-3;finishing=0
  }
  function choose(i:number){
    const other=1-edit
    if(ids[other]===i)ids[other]=ids[edit]
    ids[edit]=i
    level=Math.min(level,max)
  }
  function down(e:KeyboardEvent){
    if(page!=='race'||!run)return
    if(!paused&&(e.code==='Space'||e.code.startsWith('Arrow')))e.preventDefault()
    if(e.repeat)return
    if(e.code==='Escape'){paused=!paused;keys.clear();return}
    if(paused)return
    if(press(run,e.code))jumpSound()
    keys.add(e.code)
  }
  onMount(()=>start(canvas,dt=>{
    if(run&&page==='race'&&!paused){
      const money=run.players.map(x=>x.money),quiet=!news,calm=!flash
      for(const [i,c] of controls.entries())if(keys.has(c.move[1]))run.action(i,0)
      run.step(dt,controls.map(c=>keys.has(c.sprint)))
      if(hud.some((r,i)=>r.lives>run!.runners[i].lives||r.bumped<run!.runners[i].bumped))bump()
      if(hud.some((r,i)=>r.wet<run!.runners[i].wet))splash()
      hud=run.runners.slice(0,count).map(r=>({...r}));clock=run.time
      if(quiet&&news)sounds[place]?.()
      if(calm&&flash)sounds[place]?.()
      if(run.players.some((x,i)=>x.money>money[i]))chime(hud.some(x=>!!x.rank))
      save()
      if(hud.every(r=>r.rank||(!r.lives&&!r.slow))&&(finishing+=dt)>(hud.some(r=>r.rank)?finale:0)){
        // Let the rest of the field finish before showing the podium.
        while(run.runners.some(r=>r.lives&&!r.rank))run.step(.05,[])
        page='results';if(hud.some(r=>r.rank))chime(true)
      }
    }
    return {home:page==='home',race:run,area:place,hero:p.hero,crown:p.crown,paused,
      portraits:page==='race'?portraits.slice(0,count).map(x=>x.getBoundingClientRect()):[]}
  }))
</script>

{#snippet audioControls()}
  <div class="audio">
    <button aria-pressed={sound.music} onclick={()=>toggle('music')}>Music {sound.music?'On':'Off'}</button>
    <button aria-pressed={sound.effects} onclick={()=>toggle('effects')}>Effects {sound.effects?'On':'Off'}</button>
  </div>
{/snippet}
<svelte:window onkeydown={down} onkeyup={e=>keys.delete(e.code)}
 onblur={()=>{keys.clear();if(page==='race')paused=true}} onpagehide={save}/>
<canvas bind:this={canvas} aria-label="Urban Dash city"></canvas>
{#if error}<aside>{error}</aside>{/if}
{#if page!=='race'&&page!=='results'}
  <div class="shade"></div>
  <header><b class="brand">◆ &nbsp; URBAN DASH</b>
    {@render audioControls()}</header>
{/if}
{#if page==='home'}
  <main class="home">
    <div class="tag">CITY SERIES &nbsp; / &nbsp; {String(stop+1).padStart(2,'0')} &nbsp; {districts[stop].toUpperCase()}</div>
    <h1>URBAN<br><em>DASH</em></h1>
    <div class="sub">24 RUNNERS &nbsp; • &nbsp; 100 LEVELS</div>
    <button class="primary" onclick={()=>setup(1)}>1 PLAYER <span>➜</span></button>
    <button onclick={()=>setup(2)}>2 PLAYERS <span>➜</span></button>
    <button class="plain" onclick={()=>{count=1;edit=0;go('shop')}}>UPGRADE SHOP</button>
  </main>
{:else if page==='setup'||page==='shop'}
  <main class="panel">
    <div class="row"><button onclick={()=>{edit=0;go(page==='shop'?'setup':'home')}}>‹ BACK</button>
      <b class="cash">● {p.money}</b></div>
    <h2>{page==='shop'?'Upgrade shop':'Race setup'}</h2>
    {#if count===2}
      <div class="row">{#each controls as c,side}
        <button class={{active:edit===c.player}} onclick={()=>edit=c.player}>{side?'Right':'Left'} · {team[c.player].name}</button>
      {/each}</div>
    {/if}
    <div class="row">
      <select aria-label="Profile" value={ids[edit]} onchange={e=>choose(+e.currentTarget.value)}>
        {#each list as person,i}<option value={i}>{person.name} · LV {person.level}</option>{/each}
      </select>
      <button onclick={()=>{list.push(profile('Runner '+(list.length+1)));choose(list.length-1);save()}}>+ NEW</button>
    </div>
    {#if page==='setup'}
      <label>Nickname <input maxlength="15" bind:value={p.name} onchange={()=>{p.name=p.name.trim()||'Runner';save()}}/></label>
      <h3>Choose your runner</h3>
      <div class="grid">
        {#each names as name,i}
          <button class={{active:p.hero===i}} disabled={p.level<unlock(i)} onclick={()=>{p.hero=i;save()}}>
            <i style:background={colors[i]}></i>{name}{p.level<unlock(i)?' · '+unlock(i):''}
          </button>
        {/each}
      </div>
      <div class="row">
        <select aria-label="Level" bind:value={level}>
          {#each Array(max) as _,i}<option value={i+1}>LV {i+1} · {districts[areaOf(i+1)]}</option>{/each}
        </select>
        <select aria-label="Difficulty" bind:value={diff}>
          {#each difficulties as d,i}<option value={i}>{d}</option>{/each}
        </select>
      </div>
      {#if inHeaven(Math.min(level,max))}
        <p class="extreme">✨ <b>Welcome to Coin Heaven!</b> A golden path with nothing but coins. Nothing to dodge and nobody to beat, so just enjoy it.</p>
      {:else if diff===extremeLevel}
        <p class="extreme">{#if team.some(x=>x.crown)}👑 <b>{team.filter(x=>x.crown).map(x=>x.name).join(' and ')}</b> {team.every(x=>x.crown)&&count===2?'wear':'wears'} the crown. The champion is faster now and wants it back!
        {:else}👑 Beat the <b>Golden Champion</b> and come first to win the crown and {crownPrize} coins!{/if}<br>
        Rivals block you and drop banana skins. Skid under the tall red gates: you can't jump those.</p>
      {/if}
      <p>{count===2?"Left · P2":"P1"} &nbsp; {controls[0].help}<br>
      {#if count===2}Right · P1 &nbsp; {controls[1].help}<br>{/if}
      {#if inHeaven(Math.min(level,max))}Steer to swoop along the coins. Release sprint to recharge.
      {:else}Jump over holes and steer to grab coins. Release sprint to recharge.<br>
      Three lives per race. Crashes slow you down. Keep all your coins!<br>Top 3 unlocks the next level.{/if}</p>
      <div class="row"><button onclick={()=>go('shop')}>SHOP</button>
      <button class="primary" onclick={play}>START RACE ➜</button></div>
    {:else}
      <p>Upgrades stay with your profile, even after a crash.</p>
      {#each upgrades as name,i}
        {const price = $derived(cost(p.gear[i]))}
        <div class="row"><b>{name} · {p.gear[i]}/{maxGear}</b>
          <button disabled={p.money<price||p.gear[i]>=maxGear} onclick={()=>{p.money-=price;p.gear[i]++;save();chime()}}>{p.gear[i]>=maxGear?'MAX':'● '+price}</button></div>
      {/each}
      <p>Each shield saves a heart. After 5 hits you wobble too. Turbo starts by itself when you sprint, every 15 seconds.</p>
    {/if}
  </main>
{:else if run&&page==='race'}
  {#each hud as r,i}
    {const champion = $derived(run.runners.find(o=>o.champion))}
    {const gap = $derived(champion?Math.round(champion.z-r.z):0)}
    {const rank = $derived(r.rank||1+run.runners.filter(o=>o.lives&&o.z>r.z).length)}
    <section style:left={i*100/count+'%'} style:width={100/count+'%'}>
      <div class="stats">
        <b>{r.p.name}</b><strong>{run.heaven?'✨':r.lives?'#'+rank+'/24':'OUT'}</strong><b class="cash">● {r.p.money}</b>
        <progress max={length} value={r.z}></progress>
        <small>{Math.floor(r.z)} / 600 m</small>{#if run.heaven}<b class="cash">{r.picked.size} caught</b>{:else}<b style="color:#ff637e" aria-label={r.lives+' lives'}>{'♥'.repeat(r.lives)}{'♡'.repeat(3-r.lives)}</b>{/if}<small>{(r.time||Math.max(0,clock)).toFixed(1)}s</small>
        {#if champion}<div class="champion">👑 Champion {champion.rank?'finished':gap>0?gap+' m ahead':gap<0?-gap+' m behind':'level with you'}</div>{/if}
        {#if news}<div class="champion">{news}</div>{/if}
      </div>
      <div class="cue">{r.rank?(run.heaven?'WOW!':'FINISHED #'+r.rank):!r.lives?'OUT OF LIVES':r.slow>0?'SLOWED!':clock<0?Math.ceil(-clock):r.warning}</div>
      <div class="foot"><div class="portrait" bind:this={portraits[i]}></div><div class="energy">
        <b>⚡ ENERGY {r.shield?' · SHIELD '+r.shield:''}</b>
        <progress max="100" value={r.energy}></progress>
        <small>{controls[i].help}</small>
      </div></div>
    </section>
  {/each}
  <button class="pause" aria-label="Pause" onclick={()=>paused=true}>Ⅱ</button>
  {#if paused}
    <div class="overlay"><article><h2>Paused</h2><button class="primary" onclick={()=>paused=false}>RESUME</button>
    <button onclick={()=>go('setup')}>LEAVE RACE</button>
    {@render audioControls()}</article></div>
  {/if}
{:else if run}
  <div class="overlay">
    {#if hud.some(r=>r.rank>0&&r.rank<=3)}
      {#each Array(70) as _,i}<div class="confetti" style:left={i*1.43+'%'} style:background={colors[i%8]} style:animation-delay={-i*.13+'s'}></div>{/each}
    {/if}
    <article><div class="tag">LEVEL {run.level} &nbsp; / &nbsp; RESULTS</div>
    <h2>{run.heaven?'Coin Heaven!':hud.some(r=>r.crown==='won')?'You won the crown!':hud.some(r=>r.crown==='lost')?'The champion took your crown!':hud.some(r=>r.crown==='kept')?'You kept the crown!':hud.some(r=>r.rank>0&&r.rank<=3)?'Podium finish!':hud.every(r=>!r.lives)?'Out of lives':'Race complete'}</h2>
    {#if !run.heaven}<div class="podium">
      {#each [2,1,3] as rank}
        {const a = $derived(run.runners.find(r=>r.rank===rank))}
        <b style:height={115-rank*20+'px'}>#{rank}<br>{a?.p?.name??(a?.champion?'👑 Champion':a?names[a.hero]:'Racing…')}</b>
      {/each}
    </div>{/if}
    {#each hud as r}
      {#if run.heaven}
        <h3>✨ {r.p.name} caught {r.picked.size} coins!</h3>
        <p>Worth ● {r.picked.size*run.items[0].value} · Prize +{r.prize} · Balance {r.p.money}</p>
      {:else if r.rank}
      <h3>#{r.rank} {r.p.name} · {r.time.toFixed(2)}s</h3>
      <p>Best {r.best.toFixed(2)}s · Prize +{r.prize} · Balance {r.p.money}</p>
      {:else}
        <h3>{r.p.name} · {Math.floor(r.z)} m</h3>
        <p>Out of lives. You kept all {r.p.money} coins!</p>
      {/if}
      {#if r.crown}<p class="extreme">👑 {r.crown==='won'?`${r.p.name} won the crown and ${crownPrize} coins! The champion will come back faster, so spend them in the shop.`:
        r.crown==='kept'?`${r.p.name} kept the crown! ${r.rank===1?r.p.championTier<championTiers?'The champion will be even faster next time.':'The champion is at top speed now!':''}`:
        `The champion took the crown from ${r.p.name}. Upgrade and win it back!`}</p>{/if}
    {/each}
    {#if hud.some(r=>!r.lives)||(run.extreme&&!hud.some(r=>r.rank===1))}
      <button class="primary" onclick={play}>TRY AGAIN ➜</button>
    {/if}
    <button class="primary" onclick={()=>{level=Math.min(level+1,max);go('setup')}}>NEXT RACE ➜</button>
    <button onclick={()=>go('shop')}>UPGRADE SHOP</button>
    <button onclick={()=>go('home')}>HOME</button></article>
  </div>
{/if}
