/**
 * **La règle et les cercles du meneur, tels qu'ils partent vers la table** — chantier
 * « L'échelle des cartes et les portées des pilotes », T18 (C22).
 *
 * Le meneur trace la règle (T14) et montre les cercles d'un pion (T15) dans Map-OS ; le Player
 * Hub et la fenêtre de projection les dessinent à l'identique. Ce qui voyage est **déjà
 * calculé** : le texte de la règle (« 36 m — Moyenne (−2) ») et le rayon de chaque cercle, en
 * pixels de la carte. La table n'a ni le pilote ni l'échelle à relire : elle dessine.
 *
 * Seul le meneur l'écrit : d'une fenêtre secondaire, il ne prend que les pings et les jetons
 * déplacés (`ceQueLeMeneurPrendDUneFenetre`, § 352), jamais sa copie de la règle.
 */

export interface PointDeMesure { x: number; y: number }

export interface RegleProjetee {
    a: PointDeMesure;
    b: PointDeMesure;
    /** Le libellé de la règle, tel que le meneur le lit. */
    texte: string;
}

export interface CerclesProjetes {
    centre: PointDeMesure;
    cercles: { category: string; label: string; rayonEnPixels: number }[];
    /** Le nom de la bande au-delà du dernier cercle (l'extrême), ou `null`. */
    auDela: string | null;
}

export interface MesureProjetee {
    regle: RegleProjetee | null;
    cercles: CerclesProjetes | null;
}

/** La mesure à projeter ; `null` quand il n'y a ni règle ni cercle à montrer. */
export function mesureAProjeter(entree: {
    trait: { a: PointDeMesure; b: PointDeMesure } | null;
    texteDeLaRegle: string | null;
    pion: PointDeMesure | null;
    cercles: { cercles: { category: string; label: string; rayonEnPixels: number }[]; auDela: { label: string } | null } | null;
}): MesureProjetee | null {
    const { trait, texteDeLaRegle, pion, cercles } = entree;
    const regle: RegleProjetee | null = trait && texteDeLaRegle
        ? { a: { x: trait.a.x, y: trait.a.y }, b: { x: trait.b.x, y: trait.b.y }, texte: texteDeLaRegle }
        : null;
    const projetes: CerclesProjetes | null = pion && cercles && cercles.cercles.length > 0
        ? {
            centre: { x: pion.x, y: pion.y },
            cercles: cercles.cercles.map(c => ({ category: c.category, label: c.label, rayonEnPixels: c.rayonEnPixels })),
            auDela: cercles.auDela?.label ?? null,
        }
        : null;
    return regle || projetes ? { regle, cercles: projetes } : null;
}

/** Deux mesures qui dessineraient la même chose : rien à renvoyer. */
export function memesMesures(a: MesureProjetee | null | undefined, b: MesureProjetee | null | undefined): boolean {
    return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

const estObjet = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const nombre = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
const point = (v: unknown) => estObjet(v) && nombre(v.x) && nombre(v.y);

/** Relecture à la frontière du transport (Player Hub, fenêtres) : `null` ou une mesure entière. */
export function estMesureProjetee(v: unknown): boolean {
    if (v === null) return true;
    if (!estObjet(v)) return false;
    const regle = v.regle;
    if (regle !== null && !(estObjet(regle) && point(regle.a) && point(regle.b) && typeof regle.texte === 'string')) return false;
    const cercles = v.cercles;
    if (cercles === null) return true;
    return estObjet(cercles) && point(cercles.centre)
        && Array.isArray(cercles.cercles)
        && cercles.cercles.every(c => estObjet(c) && typeof c.category === 'string' && typeof c.label === 'string' && nombre(c.rayonEnPixels) && (c.rayonEnPixels as number) > 0)
        && (cercles.auDela === null || typeof cercles.auDela === 'string');
}
