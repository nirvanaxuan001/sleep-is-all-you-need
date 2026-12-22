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
 function play(a,k,lost,delay){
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
 return {play,stop}
})()
