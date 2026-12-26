import type {Style} from './athlete'

type Paint=Parameters<Style['headwear']>[0]
const ink='#141a2b',snow='#fbfcff',lemon='#ffdf3d'

function sweatband({tube}:Paint,color:string,stripe:string){
  tube([[.314,.156,.18,color,0,-.016],[.32,.168,.2,undefined,0,-.018],[.338,.17,.202,stripe,0,-.02],[.346,.17,.202,color,0,-.021],
    [.362,.168,.2,undefined,0,-.022],[.368,.154,.182,undefined,0,-.022]],{sides:28,steps:1})
}
// Swept back like a flame, short at the sides. Colours run from root to tip.
function flames({add,tube}:Paint,[root,middle,high,tip]:string[]){
  add(0,.31,-.036,.324,.322,.344,root,true)
  // Fewer, thicker locks than real hair, longest in the middle and all blown back.
  const locks=[[0,.075,1],[-.062,.06,.8],[.062,.06,.84],[-.032,.02,1.12],[.036,.012,1.2],[-.088,.005,.74],[.09,0,.78],
    [0,-.035,1.24],[-.062,-.05,1],[.062,-.055,1.04],[-.028,-.095,1.06],[.034,-.1,1],[-.082,-.1,.74],[.084,-.105,.72],[0,-.145,.8]]
  for(const [x,z,size] of locks){
    const y=.43-Math.abs(x)*.5-Math.max(0,-z-.06)*.55,h=.2*size,w=.052
    tube([[y-.05,w*.7,w*.8,root,x,z],[y+h*.2,w,w*1.1,undefined,x*1.1,z-.004],[y+h*.5,w*.82,w,middle,x*1.22,z-.03],
      [y+h*.76,w*.5,w*.7,high,x*1.3,z-.075],[y+h*.93,w*.22,w*.36,tip,x*1.3,z-.125],[y+h,0,0,undefined,x*1.28,z-.155]],{sides:9,steps:2})
  }
}
// Pointed upwards and leaning outwards.
function antenna({add,tube}:Paint,s:number,stalk:string,ball:string){
  tube([[.4,.02,.02,stalk,s*.07],[.5,.012,.012,undefined,s*.095],[.6,.011,.011,undefined,s*.135]],{sides:8})
  add(s*.137,.625,0,.075,.075,.075,ball,true)
}

const blaze:Style={
  skin:'#c98255',shade:'#a9643d',lip:'#a4503f',iris:'#7a4526',hair:'#2b1719',
  kit:'#ff5025',trim:'#ffcf30',shorts:'#1a2238',sock:snow,shoe:'#ff5025',sole:snow,accent:'#ffcf30',
  headwear(paint,{hair,kit,trim}){
    flames(paint,[hair,'#a5341a',kit,trim])
    sweatband(paint,kit,trim)
  }
}
const nova:Style={
  gentle:true,skin:'#f3b78f',shade:'#d98f68',lip:'#c4476a',iris:'#5a3bb0',hair:'#2c2148',
  kit:'#ed3988',trim:'#5ff2ff',shorts:'#2b2350',leg:'#2b2350',sock:snow,shoe:'#ed3988',sole:snow,accent:'#5ff2ff',
  headwear(paint,{hair,kit,trim}){
    const {add,tube}=paint
    add(0,.33,-.026,.366,.35,.372,hair,true)
    add(0,.21,-.07,.33,.32,.27,hair,true)
    for(const s of [-1,1]){
      add(s*.14,.25,-.06,.1,.26,.2,hair,true)
      // Long locks in front of the ears.
      tube([[.07,0,0,kit,s*.172,.075],[.1,.016,.02,undefined,s*.174,.072],[.15,.026,.03,hair,s*.174,.064],[.24,.034,.042,undefined,s*.168,.056],[.34,.034,.05,undefined,s*.15,.06],[.38,0,0,undefined,s*.14,.06]],{sides:10})
    }
    // A big side-swept fringe that tumbles over the band.
    for(const [x,y,z,w,h] of [[-.1,.4,.1,.1,.1],[-.055,.41,.125,.11,.1],[0,.408,.132,.12,.1],[.05,.39,.132,.11,.11],[.095,.362,.118,.09,.13],[.125,.325,.1,.06,.13]])add(x,y,z,w,h,.09,hair,true)
    // Hair tie, with loops of hair around it.
    add(0,.485,-.125,.1,.06,.1,trim,true)
    for(const s of [-1,1])add(s*.045,.53,-.14,.13,.12,.13,hair,true)
    sweatband(paint,trim,kit)
  },
  tail:{on:'head',at:[0,.53,-.16],draw({tube}){
    tube([[.05,0,0,'#2c2148',0,-.02],[.03,.06,.05,undefined,0,-.03],[-.06,.085,.075,undefined,0,-.085],[-.2,.088,.075,undefined,0,-.115],
      [-.32,.066,.055,'#ed3988',0,-.11],[-.42,.03,.028,undefined,0,-.085],[-.47,0,0,undefined,0,-.07]],{sides:14})
  }}
}
const fox:Style={
  species:'animal',muzzle:'#fff4e2',
  skin:'#ff8627',shade:'#e06a14',lip:'#8c3b12',iris:'#3f8f4f',hair:'#5b2508',
  kit:'#20386b',trim:'#ffcf30',shorts:'#fff4e2',hand:'#3a2230',sock:'#3a2230',shoe:'#20386b',sole:snow,accent:'#ffcf30',crown:[.44,.36],
  headwear({add,tube},{skin,muzzle}){
    for(const s of [-1,1]){
      tube([[.33,.07,.045,skin,s*.1],[.42,.075,.045,undefined,s*.128],[.52,.045,.03,undefined,s*.158],[.555,.028,.022,ink,s*.168],[.61,0,0,undefined,s*.182]],{sides:12})
      add(s*.128,.44,.034,.076,.15,.036,'#ffd3ad',true)
      // Fluffy cheeks that come to a point.
      tube([[.09,0,0,muzzle,s*.14],[.13,.045,.06,undefined,s*.15,.03],[.18,.04,.06,undefined,s*.17,.02],[.225,0,0,undefined,s*.205]],{sides:10})
    }
    for(const [x,h] of [[-.03,.06],[.03,.07],[0,.1]])tube([[.43,.03,.03,skin,x,.03],[.45+h*.6,.022,.022,undefined,x*1.4,.01],[.45+h,0,0,undefined,x*1.8,-.03]],{sides:8})
  },
  tail:{on:'hips',at:[0,.02,-.15],draw({tube}){
    tube([[.03,0,0,'#ff8627'],[0,.035,.035],[-.12,.07,.07,undefined,0,-.01],[-.28,.115,.115,undefined,0,.05],[-.4,.105,.105,'#fff4e2',0,.14],[-.5,.055,.055,undefined,0,.23],[-.56,0,0,undefined,0,.29]],{along:'z',sides:14})
  }}
}
const panda:Style={
  species:'animal',muzzle:snow,patch:'#262c40',
  gentle:true,skin:'#eef0fa',shade:'#c9cde0',lip:'#3a3f55',iris:'#6b4a2f',hair:'#262c40',
  kit:'#00b98b',trim:'#fff6c9',shorts:'#0b5c50',arm:'#262c40',leg:'#262c40',sock:'#fff6c9',shoe:'#00b98b',sole:snow,accent:'#fff6c9',crown:[.44,.36],
  headwear({add},{hair}){
    for(const s of [-1,1]){
      add(s*.145,.41,-.03,.13,.13,.085,hair,true)
      add(s*.145,.41,.004,.07,.07,.04,'#59617f',true)
      add(s*.15,.16,.02,.1,.13,.16,'#eef0fa',true)
    }
    add(0,.462,.02,.07,.05,.06,'#eef0fa',true)
  },
  tail:{on:'hips',at:[0,.01,-.17],draw({add}){add(0,0,-.02,.13,.12,.12,'#eef0fa',true)}}
}
const volt:Style={
  species:'robot',
  gentle:true,skin:'#19c4ec',shade:'#0b8db3',lip:'#80ffff',iris:'#80ffff',hair:'#80ffff',
  kit:'#00b3e0',trim:lemon,shorts:'#1c2947',arm:'#31415f',leg:'#31415f',hand:lemon,joint:'#80ffff',sock:'#1c2947',shoe:'#00b3e0',sole:snow,accent:lemon,crown:[.4,.55],
  headwear({add,tube}){
    for(const s of [-1,1]){
      add(s*.178,.215,-.01,.07,.16,.16,ink,true)
      add(s*.204,.215,-.01,.045,.11,.11,lemon,true)
    }
    // A lightning bolt for an aerial.
    add(0,.465,-.02,.05,.03,.05,ink,true)
    tube([[.46,0,0,lemon,.014,-.02],[.555,.026,.014,undefined,-.014,-.02],[.556,.052,.014,undefined,.012,-.02],[.575,.046,.014,undefined,.008,-.02],[.576,.026,.014,undefined,.03,-.02],[.68,0,0,undefined,.05,-.02]],{sides:8,steps:1})
  }
}
const pixel:Style={
  species:'robot',square:5,
  skin:'#9e68ff',shade:'#7440d6',lip:'#ffd2c9',iris:'#ffd2c9',hair:'#ffd2c9',
  kit:'#8a50f5',trim:'#ff8f82',shorts:'#2a1b52',arm:'#4a3a78',leg:'#4a3a78',hand:'#ff8f82',joint:'#ff8f82',sock:'#2a1b52',shoe:'#8a50f5',sole:snow,accent:'#ff8f82',crown:[.42,.55],
  headwear({add}){
    for(const s of [-1,1]){
      add(s*.18,.215,-.01,.04,.13,.13,'#2a1b52')
      add(s*.202,.215,-.01,.024,.08,.08,'#ff8f82')
    }
    // Building blocks stacked on top, like an old computer game.
    for(const [x,y,c] of [[-.05,.475,'#ff8f82'],[0,.475,'#2a1b52'],[.05,.475,'#ff8f82'],[0,.525,'#ff8f82'],[.05,.575,lemon]] as [number,number,string][])add(x,y,-.02,.05,.05,.05,c)
  }
}
const sprout:Style={
  species:'creature',
  gentle:true,skin:'#8fe05c',shade:'#5fb53a',lip:'#2f7a34',iris:'#1f7a46',hair:'#2f8a3e',
  kit:'#d3f29a',trim:'#1f7a46',shorts:'#1f7a46',sock:snow,shoe:'#ffcf30',sole:snow,accent:'#ffcf30',crown:[.4,.5],
  headwear({add,tube},{hair,shade}){
    // Two leaves on a stalk, and freckles.
    tube([[.44,.022,.022,hair],[.52,.014,.014,undefined,.008],[.6,.012,.012]],{sides:8})
    for(const s of [-1,1]){
      tube([[.585,0,0,'#46c156',s*.004],[.61,.04,.034,undefined,s*.05],[.65,.056,.04,undefined,s*.115,.005],[.685,.034,.026,undefined,s*.18],[.71,0,0,undefined,s*.23]],{sides:12})
      for(const [x,y] of [[.112,.168],[.134,.186],[.13,.15]])add(s*x,y,.176-x*x*3.6,.016,.014,.012,shade,true)
      tube([[.2,0,0,'#46c156',s*.165],[.24,.02,.035,undefined,s*.19,-.01],[.29,.014,.024,undefined,s*.225,-.03],[.33,0,0,undefined,s*.255,-.05]],{sides:8})
    }
  }
}
const cosmo:Style={
  species:'creature',
  gentle:true,skin:'#ff93dc',shade:'#dc62b6',lip:'#a02c86',iris:'#6a2bd0',hair:'#7a2fc0',
  kit:'#5a2bb8',trim:lemon,shorts:'#2c1a66',arm:'#ff93dc',hand:lemon,sock:lemon,shoe:'#5a2bb8',sole:snow,accent:lemon,crown:[.41,.36],
  headwear(paint,{hair}){
    const {add,tube}=paint
    for(const s of [-1,1]){
      antenna(paint,s,hair,lemon)
      tube([[.18,.03,.03,'#ff93dc',s*.15],[.23,.034,.03,undefined,s*.195,-.01],[.3,0,0,undefined,s*.25,-.03]],{sides:10})
    }
    // Planet spots.
    for(const [x,y,z,w] of [[-.1,.38,.09,.05],[.085,.41,.06,.04],[.03,.43,-.1,.09],[-.12,.32,-.1,.06],[.13,.25,-.11,.08]])add(x,y,z,w,w*.8,w,'#dc62b6',true)
  }
}
const champion:Style={
  skin:'#f0b545',shade:'#c98a1e',lip:'#a35a10',iris:'#b3261e',hair:'#8a5a00',
  kit:'#ffc21c',trim:snow,shorts:snow,sock:'#ffe58a',shoe:'#ffc21c',sole:snow,accent:'#e8283f',
  headwear(paint){
    flames(paint,['#d68c00','#ffc21c','#ffe58a',snow])
    sweatband(paint,snow,'#e8283f')
  },
  tail:{on:'chest',at:[0,.47,-.14],draw({tube}){
    tube([[.02,.15,.012,'#d11f3a'],[-.1,.21,.016,undefined,0,-.05],[-.35,.25,.016,undefined,0,-.09],[-.6,.29,.016,lemon,0,-.13],[-.64,.29,.012,undefined,0,-.135]],{sides:14,square:3})
  }}
}
export const styles=[blaze,nova,fox,panda,volt,pixel,sprout,cosmo,champion]
