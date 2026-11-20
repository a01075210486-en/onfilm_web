import sys
from pathlib import Path
sys.path.insert(0, '.sites-runtime/render-deps')
import resvg_py
from PIL import Image
from io import BytesIO
files=list(Path('dist/assets-v20').glob('*-static.svg'))
canvas=Image.new('RGB',(1500,1020),'#e7edf3')
for i,path in enumerate(files):
    data=resvg_py.svg_to_bytes(svg_path=str(path),width=750,height=510,font_files=['C:/Windows/Fonts/malgun.ttf'],skip_system_fonts=True)
    im=Image.open(BytesIO(data)).convert('RGB')
    canvas.paste(im,((i%2)*750,(i//2)*340)) if False else None
    im.thumbnail((500,340))
    canvas.paste(im,((i%3)*500,(i//3)*510))
canvas.save('.sites-runtime/atlas-contact-sheet.png')
for path in files:
    Path('.sites-runtime/'+path.stem+'.png').write_bytes(resvg_py.svg_to_bytes(svg_path=str(path),width=1000,height=680,font_files=['C:/Windows/Fonts/malgun.ttf'],skip_system_fonts=True))
print('Rendered six atlas scenes for visual inspection.')
