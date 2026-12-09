# Pilote Nephilim 2.1.0 — les deux écarts relevés à la relecture du corpus (registre § 333, 08/12/2026).
# Demande de David du 09/12 : « fini les pilotes ».
#
# Part de l'export 2.0.0 (Export Dirvers/Nephilim_driver_gmos_1794393288744.gmos-driver), garde
# l'identifiant du pilote et de sa fiche, passe à 2.1.0 :
#
# 1. Description de la Jauge de Traque : une scène de Science occulte compte quel que soit le seuil
#    (Quintessence p. 145) ; c'est à l'aube que la jauge pleine se vide et que l'Intensité monte
#    (errata V1.3, p. 146, qui remplace « dès que »). Le débordement automatique de GM-OS
#    (`debordement` → intensiteDeTraque) est gardé, choix de David du 18/10/2026 (« le rappel vaut
#    mieux qu'un oubli », manuel 54-Jeu-Nephilim) : la description le dit.
# 2. Suite « critique » du jet : le Point de Sapience vient de toute réussite critique sur un test de
#    Ka ou de Ka-élément, approche comprise (p. 154-155), pas seulement en Science occulte. La suite
#    vise aussi le Pentacle et les constructs (la composante « approche » du jet), et son rappel ne
#    promet le soin d'une Chute que pour un sort, une invocation ou une formule (p. 154-155).
#
# Usage : python -I -X utf8 outils/nephilim-vecus/corriger_pilote_2026-12-09.py <pilote 2.0.0> <sortie>
import json, os, sys, zipfile

entree, sortie = sys.argv[1:3]

TRAQUE = (
    "+1 par scène de Science occulte, quel que soit le seuil ; +1 par scène d'approche, de Vécu passé ou de "
    "recherche au-delà du Seuil RK. Livre : à l'aube, si elle a atteint le Seuil RK, elle se vide et "
    "l'Intensité monte (errata p. 146) ; GM-OS le fait dès le seuil atteint."
)
CRITIQUE = {
    'quand': 'critique', 'label': 'Critique sur un test de Ka',
    'sections': ['arts_magie', 'arts_kabbale', 'arts_alchimie', 'le_pentacle', 'alchimie_constructs'],
    'rappel': '+1 Point de Sapience sur tout test de Ka ou de Ka-élément, approche comprise. '
              'Pour un sort, une invocation ou une formule, on peut le dépenser aussitôt pour soigner un degré de Chute '
              '(Quintessence p. 154-155).',
    'ajouter': {'champ': 'resources_sapience'},
}

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('id') != 'custom-1792235906697' or pilote.get('version') != '2.0.0':
    sys.exit(f"Attendu Nephilim 2.0.0 (custom-1792235906697), reçu {pilote.get('name')!r} {pilote.get('version')!r}.")

sections = {s['id'] for s in etat['sheetTemplate']['sections']}
absentes = [s for s in CRITIQUE['sections'] if s not in sections]
if absentes:
    sys.exit(f'Sections absentes de la fiche : {absentes}')

jauges = [r for r in pilote['ressourcesDeTable'] if r['id'] == 'jaugeDeTraque']
if len(jauges) != 1:
    sys.exit('Jauge de Traque introuvable.')
jauges[0]['description'] = TRAQUE

suites = pilote['jet']['suitesDesCritiques']
anciennes = [i for i, s in enumerate(suites) if s['quand'] == 'critique' and s['label'] == 'Critique en Science occulte']
if len(anciennes) != 1:
    sys.exit(f'Suite « Critique en Science occulte » attendue une fois, trouvée {len(anciennes)} fois.')
suites[anciennes[0]] = CRITIQUE

pilote['version'] = '2.1.0'
if 'bundleId' in manifeste:
    manifeste['bundleId'] = 'nexus-drv-nephilim-2.1.0-20261209'
if 'exportedAt' in manifeste:
    manifeste['exportedAt'] = '2026-12-09T00:00:00.000Z'

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    for nom in zipfile.ZipFile(entree).namelist():
        if nom not in ('manifest.json', 'state.json'):
            z.writestr(nom, zipfile.ZipFile(entree).read(nom))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

print(f"Nephilim 2.1.0 : description de la Jauge de Traque, critique de Ka sur {len(CRITIQUE['sections'])} sections → {sortie}")
