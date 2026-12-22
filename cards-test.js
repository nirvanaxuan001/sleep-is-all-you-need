const assert=require('node:assert/strict')
for(let [id,a,k,p,g,e] of [[0,2,0,220,10000,90],[1,0,1,0,10000,100],[1,2,1,140,10000,90],[2,1,2,950,10000,40],[3,1,1,1890,10000,40],[3,1,2,0,10000,40],[4,1,1,1050,10000,65]]){
 let x=fresh();x.hand=[id,0];use(x,0);use(x,0)
 assert.equal(x.hand.length,1)
 step(x,a,[{k,up:35,loot:[1,2]}])
 assert.deepEqual([x.p,x.g,x.e,x.used],[p,g,e,null])
}
{
 const x=fresh(),b=fresh(),deck=make()
 x.hand=[4,3];use(x,0);use(x,0);deck[0].k=1
 duel(x,b,2,1,deck);assert.equal(x.p,2363)
}
for(let shield of [true,false]){
 const x=fresh(),b=fresh(),deck=make()
 for(let i=0;i<3;i++)deck[i].h=deck[i].k=2
 for(let i=0;i<2;i++)duel(x,b,1,0,deck)
 assert(warning(x,b,1))
 if(shield){x.hand=[1];use(x,0)}
 duel(x,b,1,0,deck)
 assert.equal(x.g,shield?10000:10800)
 assert.equal(b.reports,1)
}
for(const [t,points,goal] of [[0,0,13000],[14,0,10000],[0,9999,10000]]){
 const x=fresh(),b=fresh(),deck=make()
 x.t=b.t=t;work(x,points);work(b,9999)
 deck[t].k=deck[t].h=1
 duel(x,b,9,1,deck)
 assert.equal(x.g,goal)
 if(!end(x)){duel(x,b,9,1,deck);assert.equal(x.g,goal)}
}
