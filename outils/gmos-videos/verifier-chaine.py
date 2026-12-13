"""Contrôle isolé des cartes, durées et codecs ; aucune action GM-OS revendiquée."""
import importlib.util
import json
from pathlib import Path
import sys
import zipfile
import math
ROOT=Path(__file__).resolve().parents[2]
SCRIPTS=ROOT/'outils/gmos-videos/plugin/gmos-videos/skills/video-explicative/scripts'
spec=importlib.util.spec_from_file_location('atelier',SCRIPTS/'atelier_video.py')
v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)


def main():
    out=v.neuf(sys.argv[1])
    driver={'gameDriver':{'id':'test-technique-sans-gmos','name':'TEST TECHNIQUE','version':'0.0.0-test'},'sheetTemplate':{'id':'test-technique-fiche','sections':[{'fields':[{'id':'nom','type':'text'}]}]}}
    state={'campaign':{'id':'test-technique-campagne','system':'test-technique-sans-gmos','name':'TEST TECHNIQUE — PAS GM-OS'}}
    for nom,data in [('pilote.gmos-driver',driver),('campagne.gmos',state)]:
        with zipfile.ZipFile(out/nom,'w') as z:z.writestr('state.json',json.dumps(data))
    p=json.loads((SCRIPTS.parent/'references/modele-plan.json').read_text('utf-8'))
    p.update(titre='TEST TECHNIQUE — PAS GM-OS',jeu='Mire technique à textes',
             pilote={'fichier':str(out/'pilote.gmos-driver'),'sha256':v.sha(out/'pilote.gmos-driver'),'id':driver['gameDriver']['id'],'version':'0.0.0-test'},
             campagne={'fichier':str(out/'campagne.gmos'),'sha256':v.sha(out/'campagne.gmos'),'id':state['campaign']['id'],'nom':state['campaign']['name'],'type':'test'},
             moduleExterne={'present':False,'raison':'Fixture technique, aucun module ni moteur de jeu.'})
    p['sequences']=[{'id':c['id']+'-controle','chapitre':c['id'],'intention':'Vérifier les textes et le rythme, aucune règle de jeu.',
       'avant':'Lisez cette explication avant le geste. La mire vérifie seulement le montage technique.',
       'geste':'Mire fixe ; aucun geste de GM-OS simulé.','apres':'Le résultat reste visible. Prenez le temps de lire avant la suite.',
       'attendu':'Carte lisible, durée suffisante, absence de voix.','lectureSupplementaireMs':4000 if c['id']=='combat' else 0,
       'sources':['verifier-chaine.py — fixture synthétique annoncée']} for c in p['chapitres']]
    # Plusieurs cartes : pas de paragraphe compressé ni de minuscule police.
    p['sequences'][0]['avant']='Avant une action, prenez le temps de lire les valeurs affichées. Repérez le personnage choisi, la compétence, les modificateurs et le bouton utile. Cette longue explication doit occuper plusieurs cartes successives, sans accélération et sans masquer les contrôles de l’interface.'
    plan=out/'plan.json';v.ecrire(plan,p);v.plan_valide(plan);lecture=v.textes(plan,out/'textes')
    assert len(lecture['sequences'][0]['avant']['cartes'])>1
    for seq in lecture['sequences']:
        for phase in ['avant','apres']:
            for c in seq[phase]['cartes']:
                assert len(c['texte'].splitlines())<=3 and max(map(len,c['texte'].splitlines()))<=46
                assert c['dureeMs']>=8700 and c['lectureMs']>=max(6000,c['mots']*60000/110,c['caracteres']*1000/12)
    # Le supplément pour un calcul ajoute bien4s par carte, sans raccourcir les autres.
    complexite=lecture['sequences'][3]['avant']['cartes'][0]
    simple=lecture['sequences'][1]['avant']['cartes'][0]
    assert complexite['dureeMs']==simple['dureeMs']+4000
    prises={'schemaVersion':2,'mode':'texte','planSha256':v.sha(plan),'lectureSha256':v.sha(out/'textes/lecture.json'),
            'modeRapide':False,'calageVerifie':True,'decalageMs':0,'note':'Zéro connu par construction de la mire synthétique ; aucune prise GM-OS.','sequences':[]}
    pos=0
    for s,l in zip(p['sequences'],lecture['sequences']):
        debut=pos;avant=[];apres=[]
        for c in l['avant']['cartes']:
            avant.append({'carteId':c['id'],'debutMs':pos,'finMs':pos+c['dureeMs']});pos+=c['dureeMs']
        pos+=p['rythme']['avantGesteMs'];act0=pos;pos+=500;act1=pos;pos+=p['rythme']['stabilisationResultatMs']
        for c in l['apres']['cartes']:
            apres.append({'carteId':c['id'],'debutMs':pos,'finMs':pos+c['dureeMs']});pos+=c['dureeMs']
        pos+=p['rythme']['apresResultatMs']
        prises['sequences'].append({'id':s['id'],'source':str(out/'mire.webm'),'debutMs':debut,'finMs':pos,'debutActionMs':act0,'finActionMs':act1,
            'affichagesAvant':avant,'affichagesApres':apres,'verifiee':True,'observation':'Mire connue, aucun geste ni résultat de jeu revendiqué.'})
    mire=ROOT/'output/plugins/gmos-videos-mire-textes-0.2.0.png';v.exiger(mire.exists(),'Générer la mire avec verifier-plugin.mjs.')
    v.lancer([v.binaire('ffmpeg'),'-nostdin','-v','error','-loop','1','-i',mire,'-t',str((pos+300)/1000),'-r','25','-pix_fmt','yuv420p',
        '-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','8','-crf','36','-b:v','0',out/'mire.webm'])
    v.ecrire(out/'prises.json',prises);rejets=[]
    def rejeter(nom,muter):
        copie=json.loads(json.dumps(prises));muter(copie);f=out/(nom+'.json');v.ecrire(f,copie)
        try:v.verifier_prises(p,plan,out/'textes/lecture.json',f)
        except ValueError:rejets.append(nom)
        else:raise AssertionError('Le garde doit refuser '+nom)
    rejeter('mode-rapide',lambda r:r.update(modeRapide=True))
    rejeter('calage-absent',lambda r:r.update(calageVerifie=False))
    rejeter('mauvais-plan',lambda r:r.update(planSha256='0'*64))
    rejeter('resultat-non-verifie',lambda r:r['sequences'][0].update(verifiee=False))
    rejeter('lecture-coupee',lambda r:r['sequences'][0]['affichagesAvant'][0].update(finMs=100))
    rejeter('geste-trop-tot',lambda r:r['sequences'][0].update(debutActionMs=500))
    rejeter('cartes-desordonnees',lambda r:r['sequences'][0]['affichagesAvant'].reverse())
    rejeter('carte-apres-absente',lambda r:r['sequences'][0].update(affichagesApres=[]))
    for nom,muter in [('plan-incomplet',lambda p:p.update(titre='A_REMPLIR')),('plan-vocal-v1',lambda p:p.update(schemaVersion=1)),
                      ('vitesse-excessive',lambda p:p['lecture'].update(motsParMinute=200)),('marge-coupee',lambda p:p['lecture'].update(margeMs=0))]:
        c=json.loads(json.dumps(p));muter(c);f=out/(nom+'.json');v.ecrire(f,c)
        try:v.plan_valide(f)
        except ValueError:rejets.append(nom)
        else:raise AssertionError('Plan invalide accepté : '+nom)
    falsifie=json.loads(json.dumps(lecture));falsifie['sequences'][0]['avant']['cartes'][0]['dureeMs']=1;v.ecrire(out/'lecture-truquee.json',falsifie)
    try:v.verifier_prises(p,plan,out/'lecture-truquee.json',out/'prises.json')
    except ValueError:rejets.append('lecture-truquee')
    else:raise AssertionError('Durée falsifiée acceptée')
    rapport=v.monter(plan,out/'textes/lecture.json',out/'prises.json',out/'montage')
    result={'type':'TEST TECHNIQUE — PAS GM-OS','rejetsVerifies':rejets,'cartesMultiples':True,'lectureSupplementaireVerifiee':True,
        'aucuneVoix':True,'aucunServiceGmOs':True,'reglesPiloteTestees':False,'codecEtMontage':rapport}
    v.ecrire(out/'verification-chaine.json',result)
    print(json.dumps({'testTechnique':True,'rejets':len(rejets),'cartes':rapport['cartes'],'duree':rapport['dureeSecondes'],'mp4':str(out/'montage/video.mp4')},ensure_ascii=True))


if __name__=='__main__':main()
