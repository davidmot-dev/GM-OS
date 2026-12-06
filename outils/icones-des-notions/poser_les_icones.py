# Pose l'icône d'une notion de jeu sur les champs de la fiche d'un pilote — registre § 322, 06/12/2026,
# Claude Code. Spécification : documentation/Planning/2026-12-06-icones-des-notions-de-jeu.md (T6).
#
# David, sur les noms d'icônes absents du contrat des thèmes (ligne 12 du registre) : « Les trois noms
# propres aux jeux », « Partout où le champ s'affiche », « Le pilote le déclare ». Le contrat v1.8 ajoute
# `sante-mentale`, `humanite` et `promotion` ; un champ de la fiche les déclare par `icone`.
#
# Seul changement : `icone` sur les champs nommés, et la version du pilote. Aucun identifiant ne bouge.
#
#   Cthulhu Hack 1.2.0 → 1.3.0 : mentalHealth → sante-mentale
#   Blade Runner 2.1.0 → 2.2.0 : pointsHumanite → humanite, pointsPromotion → promotion
#
# Usage : python -I -X utf8 outils/icones-des-notions/poser_les_icones.py <jeu> <export> <sortie .gmos-driver>
#         <jeu> : cthulhu-hack | blade-runner
import json, sys, zipfile

JEUX = {
    'cthulhu-hack': {'corpus': 'cthulhu hack', 'avant': '1.2.0', 'apres': '1.3.0',
                     'icones': {'mentalHealth': 'sante-mentale'}},
    'blade-runner': {'corpus': 'blade-runner', 'avant': '2.1.0', 'apres': '2.2.0',
                     'icones': {'pointsHumanite': 'humanite', 'pointsPromotion': 'promotion'}},
}

jeu, entree, sortie = sys.argv[1:4]
regle = JEUX[jeu]

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))
    noms = z.namelist()
if sorted(noms) != ['manifest.json', 'state.json']:
    sys.exit(f"Contenu inattendu : {noms}.")

pilote = etat['gameDriver']
if pilote.get('corpusId') != regle['corpus']:
    sys.exit(f"Ce n'est pas le pilote attendu : corpus {pilote.get('corpusId')!r}.")
if pilote.get('version') != regle['avant']:
    sys.exit(f"Ce script part du pilote {regle['avant']}, pas de la version {pilote.get('version')!r}.")

champs = {f['id']: f for s in etat['sheetTemplate']['sections'] for f in s['fields']}
for champ, icone in regle['icones'].items():
    if champ not in champs:
        sys.exit(f"Champ {champ!r} absent de la fiche.")
    champs[champ]['icone'] = icone
    print(f"{champ} ({champs[champ]['label']}) → {icone}")

pilote['version'] = regle['apres']

with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))
print(f"{pilote['name']} {regle['avant']} → {regle['apres']} : {sortie}")
