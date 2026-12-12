/**
 * **Corriger, caler et proposer l'échelle d'une carte** — ce que fait le panneau « Échelle »
 * de Map-OS, sans écran.
 *
 * Chantier « L'échelle des cartes et les portées des pilotes », T12 (C3, C5, C6) —
 * `documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`.
 *
 * *Rien ne s'applique sans l'accord du meneur* (C5) : une proposition attend « Accepter ».
 * Une correction, elle, **est** son accord — elle s'applique au fil de la frappe, pour que la
 * grille se pose sur celle de l'image sous ses yeux.
 */

import { calerParUnTrait, type EchelleDeCarte, type UniteDeCarte } from './echelle';
import { composerLaProposition, propositionParLeNom } from './propositionsDEchelle';
import type { GrilleReperee } from './grilleDeLImage';

export interface ChangementDEchelle {
    caseEnPixels?: number;
    decalage?: { x?: number; y?: number };
    /** `null` : le meneur a vidé le champ, la valeur devient inconnue. */
    valeurDUneCase?: number | null;
    unite?: UniteDeCarte;
}

/** Le décalage tient dans une case : −1 revient de l'autre côté. */
function replier(v: number, taille: number): number {
    const r = ((v % taille) + taille) % taille;
    // Les arrondis de la virgule flottante (69,999…) ne doivent pas se voir dans un champ.
    return Math.round(r * 100) / 100;
}

/**
 * L'échelle corrigée par le meneur, ou `null` quand ce qu'il a tapé ne se lit pas (taille ou
 * valeur nulle, négative, illisible) : on ne range pas une échelle fausse.
 *
 * La taille (ou le décalage) tapée devient « à la main » ; la valeur tapée aussi, et n'est plus
 * supposée. Ce qui n'est pas touché garde sa provenance.
 */
export function echelleCorrigee(base: EchelleDeCarte, changement: ChangementDEchelle): EchelleDeCarte | null {
    const { caseEnPixels: tailleTapee, decalage: decalageTape, valeurDUneCase: valeurTapee, unite: uniteTapee } = changement;
    if (tailleTapee !== undefined && !(Number.isFinite(tailleTapee) && tailleTapee > 0)) return null;
    if (valeurTapee !== undefined && valeurTapee !== null && !(Number.isFinite(valeurTapee) && valeurTapee > 0)) return null;
    if (decalageTape && [decalageTape.x, decalageTape.y].some(v => v !== undefined && !Number.isFinite(v))) return null;

    const caseEnPixels = tailleTapee ?? base.caseEnPixels;
    const decalage = {
        x: replier(decalageTape?.x ?? base.decalage.x, caseEnPixels),
        y: replier(decalageTape?.y ?? base.decalage.y, caseEnPixels),
    };
    const tailleTouchee = tailleTapee !== undefined || decalageTape !== undefined;

    let valeurDUneCase = base.valeurDUneCase;
    let provenanceValeur = base.provenance.valeur;
    if (valeurTapee !== undefined) {
        valeurDUneCase = valeurTapee;
        provenanceValeur = valeurTapee === null ? 'inconnue' : 'a-la-main';
    } else if (uniteTapee !== undefined && uniteTapee !== base.unite && valeurDUneCase !== null) {
        // « 1,5 » restait, l'unité a changé : c'est le meneur qui dit ce que vaut la case.
        provenanceValeur = 'a-la-main';
    }

    return {
        caseEnPixels,
        decalage,
        valeurDUneCase,
        unite: uniteTapee ?? base.unite,
        provenance: { taille: tailleTouchee ? 'a-la-main' : base.provenance.taille, valeur: provenanceValeur },
        acceptee: true,
    };
}

/**
 * Le calage (C3) : un trait de `longueurEnPixels`, long de `longueurReelle` en `unite`, donne
 * ce que vaut une case. La taille de case ne bouge pas. `null` pour un trait ou une longueur
 * qui ne se lisent pas.
 */
export function echelleCalee(
    base: EchelleDeCarte,
    { longueurEnPixels, longueurReelle, unite }: { longueurEnPixels: number; longueurReelle: number; unite: UniteDeCarte },
): EchelleDeCarte | null {
    const valeur = calerParUnTrait({ longueurEnPixels, longueurReelle, caseEnPixels: base.caseEnPixels });
    if (valeur === null || !Number.isFinite(valeur)) return null;
    return {
        ...base,
        decalage: { ...base.decalage },
        valeurDUneCase: Math.round(valeur * 1000) / 1000,
        unite,
        provenance: { taille: base.provenance.taille, valeur: 'calee' },
        acceptee: true,
    };
}

/**
 * Faut-il chercher une proposition pour cette carte ? Oui pour une carte jamais vue, et pour
 * une échelle reprise d'un ancien preset que personne n'a revue (elle n'a ni valeur ni décision
 * derrière elle). Non pour tout ce que le meneur a décidé — « carte sans échelle » comprise :
 * la proposition ne revient pas.
 */
export function doitProposer(existante: EchelleDeCarte | null): boolean {
    if (!existante) return true;
    return existante.provenance.taille === 'ancien-preset' && existante.provenance.valeur === 'inconnue';
}

export interface CeQuOnSaitDeLaCarte {
    existante: EchelleDeCarte | null;
    /** Le nom de la carte (celui de la médiathèque ou de l'Atlas). */
    nom: string | null;
    /** Les dimensions de l'image d'origine, en pixels (0 si inconnues). */
    largeur: number;
    hauteur: number;
    grille: GrilleReperee | null;
    /** Le genre de la carte de l'Atlas, quand elle en vient. */
    genre: string | null;
}

/**
 * **La proposition à montrer au meneur pour cette carte**, ou `null` : rien à proposer, ou rien
 * qui change ce qui est déjà rangé.
 */
export function propositionPourLaCarte(sources: CeQuOnSaitDeLaCarte): EchelleDeCarte | null {
    const { existante } = sources;
    if (!doitProposer(existante)) return null;
    const proposition = composerLaProposition({
        existante,
        nom: sources.nom ? propositionParLeNom(sources.nom, sources.largeur, sources.hauteur) : null,
        grille: sources.grille,
        genre: sources.genre,
    });
    if (!proposition || proposition === existante) return null;
    return proposition;
}
