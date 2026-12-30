/**
 * GM-OS v6 — Entity Domain Types
 *
 * Regroupe toutes les interfaces liées aux entités de combat et de jeu
 * (PNJ, monstres, blessures, états...).
 * 
 * @module types/entity
 */

// ─────────────────────────────────────────────
// Health & Damage
// ─────────────────────────────────────────────

export interface DamageImpact {
    /** Torg : une même action à plusieurs cibles ne rend qu'un point de Choc par Souffrance. */
    torg?: { actionId: string };
    /** COC-A1/A2/A3 : reçu du coup, critique et touche de bande explicites. */
    coc?: { id?: string; critique?: boolean; touche?: boolean };
    /** SR-A1 : une blessure directe de drain, ou une méthode de soins explicite. */
    shadowrun?: { gravite?: import('../modules/dice/systemes/shadowrun').Gravite;
        origine?: import('../modules/dice/systemes/suiviDeShadowrun').OrigineDeBlessure;
        soin?: import('../modules/dice/systemes/suiviDeShadowrun').SoinShadowrun; blessureId?: string; heures?: number };
    /** Les périls Alien ne tirent pas les critiques humains ; suffoquer n'est pas subir des dégâts. */
    procedureAlien?: 'survie' | 'suffocation' | 'acide';
    value: number;
    type?: string;
    location?: string;
    /** Warhammer (T6) : le compte du coup, dit au journal — « Épée 7 + DR 5 = 12 ; Endurance − 3 ». */
    calcul?: string;
    /** RuneQuest : une attaque critique ignore l'armure de la zone (p. 200), RQ-A3. */
    sansArmure?: boolean;
    isRecovery?: boolean;
}

export interface PersistenceBadge {
    id: string;
    label: string;
    description: string;
    severity: 'minor' | 'major' | 'critical';
    location?: string;
}

/**
 * Les cinq façons dont un jeu compte les dégâts.
 *
 * **Pourquoi une union et non `string`.** `HealthInterpreter` en connaît cinq et
 * `HealthManager` les propose toutes, mais `defaultHealthType` n'en déclarait que
 * trois : un pilote ne pouvait pas dire « blessures » ni « cases », et rien ne
 * le signalait. Un type ouvert laisse aussi passer les noms voisins — c'est
 * `'clock'` au singulier, écrit côté tablette, qui n'a jamais rien affiché.
 */
export type HealthSystemType = 'hp' | 'clocks' | 'anatomy' | 'wounds' | 'boxes';

export interface HealthSystem {
    type: HealthSystemType;
    data: Record<string, unknown>;
    state: 'healthy' | 'scratched' | 'wounded' | 'critical' | 'dead';
    badges: PersistenceBadge[];
}

// ─────────────────────────────────────────────
// Relations
// ─────────────────────────────────────────────

export interface EntityRelation {
    targetId: string;
    targetType: 'pc' | 'npc';
    /**
     * **La nature du lien, sous son nom canonique.** Elle décide de la couleur
     * et de la physique du graphe, et ne change jamais d'une campagne à
     * l'autre — voir `session/logic/relationsSociales.ts`.
     */
    type: 'ally' | 'neutral' | 'hostile' | 'family' | 'romantic' | 'mentor' | 'rival' | 'other';
    /**
     * **Le nom que le meneur donne à CETTE relation** — « Serment de sang »,
     * « Dette de jeu ». Facultatif : sans lui, on affiche le nom de la nature.
     *
     * *C'est le patron de `RangeInfo` du Cortex* : un canonique qui sert à
     * comparer, un libellé qui sert à lire. Un type entièrement libre aurait
     * rendu la palette et la physique indécidables ; ici « Serment de sang »
     * fondé sur `ally` s'attire et se colore comme une alliance, et porte son
     * nom. Aucune donnée existante n'est invalidée.
     */
    libelle?: string;
    description: string;
}

// ─────────────────────────────────────────────
// Entity (NPC / Monster)
// ─────────────────────────────────────────────

export interface Entity {
    id: string;
    name: string;
    type: 'pc' | 'npc' | 'monster';
    role: 'ally' | 'neutral' | 'hostile' | 'boss';
    status: 'alive' | 'injured' | 'dead' | 'unknown';
    avatar: string;
    hp: number;
    maxHp: number;
    ac: number;
    speed: number;
    initiative: number;
    description: string;
    roleplayingNotes: string;
    gmSecretInfo: string;
    linkedMapIds: string[];
    campaignId: string;
    sourceRef?: string;
    templateId?: string;
    sheetData?: Record<string, unknown>;
    healthSystem?: HealthSystem;
    relations?: EntityRelation[];
    faction?: string;
    isVisibleByPlayers?: boolean;
    /**
     * **La première fois que ce PNJ a été montré aux joueurs** (2026-10-12).
     * David : un PNJ montré une fois reste « rencontré », avec la scène et la
     * date — pour le résumé, et pour ne plus se demander « l'ont-ils déjà vu ? ».
     * Posé une seule fois : le cacher ensuite ne l'efface pas.
     */
    vuParLesJoueurs?: { le: number; sceneId?: string };
    /**
     * **La voix de ce PNJ, réglée une fois et rappelée ensuite.**
     *
     * Le profilage vocal existait depuis toujours — mais uniquement sur les
     * entités de NPC-OS, un module à part. Les PNJ de la campagne, qui sont les
     * cent et quelques que le meneur joue vraiment, n'avaient pas de champ pour
     * en porter un : la case « Sync PNJ » recalculait des réglages par mots-clés
     * à chaque bascule de sélection, et les écrasait aussitôt. *Une voix qu'on
     * doit refabriquer à chaque fois n'est pas un profil, c'est un réglage.*
     *
     * Facultatif : un PNJ sans profil retombe sur les mots-clés, exactement
     * comme avant.
     */
    voiceProfile?: import('../modules/voice/types').ProfilVocal;
    /** Ce qu'il avait comme personnage joueur, s'il en a été un (§ 268) — `transformation.types.ts`. */
    reserveDeTransformation?: import('./transformation.types').ReserveDeTransformation;
}
