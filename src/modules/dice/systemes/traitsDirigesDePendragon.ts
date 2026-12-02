import type { IssueDePendragon, IssueOpposee } from './pendragon';

/**
 * **Les traits dirigés et les Obsessions de Pendragon** — 02/12/2026, à la demande de David (« fais le
 * 1 », puis « ok vas-y »). Livre du joueur, p. 71-73 (PDF = imprimée + 4).
 *
 * - **Trait dirigé** : « *Méfiant (roi Marc) + 5 ». Face à sa cible, le modificateur s'ajoute au trait
 *   et le trait opposé baisse d'autant : Confiant 14 / Méfiant 6 deviennent 9 / 11 face au roi Marc.
 * - **Obsession** : un trait dirigé plus puissant, inscrit sur les mêmes lignes — Avarice (Égoïste),
 *   Jalousie (Méfiant), Peur (Couard). Elle se teste à chaque rencontre de son objet.
 * - **Surmonter une Obsession** : l'Honneur contre la valeur d'Obsession, en opposition, puis la table
 *   4.1. Le livre ne dit pas si cette valeur est le modificateur ou le trait modifié ; la table divise et
 *   double la valeur inscrite, on lit donc le **modificateur** (choix dit à David le 02/12, modifiable).
 */

export type ObsessionDePendragon = 'avarice' | 'jalousie' | 'peur';

/** Le trait auquel chaque Obsession s'ajoute (p. 72-73). */
export const TRAITS_DES_OBSESSIONS: Record<ObsessionDePendragon, string> = { avarice: 'Égoïste', jalousie: 'Méfiant', peur: 'Couard' };

export const NOMS_DES_OBSESSIONS: Record<ObsessionDePendragon, string> = { avarice: 'Avarice', jalousie: 'Jalousie', peur: 'Peur' };

/** Ce que le livre fait de chaque Obsession, rappelé avant de lancer (p. 72-73). */
export const EFFETS_DES_OBSESSIONS: Record<ObsessionDePendragon, string> = {
    avarice: 'Avarice : une fois par jour, un test — succès ou critique, le Malheur ; à l’occasion d’obtenir l’objet, succès, il tente de l’acquérir, critique, de s’en emparer sans égard aux conséquences (p. 72).',
    jalousie: 'Jalousie : il doit nuire à son Rival ; en sa compagnie, −5 à Confiant, Croyant, Indulgent, Juste, Miséricordieux et Prudent (p. 73).',
    peur: 'Peur : face à son objet, succès, il refuse de l’affronter et s’éloigne ; critique, il fuit de terreur à son Mouvement maximum (p. 73).',
};

export interface TraitDirige {
    /** Le rang de la ligne sur la fiche (0, 1…). */
    ligne: number;
    champNom: string;
    champValeur: string;
    /** Le champ du trait qu'il modifie, et celui du trait opposé. */
    trait: string;
    oppose?: string;
    /** « roi Marc », « l'épée de Sire Gauvain ». */
    cible: string;
    valeur: number;
    obsession: ObsessionDePendragon | null;
    /** « Méfiant (roi Marc) +5 », « Peur (dragon) +9 ». */
    libelle: string;
}

const normaliser = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z]/g, '');
const arrondi = (n: number) => Math.floor(n + 0.5);

/**
 * Les lignes « Trait dirigé » de la fiche (`traits_directed_N_name` et `_value`), reliées au trait par son
 * nom ; une Obsession par le sien. Une ligne vide, sans valeur ou au trait inconnu est ignorée.
 */
export function traitsDiriges(
    valeurs: Record<string, unknown>,
    sections: readonly { fields: readonly { id: string; label: string }[] }[],
    opposes: Record<string, string> = {},
): TraitDirige[] {
    const champs = sections.flatMap(s => s.fields);
    const traits = champs.filter(f => /^traits_(?!directed_)/.test(f.id));
    const parNom = new Map(traits.map(f => [normaliser(f.label), f.id]));
    const lignes: TraitDirige[] = [];
    for (const f of champs) {
        const m = /^traits_directed_(\d+)_name$/.exec(f.id);
        if (!m) continue;
        const champValeur = `traits_directed_${m[1]}_value`;
        const texte = String(valeurs[f.id] ?? '').trim().replace(/^\*\s*/, '');
        const valeur = Math.trunc(Number(valeurs[champValeur]));
        if (!texte || !Number.isFinite(valeur) || valeur === 0) continue;
        const decoupe = /^(.*?)\s*(?:\((.*)\))?\s*$/.exec(texte)!;
        const mot = decoupe[1].trim();
        const obsession = (Object.keys(NOMS_DES_OBSESSIONS) as ObsessionDePendragon[]).find(o => normaliser(NOMS_DES_OBSESSIONS[o]) === normaliser(mot)) ?? null;
        const trait = parNom.get(normaliser(obsession ? TRAITS_DES_OBSESSIONS[obsession] : mot));
        if (!trait) continue;
        const cible = (decoupe[2] ?? '').trim();
        lignes.push({
            ligne: Number(m[1]), champNom: f.id, champValeur, trait, ...(opposes[trait] ? { oppose: opposes[trait] } : {}),
            cible, valeur, obsession,
            libelle: `${mot}${cible ? ` (${cible})` : ''} ${valeur > 0 ? '+' : ''}${valeur}`,
        });
    }
    return lignes;
}

/** Le modificateur qu'un trait dirigé apporte au test de ce champ : + sur son trait, − sur l'opposé (p. 71). */
export function modificateurDirige(dirige: Pick<TraitDirige, 'trait' | 'oppose' | 'valeur'> | null | undefined, champ: string | undefined): number {
    if (!dirige || !champ) return 0;
    if (champ === dirige.trait) return dirige.valeur;
    if (champ === dirige.oppose) return -dirige.valeur;
    return 0;
}

/** Les six issues de la table 4.1 (p. 72). */
export type IssueDeLaTable41 = 'retiree' | 'moitie' | 'retenter' | 'moins-un' | 'plus-moitie' | 'double';

/**
 * **Table 4.1 : surmonter une Obsession** (p. 72), du côté de l'Honneur : critique (et victoire), retirée ;
 * gagné, valeur divisée par deux ; égalité, nouvelle tentative au choix du joueur ; succès partiel, −1 ;
 * perdu, +50 % ; échec critique, doublée. Un échec mutuel compte comme perdu : l'Honneur n'a pas tenu.
 */
export function issueDeLaTable41(issue: IssueDePendragon, opposee: IssueOpposee): IssueDeLaTable41 {
    if (issue === 'echec-critique') return 'double';
    if (opposee === 'victoire') return issue === 'critique' ? 'retiree' : 'moitie';
    if (opposee === 'egalite') return 'retenter';
    if (opposee === 'succes-partiel') return 'moins-un';
    return 'plus-moitie';
}

/** La nouvelle valeur de l'Obsession, arrondie comme le livre (p. 26) ; `null` quand elle est retirée. */
export function nouvelleValeurDObsession(valeur: number, issue: IssueDeLaTable41): number | null {
    switch (issue) {
        case 'retiree': return null;
        case 'moitie': return arrondi(valeur / 2);
        case 'retenter': return valeur;
        case 'moins-un': return Math.max(0, valeur - 1);
        case 'plus-moitie': return valeur + arrondi(valeur / 2);
        case 'double': return valeur * 2;
    }
}

export const LIBELLES_DE_LA_TABLE41: Record<IssueDeLaTable41, string> = {
    retiree: 'il surmonte son Obsession, retirée de la fiche',
    moitie: 'il la surmonte en partie : valeur divisée par deux',
    retenter: 'égalité : nouvelle tentative possible, au choix du joueur',
    'moins-un': 'il la réduit d’un point',
    'plus-moitie': 'l’Obsession se renforce : valeur augmentée de moitié',
    double: 'l’Obsession ne peut être surmontée : valeur doublée',
};

/**
 * **La naissance d'une Obsession** — 02/12/2026, à la demande de David (« passe à la naissance d'une
 * Obsession »), p. 72-73. Après l'échec critique d'un trait qui la retient — Généreux devant un objet de
 * valeur, Confiant ou Valeureux dans un test requis —, un succès ou un critique au trait opposé la fait
 * naître ; l'échec critique d'un test obligatoire d'Adoration fait naître la Jalousie d'office, contre qui
 * l'a causé. Seul le meneur sait si la circonstance compte : GM-OS propose, il ne décide pas.
 */
export interface NaissancePossible {
    obsession: ObsessionDePendragon;
    /** Le trait à tester ensuite (Égoïste, Méfiant, Couard) ; absent pour l'Adoration, qui la donne d'office. */
    aTester?: string;
    /** La circonstance que le livre exige, dite au meneur. */
    condition: string;
}

const DECLENCHEURS: { declencheur: string; obsession: ObsessionDePendragon; condition: string }[] = [
    { declencheur: 'Généreux', obsession: 'avarice', condition: 'si le personnage apercevait quelque chose de valeur' },
    { declencheur: 'Confiant', obsession: 'jalousie', condition: 'si ce test de Confiant était requis' },
    { declencheur: 'Valeureux', obsession: 'peur', condition: 'si ce test de Valeureux était requis' },
];

/** Ce que l'échec critique de ce champ peut faire naître, ou `null` (p. 72-73). */
export function naissancePossible(
    champ: string | undefined,
    issue: IssueDePendragon,
    sections: readonly { fields: readonly { id: string; label: string }[] }[],
): NaissancePossible | null {
    if (!champ || issue !== 'echec-critique') return null;
    const champs = sections.flatMap(s => s.fields);
    const label = normaliser(champs.find(f => f.id === champ)?.label ?? '');
    if (/^passions_adoratio_/.test(champ) || label.startsWith('adoration')) {
        return { obsession: 'jalousie', condition: 'si ce test d’Adoration était obligatoire (première rencontre, ou à la demande du meneur) : contre la personne qui l’a causé' };
    }
    const d = DECLENCHEURS.find(x => normaliser(x.declencheur) === label);
    if (!d) return null;
    const aTester = champs.find(f => /^traits_(?!directed_)/.test(f.id) && normaliser(f.label) === normaliser(TRAITS_DES_OBSESSIONS[d.obsession]))?.id;
    return aTester ? { obsession: d.obsession, aTester, condition: d.condition } : null;
}

/** La valeur de départ : Avarice et Jalousie +2D6, Peur +1D6+5 (p. 72-73). */
export function valeurDeDepart(obsession: ObsessionDePendragon, d6: () => number): number {
    return obsession === 'peur' ? d6() + 5 : d6() + d6();
}

/** La première ligne « Trait dirigé » libre de la fiche, ou `null`. */
export function ligneLibre(
    valeurs: Record<string, unknown>,
    sections: readonly { fields: readonly { id: string }[] }[],
): { champNom: string; champValeur: string } | null {
    for (const f of sections.flatMap(s => s.fields)) {
        const m = /^traits_directed_(\d+)_name$/.exec(f.id);
        if (m && String(valeurs[f.id] ?? '').trim() === '') return { champNom: f.id, champValeur: `traits_directed_${m[1]}_value` };
    }
    return null;
}

/** Égoïste au-delà de 20 : le meneur donne l'Avarice (p. 72). */
export function avariceParLeBonus(champ: string | undefined, valeur: number, sections: readonly { fields: readonly { id: string; label: string }[] }[]): boolean {
    const label = sections.flatMap(s => s.fields).find(f => f.id === champ)?.label ?? '';
    return normaliser(label) === normaliser(TRAITS_DES_OBSESSIONS.avarice) && valeur > 20;
}
