"""Retire seulement le remplissage gris du screencast ; conserve les proportions et tous les temps."""
import importlib.util, json, os, subprocess, hashlib, sys
from pathlib import Path
r=Path(__file__).resolve().parent
ff=os.environ['GMOS_FFMPEG'];fp=os.environ['GMOS_FFPROBE']
m0=r/'montage-r1';m=r/(sys.argv[1] if len(sys.argv)>1 else 'montage-r3');m.mkdir()
def run(args,**kw):
    try:return subprocess.run(list(map(str,args)),check=True,capture_output=True,**kw).stdout
    except subprocess.CalledProcessError as e:
        print(e.stderr.decode('utf-8',errors='replace'),file=sys.stderr);raise
analyse=json.loads((r/'cadrage/analyse.json').read_text(encoding='utf-8'))
assert len(analyse['intervallesGris'])==1
a,b=analyse['intervallesGris'][0]
# Une image de marge de chaque côté évite de rogner une image de transition.
a+=.04;b-=.04
run([ff,'-nostdin','-v','error','-ss',a,'-i',m0/'video.mp4','-t',b-a,
     '-vf','crop=1440:248:0:744,signalstats,metadata=mode=print:key=lavfi.signalstats.YMIN:file=gris-min.txt,metadata=mode=print:key=lavfi.signalstats.YMAX:file=gris-max.txt',
     '-an','-f','null','-'],cwd=r/'cadrage')
minimum=[float(l.split('=')[-1]) for l in (r/'cadrage/gris-min.txt').read_text().splitlines() if 'YMIN=' in l]
maximum=[float(l.split('=')[-1]) for l in (r/'cadrage/gris-max.txt').read_text().splitlines() if 'YMAX=' in l]
assert minimum and len(minimum)==len(maximum)
assert min(minimum)>100 and max(maximum)<160,(min(minimum),max(maximum))
rapport=json.loads((m0/'rapport-technique.json').read_text(encoding='utf-8'))
duree=rapport['dureeSecondes']
filtre=(f'[0:v]split=4[u0][u1][u2][c];'
 f'[u0]trim=end={a},setpts=PTS-STARTPTS,crop=1440:1000:0:0,scale=1112:772,pad=1440:772:164:0:black,setsar=1[v0];'
 f'[u1]trim=start={a}:end={b},setpts=PTS-STARTPTS,crop=1440:744:0:0,pad=1440:772:0:14:black,setsar=1[v1];'
 f'[u2]trim=start={b},setpts=PTS-STARTPTS,crop=1440:1000:0:0,scale=1112:772,pad=1440:772:164:0:black,setsar=1[v2];'
 '[v0][v1][v2]concat=n=3:v=1:a=0[ui];'
 '[c]crop=1440:228:0:1000,setsar=1[texte];[ui][texte]vstack=inputs=2,setsar=1[out]')
(m/'filtre.ffmpeg.txt').write_text(filtre,encoding='utf-8')
run([ff,'-nostdin','-v','error','-i',m0/'video.mp4','-filter_complex',filtre,
 '-map','[out]','-map','0:s:0','-map_metadata','0','-map_chapters','0','-an',
 '-r','25','-c:v','libx264','-preset','fast','-crf','20','-c:s','copy','-disposition:s:0','0',
 '-movie_timescale','1000','-movflags','+faststart','-t',duree,m/'video.mp4'])
spec=importlib.util.spec_from_file_location('atelier',r/'atelier_video.py');atelier=importlib.util.module_from_spec(spec);spec.loader.exec_module(atelier)
atelier.desactiver_sous_titres_par_defaut(m/'video.mp4')
sonde=json.loads(run([fp,'-v','error','-show_streams','-show_format','-show_chapters','-of','json',m/'video.mp4']))
video=next(s for s in sonde['streams'] if s['codec_type']=='video')
assert (video['width'],video['height'])==(1440,1000)
assert abs(float(sonde['format']['duration'])-duree)<.08
assert 'audio' not in {s['codec_type'] for s in sonde['streams']}
assert len(sonde['chapters'])==6
assert all(abs(float(c['start_time'])*1000-o['debutMs'])<2 for c,o in zip(sonde['chapters'],rapport['chapitres']))
run([ff,'-nostdin','-v','error','-i',m/'video.mp4','-map','0:v:0','-f','null','-'])
for n in ['sous-titres.srt','transcription.md','chapitres.md']:(m/n).write_bytes((m0/n).read_bytes())
rapport['videoSha256']=hashlib.sha256((m/'video.mp4').read_bytes()).hexdigest()
rapport['hauteurInterface']=772
rapport['dimensions']={'largeur':1440,'hauteur':1000}
rapport['cadrage']={'origine':str(m0/'video.mp4'),'intervalleGris':[a,b],'basDeLInterfaceConserveJusqua':744,
 'imagesControlees':len(minimum),'luminanceMin':min(minimum),'luminanceMax':max(maximum),
 'interfaceIntegrale':True,'proportionsConservees':True,'tempsModifies':False,
 'note':'Marge grise seule retirée ; vues entières réduites proportionnellement et centrées, vues contenant la marge conservées sans étirement. Bande de textes copiée en entier.'}
for s in rapport['segments']:s['fichier']=str(m0/s['fichier'])
(m/'rapport-technique.json').write_text(json.dumps(rapport,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
controle=m/'controle';controle.mkdir()
lecture=json.loads((r/'textes-r3/lecture.json').read_text(encoding='utf-8'))
prises=json.loads((r/'prises-r1/prises-validees.json').read_text(encoding='utf-8'))
curseur=0;numero=0
for s,li,pr in zip(rapport['segments'],lecture['sequences'],prises['sequences']):
    for phase in ['avant','apres']:
        for carte,vu in zip(li[phase]['cartes'],pr['affichages'+phase.capitalize()]):
            t=(curseur+(vu['debutMs']+vu['finMs'])/2-pr['debutMs'])/1000
            run([ff,'-nostdin','-v','error','-ss',t,'-i',m/'video.mp4','-frames:v','1','-vf','scale=960:-2',controle/f'{numero:03}.jpg']);numero+=1
    curseur+=s['dureeMs']
assert numero==56
print(json.dumps({'dureeSecondes':duree,'dimensions':[1440,1000],'imagesSansInterfaceRognee':len(minimum),'videoSha256':rapport['videoSha256']},ensure_ascii=False))
