import json, os, subprocess
from pathlib import Path
from PIL import Image
r=Path(__file__).resolve().parent
ff=os.environ['GMOS_FFMPEG']
source=r/'montage-r1/video.mp4'
p=subprocess.run([ff,'-nostdin','-v','error','-i',str(source),'-vf','crop=2:2:0:950,scale=1:1,fps=25','-pix_fmt','rgb24','-f','rawvideo','-'],check=True,capture_output=True).stdout
intervalles=[]
debut=None
for i in range(len(p)//3):
    gris=all(abs(p[i*3+j]-128)<=3 for j in range(3))
    if gris and debut is None:debut=i
    if debut is not None and (not gris or i==len(p)//3-1):
        if i-debut>=25:intervalles.append((debut/25,i/25))
        debut=None
sortie=r/'cadrage'
sortie.mkdir()
releves=[]
for a,b in intervalles:
    for t in [a+1,(a+b)/2,b-1]:
        f=sortie/f'frame-{t:.2f}.png'
        subprocess.run([ff,'-nostdin','-v','error','-ss',str(t),'-i',str(source),'-frames:v','1',str(f)],check=True)
        im=Image.open(f).convert('RGB')
        derniere=1000
        while derniere>1 and all(max(im.getpixel((x,derniere-1)))-min(im.getpixel((x,derniere-1)))<=3 and abs(sum(im.getpixel((x,derniere-1)))/3-128)<=3 for x in [0,40,200,719,1000,1439]):derniere-=1
        releves.append({'secondes':t,'hauteurInterface':derniere,'image':str(f)})
rapport={'source':str(source),'intervallesGris':intervalles,'releves':releves,'resolutionMs':40}
(sortie/'analyse.json').write_text(json.dumps(rapport,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(rapport,ensure_ascii=False))
