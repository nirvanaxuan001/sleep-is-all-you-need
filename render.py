from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page()
 t.on('pageerror',lambda e:print(e))
 t.route('http://localhost:8123/',lambda route:route.fulfill(path='index.html',content_type='text/html'))
 t.goto('http://localhost:8123/')
 t.set_viewport_size(dict(width=1150,height=810))
 t.screenshot(path='/tmp/sleep.png')
 print(t.evaluate('document.querySelectorAll("canvas").length'))
 import base64
 for a in range(3):
  data=t.evaluate(f"()=>{{pose({a});return document.querySelector('canvas').toDataURL()}}")
  Path(f'art/pose{a}.png').write_bytes(base64.b64decode(data.split(',')[1]))
