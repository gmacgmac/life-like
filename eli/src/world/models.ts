import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { CreateBoxVertexData } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateSphereVertexData } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { Color3 } from '@babylonjs/core/Maths/math.color'

// One cross-section of a tube: place along the axis, half width, half depth, colour, then offsets.
export type Ring=[at:number,wide:number,deep:number,color?:string,x?:number,z?:number]
const cube=CreateBoxVertexData({size:1}),ball=CreateSphereVertexData({segments:6,diameter:1})
// Which way round Babylon lists a triangle's corners, read from its own ball.
const winding=(()=>{
  const p=ball.positions!,n=ball.normals!,at=(i:number)=>[p[i*3],p[i*3+1],p[i*3+2]]
  for(let i=0;i<ball.indices!.length;i+=3){
    const [a,b,c]=[0,1,2].map(k=>ball.indices![i+k]),side=facing(at(a),at(b),at(c),[n[a*3],n[a*3+1],n[a*3+2]])
    if(Math.abs(side)>1e-6)return Math.sign(side)
  }
  return 1
})()
function facing(a:number[],b:number[],c:number[],n:number[]){
  const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i])
  return (u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]
}
export function shape(){
  const positions:number[]=[],normals:number[]=[],indices:number[]=[],rgba:number[]=[]
  function add(x:number,y:number,z:number,w:number,h:number,d:number,color:string,round=false){
    const v=round?ball:cube,c=Color3.FromHexString(color),start=positions.length/3
    for(let i=0;i<v.positions!.length;i+=3){
      positions.push(x+v.positions![i]*w,y+v.positions![i+1]*h,z+v.positions![i+2]*d)
      const nx=v.normals![i]/w,ny=v.normals![i+1]/h,nz=v.normals![i+2]/d
      const size=Math.hypot(nx,ny,nz)
      normals.push(nx/size,ny/size,nz/size)
      rgba.push(c.r,c.g,c.b,1)
    }
    for(const i of v.indices!)indices.push(i+start)
  }
  // A smooth skin stretched over the rings. A ring's colour runs until the next ring that has one.
  // An arc (from, to, in radians, 0 is the front) makes a curved patch instead of a full tube.
  function tube(rings:Ring[],{along='y' as 'y'|'z',sides=16,steps=3,square=2,arc=[0,Math.PI*2]}={}){
    const whole=arc[1]-arc[0]>6.28,columns=whole?sides:sides+1
    const rows:{v:number[],c:string}[]=[]
    let color=rings[0][3]??'#ffffff'
    rings.forEach((ring,i)=>{
      color=ring[3]??color
      const last=i===rings.length-1
      for(let s=0;s<(last?1:steps);s++){
        const t=s/steps
        rows.push({c:color,v:[0,1,2,4,5].map(k=>{
          const [a,b,c,d]=[-1,0,1,2].map(o=>Number(rings[Math.max(0,Math.min(rings.length-1,i+o))][k]??0))
          const w=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
          return k===1||k===2?Math.max(0,w):w
        })})
      }
    })
    const point=(j:number,k:number)=>{
      const [at,w,d,x,z]=rows[Math.max(0,Math.min(rows.length-1,j))].v,a=arc[0]+(arc[1]-arc[0])*k/sides
      const bend=(n:number)=>Math.sign(n)*Math.abs(n)**(2/square)
      const p=x+bend(Math.sin(a))*w,q=z+bend(Math.cos(a))*d
      return along==='y'?[p,at,q]:[p,q,at]
    }
    const normal=(j:number,k:number)=>{
      const [at,w,d,x,z]=rows[j].v,here=point(j,k)
      const middle=along==='y'?[x,at,z]:[x,z,at],axis=along==='y'?[0,1,0]:[0,0,1]
      if(w+d<1e-4){
        const end=Math.sign(at-rows[j?j-1:1].v[0])
        return axis.map(n=>n*end)
      }
      const a=point(j+1,k),b=point(j-1,k),e=point(j,k+1),f=point(j,k-1)
      const u=a.map((v,i)=>v-b[i]),v=e.map((v,i)=>v-f[i])
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
      const size=Math.hypot(...n)||1,out=n.reduce((sum,v,i)=>sum+v*(here[i]-middle[i]),0)<0?-1:1
      return n.map(v=>v*out/size)
    }
    const row=(j:number,hex:string)=>{
      const first=positions.length/3,c=Color3.FromHexString(hex)
      for(let k=0;k<columns;k++){
        positions.push(...point(j,k));normals.push(...normal(j,k));rgba.push(c.r,c.g,c.b,1)
      }
      return first
    }
    const corner=(i:number)=>positions.slice(i*3,i*3+3)
    let near=row(0,rows[0].c)
    for(let j=0;j<rows.length-1;j++){
      // Repeat the row where the colour changes, so kit edges stay crisp.
      if(j&&rows[j].c!==rows[j-1].c)near=row(j,rows[j].c)
      const far=row(j+1,rows[j].c)
      for(let k=0;k<sides;k++){
        const n=(k+1)%columns
        for(const [a,b,c] of [[near+k,near+n,far+k],[far+k,near+n,far+n]]){
          const side=facing(corner(a),corner(b),corner(c),normals.slice(a*3,a*3+3))+
            facing(corner(a),corner(b),corner(c),normals.slice(c*3,c*3+3))
          if(side*winding<0)indices.push(a,c,b);else indices.push(a,b,c)
        }
      }
      near=far
    }
  }
  // Half a hoop standing across the road: middle, inner radius, thickness and depth.
  function arch(x:number,y:number,z:number,radius:number,thick:number,deep:number,color:string,parts=28){
    const c=Color3.FromHexString(color),out=radius+thick
    const at=(k:number,r:number,side:number)=>{
      const a=k/parts*Math.PI
      return [x+Math.cos(a)*r,y+Math.sin(a)*r,z+side*deep/2]
    }
    const face=(corners:number[][],n:number[])=>{
      const first=positions.length/3
      for(const p of corners){positions.push(...p);normals.push(...n);rgba.push(c.r,c.g,c.b,1)}
      const [p,q,r]=corners,ahead=facing(p,q,r,n)*winding>0
      indices.push(first,first+(ahead?1:2),first+(ahead?2:1),first,first+(ahead?2:3),first+(ahead?3:2))
    }
    for(let k=0;k<parts;k++){
      const a=(k+.5)/parts*Math.PI,n=[Math.cos(a),Math.sin(a),0]
      face([at(k,out,-1),at(k+1,out,-1),at(k+1,out,1),at(k,out,1)],n)
      face([at(k,radius,-1),at(k+1,radius,-1),at(k+1,radius,1),at(k,radius,1)],n.map(v=>-v))
      for(const s of [-1,1])face([at(k,radius,s),at(k+1,radius,s),at(k+1,out,s),at(k,out,s)],[0,0,s])
    }
  }
  function mesh(){
    const data=new VertexData()
    Object.assign(data,{positions,normals,indices,colors:rgba})
    const m=new Mesh('model')
    data.applyToMesh(m)
    return m
  }
  return {add,tube,arch,mesh}
}
// Race numbers are drawn from seven bars, like a digital clock. They bend round the chest and tilt with the tummy.
export function digits(add:ReturnType<typeof shape>['add'],bib:number,y:number,z:number,size:number,ink:string,tilt=0){
  const text=String(bib),side=Math.sign(z)
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  for(const [k,digit] of [...text].entries()){
    const x=(k-(text.length-1)/2)*.101
    for(const bar of segments[Number(digit)]){
      const flat='agd'.includes(bar)
      const dx=flat?0:'bc'.includes(bar)?.032:-.032
      const dy=flat?(1-'agd'.indexOf(bar))*.069:'bf'.includes(bar)?.034:-.034
      const across=(x+dx)*size
      add(-side*across,y+dy*size,z-side*(dy*size*tilt+across**2*1.9),(flat?.081:.022)*size,(flat?.021:.081)*size,.034,ink)
    }
  }
}
// Sign writing on a grid of three by five squares, read by someone running up the road.
const font:Record<string,string>={
  A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
  G:'011100101101011',H:'101101111101101',I:'111010010010111',K:'101101110101101',L:'100100100100111',M:'101111111101101',
  N:'110101101101101',O:'111101101101111',P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',
  U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',' ':'000000000000000'
}
export function letters(add:ReturnType<typeof shape>['add'],text:string,x:number,y:number,z:number,size:number,ink:string,down=false){
  for(const [k,letter] of [...text].entries()){
    const at=(k-(text.length-1)/2)*(down?-6.2:4)
    for(const [i,on] of [...font[letter]].entries())if(on==='1')
      add(x+((down?0:at)+i%3-1)*size,y+((down?at:0)+2-Math.floor(i/3))*size,z,size*.96,size*.96,.1,ink)
  }
}
const dark='#18233b',white='#fffbee',gold='#ffbe19'
export function object(kind:string){
  const a=shape(),b=a.add
  if(kind==='Pit'){
    b(0,-2.39,0,2.79,.18,3.77,'#050817')
    for(const s of [-1,1]){
      b(0,-1.21,s*1.9,2.74,2.4,.13,'#17182a')
      for(let j=0;j<5;j++)b(0,-.19-j*.38,s*1.825,2.73,.07,.07,'#343042')
      for(let j=0;j<12;j++){
        const color=j%2?gold:'#121527'
        b((j-5.5)*.252,.04,s*1.97,.252,.099,.29,color)
        b(s*1.462,.04,(j-5.5)*.31,.22,.099,.309,color)
      }
      for(const z of [-1.64,1.64]){
        b(1.46*s,.1,z,.36,.11,.36,dark)
        for(let j=0;j<7;j++){
          const w=.29-j*.035
          b(1.46*s,.18+j*.09,z,w,.095,w,j===3||j===4?white:'#ff5417')
        }
      }
    }
  }else if(kind==='Drop'){
    // A banana skin, bigger than life so it can be seen at a sprint.
    b(0,.3,0,.62,.6,.62,'#ffe135',true)
    b(0,.72,0,.2,.42,.2,'#6b4a12',true)
    for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
      b(x*.48,.24,z*.48,x?.86:.42,.24,z?.86:.42,'#ffd400',true)
      b(x*.92,.1,z*.92,x?.5:.34,.15,z?.5:.34,'#fff3a0',true)
    }
  }else if(kind==='Coin'){
    b(0,.79,0,.61,.61,.16,gold,true);b(0,.79,-.08,.39,.39,.05,'#ffeb55',true)
    b(0,.79,-.12,.09,.25,.04,'#da7c0e')
  }else if(kind==='Cash'){
    b(0,.57,0,1,.51,.07,'#056e47');b(0,.57,-.04,.91,.43,.03,'#71ff91')
    b(0,.57,-.07,.3,.36,.05,'#11934c',true)
  }else if(kind==='Tall'){
    // The Extreme gate reaches above a jump, so it looks as if it can only be skidded under.
    for(const s of [-1,1])b(s*1.32,2.9,0,.16,5.8,.18,dark)
    for(const y of [2.12,3.3,4.48,5.5]){
      b(0,y,0,2.95,.8,.28,'#c01237')
      for(let j=-3;j<=3;j++)b(j*.43,y,-.15,.21,.77,.04,white)
    }
  }else if(kind==='Skid'||kind==='Works'){
    for(const s of [-1,1])b(s*1.32,1,0,.16,2,.18,dark)
    const y=kind==='Skid'?2.12:.92
    b(0,y,0,2.95,.8,.28,'#ff4914')
    for(let j=-3;j<=3;j++)b(j*.43,y,-.15,.21,.77,.04,white)
    if(kind==='Works')b(0,.31,0,2.95,.55,.3,dark)
  }else if(kind==='Lamp'){
    b(0,2.6,0,.18,5.2,.18,dark);b(0,.6,0,.48,1.2,.46,gold)
    b(.42,5.2,0,1.1,.24,.55,dark)
  }else if(kind==='Telephone'){
    b(0,1.46,0,1.54,2.92,1.42,'#ef2133')
    for(const x of [-.43,0,.43])for(let y=.5;y<2.6;y+=.45)b(x,y,-.72,.35,.38,.04,dark)
    b(0,2.69,-.72,1.29,.22,.05,white)
  }else{
    const car=kind==='Car',h=car?1.56:3.3,d=car?3.8:7,w=car?2.36:2.84
    const c=car?gold:kind==='Train'?'#e5edf9':'#f3273e'
    b(0,h*.44,d/2,w,h*.6,d,c)
    b(0,h*.82,d/2,w*.93,h*.32,d*(car?.61:.98),dark)
    b(0,h,d/2,w,.16,d*(car?.65:1),c)
    b(0,.49,0,w,.19,.16,dark)
    b(0,.72,-.02,.59,.19,.08,white)
    for(const s of [-1,1]){
      b(s*w*.38,h*.58,-.03,.46,.19,.12,'#ff3930')
      for(const z of [.65,d-.65])b(s*w*.43,.34,z,.39,.74,.83,dark,true)
    }
  }
  return a.mesh()
}
