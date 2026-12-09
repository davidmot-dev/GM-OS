# Pilote NOC 2.5.0 — les deux écarts relevés à la relecture du corpus (registre § 336, 09/12/2026).
# Demande de David du 09/12 : « fini les pilotes ».
#
# Part de NOC 2.4.0 (Export Dirvers/corriges/NOC-2.4.0.gmos-driver, travail de Codex du 29/11), garde
# l'identifiant du pilote et de sa fiche, passe à 2.5.0 :
#
# 1. `jet.destin.peril` : le seuil de huit de la Traque (« Recherché ») et de la Noirceur (« Possédé »)
#    ne retire pas de Talent. Le −1 aux Talents à huit n'existe que pour les Blessures et le Trauma
#    (livre de base p. 253-255) ; le carnet l'avait étendu aux deux autres jauges.
# 2. `aiInstructions` : le livre veut « un drame baigné d'espoir » (p. 266), pas une « quête
#    désespérée » ; elles disent maintenant le jet (dés de destin, Fiel), les réserves, la Menace et
#    l'usage passif (p. 230-235, 266-272).
#
# Usage : python -I -X utf8 outils/noc/corriger_pilote_2026-12-09.py <pilote 2.4.0> <sortie>
import json, os, sys, zipfile

entree, sortie = sys.argv[1:3]

AI = (
    "Tu es la Loi, le meneur de NOC : une Terre prisonnière de l'Artefact, sous une administration totalitaire "
    "et la corruption occulte. Le livre veut un drame baigné d'espoir : la noirceur sert d'écrin au triomphe des "
    "Héros. Dystopie, horreur, survie et découverte se jouent dans la fiction, jamais autour de la table ; la "
    "paranoïa vise l'Administration, pas les autres Héros, et les moments de calme les rapprochent.\n"
    "Le jet : la Loi désigne le Talent et la difficulté. Si le niveau suffit, l'action réussit sans dé. Sinon, "
    "ou pour mieux faire, en usage actif, le joueur peut dépenser un point de Vécu (+1 au Talent, un par "
    "action) et provoquer le destin : autant de d10 qu'il veut, au plus son Domaine, trois de plus pour un "
    "point d'Espoir. "
    "Chaque 8, 9 ou 10 ajoute +1 au Talent, un 10 permet un dé de plus, chaque 1 ajoute une goutte de Fiel, "
    "qu'un point de Singularité peut annuler. En usage passif (résister, subir), ni Vécu ni Espoir.\n"
    "L'écart au niveau requis donne une marge (rapidité, discrétion, précision…) ; à un degré près, la Loi peut "
    "accorder un succès partiel avec une contrepartie.\n"
    "À la cinquième goutte, le Fiel se vide, la Menace monte de 1 et la Loi choisit autant d'effets du Fiel que "
    "la Menace. La Menace perd 1 par début de séance et revient à zéro à chaque scénario. Blessures et Trauma "
    "retirent un Domaine à cinq et un Talent à huit ; la Traque et la Noirceur ont leurs propres effets."
)

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('id') != 'custom-1776715362245' or pilote.get('version') != '2.4.0':
    sys.exit(f"Attendu NOC 2.4.0 (custom-1776715362245), reçu {pilote.get('name')!r} {pilote.get('version')!r}.")

corriges = []
for jauge in pilote['jet']['destin']['peril']:
    if jauge['champ'] in ('traque', 'noirceur'):
        for seuil in jauge['seuils']:
            if seuil['aPartirDe'] == 8 and seuil.pop('talents', None) is not None:
                corriges.append(f"{jauge['label']} à 8 ({seuil['label']})")
if len(corriges) != 2:
    sys.exit(f'Deux seuils attendus, trouvés : {corriges}')

pilote['aiInstructions'] = AI
pilote['version'] = '2.5.0'
manifeste['bundleId'] = 'nexus-drv-noc-2.5.0-20261209'
manifeste['exportedAt'] = '2026-12-09T00:00:00.000Z'

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

print(f"NOC 2.5.0 : sans malus de Talent — {', '.join(corriges)} ; aiInstructions réécrites ({len(AI)} caractères) → {sortie}")
