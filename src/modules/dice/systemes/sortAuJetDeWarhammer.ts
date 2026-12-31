import { net } from './competencesDeWarhammer';
import { direLeDR, jugerLeCamp, type CampDeWarhammer, type RegleDeWarhammer } from './jetDeWarhammer';
import {
    estUneIncantationCritique, focalisationPrete, focaliser, incantationImparfaite, incanter, lireLaFocalisation, malusDeTenue, niDuSort, sortsDeLaFiche,
    type CauseImparfaite, type ChoixDuCritique, type FocalisationEnCours, type GraviteImparfaite, type IncantationImparfaite, type IssueDeLIncantation,
    type IssueDeLaFocalisation, type NatureDeMagie, type SortDeLaFiche,
} from './magieDeWarhammer';
import { direLeProjectile, estUnSortDeContact, lireLeProjectile, type ProjectileMagique } from './projectileDeWarhammer';
import { niveauDuTalent } from './talentsDeWarhammer';
import { bonusDeCaracteristique, type OptionsDeWarhammer, type TestDeWarhammer } from './warhammer';

/**
 * **Le Sort d'un Test de Warhammer, de sa préparation à son issue** — 31/12/2026, tâche T10 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md`. Les règles sont dans
 * `magieDeWarhammer.ts` ; ici, ce que le panneau en réunit et ce qu'il en dit. Pur : rien ne s'écrit.
 */

/** Ce que le joueur ou le meneur a réglé ; absent, GM-OS propose. */
export interface ReglageDuSort {
    /** Le champ du nom ; vide : un Sort que la fiche ne porte pas. */
    champ?: string;
    /** Le NI d'un Sort hors de la fiche. */
    ni?: number;
    /** Les DR retirés par l'armure et la tenue, 0 ou plus. */
    tenue?: number;
    /** Le niveau de Résistance à la Magie de la cible. */
    resistance?: number;
    grimoire?: boolean;
    influence?: boolean;
    composant?: boolean;
}

/** Le Sort d'un Test, tel qu'il était au moment de lancer. */
export interface SortDuLancer extends SortDeLaFiche {
    nature: NatureDeMagie;
    /** Le NI à atteindre : doublé depuis un grimoire, nul une fois la magie focalisée. */
    niVise: number;
    /** Assez de magie est focalisée pour lui. */
    pret: boolean;
    /** L'Incantation porte cette magie. */
    focalise: boolean;
    /** Le total de la Focalisation **de ce Sort**, avant ce Test. */
    avant: number;
    /** 0 ou négatif. */
    tenue: number;
    resistance: number;
    grimoire: boolean;
    influence: boolean;
    composant: boolean;
    dictionInstinctive: boolean;
    harmonisation: boolean;
    /** Ses Dégâts, lus dans ses Effets ; `null` : ce n'est pas un Projectile magique (T11). */
    projectile: ProjectileMagique | null;
    /** Il faut toucher la cible (p. 236). */
    contact: boolean;
    bonusFM: number;
}

export const SORT_HORS_FICHE = 'Sort hors de la fiche';

/** `null` : la fiche n'a ni Sort ni Focalisation en cours, et le bloc ne paraît pas (C36). */
export function preparerLeSort(regle: RegleDeWarhammer, valeurs: Record<string, unknown>, nature: NatureDeMagie | null, reglage: ReglageDuSort, {
    armures = [], resistance = 0,
}: { armures?: readonly number[]; resistance?: number } = {}): SortDuLancer | null {
    if (!nature) return null;
    const inscrits = sortsDeLaFiche(regle, valeurs), enCours = lireLaFocalisation(regle, valeurs);
    if (!inscrits.length && !enCours) return null;
    const vise = enCours && inscrits.find(s => net(s.nom) === net(enCours.sort));
    // Une Focalisation en cours propose son Sort ; hors de la fiche, elle propose la ligne libre.
    const propose = vise ?? (enCours ? undefined : inscrits[0]);
    const choisi = reglage.champ === '' ? undefined : inscrits.find(s => s.champ === reglage.champ) ?? propose;
    const sort: SortDeLaFiche = choisi ?? { champ: '', nom: enCours && !vise ? enCours.sort : SORT_HORS_FICHE, ni: reglage.ni ?? 0 };
    const grimoire = !!reglage.grimoire, aAtteindre = niDuSort(sort.ni, { grimoire });
    const avant = enCours && net(enCours.sort) === net(sort.nom) ? enCours.dr : 0;
    // Sans NI, rien n'est à focaliser ; et le NI d'un Sort hors de la fiche est à redonner après une fermeture.
    const pret = sort.ni > 0 && focalisationPrete(enCours, sort.nom, aAtteindre), focalise = nature === 'incantation' && pret;
    const talent = (nom: string) => niveauDuTalent(regle.talents, valeurs, nom) > 0;
    return {
        ...sort, nature, pret, focalise, avant, grimoire,
        niVise: niDuSort(sort.ni, { grimoire, focalise }),
        tenue: reglage.tenue === undefined ? malusDeTenue(armures) : 0 - reglage.tenue,
        resistance: nature === 'incantation' ? reglage.resistance ?? resistance : 0,
        influence: !!reglage.influence,
        // Le composant protège « quand vous incantez » (p. 236).
        composant: nature === 'incantation' && !!reglage.composant,
        dictionInstinctive: talent('Diction instinctive'), harmonisation: talent('Harmonisation aethyrique'),
        projectile: lireLeProjectile(sort.effets), contact: estUnSortDeContact(sort),
        bonusFM: bonusDeCaracteristique(Number(valeurs[regle.codes?.FM ?? '']) || 0),
    };
}

export interface IssueDuSort {
    critique: boolean;
    imparfaite: IncantationImparfaite | null;
    incantation?: IssueDeLIncantation;
    focalisation?: IssueDeLaFocalisation;
}

type CampLance = CampDeWarhammer & { de: number };

/** Ce que devient le Sort. `second` : un Contre-sort, son dé lancé. */
export function issueDuSort(sort: SortDuLancer, premier: CampLance, { second, choix, options = {} }: {
    second?: CampLance; choix?: ChoixDuCritique; options?: OptionsDeWarhammer;
} = {}): IssueDuSort {
    const test = jugerLeCamp(premier, options), { influence, harmonisation, dictionInstinctive, composant, focalise } = sort;
    if (sort.nature === 'focalisation') {
        const focalisation = focaliser(sort.avant, test, sort.niVise, { harmonisation, influence }, options);
        const { imparfaite } = focalisation;
        return { critique: focalisation.critique, focalisation, imparfaite: imparfaite && { ...imparfaite, gravite: imparfaite.sansComposant } };
    }
    return {
        critique: estUneIncantationCritique(test),
        incantation: incanter(test, sort.niVise, { choix, resistance: sort.resistance,
            ...(second ? { contreSort: { dr: jugerLeCamp(second, options).dr, score: second.score, scoreDuLanceur: premier.score } } : {}) }),
        imparfaite: incantationImparfaite(test, { dictionInstinctive, influence, composant, focalise }),
    };
}

/** « Sort lancé : 2 DR de mieux que le NI 4 ». */
export function direLIncantation({ niVise }: Pick<SortDuLancer, 'niVise'>, { lance, dr, manque, dissipe }: IssueDeLIncantation): string {
    if (dissipe) return 'Sort dissipé par le Contre-sort';
    if (!lance) return manque ? `Rien ne part : il manque ${manque} DR pour le NI ${niVise}` : 'Rien ne part : le Test échoue';
    if (dr < niVise) return `Sort lancé par la Puissance totale, malgré le NI ${niVise}`;
    return dr === niVise ? `Sort lancé : le DR atteint juste le NI ${niVise}` : `Sort lancé : ${dr - niVise} DR de mieux que le NI ${niVise}`;
}

export const direLaGravite = (gravite: GraviteImparfaite): string => `Incantation Imparfaite ${gravite === 'majeure' ? 'Majeure' : 'Mineure'}`;

const CAUSES: Record<CauseImparfaite, string> = {
    critique: 'un double réussi', maladresse: 'une Maladresse', 'energie-perdue': 'l’énergie focalisée se libère', influence: 'un 8 aux unités près d’une Influence corruptrice',
};
export const direLesCauses = (causes: readonly CauseImparfaite[]): string => causes.map(c => CAUSES[c]).join(', et ');

/** La ligne du journal : ce qu'est devenu le Sort, et ce qu'il reste à tirer au meneur. */
export function direLeSort(sort: SortDuLancer, test: Pick<TestDeWarhammer, 'dr' | 'de'>, { incantation, focalisation, imparfaite, critique }: IssueDuSort): string {
    const degats = incantation?.lance ? sort.projectile?.degats ?? null : null;
    const suite = [
        ...(incantation ? [direLIncantation(sort, incantation), direLeDR(incantation.dissipe ? test.dr : incantation.dr)] : []),
        ...(incantation?.ameliorations ? [`${incantation.ameliorations} amélioration${incantation.ameliorations > 1 ? 's' : ''}`] : []),
        ...(incantation && degats !== null ? [direLeProjectile({ ...sort, degats, dr: incantation.dr, de: test.de })] : []),
        ...(focalisation ? [`Focalisation ${sort.avant} → ${focalisation.total} / ${sort.niVise}${focalisation.pret ? ', prêt au prochain Round' : ''}`] : []),
        ...(critique ? [incantation ? 'Incantation Critique' : 'Focalisation Critique'] : []),
        ...(imparfaite?.gravite ? [`${direLaGravite(imparfaite.gravite)} à tirer`] : []),
    ];
    return `${sort.nom} — ${suite.join(' · ')}`;
}

/** Ce que la fiche garde après un Round de Focalisation (C27). */
export const focalisationApres = (sort: SortDuLancer, issue: IssueDuSort): FocalisationEnCours | null =>
    (issue.focalisation ? { sort: sort.nom, dr: issue.focalisation.total } : null);
