import type { Augure, NiveauDeVie, Raid, Recolte } from '../../dice/systemes/tempsSacreDeRuneQuest';

/**
 * **Le Temps sacré de RuneQuest, gardé avec la campagne** — registre § 320, lot 2, T9 (05/12/2026).
 * Spécification : `documentation/Planning/2026-12-05-runequest-la-saison.md`.
 *
 * Décisions de David du 05/12 : un écran du meneur (Q5) qui déroule les sept phases (Q6) ; **le bilan
 * de chaque année reste sur la campagne** (Q7 : le journal refuse tout jet hors d'une séance qui
 * enregistre, et le Temps sacré se joue entre deux séances) ; ce que la fiche n'a pas se saisit et
 * **se retient d'une année sur l'autre** (Q8). Les enfants (D5) : un nombre pour ceux d'avant, l'année
 * de naissance de ceux nés par l'écran, aucun nom.
 *
 * Tout vit dans `Campaign.tempsSacreRuneQuest`, écrit par la seule vue du Temps sacré
 * (`updateCampaign`) ; il suit la campagne dans l'export `.gmos` et la sauvegarde automatique, et
 * `caviarderPourLesJoueurs` le retire de ce qui part vers les tablettes (C28). Pur : chaque fonction
 * rend un nouvel état.
 */

/** Les sept phases, dans l'ordre du livre (p. 420). */
export const PHASES_DU_TEMPS_SACRE = ['veneration', 'quete', 'recoltes', 'revenus', 'vieillissement', 'famille', 'augures'] as const;
export type PhaseDuTempsSacre = typeof PHASES_DU_TEMPS_SACRE[number];

export const LIBELLES_DES_PHASES: Record<PhaseDuTempsSacre, string> = {
    veneration: 'Vénération',
    quete: 'Quête héroïque',
    recoltes: 'Récoltes',
    revenus: 'Revenus',
    vieillissement: 'Vieillissement',
    famille: 'Famille',
    augures: 'Augures',
};

/** Les phases qui se jouent une fois pour la région, et non par aventurier. */
export const PHASES_DE_LA_REGION: readonly PhaseDuTempsSacre[] = ['quete', 'recoltes', 'augures'];

/** La clé de l'unique ligne d'une phase de la région. */
export const REGION = 'region';

/** Ce qu'on retient d'un aventurier d'une année sur l'autre (Q8, C27). */
export interface RetenuDeLAventurier {
    /** La clé de l'occupation de la table (p. 423), si la meneuse l'a corrigée. */
    occupation?: string;
    competence?: string;
    /** La spécialité ou le statut qui fixe le revenu de base (« Fermier libre », « Forgeron »). */
    base?: string;
    carucates?: number;
    dime?: number;
    auService?: boolean;
    niveauDeVie?: NiveauDeVie;
    /** Le marchand : la valeur du stock. */
    stock?: number;
    /**
     * Les enfants de moins de 15 ans (D5) : `null` pour un enfant d'avant l'écran, dont on ne sait
     * que le nombre ; l'année de naissance pour un enfant né par l'écran.
     */
    enfants?: (number | null)[];
}

export type StatutDeLigne = 'a-faire' | 'confirme' | 'ignore';

/** Une ligne d'une phase : un aventurier, ou la région. Le résultat tiré survit au redémarrage (C16). */
export interface LigneDePhase {
    statut: StatutDeLigne;
    /** Ce que la vue a tiré et calculé, sérialisable ; rien n'est écrit sur la fiche avant « Confirmer ». */
    resultat?: Record<string, unknown>;
    /** La phrase du bilan. */
    ligne?: string;
}

export interface AnneeEnCours {
    annee: number;
    phase: PhaseDuTempsSacre;
    /** Les personnages de la campagne retenus à l'ouverture (D8). */
    aventuriers: string[];
    lignes: Record<string, LigneDePhase>;
    /** Le résumé de chaque phase faite, pour la colonne du dessin B. */
    resumes: Partial<Record<PhaseDuTempsSacre, string>>;
    /** Les lignes confirmées de l'année, dans l'ordre : le bilan. */
    bilan: string[];
    /** Quête héroïque (C18). */
    quete?: { modificateur: number; note?: string };
    raids?: Raid[];
    recolte?: Recolte;
    /** Les revenus de l'année, en pourcentage des tests (p. 421). */
    revenusDesRecoltes?: number;
    /** Les augures annoncés pour l'année suivante (C25). */
    auguresSuivants?: Augure;
}

/** Le bilan d'une année close, relisible dans l'écran (C26). */
export interface BilanDUneAnnee {
    annee: number;
    recolte?: Recolte;
    augures?: Augure;
    lignes: string[];
}

export interface TempsSacreDeLaCampagne {
    version: 1;
    /** L'année du prochain Temps sacré, une fois la première close. */
    annee?: number;
    /** Les augures annoncés l'an passé, qui modifient les récoltes de l'année (C25). */
    augures?: Augure;
    recoltesPrecedentes?: Recolte;
    retenus: Record<string, RetenuDeLAventurier>;
    enCours?: AnneeEnCours;
    bilans: BilanDUneAnnee[];
}

const VIDE: TempsSacreDeLaCampagne = { version: 1, retenus: {}, bilans: [] };

const objet = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** L'état lu de la campagne, tolérant : une campagne sans Temps sacré, ou abîmée, repart d'un état vide. */
export function lireLeTempsSacre(brut: unknown): TempsSacreDeLaCampagne {
    if (!objet(brut)) return { ...VIDE, retenus: {}, bilans: [] };
    const enCours = objet(brut.enCours) && typeof brut.enCours.annee === 'number'
        && PHASES_DU_TEMPS_SACRE.includes(brut.enCours.phase as PhaseDuTempsSacre)
        ? brut.enCours as unknown as AnneeEnCours : undefined;
    return {
        ...brut,
        version: 1,
        retenus: objet(brut.retenus) ? brut.retenus as Record<string, RetenuDeLAventurier> : {},
        bilans: Array.isArray(brut.bilans) ? brut.bilans as BilanDUneAnnee[] : [],
        enCours,
    } as TempsSacreDeLaCampagne;
}

/** Les clés des lignes d'une phase : la région, ou chaque aventurier. */
export const clesDeLaPhase = (phase: PhaseDuTempsSacre, aventuriers: string[]) =>
    (PHASES_DE_LA_REGION.includes(phase) ? [REGION] : aventuriers);

const lignesNeuves = (phase: PhaseDuTempsSacre, aventuriers: string[]) =>
    Object.fromEntries(clesDeLaPhase(phase, aventuriers).map(c => [c, { statut: 'a-faire' as const }]));

/**
 * Ouvre le Temps sacré d'une année pour les personnages de la campagne (C15, C16). Une année déjà
 * ouverte n'est pas rouverte : l'écran reprend la phase en cours.
 */
export function ouvrirLAnnee(etat: TempsSacreDeLaCampagne, annee: number, aventuriers: string[]): TempsSacreDeLaCampagne {
    if (etat.enCours) return etat;
    return {
        ...etat,
        enCours: { annee, phase: 'veneration', aventuriers: [...aventuriers], lignes: lignesNeuves('veneration', aventuriers), resumes: {}, bilan: [] },
    };
}

const avecLaLigne = (etat: TempsSacreDeLaCampagne, cle: string, ligne: LigneDePhase): TempsSacreDeLaCampagne => {
    if (!etat.enCours || !(cle in etat.enCours.lignes)) return etat;
    return { ...etat, enCours: { ...etat.enCours, lignes: { ...etat.enCours.lignes, [cle]: ligne } } };
};

/** Le résultat tiré d'une ligne, gardé avant « Confirmer » pour survivre à un redémarrage (C16). */
export function poserLeResultat(etat: TempsSacreDeLaCampagne, cle: string, resultat: Record<string, unknown>, ligne: string): TempsSacreDeLaCampagne {
    const avant = etat.enCours?.lignes[cle];
    if (!avant || avant.statut !== 'a-faire') return etat;
    return avecLaLigne(etat, cle, { statut: 'a-faire', resultat, ligne });
}

/** « Confirmer » : la ligne est faite, sa phrase entre au bilan de l'année (C22, C26). */
export function confirmerLaLigne(etat: TempsSacreDeLaCampagne, cle: string, ligne?: string): TempsSacreDeLaCampagne {
    const avant = etat.enCours?.lignes[cle];
    if (!etat.enCours || !avant || avant.statut !== 'a-faire') return etat;
    const texte = ligne ?? avant.ligne;
    const suite = avecLaLigne(etat, cle, { ...avant, statut: 'confirme', ...(texte ? { ligne: texte } : {}) });
    return texte ? { ...suite, enCours: { ...suite.enCours!, bilan: [...suite.enCours!.bilan, texte] } } : suite;
}

/** « Ignorer » : la ligne est faite, sans rien écrire. */
export function ignorerLaLigne(etat: TempsSacreDeLaCampagne, cle: string): TempsSacreDeLaCampagne {
    const avant = etat.enCours?.lignes[cle];
    if (!avant || avant.statut !== 'a-faire') return etat;
    return avecLaLigne(etat, cle, { ...avant, statut: 'ignore' });
}

/** Ce qui reste à confirmer ou ignorer dans la phase en cours. */
export const lignesAFaire = (etat: TempsSacreDeLaCampagne): string[] =>
    Object.entries(etat.enCours?.lignes ?? {}).filter(([, l]) => l.statut === 'a-faire').map(([c]) => c);

/** Une phase ne se quitte que lorsque chaque ligne est confirmée ou ignorée (C16). */
export const phaseTerminee = (etat: TempsSacreDeLaCampagne): boolean => !!etat.enCours && lignesAFaire(etat).length === 0;

/** Les données de l'année propres à une phase (quête, raids, récoltes, augures). */
export function noterLAnnee(etat: TempsSacreDeLaCampagne, donnees: Partial<Pick<AnneeEnCours, 'quete' | 'raids' | 'recolte' | 'revenusDesRecoltes' | 'auguresSuivants'>>): TempsSacreDeLaCampagne {
    if (!etat.enCours) return etat;
    return { ...etat, enCours: { ...etat.enCours, ...donnees } };
}

/**
 * La phase suivante, avec le résumé de celle qu'on quitte ; refusée tant qu'une ligne reste à faire.
 * La dernière phase ne passe pas : l'année se clôt par `cloreLAnnee`.
 */
export function phaseSuivante(etat: TempsSacreDeLaCampagne, resume?: string): TempsSacreDeLaCampagne {
    const e = etat.enCours;
    if (!e || !phaseTerminee(etat)) return etat;
    const i = PHASES_DU_TEMPS_SACRE.indexOf(e.phase);
    const suivante = PHASES_DU_TEMPS_SACRE[i + 1];
    if (!suivante) return etat;
    return {
        ...etat,
        enCours: { ...e, phase: suivante, lignes: lignesNeuves(suivante, e.aventuriers), resumes: { ...e.resumes, ...(resume ? { [e.phase]: resume } : {}) } },
    };
}

/**
 * « Clore l'année » (C25, C26) : le bilan est gardé, les augures annoncés et les récoltes de l'année
 * deviennent ceux de l'an prochain, l'année avance. Refusée avant la fin de la phase des augures.
 */
export function cloreLAnnee(etat: TempsSacreDeLaCampagne): TempsSacreDeLaCampagne {
    const e = etat.enCours;
    if (!e || e.phase !== 'augures' || !phaseTerminee(etat)) return etat;
    const bilan: BilanDUneAnnee = { annee: e.annee, lignes: e.bilan, ...(e.recolte ? { recolte: e.recolte } : {}), ...(e.auguresSuivants ? { augures: e.auguresSuivants } : {}) };
    return {
        ...etat,
        annee: e.annee + 1,
        augures: e.auguresSuivants ?? etat.augures,
        recoltesPrecedentes: e.recolte ?? etat.recoltesPrecedentes,
        enCours: undefined,
        bilans: [...etat.bilans, bilan],
    };
}

/** Retenir, pour un aventurier, ce que la fiche n'a pas (C27). */
export function retenir(etat: TempsSacreDeLaCampagne, id: string, partiel: Partial<RetenuDeLAventurier>): TempsSacreDeLaCampagne {
    return { ...etat, retenus: { ...etat.retenus, [id]: { ...etat.retenus[id], ...partiel } } };
}

/** Les enfants de moins de 15 ans l'année donnée, avec leur rang dans la liste (D5). */
export function enfantsDeMoinsDe15(retenu: RetenuDeLAventurier | undefined, annee: number): { rang: number; ne: number | null }[] {
    return (retenu?.enfants ?? [])
        .map((ne, rang) => ({ rang, ne }))
        .filter(e => e.ne === null || annee - e.ne < 15);
}

/** Le nombre d'enfants d'avant l'écran, saisi par la meneuse : la liste garde ceux nés par l'écran. */
export function fixerLesEnfantsAnterieurs(retenu: RetenuDeLAventurier | undefined, nombre: number): (number | null)[] {
    const nes = (retenu?.enfants ?? []).filter((e): e is number => e !== null);
    return [...Array.from({ length: Math.max(0, Math.floor(nombre)) }, () => null), ...nes];
}

/** Un enfant né cette année (ou deux, des jumeaux) ; un enfant mort se retire par son rang. */
export function naitre(retenu: RetenuDeLAventurier | undefined, annee: number, nombre: number): (number | null)[] {
    return [...(retenu?.enfants ?? []), ...Array.from({ length: nombre }, () => annee)];
}

export function retirerLEnfant(retenu: RetenuDeLAventurier | undefined, rang: number): (number | null)[] {
    return (retenu?.enfants ?? []).filter((_, i) => i !== rang);
}
