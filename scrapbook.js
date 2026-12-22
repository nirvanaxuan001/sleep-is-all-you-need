// Persist only discovered items and completed reports. Never store future draws here.
const shelfKey='sleepShelf1'
let shelf={issues:[],badges:[],people:[],dreams:[],titles:[],reports:[]},volatile=false
try{Object.assign(shelf,JSON.parse(localStorage.getItem(shelfKey)))}catch{volatile=true}
const editions=[
 ['自带脚手架','现在，机器人会自己搭工具了。'],
 ['明日预支术','下季度的功能，今天就能用。'],
 ['花式翻车','演示很成功，上线就报错。'],
 ['工时折叠术','同一把键盘，多出一双手。'],
 ['需求读心术','老板说随便，它居然听懂了。'],
 ['周报分身术','你还没开工，它已写完总结。'],
 ['咖啡因直连','不用喝咖啡，也能加速。']
]
function editionId(i,built){
 const {target,kind,up}=world[i]
 return built?(target===1?0:1):kind===-1?2:up===100?3:4+i%3
}
const awards=[
 ['第一单','按时交付项目',()=>win(s)],
 ['看穿工牌','结算时猜中同事身份',()=>s.guess===mode],
 ['带薪做梦','一局大睡撞上三次发布',()=>s.hit>=3],
 ['自己的轮子','自研 Harness 做满 3500 点',()=>s.done[1]>=3500],
 ['一夜归零','累计被内置替代至少 1000 点',()=>s.obsolete>=1000],
 ['坐享其成','一局免做 3500 点',()=>s.saved>=3500],
 ['梦里什么都有','打出深度睡眠与睡后顿悟连招并爆卷',()=>s.log.some(l=>l.includes('爆卷 ×')&&l.includes('深度睡眠 +'))],
 ['图鉴管理员','集齐五张睡眠牌',()=>shelf.dreams.length===cards.length],
 ['工位侦探','见过所有同事',()=>shelf.people.length===rivals.length],
 ['准点下班','交付且比同样交付的卷王少工作 16 小时以上',()=>s.report?.savedHours>=16]
]
const endings=[
 ['赌狗之神','第 15 轮靠模型内置补足剩余工作'],
 ['大睡仙人','大睡超过行动次数的 80% 且交付'],
 ['小丑竟是我自己','提前交付，下一轮恰好是大版本发布'],
 ['躺赢工程师','按时交付且有功能免做'],
 ['交付达人','按时交付且没有免做功能'],
 ['一觉睡过了','逾期且至少一半回合在大睡'],
 ['AI 寒冬','逾期且没有遇上大版本发布'],
 ['下周一定','其余逾期结局']
]
function recordReport(){
 const log=s.log
 const times=a=>log.filter(l=>l.includes(names[a]+' × ')).length
 const naps=times(0),watch=times(2),ok=win(s)
 const timeline=world.slice(0,s.t)
 const big=e=>e?.k===0&&e.up===100
 const title=ok?(s.t===15&&s.lastRescue?0:naps>s.t*.8?1:big(world[s.t])?2:s.saved?3:4):naps>=s.t/2?5:!timeline.some(big)?6:7
 // A separate run with the same original workload and events, without rival interference.
 const baseline=fresh()
 addTask(baseline,s.initialGoal-baseline.g)
 while(!end(baseline))auto(baseline,3,world)
 const savedHours=ok&&win(baseline)?baseline.w-s.w:null
 const compare=savedHours===null?'你 '+percent(s)+'  /  卷王 '+percent(baseline)+' · 未双双交付':savedHours===0?'与卷王工时相同':'比卷王'+(savedHours>0?'少':'多')+'工作 '+Math.abs(savedHours)+' 小时'
 const outcome=!ok?(win(b)?'同事先交付':'双双逾期'):!win(b)||s.w<b.w?'胜出':s.w===b.w?'工时平局':'同事更省工'
 return {title,ok,day:2*s.t,completion:percent(s),naps,watch:watch*4,hours:s.w,hit:s.hit,
  releases:timeline.filter(e=>e.k===0).length,boost:s.m-100,free:s.saved,lost:s.obsolete,cleanup:s.need[3],
  rival:rivals[mode][0],outcome,guess:s.guess==null?'未猜':s.guess===mode?'猜中':'猜错',
  compare,savedHours,trial:!!world[0].lesson,goal:s.initialGoal}
}
function collect(){
 const news=[]
 function unlock(key,id,name){
  if(!shelf[key].includes(id)){shelf[key].push(id);news.push(name)}
 }
 const all=s.log.join('\n')
 cards.forEach(([n],i)=>{if(s.hand.includes(i)||all.includes('获得「'+n+'」'))unlock('dreams',i,n)})
 for(const i of s.issues||[])unlock('issues',i,editions[i][0])
 const finished=end(s),newReport=finished&&!s.report
 if(finished){
  if(!s.report){
   s.initialGoal??=world[0].lesson?10000:14000
   s.report=recordReport()
   shelf.reports.unshift(s.report)
   shelf.reports.length=Math.min(12,shelf.reports.length)
  }
  unlock('people',mode,rivals[mode][0])
  unlock('titles',s.report.title,endings[s.report.title][0])
 }
 awards.forEach(([n,,test],i)=>{if((i!==1||finished)&&test())unlock('badges',i,n)})
 if(news.length||newReport){
  s.unlocks=[...new Set([...(s.unlocks||[]),...news])]
  try{localStorage.setItem(shelfKey,JSON.stringify(shelf))}catch{volatile=true}
 }
 $('#album').textContent='收藏册'+(news.length?' ✦':'')
 $('#album').title='成就 '+shelf.badges.length+'/'+awards.length+' · 同事 '+shelf.people.length+'/'+rivals.length+' · 梦牌 '+shelf.dreams.length+'/'+cards.length
}
const collections=[
 ['badges','成就',awards],['people','同事',rivals],['dreams','梦牌',cards],['titles','称号',endings],['issues','号外',editions],['reports','战报',null]
]
function album(index=0){
 const [key,label,list]=collections[index]
 popup('收藏册 · '+label,volatile?'浏览器未允许保存，本次收藏只在当前页面有效。':'保存在当前浏览器 · 同事身份在结算后收录。',[['返回'],...(end(s)?[['看结算',finish]]:[])])
 const panel=$('#content'),tabs=document.createElement('nav')
 collections.forEach(([k,n,l],i)=>{
  const el=document.createElement('button')
  el.textContent=n+' '+shelf[k].length+(l?'/'+l.length:'')
  el.disabled=index===i
  el.onclick=()=>album(i)
  tabs.append(el)
 })
 panel.prepend(tabs)
 if(!list){
  panel.append(document.createElement('br'),'保留最近 12 局。'+(shelf.reports.length?'':'完成一局即可生成分享战报。'))
  shelf.reports.forEach((r,i)=>{
   const row=document.createElement('button')
   row.className='suspect'
   row.textContent=(i===0?'最新':'第 '+(i+1)+' 份')+' · '+endings[r.title][0]+' · '+r.completion+' · '+r.hours+'h'+(r.trial?' · 实验局':'')
   row.onclick=()=>showReport(r,()=>album(collections.length-1))
   panel.append(row)
  })
  return
 }
 list.forEach(([n,desc],i)=>{
  const known=shelf[key].includes(i),secret=!known&&(key==='people'||key==='dreams'||key==='issues')
  const image=secret?pic(13,0):key==='people'?photo(i):key==='dreams'?pic(10,i):key==='issues'?pic(7,i%5):''
  const row=document.createElement('div')
  row.className='entry'+(known?'':' locked')
  row.innerHTML=image+'<div>'+(known?'✦ ':'◇ ')+(secret?'未收录':n)+'<small>'+(secret?(key==='people'?'与这位同事完成一局':key==='issues'?'等待下一次模型发布':'大睡时有机会抽到'):desc)+'</small></div>'
  panel.append(row)
 })
}
$('#album').onclick=()=>album()
function showReport(r,back=finish){
 const title=endings[r.title][0],status=r.ok?'按时交付':'逾期'
 const rows=[
  ['大睡',r.naps+' 轮','蹲守',r.watch+' h'],
  ['大睡撞上发布',r.hit+' / '+r.releases,'模型提效','+'+r.boost+'%'],
  ['官方免做',r.free+' 点','代码被替代',r.lost+' 点']
 ]
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=1200
 const c=canvas.getContext('2d'),ink='#291d21',cream='#ffefcb',green='#95f1cc',gold='#ffd15c'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(txt,x,y,size,color=ink,align='left',max=840){
  c.fillStyle=color;c.textAlign=align;c.font='900 '+size+'px sans-serif';c.fillText(txt,x,y,max)
 }
 rect(0,0,960,1200,ink);rect(20,20,920,1160,cream)
 rect(44,44,872,96,ink)
 text('大睡模拟器   /   劳动审计',72,107,40,cream)
 text(r.trial?'实验局':'第 '+r.day+' 天',884,105,32,gold,'right')
 c.save();c.beginPath();c.rect(44,140,872,316);c.clip()
 rect(44,140,872,316,gold)
 for(let i=0;i<36;i++){
  c.save();c.translate(733,296);c.rotate(i*Math.PI/18)
  c.fillStyle='#ffae42';c.beginPath();c.moveTo(0,0);c.lineTo(1000,0);c.lineTo(1000,81);c.fill();c.restore()
 }
 c.translate(740,290);c.rotate(.15)
 function plate(x,y,w,h,rad,color){
  c.fillStyle=color;c.strokeStyle=ink;c.lineWidth=9;c.beginPath();c.roundRect(x,y,w,h,rad);c.fill();c.stroke()
 }
 rect(-5,-123,10,65,ink);plate(-18,-139,36,36,18,green)
 plate(-147,-52,294,106,38,'#f85b37');plate(-121,-84,242,194,52,cream);plate(-100,-63,200,141,39,ink)
 text(r.ok?'^‿^':'×﹏×',0,26,58,green,'center',180)
 c.restore()
 text(title,73,285,76,ink,'left',505)
 text(status+'  '+r.completion+'   /   '+r.hours+' h',76,374,42)
 text('同事 · '+r.rival+'（'+r.guess+'）',68,525,34)
 text(r.outcome,890,525,35,'#ac3c27','right')
 rows.forEach(([a,v,b,w],i)=>{
  const y=558+i*104
  rect(66,y,826,3,'#bc9565')
  text(a,70,y+66,30);text(v,448,y+66,37,ink,'right')
  text(b,510,y+66,30);text(w,884,y+66,37,ink,'right')
 })
 rect(45,882,870,194,ink)
 text('平行工位  /  同一牌序 · 卷王单独模拟',76,943,29,cream)
 text(r.compare,76,1027,46,green,'left',805)
 text('Sleep Is All You Need',66,1142,34)
 text('作者  Nirvana_Xuan',889,1142,30,ink,'right')
 const summary=['大睡模拟器 · '+title+(r.trial?'（实验局）':''),status+' '+r.completion+' · 工时 '+r.hours+'h · '+r.outcome,...rows.map(v=>v.join(' ')),'同牌序卷王模拟 · '+r.compare,'https://github.com/nirvanaxuan001/sleep-is-all-you-need'].join('\n')
 const msg=document.createElement('small')
 const download=()=>{
  const link=document.createElement('a')
  link.href=canvas.toDataURL('image/png');link.download='大睡模拟器-'+title+'.png';link.click()
  msg.textContent='已请求保存 PNG。也可以长按图片保存。'
 }
 async function copy(){
  try{await navigator.clipboard.writeText(summary);msg.textContent='战报文案已复制'}
  catch{
   const field=document.createElement('textarea')
   field.value=summary;field.readOnly=true;field.style.width='100%';msg.replaceChildren(field);field.select()
  }
 }
 popup('分享战报','',[['返回',back]])
 const image=new Image();image.src=canvas.toDataURL();image.alt=summary;image.style.width='100%'
 $('#content').append(image,msg)
 function button(label,action){
  const el=document.createElement('button');el.textContent=label;el.onclick=action;$('dialog nav').append(el)
 }
 button('保存 PNG',download);button('复制文案',copy)
 if(navigator.share)button('系统分享',async()=>{
  try{
   const file=new File([await (await fetch(image.src)).blob()],'sleep.png',{type:'image/png'})
   await navigator.share(navigator.canShare?.({files:[file]})?{files:[file],title}:{text:summary})
  }catch(e){if(e.name!=='AbortError')msg.textContent='此浏览器无法直接分享，请保存 PNG。'}
 })
}
