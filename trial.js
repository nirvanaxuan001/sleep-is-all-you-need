let seed=996
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let runs=Array.from({length:5000},make)
for(let mode of ['卷王','只蹲守','听风不打牌','听风打牌']){
 let wins=0
 for(let deck of runs){
  let x=fresh()
  while(!end(x)){
   let {h,k}=deck[x.t]
   if(mode==='听风打牌'){
    let priority=h===1?(x.e<35?[4,0,1]:[3,0,2]):[0,1]
    let id=priority.find(i=>x.hand.includes(i))
    if(id!==undefined)use(x,x.hand.indexOf(id))
    if(x.used===0)h=k
   }
   step(x,mode==='卷王'?bot(x):mode==='只蹲守'?2:h===1&&x.e<35?0:h,deck)
   while(x.hand.length>3)x.hand.shift()
  }
  wins+=win(x)
 }
 console.log(mode,wins/50)
}
