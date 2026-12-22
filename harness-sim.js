let seed=996
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const runs=Array.from({length:5000},make)
for(const candidate of [[0,0,45],[10,22,45],[20,35,60]]){
 rates.splice(0,3,...candidate)
 for(let first of [0,1]){
 let won=0,bonus=0,hours=0
 for(const deck of runs){
 const x=fresh();x.focus=first
 while(!end(x)){
 const h=deck[x.t].h
 step(x,h===1&&x.e<35?0:h,deck)
 x.hand=[]
 }
 won+=win(x);bonus+=x.bonus
 if(win(x))hours+=x.w
 }
 console.log(rates,first,won/50,bonus/5000,hours/won)
 }
}
