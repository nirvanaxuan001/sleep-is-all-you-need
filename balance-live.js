let seed=996
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const decks=Array.from({length:1000},make)
for(const extra of [0,2000,3000,4000]){
 let results=[]
 for(const mode of [0,2,3,4,8]){
 let passed=0
 for(const deck of decks){
 const x=fresh();addTask(x,extra)
 while(!end(x))auto(x,mode,deck)
 passed+=win(x)
 }
 results.push([rivals[mode][0],passed/10])
 }
 console.log(extra,results)
}
