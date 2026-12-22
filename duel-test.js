let seed=996
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let runs=Array.from({length:5000},make)
for(let mode=0;mode<10;mode++){
 let wins=0,hours=0,sleep=0,combo=0
 for(let deck of runs){
  let x=fresh()
  while(!end(x)){
   auto(x,mode,deck)
   if(x.last===0)sleep++
   if(x.comboNote)combo++
  }
  if(win(x)){wins++;hours+=x.w}
 }
 console.log(rivals[mode][0],wins/50,hours/wins,sleep/5000,combo/5000)
}
for(let react of [false,true]){
 let warns=0,punish=0,passed=0,ai=0
 for(let deck of runs){
  const x=fresh(),b=fresh()
  while(!end(x)){
   let a=deck[x.t].h
   if(a===1&&x.e<35)a=0
   if(warning(x,b,1)){
    warns++
    if(react&&a===0)a=2
   }
   duel(x,b,1,a,deck)
   if(x.log[0].includes('举报 · 需求'))punish++
   x.hand=x.hand.slice(-3)
  }
  passed+=win(x);ai+=win(b)
 }
 console.log({react,warns,punish,passed,ai})
}
