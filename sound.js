// All sound is synthesized locally. Only start audio after a player gesture.
const sound=(()=>{
 let ctx,bus,muted=false
 const button=document.getElementById('sound')
 try{muted=localStorage.sleepMute==='1'}catch{}
 function label(){
  button.textContent=muted?'音效关':'音效开'
  button.setAttribute('aria-pressed',String(!muted))
 }
 function stop(){
  if(!bus)return
  const old=bus
  old.gain.setTargetAtTime(0,ctx.currentTime,.008)
  setTimeout(()=>old.disconnect(),80)
  bus=null
 }
 function begin(){
  stop()
  if(muted)return false
  try{
   ctx??=new AudioContext()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   bus=ctx.createGain()
   bus.gain.value=.54
   bus.connect(ctx.destination)
   return true
  }catch{return false}
 }
 function note(delay,hz,to,length,volume,type='sine',attack=.012){
  const t=ctx.currentTime+delay,g=ctx.createGain()
  let source
  if(type==='air'){
   source=ctx.createBufferSource()
   const buf=ctx.createBuffer(1,Math.ceil(length*ctx.sampleRate),ctx.sampleRate)
   const data=buf.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   source.buffer=buf
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=1.4
   filter.frequency.setValueAtTime(hz,t)
   filter.frequency.exponentialRampToValueAtTime(to,t+length)
   source.connect(filter).connect(g)
  }else{
   source=ctx.createOscillator();source.type=type
   source.frequency.setValueAtTime(hz,t)
   source.frequency.exponentialRampToValueAtTime(to,t+length)
   source.connect(g)
  }
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(volume,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  g.connect(bus);source.start(t);source.stop(t+length)
 }
 function play(a,k,lost,delay,count=0){
  if(!begin())return
  if(a===0){
   note(0,320,1050,.61,.22,'air',.22)
   note(.38,198,94,.78,.084,'sine',.12)
   note(.68,750,215,1.04,.46,'air',.28)
   note(.85,523,523,.75,.064)
   note(1.06,659,659,.77,.052)
  }else if(a===1){
   for(let i=0;i<7;i++){
    const d=i*.078+(i%2)*.014
    note(d,2000,670,.06,.25,'air',.002)
    note(d,385+i*23,145,.055,.066,'triangle',.002)
   }
  }else note(.05,480,915,.19,.094)
  for(const gap of [.72,.44,.13])note(delay-gap,136,58,.12,.13,'triangle')
  if(count>=2){
   note(delay,180,42,.58,.24,'triangle')
   for(let i=0;i<count;i++)note(delay+.06*i,330*2**(i/4),340*2**(i/4),.47,.074)
  }
  if(k===0){
   note(delay,330,1240,.49,.067,'triangle',.09)
   const chord=lost?[494,392,311,196]:[523,659,784,1047,1319]
   chord.forEach((v,i)=>note(delay+.19+i*.102,v,lost?v*.76:v,.81,.13,lost?'triangle':'sine'))
   if(lost)for(let i=0;i<4;i++)note(delay+.41+i*.12,1200,230,.19,.41,'air')
  }else if(k===1){
   for(const d of [delay,delay+.19])note(d,219,66,.22,.27,'triangle',.003)
  }else{
   note(delay,3200,280,.27,.27,'air')
   note(delay+.04,245,58,.53,.089,'sawtooth')
  }
 }
 button.onclick=()=>{
  muted=!muted;label();stop()
  try{localStorage.sleepMute=muted?'1':'0'}catch{}
  if(!muted&&begin())note(0,523,784,.21,.12)
 }
 label()
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function stack(count){
  if(begin())note(0,330*2**(count/5),370*2**(count/5),.22,.1)
 }
 return {play,stop,stack}
})()

// 工位午后 · 80 BPM, eight bars of soft keys and pizzicato bass.
function musicLoop(context){
 const rate=22050,beat=.75
 const buffer=context.createBuffer(1,rate*24,rate),data=buffer.getChannelData(0)
 function voice(start,midi,volume,length){
  const offset=Math.round(start*beat*rate),n=Math.floor(length*rate)
  const step=2*Math.PI*440*2**((midi-69)/12)/rate
  for(let i=0;i<n;i++){
   const x=i*step
   const envelope=Math.min(1,i/320)*Math.exp(-5*i/n)*Math.min(1,(n-i)/650)
   data[(offset+i)%data.length]+=volume*envelope*(Math.sin(x)+.14*Math.sin(x*2.005)+.055*Math.sin(x*3))
  }
 }
 const bars=[
  [41,57,60,64, [72,76,79,0,76]],
  [40,55,59,62, [74,72,0,67,0]],
  [38,53,57,60, [69,72,76,0,74]],
  [43,53,59,62, [71,0,69,67,0]],
  [36,52,55,59, [67,71,74,76,79]],
  [45,55,60,64, [0,76,72,71,0]],
  [38,53,57,60, [69,72,74,0,69]],
  [43,53,57,62, [67,0,71,74,0]]
 ]
 bars.forEach(([bass,...parts],bar)=>{
  const notes=parts.pop(),at=bar*4
  voice(at,bass,.065,1.75);voice(at+2.58,bass+7,.04,.89)
  parts.forEach((key,i)=>{
   voice(at+.04*i,key,.024,2.5)
   voice(at+2.02+.03*i,key,.016,1.32)
  })
  notes.forEach((key,i)=>{
   if(!key)return
   const time=at+[.58,1,1.58,2.58,3][i]
   voice(time,key,.042,1.48);voice(time+.75,key,.007,1.23)
  })
 })
 return buffer
}
function setupMusic(button){
 let audio,enabled=true
 try{enabled=localStorage.sleepMusic!=='off'}catch{}
 function label(){
  button.textContent=enabled?'音乐开':'音乐关'
  button.setAttribute('aria-pressed',String(enabled))
 }
 function sync(){
  if(!enabled||document.hidden){audio?.suspend().catch(()=>{});return}
  try{
   if(!audio){
    audio=new AudioContext()
    const player=audio.createBufferSource()
    player.buffer=musicLoop(audio);player.loop=true
    player.connect(audio.destination);player.start()
   }
   if(audio.state!=='running')audio.resume().catch(()=>{})
  }catch{button.textContent='音乐不可用';button.disabled=true}
 }
 button.onclick=()=>{
  enabled=!enabled;label();sync()
  try{localStorage.sleepMusic=enabled?'on':'off'}catch{}
 }
 const unlock=e=>{if(e.target!==button&&enabled&&audio?.state!=='running')sync()}
 document.addEventListener('click',unlock,true)
 document.addEventListener('keydown',unlock,true)
 document.addEventListener('visibilitychange',()=>{if(audio)sync()})
 label()
}
if(document.getElementById('music'))setupMusic(document.getElementById('music'))
