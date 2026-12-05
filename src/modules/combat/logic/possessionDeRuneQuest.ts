import type { RegleDuCombatSpirituel, SaisieDEsprit } from './espritDeRuneQuest';

/**
 * **La possession** — RuneQuest, registre § 319, T1 (05/12/2026). Règle pure, sans magasin.
 *
 * Le livre (p. 368, 370-371) : un esprit qui réduit un être incarné à 0 PM peut le posséder.
 * - **Dominante** : l'identité de l'hôte est enfermée ; il **ne guérit pas naturellement et ne
 *   récupère pas de PM** ; le possesseur contrôle le corps avec les seules **chances de base**.
 * - **Secrète** : l'esprit partage le corps sans influencer l'hôte.
 * - Ni l'une ni l'autre ne cesse seule : « Il ne peut être qu'exorcisé (cf. page 358) par un autre
 *   esprit ou un chaman » (p. 371).
 *
 * Décisions de David du 05/12 : la possession vit **sur la fiche** de l'hôte (Q2), l'esprit y est
 * gardé en entier pour l'exorcisme (L2) ; la dominante **bloque** le repos et la journée, sans
 * recalculer le jet (Q3). Elle a sa propre clé réservée, à côté de l'état RuneQuest
 * (`_gmos_runequest`) : un seul écrivain, le combat spirituel.
 */

export const CLE_POSSESSION_RUNEQUEST = '_gmos_possession_runequest';

export type GenreDePossession = 'dominante' | 'secrete';

/** L'esprit possesseur, tel qu'il reparaîtra à l'exorcisme : sa saisie, et les PM qu'il lui reste (L2, L4). */
export interface EspritPossesseur extends SaisieDEsprit {
    pm: number;
}

export interface Possession {
    version: 1;
    genre: GenreDePossession;
    esprit: EspritPossesseur;
    /** Le jour où l'esprit est entré (ISO), pour le bandeau et le journal. */
    depuis: string;
}

export const LIBELLES_DES_POSSESSIONS: Record<GenreDePossession, string> = {
    dominante: 'Possession dominante',
    secrete: 'Possession secrète',
};

const entier = (v: unknown): number | undefined => {
    const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
    return Number.isFinite(n) ? Math.trunc(n) : undefined;
};

/** La possession écrite sur la fiche, ou rien. Une valeur abîmée se lit comme absente. */
export function lireLaPossession(valeurs: Record<string, unknown> | undefined): Possession | undefined {
    const p = valeurs?.[CLE_POSSESSION_RUNEQUEST] as Partial<Possession> | null | undefined;
    if (!p || p.version !== 1 || (p.genre !== 'dominante' && p.genre !== 'secrete')) return undefined;
    const e = p.esprit as Partial<EspritPossesseur> | undefined;
    const pou = entier(e?.pou), cha = entier(e?.cha), competence = entier(e?.competence), pm = entier(e?.pm);
    if (!e || typeof e.nom !== 'string' || pou === undefined || cha === undefined || competence === undefined || pm === undefined) return undefined;
    return {
        version: 1, genre: p.genre, depuis: typeof p.depuis === 'string' ? p.depuis : '',
        esprit: { nom: e.nom, pou, cha, competence, pm: Math.max(0, pm), ...(typeof e.sorts === 'string' && e.sorts ? { sorts: e.sorts } : {}) },
    };
}

/** Ce qu'il faut écrire sur la fiche : la possession, ou `null` pour l'effacer (une clé nommée gagne, même vide). */
export const ecrireLaPossession = (p: Possession | null): Record<string, unknown> => ({ [CLE_POSSESSION_RUNEQUEST]: p });

/**
 * L'esprit du plateau qui entre dans le corps (L2) : sa saisie relue sur sa fiche de plateau, avec
 * ses PM du moment. `undefined` si la fiche ne dit pas son POU, son CHA ou sa compétence.
 */
export function espritPossesseur(nom: string, valeurs: Record<string, unknown> | undefined, regle: RegleDuCombatSpirituel): EspritPossesseur | undefined {
    const pou = entier(valeurs?.[regle.pou]), cha = entier(valeurs?.[regle.cha]), competence = entier(valeurs?.[regle.competence]);
    if (pou === undefined || cha === undefined || competence === undefined) return undefined;
    const pm = entier(valeurs?.[regle.pm]) ?? pou;
    const sorts = regle.sorts && typeof valeurs?.[regle.sorts] === 'string' ? (valeurs[regle.sorts] as string).trim() : '';
    return { nom: nom.trim() || 'Esprit', pou, cha, competence, pm: Math.max(0, pm), ...(sorts ? { sorts } : {}) };
}

/** La possession qui commence (Q1 : sur le clic du meneur). */
export const nouvellePossession = (genre: GenreDePossession, esprit: EspritPossesseur, maintenant: Date = new Date()): Possession =>
    ({ version: 1, genre, esprit, depuis: maintenant.toISOString() });

/** L'esprit rentre dans le corps après un exorcisme raté : la possession reste, avec les PM qu'il lui reste (L4). */
export const apresUnExorcismeRate = (p: Possession, pm: number): Possession =>
    ({ ...p, esprit: { ...p.esprit, pm: Math.max(0, Math.trunc(Number.isFinite(pm) ? pm : p.esprit.pm)) } });

/** Ce que dit le bandeau (carte de combat, carte « Magie et progression »), page comprise. */
export function bandeauDeLaPossession(p: Possession): { titre: string; effet: string } {
    return {
        titre: `${LIBELLES_DES_POSSESSIONS[p.genre]} — ${p.esprit.nom}`,
        effet: p.genre === 'dominante'
            ? `${p.esprit.nom} contrôle le corps, avec les seules chances de base ; l'hôte ne guérit pas et ne récupère pas de PM. Seul un exorcisme l'en chasse (p. 370-371).`
            : `${p.esprit.nom} partage le corps sans l'influencer. Seul un exorcisme l'en chasse (p. 370-371).`,
    };
}

/** La dominante bloque la récupération des PM, et la guérison naturelle (p. 370 ; Q3). */
export const bloqueLaRecuperation = (p: Possession | undefined): boolean => p?.genre === 'dominante';

/** La raison, dite au bouton grisé. */
export const raisonDuBlocage = (p: Possession): string =>
    `Possession dominante par ${p.esprit.nom} : l'hôte ne récupère pas de PM (p. 370).`;
