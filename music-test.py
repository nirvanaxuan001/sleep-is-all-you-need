from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(e))
 t.add_init_script("""localStorage.sleepGuide='seen';localStorage.quickSleep='true';window.AudioContext=class extends AudioContext {
 createBufferSource(){const n=super.createBufferSource();window.lastSource=n;return n}
 }""")
 if len(sys.argv)==1:t.route("http://localhost:8123/",lambda r:r.fulfill(path="index.html",content_type="text/html"))
 t.goto(sys.argv[1] if len(sys.argv)>1 else "http://localhost:8123/",timeout=90000)
 t.locator('footer button').first.click()
 t.wait_for_function("lastSource.loop && lastSource.context.state==='running'")
 assert t.evaluate('s.t===1 && lastSource.buffer.duration===24')
 assert t.evaluate('''()=>{const a=lastSource.buffer.getChannelData(0);return a.every(v=>Math.abs(v)<1)&&a.some(v=>v>.05)}''')
 t.click('#music')
 t.wait_for_function("lastSource.context.state==='suspended'")
 assert t.evaluate("localStorage.sleepMusic==='off'")
 t.click('#music')
 t.wait_for_function("lastSource.context.state==='running'")
 assert not errors,errors
 print('Music and first turn OK')
