import { POSTES, type IdDePoste } from '../../../../outils/alien/modules/colonie/catalogue.mjs';
import type { CompetenceAlien, RegleDesJetsAlien } from '../../dice/systemes/jetsAlien';

/**
 * **La réserve d'un officier de la colonie** — registre § 326, T5 (06/12/2026), décision de David
 * « GM-OS lance » : le test d'un poste se compose depuis la fiche du titulaire, **attribut du
 * personnage + compétence clé** (*Building Better Worlds*, p. 288). L'aide (3 dés au plus) et les
 * bonus d'installation s'ajoutent dans le moteur. Rien ici n'écrit : la fiche est lue, jamais touchée.
 *
 * Les champs viennent du pilote (`jet.alien.competences` : champ → compétence), jamais d'un nom
 * écrit en dur : seul l'attribut d'une compétence est fixé, par le livre de base (p. 62-71).
 */
export const COMPETENCE_DU_POSTE: Record<IdDePoste, CompetenceAlien> = {
    superviseur: 'commandement', directeur: 'manipulation', marshal: 'commandement', prospecteur: 'observation',
    delegue: 'machines', ingenieur: 'comtech', scientifique: 'observation',
};
export type AttributDAlien = 'force' | 'agilite' | 'esprit' | 'empathie';
export const ATTRIBUT_DE_LA_COMPETENCE: Record<CompetenceAlien, AttributDAlien> = {
    machines: 'force', endurance: 'force', rapproche: 'force',
    mobilite: 'agilite', distance: 'agilite', pilotage: 'agilite',
    observation: 'esprit', comtech: 'esprit', survie: 'esprit',
    commandement: 'empathie', manipulation: 'empathie', soins: 'empathie',
};
const LIBELLE_DE_L_ATTRIBUT: Record<AttributDAlien, string> = { force: 'Force', agilite: 'Agilité', esprit: 'Esprit', empathie: 'Empathie' };

const normaliser = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, '');
const valeur = (v: unknown): number | null => {
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
    return Number.isInteger(n) && n >= 0 && n <= 20 ? n : null;
};

export interface ChampDeFiche { id: string; label?: string }
export type ReserveDeLOfficier = { base: number; detail: string } | { erreur: string };

/**
 * La réserve du titulaire d'un poste : la valeur de l'attribut et celle de la compétence clé, lues
 * sur sa fiche. `attributs` : les champs de la section des attributs du modèle de fiche ; l'attribut
 * se reconnaît à son identifiant ou à son libellé (« Esprit », « esprit »). Une valeur absente ou
 * illisible se dit, au lieu de compter zéro.
 */
export function reserveDeLOfficier(poste: IdDePoste, fiche: Record<string, unknown>, regle: RegleDesJetsAlien | undefined,
    attributs: ChampDeFiche[]): ReserveDeLOfficier {
    const competence = COMPETENCE_DU_POSTE[poste];
    const nomDeLaCompetence = POSTES.find(p => p.id === poste)!.competence;
    if (!regle) return { erreur: 'Le pilote ne décrit pas les jets d’Alien : saisis la réserve à la main.' };
    const champCompetence = Object.entries(regle.competences ?? {}).find(([, c]) => c === competence)?.[0];
    if (!champCompetence) return { erreur: `Le pilote ne nomme pas le champ de ${nomDeLaCompetence} : saisis la réserve à la main.` };
    const attribut = ATTRIBUT_DE_LA_COMPETENCE[competence];
    const champAttribut = attributs.find(f => normaliser(f.id) === attribut || normaliser(f.label ?? '') === attribut)?.id;
    if (!champAttribut) return { erreur: `La fiche n’a pas de champ ${LIBELLE_DE_L_ATTRIBUT[attribut]} : saisis la réserve à la main.` };
    // Une compétence non remplie vaut 0 (non entraînée) ; un attribut, jamais.
    const brut = fiche[champCompetence];
    const a = valeur(fiche[champAttribut]), c = brut === undefined || brut === '' ? 0 : valeur(brut);
    if (a === null) return { erreur: `${LIBELLE_DE_L_ATTRIBUT[attribut]} illisible sur la fiche : saisis la réserve à la main.` };
    if (c === null) return { erreur: `${nomDeLaCompetence} illisible sur la fiche : saisis la réserve à la main.` };
    return { base: a + c, detail: `${LIBELLE_DE_L_ATTRIBUT[attribut]} ${a} + ${nomDeLaCompetence} ${c}` };
}
