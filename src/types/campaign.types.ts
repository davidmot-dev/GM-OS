/**
 * GM-OS v6 — Campaign Domain Types
 *
 * Regroupe les interfaces liées aux campagnes et à la configuration de layout.
 *
 * @module types/campaign
 */

import type { ModuleID, ThemeID } from '../store/useSessionStore';

/** 07/10/2026, David : pointillés, gras et couleur indépendants pour les liens de Trame. */
export interface StyleDeLienDeTrame {
    depart?: 'haut' | 'bas' | 'gauche' | 'droite';
    arrivee?: 'haut' | 'bas' | 'gauche' | 'droite';
    trace?: 'continu' | 'tirets' | 'points';
    epaisseur?: 'fin' | 'normal' | 'gras' | 'tres-gras';
    couleur?: 'accent' | 'texte' | 'succes' | 'alerte' | 'info' | `#${string}`;
    /** 07/10/2026, David : commentaires, accroches multiples et trajets manuels. */
    commentaire?: string;
    pointDepart?: 1 | 2 | 3;
    pointArrivee?: 1 | 2 | 3;
    pointsDePassage?: PointDeTrame[];
}

export type PointDeTrame = { x: number; y: number };
export type EspacementDeTrame = 'compact' | 'equilibre' | 'aere';
export type FormeDeTrame = 'automatique' | 'etoile' | 'ligne' | 'colonne' | 'arbre' | 'grille';
export interface TrajetDeTrame {
    points: PointDeTrame[];
    depart: NonNullable<StyleDeLienDeTrame['depart']>;
    arrivee: NonNullable<StyleDeLienDeTrame['arrivee']>;
    positionDepart: PointDeTrame; positionArrivee: PointDeTrame;
    pointDepart?: 1 | 2 | 3; pointArrivee?: 1 | 2 | 3;
    etiquette?: PointDeTrame; libelle?: string;
}
export interface OrganisationDeTrame {
    positions: Record<string, PointDeTrame>;
    trajets: Record<string, TrajetDeTrame>;
    groupes: { id: string; nom: string; x: number; y: number; largeur: number; hauteur: number; membres: string[] }[];
    espacement: EspacementDeTrame;
    /** Absente dans les dispositions antérieures au menu de formes. */
    forme?: FormeDeTrame;
}
export interface DispositionPrecedenteDeTrame {
    positionsVivantes: Record<string, PointDeTrame>;
    epingles?: Record<string, PointDeTrame>;
    positions?: Record<string, PointDeTrame>;
    fige?: boolean;
    organisation?: OrganisationDeTrame;
}

// ─────────────────────────────────────────────
// Layout
// ─────────────────────────────────────────────

export interface LayoutConfig {
    activeModule: ModuleID;
    isAIPanelOpen: boolean;
    isTacticalPanelOpen: boolean;
    theme: ThemeID;
    themeColor: string;
}

export type CurrentView =
    | 'modules-du-jeu'
    | 'cockpit'
    | 'campaign-details'
    | 'campaign-editor'
    | 'npc-gallery'
    | 'social-graph'
    | 'world-atlas'
    | 'library'
    | 'players'
    | 'templates'
    | 'session-prep'
    | 'session-focus'
    | 'timeline-wiki'
    | 'trame'
    | 'forge'
    | 'template-editor'
    | 'driver-editor'
    | 'storyboard'
    | 'deck-library'
    | 'deck-player'
    | 'rulebook'
    | 'rule-workshop'
    | 'campaign-form'
    /** La fiche du groupe de la campagne — la Cabale de NOC (`GameDriver.ficheDeGroupe`). */
    | 'group-sheet'
    /** Le Temps sacré de RuneQuest, la fin de l'année au poste du meneur (registre § 320, lot 2, 05/12/2026). */
    | 'temps-sacre';


// ─────────────────────────────────────────────
// Campaign
// ─────────────────────────────────────────────

/** Le groupe d'une campagne — voir `Campaign.groupe`. */
export interface GroupeDeCampagne {
    /** L'identifiant de sa fiche dans la bibliothèque du moteur, une fois liée. */
    ficheId?: string;
    /** Les valeurs de la fiche, sous les identifiants de sa correspondance. */
    sheetData: Record<string, unknown>;
    /** Quand GM-OS a écrit ces valeurs pour la dernière fois — l'arbitre à l'ouverture. */
    donneesModifieesLe?: number;
}

export interface Campaign {
    /** SR-A4/A6 : arbitrages, reçus et flotte, emportés par l’archive de campagne. */
    suiviShadowrun?: import('../modules/dice/systemes/tableDeShadowrun').TableShadowrun;
    /** COC-A1 : reçus de coups, conservés au rechargement et à l’export natif. */
    recusCoc?: string[];
    /**
     * **Les hypothèses de l'affaire** — Crimes, C5 (2026-10-23), livre p. 437-438 :
     * les théories que la table formule, notées par le meneur. L'outil ne les
     * valide jamais ; le meneur peut en écarter une, et la rouvrir.
     */
    hypothesesDEnquete?: { id: string; texte: string; style?: string; quand: number; ecartee?: boolean }[];
    /** R7 : secrets MJ et prédictions personnelles, filtrés avant chaque diffusion joueur. */
    rddAstrologie?: import('../modules/session/logic/astrologieDuVoyageur').AstrologieVoyageur;
    /**
     * RuneQuest, le Temps sacré (registre § 320, lot 2, 05/12/2026) : l'année en cours, ce qu'on retient
     * de chaque aventurier et les bilans des années closes. Écrit par la seule vue du Temps sacré ;
     * retiré de ce qui part vers les tablettes (`caviarderPourLesJoueurs`).
     */
    tempsSacreRuneQuest?: import('../modules/session/logic/tempsSacreDeLaCampagne').TempsSacreDeLaCampagne;
    id: string;
    name: string;
    system: string;
    description?: string;
    synopsis?: string;
    notes?: string;
    gmNotes?: string;
    activeSessionId?: string;
    wallpaperUrl?: string;
    activeLocationIds: string[];
    ragPath?: string;
    aiPersonas?: Record<string, string>;
    /**
     * La disposition de l'**atelier** — hors séance.
     *
     * Elle porte son nom d'origine, et c'est la migration : les campagnes
     * écrites avant l'axe N n'en ont qu'une, et c'est celle-là. *Renommer ce
     * champ aurait fait repartir tout le monde d'une disposition vide, sans que
     * personne comprenne pourquoi.*
     */
    layoutConfig?: LayoutConfig;
    /**
     * La disposition de la **table** — pendant une séance ouverte. Axe N.
     *
     * *« On retrouve son atelier tel qu'on l'a laissé le samedi matin, et sa
     * table telle qu'on l'a laissée le samedi soir. »*
     *
     * Absente tant que le meneur n'a rien réglé en séance : on retombe alors sur
     * celle de l'atelier, plutôt que sur une disposition vide. **Un régime qui
     * démarre nu n'est pas un second régime, c'est une perte.**
     */
    layoutConfigPartie?: LayoutConfig;
    notebookUrl?: string;
    systemPath?: string;
    campaignPath?: string;
    obsidianPath?: string;
    /**
     * La langue dans laquelle la Forge écrit cette campagne — un code, `fr`, `en`…
     *
     * **Réglage par campagne, décidé par David le 2026-08-17** : on peut forger
     * depuis un livre anglais et vouloir un résultat en français, ou garder une
     * campagne dans sa langue d'origine pendant que le reste passe au français.
     * Le corpus du système porte le sien de son côté ; les deux ne se croisent
     * jamais, chaque forge lisant ses propres fiches.
     *
     * Absent : la langue de l'interface sert de repli. *On ne fait pas payer une
     * nouveauté à l'existant.*
     */
    langueDeForge?: string;
    /**
     * **Le thème du jeu s'applique-t-il à cette campagne ?** — réglage par
     * campagne, décidé par David le 2026-09-29.
     *
     * `false` : l'interface garde le thème de base, même si le jeu a une peau
     * (`docs/systems/<jeu>/theme/`). Absent : le thème du jeu s'applique, comme
     * avant le réglage. *On ne fait pas payer une nouveauté à l'existant.*
     */
    themeDuJeu?: boolean;
    /** Torg : le ou les cosms (deux en zone mixte) quand la scène n'en dit rien — `GameDriver.cosms`. */
    /**
     * **L'identité visuelle de la campagne** (2026-10-17) : elle **complète**
     * celle du jeu (`mode` absent ou `complete`), ou la **remplace** — le jeu
     * donne le défaut, la campagne surcharge, comme pour les thèmes.
     */
    identiteVisuelle?: import('./drivers').IdentiteVisuelle & { mode?: 'complete' | 'remplace' };
    cosmsParDefaut?: string[];
    /**
     * **Le groupe de la campagne** — la Cabale de NOC, quand le pilote déclare
     * une `ficheDeGroupe`. Créé à la première ouverture de sa fiche.
     *
     * Sur la campagne et non chez un joueur : c'est un personnage commun à toute
     * la table. Il porte ce que l'hôte des fiches attend d'un personnage, et
     * rien de plus — la fiche HTML fait foi, ses valeurs redescendent ici.
     */
    groupe?: GroupeDeCampagne;
    /**
     * **Les règles optionnelles que la table a retenues** — Symbaroum, 2026-10-23
     * (Mort subite, attaques parfaites, relances… p. 183–184). Sur la campagne :
     * c'est un choix du groupe, pas d'un personnage ni du jeu. Absente : aucune.
     */
    reglesOptionnelles?: Record<string, boolean>;

    /**
     * Quand la campagne a été clôturée. C'est elle qui la range.
     *
     * **Il n'existait aucun statut de campagne** — relevé par David le
     * 2026-08-20. On pouvait achever un acte, terminer une scène, clore une
     * séance, mais jamais dire d'une campagne qu'elle est finie : elle restait
     * indéfiniment dans la bibliothèque au même rang que celle qu'on joue ce
     * soir.
     *
     * **Une date et non un booléen**, comme `Scene.termineeLe` : *quand* une
     * campagne s'est achevée est une information qu'on relit des années après,
     * et un `true` ne la porte pas.
     *
     * **Clôturer n'efface rien** — c'est la règle déjà tenue par l'acte achevé
     * et la scène terminée. La campagne reste lisible, ses fiches consultables,
     * et rouvrir est un simple geste. Ce qu'elle emporte est décrit par
     * `laTrameALaCloture` : les scènes jamais jouées deviennent annulées, celles
     * qu'on a jouées sans les clore deviennent terminées.
     */
    clotureeLe?: number;

    // Social Graph Optimization
    /** L'instantané pris au verrouillage : TOUS les nœuds, tels qu'ils étaient. */
    nodePositions?: Record<string, { x: number; y: number }>;
    isGraphLocked?: boolean;
    /**
     * **Les nœuds que le meneur a posés à la main.**
     *
     * *Défaut signalé par David le 2026-09-03 : « dès que je libère les
     * positions, tout se remélange et je n'arrive pas à repositionner les choses
     * facilement ».*
     *
     * Distinct de `nodePositions`, et il faut qu'il le soit : celui-ci est une
     * **capture en bloc** prise au verrouillage, celui-là une suite de
     * **décisions**. Les confondre ferait qu'un déverrouillage épinglerait tout
     * le graphe — soit exactement le verrou qu'on vient de lever.
     *
     * Une décision passe donc devant une capture, verrouillé ou non.
     */
    noeudsEpingles?: Record<string, { x: number; y: number }>;

    /* ── Le graphe de la TRAME, et pourquoi il ne partage pas les trois champs
         du dessus ────────────────────────────────────────────────────────────

      ⛔ **Découvert en préparant l'écran, le 2026-09-22.** Le graphe de la trame
      et le Nexus social montrent les **mêmes PNJ**. Réemployer `nodePositions`
      et `noeudsEpingles` aurait voulu dire que déplacer Kessler dans la trame le
      déplaçait aussi dans le Nexus, et que « figer » l'un figeait l'autre —
      *un défaut qu'on aurait mis sur le compte de d3*.

      ⭐ Ce qui EST partagé, c'est la seule chose qui compte : `placerLeNoeud`,
      la règle `x/y` contre `fx/fy` qui a corrigé le remélange du 2026-09-03. Les
      champs sont deux, la règle est une. */

    /** L'instantané pris au figeage du graphe de trame. */
    positionsDeLaTrame?: Record<string, { x: number; y: number }>;
    /** Les nœuds de la trame posés à la main. Une décision, pas une capture. */
    noeudsEpinglesDeLaTrame?: Record<string, { x: number; y: number }>;
    trameFigee?: boolean;
    /** Apparence par identité de lien ; distincte des positions et des liens métier. */
    stylesDesLiensDeTrame?: Record<string, StyleDeLienDeTrame>;
    organisationDeLaTrame?: OrganisationDeTrame;
    dispositionPrecedenteDeTrame?: DispositionPrecedenteDeTrame;
}
