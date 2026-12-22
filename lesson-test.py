from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 t=b.new_page()
 t.on('pageerror',lambda e:print(e))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.add_init_script("localStorage.sleepGuide='seen';localStorage.quickSleep='true'")
 t.goto('http://localhost:8123/')
 for i,remaining in [(1,6941),(0,4400)]:
  t.click('#lesson')
  t.locator('dialog nav button').last.click()
  t.locator('#jobs button').nth(i).click()
  for j,a in enumerate([1,1,0,0]):
   t.locator("footer button").nth(a).click()
   if i==1 and j==0: assert "含自研 105" in t.locator("#costs div").nth(1).inner_text()
   if i==1 and j==1: assert "自研 +22%" in t.locator("#tech").inner_text()
  t.reload()
  print(t.evaluate('[s.g-s.p,s.notice]'))
  assert t.evaluate('s.g-s.p')==remaining
