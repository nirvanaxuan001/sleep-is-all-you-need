from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for lost in [0,1]:
  page=b.new_page()
  page.set_content('<button id="sound"></button>')
  page.add_script_tag(content="""window.AudioContext=class extends OfflineAudioContext{
   constructor(){super(1,44100*4,44100);window.rendered=this}
  }"""+Path('sound.js').read_text())
  peaks=page.evaluate("""async lost=>{
   sound.play(0,0,lost,1.855)
   const data=(await rendered.startRendering()).getChannelData(0)
   return [0,1,2].map(i=>data.slice(i*44100,(i+1)*44100).reduce((a,x)=>Math.max(a,Math.abs(x)),0))
  }""",lost)
  print(peaks)
  assert all(.01<x<1 for x in peaks)
