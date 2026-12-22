from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 t=b.new_page()
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.set_default_timeout(60000)
 t.goto('http://localhost:8123/')
 t.keyboard.press('Escape')
 assert not errors,errors
 for w,h in [(1280,800),(375,812),(320,568),(812,375)]:
  t.set_viewport_size(dict(width=w,height=h))
  if w!=1280:
   t.click('#help')
   t.click('dialog nav button:first-child')
  for i in range(5):
   if i==2:
    t.click('#previous')
    t.click('#next')
   assert t.evaluate('page')==i
   box=t.locator('#guide').bounding_box()
   spot=t.locator('#spotlight').bounding_box()
   assert any(a['x']+a['width']<=b['x'] or a['y']+a['height']<=b['y'] for a,b in [(box,spot),(spot,box)]),(w,i,box,spot)
   assert spot['y']>=0 and spot['y']+spot['height']<=h,(w,i,spot)
   if w in (1280,375) and i in (0,4):t.screenshot(path=f'/tmp/g{w}-{i}.jpg')
   assert box['y']>=0 and box['y']+box['height']<=h and box['x']>=0
   assert t.evaluate('s.t===0 && document.body.scrollWidth<=innerWidth')
   t.click('#next')
  assert t.evaluate('!document.querySelector("main").inert && localStorage.sleepGuide==="seen"')
 t.reload()
 assert t.evaluate('guide.hidden&&!busy')
 t.evaluate('fast=true')
 t.locator('footer button').first.click()
 t.click('#help')
 t.click('dialog nav button:first-child')
 t.click('#skipGuide')
 assert t.evaluate('s.t===1 && guide.hidden')
 assert not errors,errors
