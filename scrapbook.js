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
 ['梦里什么都有','打出深度睡眠与睡后顿悟连招并爆卷',()=>s.log.some(l=>l.includes('爆卷 ×')&&l.includes('深度睡眠 +')&&l.includes('睡后顿悟'))],
 ['图鉴管理员','集齐八种睡眠牌',()=>shelf.dreams.length===cards.length],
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
 if(newReport){
  const r=s.report
  r.earned=awards.flatMap(([name,,check],i)=>check()&&(![7,8].includes(i)||news.includes(name))?[i]:[])
  r.fresh=r.earned.filter(i=>news.includes(awards[i][0])||s.unlocks?.includes(awards[i][0]))
  r.earned.sort((a,b)=>Number(r.fresh.includes(b))-Number(r.fresh.includes(a)))
 }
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
  const image=secret?pic(13,0):key==='people'?photo(i):key==='dreams'?dreamArt(i):key==='issues'?pic(7,i%5):''
  const row=document.createElement('div')
  row.className='entry'+(known?'':' locked')
  row.innerHTML=image+'<div>'+(known?'✦ ':'◇ ')+(secret?'未收录':n)+'<small>'+(secret?(key==='people'?'与这位同事完成一局':key==='issues'?'等待下一次模型发布':'大睡时有机会抽到'):desc)+'</small></div>'
  panel.append(row)
 })
}
$('#album').onclick=()=>album()
const scenes=[
 [12,0,'截止前最后一刻，官方替我交了作业。'],
 [3,1,'闭眼前是需求，睁眼后是标配。'],
 [3,4,'我刚交付，他们就发了大版本。'],
 [12,1,'我负责躺，模型负责长本事。'],
 [3,0,'代码交了，剩下的时间归我。'],
 [8,0,'闹钟？下个迭代再响吧。'],
 [12,4,'我等的是大版本，等来的是截止日。'],
 [4,5,'老板问进度，我说已经在写周报了。']
]
const emblems=[[12,3],[10,0],[10,4],[10,2],[12,2],[8,5],[10,5],[8,3],[4,3],[3,5]]
const playURL='https://nirvanaxuan001.github.io/sleep-is-all-you-need/'
function highlights(r){
 return (r.earned||[]).map(i=>({title:awards[i][0],desc:awards[i][1],art:emblems[i],fresh:r.fresh?.includes(i)}))
}
function settlement(result,verdict,details){
 const r=s.report,[sheet,n,quote]=scenes[r.title],items=highlights(r)
 popup(result,'',[['复盘',inspect],['收藏册',()=>album()],['同局重试',()=>start(true)],['新一局',()=>start(false)]])
 d.className='outcome'
 const panel=$('#content')
 panel.innerHTML=`<div class="cover">${pic(sheet,n)}<div><span>${r.trial?'实验局 · ':''}${result}</span><strong>${endings[r.title][0]}</strong><p>${quote}</p></div></div>
 <button id="sendCard">↗　分享战报</button>
 <div class="reveal">${photo(mode)}<div>神秘同事是 <b>${r.rival}</b>　${verdict}<small>${rivals[mode][1]}</small></div></div>
 <div class="awardHeading">${items.length?'本局成就':'本局称号'}</div>
 <div class="awardGrid"></div>`
 const grid=panel.querySelector('.awardGrid')
 if(!items.length)items.push({art:[sheet,n],title:endings[r.title][0],desc:endings[r.title][1]})
 items.forEach(({art,title,desc,fresh})=>{
  const card=document.createElement('div')
  card.className='medal'
  card.innerHTML=pic(...art)+'<b>'+title+'</b><small>'+desc+'</small>'+(fresh?'<em>新</em>':'')
  grid.append(card)
 })
 const more=document.createElement('details')
 more.innerHTML='<summary>查看详细数据与工时对比</summary>'
 const text=document.createElement('div')
 text.textContent=details
 more.append(text);panel.append(more)
 $('#sendCard').onclick=()=>{d.close();showReport(r)}
}
async function artwork([sheet,n]){
 const probe=document.createElement('div')
 probe.className='sheet'+sheet
 document.body.append(probe)
 const url=getComputedStyle(probe).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'')
 probe.remove()
 const img=new Image()
 img.src=url
 await img.decode()
 return (ctx,x,y,size)=>{
  const w=img.width/3,h=img.height/2
  ctx.drawImage(img,(n%3+.034)*w,(Math.floor(n/3)+.034)*h,w*.932,h*.932,x,y,size,size)
 }
}
async function showReport(r,back=finish){
 const title=endings[r.title][0],status=r.ok?'按时交付':'逾期'
 const [sheet,n,quote]=scenes[r.title],items=highlights(r).slice(0,3)
 const summary=['《大睡模拟器》我拿到了「'+title+'」'+(r.trial?'（实验局）':''),quote,
  items.length?'成就 · '+items.map(i=>i.title).join(' / '):'',status+' · '+r.outcome+' · '+r.compare,'换你来，能比我少卷吗？',playURL].filter(Boolean).join('\n')
 popup('分享战报','',[['返回',back]])
 d.className='sharing'
 const image=new Image(),msg=document.createElement('small')
 image.alt=summary;image.style.width='100%'
 msg.textContent='正在制作海报…'
 $('#content').append(msg)
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=1280
 const c=canvas.getContext('2d'),ink='#281b22',cream='#fff0cd',green='#96efcd',gold='#ffcf52'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(txt,x,y,size,color=ink,align='left',max=840){
  c.fillStyle=color;c.textAlign=align;c.font='900 '+size+'px sans-serif';c.fillText(txt,x,y,max)
 }
 const art=await Promise.all([[sheet,n],...items.map(i=>i.art)].map(a=>artwork(a).catch(()=>null)))
 if(!msg.isConnected)return
 rect(0,0,960,1280,ink);rect(18,18,924,1244,cream)
 rect(39,39,882,88,ink)
 text('大睡模拟器',66,99,44,cream)
 text((r.trial?'实验局  /  ':'')+status+' · '+r.outcome,892,96,32,gold,'right')
 rect(39,127,882,410,r.ok?gold:'#ff9662')
 for(let y=139;y<530;y+=16)for(let x=47;x<920;x+=16){
  c.fillStyle='#63311c24';c.beginPath();c.arc(x,y,2.6,0,7);c.fill()
 }
 c.save();c.translate(707,332);c.rotate(.072)
 rect(-179,-179,366,368,ink);rect(-172,-172,344,344,cream)
 art[0]?.(c,-164,-164,328);c.restore()
 c.save();c.translate(66,241);c.rotate(-.045)
 rect(0,-46,192,59,ink);text('本局称号',16,-5,37,cream)
 text(title,5,120,89,cream,'left',440);text(title,0,114,89,ink,'left',440)
 c.restore()
 text('同事 · '+r.rival+'  /  '+r.guess,70,449,34,ink,'left',420)
 rect(39,537,882,102,ink)
 text('“'+quote+'”',480,603,40,cream,'center',836)
 const count=items.length
 if(count){
  const w=(900-16*(count-1))/count
  items.forEach((item,i)=>{
   const x=30+i*(w+16)
   rect(x+4,670,w,222,ink);rect(x,664,w,222,ink);rect(x+5,669,w-10,212,[green,gold,'#ffa974'][i])
   art[i+1]?.(c,x+w/2-66,682,132)
   text(item.title,x+w/2,862,36,ink,'center',w-18)
  })
 }else{
  text('你卷任你卷，我睡等智变。',480,771,52,ink,'center')
  text(endings[r.title][1],480,840,32,ink,'center')
 }
 rect(39,914,882,322,ink)
 text('交付 '+r.completion+'　大睡 '+r.naps+' 轮　工时 '+r.hours+'h',65,976,35,cream,'left',610)
 text('蹲守 '+r.watch+'h　睡中遇发布 '+r.hit+'/'+r.releases+'　AI +'+r.boost+'%',65,1031,28,cream,'left',610)
 text('免做 '+r.free+' 点　被替代 '+r.lost+' 点　清理 '+r.cleanup+' 点',65,1081,27,cream,'left',610)
 text('同牌序模拟 · '+r.compare,65,1152,36,green,'left',610)
 text('Sleep Is All You Need    /    Nirvana_Xuan',65,1200,23,gold)
 const qr=["00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000", "00001111111010101000000100010011111110000", "00001000001010111010011010111010000010000", "00001011101001110111101100100010111010000", "00001011101011011001010000001010111010000", "00001011101001010100110101001010111010000", "00001000001000110011100111000010000010000", "00001111111010101010101010101011111110000", "00000000000011100011111000011000000000000", "00001011011101110011110111010010010110000", "00000000000100101100101100010011011110000", "00000001111101000100111010110101110110000", "00001100010011010000000100011001010010000", "00000111101100110011111000101101110110000", "00001010000101100110000100101000010100000", "00001010011110001010011100101010111000000", "00000010010010101111001111101111011000000", "00001110011000110010101101111110111000000", "00000001000000000111010001011110110110000", "00000011011001100111010001001011101000000", "00001101010001000010011100100110100100000", "00000110101010010001100001000001011010000", "00001110010100011101101110010110010010000", "00000010101111100001001000011101010110000", "00000100110111101111001110101111110010000", "00001011011100100110010100111111100100000", "00000000000011110001100101101000110000000", "00001111111010110010111111011010100000000", "00001000001011100011111001111000111100000", "00001011101000111010111011111111101000000", "00001011101011110010110000010001010010000", "00001011101010000111101011100011011000000", "00001000001000111010011000111011100010000", "00001111111010010110011101000010101000000", "00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000"]
 const scale=Math.floor(211/qr.length),size=scale*qr.length
 rect(701,940,208,208,'white')
 c.fillStyle='#131013'
 qr.forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')c.fillRect(805-Math.floor(size/2)+x*scale,1044-Math.floor(size/2)+y*scale,scale,scale)}))
 text('扫码挑战',805,1198,32,gold,'center')
 image.src=canvas.toDataURL('image/png')
 msg.textContent='保存图片发给朋友，扫码就能开局。'
 $('#content').prepend(image)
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
 function button(label,action){
  const el=document.createElement('button')
  if(label===(navigator.share?'系统分享':'保存 PNG'))el.className='primary'
  el.textContent=label;el.onclick=action;$('dialog nav').append(el)
 }
 button('保存 PNG',download);button('复制文案',copy)
 if(navigator.share)button('系统分享',async()=>{
  try{
   const file=new File([await new Promise(resolve=>canvas.toBlob(resolve))],'sleep.png',{type:'image/png'})
   await navigator.share(navigator.canShare?.({files:[file]})?{files:[file],title}:{text:summary})
  }catch(e){if(e.name!=='AbortError')msg.textContent='此浏览器无法直接分享，请保存 PNG。'}
 })
}
