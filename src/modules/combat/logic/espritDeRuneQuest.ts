import type { GameDriver } from '../../../types/drivers';
import type { Combatant } from '../types';
import { formuleDuCombatSpirituel, lireLesSorts } from '../../dice/systemes/combatSpirituelDeRuneQuest';

/**
 * **Faire paraître un esprit** — RuneQuest, 04/12/2026, registre § 315, T4 (décision de David,
 * Q1 : « Bouton du panneau »). Un esprit désincarné n'a qu'un POU, un CHA et parfois une INT
 * (p. 365) : pas de corps, donc **ni points de vie ni localisations**. Ses PM égalent son POU,
 * ses dégâts se lisent sur la table POU + CHA (p. 368), sa compétence de Combat spirituel se
 * saisit — le livre la donne par espèce, dans le *Bestiaire de Glorantha*.
 *
 * Il entre au plateau comme un combattant autonome : sa fiche vit sur le plateau, aux champs
 * que le pilote déclare (`combat.combatSpirituel`), et se lit et s'écrit par la même porte que
 * celle d'un adversaire fabriqué (`ecrireLaFicheDuCombattant`).
 */
export type RegleDuCombatSpirituel = NonNullable<GameDriver['combat']['combatSpirituel']>;

export interface SaisieDEsprit {
    nom: string; pou: number; cha: number; competence: number;
    /**
     * Les sorts de magie spirituelle qu'il connaît (§ 316, pilote 2.5.0) : son vainqueur pourra en
     * apprendre un (p. 368). Écrits au champ `regle.sorts`, sans doublon ; ignorés sans ce champ.
     */
    sorts?: string;
}

/**
 * La compétence que proposent les **éditions précédentes** : POU × 5 (encadré p. 366). Le livre
 * actuel la donne par espèce ; la suggestion se dit comme telle, et la meneuse la change.
 */
export const competenceSuggeree = (pou: number) => Math.max(0, Math.trunc(pou)) * 5;

/** Les esprits « habituellement prêts à l'affrontement » : POU 3D6+6, CHA 3D6 (p. 365). */
export const ESPRIT_ORDINAIRE = { pou: '3D6+6', cha: '3D6' } as const;

const entier = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? Math.trunc(n) : NaN);

export function fabriquerUnEsprit(regle: RegleDuCombatSpirituel, saisie: SaisieDEsprit):
    { ok: true; combattant: Omit<Combatant, 'id'> } | { ok: false; raison: string } {
    const pou = entier(saisie.pou), cha = entier(saisie.cha), competence = entier(saisie.competence);
    if (!(pou >= 1)) return { ok: false, raison: 'Le POU de l’esprit doit valoir au moins 1 : ce sont aussi ses points de magie.' };
    if (!(cha >= 1)) return { ok: false, raison: 'Le CHA de l’esprit doit valoir au moins 1.' };
    if (!(competence >= 0)) return { ok: false, raison: 'Saisir sa compétence de Combat spirituel.' };
    const formule = formuleDuCombatSpirituel({ pou, cha });
    const sorts = lireLesSorts(saisie.sorts ?? '');
    const sheetData: Record<string, unknown> = {
        [regle.pou]: pou,
        [regle.cha]: cha,
        [regle.pm]: pou,
        [regle.competence]: competence,
        ...(regle.pmMax ? { [regle.pmMax]: pou } : {}),
        ...(regle.degats && formule ? { [regle.degats]: formule.texte } : {}),
        ...(regle.sorts && sorts.length ? { [regle.sorts]: sorts.join(', ') } : {}),
    };
    return {
        ok: true,
        combattant: {
            name: saisie.nom.trim() || 'Esprit',
            // Le combat spirituel se résout au RA 12 (p. 368) : l'esprit se range en fin de round.
            init: 12,
            isPlayer: false,
            faction: 'enemy',
            statuses: [],
            sheetData,
            desincarne: true,
        },
    };
}
