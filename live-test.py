from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page()
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.add_init_script("localStorage.sleepGuide='seen';localStorage.quickSleep='true'")
 t.goto('http://localhost:8123/')
 t.set_viewport_size(dict(width=1250,height=900))
 t.wait_for_selector('#room canvas',timeout=90000)
 def shot(n):
  t.wait_for_timeout(950)
  t.screenshot(path='/tmp/'+n+'.jpg')
 shot('front')
 t.mouse.move(350,250)
 t.mouse.down()
 t.mouse.move(425,295)
 t.mouse.up()
 shot('side')
 t.evaluate('act(1)')
 shot('work')
 t.evaluate('act(0)')
 shot('sleep')
 assert not errors,errors
 assert t.evaluate('s.t')==2
 assert Path('/tmp/front.jpg').read_bytes()!=Path('/tmp/side.jpg').read_bytes()
