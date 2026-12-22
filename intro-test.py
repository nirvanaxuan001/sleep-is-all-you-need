from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page()
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.add_init_script("""let queue=[];window.requestAnimationFrame=f=>queue.push(f);window.tick=dt=>queue.splice(0).forEach(f=>f(performance.now()+dt));""")
 t.goto('http://localhost:8123/')
 assert not errors,errors
 assert t.evaluate('s.g===14000 && b.g===14000 && !!live')
 assert t.evaluate('busy && !!document.querySelector("#cut.intro")')
 t.evaluate('window.originTime=performance.now();tick(0)')
 for ms,label in [(900,'老板'),(3400,'实验室'),(5700,'工位'),(7800,'')]:
  t.evaluate('ms=>tick(originTime+ms-performance.now())',ms)
  if label:
   assert label in t.evaluate("document.querySelector('#cut b').textContent")
   if ms==3400:t.screenshot(path='/tmp/prologue.jpg')
 assert t.evaluate('!busy && s.t===0 && localStorage.sleepIntroV1==="seen"')
 assert t.evaluate("!guide.hidden && s.t===0")
 t.evaluate("document.querySelector('#skipGuide').click()")
 t.reload()
 assert t.evaluate('!busy && !document.querySelector("#cut")')
 t.evaluate("fast=true;act(1);document.querySelector('#replay').click()")
 t.keyboard.press('Escape')
 assert t.evaluate('!busy && s.t===1 && !document.querySelector("main").inert')
 assert 'Kami@919544303' in t.locator('#credits').inner_text()
 assert not errors,errors
