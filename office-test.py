from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 t=b.new_page()
 t.on('pageerror',lambda e:print(e))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.add_init_script("localStorage.sleepGuide='seen';localStorage.quickSleep='true'")
 t.goto('http://localhost:8123/')
 t.set_viewport_size(dict(width=375,height=812))
 t.evaluate('lesson();world[0].k=0;world[0].loot=[0,1];world[3].k=1;world[0].kind=0;world[0].lesson=false;draw()')
 for i in [0,1,2]:
  t.locator('footer button').nth(i).click()
  t.wait_for_timeout(400)
  assert t.locator('#room').get_attribute('data-turn')==str(i)
  assert t.locator('#calendar').inner_text()==str(14-i)
  assert t.evaluate('document.body.scrollWidth<=375')
  if i==0:t.screenshot(path='mobile-v8.png',full_page=True)
 t.locator('.spot').nth(1).click()
 assert t.locator('dialog i').count()==1
 t.keyboard.press('Escape')
 t.set_viewport_size(dict(width=1280,height=900))
 t.locator('footer button').nth(1).click()
 t.wait_for_timeout(500)
 t.screenshot(path='work-v8.png',full_page=True)
