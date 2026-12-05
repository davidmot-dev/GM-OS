import { testDExperience, type EtatDeRuneQuest, type TestDExperience } from './progressionDeRuneQuest';

/**
 * **La fin de saison de RuneQuest** — registre § 320, lot 1, T1 (05/12/2026), à la demande de
 * David (« On va faire saison » ; Q1 à Q4, lectures L1 à L5 et détails D1 à D3 validés le 05/12,
 * « Oui vas y »). Spécification : `documentation/Planning/2026-12-05-runequest-la-saison.md`.
 *
 * Pages imprimées du livre de base (PDF − 1), chapitre « Entre les aventures » :
 *
 * - **expérience entre les aventures** (p. 416) : jusqu'à quatre compétences d'occupation ou de
 *   culte cochées à la fin de la saison, pas une déjà cochée, aucune si l'aventurier a été absent
 *   plus d'une demi-saison ;
 * - **entraînement** (p. 416-417) : une compétence ou une Rune, toute la saison ; 1D6−1 ou +2 %
 *   annoncé avant, sans test ; rien au-dessus de 75 % (L1 : 75 % s'entraîne encore) ; le coût
 *   d'une saison se lit dans la table de la p. 417 (relue en image), moitié prix pour une
 *   compétence de culte au temple ; une Rune au même coût, catégorie choisie par la meneuse (L3) ;
 * - **recherche** (p. 417) : un test d'expérience, puis 1D6−2 (peut faire perdre 1 %) ou +1 %
 *   annoncé avant ; même borne de 75 % ;
 * - **test de gain de POU** (p. 418) : (21 − POU) × 5 sous 1D100 pour un humain (D1, L4) ;
 *   réussi, 1D3−1 ou +1 choisi avant ; le POU au temple coûte 500 L et occupe la saison (L5) ;
 * - **FOR, CON, DEX, CHA** (p. 418) : deux saisons ; entraînement 1D3−1 (500 L), sans gain fixe
 *   (L2) ; étude : le test du POU, puis 1D3−1 ou +1 (L2) ; INT et TAI par la magie seule ;
 *   rien au-delà de 21.
 *
 * L'état vit dans la fiche, avec les coches (`_gmos_runequest`, `progressionDeRuneQuest.ts`).
 */

/**
 * Ce que le pilote nomme pour la saison (`jet.runequest.saison`, pilote 2.6.0, D3) : tout le bloc
 * des deux lots d'un coup — le lot 1 écrit la richesse ; le Temps sacré (lot 2) lira l'occupation,
 * le niveau de vie, l'âge, le revenu de base et la rançon.
 */
export interface RegleDeLaSaison {
    /** Les lunars de la fiche, où se paie un entraînement (p. 417-418). */
    richesse?: string;
    occupation?: string;
    niveauDeVie?: string;
    age?: string;
    revenuDeBase?: string;
    rancon?: string;
}

export type CategorieDEntrainement = 'commune' | 'professionnelle' | 'rare';
export type ChoixDuGain = 'de' | 'fixe';
export type CaracteristiqueEntrainable = 'for' | 'con' | 'dex' | 'cha';

export const LIBELLES_DES_CATEGORIES: Record<CategorieDEntrainement, string> = {
    commune: 'Commune', professionnelle: 'Professionnelle', rare: 'Rare',
};

/** Au-dessus, une aptitude à case ne progresse plus que par l'expérience (p. 416-417). */
export const PLAFOND_DE_L_ENTRAINEMENT = 75;
/** Maximum + minimum de l'espèce, et maximum d'une caractéristique, pour un humain (p. 417-418). */
export const MAXIMUM_HUMAIN = 21;
/** L'entraînement d'une caractéristique, ou le don au temple pour le POU (p. 418). */
export const COUT_D_UNE_CARACTERISTIQUE = 500;
/** Les coches « entre les aventures » d'une saison (p. 416). */
export const COCHES_ENTRE_LES_AVENTURES = 4;

export type ActiviteDeLaSaison =
    | { genre: 'entrainement'; champ: string; cout: number }
    | { genre: 'recherche'; champ: string }
    | { genre: 'caracteristique'; car: CaracteristiqueEntrainable; champ: string; voie: 'entrainement' | 'etude'; saison: 1 | 2; cout: number }
    | { genre: 'pou-temple'; cout: number };

export const LIBELLES_DES_ACTIVITES: Record<ActiviteDeLaSaison['genre'], string> = {
    entrainement: 'Entraînement', recherche: 'Recherche', caracteristique: 'Caractéristique', 'pou-temple': 'POU au temple',
};

/** Le coût d'une saison d'entraînement (p. 417), ou `undefined` si la table n'en donne pas. */
export function coutDeLEntrainement(score: number, categorie: CategorieDEntrainement, culte = false): number | undefined {
    const tables: Record<CategorieDEntrainement, (number | undefined)[]> = {
        commune: [10, 20, 40, undefined],
        professionnelle: [30, 60, 120, 250],
        rare: [50, 100, 200, 500],
    };
    if (score > 100) return undefined;
    const tranche = score <= 25 ? 0 : score <= 50 ? 1 : score <= 75 ? 2 : 3;
    const prix = tables[categorie][tranche];
    // « En général, le prix standard en est divisé par deux » pour une compétence de culte (p. 417).
    return prix === undefined ? undefined : culte ? Math.ceil(prix / 2) : prix;
}

/** Le genre de l'aptitude visée, tel que `aptitudesDeLaFiche` le donne. */
export type GenreDAptitude = 'competence' | 'rune' | 'passion';

export type DemandeDActivite =
    | { genre: 'entrainement' | 'recherche'; champ: string; libelle: string; score: number; aptitude: GenreDAptitude }
    | { genre: 'caracteristique'; car: CaracteristiqueEntrainable | 'int' | 'tai'; libelle: string }
    | { genre: 'pou-temple' };

/** Pourquoi l'activité ne peut pas commencer, ou `undefined` (p. 416-418). */
export function refusDeLActivite(etat: EtatDeRuneQuest, demande: DemandeDActivite): string | undefined {
    if (etat.activite) {
        return `Une seule activité par saison : ${LIBELLES_DES_ACTIVITES[etat.activite.genre].toLowerCase()} déjà en cours (p. 416-418).`;
    }
    if (demande.genre === 'entrainement' || demande.genre === 'recherche') {
        if (demande.aptitude === 'passion') return `${demande.libelle} : une Passion ne progresse que par l'expérience (p. 415).`;
        if (demande.score > PLAFOND_DE_L_ENTRAINEMENT) {
            return `${demande.libelle} est à ${demande.score} % : au-dessus de 75 %, elle ne progresse plus que par l'expérience (p. 416-417).`;
        }
    }
    if (demande.genre === 'caracteristique' && (demande.car === 'int' || demande.car === 'tai')) {
        return `${demande.libelle} : seuls des moyens magiques permettent d'accroître INT et TAI (p. 418).`;
    }
    return undefined;
}

/** L'activité commence ; une caractéristique en est à sa première saison. */
export const commencer = (etat: EtatDeRuneQuest, activite: ActiviteDeLaSaison): EtatDeRuneQuest => ({ ...etat, activite });

/** Le coût se paie à « Commencer » (D2) : refus si la bourse n'y suffit pas. */
export function paiement(lunars: number, cout: number): { reste: number } | { refus: string } {
    if (cout <= 0) return { reste: lunars };
    if (lunars < cout) return { refus: `Il manque ${cout - lunars} L : ${cout} L demandés, ${lunars} L sur la fiche.` };
    return { reste: lunars - cout };
}

/** Coche une compétence « entre les aventures », ou dit pourquoi non (p. 416). */
export function cocherEntreLesAventures(etat: EtatDeRuneQuest, champ: string, libelle: string): { etat: EtatDeRuneQuest } | { refus: string } {
    const entre = etat.entreLesAventures ?? [];
    if (etat.absentDemiSaison) return { refus: 'Absent plus d’une demi-saison : aucune coche entre les aventures cette saison (p. 416).' };
    if (etat.coches.includes(champ)) return { refus: `${libelle} est déjà cochée cette saison (p. 416).` };
    if (entre.length >= COCHES_ENTRE_LES_AVENTURES) return { refus: 'Quatre compétences au plus entre les aventures (p. 416).' };
    return { etat: { ...etat, coches: [...etat.coches, champ], entreLesAventures: [...entre, champ] } };
}

/** L'absence ferme les coches « entre les aventures » et retire celles déjà posées (p. 416). */
export function marquerLAbsence(etat: EtatDeRuneQuest, absent: boolean): EtatDeRuneQuest {
    if (!absent) return { ...etat, absentDemiSaison: false };
    const entre = etat.entreLesAventures ?? [];
    return { ...etat, absentDemiSaison: true, coches: etat.coches.filter(c => !entre.includes(c)), entreLesAventures: [] };
}

export const cocherLeTestDePou = (etat: EtatDeRuneQuest, oui: boolean): EtatDeRuneQuest => ({ ...etat, testDePou: oui });

/** Le gain d'une aptitude, prêt pour `appliquerLExperience` (qui borne les Runes opposées). */
export interface GainDeLaSaison { champ: string; gain: number; detail: string }

/** La fin d'un entraînement : 1D6−1 ou +2 %, sans test (p. 416). */
export function finDeLEntrainement(champ: string, choix: ChoixDuGain, d6: number): GainDeLaSaison {
    return choix === 'fixe'
        ? { champ, gain: 2, detail: '+2 % annoncé avant (p. 416)' }
        : { champ, gain: d6 - 1, detail: `1D6−1 = ${d6} − 1 = ${d6 - 1} (p. 416)` };
}

/** La fin d'une recherche : le test d'expérience, puis 1D6−2 ou +1 % (p. 417). */
export function finDeLaRecherche(
    champ: string, score: number, modificateur: number, d100: number, choix: ChoixDuGain, d6: number,
): TestDExperience & { detail: string } {
    const t = testDExperience(champ, score, modificateur, d100, '3', 0);
    if (!t.reussi) return { ...t, gain: 0, detail: 'test raté : rien ne change (p. 417)' };
    return choix === 'fixe'
        ? { ...t, gain: 1, detail: '+1 % annoncé avant (p. 417)' }
        : { ...t, gain: d6 - 2, detail: `1D6−2 = ${d6} − 2 = ${d6 - 2} (p. 417)` };
}

/** Le résultat d'un gain de caractéristique, déjà borné à 21 (p. 418). */
export interface GainDeCaracteristique {
    champ: string;
    avant: number;
    apres: number;
    /** Les chances du test, ou `undefined` pour un entraînement, qui n'en a pas. */
    chances?: number;
    d100?: number;
    reussi: boolean;
    detail: string;
}

const borner = (valeur: number, gain: number) => Math.min(MAXIMUM_HUMAIN, valeur + gain);

/** Le test de gain de POU, ou l'étude d'une caractéristique : (21 − valeur) × 5, puis 1D3−1 ou +1 (p. 418). */
export function testDeGainDeCaracteristique(champ: string, valeur: number, d100: number, choix: ChoixDuGain, d3: number): GainDeCaracteristique {
    const chances = Math.max(0, (MAXIMUM_HUMAIN - valeur) * 5);
    const reussi = d100 <= chances;
    if (!reussi) return { champ, avant: valeur, apres: valeur, chances, d100, reussi, detail: `${d100} contre ${chances} % : raté` };
    const gain = choix === 'fixe' ? 1 : d3 - 1;
    const apres = borner(valeur, gain);
    const de = choix === 'fixe' ? '+1 annoncé avant' : `1D3−1 = ${d3} − 1 = ${d3 - 1}`;
    const perdu = valeur + gain > apres ? ` ; au-delà de ${MAXIMUM_HUMAIN}, perdu` : '';
    return { champ, avant: valeur, apres, chances, d100, reussi, detail: `${d100} contre ${chances} % : réussi ; ${de}${perdu}` };
}

/** L'entraînement d'une caractéristique : 1D3−1, sans test ni gain fixe (p. 418, L2). */
export function entrainementDeCaracteristique(champ: string, valeur: number, d3: number): GainDeCaracteristique {
    const apres = borner(valeur, d3 - 1);
    const perdu = valeur + d3 - 1 > apres ? ` ; au-delà de ${MAXIMUM_HUMAIN}, perdu` : '';
    return { champ, avant: valeur, apres, reussi: true, detail: `1D3−1 = ${d3} − 1 = ${d3 - 1}${perdu}` };
}

/** Le test de gain de POU se lance s'il est coché ou si le POU s'entraîne au temple (p. 418). */
export const testDePouALancer = (etat: EtatDeRuneQuest): boolean => !!etat.testDePou || etat.activite?.genre === 'pou-temple';

/**
 * La fin de saison pour l'activité : une caractéristique à sa première saison passe à la
 * seconde (rien ne se lance) ; toute autre activité se lance et se clôt.
 */
export function etapeDeLActivite(activite: ActiviteDeLaSaison | undefined): 'rien' | 'avancer' | 'lancer' {
    if (!activite) return 'rien';
    return activite.genre === 'caracteristique' && activite.saison === 1 ? 'avancer' : 'lancer';
}

/** La saison suivante : l'activité avance ou se clôt ; absence et test de POU se remettent à zéro. */
export function saisonSuivante(etat: EtatDeRuneQuest): EtatDeRuneQuest {
    const a = etat.activite;
    const activite = a && a.genre === 'caracteristique' && a.saison === 1 ? { ...a, saison: 2 as const } : undefined;
    return { ...etat, activite, absentDemiSaison: false, testDePou: false, entreLesAventures: [] };
}
