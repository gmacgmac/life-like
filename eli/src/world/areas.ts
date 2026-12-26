import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {block} from './city'
import {harbour,seaFog} from './harbour'
import {heaven} from './heaven'

export type Area={
  // Six blocks of 32 metres that repeat along the road.
  block:(index:number)=>Mesh,road:string,sky:string,haze:string,see:[near:number,far:number],
  // How thick the fog is, from 0 to 1, this many seconds into a race.
  fog?:(seconds:number)=>number,
  // Light bouncing up into the shadows, and whether the road and coins gleam.
  glow?:string,shiny?:boolean,
  // Areas that still share the first area's buildings vary them a little.
  shared?:{tint:string,tall:number}
}
const central:Area={block,road:'#454f62',sky:'#4fb8ff',haze:'#b8deff',see:[23,155]}
const like=(tint:string,tall:number):Area=>({...central,shared:{tint,tall}})
export const areas:Area[]=[
  central,
  like('#fff0d2',1.02),
  {block:harbour,road:'#4b5666',sky:'#8fd0ee',haze:'#d3e9f0',see:[30,190],fog:seaFog},
  like('#ffdfcc',1.06),like('#f4e8ff',1.08),like('#ffffff',1.1),like('#fff0d2',1.12),like('#dbf6ff',1.14),like('#ffdfcc',1.16),
  {block:heaven,road:'#e0961a',sky:'#ffc4e4',haze:'#ffe6f3',see:[40,200],glow:'#efc9d6',shiny:true}
]
// The title screen only visits areas with a look of their own.
export const tour=areas.flatMap((a,i)=>a.shared?[]:[i])
