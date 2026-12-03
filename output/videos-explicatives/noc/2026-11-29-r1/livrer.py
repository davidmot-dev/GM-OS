"""Emballe une vidéo déjà montée et contrôlée ; conserve les bruts et le montage."""
from pathlib import Path
import hashlib, json, shutil
r=Path(__file__).resolve().parent
m=r/'montage-r3'
rapport=json.loads((m/'rapport-technique.json').read_text(encoding='utf-8'))
controle=json.loads((r/'controle-final.json').read_text(encoding='utf-8'))
assert rapport['decodageIntegral'] and not rapport['pisteAudio']
assert controle['imagesFinalesExaminees'] and controle['calageExamine']
assert len(rapport['segments'])==28 and len(rapport['chapitres'])==6
sortie=r/'livraison'
sortie.mkdir()
fichiers={
    m/'video.mp4':'NOC-Les-quatre-modules.mp4',
    m/'sous-titres.srt':'NOC-Les-quatre-modules.fr.srt',
    m/'transcription.md':'transcription.md',m/'chapitres.md':'chapitres.md',
    m/'rapport-technique.json':'rapport-technique.json',
    r/'scenario.md':'scenario.md',r/'couverture.md':'couverture.md',
    r/'plan-montage.json':'plan.json',r/'sources.json':'sources.json',
    r/'migration.json':'migration.json',r/'controle-final.json':'controle-final.json',
    r/'verification-correctif.json':'verification-correctif.json',
    r/'compatibilite-typographique.json':'compatibilite-typographique.json',
    r/'NOC-Modules-TOURNAGE.gmos':'NOC-Modules-TOURNAGE.gmos',
    Path('Export Dirvers/corriges/NOC-2.4.0.gmos-driver'):'NOC-2.4.0.gmos-driver',
}
for origine,nom in fichiers.items():shutil.copy2(origine,sortie/nom)
duree=round(rapport['dureeSecondes'])
horloge=f'{duree//60} min {duree%60:02d} s'
texte=f'''# NOC — les quatre modules du jeu

[Lire la vidéo](NOC-Les-quatre-modules.mp4) — {horloge}, textes français incrustés, sans voix ni piste audio.
[Chapitres](chapitres.md) · [Transcription](transcription.md) · [Sous-titres SRT](NOC-Les-quatre-modules.fr.srt)

Le film utilise le pilote NOC 2.4.0 et une copie de la campagne de recette « Le neuvième timbre ».
Les valeurs préparées sont annoncées : Soren a Artisanat/Ingénierie 6 et Progression 4 ;
Daria a Rang 1 et Bureau 3 ; la Menace est fixée à 2 avant la prise.

## Retrouver les gestes

1. Ouvrir la campagne et « Modules du jeu ». En séance, ouvrir les accès voulus aux personnages.
2. Bureau : préparer une autorisation, lire coût/délai, commencer les démarches, avancer le
   temps fictionnel, délivrer puis vérifier l’expiration.
3. Sources : rattacher Le Cube en déclarant son gain déjà compris, utiliser la Source,
   confirmer Marqué, affecter Nora à Administration et payer une Petite Faveur.
4. Archives : créer le dossier et la pièce, révéler une version à Soren, corriger en privé,
   transmettre la nouvelle version et retirer seulement l’ancienne.
5. Éveil : attester l’illumination, transmettre un jalon, consulter les Talents, préparer
   le Prodige, lire la Progression, payer 2, réaliser à l’intermède puis transmettre.

[Campagne de départ du tournage](NOC-Modules-TOURNAGE.gmos) et [pilote 2.4.0](NOC-2.4.0.gmos-driver)
sont fournis pour refaire le parcours dans une campagne de test. La campagne est l’état
de départ préparé, pas un export des modifications finales. Préserver ses campagnes habituelles.
Dans le dépôt, le pilote à réimporter reste aussi disponible dans
[Export Dirvers/corriges](../../../../../Export%20Dirvers/corriges/NOC-2.4.0.gmos-driver).

Le raccord des Sources à la Menace a été corrigé dans l’application avant le film : il suit
la réserve désignée par le pilote. Le seul import du pilote ne met pas à jour une ancienne
version du code applicatif. Le correctif et ses 19 tests sont consignés dans le rapport fourni.

## Vérifications et limites

Les 28 séquences ont été exécutées par clics/saisies réels dans Electron, à vitesse normale,
sur profil jetable. Assertions avant/après, coût sur les fiches, reçus et rechargement réel
de la fenêtre vérifiés. Les calculs de temps, le calage, les chapitres, l’absence d’audio et
le décodage intégral du MP4 ont été contrôlés. Les images des 56 cartes et des résultats
du MP4 final ont été examinées ; le détail et les limites figurent dans `controle-final.json`.

La vidéo montre le poste de la Loi. Elle ne montre pas la réception sur un vrai Hub ni sur
une tablette physique. Les transmissions enregistrées et les accès ouverts ne prouvent pas
une réception réseau. Rechargement de fenêtre éprouvé ; redémarrage du processus, reprise
sur panne et export/import final par l’interface ne sont pas démontrés dans ce film.
Le confort de lecture n’a pas reçu de validation humaine indépendante à vitesse normale.
Le dernier contrôle a été repris sur une nouvelle instance préparée par les mêmes gestes.
Les 27 séquences originales sont conservées ; leurs temps sont retrouvés dans la trace réelle.
Les accents restaurés au montage ne changent aucune durée ni le contenu des explications.

Toutes les variantes de formulaires, Exclusion, Grande Faveur et perte de Contact, chaque
type de Merveille et l’ajout effectif d’une fonction ne sont pas joués. Les conséquences
narratives, les objets équipés et les bonus de création restent sous l’arbitrage de la Loi.

Aucune donnée personnelle utilisée, aucun livre inclus, aucune installation ni publication.
'''
(sortie/'LIRE-MOI.md').write_text(texte,encoding='utf-8')
def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for bloc in iter(lambda:f.read(1024*1024),b''):h.update(bloc)
    return h.hexdigest()
inventaire=[{'nom':p.name,'octets':p.stat().st_size,'sha256':sha(p)} for p in sorted(sortie.iterdir()) if p.is_file()]
assert next(x['sha256'] for x in inventaire if x['nom'].endswith('.mp4'))==rapport['videoSha256']
(sortie/'inventaire-sha256.json').write_text(json.dumps(inventaire,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'sortie':str(sortie),'duree':horloge,'fichiers':len(inventaire)+1,'videoSha256':rapport['videoSha256']},ensure_ascii=False))
