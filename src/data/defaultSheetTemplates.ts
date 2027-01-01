// src/data/defaultSheetTemplates.ts
// Defines the built-in character sheet templates.

export type SheetFieldType = 'number' | 'text' | 'checkbox' | 'gauge' | 'select' | 'textarea' | 'rating' | 'formula';

export interface SheetField {
    id: string;
    label: string;
    type: SheetFieldType;
    defaultValue: number | string | boolean;
    formula?: string;   // Used for 'formula' type
    options?: string[]; // Used for 'select' type
    max?: number;       // Used for 'rating' or 'gauge' absolute maximum
    /**
     * **Le plafond se lit sur un autre champ** (Nephilim, 2026-10-18) : la Stase
     * ne dépasse pas le Ka dominant. L'identifiant d'un champ de la fiche — un
     * nombre, ou une formule (le degré du Ka dominant se calcule). La saisie s'y
     * arrête ; une valeur déjà au-delà (le Ka a baissé) s'affiche en alerte.
     */
    maxSur?: string;
    /**
     * **Les bornes d'un champ nombre, quand le pilote les demande** — Rêve de Dragon,
     * 2026-12-09 : la Destinée va de 0 à 7, le Moral de −3 à +3 (livre 2.3.1). La saisie
     * est ramenée entre les deux, une valeur déjà au-dehors s'affiche en alerte.
     * Distinct de `max`, que dix-sept pilotes forgés posent sur des champs nombre sans
     * l'avoir vérifié au livre : David a choisi le 09/12 « sur demande du pilote », pour
     * qu'un maximum faux de la Forge ne bloque jamais une valeur juste.
     */
    bornes?: { min?: number; max?: number };
    /**
     * **Le nom de ce champ est écrit sur la fiche** — Nephilim, 2026-10-17. Les
     * Vécus sont des lignes libres : « Médecin » à 4, « Templier » à 6. Le
     * degré est ce champ ; son nom, celui qu'on désigne ici. Le menu du jet
     * propose alors « Médecin (4) » au lieu de « Degré du vécu passé 1 (4) »,
     * et n'offre pas le champ du nom lui-même, qui n'est pas une valeur.
     */
    libelleSur?: string;
    /**
     * **Le nom saisi précise l'intitulé au lieu de le remplacer** — Delta Green, 12/11/2026.
     * Pilotage, Art, Science… existent sans spécialité : le menu du jet propose
     * « Pilotage — Hélicoptère (40) », et « Pilotage (40) » quand la spécialité est vide.
     * Sans ce drapeau, `libelleSur` remplace l'intitulé et cache la ligne vide (Nephilim) :
     * David, « je n'ai pas trouvé la compétence Pilotage », qui s'affichait « +5 (10) ».
     */
    libelleEnPrecision?: boolean;
    /**
     * **Un référentiel du jeu** (2026-10-17) : le chemin, dans le dossier du jeu,
     * d'une liste nommée — `vecus/index.json` pour les Vécus de Nephilim. La
     * fiche en propose les noms et relie un nom saisi à sa description. Voir
     * `logic/referentiels.ts`.
     */
    referentiel?: string;
    /**
     * **La liste se restreint selon d'autres champs** (2026-10-17) : chez
     * Nephilim, un Vécu vient d'une époque où le personnage s'est incarné. Les
     * entrées proposées sont celles dont le détail `detail` (« Époque ») vaut
     * l'une des valeurs des `champs` (les huit « Incarnation »). Aucun de ces
     * champs rempli : toute la liste. Un nom saisi reste libre.
     */
    referentielSelon?: { detail: string; champs: string[]; /** « incarnations », pour le dire. */ libelle?: string };
    /**
     * **Choisir une entrée du référentiel remplit d'autres champs** (01/01/2027, Warhammer, tâche T15 ; David :
     * « Oui, en dernière étape ») : champ de la fiche → détail de l'entrée, ou `description`. Le nom d'un Sort pose
     * son NI, sa portée, sa cible, sa durée et ses effets. Une saisie faite à la main n'est jamais écrasée sans un
     * geste ; un nom inventé reste permis. Lu par `logic/remplirParLeReferentiel.ts`.
     */
    referentielRemplit?: Record<string, string>;
    /**
     * **L'icône de la notion que ce champ porte** (06/12/2026, registre § 322) : un nom
     * du § 9 du contrat des thèmes (`NOMS_D_ICONES`) — `sante-mentale` chez Cthulhu Hack,
     * `humanite` et `promotion` chez Blade Runner. Elle précède le libellé partout où le
     * champ s'affiche, dessinée par le thème du jeu, sinon par GM-OS (`IconeDuChamp`).
     * David : « Le pilote le déclare » — GM-OS ne devine rien au nom du champ.
     */
    icone?: string;
    /**
     * **Choisir une option écrit d'autres champs** (18/12/2026, Arkeos ; David : « fais la suite », dont
     * « archetype ») : l'Archétype fixe les bonus des trois Traits (p. 7) — Le balèze 2, 0, 0. Pour un menu
     * (`select`) : à chaque option, les valeurs qu'elle pose. Le pilote le déclare, GM-OS ne devine rien ;
     * la saisie reste libre ensuite. Lu par `logic/choixQuiRemplit.ts`.
     */
    remplit?: Record<string, Record<string, number | string | boolean>>;
}

export interface SheetSection {
    id: string;
    label: string;
    fields: SheetField[];
    /**
     * **Section réservée au meneur — Maléfices, 2026-12-09.** La fiche de
     * Maléfices porte des valeurs que le joueur ne doit pas voir : le Fluide,
     * la lame secrète, les modificateurs de magie blanche et noire (livre de
     * base, « Fiche du meneur »). Demande de David : « section réservée au MJ ».
     * L'écran du meneur l'affiche avec un cadenas ; la tablette du joueur ne
     * l'affiche pas (`sectionsDuJoueur`). Les valeurs restent dans la fiche et
     * se calculent : une formule visible peut les lire.
     */
    reserveeAuMJ?: boolean;
}

/** Les sections que la tablette d'un joueur affiche : toutes, sauf celles du meneur. */
export function sectionsDuJoueur(sections: readonly SheetSection[]): SheetSection[] {
    return sections.filter(section => !section.reserveeAuMJ);
}

export interface SheetTemplate {
    id: string;
    name: string;
    emoji: string;
    /** Lecture et reprise explicites du Voyageur, règles 2.3.1 (R0, 18/10/2026). */
    reglesDeFiche?: 'rdd-231';
    isBuiltin?: boolean; // Built-in templates cannot be deleted
    sections: SheetSection[];
    defaultNotebookUrl?: string; // Default NotebookLM for this system
    aiPersonas?: Record<string, string>; // gemId -> instructions
}

/**
 * Fiche de « Dune : Aventures dans l'Imperium » — **la fiche de référence**.
 *
 * **Pourquoi elle est livrée dans le code.** Jusqu'au 2026-08-10, le seul
 * gabarit fourni s'appelait « Generic » et ses champs `stat1`, `stat2`,
 * `info1`. Il n'existait donc aucun exemple de fiche juste : impossible de
 * juger ce que la Forge Système rendait, faute d'avoir jamais vu à quoi
 * ressemble un résultat correct.
 *
 * **Chaque valeur vient du corpus vérifié**, jamais d'une supposition :
 * `docs/systems/dune/rules/l-equation-statistique-duale-*.md` pour les bornes
 * des compétences et des principes, `jauges-et-ressources-individuelles.md`
 * pour la Détermination. Les fiches elles-mêmes citent leurs sections, et
 * `bookIndex` les résout en pages du livre.
 *
 * **Ce que Dune n'a pas, et qui ne doit surtout pas être ajouté** : aucun point
 * de vie. « Il n'existe aucune jauge numérique de santé ou de fatigue sur la
 * feuille de personnage » — les blessures sont des traits négatifs et des
 * tâches étendues. Une fiche Dune avec des PV serait une fiche fausse.
 */
const DUNE_TEMPLATE: SheetTemplate = {
    id: 'dune',
    /**
     * **Le nom dit que c'est une fiche, et une référence.**
     *
     * Il valait « Dune : Aventures dans l'Imperium » — c'est-à-dire le nom du
     * **pilote**. David, le 2026-08-15, voyant l'onglet Fiches : *« il y a le
     * "Système Officiel" de Dune qui ne correspond pas à la réalité et que je
     * ne peux pas effacer »*. Il avait toutes les raisons de s'y perdre : trois
     * cartes voisines s'appelaient « Dune : Aventures dans l'Imperium »,
     * « Fiche de Personnage Dune » et « Fiche de Chevalier des Tempêtes », sans
     * que rien ne dise laquelle était quoi.
     *
     * C'est la même confusion pilote/gabarit que celle corrigée la veille dans
     * l'écran de création de personnage, où un sélecteur intitulé « Système de
     * Jeu » listait des fiches.
     *
     * L'identifiant, lui, ne bouge pas : `dune` est asserté par
     * `duneReference.test.ts`, `DescripteurDeJet.test.ts` et
     * `controlesDuPilote.test.ts` — c'est l'étalon qui les calibre.
     */
    name: 'Dune — fiche de référence',
    emoji: '🏜️',
    isBuiltin: true,
    sections: [
        {
            id: 'competences',
            // « La compétence répond à ce que fait le personnage. » Bornes 4 à 8.
            label: 'Compétences',
            fields: [
                { id: 'analyse', label: 'Analyse', type: 'number', defaultValue: 4, max: 8 },
                { id: 'combat', label: 'Combat', type: 'number', defaultValue: 4, max: 8 },
                { id: 'discipline', label: 'Discipline', type: 'number', defaultValue: 4, max: 8 },
                { id: 'mobilite', label: 'Mobilité', type: 'number', defaultValue: 4, max: 8 },
                { id: 'rhetorique', label: 'Rhétorique', type: 'number', defaultValue: 4, max: 8 },
            ],
        },
        {
            id: 'principes',
            // « Le principe répond à pourquoi il agit. » Mêmes bornes : le seuil
            // d'un test est la somme d'une compétence et d'un principe, soit 8 à 16.
            label: 'Principes',
            fields: [
                { id: 'devoir', label: 'Devoir', type: 'number', defaultValue: 4, max: 8 },
                { id: 'domination', label: 'Domination', type: 'number', defaultValue: 4, max: 8 },
                { id: 'foi', label: 'Foi', type: 'number', defaultValue: 4, max: 8 },
                { id: 'justice', label: 'Justice', type: 'number', defaultValue: 4, max: 8 },
                { id: 'verite', label: 'Vérité', type: 'number', defaultValue: 4, max: 8 },
            ],
        },
        {
            id: 'ressources',
            label: 'Ressources',
            fields: [
                // Départ 1, bornes 0 à 3. À zéro, aucune relance ni réussite
                // automatique ; à trois, les gains sont perdus.
                { id: 'determination', label: 'Détermination', type: 'gauge', defaultValue: 1, max: 3 },
                { id: 'progression', label: 'Points de progression', type: 'number', defaultValue: 0 },
            ],
        },
        {
            id: 'identite',
            label: 'Identité',
            fields: [
                { id: 'maison', label: 'Maison', type: 'text', defaultValue: '' },
                { id: 'archetype', label: 'Archétype', type: 'text', defaultValue: '' },
                { id: 'ambition', label: 'Ambition', type: 'textarea', defaultValue: '' },
            ],
        },
        {
            id: 'traits',
            // Les traits portent aussi les blessures : « survivre à la défaite »
            // applique un trait personnel négatif. Pas de jauge, du texte.
            label: 'Traits, talents et atouts',
            fields: [
                { id: 'traits', label: 'Traits', type: 'textarea', defaultValue: '' },
                { id: 'talents', label: 'Talents', type: 'textarea', defaultValue: '' },
                { id: 'specialisations', label: 'Spécialisations (une par ligne)', type: 'textarea', defaultValue: '' },
                { id: 'atouts', label: 'Atouts', type: 'textarea', defaultValue: '' },
            ],
        },
    ],
};

export const DEFAULT_SHEET_TEMPLATES: SheetTemplate[] = [
    DUNE_TEMPLATE,
    {
        id: 'generic',
        name: 'Generic',
        emoji: '📋',
        isBuiltin: true,
        defaultNotebookUrl: 'https://notebooklm.google.com/notebook/generic-default',
        sections: [
            {
                id: 'stats',
                label: 'Statistics',
                fields: [
                    { id: 'stat1', label: 'Stat 1', type: 'gauge', defaultValue: 50 },
                    { id: 'stat2', label: 'Stat 2', type: 'gauge', defaultValue: 50 },
                ],
            },
            {
                id: 'info',
                label: 'Information',
                fields: [
                    { id: 'info1', label: 'Info 1', type: 'text', defaultValue: '' },
                ],
            },
        ],
    },
];
