# Finit le pilote RuneQuest (livre de base français Deadcrows, 7e éd., et son errata) — 2026-10-30,
# Claude Code, à la demande de David (« tout, dans l'ordre A-B-C-D », avec le test de caractéristique,
# la table de résistance, l'augmentation et la localisation des coups). Pages imprimées : PDF − 1.
#
# Part de l'export forgé du 30/10 (RQ_driver_gmos_1793346684184) et garde l'identifiant du pilote et
# de son modèle de fiche : la réimportation se fait avec « Remplacer ».
#
# - `jet` : un d100 sous UNE aptitude — compétence, Rune, Passion, Réputation ou caractéristique
#   (`jet.runequest`, p. 141-143). Le pilote forgé ne rendait que réussite ou échec ; le livre a cinq
#   niveaux lus sur les chances modifiées, 1-5 réussit et 96-00 échoue toujours. Une caractéristique
#   se teste ×5 (×5 à ×0,5, p. 141) ou sur la table de résistance (p. 145) ;
# - la fiche : les sept caractéristiques ; les attributs (p. 54-57) ; les sept modificateurs de
#   catégorie (p. 57-60) ; les six Runes élémentaires et les cinq paires de Pouvoir et de Forme
#   (p. 45-49) ; six Passions nommées et la Réputation ; les compétences du livre par catégorie, à
#   leur valeur de base (p. 61) ; quatre armes de mêlée, deux à distance, le bouclier et les armes
#   naturelles ; les sept localisations, points de vie et armure (p. 55, 146) ; la magie et
#   l'équipement. Le pilote forgé portait sept catégories à la place des compétences, trois « affinités »
#   à la place des Runes, une seule valeur de PV localisés, et deux identifiants en double ;
# - combat : rang d'action de DEX + rang d'action de TAI, du plus bas au plus haut (p. 57 ; le rang de
#   l'arme s'ajoute à table) ; santé en points de vie totaux, le maximum sur la fiche (p. 55) ; les
#   Passions, la Réputation, les « affinités » et l'encombrement ne sont plus des jauges de ressource ;
# - portées : les catégories de poursuite du livre, de Côte à côte à Hors de portée (p. 152-153), sans
#   modificateur : la portée d'une arme à distance dépend de l'arme (p. 211-213) ;
# - les coups localisés (2.1.0, demandés par David le même jour, « tu ne joues pas la localisation des
#   dégâts dans Combat-OS ? ») : chaque zone reçoit ses dégâts (`degats_<zone>`, propres à GM-OS, la
#   feuille n'a pas de case pour eux) ; `combat.coupsLocalises` déclare la zone, son armure et ses
#   points de vie pour Combat-OS (armure retirée, membre plafonné au double, effets p. 146-148) ;
# - les dégâts et les rangs d'action (2.2.0, RQ-A3 et RQ-A4, demandés par David le 03/11/2026, « on va
#   faire RQ-A3 et RQ-A4 ») : `jet.runequest.armes` nomme, pour chaque arme de la feuille, son score,
#   son nom, ses dégâts, son RA et sa durabilité ; `bonusAuxDegats` et `con` pour les dégâts spéciaux
#   et la lacération (p. 199-204) ; `combat.initiative` passe en « rangs-d-action » et
#   `combat.rangsDAction` lit DEX, RA de DEX et RA de TAI (p. 192-195) ;
# - les attributs calculés, la magie et la progression (2.3.0, RQ-A5 et RQ-A6, demandés par David le
#   03/11/2026, « on va faire RQ-A5 et RQ-A6 ») : `jet.runequest.derives` nomme les caractéristiques, les
#   attributs, les zones et les modificateurs de catégorie (p. 54-59) ; `jet.runequest.magie`, les PM et,
#   par culte, sa réserve de points de Rune et sa Vénération (p. 54, 313-315) ; `jet.runequest.progression`,
#   les Runes et leurs paires, les Passions et le modificateur de chaque section (p. 228-236, 415) ;
# - le combat spirituel (2.4.0, registre § 315, demandé par David le 04/12/2026, « spécifie le combat
#   spirituel », puis « lance T1 ») : `combat.combatSpirituel` nomme la compétence, le POU, le CHA, les
#   PM et leur maximum, les dégâts saisis et la Danse spirituelle (p. 365-371) ; la fiche ne change pas ;
# - frapper un esprit et son butin (2.5.0, registre § 316, demandé par David le 04/12/2026, « Continue
#   Runequest », puis « lance T3 ») : `combat.combatSpirituel.sorts` nomme la Magie spirituelle où
#   s'ajoute le sort appris d'un esprit vaincu, `limite` sa limite (CHA) (p. 368) ; la fiche ne change pas ;
# - la saison, entre les aventures (2.6.0, registre § 320, demandée par David le 05/12/2026, « On va faire
#   saison », puis « lance T2 ») : `jet.runequest.saison` nomme d'un coup les champs des deux lots (D3) —
#   les lunars où se paie un entraînement (p. 417-418), et l'occupation, le niveau de vie, l'âge, le revenu
#   de base et la rançon que lira le Temps sacré (p. 420-427) ; la fiche ne change pas ;
# - les esprits du livre (2.7.0, registre § 325, demandés par David le 06/12/2026, « Esprits seulement »,
#   puis « Les désincarnés », « Moyenne, puis tirer », « Texte seulement », « Dans le pilote ») :
#   `combat.combatSpirituel.esprits` porte les douze esprits désincarnés du *Bestiaire de Glorantha* et la
#   table « Créer un esprit » (p. 164-187, lus en image), que « Faire paraître un esprit » propose ; les
#   moyennes se calculent sur les formules (une demi-unité se prend en bas, « 16–17 » → 16) ; la fiche ne
#   change pas ;
# - version 2.7.0.
#
# Usage : python -I -X utf8 outils/runequest/finir_runequest.py <export forgé> <sortie .gmos-driver>
# L'entrée peut être le dernier export de David (même identifiant) : ce qu'il a ajouté dans
# l'application (bannière, identité visuelle, 21/11) passe tel quel.
import json, os, sys, zipfile

entree, sortie = sys.argv[1:3]

with zipfile.ZipFile(entree) as z:
    manifeste = json.loads(z.read('manifest.json'))
    etat = json.loads(z.read('state.json'))

pilote = etat['gameDriver']
if pilote.get('corpusId') != 'runequest':
    sys.exit(f"Ce n'est pas le pilote RuneQuest : {pilote.get('name')!r}.")
if pilote.get('id') != 'custom-1793114851695' or etat['sheetTemplate'].get('id') != 'tpl-1793114851695':
    sys.exit("Identifiants inattendus : ce script finit l'export forgé du 30/10/2026.")


def texte(id, label):
    return {'id': id, 'label': label, 'type': 'text', 'defaultValue': ''}


def long(id, label):
    return {'id': id, 'label': label, 'type': 'textarea', 'defaultValue': ''}


def nombre(id, label, defaut=0, **plus):
    return {'id': id, 'label': label, 'type': 'number', 'defaultValue': defaut, **plus}


def nomme(id, label, defaut, combien=1):
    """Une compétence qui se précise — Monte (bison), Langue (tarshite) : le nom, puis le score."""
    champs = []
    for i in range(1, combien + 1):
        suffixe = f'_{i}' if combien > 1 else ''
        champs += [texte(f'{id}{suffixe}_nom', f'{label}{f" {i}" if combien > 1 else ""} — précision'),
                   nombre(f'{id}{suffixe}', label, defaut, libelleSur=f'{id}{suffixe}_nom')]
    return champs


def competences(*liste):
    return [nombre(id, label, defaut) for id, label, defaut in liste]


def precise(id, label, defaut):
    """Une compétence qu'on peut préciser sans qu'elle disparaisse du menu : Musique (flûte)."""
    return [texte(f'{id}_nom', f'{label} — précision'), nombre(id, label, defaut)]


# Les valeurs de base des compétences (p. 61). Esquive vaut DEX×2 et Saut DEX×3 : 20 et 30 à DEX 10.
agilite = competences(
    ('canotage', 'Canotage', 5), ('conduite_de_char', 'Conduite de char', 5), ('escalade', 'Escalade', 40),
    ('esquive', 'Esquive', 20), ('nage', 'Nage', 15), ('saut', 'Saut', 30),
) + nomme('monte', 'Monte', 5)
communication = competences(
    ('art', 'Art', 5), ('baratin', 'Baratin', 5), ('chant', 'Chant', 10), ('charme', 'Charme', 15),
    ('comedie', 'Comédie', 5), ('danse', 'Danse', 10), ('deguisement', 'Déguisement', 5),
    ('eloquence', 'Éloquence', 10), ('intimidation', 'Intimidation', 15), ('intrigue', 'Intrigue', 5),
    ('marchandage', 'Marchandage', 5), ('langue_natale', 'Langue natale', 50),
) + nomme('langue_etrangere', 'Langue étrangère', 0, 2)
connaissances = competences(
    ('agriculture', 'Agriculture', 10), ('alchimie', 'Alchimie', 0), ('bataille', 'Bataille', 10),
    ('bureaucratie', 'Bureaucratie', 0), ('connaissance_animaux', 'Connaissance des animaux', 5),
    ('connaissance_cieux', 'Connaissance des cieux', 5), ('connaissance_mineraux', 'Connaissance des minéraux', 5),
    ('connaissance_plantes', 'Connaissance des plantes', 5), ('connaissance_races_ainees', 'Connaissance des Races aînées', 5),
    ('connaissance_region', 'Connaissance de la région (locale)', 30), ('coutumes', 'Coutumes (locales)', 25),
    ('elevage', 'Élevage', 5), ('evaluation', 'Évaluation', 10), ('intendance', 'Intendance', 10), ('jeu', 'Jeu', 15),
    ('mort_paisible', 'Mort paisible', 10), ('navigation', 'Navigation', 0), ('premiers_soins', 'Premiers soins', 10),
    ('recherche_bibliotheque', 'Recherche en bibliothèque', 0), ('survie', 'Survie', 15),
    ('traitement_maladies', 'Traitement des maladies', 5), ('traitement_poison', 'Traitement du poison', 5),
) + nomme('connaissance_culte', 'Connaissance du culte', 5) + nomme('connaissance_culte_2', 'Connaissance du culte', 5) \
  + nomme('connaissance_region_autre', 'Connaissance de la région (autre)', 0) \
  + nomme('connaissance_region_autre_2', 'Connaissance de la région (autre)', 0) + nomme('coutumes_autres', 'Coutumes', 0) \
  + competences(('lecture_ecriture', 'Lecture/Écriture', 0)) + nomme('lecture_ecriture_2', 'Lecture/Écriture (autre)', 0)
magie = competences(
    ('appreter_le_corps', 'Apprêter le corps', 10), ('combat_spirituel', 'Combat spirituel', 20),
    ('comprehension_troupeaux', 'Compréhension des troupeaux', 0), ('connaissance_esprits', 'Connaissance des esprits', 0),
    ('danse_spirituelle', 'Danse spirituelle', 0), ('detection_assassin', "Détection d'assassin", 0),
    ('detection_chaos', 'Détection du Chaos', 0), ('meditation', 'Méditation', 0), ('voyage_spirituel', 'Voyage spirituel', 10),
) + nomme('veneration', 'Vénération', 5) + nomme('veneration_2', 'Vénération', 5)
manipulation = competences(
    ('dissimulation', 'Dissimulation', 5), ('escamotage', 'Escamotage', 5), ('invention', 'Invention', 5),
) + precise('musique', 'Musique', 5) + nomme('artisanat', 'Artisanat', 10, 2)
perception = competences(
    ('ecoute', 'Écoute', 25), ('empathie', 'Empathie (propre espèce)', 20), ('observation', 'Observation', 25),
    ('pistage', 'Pistage', 5), ('recherche', 'Recherche', 25),
) + nomme('empathie', 'Empathie (autre espèce)', 0, 2)
discretion = competences(('camouflage', 'Camouflage', 10), ('deplacement_silencieux', 'Déplacement silencieux', 10))

autres = []
for i in range(1, 4):
    autres += nomme(f'autre_competence_{i}', 'Autre compétence', 0)

# Les armes en main : le nom, le score (lancé), puis ce qui se lit à table sans se lancer — dégâts,
# rang d'action, ENC, durabilité, portée et cadence —, comme la feuille du livre les imprime.
armes = []
for prefixe, label, combien in (('arme', 'Arme de mêlée', 4), ('tir', 'Arme à distance', 3), ('bouclier', 'Bouclier', 1)):
    for i in range(1, combien + 1):
        id = f'{prefixe}{i}' if combien > 1 else prefixe
        nom = f'{label} {i}' if combien > 1 else label
        armes += [texte(f'{id}_nom', f'{nom} — nom'), nombre(id, nom, libelleSur=f'{id}_nom'),
                  texte(f'{id}_degats', f'{nom} — dégâts'), nombre(f'{id}_ra', f"{nom} — rang d'action")]
        if prefixe == 'bouclier':
            armes.append(nombre('bouclier_pv', 'Bouclier — points de vie'))
            continue
        armes += [nombre(f'{id}_enc', f'{nom} — ENC'), nombre(f'{id}_durabilite', f'{nom} — durabilité')]
        if prefixe == 'tir':
            armes += [texte(f'{id}_portee', f'{nom} — portée'), texte(f'{id}_cadence', f'{nom} — cadence')]

# Les compétences d'armes, à leur valeur de base (p. 61), comme la feuille du livre les liste.
competences_armes = competences(
    ('dague', 'Dague', 15), ('epee_courte', 'Épée courte', 10), ('epee_large', 'Épée large', 10),
    ('hache_1m', 'Hache à 1 main', 10), ('hache_2m', 'Hache à 2 mains', 5), ('kopis', 'Kopis', 10),
    ('lance_1m', 'Lance à 1 main', 5), ('lance_2m', 'Lance à 2 mains', 15), ('masse_1m', 'Masse à 1 main', 15),
    ('rapiere', 'Rapière', 5), ('sarisse', 'Sarisse', 15),
)
for i in range(1, 4):
    competences_armes += nomme(f'autre_melee_{i}', 'Autre arme de mêlée', 0)
competences_armes += competences(
    ('arc_composite', 'Arc composite', 5), ('arc_court', 'Arc court', 5), ('dague_lancer', 'Dague de lancer', 5),
    ('fronde', 'Fronde', 5), ('hache_lancer', 'Hache de lancer', 10), ('javelot', 'Javelot', 10), ('perche_lasso', 'Perche-lasso', 5),
)
for i in range(1, 3):
    competences_armes += nomme(f'autre_distance_{i}', 'Autre arme à distance', 0)
competences_armes += competences(('petit_bouclier', 'Petit bouclier', 15), ('bouclier_moyen', 'Bouclier moyen', 15),
                                 ('grand_bouclier', 'Grand bouclier', 15))
competences_armes += nomme('autre_bouclier', 'Autre bouclier', 0)
competences_armes += competences(('poing', 'Poing', 25), ('agripper', 'Agripper', 25), ('coup_de_pied', 'Coup de pied', 15))
for i in range(1, 3):
    competences_armes += nomme(f'arme_naturelle_{i}', 'Arme naturelle', 0)

LOCALISATIONS = [('jambe_droite', 'Jambe droite', 4), ('jambe_gauche', 'Jambe gauche', 4), ('abdomen', 'Abdomen', 4),
                 ('poitrine', 'Poitrine', 5), ('bras_droit', 'Bras droit', 3), ('bras_gauche', 'Bras gauche', 3), ('tete', 'Tête', 4)]
localisations = []
for cle, label, pv in LOCALISATIONS:  # Les PV d'un aventurier de 12 PV (p. 55).
    localisations += [nombre(f'pv_{cle}', f'{label} — points de vie', pv), nombre(f'pa_{cle}', f'{label} — armure'),
                      nombre(f'degats_{cle}', f'{label} — dégâts reçus', 0)]

CARACTERISTIQUES = [('for', 'Force (FOR)'), ('con', 'Constitution (CON)'), ('tai', 'Taille (TAI)'), ('dex', 'Dextérité (DEX)'),
                    ('int', 'Intelligence (INT)'), ('pou', 'Pouvoir (POU)'), ('cha', 'Charisme (CHA)')]

# L'Honneur a sa ligne sur la feuille ; les sept autres Passions ont leur nature et leur sujet.
passions = [nombre('passion_honneur', 'Honneur', 0)]
for i in range(1, 8):
    passions += [texte(f'passion{i}_nom', f'Passion {i} — nature'), texte(f'passion{i}_sujet', f'Passion {i} — sujet'),
                 nombre(f'passion{i}', f'Passion {i}', 60, libelleSur=f'passion{i}_nom')]
passions.append(nombre('reputation', 'Réputation', 0))

SECTIONS_DE_COMPETENCES = [
    ('competences_agilite', 'Compétences — Agilité', agilite),
    ('competences_communication', 'Compétences — Communication', communication),
    ('competences_connaissances', 'Compétences — Connaissances', connaissances),
    ('competences_magie', 'Compétences — Magie', magie),
    ('competences_manipulation', 'Compétences — Manipulation', manipulation),
    ('competences_perception', 'Compétences — Perception', perception),
    ('competences_discretion', 'Compétences — Discrétion', discretion),
    ('competences_autres', 'Autres compétences', autres),
    ('competences_armes', "Compétences d'armes", competences_armes),
    ('armes', 'Armes et boucliers', armes),
]

etat['sheetTemplate']['sections'] = [
    {'id': 'identite', 'label': 'Identité', 'fields': [
        texte('nom', 'Nom'), texte('joueur', 'Joueur'), texte('patrie', 'Patrie'), texte('tribu', 'Tribu'),
        texte('clan_tribu', 'Clan'), texte('occupation', 'Occupation'), texte('niveau_de_vie', 'Niveau de vie'),
        texte('genre', 'Genre'), texte('annee_naissance', 'Né·e en'), nombre('age', 'Âge', 21), texte('campagne', 'Campagne'),
        nombre('rancon', 'Rançon (lunars)'), nombre('revenu_de_base', 'Revenu de base (lunars)'),
        texte('langue_natale_nom', 'Langue natale — précision'),
    ]},
    {'id': 'cultes', 'label': 'Cultes', 'fields': [
        texte('culte', 'Culte'), texte('culte_rang', 'Culte — rang'), nombre('pr_max', 'Points de Rune maximum'),
        texte('culte_2', 'Culte 2'), texte('culte_2_rang', 'Culte 2 — rang'), nombre('pr_max_2', 'Culte 2 — points de Rune maximum'),
        texte('culte_associe', 'Sous-culte ou culte associé'),
    ]},
    {'id': 'caracteristiques', 'label': 'Caractéristiques', 'fields': [nombre(id, label, 10) for id, label in CARACTERISTIQUES]},
    {'id': 'attributs', 'label': 'Attributs', 'fields': [
        nombre('pv_max', 'Points de vie maximum', 12), nombre('pm_max', 'Points de magie maximum (POU)', 10),
        texte('bonus_degats', 'Bonus aux dégâts'),
        texte('degats_spirituels', 'Dégâts de combat spirituel'), nombre('vitesse_guerison', 'Vitesse de guérison', 2),
        nombre('enc_max', 'ENC maximum', 10), nombre('ra_dex', "Rang d'action de DEX", 3), nombre('ra_tai', "Rang d'action de TAI", 2),
        nombre('deplacement', 'Déplacement (DÉP de 3 m)', 8),
    ]},
    {'id': 'modificateurs', 'label': 'Modificateurs de catégorie', 'fields': [
        nombre(f'mod_{c}', label) for c, label in (
            ('agilite', 'Agilité'), ('communication', 'Communication'), ('connaissances', 'Connaissances'), ('magie', 'Magie'),
            ('manipulation', 'Manipulation'), ('perception', 'Perception'), ('discretion', 'Discrétion'),
            ('armes_melee', 'Armes de mêlée'), ('armes_distance', 'Armes à distance'), ('boucliers', 'Boucliers'),
            ('armes_naturelles', 'Armes naturelles'))
    ]},
    {'id': 'runes_elementaires', 'label': 'Runes élémentaires', 'fields': [
        nombre(f'rune_{c}', label, max=100) for c, label in (
            ('tenebres', 'Ténèbres'), ('eau', 'Eau'), ('terre', 'Terre'), ('feu_ciel', 'Feu/Ciel'), ('air', 'Air'), ('lune', 'Lune'))
    ]},
    # Chaque paire totalise 100 % ; 50/50 au départ, sauf les deux affinités choisies (75/25, p. 49).
    {'id': 'runes_pouvoir', 'label': 'Runes de Pouvoir et de Forme', 'fields': [
        nombre(f'rune_{c}', label, 50, max=100) for c, label in (
            ('fertilite', 'Fertilité'), ('mort', 'Mort'), ('harmonie', 'Harmonie'), ('desordre', 'Désordre'),
            ('stase', 'Stase'), ('mouvement', 'Mouvement'), ('verite', 'Vérité'), ('illusion', 'Illusion'),
            ('homme', 'Homme'), ('bete', 'Bête'))
    ]},
    {'id': 'passions_reputation', 'label': 'Passions et Réputation', 'fields': passions},
    *({'id': id, 'label': label, 'fields': champs} for id, label, champs in SECTIONS_DE_COMPETENCES),
    {'id': 'localisations', 'label': 'Localisations', 'fields': localisations},
    {'id': 'jauges', 'label': 'Points de vie, de magie et de Rune', 'fields': [
        nombre('points_de_vie', 'Points de vie', 12, maxSur='pv_max'), nombre('points_de_magie', 'Points de magie', 10, maxSur='pm_max'),
        nombre('points_de_rune', 'Points de Rune', 0, maxSur='pr_max'),
        nombre('points_de_rune_2', 'Points de Rune (culte 2)', 0, maxSur='pr_max_2'), nombre('enc_porte', 'ENC porté'),
    ]},
    {'id': 'magie_equipement', 'label': 'Magie et équipement', 'fields': [
        long('sorts_spirituels', 'Magie spirituelle'), long('sorts_runiques', 'Magie runique'), long('sorcellerie', 'Sorcellerie'),
        long('esprits_lies', 'Esprits liés et objets magiques'), nombre('limite_magie_spirituelle', 'Magie spirituelle — limite (CHA)'),
        nombre('int_libre', 'INT libre'), texte('notes_combat_spirituel', 'Notes de combat spirituel'), long('notes_magie', 'Notes de magie'),
        long('possessions', 'Possessions'), nombre('richesse_roues', 'Roues'), nombre('richesse_lunars', 'Lunars'),
        nombre('richesse_clacks', 'Clacks'), nombre('richesse_bolgs', 'Bolgs'), nombre('richesse_biens', 'Biens (lunars)'),
    ]},
    {'id': 'notes', 'label': 'Notes', 'fields': [long('notes', 'Notes'), long('notes_combat', 'Notes de combat')]},
]

caracteristiques = [id for id, _ in CARACTERISTIQUES]
jet = pilote['jet']
for retire in ('difficulte', 'modificateurDuSeuil', 'critique', 'complication', 'cible'):
    jet.pop(retire, None)
jet['seuil'] = [{
    'id': 'aptitude', 'label': 'Aptitude', 'sectionId': 'competences_agilite',
    'sectionsSupplementaires': [id for id, _, _ in SECTIONS_DE_COMPETENCES[1:]]
        + ['runes_elementaires', 'runes_pouvoir', 'passions_reputation', 'caracteristiques'],
    # Ce qui nomme ou décrit une arme ou une compétence se lit, ne se lance pas.
    'motif': '^(?!.*_(nom|sujet|degats|ra|enc|durabilite|portee|cadence|pv)$)',
}]
jet['reserve'] = {'base': 1, 'max': 1, 'faces': 100}
jet['sens'] = 'sous-ou-egal'
jet['runequest'] = {
    'caracteristiques': caracteristiques,
    'localisations': {cle.replace('_', '-'): f'pv_{cle}' for cle, _, _ in LOCALISATIONS},
    # Les armes de la feuille (RQ-A3) : le RA noté est un total (DEX + TAI + allonge, p. 192 ; Vasana p. 85).
    'armes': [
        {'score': f'{prefixe}{i}', 'nom': f'{prefixe}{i}_nom', 'degats': f'{prefixe}{i}_degats', 'ra': f'{prefixe}{i}_ra',
         'durabilite': f'{prefixe}{i}_durabilite', 'genre': genre}
        for prefixe, genre, combien in (('arme', 'melee', 4), ('tir', 'distance', 3)) for i in range(1, combien + 1)
    ] + [{'score': 'bouclier', 'nom': 'bouclier_nom', 'degats': 'bouclier_degats', 'ra': 'bouclier_ra',
          'durabilite': 'bouclier_pv', 'genre': 'bouclier'}],
    'bonusAuxDegats': 'bonus_degats',
    'con': 'con',
    # Les attributs calculés (2.3.0, RQ-A5) : tables p. 54-59 ; les dégâts des zones ne bougent pas.
    'derives': {
        'caracteristiques': {id: id for id in caracteristiques},
        'pvMax': 'pv_max', 'pv': 'points_de_vie', 'pmMax': 'pm_max', 'pm': 'points_de_magie',
        'bonusAuxDegats': 'bonus_degats', 'degatsSpirituels': 'degats_spirituels', 'vitesseGuerison': 'vitesse_guerison',
        'encMax': 'enc_max', 'raDex': 'ra_dex', 'raTai': 'ra_tai',
        'zones': {cle.replace('_', '-'): f'pv_{cle}' for cle, _, _ in LOCALISATIONS},
        'modificateurs': {c: f'mod_{c}' for c in ('agilite', 'communication', 'connaissances', 'magie', 'manipulation', 'perception', 'discretion')},
        # La feuille imprime ces modificateurs à part ; le livre range toutes les armes en Manipulation (p. 59).
        'modificateursDArmes': [{'champ': f'mod_{c}', 'libelle': label} for c, label in (
            ('armes_melee', 'Armes de mêlée'), ('armes_distance', 'Armes à distance'), ('boucliers', 'Boucliers'),
            ('armes_naturelles', 'Armes naturelles'))],
    },
    # La magie (2.3.0, RQ-A6) : PM, POU, et pour chaque culte sa réserve de PR et sa Vénération (p. 54, 313-315).
    'magie': {
        'pm': 'points_de_magie', 'pmMax': 'pm_max', 'pou': 'pou',
        'cultes': [
            {'nom': 'culte', 'rang': 'culte_rang', 'pr': 'points_de_rune', 'prMax': 'pr_max', 'veneration': 'veneration'},
            {'nom': 'culte_2', 'rang': 'culte_2_rang', 'pr': 'points_de_rune_2', 'prMax': 'pr_max_2', 'veneration': 'veneration_2'},
        ],
    },
    # L'inspiration et l'expérience (2.3.0, RQ-A6) : Runes, paires opposées, Passions, catégories (p. 228-236, 415).
    'progression': {
        'runes': [f'rune_{c}' for c in ('tenebres', 'eau', 'terre', 'feu_ciel', 'air', 'lune', 'fertilite', 'mort', 'harmonie',
                                         'desordre', 'stase', 'mouvement', 'verite', 'illusion', 'homme', 'bete')],
        'opposees': [[f'rune_{a}', f'rune_{b}'] for a, b in (('fertilite', 'mort'), ('harmonie', 'desordre'), ('stase', 'mouvement'),
                                                              ('verite', 'illusion'), ('homme', 'bete'))],
        'passions': ['passion_honneur'] + [f'passion{i}' for i in range(1, 8)],
        # Les armes sont des compétences de Manipulation (p. 59).
        'categories': {f'competences_{c}': f'mod_{c}' for c in ('agilite', 'communication', 'connaissances', 'magie', 'manipulation',
                                                                  'perception', 'discretion')}
            | {'competences_armes': 'mod_manipulation', 'armes': 'mod_manipulation'},
    },
    # La saison (2.6.0, § 320) : les lunars de l'entraînement ; le reste pour le Temps sacré (p. 417-427).
    'saison': {
        'richesse': 'richesse_lunars', 'occupation': 'occupation', 'niveauDeVie': 'niveau_de_vie', 'age': 'age',
        'revenuDeBase': 'revenu_de_base', 'rancon': 'rancon',
    },
}

pilote['tactical']['ranges'] = {
    'contact': {'label': 'Côte à côte', 'maxUnits': 2, 'modifier': 0},
    'courte': {'label': 'Deux longueurs', 'maxUnits': 50, 'modifier': 0},
    'moyenne': {'label': 'Proche (50 à 100 m)', 'maxUnits': 100, 'modifier': 0},
    'longue': {'label': 'En vue (100 à 500 m)', 'maxUnits': 500, 'modifier': 0},
    'extreme': {'label': 'Hors de portée (plus de 500 m)', 'maxUnits': 1000, 'modifier': 0},
}

combat = pilote['combat']
combat['initiativeFormula'] = 'ra_dex + ra_tai'
combat['initiativeSort'] = 'asc'
# Le rang d'action selon l'action (RQ-A4) : arme, tir ou sort, délais, limite de 12 (p. 192-195, 386).
combat['initiative'] = {'mode': 'rangs-d-action'}
combat['rangsDAction'] = {'mecanique': 'runequest', 'dex': 'dex', 'raDex': 'ra_dex', 'raTai': 'ra_tai'}
combat['defaultHealthType'] = 'hp'
combat['santeDeDepart'] = 'pv_max'
combat['damageTypes'] = ['empalement', 'lacération', 'écrasement']
# Les coups localisés de Combat-OS (p. 146-148) : la zone, son armure, ses dégâts reçus.
combat['coupsLocalises'] = {
    'mecanique': 'runequest',
    'zones': {cle.replace('_', '-'): {'pv': f'pv_{cle}', 'armure': f'pa_{cle}', 'degats': f'degats_{cle}'} for cle, _, _ in LOCALISATIONS},
}
# Le combat spirituel (2.4.0, p. 365-371) : l'opposition au RA 12, les dégâts POU + CHA retirés des PM.
combat['combatSpirituel'] = {
    'mecanique': 'runequest', 'competence': 'combat_spirituel', 'pou': 'pou', 'cha': 'cha',
    'pm': 'points_de_magie', 'pmMax': 'pm_max', 'degats': 'degats_spirituels', 'danse': 'danse_spirituelle',
    # 2.5.0 (§ 316, p. 368) : le sort appris de l'esprit vaincu s'ajoute ici, sous la limite du CHA.
    'sorts': 'sorts_spirituels', 'limite': 'limite_magie_spirituelle',
}
# Les esprits du livre (2.7.0, § 325) : *Bestiaire de Glorantha*, « Les esprits », p. 164-187, lus en
# image le 06/12/2026. Les esprits incarnés (p. 169), le spectre et l'âme tourbillonnante sont hors champ.
def v(formule, moyenne=None):
    """Une valeur du livre : la formule et sa moyenne (demi-unité prise en bas), sauf moyenne imprimée."""
    if moyenne is None:
        total, reste = 0.0, formule.upper().replace(' ', '')
        for terme in reste.split('+'):
            if 'D' in terme:
                n, f = terme.split('D')
                total += int(n or 1) * (int(f) + 1) / 2
            else:
                total += int(terme)
        moyenne = int(total)
    return {'formule': formule, 'moyenne': moyenne}

# La table « Créer un esprit » (p. 165) : D100 → POU / CHA.
TABLE_P165 = [((1, 10), '1D6', '1D3'), ((11, 20), '2D6', '1D6'), ((21, 35), '3D6', '2D6'), ((36, 75), '3D6+6', '3D6'),
              ((76, 90), '4D6+6', '3D6+3'), ((91, 95), '5D6+6', '3D6+6'), ((96, 96), '6D6+6', '3D6+6'),
              ((97, 97), '7D6+6', '3D6+6'), ((98, 98), '8D6+6', '3D6+6'), ((99, 99), '9D6+6', '4D6+6'),
              ((100, 100), '10D6+6', '4D6+6')]
def puissance(pou, cha, de=None):
    return {'groupe': 'Puissance', 'nom': f'POU {pou}, CHA {cha}', 'pou': v(pou), 'cha': v(cha), **({'de': list(de)} if de else {})}

ESPECES = [  # p. 168 : « Ce ne sont que des exemples. »
    ('Amphibien', 'grenouille, triton', 'Détecter l’ennemi, Glue'),
    ('Arthropode', 'scolopendre, araignée, scorpion', 'Coordination, Enchantement de lien d’esprit'),
    ('Céphalopode', 'pieuvre, poulpe', 'Mur de ténèbres'),
    ('Crustacé', 'homard, crabe, bernache', 'Protection'),
    ('Insecte, carnivore', 'scarabée gardien, mante religieuse, guêpe', 'Disruption, Mobilité'),
    ('Insecte, herbivore', 'sauterelle, abeille, cafard', 'Coordination, Mobilité'),
    ('Invertébré', 'palourde, ver, méduse', 'Seconde vue'),
    ('Mammifère, grand carnivore', 'lion, ours, félin à dents-de-sabre', 'Démoralisation, Force, Main de fer'),
    ('Mammifère, grand herbivore', 'cheval, bison, cerf', 'Détecter l’ennemi, Mobilité, Vigueur'),
    ('Mammifère, petit carnivore', 'belette, musaraigne, chauve-souris', 'Main de fer, Mobilité'),
    ('Mammifère, petit herbivore', 'lapin, rat, marmouset', 'Détecter l’ennemi, Silence'),
    ('Oiseau, aquatique', 'canard, mouette, héron', 'Détecter l’ennemi, Mobilité'),
    ('Oiseau, carnivore', 'faucon, corbeau, hibou, vautour', 'Démoralisation, Longue vue, Mobilité'),
    ('Oiseau, herbivore', 'colombe, coq, oiseau chanteur', 'Distorsion, Glamour'),
    ('Oiseau, incapable de voler', 'manchot, autruche, semi-oiseau', 'Main de fer, Mobilité'),
    ('Poisson, grand carnivore', 'requin, mérou, brochet', 'Démoralisation, Force, Ralentissement'),
    ('Poisson, grand pâturage', 'raie, poisson lune, carpe', 'Mobilité, Soins'),
    ('Poisson, petit', 'truite, limande, piranha', 'Coordination, Distorsion, Yeux de la rivière'),
    ('Reptile, carnivore', 'alligator, tortue serpentine', 'Démoralisation, Protection'),
    ('Reptile, herbivore', 'tortue, iguane marin', 'Contremagie, Protection'),
    ('Serpent', '', 'Glamour, Ralentissement, Soins, Vigueur'),
]
TAILLES_DU_WYTER = [  # p. 185
    ('Sanctuaire, famille élargie ou vexille (50–100 membres)', '4D6+6', '3D6'),
    ('Autel, village ou compagnie (100–250 membres)', '5D6+6', '3D6'),
    ('Temple mineur, clan ou régiment (250–1 000 membres)', '6D6+6', '4D6'),
    ('Temple majeur, petite tribu, grande ville (1 000–3 000 membres)', '7D6+6', '3D6+6'),
    ('Temple majeur, grande tribu, cité (3 000–7 000 membres)', '8D6+6', '5D6'),
    ('Grand temple ou grande cité (7 000+ membres)', '9D6+6', '4D6+6'),
    ('Grand temple ou métropole (15 000+ membres)', '10D6+6', '6D6'),
]
DIT_DES_SOINS = 'Combat spirituel 75 % (p. 169).'
combat['combatSpirituel']['esprits'] = [
    {'id': 'table', 'nom': 'Esprit', 'page': 165, 'competence': 'pou×5',
     'aptitudes': 'Table « Créer un esprit » : gardiens, genius loci et esprits sur mesure (p. 164-165, 181). '
                  'La compétence « dépend généralement de son type » ; en cas de doute, POU × 5 %.',
     'variantes': [puissance(pou, cha, de) for de, pou, cha in TABLE_P165]},
    {'id': 'animal', 'nom': 'Esprit animal', 'page': 168, 'int': v('3D6', 11), 'competence': 'pou×5',
     'aptitudes': 'Possède un hôte, souvent un animal de son espèce ; change en cet animal l’hôte qu’il possède, '
                  'jusqu’à ce qu’il soit expulsé. Magie spirituelle : son CHA en sorts — ceux de l’espèce ne sont '
                  '« que des exemples ». Déplacement égal au POU.',
     'variantes': [{'groupe': 'Espèce', 'nom': nom, 'sorts': sorts, 'dansLeNom': True,
                    **({'aptitudes': f'Par exemple : {ex}.'} if ex else {})} for nom, ex, sorts in ESPECES]
                  + [puissance(pou, cha) for _, pou, cha in TABLE_P165[:3]]
                  + [{'groupe': 'Puissance', 'nom': 'POU 4D6, CHA 3D6+3', 'pou': v('4D6'), 'cha': v('3D6+3')}]},
    {'id': 'maladie', 'nom': 'Esprit de maladie', 'page': 169, 'pou': v('3D6+6'), 'cha': v('3D6'), 'competence': 75,
     'deduit': ['cha'],
     'aptitudes': 'Infecte sa victime à la première attaque réussie en combat spirituel. Vaincu, la victime lui '
                  'vole 1D3 POU et est immunisée contre cette maladie pendant un an.'},
    {'id': 'soins', 'nom': 'Esprit de soins', 'page': 169, 'pou': v('3D6+6'), 'cha': v('3D6'), 'competence': 75,
     'deduit': ['cha'],
     'aptitudes': 'Engage la maladie d’un malade en combat spirituel ; la force de la maladie est le POU de la victime.'},
    {'id': 'cheval-des-rivieres', 'nom': 'Cheval des rivières', 'page': 176, 'pou': v('4D6+6'), 'cha': v('2D6+14'),
     'int': v('3D6+6'), 'competence': 80,
     'aptitudes': 'Dégâts spirituels 2D6+3 (le livre, et non la table POU + CHA). Passe d’une source à l’autre, '
                  'même menacé. Eau 90 %.'},
    {'id': 'vegetal', 'nom': 'Esprit végétal', 'page': 180, 'competence': 'pou×5',
     'aptitudes': 'INT 3D6 à 4D6 (11–14). Magie spirituelle : son CHA parmi Confusion, Contremagie, Détecter la vie, '
                  'Dissipation de la magie, Écran spirituel, Force, Protection, Soins. Soins ; magie runique '
                  '(Aldrya ou Flamal) ; malveillant : Folie ou Mort lente (p. 180-181).',
     'variantes': [puissance(pou, cha) for _, pou, cha in TABLE_P165[:6]]},
    {'id': 'nature', 'nom': 'Esprit de la nature', 'page': 181, 'pou': v('3D6+6'), 'cha': v('3D6'), 'int': v('3D6'),
     'competence': 75,
     'aptitudes': 'Magie spirituelle : son CHA parmi Contremagie, Démoralisation, Dissipation, Écran spirituel, '
                  'Embrasement, Mobilité, Réparation, Seconde vue, Soins. Magie runique (Bénir les récoltes, '
                  'Divination), Mort lente, Soins. Le livre imprime « PM 10–11 » ; ici PM = POU (livre de base, p. 365).'},
    {'id': 'fantome', 'nom': 'Fantôme', 'page': 182, 'pou': v('4D6'), 'cha': v('3D6'), 'int': v('2D6+6'), 'competence': 70,
     'aptitudes': 'Lié à son site. Possède l’ennemi réduit à 0 PM. Sorts de tout type, au choix de la meneuse.'},
    {'id': 'nymphe', 'nom': 'Nymphe', 'page': 182, 'pou': v('2D6+18'), 'cha': v('2D6+12'), 'int': v('3D6+6'),
     'competence': 115, 'sorts': 'Confusion, Coordination, Distorsion, Enchantement de lien, Extinction, Soins',
     'aptitudes': '« Peut engager un combat spirituel lorsqu’elle est désincarnée. » 1D20 points de Rune ; '
                  'Commander (1 PM). Naïade, oréade, femme sauvage.'},
    {'id': 'wyter', 'nom': 'Wyter', 'page': 184, 'competence': 'pou×5', 'deduit': ['competence'],
     'aptitudes': 'Lié à sa communauté et à son prêtre ; lance les sorts connus de son prêtre, ses chances de '
                  'réussite égales à son CHA × 5 ; paie en POU ses sorts runiques et ses aptitudes (p. 184-185).',
     'variantes': [{'groupe': 'Taille', 'nom': nom, 'pou': v(pou), 'cha': v(cha)} for nom, pou, cha in TAILLES_DU_WYTER]},
    {'id': 'celle-qui-frappe-de-loin', 'nom': 'Celle qui frappe de loin', 'page': 185, 'pou': v('31'), 'cha': v('17'),
     'int': v('17'), 'competence': 155,
     'aptitudes': 'Wyter d’une Classe mineure du Collège de magie lunar. Attaque à la fois en combat spirituel et '
                  'comme une grande lune ; 16 points de Rune ; lance les sorts de sa prêtresse en payant en POU. '
                  'Son POU suit le cycle lunaire.',
     'variantes': [{'groupe': 'Phase de la lune', 'nom': nom, 'pou': v(pou)}
                   for nom, pou in (('Pleine lune', '46'), ('Demi-lune', '31'), ('Lune croissante', '24'),
                                    ('Lune descendante ou noire', '15'))]},
    {'id': 'fille-serpent', 'nom': 'Fille-serpent', 'page': 185, 'pou': v('6D6+6'), 'cha': v('3D6+8'), 'int': v('2D6+6'),
     'competence': 135,
     'aptitudes': 'Désincarnée dans toute l’enceinte de son temple. Magie spirituelle : son CHA ; 4D6 points de Rune '
                  'd’Ernalda ; Danse 120 % (p. 185-186). Le livre imprime une moyenne de CHA « 16–17 » pour 3D6+8 '
                  '(18,5) : la formule est gardée.'},
    {'id': 'kogui', 'nom': 'Kogui', 'page': 186, 'pou': v('23'), 'cha': v('11'), 'int': v('13'), 'competence': 90,
     'sorts': 'Confusion, Mobilité, Soins 6',
     'aptitudes': 'Esprit gardien de Valwapiti, en Sartar ; se manifeste en wapiti. 10 points de Rune ; '
                  'Détecter les intrus 100 % (p. 186-187).'},
]
combat['statsToTrack'] = [
    {'fieldId': 'points_de_vie', 'label': 'Points de vie', 'isMainHP': True, 'isResource': True, 'max': 'pv_max'},
    {'fieldId': 'points_de_magie', 'label': 'Points de magie (PM)', 'isMainHP': False, 'isResource': True, 'max': 'pm_max'},
    {'fieldId': 'points_de_rune', 'label': 'Points de Rune (PR)', 'isMainHP': False, 'isResource': True, 'max': 'pr_max'},
    {'fieldId': 'points_de_rune_2', 'label': 'Points de Rune (culte 2)', 'isMainHP': False, 'isResource': True, 'max': 'pr_max_2'},
]
pilote['ui_config']['gauges'] = [
    {'fieldId': 'points_de_vie', 'label': 'Points de vie', 'color': '#ef4444', 'style': 'bar'},
    {'fieldId': 'points_de_magie', 'label': 'Points de magie (PM)', 'color': '#3b82f6', 'style': 'bar'},
    {'fieldId': 'points_de_rune', 'label': 'Points de Rune (PR)', 'color': '#a855f7', 'style': 'bar'},
]
pilote['version'] = '2.7.0'

ids = [f['id'] for s in etat['sheetTemplate']['sections'] for f in s['fields']]
doublons = sorted({i for i in ids if ids.count(i) > 1})
if doublons:
    sys.exit(f'Identifiants en double : {", ".join(doublons)}.')
champs = set(ids)
lus = caracteristiques + list(jet['runequest']['localisations'].values()) + ['pv_max', 'pm_max', 'pr_max', 'ra_dex', 'ra_tai']     + [c for z in combat['coupsLocalises']['zones'].values() for c in z.values()] \
    + [g['fieldId'] for g in pilote['ui_config']['gauges']]     + [c for a in jet['runequest']['armes'] for c in (a['score'], a['nom'], a['degats'], a['ra'], a['durabilite'])]     + ['bonus_degats', 'con', 'dex']
rq = jet['runequest']
lus += [v for k, v in rq['derives'].items() if isinstance(v, str)] + list(rq['derives']['caracteristiques'].values()) \
    + list(rq['derives']['zones'].values()) + list(rq['derives']['modificateurs'].values()) \
    + [m['champ'] for m in rq['derives']['modificateursDArmes']] \
    + [rq['magie'][k] for k in ('pm', 'pmMax', 'pou')] + [v for c in rq['magie']['cultes'] for v in c.values()] \
    + rq['progression']['runes'] + rq['progression']['passions'] + list(rq['progression']['categories'].values()) \
    + [v for k, v in combat['combatSpirituel'].items() if k not in ('mecanique', 'esprits')]     + list(rq['saison'].values())
sections_de_la_fiche = {s['id'] for s in etat['sheetTemplate']['sections']}
sans_section = [s for s in rq['progression']['categories'] if s not in sections_de_la_fiche]
if sans_section:
    sys.exit(f'Sections de compétences absentes de la fiche : {", ".join(sans_section)}.')
manquants = [c for c in lus if c not in champs]
if manquants:
    sys.exit(f'Champs attendus absents de la fiche : {", ".join(manquants)}.')

os.makedirs(os.path.dirname(sortie) or '.', exist_ok=True)
with zipfile.ZipFile(sortie, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('manifest.json', json.dumps(manifeste, ensure_ascii=False, indent=2))
    z.writestr('state.json', json.dumps(etat, ensure_ascii=False, indent=2))

print(f"Pilote {pilote['name']} {pilote['version']} : d100 sous l'aptitude, cinq niveaux, {len(champs)} champs → {sortie}")
