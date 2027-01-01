import type { SheetField } from '../../../data/defaultSheetTemplates';
import { entreesDuNom, type EntreeDeReferentiel, type Referentiel } from './referentiels';

/**
 * **Un nom du référentiel remplit sa ligne** — 01/01/2027, tâche T15 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critère C38). Le Sort choisi pose son NI,
 * sa portée, sa cible, sa durée et ses effets ; le pilote dit quel champ reçoit quel détail (`referentielRemplit`).
 *
 * **Une saisie faite à la main ne s'écrase pas toute seule** : la ligne se remplit d'elle-même si ses cases sont vides,
 * ou si elles portent encore ce qu'une autre entrée y a posé (on tape « Purification », puis « Purification de l'eau »).
 * Autrement, c'est un bouton. Un nom inventé n'écrit rien.
 */
export type ValeursPosees = Record<string, string | number>;

type Champs = readonly Pick<SheetField, 'id' | 'type' | 'defaultValue'>[];

/** Ce que l'entrée pose, champ par champ. Un détail absent (le NI d'une prière) remet la case à sa valeur de départ. */
export function valeursDeLEntree(remplit: Record<string, string>, entree: EntreeDeReferentiel, champs: Champs): ValeursPosees {
    const posees: ValeursPosees = {};
    for (const [id, detail] of Object.entries(remplit)) {
        const champ = champs.find(c => c.id === id);
        // Une clé absente du gabarit n'a nulle part où s'afficher : l'écrire ferait une valeur fantôme.
        if (!champ) continue;
        const lu = detail === 'description' ? entree.description : entree.details?.[detail];
        posees[id] = champ.type === 'number' ? Number(lu ?? champ.defaultValue) || 0 : String(lu ?? champ.defaultValue ?? '');
    }
    return posees;
}

/** Une case vide et une case à zéro disent la même chose : rien n'y a été écrit. */
const normale = (valeur: unknown) => (valeur === undefined || valeur === null || valeur === 0 ? '' : String(valeur).trim());

const porte = (posees: ValeursPosees, valeurs: Record<string, unknown>) =>
    Object.entries(posees).every(([id, v]) => normale(valeurs[id]) === normale(v));

/** L'entrée qui remplit la ligne sans autre geste : la seule de ce nom, sur une ligne libre. */
export function entreeQuiRemplitSeule(
    remplit: Record<string, string>, referentiel: Referentiel | null, nom: string, valeurs: Record<string, unknown>, champs: Champs,
): EntreeDeReferentiel | null {
    const entrees = entreesDuNom(referentiel, nom);
    if (!referentiel || entrees.length !== 1) return null;
    const vide = Object.keys(remplit).every(id => normale(valeurs[id]) === normale(champs.find(c => c.id === id)?.defaultValue) || normale(valeurs[id]) === '');
    return vide || referentiel.entrees.some(e => porte(valeursDeLEntree(remplit, e, champs), valeurs)) ? entrees[0] : null;
}

/** Les entrées de ce nom que la ligne ne porte pas : un bouton pour chacune. Aucune si la ligne en porte déjà une. */
export function entreesARemplir(
    remplit: Record<string, string>, entrees: readonly EntreeDeReferentiel[], valeurs: Record<string, unknown>, champs: Champs,
): EntreeDeReferentiel[] {
    return entrees.some(e => porte(valeursDeLEntree(remplit, e, champs), valeurs)) ? [] : [...entrees];
}

/** « Magie des Arcanes, NI 3 » : ce que la ligne ne montrera pas, et le nombre qui distingue deux entrées. */
export const etiquetteDeLEntree = (remplit: Record<string, string>, entree: EntreeDeReferentiel): string => {
    const poses = Object.values(remplit);
    return Object.entries(entree.details ?? {})
        .filter(([cle, v]) => cle !== 'Page' && (!poses.includes(cle) || typeof v === 'number'))
        .map(([cle, v]) => (poses.includes(cle) ? `${cle} ${v}` : String(v))).join(', ');
};
