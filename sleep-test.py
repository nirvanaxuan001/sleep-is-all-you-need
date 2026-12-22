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
 t.evaluate("""()=>{
  fast=false;label();lesson()
  const timer=window.setTimeout
  window.setTimeout=(fn,ms)=>timer(fn,60000)
  window.base=performance.now();act(0);window.setTimeout=timer
 }""")
 for dt in [0,500,1170,1380]:
  t.evaluate("dt=>tick(base+dt-performance.now())",dt)
  t.screenshot(path='/tmp/sleep-%s.jpg'%dt,timeout=90000)
 t.evaluate("document.querySelector('#scene').click();document.querySelector('#sound').click()")
 assert t.evaluate("!busy && s.t===1 && localStorage.sleepMute==='1'")
 assert not errors,errors
