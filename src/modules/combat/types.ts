import type { HealthSystem } from '../session/useSessionOSStore';

/**
 * Représente un effet d'état appliqué à un combattant (ex: Brûlé, Étourdi).
 */
export interface StatusEffect {
    /** Identifiant unique de l'instance d'effet */
    id: string; 
    /** Nom de l'effet (utilisé pour les conflits et la logique) */
    name: string;
    /** Durée en rounds (0 = infini) */
    duration: number; 
    /** Icône représentative (Emoji ou nom Lucide) */
    icon: string; 
}

/**
 * Entité participant à un combat.
 * Peut être liée à un personnage joueur (PC) ou un PNJ (NPC).
 */
export interface Combatant {
    /** Le dernier coup Torg et ses suites explicites, pour ne pas les appliquer deux fois. */
    suiteTorg?: import('../dice/systemes/torgPersonnage').SuiteDeCoupTorg;
    actionsSouffranceTorg?: string[];
    alien?: import('../dice/systemes/actionsAlien').ActionsDuCombattantAlien;
    id: string;
    name: string;
    /** Valeur d'initiative pour l'ordre de passage */
    init: number;
    /**
     * Le round où ce combattant a reçu une carte par échange (Blade Runner, p. 65) :
     * il ne peut pas l'échanger de nouveau pendant ce round.
     */
    echangeAuRound?: number;
    /**
     * Ce qui départage deux initiatives égales — Symbaroum : la Vigilance, puis
     * un d20 relancé entre ex aequo (p. 161). Tiré avec l'initiative, gardé
     * pour que l'ordre établi ne change plus (`combat.departages`).
     */
    departage?: number[];
    /**
     * Points de vie — **facultatifs, parce que tous les jeux n'en ont pas.**
     *
     * Chez Dune, « il n'existe aucune jauge numérique de santé ou de fatigue sur
     * la feuille de personnage » : vaincre un personnage est une tâche étendue.
     * Tant que ces champs étaient obligatoires, un tel combattant naissait avec
     * des PV inventés — et un 0 ressemble à un mourant quand il ne veut dire que
     * « ce jeu ne compte pas comme ça ».
     *
     * L'autorité est `healthSystem` quand il est présent. `hp` reste pour les
     * systèmes qui en ont, et son absence est une information : elle se lit
     * « pas de jauge », jamais « jauge à zéro ».
     */
    hp?: number;
    hpMax?: number;
    /**
     * Ses PV peuvent passer sous zéro : inconscient, pas mort — Argyropée, 12/11/2026
     * (`session/logic/santeSousZero.ts`). Posé par `addCombatant` d'après le pilote.
     */
    santeSousZero?: boolean;
    /** Indique si le combattant est un PJ */
    isPlayer: boolean;
    /** Faction pour l'affichage et l'IA (Ami, Ennemi, Neutre) */
    faction: 'player' | 'enemy' | 'neutral' | 'ally';
    /** ID du combattant actuellement ciblé */
    targetId?: string;
    /** Lien vers l'ID du PlayerCharacter dans Session-OS (si isPlayer: true) */
    sourcePlayerId?: string; 
    /** Lien vers l'ID de l'entité NPC/Monstre dans Session-OS (si isPlayer: false) */
    sourceEntityId?: string; 
    /** URL de l'avatar ou du jeton */
    avatar?: string;
    /** Liste des effets d'état actifs */
    statuses: StatusEffect[];
    /** Notes de roleplay de l'entité */
    roleplayingNotes?: string;
    /** Informations secrètes du MJ */
    gmSecretInfo?: string;
    /**
     * D'ou vient un adversaire fabrique par l'atelier.
     *
     * **Porte par le combattant, et c'est le point.** L'archetype et le rang
     * sont connus a la seconde ou on le fabrique, et perdus des qu'on ferme
     * l'atelier. Sans eux, le ranger au bestiaire depuis sa fiche obligerait a
     * les redemander — ou a inventer « quelconque / pietaille » pour un boss.
     * *Une information qu'on possede au moment ou on la produit ne se redemande
     * pas plus tard : elle voyage.*
     *
     * Absente pour tout combattant ajoute autrement, et c'est une information :
     * elle se lit « celui-la n'a pas ete fabrique ».
     */
    origineFabriquee?: import('./logic/promotionDuCombattant').OrigineFabriquee;
    /**
     * **Une créature du livre** (bestiaire du pilote, § 210 étape D, 05/11/2026) : son identifiant,
     * pour que « Garder le plateau comme rencontre » sache la nommer et que le plateau la reconnaisse.
     */
    origineDuLivre?: { creatureId: string };
    /**
     * **Traveller : l'embuscade comprise dans `init`** (TRV-A4, 27/11/2026) — MD+6 ou MD−6 « pour le
     * premier round seulement » (p. 71) ; `nextTurn` le retire au round 2 et refait l'ordre.
     */
    bonusDEmbuscade?: number;
    /**
     * **La dernière attaque de ce combattant** (registre § 263, T6, 19/11/2026 ; décision D4 de
     * David : « Oui, retenue sur le combattant ») : les champs que son jet a composés —
     * `{ attribut: 'agilite', competence: 'armesAFeu' }` — et leur libellé, « Agilité + Armes à
     * feu ». « Attaquer » les propose d'emblée. Un seul écrivain, `retenirLAttaque` ; elle vit sur
     * le plateau (`gmos-combat-storage`) et disparaît avec le combattant, jamais recopiée sur la
     * fiche de campagne.
     */
    derniereAttaque?: { champs: Record<string, string>; libelle: string };
    /**
     * **L'Avantage de Warhammer** (T6, 30/12/2026, p. 164) : ses points, le dernier Round où il en a
     * gagné, et le dernier Round dont la fin est réglée. Écrit par `reglerLAvantage` et
     * `cloreLeRoundDeWarhammer` seulement ; il vit sur le plateau et finit avec le combat.
     *
     * `empoigneAvec` (T13, 01/01/2027, p. 163) : l'autre Empoigné, écrit par `empoigner` et
     * `finirLEmpoignade`. Le lien ne vaut que réciproque : le lire par `logic/empoignadeDeWarhammer.ts`.
     */
    warhammer?: { avantage: number; gagneAuRound?: number; regleAuRound?: number; empoigneAvec?: string;
        /** Il est à cheval (T14, 01/01/2027, p. 163) ; `force`, celle de la monture, pour une Charge. Écrit par `mettreEnSelle`. */
        monture?: { force?: number } };
    /**
     * **Un être désincarné** — l'esprit de RuneQuest (registre § 315, 04/12/2026,
     * `logic/espritDeRuneQuest.ts`) : un POU, un CHA, des PM, **ni points de vie ni
     * localisations** (p. 365). Le plateau ne lui invente pas de santé, sa carte n'affiche ni
     * jauge de PV ni coups localisés, et les rangs d'action le rangent au RA 12 (p. 368).
     */
    desincarne?: true;
    /** Statistiques additionnelles (Mana, Santé Mentale, etc.) */
    extraStats?: Record<string, { value: number; max: number }>; 
    resistances?: string[];
    vulnerabilities?: string[];
    immunities?: string[];
    /** Système de santé spécifique (ex: D&D 5e, Savage Worlds) */
    healthSystem?: HealthSystem;
    /** Données de fiche locales (force, santé, sang-froid, etc.) */
    // Même fiche que le personnage source, suivis persistants structurés compris.
    sheetData?: Record<string, unknown>;
    /**
     * **Une horde** — Torg, règle optionnelle (2026-10-14) : un combattant qui en
     * représente plusieurs, au Choc commun. Voir `logic/sbiresEtHordes.ts`.
     */
    horde?: import('./logic/sbiresEtHordes').Horde;
    /**
     * **Au sol**, dit à la table à la place de la fiche de l'adversaire, qui n'y part plus (30/12/2026) :
     * RuneQuest donne +40 % contre lui (p. 147). Posé à l'émission par `annoncerQuiEstAuSol`, jamais gardé.
     */
    auSol?: true;
}
