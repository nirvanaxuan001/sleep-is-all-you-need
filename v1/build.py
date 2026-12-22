import base64
from pathlib import Path
data=base64.b64encode(Path('art/room.png').read_bytes()).decode()
Path('index.html').write_text(Path('game.html').read_text().replace('art/room.png','data:image/png;base64,'+data))
