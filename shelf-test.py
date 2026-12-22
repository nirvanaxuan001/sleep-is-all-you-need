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
 errors=[]
 t.on('pageerror',lambda e:errors.append(e))
 t.evaluate('lesson();s.guess=3;act(1);act(1);act(0)')
 assert t.locator('#recent button').count()==3
 assert t.evaluate("!document.querySelector('#stats').textContent.includes('NaN')")
 assert t.evaluate('document.body.scrollWidth<=375')
 t.screenshot(path='/tmp/phone.png')
 t.set_viewport_size(dict(width=1250,height=920))
 t.screenshot(path='/tmp/rival.png')
 t.click('#recent button')
 assert '累计' in t.locator('#content').inner_text()
 t.locator('dialog nav button').last.click()
 assert '查岗爆卷' in t.locator('#content').inner_text()
 t.evaluate('d.close();while(!end(s)){s.hand=[];act(0)}')
 assert t.evaluate('shelf.people.includes(3)&&shelf.badges.includes(1)&&shelf.reports.length===1')
 t.set_viewport_size(dict(width=375,height=812))
 t.screenshot(path='/tmp/lost.jpg')
 t.click('#sendCard')
 with t.expect_download() as dl:t.click('text=保存 PNG')
 dl.value.save_as('/tmp/card.png')
 t.reload()
 assert t.evaluate('shelf.reports.length===1')
 t.click('#album')
 t.locator('#content nav button').last.click()
 t.locator('.suspect').first.click()
 t.wait_for_selector('#content img')
 t.evaluate('d.close();start(false)')
 assert t.evaluate('shelf.reports.length===1 && !s.report && s.t===0')
 assert not errors,errors
 t.evaluate("""()=>{
  lesson();s.guess=3
  while(!end(s)){s.hand=[];act(bot(s))}
 }""")
 assert t.evaluate('win(s) && win(b) && s.report.savedHours===b.w-s.w && shelf.issues.includes(0)')
 assert t.evaluate('shelf.reports.length===2 && shelf.people.length===1')
 assert not errors,errors

 t.screenshot(path='/tmp/won.jpg')
 t.click('#sendCard')
 with t.expect_download() as dl:t.click('text=保存 PNG')
 dl.value.save_as('/tmp/won.png')
 assert not errors,errors
