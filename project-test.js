const check=require('node:assert/strict')
function valid(x){
 const total=v=>v.reduce((a,b)=>a+b)
 check.equal(total(x.need),x.g)
 check.equal(total(x.covered)+total(x.done),x.p)
 check.equal(x.saved,total(x.covered))
 for(let i=0;i<4;i++)check(left(x,i)>=0)
}
for(let spent of [0,2100,3500]){
 let x=fresh();x.focus=1;work(x,spent)
 const ev={target:1,kind:1}
 release(x,ev);release(x,ev)
 check.equal(x.saved,3500-spent)
 check.equal(x.need[3],spent===3500?1750:spent*.2)
 check(efficiency(x)===0);valid(x)
}
{
 let x=fresh();x.focus=1;work(x,3500);check(efficiency(x)===45)
 release(x,{target:1,kind:-1});check.equal(work(x,100),145)
 release(x,{target:1,kind:.5});check.equal(work(x,100),122)
 release(x,{target:1,kind:1});check.equal(x.need[3],1750);valid(x)
}
for(let j=0;j<2000;j++){
 const deck=make(),x=fresh(),b=fresh()
 while(!end(x)){
  x.focus=j%3
  duel(x,b,j%10,bot(x),deck);valid(x);valid(b)
  x.hand=x.hand.slice(-3)
 }
}
for(const [built,rate] of [[999,0],[1000,10],[1749,10],[1750,22],[3499,22],[3500,45]]){
 const x=fresh();x.focus=1;work(x,built)
 check.equal(efficiency(x),rate)
 check.equal(x.bonus,0)
 check.equal(work(x,100),100+rate)
}
{
 const x=fresh();x.focus=1;work(x,3500);work(x,4400)
 const before=x.bonus
 check.equal(work(x,110),120);check.equal(x.bonus-before,10)
}
