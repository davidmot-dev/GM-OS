# Finit le pilote de Maléfices (livre de base, 4e édition Arkhane Asylum) — 2026-12-09, Claude Code, à
# la demande de David (« tout d'un coup, section réservée au MJ »). Pages imprimées (PDF = imprimée + 1).
#
# Part de l'export forgé du 09/12 (Maléfice_driver_gmos_1796818172056) et garde l'identifiant du
# pilote et de son modèle de fiche : la réimportation se fait avec « Remplacer ».
#
# - `dice` et `jet` : le groupe « jet » de la Forge avait échoué (Ollama, « token repeat limit ») et
#   le pilote était sorti sans eux. Un d20 sous le seuil ajusté = capacité + biographie (−3 à +3) +
#   circonstances (−3 à +3) (p. 222) ; `jet.malefices` juge la réussite particulière au tiers du
#   seuil (p. 224), la Chance et la Mort lues dans les lames du Destin (p. 136, 224) et la relance
#   par un point de Destin (p. 224). Les circonstances sont le modificateur du panneau, la
#   biographie le sien ;
# - la fiche : les doublons retirés (Aptitudes physiques en deux sections, cinq jauges qui
#   recopiaient des champs, dont le Fluide). Spiritualité et Rationalité partent à 11 et 11 (22
#   points à répartir entre les deux, p. 134) au lieu de 22 et 22 — les extrêmes altèrent le
#   personnage dès 3 et 19, jusqu'à le perdre (p. 240-241) ; bornées de 0 à 22. La Constitution
#   est la santé principale, bornée à −1 (0 : coma, −1 : mort, p. 131, 230) et plafonnée à sa
#   valeur de départ, qu'elle ne dépasse jamais (p. 131) ;
# - la « Fiche du meneur » (lame secrète, Fluide, modificateurs de magie blanche et noire) devient
#   une section réservée au meneur : la tablette du joueur ne l'affiche pas. Le Fluide part à 5
#   (p. 144) et n'est plus une jauge de combat ;
# - initiative : moyenne d'Aptitudes physiques et d'Habileté arrondie à l'inférieur (p. 225) —
#   GM-OS sait diviser depuis le 09/12 ; elle rendait 27 au lieu de 13 ;
# - portées : les trois du tableau (courte +1, moyenne 0, longue −1, p. 227), décrites arme par arme ;
#   la portée « extrême » inventée par la Forge est retirée. Les distances retenues sont celles du
#   pistolet, l'arme la plus courante ;
# - catalogue : les neuf armes du tableau des dommages (Constitution perdue selon la réussite,
#   p. 228) et leurs portées (p. 227) ;
# - version 2.0.0.
#
# 2.1.0 — 2026-12-09, la fiche reliée (« oui aux deux, relie ») : la fiche de PJ livrée par David
# (gabarit malefices-fr) est reliée par docs/systems/malefices/fiche/correspondance.json, et le
# pilote prend sa forme :
# - une seule case par lame, « Lame du Destin N et orientation », comme sur la fiche : les cinq
#   champs d'orientation sont retirés. La Chance et la Mort ne se lisent qu'en tête de la case
#   (« La Mort — peur du noir »), pas dans l'orientation (« La Lune — hantée par la mort ») ;
# - « Lieu et date de naissance » en une case, comme sur la fiche ;
# - les notes du joueur vont aux notes du personnage (celles de la fiche, page 4) ; les notes de la
#   section du meneur restent secrètes ;
# - les Aptitudes physiques baissent avec la Constitution : de −1 à 8 jusqu'à −8 à 1 (p. 230), au
#   jet comme à l'initiative. `jet.malefices` nomme les deux champs ; l'initiative le calcule ;
# - version 2.1.0.
#
# Restent hors du pilote (registre § 341) : la confrontation par tirage des lames, le Grand Art, le
# bestiaire des treize PNJ (p. 341-346) et le départage des initiatives égales par un d20.
#
# Usage : python -I -X utf8 outils/malefices/finir_malefices.py <export forgé> <sortie .gmos-driver>
import json, os, sys, zipfile

entree, sortie = sys.argv[1:3]

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('corpusId') != 'malefices':
    sys.exit(f"Ce n'est pas le pilote de Maléfices : {pilote.get('name')!r}.")

sections = {s['id']: s for s in etat['sheetTemplate']['sections']}


def nombre(id, label, defaut=0, **plus):
    return {'id': id, 'label': label, 'type': 'number', 'defaultValue': defaut, **plus}


# ─── La fiche ────────────────────────────────────────────────────────────────
# Les identifiants de l'export sont gardés quand le champ reste : un personnage déjà saisi les retrouve.
etat_civil = []
for champ in sections['etat_civil']['fields']:
    if champ['id'] == 'lieu_naissance':
        etat_civil.append({'id': 'lieu_date_naissance', 'label': 'Lieu et date de naissance', 'type': 'text', 'defaultValue': ''})
    elif champ['id'] != 'date_naissance':
        etat_civil.append(champ)
sections['etat_civil']['fields'] = etat_civil
sections['constitution']['fields'] = [
    nombre('constitution_score', 'Constitution', 15, maxSur='constitution_depart', bornes={'min': -1}),
    nombre('constitution_depart', 'Constitution de départ', 15, bornes={'min': 9, 'max': 20}),
]
sections['capacites']['fields'] = [
    nombre('aptitudes_physiques', 'Aptitudes physiques', 10, bornes={'min': 0, 'max': 20}),
    nombre('perception', 'Perception', 10, bornes={'min': 0, 'max': 20}),
    nombre('habilete', 'Habileté', 10, bornes={'min': 0, 'max': 20}),
    nombre('culture_generale', 'Culture générale', 10, bornes={'min': 0, 'max': 20}),
]
sections['aptitudes_intellectuelles']['fields'] = [
    nombre('spiritualite', 'Spiritualité', 11, bornes={'min': 0, 'max': 22}),
    nombre('rationalite', 'Rationalité', 11, bornes={'min': 0, 'max': 22}),
]
sections['grand_jeu_connaissance']['fields'] = [
    {'id': f'lame_destin_{i}', 'label': f'Lame du Destin {i} et orientation', 'type': 'textarea', 'defaultValue': ''}
    for i in range(1, 6)
] + [nombre('points_destin', 'Points de Destin', 1, bornes={'min': 0})]
secret = sections['fiche_meneur_secret']
secret['label'] = 'Fiche du meneur (secret)'
secret['reserveeAuMJ'] = True
for champ in secret['fields']:
    if champ['id'] == 'fluide':
        champ['defaultValue'] = 5
    elif champ['id'].startswith('modificateur_magie'):
        champ['defaultValue'] = 0
    elif champ['type'] in ('text', 'textarea'):
        champ['defaultValue'] = ''
for champ in (f for s in etat['sheetTemplate']['sections'] for f in s['fields']):
    if champ.get('defaultValue') is None:
        champ['defaultValue'] = 0 if champ['type'] == 'number' else ''
etat['sheetTemplate']['sections'] = [s for s in etat['sheetTemplate']['sections'] if s['id'] != 'jauges_individuelles']

# ─── Le jet ──────────────────────────────────────────────────────────────────
pilote['dice'] = {'defaultDice': '1d20', 'logic': 'count-success', 'engine': 'standard'}
pilote['jet'] = {
    'seuil': [{'id': 'capacite', 'label': 'Capacité', 'sectionId': 'capacites'}],
    'reserve': {'base': 1, 'max': 1, 'faces': 20},
    'sens': 'sous-ou-egal',
    'critique': 1,
    'complication': 20,
    'modificateurDuSeuil': {'min': -3, 'max': 3, 'defaut': 0},
    'malefices': {
        'lames': [f'lame_destin_{i}' for i in range(1, 6)],
        'destin': 'points_destin',
        'biographie': {'min': -3, 'max': 3},
        'constitution': 'constitution_score',
        'aptitudesPhysiques': 'aptitudes_physiques',
    },
}

# ─── Le combat ───────────────────────────────────────────────────────────────
combat = pilote['combat']
# Les Aptitudes physiques baissées par la Constitution (p. 230), puis la moyenne avec l'Habileté (p. 225).
# Le facteur `min(1, max(0, constitution_score))` annule la baisse sous 1 : à 0 le personnage est dans
# le coma (p. 131) et n'agit plus, et une fiche qui n'a jamais reçu sa Constitution la lit à 0 — sans
# ce facteur, elle prendrait la baisse entière (−8).
combat['initiativeFormula'] = ('(max(0, aptitudes_physiques - min(8, max(0, 9 - constitution_score))'
                               ' * min(1, max(0, constitution_score))) + habilete) / 2')
combat['initiativeSort'] = 'desc'
combat['santeDeDepart'] = 'constitution_depart'
combat['statsToTrack'] = [
    {'fieldId': 'constitution_score', 'label': 'Constitution', 'isMainHP': True, 'isResource': False, 'max': 'constitution_depart'},
    {'fieldId': 'points_destin', 'label': 'Points de Destin', 'isMainHP': False, 'isResource': True},
    {'fieldId': 'spiritualite', 'label': 'Spiritualité', 'isMainHP': False, 'isResource': False, 'max': '22'},
    {'fieldId': 'rationalite', 'label': 'Rationalité', 'isMainHP': False, 'isResource': False, 'max': '22'},
]
pilote['ui_config']['gauges'] = [
    {'fieldId': 'constitution_score', 'label': 'Constitution', 'color': '#b91c1c', 'style': 'bar'},
    {'fieldId': 'points_destin', 'label': 'Points de Destin', 'color': '#d97706', 'style': 'segmented'},
    {'fieldId': 'spiritualite', 'label': 'Spiritualité', 'color': '#7c3aed', 'style': 'bar'},
    {'fieldId': 'rationalite', 'label': 'Rationalité', 'color': '#2563eb', 'style': 'bar'},
]
pilote['tactical']['ranges'] = {
    'contact': {'label': 'Contact (mains nues, armes blanches)', 'maxUnits': 1, 'modifier': 0},
    'courte': {'label': 'Courte +1 — pistolet 0-5 m, arme de jet 0-3 m, arc 0-10 m, fusil de chasse 0-30 m, de guerre 0-50 m', 'maxUnits': 5, 'modifier': 1},
    'moyenne': {'label': 'Moyenne 0 — pistolet 6-30 m, arme de jet 4-15 m, arc 11-30 m, fusil de chasse 31-120 m, de guerre 51-200 m', 'maxUnits': 30, 'modifier': 0},
    'longue': {'label': 'Longue −1 — pistolet 31 m et plus, arme de jet 16+, arc 31+, fusil de chasse 121+, de guerre 201+', 'maxUnits': 1000, 'modifier': -1},
}

# ─── Le catalogue : le tableau des dommages (p. 228) et des portées (p. 227) ─
ARMES = [
    # id, nom, catégorie, normale, particulière, critique, courte, moyenne, longue
    ('fusil_guerre', 'Fusil de guerre', 'Armes à feu', 6, 8, 'mort', '0-50 m', '51-200 m', '201 m et plus'),
    ('fusil_chasse', 'Fusil de chasse', 'Armes à feu', 5, 7, 'mort', '0-30 m', '31-120 m', '121 m et plus'),
    ('pistolet_gros', 'Pistolet (gros calibre)', 'Armes à feu', 5, 7, 'mort', '0-5 m', '6-30 m', '31 m et plus'),
    ('pistolet_moyen', 'Pistolet (calibre moyen)', 'Armes à feu', 4, 6, 'mort', '0-5 m', '6-30 m', '31 m et plus'),
    ('pistolet_petit', 'Pistolet (petit calibre)', 'Armes à feu', 3, 5, 'mort', '0-5 m', '6-30 m', '31 m et plus'),
    ('arbalete', 'Arbalète', 'Armes de trait', 4, 6, 'mort', '0-10 m', '11-30 m', '31 m et plus'),
    ('arc', 'Arc', 'Armes de trait', 3, 5, 'mort', '0-10 m', '11-30 m', '31 m et plus'),
    ('epee', 'Épée, sabre, javelot', 'Armes blanches', 4, 5, '6 + KO', '', '', ''),
    ('mains_nues', 'Mains nues', 'Mains nues', 2, 4, '5 + KO', '', '', ''),
]
pilote['catalogue'] = {
    'colonnes': {'arme': [
        {'id': 'degats_normale', 'libelle': 'Réussite normale', 'nature': 'nombre'},
        {'id': 'degats_particuliere', 'libelle': 'Réussite particulière', 'nature': 'nombre'},
        {'id': 'degats_critique', 'libelle': 'Réussite critique', 'nature': 'texte'},
        {'id': 'portee_courte', 'libelle': 'Portée courte (+1)', 'nature': 'texte'},
        {'id': 'portee_moyenne', 'libelle': 'Portée moyenne (0)', 'nature': 'texte'},
        {'id': 'portee_longue', 'libelle': 'Portée longue (−1)', 'nature': 'texte'},
    ]},
    'objets': [
        {'id': id, 'famille': 'arme', 'nom': nom, 'categorie': categorie,
         'valeurs': {k: v for k, v in {
             'degats_normale': n, 'degats_particuliere': p, 'degats_critique': c,
             'portee_courte': pc, 'portee_moyenne': pm, 'portee_longue': pl}.items() if v != ''},
         'description': 'Points de Constitution perdus selon la réussite de l’attaque.',
         'source': {'livre': 'jeu', 'page': 228}}
        for id, nom, categorie, n, p, c, pc, pm, pl in ARMES
    ],
}
pilote['version'] = '2.1.0'

# ─── Vérifications ───────────────────────────────────────────────────────────
champs = {f['id'] for s in etat['sheetTemplate']['sections'] for f in s['fields']}
lus = (['aptitudes_physiques', 'habilete', 'constitution_score', 'constitution_depart', 'points_destin', 'fluide', 'lieu_date_naissance']
       + pilote['jet']['malefices']['lames']
       + [s['fieldId'] for s in combat['statsToTrack']] + [g['fieldId'] for g in pilote['ui_config']['gauges']])
manquants = sorted({c for c in lus if c not in champs})
if manquants:
    sys.exit(f'Champs attendus absents de la fiche : {", ".join(manquants)}.')
doublons = sorted({f['label'] for s in etat['sheetTemplate']['sections'] for f in s['fields']
                   if sum(g['label'] == f['label'] for t in etat['sheetTemplate']['sections'] for g in t['fields']) > 1})
if doublons:
    sys.exit(f'Champs en double : {", ".join(doublons)}.')

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

print(f"Pilote {pilote['name']} {pilote['version']} : jet sous le seuil, {len(champs)} champs, {len(ARMES)} armes → {sortie}")
