# Pilote Rêve de Dragon 2.1.0 — l'écart relevé à la relecture du corpus (registre § 334, 08/12/2026).
# Demande de David du 09/12 : « fini les pilotes ».
#
# Part de l'export 2.0.0 (Export Dirvers/RDD_driver_gmos_1794393337650.gmos-driver), garde l'identifiant
# du pilote et de sa fiche, passe à 2.1.0. Le jet (`revesDeDragons.ts`) suivait déjà le livre 2.3.1 ;
# changent les `aiInstructions` et, depuis la décision de David du 09/12, deux bornes de la fiche :
#   - difficultés nommées : +3 très facile, +4 et au-delà encore plus facile (p. 30) — elles disaient
#     « +4 et plus, très facile » ;
#   - l'ajustement final retire les malus de l'état général, fatigue et blessures (p. 31-32) ;
#   - sous −10, le succès tombe à 01 ; à −17 et au-delà, tout est échec total (section « Ajustement inférieur ») ;
#   - points de Destinée de 0 à 7 et Moral de −3 à +3 (p. 153, 158).
# Les bornes de ces deux champs sont posées sur la fiche (`bornes`, clé neuve du 09/12/2026 lue par
# `bornesDuChamp.ts`) : David a choisi « sur demande du pilote », pour que le `max` des pilotes forgés
# reste sans effet. La Destinée se compte au dixième (points de voyage) ; le Moral est lu par
# `entierVoyageur(d.moral, -3, 3)`, qui refusait un Moral tapé hors bornes.
#
# Usage : python -I -X utf8 outils/reve-de-dragon/corriger_pilote_2026-12-09.py <pilote 2.0.0> <sortie>
import json, os, sys, zipfile

entree, sortie = sys.argv[1:3]

AI = (
    "En tant que Gardien des Rêves, tu mènes Rêve de Dragon. Une action se résout par un d100 qui doit faire "
    "moins ou autant que le pourcentage lu sur la Table de Résolution, au croisement de la caractéristique et "
    "de l'ajustement final. Pour le trouver : 1. Choisis la caractéristique et la compétence (si plusieurs "
    "s'appliquent, la plus basse ; sans compétence, la caractéristique n'est ajustée que par la difficulté et "
    "l'état général). 2. Fixe la difficulté : −10 et en deçà chimérique, −8 extrêmement difficile, −2 malaisé, "
    "0 moyen, +3 très facile, +4 et au-delà encore plus facile. 3. Ajustement final = difficulté + niveau de "
    "compétence − malus de l'état général (fatigue, blessures). 4. Lis le pourcentage sur la table. "
    "Résultats spéciaux : réussite particulière au cinquième des chances ou moins, réussite significative à la "
    "moitié ou moins ; échec particulier dans les derniers 20 % de la marge d'échec, échec total dans les "
    "derniers 10 %. De −11 à −16, le succès tombe à 01 ; à −17 et au-delà, tout est échec total. Au-delà de "
    "100 %, plus d'échec particulier ni total, mais 00 reste un échec. Les points de Destinée vont de 0 à 7, "
    "le Moral de −3 à +3. L'ambiance doit être onirique, parfois absurde, poétique et dangereuse ; les "
    "descriptions, évocatrices et sensorielles."
)

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('id') != 'custom-1777730495114' or pilote.get('version') != '2.0.0':
    sys.exit(f"Attendu Rêve de Dragon 2.0.0 (custom-1777730495114), reçu {pilote.get('name')!r} {pilote.get('version')!r}.")

pilote['aiInstructions'] = AI

BORNES = {'points_de_destinee': {'min': 0, 'max': 7}, 'moral': {'min': -3, 'max': 3}}
bornes = 0
for section in etat['sheetTemplate']['sections']:
    for champ in section['fields']:
        if champ['id'] in BORNES:
            if champ.get('type') != 'number':
                sys.exit(f"« {champ['id']} » n'est pas un champ nombre : {champ.get('type')!r}.")
            champ['bornes'] = BORNES[champ['id']]
            bornes += 1
if bornes != len(BORNES):
    sys.exit(f"{bornes} champ(s) borné(s) sur {len(BORNES)} attendus.")
pilote['version'] = '2.1.0'
if 'bundleId' in manifeste:
    manifeste['bundleId'] = 'nexus-drv-reve-de-dragon-2.1.0-20261209'
if 'exportedAt' in manifeste:
    manifeste['exportedAt'] = '2026-12-09T00:00:00.000Z'

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

print(f"Rêve de Dragon 2.1.0 : aiInstructions réécrites ({len(AI)} caractères), Destinée et Moral bornés → {sortie}")
