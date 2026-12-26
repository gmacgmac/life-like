let audio:AudioContext|undefined,beat=0
let backing:GainNode,fx:GainNode
const key='urban-dash-audio-v1'
export function preferences(){
  try{
    const saved=JSON.parse(localStorage.getItem(key)??'{}')
    return {music:saved.music!==false,effects:saved.effects!==false}
  }catch{return {music:true,effects:true}}
}
type Mix=ReturnType<typeof preferences>
function note(bus:GainNode,freq:number,end:number,duration:number,type:OscillatorType,volume:number){
  if(!audio||!bus.gain.value)return
  const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
  osc.type=type;osc.frequency.value=freq
  osc.frequency.exponentialRampToValueAtTime(end,t+duration)
  gain.gain.value=volume;gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  osc.connect(gain).connect(bus)
  osc.start();osc.stop(t+duration)
}
function playBeat(){
  if(audio?.state!=='running'||!backing.gain.value)return
  const f=[82,82,98,82,123,110,98,110,82,82,98,82,146,123,110,98][beat%16]
  for(const ratio of [1,1.5,2])note(backing,f*ratio,f*ratio,.29,'sawtooth',.023)
  if(beat%4===0)note(backing,158,37,.28,'sine',.14)
  if(beat%4===2)note(backing,290,105,.17,'triangle',.09)
  note(backing,5300,3240,.051,'square',.006)
  beat++
}
export function mix(settings:Mix){
  if(!audio){
    if(!settings.music&&!settings.effects)return
    audio=new AudioContext()
    backing=audio.createGain();backing.connect(audio.destination)
    fx=audio.createGain();fx.connect(audio.destination)
    setInterval(playBeat,185)
  }
  backing.gain.value=Number(settings.music)
  fx.gain.value=Number(settings.effects)
  if(settings.music||settings.effects)void audio.resume()
  else void audio.suspend()
}
export function storeMix(settings:Mix){
  mix(settings)
  localStorage.setItem(key,JSON.stringify(settings))
}
export function chime(win=false){
  note(fx,win?523:830,win?1046:1245,win?.58:.15,'sine',.08)
}
export function jumpSound(){note(fx,240,680,.19,'sine',.061)}
export function splash(){for(const f of [900,1500,520])note(fx,f,f*.35,.2,'triangle',.05)}
function tune(notes:number[],gap:number,length:number,type:OscillatorType,volume:number){
  notes.forEach((f,i)=>setTimeout(()=>note(fx,f,f,length,type,volume),i*gap*1000))
}
// One sound for the surprise in each area, in the order of the areas.
export const sounds:(()=>void)[]=[
  ()=>tune([523,659,784,659,784,1046],.13,.22,'square',.035),
  ()=>note(fx,420,40,1.5,'sawtooth',.05),
  ()=>{for(const f of [87,131])note(fx,f,f*.94,2.4,'sawtooth',.05)},
  ()=>{note(fx,500,2300,.6,'sine',.035);setTimeout(()=>note(fx,130,34,.9,'triangle',.18),620)},
  ()=>tune([196,175,196,147],.14,.2,'triangle',.12),
  ()=>tune([1568,1319,1568,2093,1760],.16,.35,'sine',.045),
  ()=>tune([392,494,587,784],.2,.5,'sine',.06),
  ()=>{note(fx,75,28,2.4,'sawtooth',.11);setTimeout(()=>note(fx,58,26,1.8,'sawtooth',.08),350)},
  ()=>{for(const [wait,long] of [[0,.45],[600,1]])setTimeout(()=>{for(const f of [622,740,932])note(fx,f,f*.97,long,'sawtooth',.028)},wait)}
]
export function bump(){note(fx,155,48,.26,'triangle',.17)}
