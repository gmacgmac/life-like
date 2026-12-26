import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {shape} from './models'

// Fruit bigger than life, so it can be seen at a sprint. Stripes and leaves show that it is rolling.
export function rollingFruit(kind:number):Mesh{
  const {add:b,tube,mesh}=shape(),radius=[.72,.56,.6,.58][kind]
  if(kind===0){
    for(let k=0;k<12;k++)tube([[-.95,0,0,k%2?'#1f7a3a':'#8fdc5a'],[-.8,.42,.42],[-.4,.68,.68],[0,.72,.72],[.4,.68,.68],[.8,.42,.42],[.95,0,0]],{along:'z',sides:2,steps:2,arc:[k*Math.PI/6,(k+1)*Math.PI/6]})
  }else{
    const [skin,mark]=[[],['#ff951c','#ffb95a'],['#e02f36','#ff8a7a'],['#ffd52e','#e39a12']][kind]
    b(0,0,0,radius*2,radius*2,radius*2,skin,true)
    for(let k=0;k<5;k++){const a=k*1.26;b(Math.sin(a)*radius*.86,Math.cos(a)*radius*.86,-.1,.3,.3,.42,mark,true)}
    b(0,0,-radius*.98,.2,.2,.3,'#6b4a2a',true);b(.24,.1,-radius*.98,.46,.22,.12,'#4aa84a',true)
  }
  const m=mesh();m.metadata={radius}
  return m
}
export function puddle(k:number):Mesh{
  const {add:b,mesh}=shape(),w=2.5+k%3*.25
  // Flat shapes laid on each other, lighter towards the middle, like sky in the water.
  for(const [x,z,wide,long,y,color] of [[0,0,w,2.3,.02,'#6f93b8'],[.5,.8,1.7,1.3,.021,'#6f93b8'],[-.6,-.7,1.5,1.2,.022,'#6f93b8'],[0,0,w*.78,1.75,.034,'#9cc3e6'],[-.3,.3,.9,.5,.046,'#e3f3ff']] as [number,number,number,number,number,string][])b(x,y,z,wide,.03,long,color,true)
  return mesh()
}
export function splash():Mesh{
  const {add:b,mesh}=shape()
  for(let k=0;k<16;k++){const a=k*Math.PI/8,r=.7+k%3*.16;b(Math.sin(a)*r,.2+k%4*.17,Math.cos(a)*r,.14,.24,.14,k%2?'#d6ecfb':'#8fc0e6',true)}
  return mesh()
}
