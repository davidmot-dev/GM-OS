/**
 * **La portée d'une arme, lue sur la fiche du tireur** — chantier « L'échelle des cartes et
 * les portées des pilotes », T9, critère C20
 * (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Dans un jeu à portée relative à l'arme (`tactical.mesure: 'arme'` : Torg, BRP, Degenesis,
 * Nephilim, Delta Green), les bandes ne sont pas des longueurs : elles valent un multiple de
 * la portée de base de l'arme (BRP) ou un segment de sa portée écrite (Torg, « 3-10/25/40 »).
 * Ce module lit ce que la fiche écrit, et rend les seuils que `porteeEntre` compare.
 *
 * *On lit des longueurs, on n'invente rien* : « Courte » (Alien), « PUI+2 » ou une formule ne
 * se lisent pas, et c'est au meneur de taper la portée de base (décision de David du 12/12 :
 * « Fiche, avec saisie de secours »).
 */
import type { GameDriver, TacticalConfig, TacticalRangeThreshold } from '../../../types/drivers';
import { champsDEquipement } from '../../equipement/equiperLaFiche';
import { lireUniteDuJeu, type UniteDeLongueur } from './echelle';

/** Une portée d'arme lue : ses segments croissants et l'unité écrite, s'il y en a une. */
export interface PorteeDeLArme {
    /** « 50 m » → [50] ; « 3-10/25/40 » → [10, 25, 40]. Le premier est la portée de base. */
    segments: number[];
    /** L'unité écrite sur l'arme ; `null` quand elle ne dit qu'un nombre. */
    unite: UniteDeLongueur | null;
}

/** L'arme choisie au pupitre : ce que dit la fiche, et ce que le meneur a tapé à la place. */
export interface ArmeChoisie {
    nom: string;
    /** La portée telle que la fiche l'écrit. */
    portee: string;
    /** La saisie de secours du meneur : quand elle n'est pas vide, elle remplace la fiche. */
    porteeSaisie?: string;
}

const NOMBRE = /\d+(?:[.,]\d+)?/g;

/** Lit un segment : son dernier nombre, et le mot qui reste (l'unité), ou `null`. */
function lireUnSegment(segment: string): { valeur: number; unite: UniteDeLongueur | null } | null {
    const nombres = segment.match(NOMBRE);
    if (!nombres) return null;
    const valeur = Number(nombres[nombres.length - 1].replace(',', '.'));
    if (!Number.isFinite(valeur) || valeur <= 0) return null;

    // Ce qui n'est ni nombre ni ponctuation doit être une unité qu'on sait lire, sinon le
    // segment dit autre chose qu'une longueur (« Force × 3 m », « PUI+2 »).
    const reste = segment.replace(NOMBRE, ' ').replace(/[-–—+.,;:()\s]+/g, ' ').trim();
    if (!reste) return { valeur, unite: null };
    const unite = lireUniteDuJeu(reste);
    if (!unite || unite === 'cases') return null;
    return { valeur, unite };
}

/**
 * « 50 m » → 50 mètres ; « 50 » → 50, unité non écrite ; « 3-10/25/40 » → trois segments, le
 * dernier nombre de chacun. `null` pour tout ce qui n'est pas une longueur, pour des segments
 * qui reculent et pour deux unités différentes.
 */
export function lireLaPorteeDeLArme(texte: string | null | undefined): PorteeDeLArme | null {
    const brut = (texte ?? '').trim();
    if (!brut) return null;

    const lus = brut.split('/').map(lireUnSegment);
    if (lus.some((l) => l === null)) return null;
    const segments = (lus as { valeur: number; unite: UniteDeLongueur | null }[]);

    for (let i = 1; i < segments.length; i++) {
        if (segments[i].valeur < segments[i - 1].valeur) return null;
    }
    const unites = [...new Set(segments.map((s) => s.unite).filter((u): u is UniteDeLongueur => u !== null))];
    if (unites.length > 1) return null;

    return { segments: segments.map((s) => s.valeur), unite: unites[0] ?? null };
}

const BANDES = ['contact', 'courte', 'moyenne', 'longue', 'extreme'] as const;
type CleDeBande = typeof BANDES[number];

const PAR_DEFAUT: Record<CleDeBande, string> = {
    contact: 'Contact', courte: 'Courte', moyenne: 'Moyenne', longue: 'Longue', extreme: 'Extrême',
};

/** Les seuils d'un jeu à portée d'arme, pour une arme lue. */
export interface SeuilsDeLArme {
    /** Les cinq bandes, aux seuils de l'arme : `GridEngine.getRangeInfo` n'a rien à suppléer. */
    ranges: Record<CleDeBande, TacticalRangeThreshold>;
    /**
     * Au-delà, l'arme ne porte plus : le seuil de la bande extrême quand elle a un facteur,
     * celui de la dernière bande quand le jeu ne déclare pas d'extrême ; `null` quand une
     * bande extrême sans facteur ramasse tout ce qui est au-delà.
     */
    horsDePorteeAuDela: number | null;
}

const aUnFacteur = (b: TacticalRangeThreshold | undefined) =>
    !!b && (typeof b.multipleDeLaPortee === 'number' || typeof b.rangDansLaPortee === 'number');

/**
 * Les seuils de chaque bande pour cette arme :
 *  - `multipleDeLaPortee` : N fois la portée de base (le premier segment) ;
 *  - `rangDansLaPortee` : le N-ième segment ; un rang que l'arme n'écrit pas reprend le seuil
 *    précédent, et la bande est alors inatteignable ;
 *  - ni l'un ni l'autre : le seuil fixe du pilote (`maxUnits`), le corps à corps d'ordinaire.
 * Une bande que le pilote ne déclare pas reprend le seuil précédent.
 */
export function seuilsDeLArme(tactical: TacticalConfig | undefined, arme: PorteeDeLArme): SeuilsDeLArme {
    const declarees = (tactical?.ranges ?? {}) as Partial<Record<CleDeBande, TacticalRangeThreshold>>;
    const base = arme.segments[0];
    const ranges = {} as Record<CleDeBande, TacticalRangeThreshold>;
    let precedent = 0;

    for (const cle of BANDES) {
        const bande = declarees[cle];
        let seuil: number;
        if (bande && typeof bande.multipleDeLaPortee === 'number') {
            seuil = base * bande.multipleDeLaPortee;
        } else if (bande && typeof bande.rangDansLaPortee === 'number') {
            seuil = arme.segments[bande.rangDansLaPortee - 1] ?? precedent;
        } else if (bande) {
            seuil = Number.isFinite(bande.maxUnits) ? bande.maxUnits : precedent;
        } else {
            seuil = precedent;
        }
        ranges[cle] = {
            label: bande?.label || PAR_DEFAUT[cle],
            modifier: typeof bande?.modifier === 'number' ? bande.modifier : 0,
            maxUnits: seuil,
        };
        precedent = Math.max(precedent, seuil);
    }

    const extreme = declarees.extreme;
    const horsDePorteeAuDela = !extreme
        ? ranges.longue.maxUnits
        : aUnFacteur(extreme) ? ranges.extreme.maxUnits : null;

    return { ranges, horsDePorteeAuDela };
}

const lignes = (v: unknown): string[] => {
    const l = String(v ?? '').split(/\r?\n/);
    while (l.length && !l[l.length - 1].trim()) l.pop();
    return l;
};

/**
 * Le numéro d'une arme, dans un motif de champs numérotés (« arme{n}_portee ») — T21 du chantier
 * de l'échelle, 12/12/2026. Delta Green, Degenesis, Traveller et RuneQuest rangent chaque arme
 * dans ses propres champs (`arme1`, `arme1_portee`) au lieu d'une ligne par arme.
 */
export const NUMERO_DE_L_ARME = '{n}';

/** Le motif a-t-il un numéro d'arme ? */
export function estUnMotifDArmes(champ: string): boolean {
    return champ.includes(NUMERO_DE_L_ARME);
}

function expressionDuMotif(motif: string): RegExp {
    const [avant, apres] = motif.split(NUMERO_DE_L_ARME);
    const echapper = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`^${echapper(avant)}(\\d+)${echapper(apres ?? '')}$`);
}

/** Les numéros que ce motif trouve parmi ces champs, du plus petit au plus grand. */
export function numerosDuMotif(motif: string, champs: Iterable<string>): number[] {
    const expression = expressionDuMotif(motif);
    const numeros = new Set<number>();
    for (const champ of champs) {
        const trouve = expression.exec(champ);
        if (trouve) numeros.add(Number(trouve[1]));
    }
    return [...numeros].sort((a, b) => a - b);
}

const texte = (v: unknown): string => (v === undefined || v === null ? '' : String(v)).trim();

/**
 * Les armes de la fiche : la ligne N des noms avec la ligne N des portées, ou, quand le pilote
 * écrit un motif (« arme{n} », « arme{n}_portee »), l'arme N avec la portée N.
 */
export function armesDeLaFiche(
    fiche: Record<string, unknown>,
    champs: { noms: string; portees: string } | null | undefined,
): { nom: string; portee: string }[] {
    if (!champs) return [];
    if (estUnMotifDArmes(champs.noms)) {
        return numerosDuMotif(champs.noms, Object.keys(fiche)).flatMap((n) => {
            const nom = texte(fiche[champs.noms.replace(NUMERO_DE_L_ARME, String(n))]);
            const portee = texte(fiche[champs.portees.replace(NUMERO_DE_L_ARME, String(n))]);
            return nom ? [{ nom, portee }] : [];
        });
    }
    const portees = lignes(fiche[champs.portees]);
    return lignes(fiche[champs.noms]).flatMap((nom, i) => {
        const n = nom.trim();
        return n ? [{ nom: n, portee: (portees[i] ?? '').trim() }] : [];
    });
}

/** Où la fiche de ce jeu écrit ses armes : le bloc tactique, sinon l'équipement façon Alien. */
export function champsDesArmes(
    driver: Partial<Pick<GameDriver, 'tactical' | 'jet' | 'combat'>> | null | undefined,
): { noms: string; portees: string } | null {
    const declares = driver?.tactical?.armes;
    if (declares?.noms && declares.portees) return { noms: declares.noms, portees: declares.portees };
    // `champsDEquipement` ne lit que `jet.alien` et `combat.alien`, chacun facultatif.
    const arme = champsDEquipement((driver ?? undefined) as Pick<GameDriver, 'jet' | 'combat'> | undefined).arme;
    return arme?.noms && arme.portees ? { noms: arme.noms, portees: arme.portees } : null;
}
