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
 for focus in (0,1):
  t.evaluate("""i=>{
   fast=true;lesson();s.focus=i;act(1);act(1);act(0);fast=false;label();
   const timeout=window.setTimeout;window.setTimeout=(f,d)=>d>1800&&d<1900?timeout(f,0):timeout(f,60000)
   act(0);window.setTimeout=timeout;tick(2870)
  }""",focus)
  t.wait_for_timeout(850)
  assert t.locator('#extra h3').inner_text()=='自带脚手架'
  print(t.evaluate('s.recap'))
  assert t.evaluate("!!document.querySelector('#cut') && !document.querySelector('#scene .pic')")
  assert t.evaluate('s.obsolete>0')==bool(focus)
  t.screenshot(animations='disabled',path=['windfall.jpg','obsolete.jpg'][focus],timeout=90000)
  t.evaluate("document.querySelector('#scene').click()")
  assert t.evaluate("!busy && !document.querySelector('#extra') && !document.querySelector('#cut')")
 assert not errors,errors
