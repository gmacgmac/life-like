// One stride of a sprinter: angles in radians for one leg at eight moments, starting as the foot lands.
// Hip and knee bend forwards and back; foot is its tilt against the ground, heel up is positive.
const run={hip:[.42,.12,-.3,-.5,-.2,.55,1.12,.86],knee:[.3,.52,.36,.5,1.55,2,1.45,.55],foot:[-.1,0,.12,.85,1.1,.7,.2,-.12]}
const jog={hip:[.34,.12,-.16,-.34,-.12,.32,.66,.56],knee:[.22,.46,.34,.42,1.12,1.42,1.02,.42],foot:[-.14,0,.08,.62,.8,.5,.12,-.15]}

// Smooth loop through evenly spaced values. Phase counts whole strides.
export function loop(values:number[],phase:number){
  const n=values.length,p=((phase%1)+1)%1*n,i=Math.floor(p),t=p-i
  const [a,b,c,d]=[-1,0,1,2].map(o=>values[(i+o+n)%n])
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
}
export function leg(phase:number,effort:number){
  const at=(k:keyof typeof run)=>loop(jog[k],phase)*(1-effort)+loop(run[k],phase)*effort
  return {hip:at('hip'),knee:at('knee'),foot:at('foot')}
}
