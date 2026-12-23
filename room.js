import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

window.buildOffice=(host,select)=>{
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
 const canvas=renderer.domElement
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,2.85,-2.85,.1,60)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const soft=ext&&/swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 renderer.shadowMap.enabled=!soft
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const key=new T.DirectionalLight(0xffe4bb,2.15)
 key.position.set(-5,9,6)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-9,right:9,top:7,bottom:-7,far:32})
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.025
 const rim=new T.DirectionalLight(0xffb34c,3.4)
 rim.position.set(1,5,-5)
 scene.add(key,rim,new T.HemisphereLight(0xfff2ed,0xe3a797,1.54))
 const pi=Math.PI,V=(...v)=>new T.Vector3(...v),{sin,cos}=Math
 const dark=0x291e26,ink=0x18151c,skin=0xf9aa76,red=0xbc3622,green=0x45614b,ivory=0xffe4b5,amber=0xffaf29,brass=0xb57439
 let seed=91
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function texture(paint,n=256){
  const el=document.createElement('canvas');el.width=el.height=n
  paint(el.getContext('2d'),n)
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
 }
 const grain=texture((c,n)=>{
  for(let i=0;i<n*n;i++){
   c.fillStyle='hsl(0 0% '+Math.floor(rand()*100)+'%)';c.fillRect(i%n,Math.floor(i/n),1,1)
  }
 },128)
 grain.colorSpace=T.NoColorSpace
 grain.repeat.set(2,2)
 const plaid=texture(c=>{
  c.fillStyle='#c73321';c.fillRect(0,0,256,256)
  for(let i=0;i<2;i++){
   c.fillStyle='#2a12209e';c.fillRect(0,0,97,256)
   c.fillStyle='#290f14';c.fillRect(139,0,9,256)
   c.fillStyle='#ffce854f';c.fillRect(190,0,8,256)
   c.transform(0,1,1,0,0,0)
  }
 })
 plaid.repeat.set(5,4)
 const timber=texture(c=>{
  c.fillStyle='#ae6032';c.fillRect(0,0,256,256)
  for(let i=0;i<390;i++){
   c.strokeStyle=rand()>.5?'#63240735':'#ffe59335'
   c.beginPath();c.moveTo(0,i);c.quadraticCurveTo(96,i+rand()*24-12,256,i);c.stroke()
  }
 })
 const clay=new Map()
 function mat(c){
  if(c.isMaterial)return c
  if(!clay.has(c))clay.set(c,new T.MeshStandardMaterial({color:c.isTexture?0xffffff:c,map:c.isTexture?c:null,roughness:.85,bumpMap:soft?null:grain,bumpScale:.023}))
  return clay.get(c)
 }
 const lit=c=>new T.MeshBasicMaterial({color:c})
 function put(o,p,x,y,z){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,x=0,y=0,z=0)=>put(new T.Group(),p,x,y,z)
 const geo=new Map(),sphere=new T.SphereGeometry(1,20,14)
 function mesh(p,g,c,x,y,z){
  const o=put(new T.Mesh(g,mat(c)),p,x,y,z)
  o.castShadow=o.receiveShadow=true;return o
 }
 function oval(p,c,x,y,z,w,h=w,d=w){
  const o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o
 }
 function box(p,c,x,y,z,w,h,d,r=.06){
  const k=[w,h,d,r].join('/')
  if(!geo.has(k))geo.set(k,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d))
  return mesh(p,geo.get(k),c,x,y,z)
 }
 const cyl=(p,c,x,y,z,r,h,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,40),c,x,y,z)
 const ring=(p,c,x,y,z,r,t)=>mesh(p,new T.TorusGeometry(r,t,10,36),c,x,y,z)
 const line=(p,c,points,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V(...v))),14,r,8),c,0,0,0)
 const sides=[-1,1],up=V(0,1,0)
 function link(m,a,b,r){
  m.position.copy(a).lerp(b,.5)
  m.scale.set(r,a.distanceTo(b)/2+r*.5,r)
  m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 // Venetian blinds, felt dividers and oak work surface
 box(scene,lit(0xffdda2),0,5,-5,30,9,.1)
 for(let i=0;i<15;i++){
  const slat=box(scene,0xc88850,0,2+i*.34,-4.8,25,.23,.26,.02)
  slat.castShadow=false;slat.rotation.x=-.35
 }
 for(let i=-3;i<=3;i++)box(scene,0x71412a,i*3.6,5,-4.55,.105,9,.08)
 for(let i=-2;i<=2;i++){
  box(scene,0x514631,i*4,1.34,-2.85,4,5.22,.28,.13)
  box(scene,0x767141,i*4,1.33,-2.68,3.91,5.09,.16,.1)
 }
 box(scene,timber,0,.24,1.95,17,1.08,3.75,.13)
 const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)")
 const clock=group(scene,-3.62,2.55,-2.43);clock.rotation.z=-.055;clock.userData.tap=6
 box(clock,ivory,0,0,0,1.32,1.66,.23,.07)
 box(clock,red,0,.61,.12,1.36,.43,.1)
 const date=texture(()=>{})
 function writeDate(days){
  const c=date.image.getContext('2d')
  c.fillStyle=days<=3?'#ae2f1e':'#ffe7bf';c.fillRect(0,0,256,256)
  c.fillStyle=days<=3?'#fff2cc':'#ae2f1e';c.textAlign='center';c.font='900 186px sans-serif'
  c.fillText(days,128,198);date.needsUpdate=true
 }
 box(clock,date,0,-.19,.145,1.29,1.18,.03,.005)
 const ddl=texture(c=>{c.fillStyle='#af311b';c.fillRect(0,0,256,256);c.fillStyle='#fff1c6';c.textAlign='center';c.font='bold 135px sans-serif';c.fillText('DDL',128,180)})
 box(clock,ddl,0,.61,.18,1,.4,.02,0)
 sides.forEach(a=>ring(clock,brass,.42*a,.81,.05,.142,.04).rotation.y=1.1)
 const lamp=group(scene,-5.47,.8,-1)
 line(lamp,brass,[[0,0,0],[-.3,3,0],[.75,3.45,0]],.078)
 cyl(lamp,green,.8,3.32,0,.23,.49,.64).rotation.z=.3
 oval(lamp,lit(0xffefa2),.87,3.09,0,.56,.1,.56).rotation.z=.3
 const bulb=new T.PointLight(0xffb52c,6,5);put(bulb,lamp,.9,2.9,0)
 for(let i=0;i<4;i++){
  const book=group(scene,-4.6,.94+.27*i,1.3);book.rotation.y=rand()*.48
  box(book,[green,red,brass,dark][i],0,0,0,1.6,.26,1)
  box(book,ivory,.04,0,.02,1.54,.165,1,.02)
 }
 const cat=group(scene,-4.54,2.11,1.35);cat.userData.tap=5
 oval(cat,0xe27b24,0,.02,0,.76,.38,.44)
 const kitten=group(cat,.35,.12,.2)
 oval(kitten,0xfa9933,0,0,0,.44,.37,.4)
 for(const a of sides){
  cyl(kitten,0xef8929,a*.28,.3,0,.01,.37,.17).rotation.z=-a*.3
  oval(kitten,ivory,a*.1,-.125,.34,.12,.088,.07)
  line(kitten,dark,[[a*.1,.01,.4],[a*.19,-.02,.38],[a*.26,.02,.33]],.018)
  oval(cat,ivory,.26+a*.25,-.21,.39,.16,.1,.17)
 }
 oval(kitten,0x76352e,0,-.08,.415,.049,.04,.033)
 const tail=line(cat,0xe78a32,[[-.53,.15,0],[-.75,.32,.23],[-.46,.12,.43],[-.2,.04,.44]],.105)
 // Character rig
 const chair=group(scene,-1.15,.83,-1.46)
 box(chair,0x733825,0,1.2,0,2.84,3.38,.66,.32)
 const hero=group(scene,-1.15,.84,-.45);hero.userData.tap=3
 oval(hero,plaid,0,.76,0,1.15,1.2,.77)
 oval(hero,0xffefd1,0,.69,.23,.68,1.04,.64)
 for(const a of sides){
  box(hero,plaid,.65*a,1.26,.62,.43,.75,.2,.09).rotation.z=a*-.41
  for(let i=0;i<3;i++)oval(hero,brass,.65*a,.57+i*.27,.73,.049)
 }
 const head=group(hero,0,2.44,.12);head.userData.tap=0
 oval(head,skin,0,.07,0,1.17,1.19,1)
 oval(head,skin,0,-.43,.16,1.08,.84,.95)
 const brows=[],eyes=[],lids=[],tufts=[],locks=[],arms=[]
 for(const a of sides){
  oval(head,skin,a*1.13,-.21,0,.225,.34,.18)
  oval(head,0xcf6f4f,a*1.19,-.21,.135,.09,.17,.045)
  for(let j=0;j<7;j++){
   const lock=oval(head,0x35201b,a*(1.02+.08*sin(j)),.18+j*.035,-.51+j*.121,.19,.51-j*.024,.16)
   lock.rotation.z=.31*a
  }
  const lens=group(head,a*.525,.02,.956);lens.rotation.y=a*.19
  lids.push(oval(lens,0xb56a5a,0,-.26,-.035,.39,.18,.095))
  const eye=group(lens)
  oval(eye,0xffefce,0,0,0,.38,.235,.125)
  oval(eye,dark,.03,0,.108,.099,.117,.053)
  oval(eye,lit(0xffffff),.066,.041,.159,.023)
  eyes.push(eye)
  for(const j of sides){
   box(lens,ink,0,j*.31,.152,.97,.093,.13,.045)
   box(lens,ink,.439*j,0,.15,.092,.636,.128,.046)
  }
  box(head,ink,a*1.04,.087,.45,.09,.103,1.15).rotation.y=-a*.09
  brows.push(oval(lens,hair(),0,.455,-.139,.357,.096,.096))
  for(let i=0;i<17;i++){
   const x=a*(.11+rand()*.7),y=-.58-rand()*.45
   oval(head,0x764338,x,y,.16+.95*Math.sqrt(Math.max(.01,1-(x/1.08)**2-((y+.43)/.84)**2)),.017,.032,.018)
  }
  const upper=oval(hero,plaid,0,0,0,.3),sleeve=oval(hero,plaid,0,0,0,.3),palm=group(hero)
  oval(palm,skin,0,0,0,.29,.21,.235)
  for(let j=0;j<4;j++)oval(palm,skin,a*(j-1.5)*.126,-.04,.14,.075,.15,.14)
  arms.push({a,upper,sleeve,palm})
 }
 function hair(){return 0x3a231b}
 box(head,ink,0,.05,1.095,.27,.079,.1)
 oval(head,0xf28c5a,0,-.25,1.11,.19,.155,.16)
 const mouth=oval(head,0x5d231c,0,-.57,1.102,.19,.04,.043)
 for(let i=-1;i<=1;i++)tufts.push(line(head,hair(),[[i*.094,1.19,.015],[i*.2,1.49,0],[i*.35+.1,1.61,.05]],.027))
 for(let i=0;i<16;i++){
  const angle=i*.39
  const lock=oval(head,hair(),.74*cos(angle),.91,.56*sin(angle),.38,.276,.36)
  lock.rotation.z=cos(angle)*.42;locks.push(lock)
 }
 // Padded silk mask, with a nose notch and a continuous woven edge.
 const mask=group(head),fabric=0x394475,trim=0xaba2e8
 const shape=new T.Shape()
 shape.moveTo(0,.31)
 for(const a of [1,-1]){
  if(a===1){
   shape.bezierCurveTo(.46,.38,.99,.43,.99,.015)
   shape.bezierCurveTo(.99,-.45,.45,-.46,.17,-.22)
   shape.quadraticCurveTo(.07,-.12,0,-.12)
  }else{
   shape.quadraticCurveTo(-.07,-.12,-.17,-.22)
   shape.bezierCurveTo(-.45,-.46,-.99,-.45,-.99,.015)
   shape.bezierCurveTo(-.99,.43,-.46,.38,0,.31)
  }
 }
 const pad=new T.ExtrudeGeometry(shape,{depth:.09,bevelSegments:4,bevelThickness:.08,bevelSize:.048,curveSegments:12})
 const pos=pad.attributes.position
 for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)-.21*pos.getX(i)**2)
 pad.computeVertexNormals()
 mesh(mask,pad,fabric,0,0,0)
 line(mask,trim,shape.getPoints(12).map(({x,y})=>[x,y,.141-.21*x*x]),.026)
 const strap=group(head)
 for(const a of sides){
  line(strap,fabric,[[a*.82,0,.78],[a*1.13,0,.44],[a*1.19,0,-.14],[a*.85,0,-.74]],.087)
  line(mask,ivory,[[a*.27,.03,.17],[a*.51,-.09,.126],[a*.76,.03,.057]],.035)
  for(let i=0;i<2;i++)line(mask,ivory,[[a*(.58+i*.09),-.05,.106],[a*(.62+i*.09),-.1,.1],[a*(.65+i*.09),-.13,.09]],.016)
  oval(mask,amber,a*.815,.14,.049,.032)
 }
 // Crescent applique
 line(mask,amber,[[.03,.246,.18],[-.075,.18,.18],[-.05,.075,.18],[.055,.06,.18],[.11,.13,.18]],.031)
 const blush=sides.map(a=>oval(head,0xf18768,a*.67,-.455,.894,.188,.09,.038))
 const smile=line(head,0x763427,[[-.226,-.51,1.09],[0,-.61,1.12],[.226,-.51,1.09]],.023)
 const pillow=box(hero,0x80b8af,0,2.13,-.61,2.98,1.73,.83,.407)
 pillow.rotation.z=-.21
 const dreams=[0,1,2].map(()=>{
  const z=group(scene)
  for(const a of sides)box(z,lit(0xffe59a),0,.145*a,0,.315,.068,.07,.031)
  box(z,lit(0xffe59a),0,0,0,.069,.41,.07,.03).rotation.z=-.75
  return z
 })
 function wearMask(v){
  mask.position.set(0,.835-.79*v,.77+.47*v+.2*sin(pi*v))
  mask.scale.setScalar(.82+.21*v)
  mask.rotation.x=-.42*(1-v)
  strap.position.y=.8-.75*v
  strap.scale.setScalar(.81+.2*v)
  for(const eye of eyes)eye.parent.visible=v<.78
 }
 const laptop=group(scene,-.9,.84,1.61)
 box(laptop,dark,0,0,0,2.52,.12,1.57)
 const screen=group(laptop,0,.07,.74);screen.rotation.x=.21
 box(screen,0x605766,0,.626,0,2.55,1.38,.11,.055)
 oval(screen,ivory,0,.665,.065,.24,.19,.022)
 for(let a of sides)cyl(screen,ivory,a*.156,.824,.07,.01,.156,.079)
 const phone=group(hero)
 box(phone,green,0,0,0,.62,1.04,.15,.074)
 oval(phone,ink,.18,.365,.073,.072)
 const mug=group(scene,.92,1.22,1.74)
 cyl(mug,ivory,0,0,0,.33,.84,.31)
 cyl(mug,0x43241b,0,.426,0,.296,.012)
 ring(mug,ivory,.31,0,0,.216,.054)
 for(let j=0;j<12;j++)box(mug,red,.32*sin(j*pi/6),0,.32*cos(j*pi/6),.079,.72,.02,.007).rotation.y=j*pi/6
 const shade=texture((c,n)=>{
  const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
  g.addColorStop(0,'#250e08e0');g.addColorStop(1,'#250e0800')
  c.fillStyle=g;c.fillRect(0,0,n,n)
 })
 for(const [x,z,w,d] of [[2.7,1.42,2.4,1.77],[.92,1.75,1.4,1.23],[-.9,1.78,4,3],[-4.6,1.3,3,2],[4.53,.63,3.5,2.8]]){
  const patch=mesh(scene,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),x,.79,z)
  patch.rotation.x=-pi/2;patch.castShadow=false
 }
 const boss=group(scene,1.56,4,-3.59);boss.userData.tap=4
 oval(boss,skin,0,0,0,.8,.78,.67)
 oval(boss,dark,0,.49,-.08,.87,.45,.71)
 oval(boss,skin,0,-.04,.67,.14)
 for(const a of sides){
  ring(boss,ink,a*.32,.08,.628,.26,.046)
  oval(boss,ink,a*.29,.08,.653,.047,.106,.04)
  oval(boss,dark,a*.32,.31,.635,.29,.071,.05).rotation.z=a*.37
  for(let j=0;j<3;j++)oval(scene,skin,1.56+a*(.74+j*.105),3.93,-2.63,.065,.16,.12)
 }
 const rack=group(scene,4.53,0,-.56);rack.userData.tap=1
 for(const a of sides)box(rack,brass,a*1.04,2.26,0,.13,3,.22)
 const spool=group(rack,0,3.97,0)
 cyl(spool,ivory,0,0,0,.68,1.94).rotation.z=pi/2
 cyl(spool,brass,0,0,0,.21,2.44).rotation.z=pi/2
 const list=texture(c=>{
  c.fillStyle='#fff1ce';c.fillRect(0,0,256,256)
  for(let i=0;i<4;i++){
   c.strokeStyle='#735546';c.lineWidth=4;c.strokeRect(20,17+i*64,28,28)
   c.fillStyle='#876349';c.fillRect(64,21+i*64,105+rand()*68,8);c.fillRect(64,36+i*64,86,5)
   c.fillStyle='#bb3721';c.font='bold 46px sans-serif';c.fillText('✓',17,45+i*64)
  }
 })
 list.wrapT=T.RepeatWrapping;list.repeat.y=1.52
 const sheet=mesh(rack,new T.PlaneGeometry(1.84,2.62),list,0,2.68,.65)
 box(rack,green,0,1.14,.68,2.34,.83,1.42,.19)
 box(rack,ink,0,1.56,.68,2,.06,.18)
 for(let i=0;i<10;i++)box(rack,dark,i*.19-.85,1.13,1.39,.09,.36,.034)
 const bot=group(scene,2.7,.8,1.33);bot.userData.tap=2
 const led=lit(0x66ffe4),shell=group(bot,0,1.48,0)
 box(bot,ivory,0,.62,0,1.05,1,.81,.23)
 box(shell,ivory,0,0,0,1.66,1.27,1.16,.29)
 box(shell,ink,0,0,.49,1.45,1.01,.32,.16)
 const keywind=group(shell,0,.74,0)
 cyl(keywind,brass,0,0,0,.063,.37)
 const limbs=[],mods=[]
 for(const a of sides){
  ring(keywind,amber,a*.127,.22,0,.127,.046)
  oval(shell,red,a*.82,0,0,.163,.32,.32)
  oval(shell,led,a*.287,.035,.66,.083,.154,.034)
  box(bot,dark,a*.35,.12,.08,.52,.26,.89,.115)
  for(let j=0;j<3;j++){
   const g=group(bot,a*.44,.69,j*-.13)
   const bar=oval(g,brass,0,0,0,.1),hand=group(g)
   oval(hand,red,0,0,0,.172)
   for(const d of sides)oval(hand,ivory,d*.108,.136,.03,.07,.129,.08)
   limbs.push({a,j,g,bar,hand})
  }
 }
 line(shell,led,[[-.137,-.163,.656],[0,-.237,.66],[.137,-.163,.656]],.024)
 for(let i=0;i<3;i++){
  const g=group(bot,(i-1)*.294,.56,.446)
  box(g,amber,0,0,0,.256,.377,.15)
  oval(g,ink,0,0,.083,.065)
  const core=box(bot,led,g.position.x,.56,.41,.164,.25,.067)
  mods.push({g,core})
 }
 const flash=new T.PointLight(0x42ffed,0,4);put(flash,bot,0,1,1.3)
 const burst=group(scene,2.7,2.2,1.95)
 const gold=lit(0xffda56),mint=lit(0x6effe6),danger=lit(0xff5533)
 const waves=[ring(burst,mint,0,0,0,1,.032),ring(burst,gold,0,0,0,1,.021)]
 const sparks=Array.from({length:32},(_,i)=>box(burst,i%2?gold:mint,0,0,0,.084,.29,.064,.025))
 const beam=mesh(scene,new T.CylinderGeometry(.85,1.1,6,28,1,true),new T.MeshBasicMaterial({color:0x78ffff,transparent:true,depthWrite:false}),2.7,4,1.33)
 let opening=null
 let slowOffset=0,state,start=0,prev,progress=0,yaw=0,pitch=2,drag
 const ray=new T.Raycaster()
 canvas.onpointerdown=e=>{
  drag={x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=T.MathUtils.clamp(drag.yaw+(drag.x-e.clientX)*.004,-.39,.39)
  pitch=T.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.018,.8,4)
 }
 canvas.onpointercancel=()=>drag=null
 canvas.ondblclick=()=>{yaw=0;pitch=2}
 canvas.onpointerup=e=>{
  const d=drag;drag=null
  if(!d||Math.hypot(d.x-e.clientX,d.y-e.clientY)>5)return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
  for(const hit of ray.intersectObjects(scene.children)){
   let o=hit.object
   while(o&&o.visible){if(o.userData.tap!=null)return select(o.userData.tap);o=o.parent}
  }
 }
 function frame(now){
  if(!state||document.hidden)return
  const ms=Math.max(0,now-start)
  const lead=state.duration&&state.action===0?850:0
  const wait=state.duration?state.revealAt-ms:0
  const held=state.duration?T.MathUtils.clamp(780-wait,0,780):0
  const t=(now-slowOffset-held*.84)*.001
  const remaining=15-state.turn
  const urgent=!state.finished&&remaining<=3
  const finalTurn=remaining===1
  const beat=urgent&&!reducedMotion.matches?Math.pow(.5+.5*Math.cos(t*(finalTurn?8:4.65)),4):0
  clock.scale.setScalar(urgent?(finalTurn?1.24:1.09)+beat*.14:1)
  clock.rotation.z=-.055+beat*.13*Math.sin(t*23)
  clock.position.y=2.55+beat*.13
  const tension=wait>0?held/780:0
  const u=!state.duration?1:wait>0?.24*T.MathUtils.smoothstep(ms-lead,0,state.revealAt-lead):Math.min(1,.3-wait/state.duration)
  const combo=wait<=0&&state.burst>=2?state.burst:0
  const phase=(a,b)=>T.MathUtils.smoothstep(u,a,b)
  const reveal=phase(.26,.43),impact=Math.sin(pi*phase(.28,.66)),hold=reveal*(1-phase(.79,1))
  const pulse=Math.sin(pi*phase(.29,.95))
  const {action,level,tier,native,qty}=state
  const {energy,pressure,event}=wait>0?prev:state
  const release=event===0,loss=state.obsolete>prev.obsolete
  const shock=release?hold:0
  const ease=lead?T.MathUtils.smoothstep(ms,0,920):phase(0,.23)
  const pose=(a)=>Number(prev.action===a)*(1-ease)+Number(action===a)*ease
  const rest=pose(0)*(1-shock),typing=pose(1)*(1-shock),peek=pose(2)
  const sleep=action===0,work=action===1,watch=action===2
  camera.position.set(15*sin(yaw),2.65+pitch,15*cos(yaw));camera.lookAt(0,2.65,0)
  const focus=release?1.35:event===1?1.05:1.8
  camera.zoom=1+hold*(event===1?.19:.39)
  camera.updateProjectionMatrix()
  camera.position.x+=focus*hold+impact*sin(t*64)*(loss||event===2?.13:.035)
  camera.position.y+=hold*(event===1?.52:-.14)
  const breath=sin(t*(sleep?1.96:3.7))
  const stretch=lead?sin(pi*ease):0
  const settle=rest*(1+.075*breath)
  camera.zoom+=stretch*.14+tension*.12+impact*combo*.02
  camera.updateProjectionMatrix()
  camera.position.x-=stretch*.38
  pillow.visible=rest>.02
  pillow.scale.setScalar(.52+.48*rest)
  pillow.scale.y*=1-.056*breath
  hero.scale.y=1+.024*rest*breath
  smile.visible=rest>.61
  blush.forEach(o=>o.scale.y=.084*rest)
  dreams.forEach((z,i)=>{
   const f=(t*.41+i/3)%1
   z.visible=rest>.72&&!opening
   z.position.set(.09+.99*f+.12*sin(f*7),3.39+1.68*f,.36)
   z.scale.setScalar(rest*(.38+f)*Math.min(1,6*sin(pi*f)))
   z.rotation.z=.25*sin(5*f+t)
  })
  hero.rotation.x=-.29*settle+typing*(.15+.024*sin(t*15))
  chair.rotation.x=-.28*settle
  head.position.y=2.42+.045*breath-.17*rest+.14*stretch
  head.rotation.set(-.065*settle+.21*peek+.15*typing+.025*breath,.47*peek+.108*sin(t*1.7),-.32*settle+.034*sin(t))
  head.rotation.y+=shock*.58
  head.rotation.x+=shock*(loss?.37:-.11)
  head.rotation.z+=shock*(loss?.17:-.1)
  wearMask(rest)
  mouth.scale.x=.19-.097*rest
  mouth.scale.y=(1-rest)*(.036+pressure*.01)+rest*(.029+.032*(breath+1))+.18*stretch
  mouth.scale.y+=shock*(loss?.05:.14)
  eyes.forEach((eye,i)=>{
   eye.scale.y=sin(t*2.1)>.983?.06:.63+energy*.004+shock*(loss?-.37:.35)
   lids[i].scale.y=.26-energy*.0016
   brows[i].rotation.z=(2*i-1)*(.04+pressure*.075+shock*(loss?-.6:.21))
  })
  locks.forEach((o,i)=>o.visible=!sleep&&energy>88&&i%3===0)
  tufts.forEach((o,i)=>o.rotation.z=.15*breath+(100-energy)*.006)
  phone.visible=watch;phone.position.set(1.37,1.58,1.46);phone.rotation.y=-.45
  for(const {a,upper,sleeve,palm} of arms){
   const elbow=V(a*(1.42+.24*rest),.56+rest*.88+.6*stretch,.56-.41*rest)
   palm.position.copy(watch&&a===1?V(1.41,1.24,1.38):V(a*.64,.3+(work?.18*Math.max(0,a*sin(t*21)):.01),1.74))
   palm.position.lerp(V(a*1.04,2.08,-.36),rest)
   palm.position.y+=stretch*1.44
   palm.position.x+=a*.44*stretch
   if(release&&action===0)palm.position.lerp(V(a*1.58,loss?1.1:3.26,.65),shock)
   link(upper,V(a*.83,1.32,0),elbow,.36);link(sleeve,elbow,palm.position,.277)
  }
  screen.rotation.x=.29+.36*typing+.48*rest
  kitten.rotation.z=.062*sin(t*2);tail.rotation.x=.26*sin(t*2.2)
  boss.position.y=4.14+.063*sin(t*1.8)+(event===1?.22+.13*pulse:0)
  boss.position.z=-3.59+(event===1?.68*hold:0)
  boss.rotation.z=event===1?.17*impact:0
  boss.rotation.y=-.31+.24*sin(t)
  progress=prev.qty+(qty-prev.qty)*phase(.34,.84)
  spool.scale.y=spool.scale.z=1-.73*Math.min(1,progress)
  sheet.position.z=.65*spool.scale.z;sheet.rotation.x=(1-spool.scale.z)*.19
  sheet.position.z+=1.31*Math.sin(sheet.rotation.x)
  list.offset.y=progress*9;spool.rotation.x=progress*28
  const upgrade=tier!==prev.tier||level!==prev.level||native!==prev.native||event===0
  const hit=release||event===2||upgrade||combo>0
  const f=phase(.32,.85)
  burst.visible=hit&&f>0&&f<1
  beam.visible=release&&pulse>.01;beam.material.opacity=pulse*.32
  const bad=loss||event===2
  waves.forEach((w,i)=>{
   w.material=bad?danger:i?mint:gold
   w.scale.setScalar(.55+f*(2.5+i*.92))
   w.visible=f<.75
  })
  sparks.forEach((o,i)=>{
   const a=i*2.4,r=.7+(1+i%7*.36)*f
   o.position.set(r*cos(a),r*sin(a)+f*(1-2*f),.52*sin(i)*f)
   o.rotation.z=a-pi/2+f*i*.22
   o.scale.setScalar((1.4+combo*.32)*sin(pi*f))
   o.material=bad?danger:i%2?gold:mint
  })
  bot.position.y=.8+(release?.63*impact:0)
  bot.rotation.y=release?2*pi*phase(.29,.55):0
  rim.color.set(hold>.1?bad?0xff3311:release?0x37ffec:0xffad40:0xffb34c)
  key.intensity=2.15-hold*(event===2?1.55:.77)
  shell.position.y=1.5+.064*sin(t*4)+(upgrade?.38*pulse:0)
  shell.rotation.y=-.21+.19*sin(t*1.9)
  shell.rotation.z=event===2?-.29:.057*sin(t*3)
  keywind.rotation.y=t*(1+tier)
  led.color.set(event===2?0xff4633:0x65fff2)
  flash.color.set(bad?0xff3215:0x46ffea);flash.intensity=hit?pulse*12:0
  limbs.forEach(({a,j,g,bar,hand})=>{
   g.visible=j<=Math.floor((u<.43?prev.tier:tier)/2)
   hand.position.set(a*(.65+.22*j),.69*j+.183*sin(t*(4+tier)+a+j)+pulse*.41,.23)
   link(bar,V(),hand.position,.108)
  })
  mods.forEach(({g,core},i)=>{
   const lost=i>=level&&i<prev.level
   const fly=phase(.39,.9)
   g.visible=i<level||lost&&fly<1
   g.rotation.z=lost?fly*9:0
   g.position.x=(i-1)*.294+(lost?(i===1?-1:1)*(1+i*.47)*fly:0)
   g.position.y=.56+(lost?3*fly-4*fly*fly:i>=prev.level?3*(1-phase(.29,.58)):0)
   g.position.z=.446+(lost?fly*1.7:.0)
   core.visible=u<.43?i>=prev.level&&i<prev.tier:i>=level&&i<tier
  })
  if(opening){
   const elapsed=(now-(opening.zero??=now))/1000
   const ramp=(a,b)=>T.MathUtils.smoothstep(elapsed,a,b)
   const pop=ramp(0,.65),ping=ramp(2.05,2.75),nap=ramp(4.55,5.4),out=ramp(6.55,7.25)
   const bossShot=(1-ping)*pop,botShot=ping*(1-nap),heroShot=nap*(1-out)
   boss.position.y=3.42+.72*pop+.32*bossShot
   boss.rotation.z=.14*bossShot*sin(t*6)
   camera.zoom=1+.52*bossShot+.57*botShot+.4*heroShot
   camera.position.set(1.55*bossShot+2.43*botShot-1.06*heroShot,4.65+.92*bossShot-.21*botShot,15)
   camera.lookAt(camera.position.x,camera.position.y-2,0)
   camera.updateProjectionMatrix()
   head.rotation.set(-.19*bossShot+.11*botShot,.46*ping*(1-out),-.21*heroShot)
   shell.rotation.z+=.21*botShot*sin(t*10)
   flash.color.set(0x51ffe8);flash.intensity=botShot*(4+3*sin(t*8))
   wearMask(heroShot)
   hero.rotation.x=-.19*heroShot
   chair.rotation.x=-.18*heroShot
   opening.show(elapsed)
  }
  renderer.render(scene,camera)
 }
 function resize(){
  const w=Math.min(soft?760:1350,Math.round(host.clientWidth*devicePixelRatio))
  renderer.setSize(w,Math.round(w*.46),false)
 }
 resize();new ResizeObserver(resize).observe(host)
 host.prepend(canvas);host.classList.add('live')
 renderer.setAnimationLoop(frame)
 return {intro(show){opening=show?{show}:null},finish(){if(state.duration)slowOffset+=.84*T.MathUtils.clamp(performance.now()-start-state.revealAt+780,0,780);state.duration=0},update(next){
  if(state?.turn!==next.turn){
   prev=next.turn&&state?state:next;start=performance.now();writeDate(15-next.turn)
   if(!state||!next.turn)progress=next.qty
  }
  state=next
 }}
}
