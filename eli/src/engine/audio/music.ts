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
export function foghorn(){for(const f of [87,131])note(fx,f,f*.94,2.4,'sawtooth',.05)}
export function bump(){note(fx,155,48,.26,'triangle',.17)}
