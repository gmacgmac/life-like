import type {Mesh} from '@babylonjs/core/Meshes/mesh'
import {block} from './city'
import {midtown} from './midtown'
import {harbour} from './harbour'
import {westend} from './westend'
import {market} from './market'
import {uptown} from './uptown'
import {parkside} from './parkside'
import {eastside} from './eastside'
import {station} from './station'
import {heaven} from './heaven'
import {balloons,blackout,confetti,express,fireworks,flight,lightning,moon,parade,rainfall,rockets,snow,snowfall,storm,train,turns,type Show,type Stage,type Timing} from './surprises'

export type Area={
  // Six blocks of 32 metres that repeat along the road. A child mesh shines by itself.
  block:(index:number)=>Mesh,road:string,sky:string,haze:string,see:[near:number,far:number],
  // The surprise: what to say, when it is on, and what each player sees.
  surprise?:{news:string,on:Timing,show?:(stage:Stage)=>Show},
  // How much is hidden, from 0 to 1, and the colour that hides it.
  veil?:{on:Timing,color:string,dark?:boolean},flash?:Timing,
  // Light from the sky and the sun, and light bouncing up into the shadows.
  light?:[sky:number,sun:number],glow?:string,shiny?:boolean
}
// Fog rolls in off the sea, hangs over the road for a few seconds, then clears.
export const seaFog=turns(5,16,11,2.6)
export const areas:Area[]=[
  {block,road:'#454f62',sky:'#4fb8ff',haze:'#b8deff',see:[23,155],
    surprise:{news:'🎉 Here comes the parade!',on:confetti,show:parade}},
  {block:midtown,road:'#343a5e',sky:'#141a45',haze:'#2c2a6b',see:[30,185],light:[.9,.4],glow:'#8a86c4',
    surprise:{news:'💡 The lights are going out!',on:blackout,show:moon},veil:{on:blackout,color:'#070a1e',dark:true}},
  {block:harbour,road:'#4b5666',sky:'#8fd0ee',haze:'#d3e9f0',see:[30,190],
    surprise:{news:'🌫️ Fog is rolling in!',on:seaFog},veil:{on:seaFog,color:'#dfe8ec'}},
  {block:westend,road:'#4d4560',sky:'#5a4796',haze:'#e79ab4',see:[35,190],light:[.88,.5],glow:'#b08aa8',
    surprise:{news:'🎆 Fireworks!',on:rockets,show:fireworks}},
  {block:market,road:'#7b6c66',sky:'#5fc8ff',haze:'#ffe9c9',see:[30,175],glow:'#a99a8c',
    surprise:{news:'🍉 Look out for rolling fruit!',on:turns(1,1e6,1e6)}},
  {block:uptown,road:'#5b6680',sky:'#a9cdf6',haze:'#e9f1ff',see:[25,160],glow:'#a7b0c8',
    surprise:{news:'❄️ It is snowing!',on:snowfall,show:snow}},
  {block:parkside,road:'#5d6a68',sky:'#6fcbff',haze:'#d9f3e4',see:[35,190],glow:'#93a890',
    surprise:{news:'🎈 Hot-air balloons!',on:flight,show:balloons}},
  {block:eastside,road:'#39424f',sky:'#75839a',haze:'#a5b0c0',see:[18,140],light:[.86,.4],
    surprise:{news:'🌧️ Rain! Puddles slow you down',on:rainfall,show:storm},flash:lightning},
  {block:station,road:'#5a5662',sky:'#f7c78a',haze:'#ffe8cb',see:[30,185],glow:'#a8928c',
    surprise:{news:'🚂 Here comes the express!',on:express,show:train}},
  {block:heaven,road:'#e0961a',sky:'#ffc4e4',haze:'#ffe6f3',see:[40,200],glow:'#efc9d6',shiny:true}
]
