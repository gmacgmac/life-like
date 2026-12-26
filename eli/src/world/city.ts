import {shape} from './models'
const white='#fffdf2',steel='#263349'
// Dashes between the lanes and a line along each edge, for one block of 32 metres.
export function markings(b:ReturnType<typeof shape>['add'],dash=white,edge='#ffcd34'){
  for(let i=-14;i<16;i+=4)for(const s of [-1,1])b(s*1.77,.007,i,.105,.01,1.95,dash)
  for(const s of [-1,1])b(s*5.41,.01,0,.17,.01,32,edge)
}
export function block(index:number){
  const {add:b,mesh}=shape()
  markings(b)
  for(const s of [-1,1]){
    b(s*8,.07,0,4.6,.22,32,'#c4cad1')
    b(s*5.86,.18,0,.22,.05,32,white)
    for(const z of [-8,8]){
      const k=index*4+(s+1)+(z>0?1:0),n=5+(k*7)%17
      const c=['#e5d0b9','#5785ae','#b67558','#d0ddeb','#8498bb'][k%5]
      b(s*17,n*1.6,z,14,n*3.2,15.5,c)
      b(s*17,n*3.2+1,z,9,2,9,steel)
      for(let j=1;j<n;j++){
        const y=j*3.2+1.4
        const glass=['#254364','#38608a','#5082aa','#7bb1d9'][Math.floor(4*j/n)]
        b(s*9.96,y,z,.14,2.51,15.2,glass)
        b(s*17,y,z-7.8,13.8,2.51,.15,glass)
      }
      for(let j=-7;j<8;j+=2){
        b(s*9.85,n*1.6,z+j,.14,n*3.2,.16,c)
        b(s*17+j,n*1.6,z-7.9,.17,n*3.2,.14,c)
      }
      b(s*9.8,1.68,z,.36,3,15.5,steel)
      b(s*9.3,3.3,z,1.6,.45,12,k%2?'#ec4937':'#00bbac')
      for(let j=-5;j<=5;j+=2)b(s*9.45,1.67,z+j,.4,2.9,.12,white)
      b(s*7.4,1.7,z,.34,3.4,.34,'#663831')
      for(let j=-1;j<=1;j++)b(s*7.4,4.2-Math.abs(j)*.73,z+j,2.85,3.65,2.6,j?'#42974a':'#78b844',true)
    }
    b(s*6.23,3,0,.15,6,.15,steel)
    b(s*5.3,6,0,2,.14,.24,steel)
    b(s*4.4,5.92,0,1,.25,.51,white)
    b(s*6,4.5,0,.11,2.1,1.07,index%2?'#fa3941':'#ffc71a')
    b(s*6,4.6,0,.13,.28,1.1,white)
  }
  return mesh()
}
export function finish(){
  const {add:b,mesh}=shape()
  for(const s of [-1,1])b(s*5.75,3,0,.55,6,.55,'#102032')
  for(let x=-6;x<6;x++)for(let j=0;j<2;j++){
    const c=(x+j)%2?'#112032':'#ffffff'
    b(x+.5,5+j,0,1,1,.4,c)
    b(x+.5,.023,j,1,.02,1,c)
  }
  return mesh()
}

// Split the asphalt at each opening so the pit walls are visible below the road.
export function roadway(items:{kind:string,lane:number,z:number}[]=[],asphalt='#454f62'){
  const {add:b,mesh}=shape()
  for(const lane of [-1,0,1]){
    const x=lane*3.54
    let start=-48
    for(const hole of items.filter(o=>o.kind==='Pit'&&o.lane===lane)){
      const near=hole.z-1.85,far=hole.z+1.85
      b(x,-.14,(near+start)/2,3.54,.26,near-start,asphalt)
      for(const s of [-1,1]){
        b(x+s*1.565,-.14,hole.z,.41,.26,3.7,asphalt)
        b(x+s*1.38,-1.22,hole.z,.11,2.44,3.7,'#221e31')
      }
      start=far
    }
    b(x,-.14,(688+start)/2,3.54,.26,688-start,asphalt)
  }
  for(const s of [-1,1])b(s*5.81,-.14,320,1,.26,736,asphalt)
  return mesh()
}
