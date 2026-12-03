from pathlib import Path
import json, hashlib, subprocess, os
r=Path(__file__).resolve().parent
def lire(p):return json.loads(p.read_text(encoding='utf-8'))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def sonde(p):return json.loads(subprocess.run([os.environ['GMOS_FFPROBE'],'-v','error','-show_streams','-show_format','-show_chapters','-of','json',str(p)],check=True,capture_output=True).stdout)
ancien=sonde(r/'montage-r1/video.mp4');final=sonde(r/'montage-r3/video.mp4')
v0=next(s for s in ancien['streams'] if s['codec_type']=='video');v=next(s for s in final['streams'] if s['codec_type']=='video')
assert v['codec_name']=='h264' and (v['width'],v['height'])==(1440,1000)
assert v['nb_frames']==v0['nb_frames'] and final['format']['duration']==ancien['format']['duration']
assert not any(s['codec_type']=='audio' for s in final['streams'])
assert next(s for s in final['streams'] if s['codec_type']=='subtitle')['disposition']['default']==0
assert [c['tags']['title'] for c in final['chapters']]==[c['tags']['title'] for c in ancien['chapters']]
(r/'sonde-finale.json').write_text(json.dumps(final,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
rapport=lire(r/'montage-r3/rapport-technique.json')
controle={'date':'2026-11-30','video':'montage-r3/video.mp4','sha256':sha(r/'montage-r3/video.mp4'),
 'dureeSecondes':float(final['format']['duration']),'dimensions':[1440,1000],'imagesVideo':int(v['nb_frames']),
 'memeNombreImagesEtDuree':True,'audio':False,'chapitres':6,'cartes':56,'sequences':28,
 'calageExamine':True,'imagesFinalesExaminees':True,
 'lectureCartes':'Les 56 cartes extraites du MP4 final ont été relues en dix planches ; accents, trois lignes, contraste et absence de texte coupé contrôlés.',
 'resultatsVisuels':'Les 28 images de résultats du MP4 ont été examinées en cinq planches ; vues principales des coûts, archives et Progression examinées en grand.',
 'gestesEtAssertions':{'repetitionComplete':'repetition-r6, 28 séquences et rechargement réussis en mode rapide non livré',
   'priseOriginale':'27 séquences à vitesse normale, assertions achevées ; contrôle final interrompu par une course de rendu après rechargement',
   'reprise':'Dernière séquence normale sur nouvelle instance préparée par les mêmes 27 gestes ; rechargement et valeurs vérifiés',
   'chronologie':'Horodatages des 27 séquences retrouvés depuis les attentes et fins réelles de la trace ; preuves-reconstitution.json, origine du repère, arrondis extérieurs inférieurs à 1 ms.',
   'aucuneSequenceRapideLivree':True},
 'typographie':'Accents Windows réparés dans une copie de montage, caractère pour caractère ; sens, cartes, nombre de mots/caractères et toutes les durées identiques. Empreintes avant/après et preuve dans compatibilite-typographique.json.',
 'cadrage':rapport['cadrage'],'decodageIntegral':True,
 'testsCorrectif':19,'types':True,'lintCible':True,'build':True,
 'visionnageContinuVitesseNormale':'NON EXÉCUTÉ ; le contrôle des images et le décodage ne remplacent pas une validation humaine du confort de lecture.',
 'limites':['Démonstration au poste MJ ; réception Hub et appareils physiques non filmés',
 'Dernier contrôle repris dans une instance identique préparée par interface ; pas la première instance restée ouverte',
 'Redémarrage du processus, reprise sur panne et export/import final par interface non démontrés',
 'Grande Faveur, Exclusion, toutes les variantes de formulaires et chaque type de création non joués',
 'Interface dense : lecture en plein écran utile ; cadrage proportionnel, sans masquage de l’interface',
 'Aucun essai humain de David déduit de ce film'],
 'donneesPersonnellesLues':False,'publicationExterne':False,'gitEcriture':False}
(r/'controle-final.json').write_text(json.dumps(controle,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
sources=lire(r/'sources.json')
for s in sources['fichiers']:
    if s['fichier'].replace('\\','/').endswith('documentation/User Guides/54-Jeu-NOC.md'):
        s['origine']=s['fichier'];s['fichier']=str(r/'reference-manuel-au-tournage.md')
        s['raisonCopie']='Version du manuel lue avant l’ajout du lien de livraison ; empreinte d’origine conservée.'
for s in sources['fichiers']+sources['preparation']+sources['correctif']+sources['build']:assert sha(Path(s['fichier']))==s['sha256'],s['fichier']
noms=['plan-montage.json','textes-r3/lecture.json','prises-r1/prises-validees.json','prises-r1/test.trace','prises-r1/preuves-reconstitution.json','reprendre.spec.ts','reprise-persistance-r1/verification-gestes.json','compatibilite-typographique.json','montage-r3/filtre.ffmpeg.txt','montage-r3/rapport-technique.json','controle-final.json']
sources['montage']=[{'fichier':str(r/n),'sha256':sha(r/n)} for n in noms]
sources['reproduction']=[{'fichier':str(r/n),'sha256':sha(r/n)} for n in ['tourner-reproductible.spec.ts','playwright-reproduction.config.mts']]
sources['statut']='Film livré au poste MJ ; contrôle technique et images exécutés. Visionnage humain continu et vrai Hub non exécutés.'
sources['videoFinale']={'fichier':str(r/'montage-r3/video.mp4'),'sha256':controle['sha256'],'dureeSecondes':controle['dureeSecondes']}
(r/'sources.json').write_text(json.dumps(sources,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'dureeSecondes':controle['dureeSecondes'],'imagesVideo':controle['imagesVideo'],'sha256':controle['sha256'],'cartesExaminees':56,'gestesExtraits':28},ensure_ascii=False))
