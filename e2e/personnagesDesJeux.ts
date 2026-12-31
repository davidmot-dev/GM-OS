/**
 * **Les personnages de démonstration des jeux** — un personnage fictif par jeu,
 * ses valeurs et ce qu'il retient au jet. Sortis de `capturesDesJeux.spec.ts`
 * le 2026-12-15 pour servir aussi aux captures des guides des joueurs
 * (`capturesDesGuidesDesJoueurs.spec.ts`) : un fichier d'essai ne s'importe pas
 * dans un autre sans emporter ses tests. Les scènes propres à chaque jeu restent
 * dans `capturesDesJeux.spec.ts`.
 */

/** Ce qu'on met en scène pour un jeu — un personnage fictif, ce qu'il retient au jet. */
export interface PersonnageDeDemonstration {
    /** Le dossier du corpus, qui identifie le jeu quel que soit l'identifiant du pilote. */
    corpusId: string;
    slug: string;
    personnage: string;
    sheetData: Record<string, unknown>;
    /** Le champ retenu pour chaque composante du jet, dans l'ordre du panneau. */
    composantes?: string[];
    /** Les valeurs des réserves de table, pour un bandeau qui raconte une partie. */
    reserves?: Record<string, number>;
    /** Dés achetés avant le lancer (Dune, Star Trek). */
    desAchetes?: number;
    /** La feuille du groupe, et ce qu'on y puise. */
    groupe?: Record<string, unknown>;
    puiser?: string[];
    /** Des cases de santé déjà cochées, pour une carte de combattant qui raconte un combat. */
    casesCochees?: number;
    /** Un coup porté avant la photo — un total de dommages, que la règle du jeu traduit (Torg). */
    coup?: number;
    /** La carte d'Action que le round retourne (Torg) — un Vilain entre en combat face au PJ. */
    paquetDAction?: Record<string, unknown>;
}

export const PERSONNAGES_DES_JEUX: PersonnageDeDemonstration[] = [
    {
        corpusId: 'delta-green', slug: 'delta-green', personnage: 'Agent Daryl',
        sheetData: { FOR: 10, CON: 10, DEX: 12, INT: 13, POU: 10, CHA: 12, PV: 10, VOL: 10, SAN: 50, SR: 40, inconcevable: 0,
            armes_a_feu: 50, pilotage: 40, pilotage_specialite: 'Hélicoptère',
            arme1: 'Grenade de test', arme1_degats: '1D10', arme1_letalite: '15' },
        composantes: ['armes_a_feu'],
    },
    {
        // Vampire V5 (2026-11-17) : Nadia, Brujah, sur les exemples du livre de base (p. 118-122, 205-211).
        corpusId: 'vampire', slug: 'vampire', personnage: 'Nadia',
        sheetData: {
            nom: 'Nadia', clan: 'Brujah', concept: 'Coursière de nuit', predateur: 'Chat de gouttière', generation: '13e',
            force: 2, dexterite: 3, vigueur: 3, charisme: 2, manipulation: 2, sang_froid: 2, intelligence: 2, astuce: 3, resolution: 3,
            melee: 2, melee_specialites: 'Couteaux', athletisme: 2, bagarre: 2, vigilance: 2, experience_de_la_rue: 3,
            discipline_1_nom: 'Célérité', discipline_1: 2, discipline_2_nom: 'Puissance', discipline_2: 1,
            // Pilote 2.1.0 : la Santé compte les cases sans « X » ; un aggravé et deux superficiels (p. 126).
            sante: 5, sante_degats: 'X//', volonte: 5, volonte_degats: '', soif: 2, humanite: 7, puissance_du_sang: 1,
        },
        composantes: ['dexterite', 'melee'],
    },
    {
        corpusId: 'noc', slug: 'noc', personnage: 'Ilya Vorn',
        sheetData: { combat: 2, action: 3, vie: 2, vecu: 2, espoir: 1, singularite: 1, trauma: 2, extase: 1, ferveur: 2, folie: 1, fatigue: true, soupcon: 6 },
        composantes: ['combat', 'action'],
        reserves: { Fiel: 3, Menace: 2 },
        groupe: {
            'identity.name': 'Cellule du Quai Gris', 'domains.action': 3, 'domains.life': 2,
            'tracks.espoir': 4, 'tracks.vecu': 2, 'assets.action.armory': 2, 'assets.erudition.library': 1,
        },
        puiser: ['Espoir', 'Singularité', 'Dés de la Cabale', 'Dés de la Cabale'],
        casesCochees: 6,
    },
    {
        corpusId: 'dune', slug: 'dune', personnage: 'Irulan Vaeth',
        sheetData: { combat: 6, discipline: 5, devotion: 5, justice: 4, determination: 2 },
        composantes: ['combat', 'devotion'],
        reserves: { impulsion: 1, menace: 4 },
        desAchetes: 2,
    },
    {
        corpusId: 'star-trek', slug: 'star-trek', personnage: 'Enseigne T’Vael',
        // Star Trek jusqu'au bout (2026-10-23) : la Forme du Stress, la Détermination, la Réputation, la Protection.
        sheetData: { audace: 10, securite: 3, raison: 9, science: 4, maitrise: 10, forme: 9, ingenierie: 2, stress: 2, determination: 1, reputation: 3, resistance: 1 },
        composantes: ['audace', 'securite'],
        reserves: { impulsion: 2, menace: 5 },
        desAchetes: 1,
    },
    {
        corpusId: 'alien', slug: 'alien', personnage: 'Dana Okoro',
        sheetData: { force: 4, sante: 4, empathie: 2, combat_rapproche: 2, niveau_de_stress: 2, points_de_recit: 1,
            _gmos_progression_alien:{version:1,mode:'cinema',scenario:'demo',acte:1,seance:'demo-1',objectifs:{},remis:{},finsActe:[],bilans:[],fetiches:[],achats:[],essaisTalents:[]} },
        composantes: ['force', 'combat_rapproche', 'niveau_de_stress'],
    },
    {
        corpusId: 'blade-runner', slug: 'blade-runner', personnage: 'Agent Kessler',
        sheetData: {
            vigueur: 'B', corpsACorps: 'C', sante: 8, santeMax: 8, sangFroid: 6, sangFroidMax: 6, empathie: 'B (D10)', nature: 'Humain',
            protectionNom: 'Gilet pare-balles dissimulé', protection: 'C (D8)', pointsHumanite: 3,
            // Le pilote fini (B3–B8, 2026-10-24) : sauvegarde, soins, souvenir clé et objet fétiche.
            endurance: 'C', intelligence: 'C', assistanceMedicale: 'B', manipulation: 'C',
            souvenirCle: 'La pluie sur le toit du Bradbury, le soir où mon père est parti.', objetFetiche: 'Une montre à gousset',
        },
        composantes: ['vigueur', 'corpsACorps'],
    },
    {
        // Nephilim Légende (2026-10-17) : le Vécu passé « Templier » 4 avec l'approche du Feu 5 → 90 %.
        corpusId: 'nephilim', slug: 'nephilim', personnage: 'Aurore Delisle',
        sheetData: {
            identity_name: 'Aurore Delisle', identity_metamorph: 'Ailes de braise', identity_metamorph_degree: 3,
            ka_fire: 5, ka_air: 3, ka_water: 4, ka_earth: 6, ka_moon: 2,
            simulacrum_name: 'Claire Moreau', simulacrum_ka: 3, simulacrum_experience: 'Infirmière', simulacrum_experience_degree: 5,
            pastlives_0_name: 'Templier', pastlives_0_degree: 4, pastlives_1_name: 'Alchimiste de Prague', pastlives_1_degree: 3,
            falls_khaiba: 2, falls_shadow: 1, falls_narcosis: 0, resources_sapience: 7, stasis_degree: 3,
            // Le 18/10 : l'Art de Magie, le Ka dominant (Terre 6 : la Stase plafonne à 6), un construct.
            occult_magic_first: 4, ka_dominant: 'Terre', occult_alchemy_black: 5, alchemy_constructs_retort_water: 3,
            alchemy_materia_water_max: 9, alchemy_materia_water: 4,
        },
        composantes: ['pastlives_0_degree', 'ka_fire'],
        reserves: { seuilRK: 4, jaugeDeTraque: 3, intensiteDeTraque: 2 },
        casesCochees: 4,
    },
    {
        corpusId: 'cthulhu hack', slug: 'cthulhu-hack', personnage: 'Edith Marsh',
        sheetData: { force: 13, dexterite:11, constitution:11, intelligence:11, charisme:11, sagesse: 15, hp: 9, torche: 'd8', bagou: 'd6', mentalHealth: 'd10', richesse: 'd4', fortune: 0, materiel_1_nom: 'Lampe-torche', materiel_1: 'd8' },
        composantes: ['sagesse'],
    },
    {
        corpusId: 'symbaroum', slug: 'symbaroum', personnage: 'Éléna des Brumes',
        sheetData: {
            precision: 15, agilite: 13, vigilance: 11, volonte: 10, astuce: 10, discretion: 9, force: 7, persuasion: 5,
            endurance: 10, endurance_actuelle: 10, resistance_douleur: 4, defense: 12, seuil_corruption: 5,
            corruption_temporaire: 2, corruption_permanente: 1, argent: 5.37, bourse: '5 thalers',
            // Finir Symbaroum (2026-10-23) : une arme, une armure, un Talent, de l'Expérience.
            arme_1: 'Épée', arme_1_degats: '1D8', armure_1: 'Cuir clouté', armure_1_protection: '1D4',
            talent_1: 'Maîtrise des armes', talent_1_niveau: 'Novice', experience: 24, experience_non_depensee: 24,
        },
        composantes: ['precision'],
    },
    {
        // Barbarians of Lemuria (2026-10-27) : Krongar, Vigueur 3 et Barbare 2 — 2d6 + 5 contre 9.
        corpusId: 'barbarian', slug: 'barbarians', personnage: 'Krongar de Valgard',
        sheetData: {
            nom: 'Krongar de Valgard', terre_natale: 'Valgard', langues: 'Lémurien, valgardien',
            vigueur: 3, agilite: 1, esprit: 0, aura: 0, initiative: 1, melee: 2, tir: 0, defense: 1,
            carriere1_nom: 'Barbare', carriere1: 2, carriere2_nom: 'Mercenaire', carriere2: 1,
            carriere3_nom: 'Voleur', carriere3: 1, carriere4_nom: 'Marin', carriere4: 0,
            arme1: 'Épée valgardienne', arme1_degats: 'd6+3', equipement1: 'Armure légère (d6-3)',
            vitalite: 13, vitalite_max: 13, points_heroisme: 5, experience: 2,
            avantages: 'Arme favorite (épée valgardienne)', desavantages: 'Impétueux',
        },
        composantes: ['vigueur', 'carriere1'],
    },
    {
        // Pénombre (2026-11-22) : Lancine, fée noire, l'exemple du livre — âme D8 et un atout de niveau 2 (p. 31).
        corpusId: 'penombre', slug: 'penombre', personnage: 'Lancine',
        sheetData: {
            nom: 'Lancine', peuple: 'Fée noire', cle: 'Âme', gamme: 'Mélusine', ton: 'Cassandre',
            ame: 'D8', esprit: 'D12', etincelle: 'D10', nature: 'D6', nuit: 'D4',
            atout1: 'N’aie pas peur, que pourrais-je te faire ?', atout1_niveau: 2,
            atout2: 'Toutes les fées ne sont pas fragiles', atout2_niveau: 2,
            atout3: 'Mémoire des textes et des anecdotes', atout3_niveau: 3, atout4: 'J’ai les yeux partout', atout4_niveau: 3,
            magie1: 'Geste', magie1_harmonique: 'Âme', magie1_prerequis: 'Réciter un texte', magie1_niveau: 3,
            pouvoir1: 'Accouchement', pouvoir1_type: 'Naissance',
            conscience_max: 7, conscience: 7, jetons_actifs: 6, timbre: 'Harmonieux',
        },
        composantes: ['ame', 'atout1_niveau'],
        reserves: { reserve_collegiale: 10 },
    },
    {
        // Pendragon (2026-12-03) : Sire Évrain, l'exemple du livre — Épée 17, Équitation 15 : à cheval, 15 (p. 149).
        corpusId: 'pendragon', slug: 'pendragon', personnage: 'Sire Évrain',
        sheetData: {
            identity_name: 'Sire Évrain', identity_glory: 2400, identity_honour: 14, identity_lord: 'Comte Roderick',
            attributes_size: 14, attributes_dexterity: 12, attributes_strength: 13, attributes_constitution: 14, attributes_appearance: 11,
            combat_fall: 14, combat_weapon_damage: 5, combat_brawl_damage: 5, combat_movement: 13, combat_major_wound: 14,
            combat_healing_rate: 2, combat_max_hp: 28, combat_unconscious: 7, combat_current_hp: 28,
            armour_mail_plate: 10, armour_total: 10, armour_shield: 'Écu',
            attacks_0_weapon: 'Épée', attacks_0_value: 17, attacks_0_damage: 'Personnage',
            skills_sword_value: 17, skills_horsemanship_value: 15, skills_spear_value: 12, skills_brawling_value: 10, skills_first_aid_value: 11,
            traits_valorous: 15, traits_cowardly: 5,
            horses_war_size: 40, horses_war_dexterity: 13, horses_war_strength: 32, horses_war_constitution: 15, horses_war_armour: 5,
            horses_war_movement: 16, horses_war_damage: 6, horses_war_hp: 55,
            horses_best_name: 'Brunet', horses_best_type: 'Roncin', horses_squire_type: 'Sommier',
        },
        composantes: ['skills_sword_value'],
    },
    {
        // Traveller (2026-11-26) : Kathya, l'exemple du livre — DEX 10, Furtivité 0 : 2D + 1 contre 8 (p. 59).
        corpusId: 'traveller', slug: 'traveller', personnage: 'Kathya',
        sheetData: {
            nom: 'Kathya', espece: 'Humaine', monde_natal: 'Regina', age: '34', titre: 'Ingénieure du Beowulf',
            force: 6, dexterite: 10, endurance: 7, intellect: 9, education: 8, statut_social: 5, psi: 0,
            force_md: 0, dexterite_md: 1, endurance_md: 0, intellect_md: 1, education_md: 0, statut_social_md: -1, psi_md: -3,
            force_max: 6, dexterite_max: 10, endurance_max: 7, sante_physique: 23, excedent_degats: 'Force',
            furtivite: '0', ingenieur_1: '2', ingenieur_1_specialite: 'Propulseur-S', ingenieur_2: '1', ingenieur_2_specialite: 'Énergie',
            mecanique: '1', pilote_1: '0', electronique_1: '1', electronique_1_specialite: 'Ordinateurs', polyvalent: '1',
            carriere_1: 'Marchande', carriere_1_periodes: '3', carriere_1_rang: '2e officier',
            arme_1: 'Auto-pistolet', arme_1_nt: '5', arme_1_portee: '10', arme_1_degats: '3D-3', arme_1_munitions: '15',
            armure_1: 'Gilet pare-balle', armure_1_protection: '+3', cash: 3200, rads: 95,
        },
        composantes: ['dexterite', 'furtivite'],
    },
    {
        // Argyropée (2026-11-08) : Vanille, l'exemple du livre 2 — Serrurerie 3, Malandrin +2 (p. 45).
        corpusId: 'argyropee', slug: 'argyropee', personnage: 'Vanille',
        sheetData: {
            nom: 'Vanille', sexe: 'Femme', age: 23, citoyennete: 'Gyropéenne',
            metier1_nom: 'Malandrin', metier1_rang: 'Apprenti', metier1_bonus: 2, metier1_salaire: 24,
            metier2_nom: 'Politicienne', metier2_rang: 'Profane', metier2_bonus: 1, metier2_salaire: 56,
            serrurerie: 3, commerce: 3, agilite: 2, detection: 3, furtivite: 4, escalade: 1, rixe: 1,
            endurance_morale: 3, endurance_physique: 2, points_de_sante: 7, points_de_sante_max: 7, panache: 14,
            arme1_nom: 'Dague', arme1_degats: '1d4',
            // 09/11/2026 : la Faveur divine, la magie et la Guigne (pilote 2.1.0).
            sciences_religieuses: 2, panache_bonus: 1, humeur1_domaine: 'Faune', humeur2_domaine: 'Flore',
            sort1: 'Ami des bêtes', sort2: 'Aura vermicide', magie_du_combat: 3, guigne_depense: 4,
        },
        composantes: ['serrurerie'],
    },
    {
        // RuneQuest (2026-10-30) : Vasana, l'aventurière du livre — Épée large 65 %, POU 15 (p. 52-57).
        corpusId: 'runequest', slug: 'runequest', personnage: 'Vasana',
        sheetData: {
            nom: 'Vasana', patrie: 'Sartar', occupation: 'Guerrière', culte: 'Orlanth Aventureux', clan_tribu: 'Clan Ernaldori',
            for: 16, con: 12, tai: 10, dex: 11, int: 15, pou: 15, cha: 19,
            pv_max: 12, pm_max: 15, pr_max: 3, bonus_degats: '+1D4', ra_dex: 3, ra_tai: 2,
            rune_air: 90, rune_lune: 60, rune_terre: 20, rune_mouvement: 75, rune_stase: 25,
            passion1_nom: 'Honneur', passion1: 80, passion2_nom: 'Haine (Empire lunar)', passion2: 90, reputation: 13,
            arme1_nom: 'Épée large', arme1: 65, arme1_degats: '1D8+1', arme1_ra: 7,
            tir1_nom: 'Arc composite', tir1: 45, tir1_degats: '1D8+1', tir1_ra: 3,
            bouclier_nom: 'Bouclier moyen', bouclier: 55, observation: 30, esquive: 22,
            pv_jambe_droite: 4, pv_jambe_gauche: 4, pv_abdomen: 4, pv_poitrine: 5, pv_bras_droit: 3, pv_bras_gauche: 3, pv_tete: 4,
            points_de_vie: 12, points_de_magie: 15, points_de_rune: 3,
            // § 320 (05/12) : de quoi payer un entraînement.
            richesse_lunars: 145,
        },
        composantes: ['arme1'],
    },
    {
        // Degenesis (2026-10-30) : Falberg, le Préserviste spitalier du livre Katharsys (p. 18-21, 100-108).
        corpusId: 'degenesis', slug: 'degenesis', personnage: 'Falberg',
        sheetData: {
            nom: 'Falberg', culture: 'Borca', concept: 'Le Gardien', culte: 'Spitaliers', rang: 'Préserviste',
            physique: 4, agilite: 2, charisme: 2, intellect: 2, psyche: 3, instinct: 2,
            corps_a_corps: 3, resistance: 2, athletisme: 2, dressage: 1, reactivite: 2, volonte: 2, concentration: 2, perception: 2,
            ego_max: 8, ego_jauge: 8, sporulations_jauge: 0, blessures_superficielles: 0, traumatismes: 0, sante: 19,
            arme1: 'Épée Preservalis', arme1_degats: '4+F/2', arme1_portee: '1', armure1: 'Combinaison de Préserviste', armure1_valeur: 3,
            potentiel1_nom: 'Fanatisme', potentiel1: 1, dinars_lc: '40 LC', experience: 0,
        },
        composantes: ['physique', 'corps_a_corps'],
    },
    {
        // COC (2026-10-31) : Amelia Steele, la chasseuse de trésors du livre de règles (p. 27-28, 89) ;
        // gilet rembourré (RD 2), puis le revolver de l'exemple : 15 DM, 13 échelons noircis.
        corpusId: 'coc', slug: 'coc', personnage: 'Amelia Steele',
        sheetData: {
            nom: 'Amelia Steele', joueur: 'Sébastien', age: 32, origines: 'Astoria (Queens)', metier: 'Chasseuse de trésors',
            agilite: 2, constitution: 1, force: 1, perception: 2, charisme: 2, intelligence: 0, volonte: 1,
            attaque_au_contact: 1, attaque_a_distance: 2, initiative: 12, defense: 14, bonus_dommages_au_contact: 2, capacite_de_guerison: 4,
            trait1: 'Endurante, Force de la nature, Inébranlable, Remarquable', trait1_valeur: 5,
            trait2: 'Code de conduite, Ennemi juré (présence globale), Toxicomane (alcool)', trait2_valeur: -5,
            arme1: 'Couteau', arme1_attaque: 2, arme1_dm: '1d6', arme1_bc: 6, arme1_type: 'contact', arme2: 'Mains nues', arme2_attaque: 1, arme2_dm: '1d4', arme2_bc: 4, arme2_type: 'mains-nues',
            protections: 'Gilet rembourré', protection_rd: 2, protection_malus: -1,
            biens: 'Son Bowie fétiche, sa moto, son équipement de randonnée', equipement2: 'Un étui à cigares et une flasque de whisky',
            modele_evolution: 'Héros', echelle_evolution: 12, echelle_de_sante: 0,
            voie1: 'Voie des corporations', voie1_rang1: true, voie2: 'Voie des armes de contact', voie2_rang1: true,
            voie3: 'Voie de la survie', voie3_rang1: true, voie3_rang2: true,
        },
        composantes: ['agilite'],
        casesCochees: 0,
        coup: 15,
    },
    {
        // Shadowrun : Anarchy 2.0 (2026-10-31) : Iron, la razorgirl des exemples du livre (p. 64, 72) ;
        // Armes à distance (pistolets) 7 + Agilité 4, RR 1 de son Ares Predator ; puis une VD 10 contre 6/9/12 : une grave.
        corpusId: 'shadowrun-anarchy', slug: 'shadowrun', personnage: 'Iron',
        sheetData: {
            pseudo: 'Iron', metatype: 'Humain', train_de_vie: 'Moyen',
            mot_cle_1: 'Humaine des Barrens', mot_cle_2: 'Redmond', mot_cle_3: 'Razorgirl', mot_cle_4: 'Train de vie moyen', mot_cle_5: 'Ancienne Lone Star',
            comportement_1: 'Protège son decker coûte que coûte', replique_1: '« Je couvre, tu cours. »',
            force: 4, agilite: 4, volonte: 2, logique: 2, charisme: 2,
            competence_1_nom: 'Armes à distance (pistolets)', competence_1: 7, competence_1_attribut: 4, competence_1_reserve: 11, competence_1_rr: 1,
            competence_2_nom: 'Furtivité (discrétion physique)', competence_2: 3, competence_2_attribut: 4, competence_2_reserve: 9,
            competence_3_nom: 'Athlétisme', competence_3: 3, competence_3_attribut: 4, competence_3_reserve: 7,
            atout_1: 'Ares Predator VI, smartlink : RR 1 en Armes à distance (pistolets)', atout_2: 'Yeux cybernétiques : vision nocturne',
            arme_1: 'Ares Predator VI', arme_1_type: 'VD 5',
            armure_principale: 'Veste pare-balles', seuil_sans_armure_legere: 4, seuil_sans_armure_grave: 7, seuil_sans_armure_incapacitante: 10,
            seuil_principale_legere: 6, seuil_principale_grave: 9, seuil_principale_incapacitante: 12,
            seuil_mental_legere: 2, seuil_mental_grave: 5, seuil_mental_incapacitante: 8,
            anarchy: 4, essence: 3.5, blessures_legeres: 0, blessures_graves: 0, blessures_incapacitantes: 0,
            blessures_legeres_max: 2, blessures_graves_max: 1, moniteur: 0,
        },
        composantes: ['competence_1', 'agilite'],
        casesCochees: 0,
        coup: 10,
    },
    {
        // Crimes, C1 (2026-10-22) : Physique 5, Sport 2 → cinq d10, deux gardés à 8 (7 avec Escalade).
        corpusId: 'crime', slug: 'crimes', personnage: 'Léonce Varin',
        sheetData: { physique: 5, mental: 3, social: 2, sport: 2, combat: 1, traque: 1, specialties_sport_climbing: true },
        composantes: ['physique', 'sport'],
    },
    {
        corpusId: 'reves de dragons', slug: 'reves-de-dragons', personnage: 'Aldaran le Voyageur',
        sheetData: { force: 12, agilite: 13, taille: 11, constitution: 13, discretion: 2, vie: 12 },
        composantes: ['agilite', 'discretion'],
    },
    {
        corpusId: 'torg', slug: 'torg', personnage: 'Mara Quill',
        sheetData: { dexterite: 9, esquive: 2, choc: 3, possibilites: 3, esprit: 9, realite: 2, resistance: 10, raison: 10, sciences_humaines: 3, torg_atouts_occultiste: true },
        composantes: ['dexterite', 'esquive'],
        casesCochees: 1,
        coup: 17,
        paquetDAction: {
            standard: { premier: 'H', heros: ['inspiration'], vilains: ['destabilises'] },
            dramatique: { premier: 'V', vilains: ['vivacite'], heros: ['fatigues'] },
            approuvees: ['provocation'],
        },
    },
    {
        /*
          Maléfices (2026-12-16, demande de David) : Clémence Aubertin, photographe à Montmartre en
          1902. Composée sur la création du livre de base (fiche de règles « Composition de la fiche
          de personnage », p. 129-134) : Spiritualité et Rationalité se partagent 22 points, quatre
          lames du Destin avec leur orientation (cinq seulement avec la Roue de la Fortune), un point
          de Destin ; Fluide et modificateurs de pratique laissés à leurs valeurs de départ (5, 0, 0),
          faute d'avoir relu l'effet de chaque lame. Ni la Chance ni la Mort parmi les lames : le jet reste celui
          du livre, sans exception. La section du meneur est remplie EXPRÈS : la tablette ne doit
          jamais la montrer (`caviarderPourLesJoueurs`, § 345). Aucune lame ne porte la Constitution
          sous 9 : les Aptitudes physiques ne baissent pas.
          Le pilote n'est pas au premier niveau d'`Export Dirvers/` (le fichier `Maléfice_driver_…`
          qui s'y trouve contient Alien) : captures avec `GMOS_PILOTES_DES_JEUX` sur un dossier qui
          ne contient que `corriges/Malefices-2.3.0.gmos-driver`.
        */
        corpusId: 'malefices', slug: 'malefices', personnage: 'Clémence Aubertin',
        sheetData: {
            nom: 'Aubertin', prenom: 'Clémence', lieu_date_naissance: 'Nancy, le 14 mars 1871', age: 31,
            nationalite: 'Française', profession: 'Photographe', residence: 'Paris, rue Lepic (Montmartre)',
            milieu_social: 'Petite bourgeoisie',
            constitution_score: 13, constitution_depart: 14,
            aptitudes_physiques: 9, perception: 13, habilete: 12, culture_generale: 11,
            spiritualite: 9, rationalite: 13,
            lame_destin_1: 'VI. Le Médium — positive : elle voit ce que la plaque révèle',
            lame_destin_2: 'XIV. L’Archiviste — positive : rien ne se perd dans ses carnets',
            lame_destin_3: 'XVIII. La Lune Noire — négative : un deuil jamais fait',
            lame_destin_4: 'IV. Adam — positive : l’esprit pratique',
            lame_destin_5: '',
            points_destin: 1,
            enfance: 'Fille d’un imprimeur lorrain, partie de Nancy pour Paris après la mort de son frère.',
            vie_adulte: 'Apprentie chez un portraitiste du boulevard, puis son propre atelier depuis 1898.',
            loisirs: 'Les promenades au cimetière de Montmartre, les cours publics de la Sorbonne.',
            singularite: 'Ne se sépare jamais de son appareil à soufflet.',
            orientation_politique: 'Républicaine modérée.',
            orientation_religieuse: 'Baptisée, ne pratique plus.',
            position_fantastique: 'Sceptique, mais une plaque de 1899 montre une silhouette qu’elle ne s’explique pas.',
            autres_elements: 'Vend des portraits mortuaires pour payer le loyer de l’atelier.',
            lame_secrete: 'XX. Le Grand Livre', fluide: 5, modificateur_magie_blanche: 0, modificateur_magie_noire: 0,
            notes: 'La silhouette de la plaque de 1899 est celle de son frère.',
        },
        composantes: ['perception'],
    },
    {
        /*
          Arkeos Adventures (2026-12-17, « on va faire les captures du jeu ») : une héroïne
          fictive de 1930 sur le pilote 2.0.0, Le malin (Action 1, Réflexion 1, Interaction 0, p. 7).
          Aucun nom ni texte du livre : tout est inventé pour le manuel.
        */
        corpusId: 'arkeos', slug: 'arkeos', personnage: 'Lucie Marlowe',
        sheetData: {
            nom: 'Lucie Marlowe', nom_couverture: 'L. Marlowe', age: 31, archetype: 'Le malin',
            trait_action: 1, trait_reflexion: 1, trait_interaction: 0,
            description: 'Archéologue de terrain, plus à l’aise dans une tranchée que dans un salon.',
            motivation: 'Retrouver le carnet perdu de son mentor\nProuver que la cité engloutie a existé',
            presentation: 'Née à Bristol\nFouilles en Égypte et au Yucatán\nRenvoyée du British Museum',
            atout_occupation: 'Archéologue', atout_profil: 'Intrépide', atout_talent: 'Déchiffrer les glyphes',
            faiblesse: 'Curiosité maladive', faiblesse_effets: 'Ne résiste pas à une porte fermée.',
            ressource_1: 'Lampe tempête', ressource_2: 'Carnet de croquis', ressource_3: 'Revolver Webley',
            ressource_fetiche: 'Le compas de son mentor : indique toujours le nord magnétique, sauf près des ruines.',
            souvenirs: 'A appris le grec ancien avec un moine de l’Athos\nA survécu à une crue du Nil',
            vecu: 'Évasion d’une prison mexicaine',
            notes_aventures: 'Épisode 1 : la statuette d’obsidienne.',
            audace: 12, audace_immobilisee: 0, reminiscience: 2,
        },
        reserves: { jauge_intrigue_heros: 3, jauge_intrigue_meneur: 2, carte_cliffhanger: 1 },
        composantes: ['trait_action'],
    },
    {
        /*
          Warhammer 4 (2026-12-31, pilote 2.0.0) : une garde de rivière fictive. Les Compétences portent
          leurs Augmentations ; 14 Points de Blessure = BF 3 + 2 × BE 4 + BFM 3 (p. 33).
        */
        corpusId: 'warhammer', slug: 'warhammer', personnage: 'Greta Holz',
        sheetData: {
            nom: 'Greta Holz', race: 'Humaine', classe: 'Riverains', carriere: 'Patrouilleur fluvial', niveau: '1', age: '27',
            capacite_combat: 41, capacite_tir: 36, force: 35, endurance: 42, initiative: 38, agilite: 33, dexterite: 30,
            intelligence: 31, force_mentale: 34, sociabilite: 29,
            points_blessure: 14, destin: 2, chance: 2, resilience: 1, determination: 1, motivation: 'Le fleuve d’abord', points_corruption: 7,
            athletisme: 5, corps_a_corps_base: 10, esquive: 5, perception: 8, ramer: 10, resistance: 5, calme: 3,
            competence_libre_1_nom: 'Projectiles (Arc)', competence_libre_1: 7,
            competence_libre_2_nom: 'Natation', competence_libre_2: 5,
            competence_libre_3_nom: 'Savoir (Reikland)', competence_libre_3: 3,
            talent_1: 'Poigne solide', talent_1_niveau: 1,
            arme_1: 'Épée', arme_1_groupe: 'Base', arme_1_portee: 'Moyenne', arme_1_degats: '+BF +4', arme_1_encombrement: 1,
            arme_2: 'Arc', arme_2_groupe: 'Arc', arme_2_portee: '50', arme_2_degats: '+BF +3', arme_2_encombrement: 2,
            corps: 1, bras_droit: 1, bras_gauche: 1, armure_1: 'Gilet de cuir', armure_1_localisation: 'Bras, corps', armure_1_pa: 1,
            mouvement: 4, marche: 8, course: 16, ambitions: 'Retrouver la barge volée de son oncle',
        },
        composantes: ['ramer'],
    },
];

/** Le sorcier des maquettes du Sort (31/12/2026, T10) : Langue (Magick) 74, Focalisation 58. */
export const SORCIER_DE_WARHAMMER = {
    personnage: 'Konrad Vogt',
    sheetData: {
        nom: 'Konrad Vogt', race: 'Humain', carriere: 'Sorcier', capacite_combat: 30, capacite_tir: 31, force: 28, endurance: 33, initiative: 36,
        agilite: 32, dexterite: 35, intelligence: 49, force_mentale: 45, sociabilite: 34, points_blessure: 12, destin: 2, chance: 2, resilience: 2, determination: 2,
        competence_libre_1_nom: 'Langue (Magick)', competence_libre_1: 25, competence_libre_2_nom: 'Focalisation (Aqshy)', competence_libre_2: 13,
        sort_1: 'Carreau', sort_1_ni: 4, sort_1_portee: '45 mètres', sort_1_cible: '1', sort_1_duree: 'Instantanée', sort_1_effets: 'Projectile magique, Dégâts +4',
        sort_2: 'Grande barrière', sort_2_ni: 8, sort_2_portee: '10 mètres', sort_2_cible: 'Vous', sort_2_duree: '(Bonus de Force Mentale) Rounds',
    },
};
/** Warhammer, T7 (31/12/2026) : Greta ne prie pas. La prêtresse des maquettes, Prière 62 et 2 Points de Péché. */
export const PRETRESSE_DE_WARHAMMER = {
    personnage: 'Sœur Adelheid',
    sheetData: {
        nom: 'Sœur Adelheid', race: 'Humaine', carriere: 'Prêtresse', capacite_combat: 31, capacite_tir: 28, force: 30, endurance: 34, initiative: 33,
        agilite: 30, dexterite: 32, intelligence: 36, force_mentale: 40, sociabilite: 42, points_blessure: 13, destin: 2, chance: 2, resilience: 2, determination: 2,
        competence_libre_1_nom: 'Prière', competence_libre_1: 20, peche: 2,
        sort_1: 'Bénédiction de Guérison', sort_1_portee: 'Contact', sort_1_cible: '1', sort_1_duree: 'Instantanée', sort_1_effets: '+1 Point de Blessure',
    },
};
