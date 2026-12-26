import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { CreateBoxVertexData } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateSphereVertexData } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import { Color3 } from '@babylonjs/core/Maths/math.color'

const cube=CreateBoxVertexData({size:1}),ball=CreateSphereVertexData({segments:6,diameter:1})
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
  function mesh(){
    const data=new VertexData()
    Object.assign(data,{positions,normals,indices,colors:rgba})
    const m=new Mesh('model')
    data.applyToMesh(m)
    return m
  }
  return {add,mesh}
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
