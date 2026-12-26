import {shape} from '../world/models'
import {athlete} from './athlete'
import {styles} from './outfits'

// Each style says how high it sits, so it clears hair, ears and antennae.
function crown(){
  const {add,mesh}=shape()
  const points=10
  for(let k=0;k<points;k++){
    const a=k/points*Math.PI*2,x=Math.sin(a)*.3,z=Math.cos(a)*.3
    add(x,.05,z,.24,.15,.24,'#ffc814',true)
    add(x,.16,z,.14,.27,.14,'#ffdf3d',true)
    add(x,.3,z,.085,.085,.085,k%2?'#ff3b5c':'#fff6c9',true)
  }
  return mesh()
}

export const hero=(i:number,bib=1,crowned=false)=>athlete(styles[i],bib,crowned?crown():undefined)
