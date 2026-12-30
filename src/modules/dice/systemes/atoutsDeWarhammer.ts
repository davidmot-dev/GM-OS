/**
 * **Les Atouts et Défauts d'arme de Warhammer** — 31/12/2026, tâche T8 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (critères C10 et C12).
 *
 * Livre de base de la 4e édition, version française, p. 296-299 **imprimées** (PDF = imprimée + 2). Seuls
 * ceux qui changent le **calcul** d'un coup sont comptés ; les autres (Assommante, Taille, Lente…) se
 * rappellent à l'écran, et David les applique. Tout est pur.
 */

export type AtoutDArme = 'defensive' | 'devastatrice' | 'percutante' | 'perforante' | 'empaleuse' | 'pointue' | 'precise'
    | 'inoffensive' | 'imprecise' | 'epuisante';

/** `racine` : le début du mot, sans accent. « Pénétrante » est l'ancien nom de Perforante (errata, p. 295). */
export const ATOUTS_DE_WARHAMMER: readonly { cle: AtoutDArme; label: string; racine: RegExp; defaut?: true }[] = [
    { cle: 'defensive', label: 'Défensive', racine: /^defens/ },
    { cle: 'devastatrice', label: 'Dévastatrice', racine: /^devast/ },
    { cle: 'percutante', label: 'Percutante', racine: /^percut/ },
    { cle: 'perforante', label: 'Perforante', racine: /^(perfor|penetr)/ },
    { cle: 'empaleuse', label: 'Empaleuse', racine: /^empal/ },
    { cle: 'pointue', label: 'Pointue', racine: /^pointu/ },
    { cle: 'precise', label: 'Précise', racine: /^precis/ },
    { cle: 'inoffensive', label: 'Inoffensive', racine: /^inoffens/, defaut: true },
    { cle: 'imprecise', label: 'Imprécise', racine: /^imprecis/, defaut: true },
    { cle: 'epuisante', label: 'Épuisante', racine: /^epuis/, defaut: true },
];

export interface TraitsDArme {
    /** Ceux que GM-OS compte. */
    atouts: AtoutDArme[];
    /** Ceux qu'il rappelle seulement, tels que la fiche les écrit : « Protectrice 2 ». */
    autres: string[];
}

const sansAccent = (texte: string) => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** « Défensive, Empaleuse, Protectrice 2 » : le texte libre de la fiche. */
export function lireLesAtouts(texte: unknown): TraitsDArme {
    const atouts = new Set<AtoutDArme>();
    const autres: string[] = [];
    for (const morceau of String(texte ?? '').split(/[,;/|·•\n]|\set\s/i)) {
        const reste = morceau.trim().split(/\s+/).filter(mot => {
            const connu = ATOUTS_DE_WARHAMMER.find(a => a.racine.test(sansAccent(mot).replace(/^[^a-z]+/, '')));
            if (connu) atouts.add(connu.cle);
            return !connu;
        }).join(' ');
        if (/[a-z]/i.test(sansAccent(reste)) && !/^aucune?s?$/i.test(reste)) autres.push(reste);
    }
    return { atouts: ATOUTS_DE_WARHAMMER.filter(a => atouts.has(a.cle)).map(a => a.cle), autres };
}

/** L'arme d'un Test de combat, avec ce qu'elle lui fait. */
export interface ArmeDuTest {
    nom: string;
    atouts: AtoutDArme[];
    /** Aucune Augmentation dans le Groupe de l'arme : ses Atouts sont perdus, ses Défauts restent (p. 296). */
    sansMaitrise?: boolean;
    /** Elle pare une attaque : Défensive compte, Pointue et Imprécise non (p. 298-299). */
    enDefense?: boolean;
}

/** Ceux qui jouent vraiment : sans maîtrise, les Défauts seuls ; et un Défaut l'emporte sur l'Atout qu'il contredit. */
export function atoutsEnVigueur(arme: ArmeDuTest | undefined): Set<AtoutDArme> {
    const retenus = new Set((arme?.atouts ?? []).filter(cle => !arme?.sansMaitrise || ATOUTS_DE_WARHAMMER.find(a => a.cle === cle)?.defaut));
    if (retenus.has('imprecise')) retenus.delete('precise');
    if (retenus.has('inoffensive')) {
        retenus.delete('devastatrice');
        retenus.delete('percutante');
    }
    return retenus;
}

/** Précise : + 10 à tout Test fait avec cette arme, attaque ou parade (p. 298). */
export const bonusDePrecision = (arme: ArmeDuTest | undefined): number => (atoutsEnVigueur(arme).has('precise') ? 10 : 0);

/** Les DR que l'arme ajoute : Défensive en parant ; Imprécise, et Pointue sur un Test réussi, en attaquant (p. 298-299). */
export function drDeLArme(arme: ArmeDuTest | undefined, reussi: boolean): number {
    const atouts = atoutsEnVigueur(arme);
    if (arme?.enDefense) return atouts.has('defensive') ? 1 : 0;
    return (atouts.has('pointue') && reussi ? 1 : 0) - (atouts.has('imprecise') ? 1 : 0);
}

/** Ce que l'arme change à ce Test, en mots : pour le dire avant le jet. */
export function direLesEffetsSurLeTest(arme: ArmeDuTest | undefined): string[] {
    const atouts = atoutsEnVigueur(arme);
    return [
        ...(atouts.has('precise') ? ['Précise : +10'] : []),
        ...(arme?.enDefense && atouts.has('defensive') ? ['Défensive : +1 DR'] : []),
        ...(!arme?.enDefense && atouts.has('pointue') ? ['Pointue : +1 DR si le Test réussit'] : []),
        ...(!arme?.enDefense && atouts.has('imprecise') ? ['Imprécise : −1 DR'] : []),
        ...(atouts.has('empaleuse') ? ['Empaleuse : Critique aussi sur un multiple de 10 réussi'] : []),
    ];
}

/** Relit l'arme d'une préparation venue du réseau ; `undefined` quand sa forme n'est pas celle attendue. */
export function lireLArmeDuTest(v: unknown): ArmeDuTest | undefined {
    if (!v || typeof v !== 'object') return undefined;
    const { nom, atouts, sansMaitrise } = v as Record<string, unknown>;
    if (typeof nom !== 'string' || !nom.trim() || nom.length > 120 || !Array.isArray(atouts)) return undefined;
    if (!atouts.every(cle => ATOUTS_DE_WARHAMMER.some(a => a.cle === cle))) return undefined;
    return { nom, atouts: [...new Set(atouts)] as AtoutDArme[], ...(sansMaitrise === true ? { sansMaitrise: true } : {}) };
}
