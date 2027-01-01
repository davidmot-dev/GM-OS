import { competenceDuLivre } from '../../dice/systemes/competencesDeWarhammer';
import type { NatureDuTest, RegleDeWarhammer, SituationDeWarhammer } from '../../dice/systemes/jetDeWarhammer';
import { niveauDuTalent } from '../../dice/systemes/talentsDeWarhammer';
import type { Combatant } from '../types';
import type { CampDuCoup, RegleDesBlessuresDeWarhammer } from './coupsDeWarhammer';
import { bonusContreUnEmpoigne } from './empoignadeDeWarhammer';

/**
 * **Le combat monté de Warhammer** — 01/01/2027, tâche T14 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (critères C31 et C32), d'après la
 * maquette C de David.
 *
 * Livre de base, p. 163 ; pages **imprimées** (PDF = imprimée + 2). GM-OS ne connaît pas les Tailles : il propose, et
 * David éteint ce qui ne va pas. Ici se rassemblent toutes les situations du plateau, l'Empoignade comprise.
 */

/** Ce que porte un camp au moment de lancer. */
export interface CampAuPlateau {
    /** Son identifiant sur le plateau ; absent, il n'y est pas. */
    id?: string;
    /** Son Test porte-t-il un coup ? */
    nature: NatureDuTest | null;
    /** Son Test est une Esquive, que le Talent Acrobaties équestres ne rend pas libre. */
    esquiveGenee?: boolean;
}

export type Visee = 'cavalier' | 'monture';

export interface SituationProposee extends SituationDeWarhammer {
    cle: string;
    /** Celui dont le Test la compte. */
    pour: 'lanceur' | 'adverse';
    /** Allumée tant que David n'y touche pas. */
    allumee: boolean;
}

/** L'Esquive d'un cavalier subit − 20, sauf Acrobaties équestres (p. 132, 163). */
export function esquiveGeneeACheval(regle: RegleDeWarhammer, champ: string | undefined, valeurs: Record<string, unknown>, libelle?: string): boolean {
    if (!champ) return false;
    const ligne = regle.lignes?.[champ];
    return competenceDuLivre(ligne ? valeurs[ligne.nom] : libelle)?.nom === 'Esquive'
        && niveauDuTalent(regle.talents, valeurs, 'Acrobaties équestres') === 0;
}

/** Celui qui lance attaque dès que son Test porte un coup ; sinon c'est l'autre. Même lecture que `issueDuCoup`. */
export const quiAttaque = (lanceur: CampAuPlateau, adverse: CampAuPlateau): 'lanceur' | 'adverse' | null =>
    lanceur.nature ? 'lanceur' : adverse.nature ? 'adverse' : null;

export function situationsDuPlateau({ plateau, lanceur, adverse, visee = 'cavalier' }: {
    plateau: readonly Pick<Combatant, 'id' | 'warhammer'>[];
    lanceur: CampAuPlateau;
    adverse: CampAuPlateau;
    visee?: Visee;
}): SituationProposee[] {
    const aCheval = (c: CampAuPlateau) => !!c.id && !!plateau.find(x => x.id === c.id)?.warhammer?.monture;
    const attaque = quiAttaque(lanceur, adverse);
    const trouvees: SituationProposee[] = [];
    const proposer = (pour: 'lanceur' | 'adverse', s: SituationDeWarhammer, allumee = true) =>
        trouvees.push({ ...s, pour, allumee, cle: `${lanceur.id}|${adverse.id}|${pour}|${s.libelle}` });

    if (attaque) {
        const [attaquant, vise] = attaque === 'lanceur' ? [lanceur, adverse] : [adverse, lanceur];
        const surLaMonture = aCheval(vise) && visee === 'monture';
        const empoigne = surLaMonture ? null : bonusContreUnEmpoigne(plateau, vise.id, attaquant.id);
        if (empoigne) proposer(attaque, empoigne);
        // Contre un autre cavalier, ou sa monture, la cible n'est pas d'évidence plus petite : à David de l'allumer.
        if (aCheval(attaquant) && vise.id) proposer(attaque, { libelle: 'Cible plus petite que la monture', points: 20 }, !aCheval(vise));
        if (aCheval(vise) && !surLaMonture && !aCheval(attaquant) && attaquant.nature === 'corps-a-corps') {
            proposer(attaque, { libelle: 'Plus petit que la monture, vise le cavalier', points: -10 });
        }
    }
    for (const [pour, camp] of [['lanceur', lanceur], ['adverse', adverse]] as const) {
        if (camp.esquiveGenee && aCheval(camp)) proposer(pour, { libelle: 'Esquive à cheval', points: -20 });
    }
    return trouvees;
}

/** Viser la monture : elle n'a ni la fiche ni les Points de Blessure de son cavalier, seulement quatre pattes. */
export function laMontureEnCible(cavalier: Omit<CampDuCoup, 'test'>, regle: RegleDesBlessuresDeWarhammer | undefined): Omit<CampDuCoup, 'test'> {
    return { nom: `La monture de ${cavalier.nom}`, nature: cavalier.nature, valeurs: regle?.silhouette ? { [regle.silhouette]: 'Quadrupède' } : {} };
}

/** En Charge, la Force de la monture remplace celle du cavalier dans les Dégâts (p. 163). */
export function enChargeMontee(cavalier: Omit<CampDuCoup, 'test'>, regle: RegleDesBlessuresDeWarhammer, force: number): Omit<CampDuCoup, 'test'> {
    return { ...cavalier, valeurs: { ...cavalier.valeurs, [regle.force]: force } };
}
