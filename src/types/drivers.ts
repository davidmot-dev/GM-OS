// src/types/drivers.ts
import type { InventoryItem } from './player.types';
import type { RegleDeCombatAlien } from '../modules/dice/systemes/combatAlien';
import type { ReferenceDeModuleDuJeu } from '../modules/modulesDuJeu/types';

export type DiceRollLogic = 'sum' | 'highest' | 'lowest' | 'count-success' | 'd100-low' | 'd100-high';
export type LootRollMode = 'weighted' | 'independent';

export interface LootEntry {
    name: string;
    /**
     * Deux sens selon `rollMode`, et c'est délibéré :
     * - `weighted` — un **poids relatif** ; un seul gagnant parmi la liste ;
     * - `independent` — un **pourcentage de chance** ; chaque ligne est testée.
     *
     * *Le même nombre veut dire deux choses.* L'éditeur de la Forge le dit
     * maintenant en toutes lettres au lieu de le cacher derrière une case à
     * cocher : « poids » d'un côté, « % de chance » de l'autre.
     */
    weight: number;
    /**
     * `table` imbrique une autre table **du pilote**.
     * `oracle` tire sur une table **de Table-OS** (`databases/tables/`) et verse
     * ce que son entrée déclare — voir `metadata.oracleUnivers` / `oracleTable`.
     * `catalogue` **désigne** un objet du catalogue du pilote (`metadata.catalogueId`),
     * résolu au tirage : corriger l'objet corrige la table (registre § 264, décision
     * de David du 19/11/2026, « Lien vivant »). `name` garde son nom pour l'affichage.
     */
    type: 'item' | 'table' | 'currency' | 'other' | 'oracle' | 'catalogue';
    minAmount?: number | string; // Supporte les formules comme "1d6"
    maxAmount?: number;
    /** Métadonnées versées à l'inventaire ; la quantité peut être une formule de dés. */
    metadata?: InventoryItem['properties'] & { quantityFormula?: number | string; catalogueId?: string };
}

/**
 * **Les mots que ce jeu emploie pour parler de butin.**
 *
 * Loot-OS parlait de « pièces d'or » et d'« objets magiques » à tous les jeux,
 * Blade Runner et Alien compris — l'échelle commune→légendaire et la monnaie
 * étaient codées en dur, dans le panneau comme dans l'invite de l'IA. C'est la
 * même faute que les points de vie à `10` : *une valeur qui dépend du jeu ne peut
 * pas vivre en dur dans un écran.*
 *
 * Facultatif : sans déclaration, GM-OS reste neutre — « valeur », « objets
 * remarquables » — et les pilotes existants ne changent pas de comportement.
 */
export interface VocabulaireDuButin {
    /** « Eurodollars », « pièces d'or », « Cred ». */
    monnaie?: string;
    /**
     * Les paliers, du plus banal au plus rare. Le premier est le palier par
     * défaut : c'est lui qui ne compte pas comme remarquable.
     */
    raretes?: Array<{ id: string; label: string }>;
}

/**
 * **Le catalogue d'équipement du jeu** — registre § 203, 02/11/2026.
 *
 * David : *« Est-ce qu'on ne devrait pas faire une section équipement dans le
 * pilote ? »* Une arme n'existait que sur la fiche d'un personnage, recopiée à
 * la main (pour Alien, des lignes de texte que relit `equipementsAlien`) ; une
 * faute de frappe changeait le jet. Les chiffres du livre, eux, sont relus
 * dans le corpus.
 *
 * **Quatre familles**, décidées par David : les armes, les protections, les
 * véhicules, le matériel. Un implant ou un anneau magique est du matériel à
 * effets, avec une étiquette. **Le socle est commun, les colonnes sont celles
 * du jeu** : Alien déclare bonus, dégâts et portée ; on ne type pas d'avance
 * les armes de RuneQuest. Plan : `documentation/Planning/2026-11-02-catalogue-d-equipement.md`.
 */
export type FamilleDObjet = 'arme' | 'protection' | 'vehicule' | 'materiel';

/** Une caractéristique qu'un jeu donne à une famille — « Dégâts », « Réserve d'air ». */
export interface ColonneDuCatalogue {
    /** La clé des `valeurs` de l'objet — `degats`. */
    id: string;
    libelle: string;
    /**
     * `nombre` : ce que lit une mécanique (le bonus d'une arme d'Alien). Une
     * valeur écrite en toutes lettres y est signalée, pas refusée : les dégâts
     * d'une grenade s'écrivent « Puissance 9 ».
     */
    nature: 'nombre' | 'texte';
}

/**
 * Ce qu'un objet change — les palmes M11 : +2 en Mobilité sous l'eau.
 *
 * **Rappelé au jet, jamais appliqué d'office** (décision de David, 02/11) : la
 * condition est narrative, et un bonus ajouté sans savoir si l'on est sous
 * l'eau se tromperait en silence.
 */
export interface EffetDObjet {
    /** Ce que l'effet vise : une compétence, un attribut, une ressource — `mobilite`. */
    cible: string;
    valeur?: number;
    /** « sous l'eau », « dans l'environnement correspondant ». */
    condition?: string;
    /** L'effet tel que le livre le dit. */
    texte: string;
}

export interface ObjetDuCatalogue {
    id: string;
    famille: FamilleDObjet;
    nom: string;
    /** Le nom de l'autre édition — « M108 Buckshot Canisters ». */
    nomOriginal?: string;
    /** Le classement du livre — « Pistolets », « Armes lourdes ». */
    categorie?: string;
    /** « implant », « magique » : de quoi filtrer, pas une famille. */
    etiquettes?: string[];
    /** Les caractéristiques, par identifiant de colonne de la famille. */
    valeurs: Record<string, string | number>;
    /** « Perce-armure », « Mode automatique ». */
    proprietes?: string[];
    poids?: string;
    cout?: string;
    description?: string;
    effets?: EffetDObjet[];
    /**
     * Les objets qu'il emporte, **par référence** : la CCC5 et son AK-104S, le
     * M577 et ses tourelles. On corrige le M41A une fois, et chaque véhicule
     * qui l'embarque suit.
     */
    contient?: string[];
    /** D'où viennent les chiffres — le livre ou le supplément, la page imprimée, la fiche relue. */
    source?: { livre: string; page?: number; fiche?: string };
}

export interface CatalogueDEquipement {
    colonnes: Partial<Record<FamilleDObjet, ColonneDuCatalogue[]>>;
    objets: ObjetDuCatalogue[];
}

/**
 * **Le bestiaire du jeu, ses créatures prises au livre** — registre § 210, étape A, 05/11/2026.
 *
 * David : *« il faudrait aussi être capable d'intégrer automatiquement les bestiaires à partir des
 * bouquins de règles / suppléments »* ; les créatures vivent **dans le pilote** (décision du
 * 05/11), comme le catalogue : elles partent avec l'export et se corrigent une fois. Le bestiaire du
 * meneur (`useBestiaireStore`) garde les gabarits qu'il fabrique ; les deux se rejoignent à l'usage.
 *
 * **Le socle est commun, les colonnes sont celles du jeu**, et chacune dit le champ de la fiche
 * qu'elle remplit : une créature posée sur le plateau reçoit une vraie fiche de plateau, que les
 * mécaniques existantes lisent (Protection d'Alien, pistes de Degenesis, zones de RuneQuest).
 * Plan : `documentation/Planning/2026-11-04-bestiaire-du-pilote.md`.
 */
export interface ColonneDuBestiaire {
    /** La clé des `valeurs` de la créature — `sante`. */
    id: string;
    libelle: string;
    /** `nombre` : ce que lit une mécanique ; une valeur en lettres y est signalée, pas refusée. */
    nature: 'nombre' | 'texte';
    /** Le champ de la fiche qu'elle remplit quand la créature entre en jeu — `protection`. */
    champ?: string;
    /**
     * **Son rôle dans une mécanique du jeu** (§ 210, étape E, 05/11/2026) — Alien : `vitesse`,
     * `sante`, `protection`, `acide` ou `competence` du profil xénomorphe. Déclaré dans l'éditeur,
     * proposé d'après le libellé au remplissage : rien n'est deviné en silence.
     */
    role?: string;
}

/** Une attaque écrite dans le livre : le résultat du dé, son nom, ce qu'elle fait. */
export interface LigneDAttaque {
    /**
     * « 1 », « 1-2 », « 3 » : l'attaque se tire au dé (Alien). **Vide** pour une attaque qui ne se
     * tire pas, et qui porte alors ses `degats` (Cthulhu Hack).
     */
    de: string;
    nom: string;
    effet: string;
    /**
     * **Les dégâts fixes de l'attaque** (registre § 263, T14, 19/11/2026) — Cthulhu Hack : le meneur
     * ne lance jamais de dé ; un investigateur qui rate sa Sauvegarde subit ces dégâts (livre, p. 48).
     * « Revolver (4 dégâts) » → 4.
     */
    degats?: number;
    /** Combien de fois l'attaque compte dans un round — « Matraque (2 dégâts) x 2 » → 2. Absent : 1. */
    fois?: number;
}

export interface CreatureDuBestiaire {
    id: string;
    nom: string;
    /** Le nom de l'autre édition — « Biodrone Xenomorph XX121B ». */
    nomOriginal?: string;
    /** Le classement du livre — « Xénomorphes aberrants », « Anathèmes ». */
    categorie?: string;
    /** « XX121 », « infecté » : de quoi filtrer. */
    etiquettes?: string[];
    /** Les caractéristiques, par identifiant de colonne. */
    valeurs: Record<string, string | number>;
    /** Ce qui ne tient pas dans une colonne — « Protection 4 contre le feu ». */
    particularites?: string[];
    /**
     * Ses attaques : une table du jeu tirée au dé (les xénomorphes d'Alien), ou les lignes du
     * livre quand la table n'existe que pour elle. Les deux peuvent coexister.
     */
    attaques?: { table?: { univers: string; table: string }; lignes?: LigneDAttaque[] };
    description?: string;
    /** D'où viennent les chiffres — le livre ou le supplément, la page imprimée, la fiche relue. */
    source?: { livre: string; page?: number; fiche?: string };
}

export interface BestiaireDuJeu {
    colonnes: ColonneDuBestiaire[];
    creatures: CreatureDuBestiaire[];
}

export interface LootTable {
    id: string;
    name: string;
    description?: string;
    rollMode: LootRollMode;
    rolls?: number | string; // Nombre de tirages (ex: 3 ou "1d4")
    entries: LootEntry[];
}

export interface DiceConfig {
    defaultDice: string; // e.g. "1d20", "3d6"
    logic: DiceRollLogic;
    /**
     * `yze` est la variante à **pools** : des dés tous à six faces, seul un six
     * réussit. `yze-echelonne` est celle à **dés échelonnés** : deux dés de
     * tailles différentes, lues sur les lettres de la fiche, six ou plus réussit
     * et dix ou plus vaut deux réussites. *Les confondre donne des réussites
     * plausibles et le meilleur dé du personnage nulle part.*
     */
    engine?: 'standard' | 'formula' | 'pool' | 'pool_explode' | 'threshold' | 'advantage' | 'disadvantage' | 'exploding' | 'fate' | 'rolemaster' | 'yze' | 'yze-echelonne' | '2d20'
        /** Cthulhu Hack : un d20 SOUS la caractéristique (2026-09-30). */
        | 'sauvegarde'; // Specific specialized logic
    successThreshold?: number; // e.g. 8 for WoD, or dynamic
}

export interface TacticalRangeThreshold {
    label: string;
    /**
     * Le seuil de la bande, dans l'unité de `uniteDeDistance`. Dans un jeu à portée relative
     * à l'arme (`mesure: 'arme'`), il ne sert qu'aux bandes sans `multipleDeLaPortee` ni
     * `rangDansLaPortee` — le corps à corps, d'ordinaire.
     */
    maxUnits: number; // renamed from maxDistance for clarity (grid units)
    modifier: number;
    /**
     * **Jeu à portée relative à l'arme** (T9 du chantier de l'échelle) : la bande va jusqu'à
     * N fois la portée de base de l'arme — BRP : portée de base ×1, double ×2…
     */
    multipleDeLaPortee?: number;
    /**
     * **Jeu à portée relative à l'arme** : la bande va jusqu'au N-ième segment de la portée
     * écrite de l'arme — Torg, « 3-10/25/40 » : courte rang 1 (10), moyenne 2, longue 3.
     */
    rangDansLaPortee?: number;
}

export interface TacticalConfig {
    /**
     * Ce que le jeu COMPTE — « cases », « mètres », « zones », « pieds ».
     *
     * **Le mot était écrit en dur dans le rapport du Cortex** : « à 3 cases »,
     * sur tous les systèmes, alors qu'Alien compte en zones et d'autres en
     * mètres. *Une convention d'un système appliquée à tous* — même famille de
     * défaut que la configuration tactique ignorée.
     *
     * Facultatif, et sans repli inventé : quand le pilote ne le dit pas, le
     * rapport écrit « unités », qui ne prétend rien.
     */
    uniteDeDistance?: string;
    /**
     * **Comment le jeu compte une portée** (chantier « L'échelle des cartes et les portées
     * des pilotes », T8, 12/12/2026) — c'est ce que lit `porteeEntre`, la seule fonction
     * qui dit la portée :
     *  - `distance` : des seuils dans l'unité de `uniteDeDistance` (mètres, pieds, km… ou
     *    cases) ; la carte convertit grâce à son échelle ;
     *  - `arme` : des seuils relatifs à la portée de l'arme (`multipleDeLaPortee`,
     *    `rangDansLaPortee`), l'arme choisie sur la fiche du tireur (`armes`) ;
     *  - `zones` / `abstraite` : la carte ne calcule pas la bande, le meneur la choisit.
     *
     * Absent : le calcul d'avant le chantier (des cases comparées aux seuils), signalé à
     * l'écran (« ce jeu ne dit pas comment il compte »).
     */
    mesure?: 'distance' | 'arme' | 'zones' | 'abstraite';
    /**
     * **Où la fiche écrit les armes et leur portée** (jeu à `mesure: 'arme'`, T9) : deux champs
     * à lignes appariées, comme Alien — la ligne N des noms va avec la ligne N des portées.
     * Absent : les champs d'équipement de la famille Alien, s'ils ont une portée.
     *
     * **Une arme par champ numéroté** (T21, 12/12/2026 — Delta Green, Degenesis, Traveller,
     * RuneQuest) : les deux s'écrivent avec le numéro « {n} », `arme{n}` et `arme{n}_portee` ;
     * l'arme N va avec la portée N (`armesDeLaFiche`).
     */
    armes?: { noms: string; portees: string };
    ranges: {
        contact: TacticalRangeThreshold;
        courte: TacticalRangeThreshold;
        moyenne: TacticalRangeThreshold;
        longue: TacticalRangeThreshold;
        extreme: TacticalRangeThreshold;
    };
    useTacticalAI: boolean;
}

export interface GaugeConfig {
    fieldId: string;
    label: string;
    color: string; // Tailwind color class (bg-…-500) or hex, e.g. "#10b981"
    style: 'bar' | 'segmented' | 'neon';
}

export interface CombatStatMapping {
    fieldId: string; // ID from the sheet template
    label: string;
    isMainHP: boolean;
    isResource: boolean; // Magic points, Sanity, etc.
    /**
     * **Le maximum de la jauge, lu sur la fiche** — une formule comme
     * `santeDeDepart` (`esprit`, `force + 2`). Le Choc de Torg plafonne à l'Esprit
     * (2026-10-13). Absent : la valeur par défaut du champ, sinon 10.
     */
    max?: string;
    /**
     * **Les gestes de la règle sur cette jauge**, en boutons sur la carte de
     * combattant (2026-10-13). Le Choc de Torg : « Récupérer » (le tour
     * sacrifié, −2) et « Reprendre son souffle » (fin de combat ou de scène,
     * remis à 0). `delta` ajoute ; `valeur` pose. Absent : les seuls − et +.
     */
    gestes?: GesteDeJauge[];
}

/** Un cosm de Torg : une réalité, et les Lois du Monde qui s'y appliquent. */
export interface CosmDuJeu {
    id: string;
    nom: string;
    lois: LoiDuMonde[];
}

/**
 * Les Lois que GM-OS sait appliquer, toutes du livre de base de Torg Eternity :
 * `heroisme` (main +1), `action` (une seconde Possibilité, la meilleure
 * compte), `perseverance` (Annulation réduite), `magie` (Choc volontaire en
 * bonus aux compétences magiques), `tenacite` (au KO, une Blessure efface le
 * Choc), `souffrance` (infliger une Blessure rend un point de Choc).
 */
export type MecaniqueDeLoi = 'heroisme' | 'action' | 'perseverance' | 'magie' | 'tenacite' | 'souffrance' | 'domination';

/** Une Loi du Monde : son nom, ce qu'elle dit, et ce que GM-OS en applique. */
export interface LoiDuMonde {
    nom: string;
    /** Ce que la Loi dit, en une ou deux phrases — le rappel affiché. */
    texte: string;
    mecanique?: MecaniqueDeLoi;
    /** Pour `magie` : les champs de compétence magique de la fiche. */
    competences?: string[];
}

/** Un geste de la règle sur une jauge suivie — voir `CombatStatMapping.gestes`. */
export interface GesteDeJauge {
    libelle: string;
    /** Ce que le geste ajoute — `-2` pour la Récupération de Torg. */
    delta?: number;
    /** La valeur que le geste pose — `0` pour reprendre son souffle. L'emporte sur `delta`. */
    valeur?: number;
    /** Ce que la règle demande, en infobulle. */
    aide?: string;
}

export interface UIConfig {
    gauges: GaugeConfig[];
    initiativeStyle?: 'list' | 'grid';
    themeColor?: string; // Global accent for this system
}

/** Une ressource à dé d'usure, telle que le pilote la déclare. */
export interface DeDUsureDuPilote {
    /** Le champ de la fiche qui porte le dé courant. */
    fieldId: string;
    label: string;
    /** Le plus gros dé que la ressource peut atteindre — 12, ou 20 pour le Matériel. */
    plafond?: number;
    /**
     * Le champ qui porte le **nom** de la ressource — un emplacement de Matériel
     * (« Lampe-torche »). Rempli, il remplace `label` ; vide, l'emplacement ne se
     * propose pas.
     */
    nomSur?: string;
    /**
     * **Ce qu'on tire quand la ressource descend d'un cran** — Cthulhu Hack,
     * 2026-10-16 : un 1 ou un 2 sur la Santé mentale inflige une **Folie
     * passagère**, ou un **Choc** si le meneur le préfère. Chaque entrée est un
     * bouton, proposé au pupitre après le déclin ; la table est lue dans Table-OS.
     */
    auDeclin?: { label: string; table: { univers: string; table: string } }[];
}

/**
 * **Ce que le groupe apporte à un jet** — la Cabale de NOC, 2026-10-13.
 *
 * *« Ses scores de Domaine forment des réserves collectives de dés de destin
 * dans lesquelles chaque Héros peut puiser »* ; ses réserves communes d'Espoir
 * et de Vécu se piochent comme celles d'un Héros ; un point d'Atout donne plus
 * un au Talent lié (`docs/systems/noc/rules/la-cabale.md`).
 *
 * Une forme pour les quatre : un point dépensé rapporte `parPoint` **dés** de
 * plus, ou un **bonus** au résultat, pris sur un **stock** du groupe.
 */
export interface ApportDuGroupe {
    id: string;
    /** « Dés de la Cabale », « Espoir de la Cabale ». */
    label: string;
    /**
     * Des dés de plus dans la réserve, un bonus ajouté au résultat, ou des 1
     * annulés après le lancer (la Singularité de NOC : chaque point empêche une
     * goutte de Fiel ; seul ce qui sert est dépensé).
     */
    effet: 'des' | 'bonus' | 'annuleLesUns' | 'degres';
    /*
      `degres` (Nephilim, 2026-10-18) : des degrés ajoutés à la **cible** avant le
      ×10 — la Stase (+1 Ka par point) et l'Effet Mnémos (1 PS, +2 degrés). Un
      bonus au résultat ne vaudrait rien sur un d100 qu'on lance SOUS la cible.
    */
    /**
     * **Seulement pour certains jets** (Nephilim, 2026-10-18) : la réserve ne se
     * propose que si un champ retenu au jet vient de l'une des `sections`, ou est
     * l'un des `champs`. La Stase ne sert qu'au lancer d'un sort (Quintessence
     * p. 183) ; l'Effet Mnémos, qu'à un test de Vécu.
     */
    si?: { sections?: string[]; champs?: string[] };
    /** Ce que rapporte un point : trois dés pour un point d'Espoir. */
    parPoint: number;
    /** Au-delà du rendement normal : NOC, Ferveur 4+ donne son niveau de dés par Espoir. */
    parPointSelon?: { champ: string; aPartirDe: number };
    /**
     * Combien de points au plus sur un même jet. NOC : un seul point de Vécu,
     * un seul point d'Atout (sauf Capital). Absent : autant qu'il en reste.
     */
    maxParJet?: number;
    /**
     * `piste` : la valeur du groupe EST le stock — l'Espoir de la feuille
     * descend d'un point. `scenario` : la valeur est un plafond, et ce qu'on a
     * puisé revient à « Nouveau scénario » — les dés d'un Domaine.
     */
    epuisement: 'piste' | 'scenario';
    /**
     * Où se lit chaque stock, dans les valeurs du groupe. Un seul : il
     * s'applique d'office. Plusieurs : `composante` choisit, sinon le joueur.
     *
     * `horsPlafondSi` : ce stock échappe à `maxParJet` quand le jet retient ce
     * champ pour cette composante — l'**Atout Capital** de NOC, dont on dépense
     * autant de points qu'on veut, mais seulement en préparant le Talent
     * Fortune (carnet « NOC », section « Capital », 2026-10-16).
     */
    stocks: { champ: string; label: string; pour?: string; horsPlafondSi?: { composante: string; champ: string } }[];
    /**
     * La composante du jet qui désigne le stock : le Domaine retenu par le
     * Héros (`action`) prend le stock dont `pour` vaut `action`.
     */
    composante?: string;
}

/** Les cases de santé d'un jeu — voir `GameDriver.combat.casesDeSante`. */
export interface CasesDeSante {
    /** Le nom de la jauge — « Blessures ». */
    libelle?: string;
    nombre: number;
    /**
     * À partir de quelle case un état s'installe, et lequel. Une case prend le
     * nom du dernier seuil qu'elle atteint ; l'état du personnage suit le
     * dernier seuil coché.
     */
    seuils?: { aPartirDe: number; label: string; etat?: 'scratched' | 'wounded' | 'critical' | 'dead' }[];
    /**
     * Le champ de la fiche qui porte la même jauge (`blessures`) : il suit les
     * cases, pour qu'il n'y ait pas deux vérités.
     */
    champ?: string;
}

/**
 * **Ce qu'un geste de table fait à un champ de la fiche de chaque Héros** —
 * NOC, 2026-10-16 (`src/modules/table/gestesDesHeros.ts`).
 *
 * Un gain ou une perte, borné ; la perte peut être réduite par un Talent de
 * résistance, et une réserve vide qui devrait perdre encore coche un état.
 */
/** Un style d'enquêteur et ses deux champs de fiche (Crimes : Condé, Limier…). */
export interface StyleDEnquete {
    id: string;
    label: string;
    /** Le niveau du style, 0 à 3 : on ne gagne de points que dans un style qu'on possède (p. 437). */
    niveau: string;
    /** Les points d'enquête de l'affaire en cours ; « Nouvelle affaire » les ramène au niveau. */
    points: string;
}

export interface MouvementDeFiche {
    /** Le champ qui bouge : `espoir`, `blessures`. */
    champ: string;
    /** Le nom dit dans l'aperçu ; à défaut, celui du champ. */
    label?: string;
    /**
     * +1, −1, −2 ; `'plein'` remet le champ à son plafond (le Vécu d'un nouveau
     * scénario) ; `'vide'` le ramène à son plancher (la Corruption temporaire de
     * Symbaroum en fin de scène, 2026-10-22) ; `'moitie'` le ramène à sa moitié,
     * arrondie à l'inférieur (la Névrose de Crimes au seuil, p. 409, C4).
     */
    delta: number | 'plein' | 'vide' | 'moitie';
    /** Un champ dont la valeur s'ajoute au gain : l'Extase à l'Espoir regagné. */
    plus?: string;
    /**
     * Un Talent qui réduit la perte de sa valeur : la Folie contre la Tension.
     * Négatif, il l'aggrave (Folie −1 : trois points au lieu de deux).
     */
    resistance?: string;
    /** Plancher. Absent : zéro. */
    min?: number;
    /**
     * Plafond : un nombre, ou une valeur lue sur la fiche — `fois × champ + plus`,
     * borné par `plafond`. L'Espoir de NOC : 2 × Ferveur + 3, au plus 10. `plusChamp` ajoute la valeur
     * d'un second champ : la Chance de Warhammer monte au Destin plus le niveau de Chanceux (30/12/2026).
     */
    max?: number | { champ: string; fois?: number; plus?: number; plusChamp?: string; plafond?: number };
    /** Un champ qui porte un plancher qu'aucun repos ne retire : les séquelles. */
    plancher?: string;
    /** À son plancher et devant perdre encore : cette case se coche (Espoir → Fatigué). */
    aVideCoche?: string;
}

/** Une réserve de table qui bouge avec un geste — le Fiel −1 d'un moment de calme. */
export interface MouvementDeTable {
    ressource: string;
    delta: number;
}

/** Un effet que la Loi choisit au débordement — voir `GestesDesHeros.effetsDuDebordement`. */
export interface EffetDeDebordement {
    id: string;
    label: string;
    /** Ce que la Loi lit avant de choisir. */
    description?: string;
    /** Ce que l'effet fait à chaque Héros. Choisi deux fois, les pertes s'additionnent AVANT la résistance. */
    heros?: MouvementDeFiche[];
    /** Une case que l'effet coche chez chaque Héros : le Bouleversement administratif. */
    coche?: string;
    /** Ce que l'outil ne sait pas faire, dit après l'application : l'Aura de lumière, les alliés. */
    aDire?: string;
}

/**
 * **Les gestes de table qui touchent chaque Héros de la campagne** — NOC,
 * 2026-10-16. Le bandeau des réserves les propose au meneur, avec un aperçu par
 * Héros avant d'écrire.
 */
export interface GestesDesHeros {
    /** Entraide de NOC : répartition d'Extase et de Lumière, cibles et Soupçon explicitement choisis. */
    entraideNocturne?: boolean;
    /**
     * **Le moment de calme** : la table respire, puis chaque Héros récupère —
     * dans l'ordre du livre de NOC : −1 Fiel, +1 Espoir + Extase, −1 à chaque
     * jauge de péril (jamais sous les séquelles), et Fatigué prend fin.
     */
    momentDeCalme?: {
        table?: MouvementDeTable[];
        heros: MouvementDeFiche[];
        /** Les cases qui se décochent : Fatigué. */
        leve?: string[];
        /**
         * Une récupération amputée, à répartir par le joueur — le Soupçon de la
         * Cabale Dykovienne : à 5, 8 et 10 points, deux, quatre ou six points de
         * moins. L'outil applique tout et **dit** ce qu'il faut reprendre.
         */
        amputation?: { champ: string; label: string; seuils: { aPartirDe: number; points: number }[]; parmi?: string };
    };
    /**
     * Ce que chaque fiche perd ou regagne à « Fin de scène » — la Corruption
     * temporaire de Symbaroum, remise à zéro (2026-10-22). Relu Héros par Héros
     * avant d'écrire, comme le moment de calme.
     */
    finDeScene?: MouvementDeFiche[];
    /**
     * Ce que chaque fiche récupère à « Bonne nuit » — Crimes, C2 (2026-10-22) :
     * une croix d'épuisement par Potentiel touché (p. 395), et la fin de scène
     * qu'une nuit suppose. Relu Héros par Héros avant d'écrire.
     */
    bonneNuit?: MouvementDeFiche[];
    /** Ce que chaque Héros regagne à « Début de séance » : le Vécu de NOC, +1. */
    debutDeSeance?: MouvementDeFiche[];
    /** Ce que chaque Héros regagne à « Nouveau scénario » : le Vécu de NOC, plein. */
    nouveauScenario?: MouvementDeFiche[];
    /**
     * **Les effets du débordement** — les effets du Fiel de NOC : quand la
     * `ressource` déborde, la Loi en choisit autant que vaut `nombreSelon`
     * (la Menace), éventuellement le même plusieurs fois.
     */
    effetsDuDebordement?: { ressource: string; nombreSelon: string; effets: EffetDeDebordement[] };
}

/**
 * **Un seuil qui laisse une trace** — la Séquelle de NOC, 2026-10-22 : quand une
 * jauge de péril atteint 8, un point devient permanent. Voir
 * `src/modules/table/franchissements.ts`.
 *
 * Proposé au meneur, **jamais écrit seul**, et une seule fois par passage : la
 * fiche garde ce qui a été traité, si bien qu'un rechargement ou une tablette
 * qui se reconnecte ne le repropose pas. Redescendue sous le seuil, la jauge le
 * réarme.
 */
export interface Franchissement {
    /** Stable : c'est sous lui que la fiche retient le passage traité. */
    id: string;
    /** La jauge surveillée : `blessures`. */
    champ: string;
    /**
     * Des champs qui s'y ajoutent : la Corruption **totale** de Symbaroum,
     * temporaire + permanente (S4, 2026-10-22).
     */
    ajouter?: string[];
    /** Le nom dit au meneur ; à défaut, celui du champ. */
    label?: string;
    /**
     * Le seuil : un nombre, ou lu sur la fiche — `fois × champ + plus`, arrondi
     * au-dessus. Le Seuil de Corruption de Symbaroum : la moitié de la Volonté.
     * Un seuil lu à zéro ou moins n'est jamais franchi : une fiche pas encore
     * remplie ne déclenche rien.
     */
    aPartirDe: number | { champ: string; fois?: number; plus?: number };
    /** Ce que le livre dit à ce seuil : « Blessure lourde : un point devient une séquelle ». */
    rappel?: string;
    /** Ce que « Noter » écrit sur la fiche : la séquelle +1. Vide : « Noter » consigne le rappel. */
    mouvements: MouvementDeFiche[];
    /**
     * Un dé lancé à « Noter », ajouté au champ : 1D4 de Corruption permanente au
     * Seuil de Corruption (Symbaroum, S4). Lancé une fois, au geste — jamais à
     * l'aperçu, qui se redessine.
     */
    jet?: { faces: number; champ: string; label?: string };
    /**
     * **Plusieurs issues au choix du meneur** (Crimes, C4, 2026-10-23) : le livre
     * ramène la Névrose au seuil à la moitié (p. 409) ou à zéro (p. 418). Chaque
     * variante a son bouton et ses mouvements ; présentes, elles remplacent « Noter ».
     */
    variantes?: { id: string; label: string; mouvements: MouvementDeFiche[] }[];
}

/** La fiche du groupe — voir `GameDriver.ficheDeGroupe`. */
export interface FicheDeGroupe {
    libelle: string;
    gabaritDeLaFiche: string;
    /** Ce que le groupe apporte aux jets des personnages. Absent : rien. */
    apports?: ApportDuGroupe[];
    /**
     * **Ce que la feuille du groupe regagne à « Nouveau scénario »** — les pistes de
     * la Cabale de NOC, 2026-10-16 : *« les réserves communes se rechargent
     * entièrement au début de chaque scénario »*, chacune jusqu'au niveau de
     * l'Atout qui la donne — l'Espoir au Credo, la Singularité à l'Observatoire,
     * le Vécu aux Légendes (carnet « NOC », « Domaines et Réserves »).
     */
    nouveauScenario?: MouvementDeFiche[];
}

/**
 * **L'identité visuelle d'un jeu** — David, 2026-10-17 : *« définir par drivers
 * ou campagne une identité visuelle avec des instructions précises que je
 * pourrais donner au générateur d'image intégré […] afin de garantir une unité
 * et une identité dans les images générées. »*
 *
 * Ajoutée **d'office** à chaque image que GM-OS génère (`aiService.generateImage`,
 * par où passent les cinq générateurs et la médiathèque) : rien à rappeler.
 * **En anglais** : les modèles de diffusion d'ici le comprennent nettement mieux.
 */
export interface IdentiteVisuelle {
    /** Le style : médium, palette, lumière, matière, époque. */
    style: string;
    /** Ce que les images ne doivent pas montrer. */
    aEviter?: string;
    /**
     * **Une à quatre images d'exemple**, réduites à 512 pixels (JPEG en
     * `data:`) : elles accompagnent chaque génération par un modèle FLUX.2, qui
     * en reprend le style, et le bouton « Proposer depuis ces images » les lit
     * pour rédiger `style`. Celles de la campagne, s'il y en a, remplacent celles
     * du jeu.
     */
    references?: string[];
}

/** TORG-A1 : les cases déclarent des capacités possédées, jamais déduites du rôle de vilain. */
export interface ConfigurationTorg {
    atouts?: Partial<Record<'aspectEffrayant' | 'occultiste' | 'ingenieux' | 'populaire' | 'chefNaturel' | 'conscienceEnvironnementale', string>>;
    capacites?: Partial<Record<'sbires' | 'horde', string>>;
    etats?: Partial<Record<'ko' | 'deconnecte', string>>;
    raison: string;
    sciencesHumaines: string;
}

/**
 * **Une valeur du Bestiaire de Glorantha** (§ 325) : sa formule (« 3D6+6 », ou « 31 » pour une
 * valeur fixe) et la moyenne que le livre imprime (« 16–17 » se prend à 16).
 */
export interface ValeurDEsprit { formule: string; moyenne: number }

/**
 * Ce qu'une variante change à un esprit du livre : la taille d'un wyter, la phase de la lune,
 * l'espèce d'un esprit animal, une puissance. Une seule variante par `groupe` ; les variantes
 * se superposent dans l'ordre de leurs groupes. `de` : la plage du D100 qui la choisit quand la
 * meneuse la laisse « au hasard » (table « Créer un esprit », p. 165).
 */
export interface VarianteDEsprit {
    groupe: string;
    nom: string;
    pou?: ValeurDEsprit;
    cha?: ValeurDEsprit;
    int?: ValeurDEsprit;
    competence?: number | 'pou×5';
    sorts?: string;
    aptitudes?: string;
    de?: [number, number];
    /** Le nom de la variante s'ajoute au nom proposé : « Wyter (clan) ». */
    dansLeNom?: boolean;
}

/**
 * **Un esprit désincarné du livre** (§ 325, pilote 2.7.0) : ce que « Faire paraître un esprit »
 * remplit quand la meneuse le choisit. Les aptitudes se lisent, aucune n'est jouée (décision de
 * David du 06/12). `deduit` dit ce que le profil ne donne pas et que la table de la p. 165
 * fournit (CHA des esprits de maladie, compétence « POU × 5 % » en cas de doute).
 */
export interface EspritDuLivre {
    id: string;
    nom: string;
    page: number;
    pou?: ValeurDEsprit;
    cha?: ValeurDEsprit;
    int?: ValeurDEsprit;
    competence?: number | 'pou×5';
    sorts?: string;
    aptitudes?: string;
    deduit?: ('cha' | 'competence')[];
    variantes?: VarianteDEsprit[];
}

export interface GameDriver {
    /** Atouts et capacités cochés sur la fiche (livre p. 85, 94, 105, 265 ; Empire du Nil p. 17). */
    torg?: ConfigurationTorg;
    id: string;
    name: string;
    author: string;
    version: string;
    description: string;
    emoji: string;
    /**
     * Le nom d'une image du dossier du jeu (`docs/systems/<jeu>/`), posée en fond
     * de l'en-tête de Session-OS — David, 2026-10-03. Un nom, jamais un chemin :
     * voir `banniereDuPilote.ts`. Absent : l'en-tête reste nu.
     */
    banniere?: string;
    /** L'identité visuelle des images générées pour ce jeu — voir `IdentiteVisuelle`. */
    identiteVisuelle?: IdentiteVisuelle;
    
    // Mechanics
    dice: DiceConfig;
    
    // Tactical configuration
    tactical?: TacticalConfig;

    // Combat configuration
    combat: {
        /** Livre français Alien : munitions, protection, critiques et soins. */
        alien?: RegleDeCombatAlien;
        statsToTrack: CombatStatMapping[];
        initiativeFormula: string; // e.g. "dex", "dex + int", "1d10"
        initiativeSort?: 'asc' | 'desc'; // Default: 'desc'
        initiativeCards?: number; // If set, use a unique card pool 1-N
        /**
         * **Départager deux initiatives égales** — Symbaroum, 2026-10-23 (S6) :
         * des formules comme `initiativeFormula`, comparées dans l'ordre, le
         * plus haut d'abord ; restés ex aequo, un d20 relancé jusqu'à ce que
         * l'un l'emporte (`combat/logic/departageDInitiative.ts`). Chez
         * Symbaroum : `['vigilance']` (p. 161).
         */
        departages?: string[];
        /**
         * Comment l'ordre d'action se décide, quand ce n'est pas un classement.
         *
         * **Ce qu'il rend possible** : dire qu'un jeu n'ordonne pas ses
         * combattants. Chez Dune le meneur désigne qui ouvre, puis les
         * activations alternent entre les camps ; le tour se garde en payant. Une
         * formule évaluée par personnage ne pouvait rien exprimer de tout cela,
         * et trier par Mobilité était une invention.
         *
         * Absent, l'ordre reste celui de `initiativeFormula` — c'est le cas de
         * tous les pilotes antérieurs, et ils continuent de fonctionner.
         */
        initiative?: import('../modules/combat/logic/OrdreDuTour').DescripteurDInitiative;
        damageTypes?: string[]; // e.g. ["Feu", "Froid", "Physique", "Psychique"]
        /**
         * Les cinq modèles, pas trois. `HealthInterpreter` gère `wounds` et
         * `boxes` depuis toujours et `HealthManager` les propose — mais un
         * pilote ne pouvait pas les déclarer, et rien ne le disait.
         */
        defaultHealthType?: import('./entity.types').HealthSystemType;
        /**
         * Où lire la santé de départ **sur la fiche**, en formule.
         *
         * **Le défaut qu'il corrige, relevé le 2026-08-14.** Les points de vie
         * naissaient à `10` en dur, à sept endroits. Chez Alien la Santé vaut
         * la **Force** du personnage — deux à cinq — et tous les combattants
         * entraient avec dix. C'est mot pour mot le défaut que `65bbd84` a
         * réglé pour les horloges, où `createDefault('clocks')` donnait six
         * segments à tout le monde : *une valeur qui dépend du personnage ne
         * peut pas vivre dans le pilote.*
         *
         * **Une formule et non un champ unique**, parce qu'un champ suffirait à
         * Alien mais pas à sa famille : le SRD Year Zero Engine compose « la
         * moyenne des scores de Force et d'Agilité, arrondie à l'entier
         * supérieur, plus un ». Même forme que `initiativeFormula`, et les
         * mêmes contrôles la vérifient.
         *
         * Exemples : `force` (Alien), `(force + agilite) / 2 + 1` (SRD YZE).
         *
         * Facultatif : sans lui, chaque écran garde les points de vie qu'il
         * fournissait. On ne fait pas payer une nouveauté à l'existant.
         */
        santeDeDepart?: string;
        /**
         * Vaincre comme tâche étendue, quand le jeu n'a pas de jauge.
         *
         * Chez Dune, le seuil de défaite **vaut la compétence défensive de la
         * cible**, de quatre à huit : il se lit sur la fiche, pas dans le
         * pilote. `defaultHealthType: 'clocks'` disait déjà « une horloge », mais
         * `createDefault` en donnait six segments à tout le monde — un
         * duelliste médiocre et un maître tombaient au même rythme.
         *
         * Facultatif : un système à jauge fixe n'en déclare pas.
         */
        tacheDeDefaite?: import('../modules/combat/logic/TacheDeDefaite').TacheDeDefaite;
        /**
         * **Les cases du modèle « boxes », réglées par le jeu** — NOC, 2026-10-13.
         *
         * GM-OS dessinait cinq cases (Léger, Grave, Critique) pour tous les jeux.
         * NOC en veut dix, sa jauge Blessures, avec des seuils nommés : *« À cinq
         * points : Choqué. À huit : lourdement blessé. À dix : agonie »*
         * (`docs/systems/noc/rules/sante-et-blessures.md`). Absent : les cinq
         * d'avant.
         */
        casesDeSante?: CasesDeSante;
        /**
         * **Le Hors Jeu** — Cthulhu Hack, 2026-10-16 : à zéro point de vie, une
         * fois le danger écarté, on lance la **table des Conséquences** (Table-OS) ;
         * qui survit récupère `recuperation` points de vie (`1d4`). La carte du
         * combattant tombé propose les deux gestes, au meneur.
         */
        /**
         * **La protection** — Blade Runner, 2026-10-16 (« ÉQUIPEMENT DE
         * PROTECTION ») : à chaque coup subi, `des` dés du niveau écrit sur la
         * fiche (`champ`, une lettre A à D) ; chaque réussite retire un point de
         * dégâts, et des dégâts ramenés à zéro annulent la blessure critique. Un
         * bouton sur la carte du combattant ; `nomSur` donne le nom de l'armure.
         */
        protection?: { champ: string; des?: number; label?: string; nomSur?: string };
        horsJeu?: {
            label?: string;
            /** Ce que l'état fait, dit au meneur — Brisé par les dégâts de Blade Runner. */
            rappel?: string;
            /** La table, quand il n'y en a qu'une (Cthulhu Hack). */
            table?: { univers: string; table: string };
            /** Des tables au choix du meneur : Percutant ou Perforant (Blade Runner). */
            tables?: { label: string; table: { univers: string; table: string } }[];
            /** Les dés au choix du meneur — le dé de critique de l'arme, D6 à D12 — au lieu du dé de la table. */
            desAuChoix?: number[];
            /** Le champ texte de la fiche où s'ajoute chaque résultat : les blessures critiques. */
            noterDans?: string;
            /** On tire encore : à zéro, chaque nouveau coup est une blessure critique. */
            repetable?: boolean;
            recuperation?: string;
        };
        /**
         * **Les dommages se calculent selon la règle du jeu** — Torg, 2026-10-13
         * (`combat/logic/dommagesDeTorg.ts`). La valeur saisie dans « Dégâts » est
         * alors le total de dommages : on lit la `resistance` de la cible, on coche
         * les Blessures (le modèle de santé) et on ajoute le Choc au champ `choc`,
         * plafonné par le `max` que `statsToTrack` déclare pour lui.
         */
        dommages?: { mecanique: 'torg'; resistance: string; choc: string };
        /**
         * **Les coups localisés** — RuneQuest, 2026-10-30
         * (`combat/logic/coupsDeRuneQuest.ts`). Un coup qui nomme une zone retire
         * l'armure de la zone, plafonne au double pour un membre, écrit les dégâts
         * de la zone dans `degats` et ne retire au total que ce qu'elle retient. Les
         * clés sont celles de la table du livre (`jambe-droite` … `tete`).
         */
        /**
         * **Les rangs d'action selon l'action** — RuneQuest, RQ-A4, 03/11/2026
         * (`dice/systemes/rangsDActionDeRuneQuest.ts`), avec `initiative.mode:
         * 'rangs-d-action'`. Les armes et leur RA se lisent dans `jet.runequest.armes`.
         */
        rangsDAction?: { mecanique: 'runequest'; dex?: string; raDex: string; raTai?: string };
        coupsLocalises?: {
            mecanique: 'runequest';
            zones: Partial<Record<'jambe-droite' | 'jambe-gauche' | 'abdomen' | 'poitrine' | 'bras-droit' | 'bras-gauche' | 'tete',
                { pv: string; armure?: string; degats: string }>>;
        };
        /**
         * **Le combat spirituel** — RuneQuest, pilote 2.4.0, 04/12/2026 (registre § 315,
         * `dice/systemes/combatSpirituelDeRuneQuest.ts`). Les champs de la fiche : la compétence
         * opposée au RA 12, le POU et le CHA de la table des dégâts (p. 368), les PM que les
         * dégâts retirent, les dégâts saisis (ils font foi s'ils existent) et la Danse
         * spirituelle qui désengage (p. 370).
         */
        combatSpirituel?: {
            mecanique: 'runequest';
            competence: string; pou: string; cha: string; pm: string;
            pmMax?: string; degats?: string; danse?: string;
            /**
             * Pilote 2.5.0 (§ 316) : la Magie spirituelle, en texte libre — les sorts d'un esprit au
             * plateau, et celle du vainqueur qui en apprend un (p. 368).
             */
            sorts?: string;
            /** La limite de magie spirituelle de la fiche, rappelée quand un sort s'apprend. */
            limite?: string;
            /**
             * Pilote 2.7.0 (§ 325, 06/12/2026) : **les esprits du livre** — les désincarnés du
             * *Bestiaire de Glorantha* (p. 164-187) et la table « Créer un esprit » (p. 165), que
             * « Faire paraître un esprit » propose (`combat/logic/espritsDuLivre.ts`).
             */
            esprits?: EspritDuLivre[];
        };
        /**
         * **Deux pistes de santé** — Degenesis, 2026-10-30
         * (`combat/logic/pistesDeDegenesis.ts`). Les dégâts cochent `blessures`
         * jusqu'à son maximum (`statsToTrack[].max`), puis `traumatismes` ; la santé
         * principale perd ce que les deux retiennent. Une attaque mentale (type
         * « mental ») se retire de `ego`.
         */
        pistesDeSante?: { mecanique: 'degenesis'; blessures: string; traumatismes: string; ego?: string };
        /**
         * **Les caractéristiques physiques encaissent** — Traveller, 26/11/2026
         * (`combat/logic/physiqueDeTraveller.ts`). Pas de points de vie : les dégâts frappent
         * `endurance`, puis `force` ou `dexterite` selon `excedent` (le choix de la cible, lu sur
         * sa fiche), puis la dernière ; FOR ou DEX à 0, inconscient ; les trois, tué (p. 74). Une
         * arme incapacitante ne touche que l'END (p. 76). Les MD de `md` sont recalculés. La santé
         * principale est leur total. Une créature sans ces trois champs garde ses PdV (p. 81).
         */
        physiqueTraveller?: {
            mecanique: 'traveller';
            endurance: string;
            force: string;
            dexterite: string;
            /** Le champ du choix « Force » ou « Dextérité » pour l'excédent ; absent, la Force. */
            excedent?: string;
            /** Caractéristique → champ de son MD, réécrit après chaque coup. */
            md?: Record<string, string>;
            /** Les champs des niveaux d'avant les blessures : un soin s'y arrête (p. 79). */
            maximum?: { endurance: string; force: string; dexterite: string };
            /**
             * **La PSI qui se dépense** (TRV-A5, 27/11/2026) : `champ`, la PSI actuelle, dont le MD
             * suit le total actuel ; `maximum`, la PSI sans dépense, vers laquelle elle revient d'un
             * point par heure (p. 224-225). L'alignement relève le maximum qu'une saisie dépasse.
             */
            psi?: { champ: string; maximum: string };
            /**
             * **Les dégâts incapacitants à guérir** (TRV-A6, 27/11/2026) : le champ où la porte additionne
             * ce qu'une arme Incapacitante retire à l'END ; « Une heure de repos » les rend (p. 76).
             */
            incapacitants?: string;
        };
        /**
         * **Les blessures de Pendragon** — 2026-12-02, à la demande de David (« fais C1 »)
         * (`combat/logic/blessuresDePendragon.ts`). Chaque coup s'inscrit dans la première des
         * `cases` libres (Premiers soins se donnent blessure par blessure, p. 134, 190) ; un coup ≥
         * `blessureMajeure` (la CON) est une Blessure majeure, ≥ `total` une Blessure mortelle ; sous
         * `inconscience`, inconscient ; à zéro, mort imminente. `affaibli` se coche (p. 189-197). Les
         * points de vie restent ceux de la jauge principale (`statsToTrack[].isMainHP`).
         */
        blessuresPendragon?: {
            mecanique: 'pendragon';
            cases: string[];
            pointsDeVie: string;
            total: string;
            affaibli: string;
            /** La Blessure majeure saisie ; absente ou vide, la `constitution`. */
            blessureMajeure?: string;
            constitution?: string;
            /** L'Inconscience saisie ; absente ou vide, le total / 4 (p. 33). */
            inconscience?: string;
            /** Le champ où s'additionnent les points d'aggravation (p. 192). */
            aggravation?: string;
            /** La Vitesse de guérison (CON / 5, p. 33), pour les Premiers soins et la semaine (p. 198-199). */
            guerison?: string;
        };
        /**
         * **Le coup porté de Warhammer** — 30/12/2026, tâche T6 (`combat/logic/coupsDeWarhammer.ts`) : la
         * Force et l'Endurance, dont GM-OS prend le Bonus, l'armure de chaque zone et les lignes d'armes
         * (p. 159, 294-300). Les Points de Blessure restent ceux de la jauge principale
         * (`statsToTrack[].isMainHP`).
         */
        blessuresWarhammer?: import('../modules/combat/logic/coupsDeWarhammer').RegleDesBlessuresDeWarhammer;
        /**
         * **Les radiations de Traveller** (TRV-A5, 27/11/2026) : `champ` porte la dose cumulée de rads,
         * sans maximum ; la carte de combat l'affiche en dose, avec la conséquence cumulée et le
         * prochain seuil, et offre « Exposition » (table p. 78). Un seuil franchi retire l'END
         * permanente de `endurance` et de `maximum` ensemble.
         */
        radiationsTraveller?: { champ: string; endurance: string; maximum: string };
        /**
         * **L'initiative en réserve** — Degenesis, 2026-10-30 : `initiativeFormula`
         * donne le nombre de d6 (PSY + Réactivité), le score est le nombre de succès
         * (4+), et chaque paire de 6 donne une action de plus (p. 100-101).
         */
        initiativeEnReserve?: { mecanique: 'degenesis' };
        /**
         * **L'encaissement de COC** — Chroniques Oubliées Contemporain, 2026-10-31 : les DM
         * noircissent les `casesDeSante` ; la RD de `rd` s'en retire (p. 88), plus de 20 +
         * `constitution` en une fois tuent sur le coup, un coup sur un mourant appelle le
         * coup de grâce (p. 73). `sante` est le champ des échelons noircis, et son état retire
         * aussi son malus à l'initiative (p. 71).
         */
        encaissement?: { mecanique: 'coc'; sante: string; rd?: string; constitution?: string; nombre?: number; suivi?: boolean; heroisme?: boolean };
        /**
         * **Le moniteur d'état de Shadowrun : Anarchy 2.0** — 2026-10-31
         * (`combat/logic/moniteurDeShadowrun.ts`). La valeur saisie est la VD ; elle se compare
         * aux `seuils` de la fiche (par famille : principale, secondaire, sans armure, mental),
         * ou à `force`/`volonte` quand ils sont vides, et coche `legeres`, `graves` ou
         * `incapacitantes` ; une case pleine passe au degré supérieur (p. 68-69). `sante` porte
         * la position des cases (`casesDeSante.champ`) : la pire blessure.
         */
        moniteurDEtat?: {
            mecanique: 'shadowrun';
            /** SR-A1 : conserve les origines et les tentatives par case (p. 69). */
            suivi?: boolean;
            legeres: string; graves: string; incapacitantes: string;
            sante?: string;
            capacites?: { legeres?: string; graves?: string };
            seuils?: Partial<Record<'principale' | 'secondaire' | 'sans_armure' | 'mental', Partial<Record<'legere' | 'grave' | 'incapacitante', string>>>>;
            force?: string; volonte?: string;
        };
        /**
         * **Les limites de Blessures des adversaires** — Torg, 2026-10-14. Un sbire
         * (« — ») tombe à la première Blessure, un aguerri à la deuxième, un
         * adversaire chargé en possibilités comme un héros. Le panneau de santé
         * d'un adversaire propose ces types ; les `casesDeSante` se recoupent.
         */
        limitesDeBlessures?: { libelle: string; blessures: number }[];
    };

    // UI Customization
    ui_config?: UIConfig;

    // Linked assets
    templateId: string; // The ID of the primary SheetTemplate used by this system
    /**
     * **La fiche du GROUPE** — la Cabale de NOC, 2026-10-13.
     *
     * Un personnage de plus, commun à toute la table : sa propre feuille, ses
     * Domaines, ses Atouts, ses réserves (`docs/systems/noc/rules/la-cabale.md`).
     * Ses valeurs vivent sur la **campagne** (`Campaign.groupe`), jamais chez un
     * joueur : elle n'entre ni dans l'initiative ni dans le panneau de jet.
     *
     * `gabaritDeLaFiche` est l'identifiant du gabarit dans le moteur de fiches
     * (`noc-cabale`) ; sa correspondance est `fiche/correspondance-groupe.json`.
     * Absent : le jeu n'a pas de fiche de groupe, et rien ne s'affiche.
     */
    ficheDeGroupe?: FicheDeGroupe;
    /**
     * **Les Cartes du Destin** — Torg, 2026-10-14. La taille de la main que
     * « Fin de scène » complète (4 ; 5 sous la Loi de l'Héroïsme). La pioche est
     * le paquet du jeu marqué « Paquet du Destin » dans Deck-OS ; la Réserve
     * d'Action et le Moment critique viennent avec. Absent : pas de main à tenir.
     */
    cartesDuDestin?: { taille: number };
    /**
     * **Les cosms et leurs Lois du Monde** — Torg, 2026-10-14. Le cosm courant se
     * règle sur la scène, avec un défaut sur la campagne ; ses Lois s'affichent en
     * rappel, et celles qui nomment une `mecanique` sont appliquées par GM-OS
     * (`session/logic/cosmsCourants.ts`). Le pilote nomme la mécanique ; il n'en
     * porte aucun nombre.
     */
    cosms?: CosmDuJeu[];
    lootTables?: LootTable[]; // Optional tables for item/treasure generation
    /**
     * L'équipement du jeu, ses chiffres pris au livre — § 203, voir
     * `CatalogueDEquipement`. Absent : le jeu n'a pas de catalogue, et les
     * fiches s'équipent à la main comme avant.
     */
    catalogue?: CatalogueDEquipement;
    /**
     * Les créatures du jeu, leurs chiffres pris au livre — § 210, voir `BestiaireDuJeu`. Absent :
     * le jeu n'a pas de bestiaire de livre, et l'atelier des adversaires fabrique comme avant.
     */
    bestiaire?: BestiaireDuJeu;
    /** Les mots de ce jeu pour la monnaie et la rareté — voir `VocabulaireDuButin`. */
    vocabulaireDuButin?: VocabulaireDuButin;
    defaultNotebookUrl?: string; // Default NotebookLM for this system
    
    // Metadata for AI
    /**
     * **Champ mort, rendu facultatif le 2026-08-11.**
     *
     * Vérifié dans `AIService` : l'invite se construit depuis les instructions
     * de la gemme, le `gems.json` du corpus et les `aiPersonas` du gabarit.
     * `driver.aiInstructions` n'y entre jamais. L'exiger obligeait la Forge à le
     * remplir, et *une forge qui remplit des champs morts est invérifiable* —
     * on ne peut ni juger la valeur produite, ni constater qu'elle ne sert pas.
     *
     * Conservé plutôt que supprimé : des pilotes enregistrés le portent, et le
     * retirer du type les rendrait invalides sans rien réparer.
     */
    aiInstructions?: string;
    aiPersonas?: Record<string, string>; // gemId -> instructions override
    /**
     * De quoi un jet se compose, en termes de champs de la fiche.
     *
     * **Ce qu'il rend possible** : lancer depuis la fiche de personnage avec le
     * bon seuil. `dice.successThreshold` est un nombre fixe ; chez Dune le seuil
     * vaut une compétence plus un principe, choisis test par test, de 8 à 16. On
     * y inscrivait le minimum, et tout jet sous-estimait le personnage.
     *
     * Facultatif : un système à seuil constant n'en a pas besoin, et les pilotes
     * antérieurs continuent de fonctionner sans.
     */
    jet?: import('../modules/dice/DescripteurDeJet').DescripteurDeJet;
    /**
     * Les réserves qui appartiennent à la table, pas aux personnages.
     *
     * **Ce qu'elles rendent possible** : déclarer l'Impulsion — commune aux
     * joueurs, bornée de 0 à 6, érodée en fin de scène — et la Menace, celle du
     * meneur, sans plafond. Ce sont les ressources les plus manipulées d'une
     * partie de Dune, et le pilote ne connaissait que des champs de fiche, donc
     * individuels : six joueurs auraient eu six Impulsions.
     *
     * Facultatif. Un système qui n'en a pas n'en déclare pas, et rien ne
     * s'affiche — plutôt qu'un bandeau vide qui suggérerait un oubli.
     */
    ressourcesDeTable?: import('../modules/table/RessourcesDeTable').RessourceDeTable[];
    /**
     * **Les gestes de table qui touchent chaque Héros** — NOC, 2026-10-16 : le
     * moment de calme, le Vécu de la séance et du scénario, les effets du Fiel.
     * Absent : le bandeau ne propose que les gestes des réserves.
     */
    gestesDesHeros?: GestesDesHeros;
    /**
     * **Les seuils qui laissent une trace** — la Séquelle de NOC à 8 (2026-10-22).
     * Proposés au meneur sous le bandeau, une fois par passage. Absent : rien.
     */
    franchissements?: Franchissement[];
    /**
     * **Les styles d'enquêteur** — Crimes, C5 (2026-10-22), livre p. 436–440.
     * Chaque style a un niveau (les ronds de la fiche : 0 à 3) et des points
     * d'enquête, qui s'accumulent pendant l'affaire et ouvrent des indices.
     * Voir `src/modules/session/logic/pointsDEnquete.ts`. Absent : rien.
     */
    enquete?: { styles: StyleDEnquete[] };
    /** Outils proposés par le pilote ; [] désactive les propositions implicites du jeu. Aucun secret ici. */
    modulesDuJeu?: ReferenceDeModuleDuJeu[];
    /**
     * **Les ressources à dé d'usure** — Cthulhu Hack, 2026-09-30.
     *
     * Une ressource qui EST un dé : on la lance quand on la sollicite, et un 1
     * ou un 2 la fait descendre d'un cran (d12 → d10 → … → épuisée, voir
     * `desDUsure`). Chaque entrée désigne le champ de la fiche qui porte le dé
     * courant (« d8 »). Absent : le jeu n'en a pas.
     */
    desDUsure?: DeDUsureDuPilote[];
    ragPath?: string; // Hérité : visait le dossier des fiches. Préférer `corpusId`.
    /**
     * Dossier de corpus sous `docs/systems/` — `dune`, `blade-runner`.
     *
     * **Pourquoi ce champ existe.** L'identifiant d'un pilote est fabriqué par
     * la Forge avec `custom-${Date.now()}` : il ne dit rien du jeu. Or trois
     * artefacts doivent se ranger sous le même dossier — les fiches, les
     * personas et l'index du livre — et deux d'entre eux n'ont aucun moyen
     * d'être redirigés ailleurs. Sans ce champ, un pilote nommé « Dune » mais
     * identifié `custom-1754…` écrit son corpus à côté du sien.
     *
     * Absent, `resoudreCorpus` retombe sur le nom affiché puis l'identifiant.
     */
    corpusId?: string;
}

/*
  **Les modèles de rencontre ont été retirés le 2026-09-04**, à la demande de
  David après lecture du code.

  Ils décrivaient une rencontre composée d'avance — « un chef et 2d4 sbires » —
  que `EncounterGenerator` instanciait en CLONANT des prototypes de la campagne,
  et que `EncounterRollPanel` déclenchait d'un clic.

  ⛔ **Rien ne les produisait.** Aucun pilote de référence n'en déclarait, la
  Forge n'en générait pas, et l'éditeur de pilote n'offrait aucun écran pour en
  créer. Le panneau ne pouvait donc afficher que son état vide — lequel renvoyait
  vers un « Rule Engine » dépourvu de cette fonction. Il n'était d'ailleurs monté
  nulle part.

  *Ce n'était pas du code injoignable : c'était du code qui, même joignable,
  n'aurait rien montré.* Il manquait la pièce qui produit la donnée, et elle n'a
  jamais été écrite.

  Le besoin est couvert depuis le 2026-09-03 par l'atelier des adversaires, qui
  **crée** au lieu de cloner et n'exige aucun prototype saisi d'avance. Si la
  composition d'escouade revient un jour, elle se fera côté bestiaire : *un seul
  endroit où l'on fabrique des adversaires, plutôt que deux qui s'ignorent.*
*/
