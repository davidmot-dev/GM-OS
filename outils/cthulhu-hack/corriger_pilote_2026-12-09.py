# Pilote Cthulhu Hack 1.4.0 — l'écart relevé à la relecture du corpus (registre § 335, 09/12/2026).
# Demande de David du 09/12 : « fini les pilotes ».
#
# Part de Cthulhu Hack 1.3.0 (Export Dirvers/corriges/Cthulhu-Hack-1.3.0.gmos-driver), garde
# l'identifiant du pilote et de sa fiche, passe à 1.4.0. Le jet était conforme au livre (réédition
# v1v3) ; seules les `aiInstructions` changent : elles taisaient la Fortune (p. 42-43), les Avantages
# (p. 41), le « Oui, mais » de l'investigation (p. 29-31) et le Matériel au dé d'usure (p. 34-35).
#
# Usage : python -I -X utf8 outils/cthulhu-hack/corriger_pilote_2026-12-09.py <pilote 1.3.0> <sortie>
import json, os, sys, zipfile

entree, sortie = sys.argv[1:3]

AI = (
    "Cthulhu Hack est un jeu d'horreur lovecraftienne : atmosphère, mystères cosmiques, folie, menaces "
    "inévitables, descriptions sensorielles.\n"
    "Les Sauvegardes : face à un danger, le meneur nomme la Sauvegarde et ses conséquences, puis le joueur "
    "lance 1d20 et réussit sous ou égal à sa valeur ; 1 est un critique, 20 une complication. Un Avantage fait "
    "lancer un d20 de plus et le joueur garde celui qu'il veut ; un Désavantage aussi, mais le meneur choisit. "
    "Deux Avantages de sources distinctes donnent deux d20 de plus.\n"
    "Les Ressources sont des dés d'usure (d12 à d4) : Santé mentale, Torche, Bagou, Richesse, et le Matériel "
    "jusqu'au d20. Sur 1 ou 2, le dé baisse d'un cran ; 1 ou 2 sur un d4 épuise la Ressource. "
    "L'investigation réussit toujours : le meneur donne l'indice, puis le joueur teste Torche ou Bagou. Sur 3 "
    "ou plus, « Oui, et » ; sur 1 ou 2, « Oui, mais » : l'indice est trouvé, une complication survient et le dé "
    "baisse. Le dé de Matériel ne sert que si la perte de l'objet crée de la tension.\n"
    "La Fortune, règle au choix : jusqu'à deux jetons posés sur la fiche. Le joueur en pose un pour relancer, "
    "deux pour réussir ; le meneur les retire pour imposer une complication, le joueur en retire un en jouant "
    "une Faiblesse.\n"
    "Le combat est simultané, sans initiative ; la distance décide de la Sauvegarde (Force ou Dextérité) et "
    "d'un éventuel Désavantage."
)

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('id') != 'custom-1774643419710' or pilote.get('version') != '1.3.0':
    sys.exit(f"Attendu Cthulhu Hack 1.3.0 (custom-1774643419710), reçu {pilote.get('name')!r} {pilote.get('version')!r}.")

pilote['aiInstructions'] = AI
pilote['version'] = '1.4.0'
if 'bundleId' in manifeste:
    manifeste['bundleId'] = 'nexus-drv-cthulhu-hack-1.4.0-20261209'
if 'exportedAt' in manifeste:
    manifeste['exportedAt'] = '2026-12-09T00:00:00.000Z'

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

print(f"Cthulhu Hack 1.4.0 : aiInstructions réécrites ({len(AI)} caractères) → {sortie}")
