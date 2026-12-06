/**
 * **Le contrat d'un thème de jeu, en données.**
 *
 * C'est la traduction exacte de
 * `documentation/Architecture/Cahier-des-charges-theme-de-jeu.md`, écrite pour
 * être lue par du code : ce que GM-OS applique (`PONT`, dans `jetonsDeTheme.ts`)
 * en est **dérivé**, le validateur (`validationDuTheme.ts`) l'importe, et
 * `electron/contratDuTheme.test.ts` vérifie que les tableaux du cahier le
 * reflètent, jeton par jeton.
 *
 * *Trois copies écrites à la main — le cahier, un JSON, le code — finiraient
 * par se contredire ; deux fichiers d'accord peuvent être faux ensemble.* Il
 * n'y en a donc que deux, le cahier pour le constructeur et ce fichier pour la
 * machine, et un essai qui les tient d'accord.
 *
 * Analyse pure, sans entrée/sortie : ce module tourne dans l'interface, dans les
 * essais de `electron/` et dans `scripts/theme-valider.mjs`, sous Node.
 */

/** La version du cahier des charges que ce fichier traduit. */
export const VERSION_DU_CONTRAT = '1.8';

/**
 * - **LU** : GM-OS l'applique aujourd'hui — ceux marqués `personnalites`
 *   seulement quand le meneur a allumé les personnalités (v1.4) ;
 * - **V2** : le nouveau GM-OS l'appliquera — sans effet aujourd'hui, **et ce
 *   n'est pas un défaut** ;
 * - **SDK** : sans effet dans GM-OS, il ne sert qu'à la page de démonstration
 *   du SDK. Jamais vérifié.
 */
export type StatutDeJeton = 'LU' | 'V2' | 'SDK';

export type FormatDeJeton =
    /** `#rrggbb`, et rien d'autre : GM-OS en calcule le contraste (§ 3.7, § 5). */
    | { type: 'couleur-opaque' }
    /** `#rrggbb` ou `rgba()`, l'opacité bornée (§ 5). */
    | { type: 'couleur-ou-rgba'; alphaMin: number; alphaMax: number }
    /** `rgba()` obligatoire, l'opacité bornée (§ 4.7). */
    | { type: 'rgba'; alphaMin: number; alphaMax: number }
    /** `rgba()` ou `none` (§ 4.6). */
    | { type: 'halo' }
    /** Une pile de polices finie par une famille générique (§ 4.3). */
    | { type: 'pile' }
    | { type: 'longueur'; unite: 'px' | 'em'; min: number; max: number }
    /** Un facteur ou un pourcentage, borné de 0.8 à 2 — ramené à la borne (§ 4.4). */
    | { type: 'echelle' }
    | { type: 'nombre'; min: number; max: number }
    | { type: 'choix'; valeurs: readonly string[] }
    /** Une valeur de `box-shadow`, ou `none` (§ 4.6). */
    | { type: 'ombre' }
    /** `none`, un dégradé, ou `url('matieres/…')` dans le dossier du thème (§ 7). */
    | { type: 'matiere' }
    | { type: 'libre' };

export interface JetonDuContrat {
    /** Le nom sans le préfixe `--rpg-`. */
    cle: string;
    /** La section du cahier qui le décrit. */
    section: '4.1' | '4.2' | '4.3' | '4.4' | '4.5' | '4.6' | '4.7' | '4.8' | '7';
    statut: StatutDeJeton;
    obligatoire?: boolean;
    format: FormatDeJeton;
    /**
     * La variable de l'interface qu'il alimente.
     *
     * **Deux lecteurs, une seule table** (phase 1 de la refonte, 2026-09-27) :
     * les thèmes de base passent par **tous** ces jetons ; un thème de jeu
     * n'emprunte que ceux qui sont **LU** (`PONT`, dans `jetonsDeTheme.ts`).
     * Un jeton V2 peut donc déjà habiller l'interface par le thème de base
     * sans que le jeu le pilote : c'est passer à LU qui le lui ouvre.
     *
     * Les échelles de taille sont LU sans variable : elles ont leur propre
     * application, dans `themeDeLInterface.ts`. Deux jetons du relief aussi
     * (`JETONS_LUS_A_PART`) : `shadow` sert d'`elevation-2` quand elle manque,
     * `glow-strength` règle l'opacité du halo dérivé de l'accent.
     */
    versLInterface?: string;
    /**
     * **Appliqué au jeu seulement sous l'interrupteur des personnalités** —
     * contrat v1.4, 2026-09-29.
     *
     * Décision de David : *« je ne veux pas que mon interface change
     * maintenant »*. Les six thèmes de jeu déclaraient déjà la forme, le
     * relief, le verre, la matière et le cadre, en attendant la V2. Passés à
     * LU, ils auraient changé l'écran de ses campagnes du jour au lendemain :
     * ils ne s'appliquent donc que lorsque le meneur allume les personnalités,
     * le même réglage qui compare « aujourd'hui » et « nouveau » (P1.7).
     */
    personnalites?: true;
}

const OPAQUE: FormatDeJeton = { type: 'couleur-opaque' };
const PILE: FormatDeJeton = { type: 'pile' };
const ECHELLE: FormatDeJeton = { type: 'echelle' };
const OMBRE: FormatDeJeton = { type: 'ombre' };
const MATIERE: FormatDeJeton = { type: 'matiere' };
const LIBRE: FormatDeJeton = { type: 'libre' };
const px = (max: number): FormatDeJeton => ({ type: 'longueur', unite: 'px', min: 0, max });
const em = (max: number): FormatDeJeton => ({ type: 'longueur', unite: 'em', min: 0, max });

/**
 * **Les jetons du contrat, dans l'ordre du cahier.**
 *
 * *Un jeton qui ne figure pas ici n'est lu par personne* — le validateur le
 * signale comme tel.
 */
export const JETONS_DU_CONTRAT: readonly JetonDuContrat[] = [
    // § 4.1 · Couleurs de base
    { cle: 'bg', section: '4.1', statut: 'LU', obligatoire: true, format: OPAQUE, versLInterface: '--app-bg' },
    { cle: 'surface', section: '4.1', statut: 'LU', obligatoire: true, format: OPAQUE, versLInterface: '--app-surface' },
    { cle: 'surface-2', section: '4.1', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--app-surface-2' },
    { cle: 'text', section: '4.1', statut: 'LU', obligatoire: true, format: OPAQUE, versLInterface: '--app-text' },
    { cle: 'muted', section: '4.1', statut: 'LU', obligatoire: true, format: OPAQUE, versLInterface: '--app-text-muted' },
    { cle: 'accent', section: '4.1', statut: 'LU', obligatoire: true, format: OPAQUE, versLInterface: '--app-accent' },
    { cle: 'accent-2', section: '4.1', statut: 'SDK', format: LIBRE },
    { cle: 'accent-contrast', section: '4.1', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--app-accent-contrast' },
    {
        cle: 'border', section: '4.1', statut: 'LU', obligatoire: true,
        format: { type: 'couleur-ou-rgba', alphaMin: 0.08, alphaMax: 1 }, versLInterface: '--app-border',
    },
    {
        cle: 'border-soft', section: '4.1', statut: 'LU', personnalites: true,
        format: { type: 'couleur-ou-rgba', alphaMin: 0.08, alphaMax: 1 }, versLInterface: '--app-border-soft',
    },
    { cle: 'paper', section: '4.1', statut: 'SDK', format: LIBRE },
    { cle: 'ink', section: '4.1', statut: 'SDK', format: LIBRE },

    // § 4.2 · Couleurs d'état
    { cle: 'success', section: '4.2', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--etat-succes' },
    { cle: 'danger', section: '4.2', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--etat-danger' },
    { cle: 'warning', section: '4.2', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--etat-alerte' },
    { cle: 'info', section: '4.2', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--etat-info' },

    // § 4.3 · Typographie
    { cle: 'font-display', section: '4.3', statut: 'LU', obligatoire: true, format: PILE, versLInterface: '--font-display' },
    { cle: 'font-mono', section: '4.3', statut: 'LU', format: PILE, versLInterface: '--font-mono' },
    { cle: 'font-body', section: '4.3', statut: 'LU', personnalites: true, format: PILE, versLInterface: '--font-body' },
    { cle: 'font-ui', section: '4.3', statut: 'SDK', format: PILE },
    { cle: 'title-tracking', section: '4.3', statut: 'LU', personnalites: true, format: em(0.5), versLInterface: '--titre-espacement' },
    { cle: 'kicker-tracking', section: '4.3', statut: 'LU', personnalites: true, format: em(0.6), versLInterface: '--surtitre-espacement' },
    {
        cle: 'title-transform', section: '4.3', statut: 'LU', personnalites: true,
        format: { type: 'choix', valeurs: ['none', 'uppercase', 'small-caps'] }, versLInterface: '--titre-casse',
    },

    // § 4.4 · Tailles du texte
    { cle: 'font-scale', section: '4.4', statut: 'LU', format: ECHELLE },
    { cle: 'scale-interface', section: '4.4', statut: 'LU', format: ECHELLE },
    { cle: 'scale-corps', section: '4.4', statut: 'LU', format: ECHELLE },
    { cle: 'scale-titres', section: '4.4', statut: 'LU', format: ECHELLE },
    { cle: 'scale-mono', section: '4.4', statut: 'LU', format: ECHELLE },

    // § 4.5 · Forme
    { cle: 'radius-sm', section: '4.5', statut: 'LU', personnalites: true, format: px(12), versLInterface: '--rayon-sm' },
    { cle: 'radius-md', section: '4.5', statut: 'LU', personnalites: true, format: px(20), versLInterface: '--rayon-md' },
    { cle: 'radius-lg', section: '4.5', statut: 'LU', personnalites: true, format: px(32), versLInterface: '--rayon-lg' },
    { cle: 'border-width', section: '4.5', statut: 'LU', personnalites: true, format: px(3), versLInterface: '--bordure-largeur' },
    { cle: 'border-style', section: '4.5', statut: 'LU', personnalites: true, format: { type: 'choix', valeurs: ['solid', 'double'] }, versLInterface: '--bordure-style' },

    // § 4.6 · Relief et lumière
    { cle: 'elevation-1', section: '4.6', statut: 'LU', personnalites: true, format: OMBRE, versLInterface: '--elev-1' },
    { cle: 'elevation-2', section: '4.6', statut: 'LU', personnalites: true, format: OMBRE, versLInterface: '--elev-2' },
    { cle: 'elevation-3', section: '4.6', statut: 'LU', personnalites: true, format: OMBRE, versLInterface: '--elev-3' },
    { cle: 'shadow', section: '4.6', statut: 'LU', personnalites: true, format: OMBRE },
    { cle: 'glow', section: '4.6', statut: 'LU', personnalites: true, format: { type: 'halo' }, versLInterface: '--app-accent-glow' },
    { cle: 'glow-strength', section: '4.6', statut: 'LU', personnalites: true, format: { type: 'nombre', min: 0, max: 1 } },

    // § 4.7 · Transparence et verre
    { cle: 'glass-bg', section: '4.7', statut: 'LU', personnalites: true, format: { type: 'rgba', alphaMin: 0.4, alphaMax: 0.95 }, versLInterface: '--glass-bg' },
    { cle: 'glass-border', section: '4.7', statut: 'LU', personnalites: true, format: { type: 'rgba', alphaMin: 0.05, alphaMax: 0.6 }, versLInterface: '--glass-border' },
    { cle: 'glass-blur', section: '4.7', statut: 'LU', personnalites: true, format: px(24), versLInterface: '--glass-blur' },

    // § 4.8 · Le cadre — absents, ils valent bg, text et accent
    { cle: 'frame-bg', section: '4.8', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--app-frame-bg' },
    { cle: 'frame-text', section: '4.8', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--app-frame-text' },
    { cle: 'frame-accent', section: '4.8', statut: 'LU', personnalites: true, format: OPAQUE, versLInterface: '--app-frame-accent' },

    // § 7 · Matières
    { cle: 'texture-bg', section: '7', statut: 'LU', personnalites: true, format: MATIERE, versLInterface: '--texture-fond' },
    { cle: 'texture-panel', section: '7', statut: 'LU', personnalites: true, format: MATIERE, versLInterface: '--texture-panneau' },
    {
        cle: 'texture-opacity', section: '7', statut: 'LU', personnalites: true,
        format: { type: 'nombre', min: 0, max: 0.35 }, versLInterface: '--texture-opacite',
    },
];

/**
 * **Jeton → variable de l'interface, pour tous les jetons qui en ont une.**
 *
 * C'est la table des thèmes de base. Celle du jeu, `PONT`, en est le
 * sous-ensemble LU.
 */
export const VARIABLE_DU_JETON: Readonly<Record<string, string>> = Object.fromEntries(
    JETONS_DU_CONTRAT.filter(j => j.versLInterface).map(j => [j.cle, j.versLInterface!]),
);

/**
 * **Les jetons lus sans variable à eux** — ils modifient celle d'un autre.
 * `themeDeLInterface.ts` les applique ; un thème de base peut les déclarer.
 */
export const JETONS_LUS_A_PART: readonly string[] = ['shadow', 'glow-strength'];

/** Le jeton du contrat qui porte ce nom, ou `undefined` s'il n'est lu par personne. */
export function jetonDuContrat(cle: string): JetonDuContrat | undefined {
    return JETONS_DU_CONTRAT.find(j => j.cle === cle);
}

/**
 * **Les paires de contraste du § 6.**
 *
 * `minimum` refuse, `recommande` avertit. Le meneur lit son écran à un mètre,
 * dans une pièce tamisée : *des nombres, pas une impression.*
 *
 * ⛔ `text`, `muted` et `accent` se mesurent sur `bg` **et** sur `surface` : le
 * piège « page de livre » (§ 4.1) est justement de ne soigner que la page.
 */
export interface PaireDeContraste {
    avant: string;
    fond: string;
    minimum: number;
    recommande: number;
    /**
     * Le jeton que GM-OS emploie à la place de `avant` quand le thème ne le
     * déclare pas — c'est alors lui qu'on mesure. Le cadre (§ 4.8) : sans
     * `frame-text`, c'est `text` qui s'affiche sur `frame-bg`.
     */
    repli?: string;
}

export const PAIRES_DU_CONTRAT: readonly PaireDeContraste[] = [
    { avant: 'text', fond: 'bg', minimum: 4.5, recommande: 7 },
    { avant: 'text', fond: 'surface', minimum: 4.5, recommande: 7 },
    { avant: 'muted', fond: 'bg', minimum: 3, recommande: 4.5 },
    { avant: 'muted', fond: 'surface', minimum: 3, recommande: 4.5 },
    { avant: 'accent', fond: 'bg', minimum: 3, recommande: 4.5 },
    { avant: 'accent-contrast', fond: 'accent', minimum: 4.5, recommande: 7 },
    { avant: 'success', fond: 'bg', minimum: 3, recommande: 4.5 },
    { avant: 'danger', fond: 'bg', minimum: 3, recommande: 4.5 },
    { avant: 'warning', fond: 'bg', minimum: 3, recommande: 4.5 },
    { avant: 'info', fond: 'bg', minimum: 3, recommande: 4.5 },
    { avant: 'frame-text', fond: 'frame-bg', minimum: 4.5, recommande: 7, repli: 'text' },
    { avant: 'frame-accent', fond: 'frame-bg', minimum: 3, recommande: 4.5, repli: 'accent' },
];

/**
 * Les hôtes autorisés pour les polices d'un thème (§ 3.6).
 *
 * Un fichier de thème est du code exécuté par l'interface : on n'y suit pas
 * n'importe quelle URL. La liste reste courte à dessein — l'ouvrir demandera
 * une décision, pas un oubli.
 */
export const HOTES_DE_POLICES: readonly string[] = ['fonts.googleapis.com', 'fonts.bunny.net'];

/** Les emplacements d'ornement du § 8 — la liste la plus difficile à changer du contrat. */
export const EMPLACEMENTS_D_ORNEMENT: readonly string[] = ['entete', 'coin', 'separateur', 'fond'];

/**
 * **Les noms d'icônes du § 9** — contrat v1.6, phase 6 de la refonte, 2026-10-03.
 *
 * Un jeu peut remplacer **ces** icônes-là, et seulement elles (`icones.json`,
 * surcharge partielle) ; les autres restent celles de GM-OS. Les modules,
 * puis les notions qui reviennent dans tous les écrans — choix de David :
 * *« modules + concepts de jeu »*.
 *
 * ⚠️ **Comme les emplacements d'ornement, cette liste se fige** : chaque
 * thème écrit s'y conforme. On pourra **ajouter** un nom, jamais en renommer
 * ni en retirer un.
 */
export const NOMS_D_ICONES: readonly { nom: string; designe: string }[] = [
    // Les modules — la barre latérale et la palette.
    { nom: 'tableau-de-bord', designe: 'le tableau de bord de la campagne' },
    { nom: 'journal', designe: 'le journal de jeu' },
    { nom: 'forge', designe: 'la Forge' },
    { nom: 'musique', designe: 'la musique' },
    { nom: 'effets-sonores', designe: 'les effets sonores' },
    { nom: 'ambiances', designe: 'les ambiances' },
    { nom: 'voix', designe: 'Voice-OS, la voix du meneur' },
    { nom: 'favoris', designe: 'les favoris' },
    { nom: 'nexus', designe: 'le Nexus Wiki, le coffre de notes' },
    { nom: 'cortex', designe: 'le Cortex, l’assistant IA' },
    { nom: 'combat', designe: 'Combat-OS' },
    { nom: 'des', designe: 'Dice-OS, les dés' },
    { nom: 'pnj', designe: 'les PNJ' },
    { nom: 'carte', designe: 'la cartographie' },
    { nom: 'mediatheque', designe: 'la médiathèque' },
    { nom: 'image', designe: 'Image-OS, la projection' },
    { nom: 'horloge', designe: 'l’horloge et le temps' },
    { nom: 'lumiere', designe: 'Light-OS, la lumière' },
    { nom: 'tables', designe: 'les tables aléatoires' },
    { nom: 'navigateur', designe: 'le navigateur web' },
    { nom: 'tableau-blanc', designe: 'le tableau blanc' },
    { nom: 'aide', designe: 'l’aide' },
    // Les notions de jeu — là où elles s'affichent.
    { nom: 'pj', designe: 'un personnage joueur' },
    { nom: 'sante', designe: 'la santé, les points de vie' },
    { nom: 'initiative', designe: 'l’initiative en combat' },
    { nom: 'indice', designe: 'un indice' },
    { nom: 'butin', designe: 'le butin' },
    { nom: 'lieu', designe: 'un lieu' },
    { nom: 'scene', designe: 'une scène de la trame' },
    { nom: 'oracle', designe: 'l’Oracle' },
    /*
      v1.8, 06/12/2026 (registre § 322) — trois notions propres à des jeux, choix de
      David : « Les trois noms propres aux jeux ». Le 10/10, `humanite` et `promotion`
      avaient été « signalés, jamais inventés » (§ 134). Elles s'affichent devant le
      libellé du champ dont le pilote déclare l'icône (`SheetField.icone`).
    */
    { nom: 'sante-mentale', designe: 'la santé mentale (Cthulhu Hack)' },
    { nom: 'humanite', designe: 'les points d’Humanité (Blade Runner)' },
    { nom: 'promotion', designe: 'les points de Promotion (Blade Runner)' },
];

/** Les tailles maximales des fichiers joints, en octets (§ 7, § 8, § 9). */
export const TAILLES_MAXIMALES = {
    icone: 20 * 1024,
    ornement: 50 * 1024,
    matiereSvg: 200 * 1024,
    matiereImage: 500 * 1024,
} as const;
