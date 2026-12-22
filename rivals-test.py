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
 t.evaluate('sessionStorage.savedMode=mode')
 t.click('#choose')
 assert t.locator('.suspect').count()==10
 t.locator('.suspect').last.click()
 t.reload()
 assert t.evaluate('s.guess===9&&mode===+sessionStorage.savedMode')
 t.click('#observe')
 t.locator('dialog button').last.click()
 t.locator('.suspect').first.click()
 assert t.evaluate('s.guess===0 && document.body.scrollWidth<=375')
 t.evaluate('s.hand=[4,3];world[0].k=1;draw()')
 for _ in range(2):
  t.locator('#hand button').first.click()
  t.locator('dialog nav button').last.click()
 t.reload()
 assert t.evaluate('s.combo && mode===+sessionStorage.savedMode')
 t.locator('footer button').nth(1).click()
 assert t.evaluate('s.p===2363 && b.t===1')
 t.evaluate("""()=>{for(let i=0;i<10;i++){
 mode=i;start(true);s.guess=i
 for(let j=0;j<15;j++){
 s.hand=[];draw()
 if(document.querySelector('main').innerText.includes(rivals[i][0]) && !document.querySelector('#choose').innerText.includes('我猜'))throw Error('leak')
 $('footer button').click()
 if(s.log.some(l=>l.includes(rivals[i][0])))throw Error('log leak')
 }
 if(!d.open||!$('#content').innerText.includes('猜中了'))throw Error('reveal')
 d.close()
 }}""")
