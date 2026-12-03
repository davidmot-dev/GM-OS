from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

r = Path(__file__).resolve().parent
(r / 'medias').mkdir(exist_ok=True)
im = Image.new('RGB', (1200, 650), '#e8e3d9')
d = ImageDraw.Draw(im)
font = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 27)
petit = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 21)
titre = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 36)
d.text((60, 35), 'LE NEUVIÈME TIMBRE', font=titre, fill='#282426')
d.text((60, 90), 'Cladogramme fictif — copie de travail des Veilleurs du Palier', font=petit, fill='#6a4c56')
boites = [(60,230,350,400,'GREFFE','Copies des visas'), (455,230,745,400,'TRIAGE','Listes du convoi'), (850,230,1140,400,'CHAMBRE IX','Destination cachée')]
for x1,y1,x2,y2,a,b in boites:
    d.rounded_rectangle((x1,y1,x2,y2), radius=12, fill='#f9f5ec', outline='#70525d', width=3)
    d.text(((x1+x2)/2,y1+45), a, font=font, fill='#282426', anchor='mm')
    d.text(((x1+x2)/2,y1+103), b, font=petit, fill='#282426', anchor='mm')
for x1,x2 in [(350,455),(745,850)]:
    d.line((x1,315,x2-14,315), fill='#70525d', width=5)
    d.polygon([(x2-16,303),(x2,315),(x2-16,327)], fill='#70525d')
d.text((60,510), 'Les visas et les listes relient le greffe à une destination effacée.', font=font, fill='#282426')
d.text((60,565), 'Image originale de test ; aucun extrait de livre.', font=petit, fill='#6a4c56')
im.save(r / 'medias/chaine-des-visas.png')
