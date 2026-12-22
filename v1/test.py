from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=b.new_page()
 t.on('pageerror',lambda e:print(e))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.goto('http://localhost:8123/')
 t.locator('footer button').last.click()
 t.reload()
 assert t.evaluate('s.w')==8
 for width in [375,1280]:
  t.set_viewport_size(dict(width=width,height=800))
  print(t.evaluate('[document.body.scrollWidth,document.body.scrollHeight]'))
  assert t.evaluate('document.body.scrollWidth')<=width
 print(t.evaluate("""()=>{let click=k=>{document.querySelectorAll('footer button')[k].click();if(d.open&&!end(s))d.close()}
 start(false);for(let i=0;i<30;i++)click(2)
 if(win(s)||!d.open||s.t!==180)throw Error('loss')
 let prev=world;document.querySelector('dialog button').click()
 if(world!==prev)throw Error('reset')
 world={6:8}
 for(let i=0;i<180&&!end(s);i++)click(s.e>=40?4:1)
 if(!win(s)||!d.open)throw Error('win')
 return d.innerText}"""))
