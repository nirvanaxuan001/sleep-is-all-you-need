from pathlib import Path
import base64, subprocess
subprocess.run(['node_modules/.bin/esbuild','room.js','--bundle','--minify','--outfile=room.min.js'],check=True)
text=Path('game.html').read_text().replace('<script src="engine.js"></script>','<script>'+Path('engine.js').read_text()+'</script>')
text=text.replace('<script src="room.min.js"></script>','<script>'+Path('room.min.js').read_text()+'</script>')
text=text.replace('<script src="sound.js"></script>','<script>'+Path('sound.js').read_text()+'</script>')
text=text.replace('<script src="scrapbook.js"></script>','<script>'+Path('scrapbook.js').read_text()+'</script>')
qr='node_modules/qrcode-generator/dist/qrcode.js'
text=text.replace(f'<script src="{qr}"></script>', '<script>'+Path(qr).read_text()+'</script>')
for f in [Path('art/office.png'),*sorted(Path('art').glob('turn*.png')),*sorted(Path('art/states').glob('*.png'))]:
 if str(f) not in text: continue
 data=subprocess.check_output(['convert',str(f),'-quality','89','webp:-'])
 text=text.replace(str(f),'data:image/webp;base64,'+base64.b64encode(data).decode())
Path('index.html').write_text(text)
