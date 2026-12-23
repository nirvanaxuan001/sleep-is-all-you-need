const assert=require('node:assert/strict')
for(let [id,a,k,p,g,e] of [[0,2,0,220,10000,90],[1,0,1,0,10000,100],[1,2,1,140,10000,90],[2,1,2,950,10000,40],[3,1,1,1890,10000,40],[3,1,2,0,10000,40],[4,1,1,1050,10000,90]]){
 let x=fresh();x.hand=[id,0];use(x,0)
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
for(const k of [0,1,2]){
 const x=fresh()
 x.e=10;x.hand=[0,1,2,3,4]
 while(x.hand.length)use(x,0)
 unplay(x,0);assert.equal(played(x).length,5)
 unplay(x,4);assert.equal(x.e,10)
 use(x,0)
 step(x,1,[{k,up:35}])
 assert.equal(x.p,[1890,6750,5670][k])
 assert.deepEqual(played(x),[])
 assert.equal(x.e,25)
}
{
 const x=fresh();x.hand=[3,3,2,0,4]
 while(x.hand.length)use(x,0)
 assert.equal(power(played(x)),7.8)
 step(x,1,[{k:1}]);assert.equal(x.p,8970)
}
{
 const x=fresh()
 setChain(x,[5,2])
 assert.deepEqual([0,1,2].map(k=>production(x,1,k)),[1250,1562.5,1312.5])
 setChain(x,[6,1,1])
 assert.equal(production(x,1,2),640)
 setChain(x,[7,7])
 assert.equal(production(x,0,0),900)
 assert.equal(production(x,2,2),1450)
 setChain(x,[0,0,4,4])
 assert.equal(salvage(x,1),100)
}

{
 const x=fresh(),deck=Array.from({length:6},()=>({k:2,loot:[1]}))
 x.e=100;x.hand=[4,4];use(x,0);use(x,0)
 assert.equal(x.e,200)
 unplay(x,1);assert.equal(x.e,150)
 step(x,0,deck);assert.equal(x.e,150)
 step(x,2,deck);assert.equal(x.e,150)
 step(x,1,deck);assert.equal(x.e,115)
 step(x,1,deck);assert.equal(x.e,80)
 step(x,0,deck);assert.equal(x.e,100)
}
