"""Comparer les résultats bruts aux captures indépendantes de fin de séquence."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageStat, ImageDraw
r=Path(__file__).resolve().parent
p=r/'prises-r1'
releve=json.loads((p/'calage/releve.json').read_text(encoding='utf-8'))
comparaisons=[]
for preuve in releve['preuves']:
    brut=Image.open(preuve['image']).convert('RGB')
    capture=Image.open(p/(preuve['id']+'.jpg')).convert('RGB')
    assert brut.size==capture.size,(preuve['id'],brut.size,capture.size)
    # Le résultat capturé après les cartes reste indépendant de l'extraction vidéo.
    boite=(298,236,1340,975)
    score=sum(ImageStat.Stat(ImageChops.difference(brut.crop(boite),capture.crop(boite))).mean)/3
    comparaisons.append({'id':preuve['id'],'differenceMoyenneSur255':round(score,3)})
images=[Path(preuve['image']) for preuve in releve['preuves']]
for debut in range(0,len(images),6):
    planche=Image.new('RGB',(1440,3*525),'white')
    d=ImageDraw.Draw(planche)
    for j,f in enumerate(images[debut:debut+6]):
        im=Image.open(f);im.thumbnail((715,495))
        x=j%2*720;y=j//2*525
        d.text((x+5,y+5),f.name,fill='black');planche.paste(im,(x,y+25))
    planche.save(p/'calage'/f'planche-{debut//6+1:02}.jpg')
(p/'calage/comparaison.json').write_text(json.dumps({'comparaisons':comparaisons,'maximum':max(c['differenceMoyenneSur255'] for c in comparaisons),'note':'Comparer aussi visuellement début, milieu et fin ; ce score ne certifie pas le calage à lui seul.'},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(comparaisons))
