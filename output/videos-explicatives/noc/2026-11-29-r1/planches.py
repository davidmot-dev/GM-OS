"""Planches de lecture du MP4 final et de ses gestes, sans remplacer le visionnage continu."""
import json, os, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
r=Path(__file__).resolve().parent
m=r/(sys.argv[1] if len(sys.argv)>1 else 'montage-r1')
rapport=json.loads((m/'rapport-technique.json').read_text(encoding='utf-8'))
images=sorted((m/'controle').glob('*.jpg'))
assert len(images)==rapport['cartes']
d=m/'planches'
d.mkdir()
for depart in range(0,len(images),6):
    groupe=images[depart:depart+6]
    planche=Image.new('RGB',(1440,3*235),'#fff')
    draw=ImageDraw.Draw(planche)
    for j,p in enumerate(groupe):
        im=Image.open(p)
        # La bande de texte occupe la partie ajoutée sous les 1000 px de l'interface.
        h=round(im.width/rapport['segments'][0].get('largeur',1440)*rapport.get('hauteurInterface',1000))
        bande=im.crop((0,min(h,im.height-100),im.width,im.height))
        bande.thumbnail((710,200))
        x=(j%2)*720;y=(j//2)*235
        draw.text((x+8,y+5),p.name,fill='#000')
        planche.paste(bande,(x,y+25))
    planche.save(d/f'lecture-{depart//6+1:02}.jpg')
preuves=m/'gestes-finaux'
preuves.mkdir()
ff=os.environ['GMOS_FFMPEG']
prises=json.loads((r/'prises-r1/prises-validees.json').read_text(encoding='utf-8'))
curseur=0
for i,(s,pr) in enumerate(zip(rapport['segments'],prises['sequences'])):
    t=(curseur+pr['finActionMs']-pr['debutMs']+1100)/1000
    subprocess.run([ff,'-nostdin','-v','error','-ss',str(t),'-i',str(m/'video.mp4'),'-frames:v','1',str(preuves/f'{i+1:02}-{s["id"]}.jpg')],check=True)
    curseur+=s['dureeMs']
print(json.dumps({'planches':len(list(d.glob('*.jpg'))),'cartes':len(images),'gestes':len(list(preuves.glob('*.jpg')))}))
