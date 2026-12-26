import type {Style} from './athlete'

export const blaze:Style={
  skin:'#c98255',shade:'#a9643d',lip:'#a4503f',iris:'#7a4526',hair:'#2b1719',
  kit:'#ff5025',trim:'#ffcf30',shorts:'#1a2238',sock:'#fbfcff',shoe:'#ff5025',sole:'#fbfcff',accent:'#ffcf30',
  // Swept back like a flame, short at the sides, held by a sweatband.
  hairdo({add,tube},{hair,kit,trim}){
    add(0,.31,-.036,.324,.322,.344,hair,true)
    tube([[.292,.156,.18,kit,0,-.016],[.298,.168,.2,undefined,0,-.018],[.318,.17,.202,trim,0,-.02],[.326,.17,.202,kit,0,-.021],
      [.344,.168,.2,undefined,0,-.022],[.35,.154,.182,undefined,0,-.022]],{sides:28,steps:1})
    // Fewer, thicker locks than real hair, longest in the middle and all blown back.
    const locks=[[0,.075,1],[-.062,.06,.8],[.062,.06,.84],[-.032,.02,1.12],[.036,.012,1.2],[-.088,.005,.74],[.09,0,.78],
      [0,-.035,1.24],[-.062,-.05,1],[.062,-.055,1.04],[-.028,-.095,1.06],[.034,-.1,1],[-.082,-.1,.74],[.084,-.105,.72],[0,-.145,.8]]
    for(const [x,z,size] of locks){
      const y=.43-Math.abs(x)*.5-Math.max(0,-z-.06)*.55,h=.2*size,w=.052
      tube([[y-.05,w*.7,w*.8,hair,x,z],[y+h*.2,w,w*1.1,undefined,x*1.1,z-.004],[y+h*.5,w*.82,w,'#a5341a',x*1.22,z-.03],
        [y+h*.76,w*.5,w*.7,kit,x*1.3,z-.075],[y+h*.93,w*.22,w*.36,trim,x*1.3,z-.125],[y+h,0,0,undefined,x*1.28,z-.155]],{sides:9,steps:2})
    }
  }
}
