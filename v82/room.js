import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
window.mount=host=>{
const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setSize(1080,720,false);host.prepend(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
let s=new T.Scene(),cam=new T.OrthographicCamera(-7.6,7.6,5.067,-5.067,.1,80)
let sun=new T.DirectionalLight(0xffe5cf,2.2)
sun.position.set(4,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7})
sun.shadow.normalBias=.025
s.add(sun,new T.HemisphereLight(0xfff6ff,0xffcced,1.95))
function obj(g,c,x,y,z,p=s){
let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.78}))
m.castShadow=m.receiveShadow=true;m.position.set(x,y,z);p.add(m);return m}
const box=(x,y,z,w,h,d,c,b=.09,p)=>obj(new RoundedBoxGeometry(w,h,d,3,b),c,x,y,z,p)
function ball(x,y,z,w,h,d,c,p){let o=obj(new T.SphereGeometry(1,24,16),c,x,y,z,p);o.scale.set(w,h,d);return o}
const cream=0xffe6bc,pink=0xff877f,blue=0x75dfca,dark=0x312346,gold=0xffb42e,wood=0xd58856,purple=0x9265ce
box(0,-.23,0,8,.52,6,0xad7bde,.23)
for(let i=0;i<10;i++)box(0,.03,-2.7+i*.6,7.9,.14,.59,0xffc599,.04)
box(0,2.35,-2.95,8,4.9,.32,0xc4a2ef,.17)
box(-3.88,2.35,0,.32,4.9,6,0xffb6ca,.17)
box(-.55,2.95,-2.7,3.55,3.27,.24,cream,.22)
box(-.55,2.95,-2.55,3.28,3,.13,0x423581,.2)
ball(.12,3.62,-2.42,.43,.43,.08,0xffde76)
for(let i=0;i<23;i++)ball(-2+(i*37%29)/10,2.4+(i*17%19)/10,-2.43,.037,.037,.03,cream)
for(let i=0;i<8;i++){let h=.4+i*7%5*.16;box(-1.94+i*.4,1.53+h/2,-2.39,.39,h,.1,i%2?0x6454b2:dark,.02)
for(let j=0;j<3;j++)box(-1.95+i*.4,1.7+j*.19,-2.32,.1,.08,.03,gold)}
box(-.55,1.47,-2.39,3.7,.19,.63,cream)
box(-.65,2.94,-2.36,.1,3,.09,cream)
ball(.92,.11,1.15,2,.04,1.51,0xfca5ad)
box(-1.83,.46,.52,3.1,.61,4.42,wood,.2)
box(-1.83,1,-1.57,3.15,1.91,.31,pink,.15)
box(-1.83,.91,.54,3.12,.56,4.38,cream,.25)
box(-1.86,1.25,-.86,2.42,.4,1.07,0xffbfbd,.2)
box(-1.82,1.23,1.17,3.21,.73,3.24,blue,.35)
box(-1.82,1.46,-.12,3.18,.45,.58,0xafffe3,.21)
for(let i=0;i<9;i++)ball(-2.85+i%3,1.6,.58+Math.floor(i/3)*.77,.11,.02,.11,cream)
let cat=ball(-1.34,1.88,1.53,.61,.35,.39,0xf78b32)
ball(-1.61,2,1.83,.39,.33,.31,gold)
for(let a of [-1,1]){obj(new T.ConeGeometry(.14,.29,12),gold,-1.61+a*.23,2.32,1.84)
ball(-1.61+a*.15,2,2.12,.067,.022,.02,dark)}
function plant(x,y,z,q){
ball(x,y+.32*q,z,.43*q,.44*q,.43*q,cream)
for(let i=-2;i<=2;i++)ball(x+i*.19*q,y+q,z+Math.cos(i*4)*q*.2,.2*q,.56*q,.21*q,i%2?0x54ae76:0xa6d843).rotation.z=-i*.53}
plant(3.39,.19,1.77,1.12);plant(-3.13,.15,-2.16,1.6)
box(-3.31,3.18,.66,.78,.18,3.46,wood)
plant(-3.2,3.27,1.68,.72)
for(let i=0;i<6;i++)box(-3.25,3.61,-.67+i*.24,.52,.68+i%3*.1,.22,[gold,pink,blue][i%3])
box(2.24,1.46,-1.55,3.24,.23,1.89,wood)
for(let x of [1,3.43])box(x,.76,-1.56,.27,1.46,1.53,wood)
box(2.11,1.91,-2,.24,.71,.23,dark)
box(2.11,2.66,-2,2.27,1.54,.28,cream)
box(2.11,2.66,-1.84,2.04,1.33,.07,dark)
for(let j=0;j<7;j++){let w=.44+j*7%6*.18;box(1.34+w/2,3.14-j*.15,-1.79,w,.065,.03,[pink,blue,gold][j%3])}
box(2,1.66,-1,1.54,.16,.53,cream)
for(let i=0;i<20;i++)box(1.36+i%10*.14,1.76,-1.1+Math.floor(i/10)*.2,.12,.05,.14,blue)
plant(3.49,1.59,-1.76,.57)
box(2,.6,.02,.32,1,.32,dark);box(2,1,.02,1.5,.32,1.36,purple,.15)
box(2,1.59,.66,1.52,1.47,.31,purple,.15)
let head=new T.Group();s.add(head)
const skin=0xffb385,hair=0x382531
ball(0,0,0,.8,.81,.76,skin,head)
ball(0,-.24,-.18,.83,.56,.66,hair,head)
ball(0,.58,.43,.14,.05,.08,0xffdeb2,head)
let eyes=[]
for(let a of [-1,1]){
 ball(a*.76,-.14,0,.14,.19,.15,skin,head)
 for(let j=0;j<5;j++)ball(a*(.68+j*.014),.19-j*.06,-.29+j*.145,.14,.26,.19,hair,head)
 box(a*.31,-.08,.737,.57,.38,.091,0x191827,.08,head)
 box(a*.31,-.08,.79,.45,.27,.025,0xffe9cf,.06,head)
 box(a*.59,-.05,.39,.07,.067,.72,dark,.025,head)
 eyes.push(ball(a*.29,-.095,.82,.089,.024,.023,dark,head))
 ball(a*.31,.18,.71,.19,.044,.048,hair,head).rotation.z=a*.2
 ball(a*.42,-.31,.57,.092,.035,.05,pink,head)
 for(let j=0;j<4;j++)ball(a*(.13+.079*j),-.56+j*.028,.544-j*.008,.015,.033,.021,hair,head)
}
box(0,-.07,.75,.18,.063,.1,dark,.03,head)
ball(0,-.225,.77,.122,.1,.12,0xf28060,head)
ball(0,-.4,.66,.096,.07,.035,dark,head)
let cloth=document.createElement('canvas');cloth.width=cloth.height=128
let ctx=cloth.getContext('2d');ctx.fillStyle='#e64232';ctx.fillRect(0,0,128,128)
for(let i=0;i<2;i++){
 ctx.fillStyle='#251a39aa';ctx.fillRect(0,0,46,128)
 ctx.fillStyle='#ffe2a4';ctx.fillRect(70,0,7,128)
 ctx.transform(0,1,1,0,0,0)
}
let tex=new T.CanvasTexture(cloth);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(5,4)
let body=new T.Group();s.add(body)
let torso=box(0,0,0,1.18,1.11,.92,0xffffff,.28,body);torso.material.map=tex
for(let a of [-1,1]){
 let sleeve=box(.61*a,-.06,.27,.4,.46,.94,0xffffff,.19,body)
 sleeve.material.map=tex;sleeve.rotation.x=-.19
 ball(.58*a,.04,.8,.2,.16,.19,skin,body)
}
let phone=box(0,.25,.94,.72,.94,.12,dark,.08,body)
ball(.21,.57,1.01,.07,.07,.04,blue,phone.parent).name='lens'
let yaw=.63
function render(){cam.position.set(15*Math.sin(yaw),9.9,15*Math.cos(yaw));cam.lookAt(0,1.62,0);r.render(s,cam)}
host.onpointermove=e=>{if(e.buttons){yaw=Math.max(.08,Math.min(1.31,yaw+e.movementX*.008));render()}}
return a=>{
 body.position.set(...(a===1?[2,1.65,-.12]:[-1.86,a===2?1.68:1.2,-.68]))
 body.rotation.y=a===1?Math.PI:.25
 phone.visible=body.getObjectByName('lens').visible=a===2
 head.position.set(...(a===1?[2,2.79,-.33]:[-1.9,a===2?2.77:2.12,-.86]))
 head.rotation.set(...[[ -.44,.39,.16],[.14,2.03,-.09],[.27,.28,-.13]][a])
 eyes.forEach(o=>o.scale.y=a===0?.022:a===1?.106:.063)
 render()
}
}
