# Finit le pilote Pendragon (Livre du joueur, édition française) — 2026-12-02, Claude Code, à la demande
# de David (skill finir-un-pilote ; « Pendragon, j'ai des erreurs quand je démarre », puis « fais le point 2 »).
# Pages imprimées ; page du PDF = imprimée + 4 (docs/systems/pendragon/livres.json).
#
# Part de l'export forgé du 02/12 (Pendragon_driver_gmos_1796171865432) et garde l'identifiant du pilote
# (custom-1796169134795) et de son modèle de fiche (tpl-1796169134795) : la réimportation se fait avec
# « Remplacer ».
#
# - la fiche : le modèle forgé n'avait AUCUNE section (l'IA n'en avait pas rendu) ; il faisait tomber le
#   tableau de bord au démarrage (`sections.reduce`, corrigé à part dans gabaritsComplets.ts). La fiche
#   GM-OS reprend une à une les clés de la fiche HTML `pendragon-fr` (GM-OS Studio, 02/12) : chaque
#   identifiant est la clé, les points remplacés par « _ » (les formules ne lisent pas les points —
#   la règle de Nephilim). Seule l'image du blason reste à la fiche HTML (le portrait de GM-OS est celui
#   du personnage). Les valeurs dérivées restent des nombres saisis, comme sur la fiche imprimée ;
# - le jet : un d20 contre la valeur MODIFIÉE de l'Attribut ; critique quand le dé l'égale, échec
#   critique sur 20 sous une valeur de 20, bonus de critique au-delà de 20, échec automatique à zéro ou
#   moins (p. 28-31) — `jet.pendragon`. Le pilote forgé lançait un d20 « sous ou égal » générique, lu
#   comme une Sauvegarde : critique sur 1. Le modificateur de situation va de −20 à +20 (p. 31, table
#   2.1, modificateurs « épiques ») et s'applique à l'Attribut. Les caractéristiques n'ont ni effet
#   critique ni croix (p. 28) : `jet.pendragon.caracteristiques`. Le menu du jet offre caractéristiques,
#   traits, passions (Honneur compris) et compétences, jamais les cases d'expérience ;
# - la santé : points de vie actuels, maximum = total des points de vie (CON + TAI, p. 33) ; Gloire et
#   Honneur suivis. Le forgé suivait « Richesses » et « Faveurs », que la fiche ne porte pas : jauges à
#   zéro, retirées ; ses quatre jauges et sa composante de jet ne visaient aucun champ ;
# - les portées : mêlée, puis Courte (jusqu'à 30 m), Moyenne (31-100 m, −5), Longue (101-200 m, −10)
#   (p. 137, 152). Le forgé avait une portée « au-delà de deux mètres » qui n'existe pas ;
# - les clés parasites du forgé (`combat.santeDeDepart`, `combat.damageTypes` écrits avec leur point)
#   deviennent les vrais champs `santeDeDepart` et `damageTypes` ;
# - version 2.0.0 (02/12), réimportée et essayée par David le 02/12 ;
# - version 2.1.0 (02/12, « fais C1 puis C2 puis C3 ») : `combat.blessuresPendragon` — chaque coup est une
#   blessure notée dans la première des sept cases « Blessure » ; Blessure majeure (≥ CON), mortelle (≥ total
#   des PV), Inconscience, Affaibli (p. 134, 189-197) ; aggravation ajoutée à sa ligne (p. 192) ; Vitesse de
#   guérison lue pour les Premiers soins et la semaine (p. 198-199) ;
# - version 2.2.0 (02/12, « passe à la case d'expérience et au test de Gloire ») : `jet.pendragon.experience`
#   relie chaque Attribut (compétences, traits, passions, Honneur) à sa case ; un critique la coche d'office
#   (p. 28, 32), un succès sur une passion aussi (table 4.2, p. 76), un échec critique sur un trait coche le
#   trait opposé (`opposes`, p. 63) ; `gloire` ouvre le test de Gloire, Gloire / 1000 (p. 34).
#
# Usage : python -I -X utf8 outils/pendragon/finir_pendragon.py <export forgé> <sortie .gmos-driver> [correspondance.json]
import json, os, re, sys, zipfile

entree, sortie = sys.argv[1:3]
sortie_correspondance = sys.argv[3] if len(sys.argv) > 3 else None
FICHE_HTML = 'docs/fiches/Pendragon/pendragon-fiche-personnage-interactive.html'
VERSION = '2.2.0'

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('corpusId') != 'pendragon' or pilote.get('id') != 'custom-1796169134795':
    sys.exit(f"Ce n'est pas le pilote Pendragon attendu : {pilote.get('name')!r} ({pilote.get('id')}).")

html = open(FICHE_HTML, encoding='utf-8').read()
gabarit = json.loads(re.search(r'<script\b[^>]*\bid=["\']character-sheet-template["\'][^>]*>([\s\S]*?)</script>', html, re.I).group(1))['template']
assert gabarit['id'] == 'pendragon-fr', gabarit['id']
CHAMPS_HTML = [f for p in gabarit['pages'] for f in p['fields']]

ABSENTS = {'heraldry.image': "L'écu reçoit une image de blason ; le portrait de GM-OS est celui du personnage."}
CARACTERISTIQUES = ['attributes.size', 'attributes.dexterity', 'attributes.strength', 'attributes.constitution', 'attributes.appearance']
LIBELLES = {  # Les abréviations de la fiche, dites en entier dans GM-OS.
    'attributes.size': 'Taille (TAI)', 'attributes.dexterity': 'Dextérité (DEX)', 'attributes.strength': 'Force (FOR)',
    'attributes.constitution': 'Constitution (CON)', 'attributes.appearance': 'Attrait (ATT)',
    'identity.honour': 'Honneur',
}
COMBAT = {'crossbow', 'bow', 'thrown', 'long_weapons', 'battle', 'charge', 'sword', 'horsemanship', 'axes_maces', 'spear', 'brawling', 'other_combat'}


def ident(cle):
    return cle.replace('.', '_')


def section_de(cle):
    """La section GM-OS d'une clé : les groupes de la fiche imprimée, dans son ordre."""
    tete = cle.split('.')
    if cle in ('identity.honour', 'experience.honour'):
        return 'passions'
    if tete[0] in ('identity', 'heraldry'):
        return 'chevalier'
    if tete[0] == 'attributes':
        return 'caracteristiques'
    if tete[0] == 'combat':
        return 'derivees'
    if tete[0] == 'wounds':
        return 'blessures'
    if tete[0] == 'armour':
        return 'armure'
    if tete[0] == 'attacks':
        return 'attaques'
    if tete[0] == 'traits' or cle.startswith('experience.traits.'):
        return 'traits'
    if tete[0] == 'passions' or cle.startswith('experience.passions.'):
        return 'passions'
    if tete[0] == 'skills' or cle.startswith('experience.skills.'):
        nom = tete[2] if tete[0] == 'experience' else tete[1]
        return 'competences_combat' if nom in COMBAT else 'competences'
    if tete[0] in ('horses', 'joust'):
        return 'chevaux'
    if tete[0] == 'squire':
        return 'ecuyer'
    if tete[0] == 'passive_glory':
        return 'gloire_passive'
    if tete[0] in ('equipment', 'family', 'domains'):
        return 'famille'
    if tete[0] == 'history':
        return 'historique'
    sys.exit(f'Clé sans section : {cle}')


SECTIONS = [
    ('chevalier', 'Chevalier'), ('caracteristiques', 'Caractéristiques'), ('derivees', 'Caractéristiques dérivées et santé'),
    ('blessures', 'Blessures'), ('armure', 'Armure'), ('attaques', 'Attaques'), ('traits', 'Traits'),
    ('passions', 'Passions'), ('competences', 'Compétences'), ('competences_combat', 'Compétences de combat'),
    ('chevaux', 'Chevaux et joutes'), ('ecuyer', 'Écuyer'), ('gloire_passive', 'Gloire passive'),
    ('famille', 'Famille, domaine et équipement'), ('historique', 'Historique'),
]
par_section = {id: [] for id, _ in SECTIONS}
correspondance = []
vus = set()


def precision_de(cle):
    """Le champ texte qui nomme ou précise une valeur, s'il existe sur la fiche."""
    if cle.startswith('identity.'):
        return None, False  # identity.name est le nom du chevalier, pas l'intitulé de l'Honneur.
    racine = cle.rsplit('.', 1)[0]
    for suffixe, en_precision in (('target', True), ('specialty', True), ('name', False), ('weapon', False)):
        if any(f['key'] == f'{racine}.{suffixe}' for f in CHAMPS_HTML):
            return ident(f'{racine}.{suffixe}'), en_precision
    return None, False


for f in CHAMPS_HTML:
    cle, type_html = f['key'], f['type']
    if cle in ABSENTS or cle in vus:
        continue  # Les deux hotspots de l'Héritier partagent une clé : un seul champ.
    vus.add(cle)
    label = LIBELLES.get(cle) or f['label']
    champ = {'id': ident(cle), 'label': label}
    entree_correspondance = {'gmos': ident(cle), 'fiche': cle}
    if type_html == 'hotspot':
        options = {h['value']: h['label'].split(' — ')[-1].capitalize() for h in CHAMPS_HTML if h['key'] == cle}
        champ.update(type='select', defaultValue='', options=list(options.values()), label=f['label'].split(' — ')[0])
        entree_correspondance['valeurs'] = options
    elif type_html == 'number':
        defaut = 10 if cle in CARACTERISTIQUES or (cle.startswith('traits.') and not cle.startswith('traits.directed.')) else 0
        champ.update(type='number', defaultValue=defaut)
        nom, en_precision = precision_de(cle)
        if nom and section_de(cle) in ('traits', 'passions', 'competences', 'competences_combat', 'attaques'):
            champ['libelleSur'] = nom
            if en_precision:
                champ['libelleEnPrecision'] = True
            # « allégeance — valeur » : l'intitulé est la passion, la précision dit envers qui.
            champ['label'] = re.sub(r' — valeur$', '', label)
            champ['label'] = champ['label'][:1].upper() + champ['label'][1:]
    elif type_html == 'checkbox':
        champ.update(type='checkbox', defaultValue=False)
    elif type_html == 'textarea':
        champ.update(type='textarea', defaultValue='')
    elif type_html == 'text':
        champ.update(type='text', defaultValue='')
    else:
        sys.exit(f'Type de champ inattendu : {cle} ({type_html})')
    par_section[section_de(cle)].append(champ)
    correspondance.append(entree_correspondance)

sections = [{'id': id, 'label': label, 'fields': par_section[id]} for id, label in SECTIONS]
etat['sheetTemplate']['sections'] = sections
etat['sheetTemplate']['emoji'] = '🛡️'
etat['sheetTemplate']['name'] = 'Chevalier — Pendragon'

# ─── Le jet (p. 28-31) ───────────────────────────────────────────────────────
jet = pilote['jet']
for retire in ('difficulte', 'critique', 'complication', 'suitesDesCritiques'):
    jet.pop(retire, None)
jet['seuil'] = [{
    'id': 'attribut', 'label': 'Attribut', 'sectionId': 'caracteristiques',
    'sectionsSupplementaires': ['traits', 'passions', 'competences', 'competences_combat'],
    # Les cases d'expérience vivent à côté de leur valeur ; elles ne se lancent pas.
    'motif': '^(?!experience_)',
}]
jet['reserve'] = {'base': 1, 'max': 1, 'faces': 20}
jet['sens'] = 'sous-ou-egal'
jet['modificateurDuSeuil'] = {'min': -20, 'max': 20, 'defaut': 0}
jet['pendragon'] = {'caracteristiques': [ident(c) for c in CARACTERISTIQUES]}
# 2.2.0 : la case d'expérience de chaque Attribut, les passions, les traits opposés, la Gloire.
_ids = {c['id'] for sec in sections for c in sec['fields']}
_experience = {}
for _sec in sections:
    if _sec['id'] not in ('traits', 'passions', 'competences', 'competences_combat'):
        continue
    for _c in _sec['fields']:
        _i = _c['id']
        if _c.get('type') != 'number' or _i.startswith('experience_') or _i.startswith('traits_directed_'):
            continue
        _m = (re.match(r'^skills_(.+)_value$', _i) or re.match(r'^traits_(.+)$', _i) or re.match(r'^passions_(\w+?)_(\d+)_value$', _i))
        _cible = ('experience_honour' if _i == 'identity_honour'
                  else f'experience_skills_{_m.group(1)}' if _m and _i.startswith('skills_')
                  else f'experience_traits_{_m.group(1)}' if _m and _i.startswith('traits_')
                  else f'experience_passions_{_m.group(1)}_{_m.group(2)}' if _m and _i.startswith('passions_') else None)
        if _cible and _cible in _ids:
            _experience[_i] = _cible
PAIRES = [('chaste', 'lustful'), ('trusting', 'suspicious'), ('spiritual', 'worldly'), ('energetic', 'lazy'), ('generous', 'selfish'),
          ('honest', 'deceitful'), ('forgiving', 'vengeful'), ('just', 'arbitrary'), ('merciful', 'cruel'), ('modest', 'proud'),
          ('prudent', 'reckless'), ('temperate', 'indulgent'), ('valorous', 'cowardly')]
_opposes = {}
for _g, _d in PAIRES:
    _opposes[f'traits_{_g}'] = f'traits_{_d}'
    _opposes[f'traits_{_d}'] = f'traits_{_g}'
jet['pendragon']['experience'] = _experience
jet['pendragon']['passions'] = [i for i in _experience if i == 'identity_honour' or i.startswith('passions_')]
jet['pendragon']['opposes'] = _opposes
jet['pendragon']['gloire'] = 'identity_glory'
assert len(_experience) == 73, f'{len(_experience)} cases reliées, 73 attendues'
pilote['dice'] = {'defaultDice': '1d20', 'logic': 'highest', 'engine': 'standard'}

# ─── Combat et santé (p. 33, 137, 152, 189-192) ─────────────────────────────
combat = pilote['combat']
combat['defaultHealthType'] = 'hp'
combat['santeDeDepart'] = 'attributes_constitution + attributes_size'
combat['damageTypes'] = combat.pop('combat.damageTypes', None) or combat.get('damageTypes') or []
combat.pop('combat.santeDeDepart', None)
combat['statsToTrack'] = [
    {'fieldId': 'combat_current_hp', 'label': 'Points de vie', 'isMainHP': True, 'isResource': False, 'max': 'combat_max_hp'},
    {'fieldId': 'identity_honour', 'label': 'Honneur', 'isMainHP': False, 'isResource': True},
    {'fieldId': 'identity_glory', 'label': 'Gloire', 'isMainHP': False, 'isResource': True},
]
combat['blessuresPendragon'] = {
    'mecanique': 'pendragon',
    'cases': [f'wounds_{i}_value' for i in range(7)],
    'pointsDeVie': 'combat_current_hp', 'total': 'combat_max_hp', 'affaibli': 'combat_weakened',
    'blessureMajeure': 'combat_major_wound', 'constitution': 'attributes_constitution',
    'inconscience': 'combat_unconscious', 'aggravation': 'wounds_aggravation', 'guerison': 'combat_healing_rate',
}
pilote['ui_config']['gauges'] = [
    {'fieldId': 'combat_current_hp', 'label': 'Points de vie', 'color': '#b91c1c', 'style': 'bar'},
    {'fieldId': 'identity_honour', 'label': 'Honneur', 'color': '#1d4ed8', 'style': 'bar'},
]
pilote['tactical']['uniteDeDistance'] = 'mètres'
pilote['tactical']['ranges'] = {
    'melee': {'label': 'Mêlée (contact à arme longue)', 'maxUnits': 3, 'modifier': 0},
    'courte': {'label': 'Courte (jusqu’à 30 m)', 'maxUnits': 30, 'modifier': 0},
    'moyenne': {'label': 'Moyenne (31 à 100 m)', 'maxUnits': 100, 'modifier': -5},
    'longue': {'label': 'Longue (101 à 200 m)', 'maxUnits': 200, 'modifier': -10},
}
pilote['version'] = VERSION

# ─── Ce que le pilote lit doit exister ───────────────────────────────────────
ids = [c['id'] for s in sections for c in s['fields']]
doubles = sorted({i for i in ids if ids.count(i) > 1})
if doubles:
    sys.exit(f'Identifiants en double : {", ".join(doubles)}.')
champs = set(ids)
lus = (jet['pendragon']['caracteristiques'] + [g['fieldId'] for g in pilote['ui_config']['gauges']]
       + [s['fieldId'] for s in combat['statsToTrack']] + [s['max'] for s in combat['statsToTrack'] if s.get('max')]
       + [c['libelleSur'] for s in sections for c in s['fields'] if c.get('libelleSur')]
       + combat['blessuresPendragon']['cases']
       + list(jet['pendragon']['experience']) + list(jet['pendragon']['experience'].values())
       + list(jet['pendragon']['opposes']) + [jet['pendragon']['gloire']]
       + [v for k, v in combat['blessuresPendragon'].items() if k not in ('mecanique', 'cases')])
manquants = sorted({c for c in lus if c not in champs})
if manquants:
    sys.exit(f'Champs attendus absents de la fiche : {", ".join(manquants)}.')
oubliees = sorted({f['key'] for f in CHAMPS_HTML} - {c['fiche'] for c in correspondance} - set(ABSENTS))
if oubliees:
    sys.exit(f'Clés de la fiche HTML sans champ GM-OS : {", ".join(oubliees)}.')

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

if sortie_correspondance:
    os.makedirs(os.path.dirname(sortie_correspondance) or '.', exist_ok=True)
    with open(sortie_correspondance, 'w', encoding='utf-8', newline='\n') as f:
        json.dump({
            'version': 1,
            'gabaritDeLaFiche': 'pendragon-fr',
            'commentaire': (f"Correspondance entre la fiche GM-OS de Pendragon (pilote {VERSION}, outils/pendragon/finir_pendragon.py) "
                            "et le gabarit pendragon-fr livré par GM-OS Studio le 2026-12-02. Chaque champ GM-OS reprend la clé de "
                            "la fiche, les points remplacés par « _ » (la grammaire des formules de GM-OS ne lit pas les points). "
                            f"{len(correspondance)} des {len({f['key'] for f in CHAMPS_HTML})} clés sont reliées : seule l'image du blason "
                            "reste à la fiche HTML. L'Héritier, deux hotspots « yes »/« no », devient un choix Oui/Non."),
            'champs': correspondance,
            'absents': [{'fiche': cle, 'pourquoi': pourquoi} for cle, pourquoi in ABSENTS.items()],
        }, f, ensure_ascii=False, indent=2)
        f.write('\n')

print(f"Pilote {pilote['name']} {VERSION} : {len(champs)} champs en {len(sections)} sections, "
      f"{len(correspondance)} clés de la fiche → {sortie}")
