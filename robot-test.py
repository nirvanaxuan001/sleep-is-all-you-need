from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 t=b.new_page()
 t.on('pageerror',lambda e:print(e))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.add_init_script("localStorage.sleepGuide='seen';localStorage.quickSleep='true'")
 t.goto('http://localhost:8123/')
 t.set_viewport_size(dict(width=1150,height=830))
 t.evaluate('lesson();s.focus=1;fast=false;act(1)')
 t.wait_for_timeout(800)
 assert t.locator('#scene .install').count()==1
 t.click('#scene')
 t.evaluate('fast=true;act(1);act(0);fast=false;act(0)')
 t.wait_for_timeout(900)
 assert t.locator('#scene .drop').count()==2
 t.wait_for_timeout(1200)
 assert t.evaluate('s.hDebt===441 && stage(s)===0 && robotTier(s)===3')
 t.screenshot(path='robot-v8.png')
 t.click('#scene')
 t.reload()
 t.click('#rig')
 assert t.locator('dialog .machine').count()==2
 assert t.evaluate('s.hDebt===441 && s.g-s.p===6941')
