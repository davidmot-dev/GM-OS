# Finit le pilote Arkeos Adventures (Manuel du Héros, PDF = imprimée + 1) — 2026-12-17, Claude Code, à la
# demande de David (« /finir-un-pilote Arkéos », puis « oui » : tout, dans l'ordre). Pages imprimées.
#
# Part de l'export forgé du 17/12 (Arkeos_driver_gmos_1797547835451, version 1.0.0) et garde l'identifiant
# du pilote et de son modèle de fiche : la réimportation se fait avec « Remplacer ».
#
# - `jet` : aucun dé pour agir. La mise d'Audace (1 à 12) et les bonus contre le Danger (4 à 24), la
#   Fortune tirée seulement en misant plus de la moitié de l'Audace disponible (`jet.arkeos`,
#   `src/modules/dice/systemes/arkeos.ts`, p. 37-47). Le pilote forgé lançait UN dé à UNE face et
#   exigeait autant de réussites que la difficulté (4 par défaut) : chaque jet échouait. Retirés :
#   `reserve`, `difficulte`, `critique`, `complication`. Le seuil composé lit le bonus d'Archétype du
#   Trait (0 à 2, p. 7) — et non plus la mise, qui se règle au jet ;
# - l'Archétype offre ses six choix ; les Traits partent sur Le malin (1, 1, 0) et non plus 1, 1, 1,
#   qui n'est aucun Archétype (p. 7) ;
# - l'Audace devient la santé principale (12, 9, 6, 3, 0 : p. 61) ; l'Audace immobilisée par la
#   Faiblesse, les fardeaux et les liens a son champ (p. 45) ;
# - la fiche GM-OS reprend les clés de la fiche HTML `arkeos-adventures-fr` (GM-OS Studio, 17/12) :
#   cinq Ressources et la fétiche, cinq Vécus, douze Souvenirs, la Présentation, les notes d'aventures,
#   le nom de couverture, les effets de la Faiblesse. Sauf les deux portraits, qui sont des images ;
# - la carte Cliffhanger, commune à la table et jouée une fois par séance, rejoint les deux jauges
#   d'Intrigue dans les ressources de table (p. 53) ;
# - version 2.0.0.
#
# 2.1.0 — 18/12/2026, à la demande de David (« on continuera la suite (combat os, archetype, souvenir,
# après) », puis « fais la suite ») :
# - l'Archétype choisi pose les bonus des trois Traits (`remplit`, p. 7) : Le balèze 2/0/0, Le cérébral
#   0/2/0, Le gentleman 0/0/2, Le perspicace 0/1/1, Le meneur 1/0/1, Le malin 1/1/0 ;
# - `jet.arkeos.intrigue` nomme la jauge d'Intrigue des héros : un Souvenir utile y prend son point en
#   misant (p. 26, 50) ;
# - Combat-OS : « Affronter » sur la carte d'un adversaire, sans rien au pilote (`jet.arkeos` suffit).
#
# Usage : python -I -X utf8 outils/arkeos/finir_arkeos.py <export forgé> <sortie .gmos-driver>
import json, sys, zipfile

entree, sortie = sys.argv[1:3]

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
fiche = etat['sheetTemplate']
if pilote.get('corpusId') != 'arkeos':
    sys.exit(f"Ce n'est pas le pilote d'Arkeos : {pilote.get('name')!r}.")
assert pilote['id'] == 'custom-1797545500308' and fiche['id'] == 'tpl-1797545500309', 'identifiants inattendus'


def texte(id, label):
    return {'id': id, 'label': label, 'type': 'text', 'defaultValue': ''}


def long(id, label):
    return {'id': id, 'label': label, 'type': 'textarea', 'defaultValue': ''}


def nombre(id, label, defaut, min=None, max=None):
    champ = {'id': id, 'label': label, 'type': 'number', 'defaultValue': defaut}
    if min is not None:
        champ['min'] = min
    if max is not None:
        champ['max'] = max
    return champ


ARCHETYPES = ['Le balèze', 'Le cérébral', 'Le gentleman', 'Le perspicace', 'Le meneur', 'Le malin']
# Les bonus d'Archétype de l'Action, de la Réflexion et de l'Interaction (p. 7).
TRAITS = {
    'Le balèze': (2, 0, 0), 'Le cérébral': (0, 2, 0), 'Le gentleman': (0, 0, 2),
    'Le perspicace': (0, 1, 1), 'Le meneur': (1, 0, 1), 'Le malin': (1, 1, 0),
}
REMPLIT = {nom: {'trait_action': a, 'trait_reflexion': r, 'trait_interaction': i} for nom, (a, r, i) in TRAITS.items()}

fiche['sections'] = [
    {'id': 'identite', 'label': 'Identité et Motivation', 'fields': [
        texte('nom', 'Nom'),
        texte('nom_couverture', 'Nom sur la couverture'),
        nombre('age', 'Âge', 30, 0),
        long('description', 'Courte description'),
        long('motivation', 'Motivation (une ligne par ligne imprimée)'),
        long('presentation', 'Présentation (couverture)'),
    ]},
    {'id': 'archetype', 'label': 'Archétype et Traits', 'fields': [
        {'id': 'archetype', 'label': 'Archétype', 'type': 'select', 'options': ARCHETYPES, 'defaultValue': 'Le malin', 'remplit': REMPLIT},
        # Le bonus d'Archétype de chaque Trait (p. 7) : Le malin vaut 1, 1, 0.
        nombre('trait_action', 'Action', 1, 0, 2),
        nombre('trait_reflexion', 'Réflexion', 1, 0, 2),
        nombre('trait_interaction', 'Interaction', 0, 0, 2),
    ]},
    {'id': 'atouts_faiblesse', 'label': 'Atouts et Faiblesse', 'fields': [
        texte('atout_occupation', 'Atout : Occupation'),
        texte('atout_profil', 'Atout : Profil'),
        texte('atout_talent', 'Atout : Talent'),
        texte('faiblesse', 'Faiblesse'),
        long('faiblesse_effets', 'Faiblesse : notes de carte'),
    ]},
    {'id': 'ressources', 'label': 'Ressources et Ressource fétiche', 'fields': [
        *[texte(f'ressource_{i}', f'Ressource {i}') for i in range(1, 6)],
        long('ressource_fetiche', 'Ressource fétiche : nom et description'),
    ]},
    {'id': 'souvenirs_vecu', 'label': 'Souvenirs et Vécu', 'fields': [
        long('souvenirs', 'Souvenirs utiles (un par ligne, douze sur la fiche)'),
        long('vecu', 'Vécu (un par ligne, cinq sur la fiche)'),
        long('notes_aventures', 'Notes et aventures vécues'),
    ]},
    {'id': 'jauges', 'label': 'Jauges', 'fields': [
        {'id': 'audace', 'label': 'Audace', 'type': 'gauge', 'defaultValue': 12, 'max': 12},
        nombre('audace_immobilisee', 'Audace immobilisée (Faiblesse, fardeaux, liens)', 0, 0, 12),
        {'id': 'reminiscience', 'label': 'Réminiscience', 'type': 'gauge', 'defaultValue': 0, 'max': 12},
    ]},
]

pilote['dice'] = {'defaultDice': '1d6', 'logic': 'sum', 'engine': 'standard'}
pilote['jet'] = {
    'sens': 'superieur-ou-egal',
    'seuil': [{'id': 'trait', 'label': 'Trait', 'sectionId': 'archetype', 'motif': '^trait_'}],
    'arkeos': {'audace': 'audace', 'immobilises': 'audace_immobilisee', 'reminiscience': 'reminiscience',
               'intrigue': 'jauge_intrigue_heros'},
}
pilote['combat'] = {
    **{k: v for k, v in pilote.get('combat', {}).items() if k != 'statsToTrack'},
    'statsToTrack': [
        {'fieldId': 'audace', 'label': 'Audace', 'isMainHP': True, 'isResource': True},
        {'fieldId': 'reminiscience', 'label': 'Réminiscience', 'isMainHP': False, 'isResource': True},
    ],
}
ids = {r['id'] for r in pilote.get('ressourcesDeTable', [])}
if 'carte_cliffhanger' not in ids:
    pilote.setdefault('ressourcesDeTable', []).append({
        'id': 'carte_cliffhanger', 'label': 'Carte Cliffhanger (une fois par séance)', 'proprietaire': 'joueurs',
        'depart': 1, 'min': 0, 'max': 1, 'visibleAuxJoueurs': True, 'manipulableParLesJoueurs': True,
    })
assert 'jauge_intrigue_heros' in {r['id'] for r in pilote['ressourcesDeTable']}, 'jauge d’Intrigue des héros absente'
pilote['version'] = '2.1.0'

with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))
print(json.dumps({'sortie': sortie, 'version': pilote['version'], 'champs': sum(len(s['fields']) for s in fiche['sections'])}, ensure_ascii=False))
