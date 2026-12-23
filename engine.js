const rates=[10,22,45]
const titles=['业务适配','Harness','前沿能力','迁移清理']
function project(){
 return {focus:0,need:[4000,3500,2500,0],done:[0,0,0,0],covered:[0,0,0,0],native:[0,0,0,0],saved:0,obsolete:0,bonus:0,notice:'',route:''}
}
const left=(x,i)=>x.need[i]-x.done[i]-x.covered[i]
const tiers=[0,1000,1750,3500]
const stage=x=>tiers.filter(t=>t<=Math.min(x.done[1],x.need[1]-x.native[1])).length-1
const efficiency=x=>[0,...rates][stage(x)]
function output(x,raw){
 const cap=x.g-x.p,base=Math.min(raw,cap)
 const total=Math.min(cap,Math.round(raw*(100+efficiency(x))/100))
 return {base,total,extra:total-base}
}
function addTask(x,n,i=0){x.need[i]+=n;x.g+=n}
function selectOpen(x){
 if(!left(x,x.focus))x.focus=[3,0,1,2].find(i=>left(x,i)>0)??0
}
function work(x,raw){
 const {total:amount,extra}=output(x,raw)
 x.bonus+=extra
 let rest=amount,route=[]
 while(rest>0){
  selectOpen(x)
  const i=x.focus,n=Math.min(left(x,i),rest)
  if(n<=0)throw Error('工单余额异常')
  x.done[i]+=n;x.p+=n;rest-=n;route.push(titles[i]+' +'+n)
 }
 x.route=route.join(' → ')
 selectOpen(x)
 return amount
}
function release(x,event){
 const i=event.target
 if(!i||!event.kind)return '常规升级 · 工单不变'
 if(event.kind===-1)return '原生功能翻车 · 仍需自行开发'
 const limit=Math.round(x.need[i]*event.kind)
 if(limit<=x.native[i])return titles[i]+' · 此前已覆盖'
 // New coverage replaces unfinished scope first. Only the excess displaces written code.
 const delta=limit-x.native[i],free=Math.min(left(x,i),delta),lost=delta-free
 const debt=Math.round(lost*(left(x,i)===0?.5:.2))
 x.native[i]=limit;x.covered[i]+=free;x.saved+=free;x.obsolete+=lost;x.p+=free
 addTask(x,debt,3);selectOpen(x)
 return titles[i]+(event.kind===1?' 全部内置':' 半数内置')+' · 免做 '+free+' · 替代 '+lost+' · 清理 +'+debt
}
function updatePlan(){
 const r=Math.random()
 return {target:Math.random()<.6?2:1,kind:r<.36?0:r<.5?-1:r<.72?.5:1}
}
function audit(x){
 return '免做 '+x.saved+' · 被替代 '+x.obsolete+' · 清理 '+x.done[3]+'/'+x.need[3]+' · 提效 +'+x.bonus
}
const fresh=()=>({...project(),t:0,e:75,p:0,g:10000,m:100,w:0,reports:0,combo:false,hand:[],used:null,hit:0,eyes:1,log:[],seen:false,last:0})
const names=['大睡','爆卷','小睡蹲守'], types=['模型发布','老板查岗','接口崩溃']
function make(){
 let deck=Array.from({length:15},(_,i)=>i%3)
 for(let i=14;i;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck.map(k=>({k,...updatePlan(),tip:Math.random()<.75,loot:[Math.floor(Math.random()*cards.length),Math.floor(Math.random()*cards.length)],h:Math.random()<.65?k:(k+1+Math.floor(Math.random()*2))%3,no:(k+1+Math.floor(Math.random()*2))%3,up:Math.random()<.2?100:35}))
}
const win=x=>x.p>=x.g,end=x=>win(x)||x.t===15
function step(x,a,deck){
 if(end(x)||x.hand.length>5||a===1&&x.e<35)return
 const {k,up}=deck[x.t],old=x.e,chain=played(x)
 const base=production(x,a,k)
 let fee=k===1?[1200,0,400][a]:0
 const blocked=chain.includes(1)&&fee
 if(blocked)fee=0
 const recycled=a===1?salvage(x,k):0
 const note=chain.map(id=>cards[id][0]).join(' → ')+(recycled?' · 余梦转化 +'+recycled+' 基础':'')+(blocked?' · 免需求 '+blocked:'')
 addTask(x,fee)
 const prev=efficiency(x),priorBonus=x.bonus
 const gain=work(x,Math.round(base*x.m/100))
 x.e=Math.min(100,x.e+[50,-35,15][a])
 x.w+=[0,16,4][a]
 x.lastBurst={count:chain.length,mult:a===1?power(chain):1,gain}
 x.comboNote=chain.includes(4)?'深度睡眠 +'+x.rest:''
 x.chain=[];delete x.beforeRest
 x.combo=false;x.last=a;x.t++;x.seen=false;x.used=null
 x.notice=k===0?release(x,deck[x.t-1]):""
 if(k===0)x.m+=up
 x.effect='自研 +'+prev+'% · 本轮多做 '+(x.bonus-priorBonus)+' 点'
 if(prev!==efficiency(x))x.effect+=' · '+(end(x)?'最终':'下轮')+' +'+efficiency(x)+'%'
 let draw=[]
 if(a===0){
  if(k===0)x.hit++
  draw=deck[x.t-1].loot.slice(0,k===0?2:1)
  x.hand.push(...draw)
 }
 x.log.unshift([x.effect,x.notice,x.route].filter(Boolean).join(' · ')+(x.notice||x.route?'\n':'')+names[a]+' × '+types[k]+'　+'+gain+' 点'+(fee?' · 需求 +'+fee:'')+
 '\n'+[x.comboNote||'',note,chain.length>1&&a===1?chain.length+' 连击 ×'+power(chain):'',k===0?'AI +'+up/100:'',...draw.map(i=>'获得「'+cards[i][0]+'」'),'体力 '+(x.e>=old?'+':'')+(x.e-old)].filter(Boolean).join(' · '))
}
const bot=x=>x.e>=35?1:0
const cards=[
 ['预知梦','揭晓本轮事件，再选行动。','昨晚梦见了今天。连老板发的那个句号都一模一样。'],
 ['梦话汇报','本轮免查岗和小报告追加需求。','你翻了个身，嘟囔了一句「已经在排期了」。老板满意地挂了电话。'],
 ['梦中解题','爆卷遇宕机，基础产出变为 950。','接口断了。好在昨晚的梦里，你已经把这道题手写了一遍。'],
 ['睡后顿悟','每张爆卷 +80%，可叠加。','睡前写了八百行，醒来发现两行就够了。'],
 ['深度睡眠','体力 +50，上限 100。','这一觉睡得真沉。闹钟响之前，你先醒了。'],
 ['梦见明天','爆卷遇发布，基础改为 900。','发布会还没开始，你已经梦到了新接口。'],
 ['回笼觉','爆卷每多一张同名牌，基础 +200。','同一个梦再做一次，这回连测试也跑完了。'],
 ['梦游编程','大睡、蹲守基础 +450，爆卷 +150。','醒来看提交记录，凌晨三点的你还给自己点了赞。']
]
// Read older saves that only stored the last card and one fixed combo.
const played=x=>x.chain??(x.combo?[4,3]:x.used==null?[]:[x.used])
const chainRates=[1,1,1.25,1.6,2.2,3]
function power(chain){
 return +(chainRates[chain.length]*(1+.8*chain.filter(id=>id===3).length)).toFixed(2)
}
// A failed condition or redundant copy becomes base work before multipliers.
function salvage(x,k){
 const chain=played(x)
 if(chain.length<2)return 0
 let energy=x.beforeRest??x.e, idle=0
 for(const [i,id] of chain.entries()){
  const repeat=chain.indexOf(id)!==i
  if(id===1 || id===0&&repeat || id===2&&(repeat||k!==2) ||
     id===5&&(repeat||k!==0) || id===6&&new Set(chain).size===chain.length ||
     id===4&&energy>=100)idle++
  if(id===4)energy+=50
 }
 return idle*100
}
function production(x,a,k){
 const chain=played(x),count=id=>chain.filter(n=>n===id).length
 if(a!==1)return (a===2?[220,140,550][k]:0)+450*count(7)
 const base=[chain.includes(5)?900:150,1050,chain.includes(2)?950:0][k]
 const echo=200*count(6)*(chain.length-new Set(chain).size)
 return (base+echo+150*count(7)+salvage(x,k))*power(chain)
}
function setChain(x,chain){
 x.beforeRest??=x.e-(x.rest||0)*Number(played(x).includes(4))
 x.chain=chain
 x.used=chain.at(-1)??null
 x.combo=chain.includes(4)&&chain.includes(3)
 x.rest=Math.min(100-x.beforeRest,50*chain.filter(id=>id===4).length)
 x.e=x.beforeRest+x.rest
}
function use(x,i){
 if(end(x)||played(x).length>=5||x.hand[i]===undefined)return
 setChain(x,[...played(x),x.hand.splice(i,1)[0]])
}
function unplay(x,i){
 const chain=[...played(x)]
 if(end(x)||chain[i]===undefined||chain[i]===0&&chain.indexOf(0)===i)return
 x.hand.push(chain.splice(i,1)[0])
 setChain(x,chain)
}
const rivals=[
 ['睡觉仙人','前期多睡，后期靠预知梦精准出手，偏爱低工时蹲守。'],
 ['小报告精','你连续大睡两轮后，对手花 10 体力举报。再大睡加 800 需求，不与查岗叠加。换行动或梦话汇报可躲，每局最多两次。'],
 ['压线狂魔','前 10 轮囤深度睡眠和睡后顿悟，最后 5 轮集中爆卷。'],
 ['卷王','有体力就爆卷，否则大睡，不用牌。'],
 ['老板心腹','知道每次查岗，平时攒体力，老板一来就演示。'],
 ['内部消息哥','有机会提前认出模型发布，常在风声相反时大睡。'],
 ['AGI 信徒','押注大突破。前九轮除非出现过 +1 更新，否则一直睡。'],
 ['职场老油条','临近交付优先用低工时收尾，风险大时用梦话汇报挡需求。'],
 ['AI 原生员工','每次模型升级多吃约一半增益，爆卷遇宕机额外掉 20 体力。'],
 ['奋斗逼','抢跑交付。若比你早且在最后一轮之前完成，老板把你的目标提高 30%，仅一次。']
]
function auto(x,mode,deck){
 if(end(x))return
 const event=deck[x.t],before=x.p,priorSaved=x.saved,priorGoal=x.g
 let h=event.h
 if(mode===5&&event.tip){
  if(event.k===0)h=0
  else if(h===0)h=x.e<50?2:1
 }
 const play=id=>{
  if(x.used!==null&&!(x.used===4&&id===3))return false
  let i=x.hand.indexOf(id)
  if(i<0)return false
  use(x,i)
  return x.used===id
 }
 let a
 if(mode===3)a=bot(x)
 else if(mode===4){
  if(event.k===1){
   if(x.e<35)play(4)
   a=x.e>=35?1:2
   if(a===1)play(3)
  }else a=h===2||x.t===14?2:0
 }
 else if(mode===6&&!x.breakthrough&&x.t<9){a=0;play(1)}
 else if(mode===7){
  if(h!==1&&play(0))h=event.k
  const close=x.g-x.p<=5.5*x.m
  a=h===1&&x.e>=35?1:close||h===2||x.t>=12?2:0
  if(a===1)play(3)
  else play(1)
 }
 else if(mode===9){
  if(x.e<35&&h!==2)play(4)
  a=h===2?2:x.e>=35?1:0
  if(a===1){if(!play(3))play(2)}
  else play(1)
 }
 else if(mode===8&&h===0&&x.e>=35){a=1;play(2)}
 else if(mode===5&&h===0&&x.t<14){a=0;play(1)}
 else if(mode===0&&x.t<6&&h!==1){a=0;play(1)}
 else if(mode===2&&x.t<10){
  if(h===0||x.t<3&&h!==1){a=0;play(1)}
  else if(h===1&&x.e>=35&&x.t<8)a=1
  else a=2
 }else{
  if(!(mode===2&&x.hand.includes(4)&&x.hand.includes(3)&&h!==2)&&(h!==1||mode===0)&&play(0))h=deck[x.t].k
  if(h===1||mode===2&&h!==2){
   if(x.e<35||mode===2&&x.hand.includes(3))play(4)
   a=x.e>=35?1:0
   if(a===1){if(!play(3))play(2)}
  }else if(h===2||x.t===14||mode===0&&x.t>=9)a=2
  else a=0
  if(a!==1)play(1)
 }
 if(a===1&&x.used===null){
  for(const id of h===0?[5,7]:[7,5])if(play(id))break
 }else if(a!==1)play(7)
 const used=played(x)
 const priorities=[[0,2,1],[0,1,2],[1,0,2],[1,2,0],[0,1,2],[0,2,1],[0,2,1],[0,1,2],[2,0,1],[1,2,0]]
 x.focus=[3,...priorities[mode]].find(i=>left(x,i)>0)??0
 const focus=x.focus
 step(x,a,deck)
 if(event.k===0){
  if(event.up===100)x.breakthrough=true
  if(mode===8)x.m+=Math.round(event.up/2)
 }
 if(mode===8&&a===1&&event.k===2)x.e=Math.max(0,x.e-20)
 const order=mode===2?[3,4,0,2,1]:[0,3,1,4,2]
 order.push(7,5,6)
 x.hand.sort((a,b)=>order.indexOf(a)-order.indexOf(b))
 if(mode===2&&x.hand.length>3&&x.hand.includes(4)&&x.hand[2]===3)x.hand.splice(2,1)
 x.hand.length=Math.min(3,x.hand.length)
 x.action=names[a]+(used.length?' · '+used.map(id=>cards[id][0]).join(' + '):'')
 x.trace??=[]
 x.trace.push({focus: x.route?focus:null,route:x.route,progress:x.p,goal:x.g,fee:x.g-priorGoal,free:x.saved-priorSaved,hours:x.w,energy:x.e,held:x.hand.length,a,k:event.k,action:x.action,gain:x.p-before,h:event.h,m:x.m})
}
function warning(x,b,mode){
 return mode===1&&!end(b)&&b.e>=10&&b.reports<2&&x.streak>=2
}
function duel(x,b,mode,a,deck){
 const report=warning(x,b,mode),shield=played(x).includes(1),fee=x.g
 if(report){b.e-=10;b.reports++}
 if(!end(b))auto(b,mode,deck)
 step(x,a,deck)
 x.streak=report||a!==0?0:(x.streak||0)+1
 if(report){
  b.trace.at(-1).report=true
  let caught=a===0&&!shield&&x.g===fee
  if(caught)addTask(x,800)
  x.log[0]+='\n举报 · '+(caught?'需求 +800':shield?'梦话挡下':a!==0?'扑空':'查岗已罚，不叠加')
 }
 if(mode===9&&win(b)&&b.t===x.t&&b.t<15&&!win(x)&&!x.raised){
  x.raised=true
  addTask(x,Math.round(x.g*.3))
  x.log[0]+='\n同事提前交付，老板上调目标 30%！'
 }
 x.log[0]+='\n匿名同事 · '+(b.t<x.t?'已交付':b.action+' '+b.route)
 if(end(x))while(!end(b))auto(b,mode,deck)
}
