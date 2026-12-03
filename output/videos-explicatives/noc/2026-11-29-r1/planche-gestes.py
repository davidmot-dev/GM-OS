from pathlib import Path
from PIL import Image, ImageDraw
import sys
r=Path(__file__).resolve().parent/(sys.argv[1] if len(sys.argv)>1 else 'montage-r1')
images=sorted((r/'gestes-finaux').glob('*.jpg'))
for debut in range(0,len(images),6):
    planche=Image.new('RGB',(1280,3*580),'white')
    dessin=ImageDraw.Draw(planche)
    for j,p in enumerate(images[debut:debut+6]):
        im=Image.open(p);im.thumbnail((635,545))
        x=(j%2)*640;y=(j//2)*580
        dessin.text((x+5,y+5),p.name,fill='black')
        planche.paste(im,(x,y+25))
    planche.save(r/'planches'/f'gestes-{debut//6+1:02}.jpg')
