from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page()
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.add_init_script("localStorage.sleepGuide='seen';localStorage.quickSleep='true'")
 t.add_init_script("""let queue=[];window.requestAnimationFrame=f=>queue.push(f);window.tick=dt=>queue.splice(0).forEach(f=>f(performance.now()+dt));""")
 t.goto('http://localhost:8123/')
 assert not errors,errors
 assert t.evaluate('s.g===14000 && b.g===14000 && !!live')
 t.evaluate('chainLesson();for(let j=0;j<4;j++)act(0)')
 assert t.evaluate('s.hand.join()==="0,4,2,3,3"')
 t.evaluate("$('#hand button').click();$('dialog nav button:last-child').click()")
 t.evaluate("for(let i=0;i<4;i++)$('#hand button').click()")
 assert t.evaluate("$('#meters .reserve').textContent.includes('100+50')")
 assert t.evaluate("$('#chain button').disabled&&power(played(s))===7.8")
 t.evaluate("$('#chain button:last-of-type').click()")
 assert t.evaluate('power(played(s))===3.96')
 t.reload()
 t.evaluate("$('#hand button').click();tick(0)")
 assert t.evaluate("played(s).length===5&&$('#chain').innerText.includes('10000')")
 t.screenshot(path='/tmp/ready.jpg',timeout=90000)
 t.evaluate("""()=>{
  const timeout=window.setTimeout
  window.cues=[]
  window.setTimeout=(f,d)=>cues.push([f,d])
  fast=false;act(1);window.setTimeout=timeout
  cues.find(c=>c[1]===920)[0]();tick(1450)
 }""")
 assert t.evaluate("!!$('#cut.charging')&&!$('#smash')&&s.t===5")
 t.evaluate('cues.find(c=>c[1]===1700)[0]();tick(2000)')
 assert t.evaluate("!!$('#room.shockwave')")
 assert t.evaluate("$('#smash').textContent==='+10000'&&s.lastBurst.mult===7.8")
 t.screenshot(path='/tmp/hit.jpg',timeout=90000)
 t.evaluate("$('#scene').click()")
 assert t.evaluate("!busy&&!$('#room.shockwave')&&!$('#cut')&&!$('#smash')&&win(s)&&s.t===5&&!played(s).length")
 assert not errors,errors
