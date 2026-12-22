from pathlib import Path
import base64,subprocess
subprocess.run(['node_modules/.bin/esbuild','room.js','--bundle','--minify','--outfile=room.min.js'],check=True)
text=Path('game.html').read_text()
for f in ['room.min.js','engine.js']:
 text=text.replace(f'<script src="{f}"></script>', '<script>'+Path(f).read_text()+'</script>')
if Path('art/pose0.png').exists():
 imgs=['data:image/png;base64,'+base64.b64encode(Path(f'art/pose{i}.png').read_bytes()).decode() for i in range(3)]
 text=text.replace("art/pose'+a+'.png","'+ "+str(imgs)+"[a] +'")
Path('index.html').write_text(text)
