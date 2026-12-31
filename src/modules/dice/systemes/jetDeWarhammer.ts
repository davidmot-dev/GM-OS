import type { RollResult } from '../DiceEngine';
import type { DegreDeReussite, EchelleDuJet } from '../degresDeReussite';
import {
    DIFFICULTES_DE_WARHAMMER, LIBELLES_DES_RESULTATS, bonusDeCaracteristique, bonusDeSoutien, jugerLeTest,
    opposerLesTests, valeurDeCompetence, valeurModifiee,
    type DifficulteDeWarhammer, type OppositionDeWarhammer, type OptionsDeWarhammer, type TestDeWarhammer,
} from './warhammer';
import { bonusDePrecision, drDeLArme, lireLArmeDuTest, type ArmeDuTest } from './atoutsDeWarhammer';
import { competenceDuLivre, lireLeCodeDeCaracteristique, type CodeDeCaracteristique } from './competencesDeWarhammer';
import { natureDeLaMagie } from './magieDeWarhammer';
import type { ReservesDeWarhammer } from './reservesDeWarhammer';
import type { LigneDeTalent } from './talentsDeWarhammer';

/**
 * **Le bloc `jet.warhammer` d'un pilote** — 30/12/2026, tâche T4 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 *
 * `warhammer.ts` porte la règle ; ici, ce qui la relie à une fiche et au moteur de dés : lire la valeur
 * d'une Compétence, y ajouter ce que le meneur règle, et dire le résultat. Le panneau du poste, la
 * tablette et le pupitre passent tous par ces fonctions : le même dé y donne le même DR (critère C23).
 *
 * Pages **imprimées** (PDF = imprimée + 2).
 */
export interface CompetenceDeWarhammer {
    /** Le champ de la Caractéristique associée. */
    caracteristique: string;
    /** Avancée : sans Augmentation, elle ne se tente pas (p. 118). Absent : de Base. */
    avancee?: boolean;
}

export interface RegleDeWarhammer {
    /** Les champs des dix Caractéristiques, en valeurs **courantes**. */
    caracteristiques: string[];
    /** Champ de la Compétence → sa Caractéristique, et si elle est Avancée. */
    competences?: Record<string, CompetenceDeWarhammer>;
    /**
     * Ce que porte le champ d'une Compétence : ses seules `augmentations`, ou leur `total` avec la
     * Caractéristique. La feuille du livre a les deux colonnes ; se tromper compte la Caractéristique
     * deux fois, ou pas du tout. Le contrôle du pilote exige donc que ce soit dit.
     */
    saisie?: 'augmentations' | 'total';
    /** Les règles optionnelles du livre, éteintes sans cette clé. */
    options?: OptionsDeWarhammer;
    /**
     * Le plafond de l'Avantage (p. 164) : un nombre, ou le Bonus d'une Caractéristique (`{ bonusDe }`,
     * l'Initiative dans le livre). Absent : aucun, la règle de base.
     */
    plafondDAvantage?: number | { bonusDe: string };
    /**
     * **Les Tests de combat** (T6). Corps à corps et Projectiles portent un coup et font un Critique
     * (p. 159) ; `avantage` nomme les autres Tests que l'Avantage aide, Esquive, Calme, Intimidation :
     * « Tests de combat ou de psychologie » (p. 164).
     */
    combat?: { corpsACorps: string[]; projectiles?: string[]; avantage?: string[] };
    /**
     * **Les lignes libres de la feuille** (T9, 31/12/2026) : le champ des Augmentations, et ceux où le joueur
     * écrit le nom et la Caractéristique. Le livre donne la Caractéristique d'après le nom ; écrite sur la
     * ligne, elle passe avant. « Corps à corps (…) » et « Projectiles (…) » y portent un coup.
     */
    lignes?: Record<string, { nom: string; caracteristique?: string }>;
    /** Quel champ porte chaque Caractéristique du livre ; nécessaire aux `lignes`. */
    codes?: Partial<Record<CodeDeCaracteristique, string>>;
    /** Où la fiche tient la Chance, le Destin, la Détermination et la Résilience (T7, p. 170-172). */
    reserves?: ReservesDeWarhammer;
    /*
      Le second chantier (31/12/2026, `2026-12-31-warhammer-magie-prieres-corruption.md`) : chaque bloc est
      facultatif, et son écran ne paraît pas sans lui. Un pilote 2.0.0 marche donc comme avant (C37).
    */
    /** Les lignes de Talents : Âme pure, Diction instinctive ou Résistance à la Magie s'y lisent par leur nom. */
    talents?: LigneDeTalent[];
    /** La table « Sorts et Prières » de la feuille, commune aux deux. */
    sorts?: LigneDeSort[];
    corruption?: CorruptionDuPilote;
    prieres?: { /** Les Points de Péché (p. 218). */ peche: string };
    magie?: { /** La Focalisation en cours (p. 237) : le Sort visé et le total des DR, gardés sur la fiche. */ focalisation: { sort: string; dr: string } };
}

/** Une ligne de la table « Sorts et Prières » ; une prière n'a pas de NI. */
export interface LigneDeSort {
    nom: string;
    ni?: string;
    portee?: string;
    cible?: string;
    duree?: string;
    /** C'est là que se lisent les Dégâts d'un Projectile magique. */
    effets?: string;
}

/** Où la fiche tient la Corruption (p. 182-185). La Force Mentale et l'Endurance viennent des `codes`. */
export interface CorruptionDuPilote {
    points: string;
    /** Un texte : GM-OS y ajoute une ligne par mutation, il ne réécrit rien. */
    mutation: string;
    race: string;
    /** Les deux Compétences qu'un Test d'exposition peut prendre. */
    resistance: string;
    calme: string;
}

export type NatureDuTest = 'corps-a-corps' | 'projectiles';

const texteDe = (brut: unknown): string => String(brut ?? '').trim();

/** La Compétence d'une ligne libre ; `null` : ni son nom ni sa colonne ne disent la Caractéristique. */
function competenceDeLaLigne(regle: RegleDeWarhammer, champ: string, valeurs: Record<string, unknown>): CompetenceDeWarhammer | null {
    const ligne = regle.lignes?.[champ];
    if (!ligne) return null;
    const duLivre = competenceDuLivre(valeurs[ligne.nom]);
    const code = (ligne.caracteristique && lireLeCodeDeCaracteristique(valeurs[ligne.caracteristique])) || duLivre?.caracteristique;
    const caracteristique = code && regle.codes?.[code];
    // Un nom hors du livre se tient pour Avancé : sans Augmentation, il ne se tente pas.
    return caracteristique ? { caracteristique, avancee: duLivre?.avancee ?? true } : null;
}

/** Ce Test porte-t-il un coup, et comment ? `null` pour tous les autres. */
export function natureDuTest(regle: RegleDeWarhammer, champ: string | undefined, valeurs: Record<string, unknown>): NatureDuTest | null {
    if (!champ) return null;
    const ligne = regle.combat && regle.lignes?.[champ];
    if (ligne) {
        const nom = competenceDuLivre(valeurs[ligne.nom])?.nom;
        return nom === 'Corps à corps' ? 'corps-a-corps' : nom === 'Projectiles' ? 'projectiles' : null;
    }
    return regle.combat?.corpsACorps?.includes(champ) ? 'corps-a-corps'
        : regle.combat?.projectiles?.includes(champ) ? 'projectiles' : null;
}

/** L'Avantage du plateau s'ajoute-t-il à ce Test (p. 164) ? À l'Incantation aussi, jamais à la Focalisation (p. 236). */
export function lAvantageAide(regle: RegleDeWarhammer, champ: string | undefined, valeurs: Record<string, unknown>): boolean {
    return !!champ && (natureDuTest(regle, champ, valeurs) !== null || !!regle.combat?.avantage?.includes(champ)
        || natureDeLaMagie(regle, champ, valeurs) === 'incantation');
}

/**
 * Un modificateur que le plateau propose et que le meneur peut éteindre (T13) : frapper un Empoigné. Il se
 * combine aux difficultés, sous le même plafond (p. 162).
 */
export interface SituationDeWarhammer {
    libelle: string;
    points: number;
}

/** Ce que le meneur ou le joueur règle avant de lancer. */
export interface ChoixDeWarhammer {
    /** Vide : Intermédiaire (+0). Plusieurs se combinent, entre −30 et +60 (p. 162). */
    difficultes: DifficulteDeWarhammer[];
    /** Les points d'Avantage du personnage. */
    avantage: number;
    /** Combien de personnages l'aident. */
    aides: number;
    /** Au-delà du tableau, « dans des situations exceptionnelles » (p. 153). */
    exceptionnel: number;
    /** Le malus des États, déjà ramené au pire (`etatsDeWarhammer.ts`) : 0 ou négatif. */
    etats?: number;
    /** L'arme d'un Test de combat (T8) : ses Atouts et Défauts peuvent changer la valeur ou le DR. */
    arme?: ArmeDuTest;
    situations?: SituationDeWarhammer[];
}

export const CHOIX_DE_WARHAMMER: ChoixDeWarhammer = { difficultes: [], avantage: 0, aides: 0, exceptionnel: 0 };

/** Jusqu'où montent les compteurs du panneau. Le livre n'en donne pas : ce sont des garde-fous. */
export const BORNES_DU_CHOIX = { avantage: 20, aides: 10, exceptionnel: 100, etats: 100 } as const;

/**
 * Relit la préparation venue du meneur (T5) : la demande traverse le réseau, on ne croit que la forme
 * attendue. Une préparation fausse est jetée entière ; le Test demandé reste.
 */
export function lireLeChoixDeWarhammer(v: unknown): ChoixDeWarhammer | undefined {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
    const c = v as Record<string, unknown>;
    const entier = (x: unknown, min: number, max: number): x is number =>
        typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;
    if (!Array.isArray(c.difficultes) || new Set(c.difficultes).size !== c.difficultes.length
        || !c.difficultes.every(cle => DIFFICULTES_DE_WARHAMMER.some(d => d.cle === cle))) return undefined;
    if (!entier(c.avantage, 0, BORNES_DU_CHOIX.avantage) || !entier(c.aides, 0, BORNES_DU_CHOIX.aides)
        || !entier(c.exceptionnel, -BORNES_DU_CHOIX.exceptionnel, BORNES_DU_CHOIX.exceptionnel)
        || (c.etats !== undefined && !entier(c.etats, -BORNES_DU_CHOIX.etats, 0))) return undefined;
    const arme = lireLArmeDuTest(c.arme);
    if (c.arme !== undefined && !arme) return undefined;
    const uneSituation = (s: unknown): s is SituationDeWarhammer => !!s && typeof s === 'object'
        && typeof (s as SituationDeWarhammer).libelle === 'string' && (s as SituationDeWarhammer).libelle.length <= 80
        && entier((s as SituationDeWarhammer).points, -60, 60);
    if (c.situations !== undefined && !(Array.isArray(c.situations) && c.situations.length <= 6 && c.situations.every(uneSituation))) return undefined;
    const situations = ((c.situations ?? []) as SituationDeWarhammer[]).map(({ libelle, points }) => ({ libelle, points }));
    return { difficultes: [...c.difficultes] as DifficulteDeWarhammer[], avantage: c.avantage, aides: c.aides, exceptionnel: c.exceptionnel,
        ...(c.etats ? { etats: c.etats as number } : {}), ...(arme ? { arme } : {}), ...(situations.length ? { situations } : {}) };
}

/** « Accessible +20 · Avantage 1 » : ce que le meneur a réglé, pour la bannière de la tablette. */
export function direLeChoixDeWarhammer({ difficultes, avantage, aides, exceptionnel, etats, arme, situations }: ChoixDeWarhammer): string {
    const court = (n: number) => `${n < 0 ? '−' : '+'}${Math.abs(n)}`;
    const retenues = DIFFICULTES_DE_WARHAMMER.filter(d => difficultes.length ? difficultes.includes(d.cle) : d.cle === 'intermediaire');
    return [
        ...retenues.map(d => `${d.label} ${court(d.modificateur)}`),
        ...(situations ?? []).map(s => `${s.libelle} ${court(s.points)}`),
        ...(avantage ? [`Avantage ${avantage}`] : []),
        ...(aides ? [`Soutien ${aides}`] : []),
        ...(exceptionnel ? [`situation ${court(exceptionnel)}`] : []),
        ...(etats ? [`États ${court(etats)}`] : []),
        ...(arme ? [arme.nom] : []),
    ].join(' · ');
}

/** Ce que la fiche dit d'un champ, avant toute difficulté. */
export interface LectureDeWarhammer {
    champ: string;
    /** Le score nu, ou `null` quand le Test n'est pas permis ou ne peut pas se lire. */
    score: number | null;
    /** La Caractéristique qui se teste, ou celle de la Compétence. */
    caracteristique?: { champ: string; label: string; valeur: number };
    /** Les Augmentations d'une Compétence ; absent pour une Caractéristique. */
    augmentations?: number;
    /** Pourquoi le Test ne part pas. */
    refus?: string;
    /** Ce que la lecture a supposé, sans empêcher de lancer. */
    remarque?: string;
}

export interface CalculDeWarhammer extends LectureDeWarhammer {
    score: number;
    /** La somme des difficultés, déjà ramenée entre −30 et +60. */
    difficulte: number;
    /** L'Avantage qui compte, sous le plafond du pilote. */
    avantage: number;
    /** Le bonus de Soutien, en points. */
    soutien: number;
    exceptionnel: number;
    /** La valeur à ne pas dépasser. */
    valeur: number;
    echelle: EchelleDuJet;
    /** « 34 + 20 (Accessible) » ; absent quand rien ne s'ajoute au score. */
    explication?: string;
    remarques: string[];
}

/** Un nombre de la fiche ; `null` pour une case vide ou un texte. */
function nombre(brut: unknown): number | null {
    if (brut === undefined || brut === null || String(brut).trim() === '') return null;
    const n = Number(brut);
    return Number.isFinite(n) ? n : null;
}

/** Les Augmentations inscrites ; une case vide n'en a aucune, un total n'en dit que l'écart. */
function augmentationsDe(regle: RegleDeWarhammer, champ: string, caracteristique: number, valeurs: Record<string, unknown>): number {
    const inscrit = nombre(valeurs[champ]) ?? 0;
    return Math.max(0, regle.saisie === 'total' ? inscrit - caracteristique : inscrit);
}

/**
 * Le score nu d'un champ retenu sur la fiche.
 *
 * Rend `null` quand le pilote ne range ce champ ni dans les Caractéristiques ni dans les Compétences :
 * l'appelant le lit alors comme n'importe quel seuil, et le contrôle du pilote le signale.
 */
export function lireLeScore(
    regle: RegleDeWarhammer, champ: string, valeurs: Record<string, unknown>, noms: Record<string, string> = {},
): LectureDeWarhammer | null {
    const ligne = regle.lignes?.[champ];
    const nom = (id: string) => (ligne && id === champ && texteDe(valeurs[ligne.nom])) || noms[id]?.trim() || id;

    if (regle.caracteristiques?.includes(champ)) {
        const valeur = nombre(valeurs[champ]);
        return valeur === null
            ? { champ, score: null, refus: `${nom(champ)} n'a pas de valeur sur la fiche.` }
            : { champ, score: valeur, caracteristique: { champ, label: nom(champ), valeur } };
    }

    const competence = ligne ? competenceDeLaLigne(regle, champ, valeurs) : regle.competences?.[champ];
    if (ligne && !competence) {
        return { champ, score: null, refus: `${nom(champ)} : écrire sa Caractéristique sur la ligne (CC, CT, F, E, I, Ag, Dex, Int, FM ou Soc).` };
    }
    if (!competence) return null;

    const valeur = nombre(valeurs[competence.caracteristique]);
    if (valeur === null) {
        return { champ, score: null, refus: `${nom(champ)} se teste sur ${nom(competence.caracteristique)}, sans valeur sur la fiche.` };
    }
    const caracteristique = { champ: competence.caracteristique, label: nom(competence.caracteristique), valeur };
    const augmentations = augmentationsDe(regle, champ, valeur, valeurs);
    const score = valeurDeCompetence({ caracteristique: valeur, augmentations, avancee: !!competence.avancee });
    if (score === null) {
        return { champ, score, caracteristique, augmentations, refus: `${nom(champ)} est une Compétence Avancée : elle ne se tente pas sans Augmentation (p. 118).` };
    }

    const total = regle.saisie === 'total' ? nombre(valeurs[champ]) : null;
    const remarque = total !== null && total > 0 && total < valeur
        ? `${nom(champ)} : le total inscrit (${total}) est sous ${caracteristique.label} (${valeur}), qui compte à sa place.`
        : augmentations === 0 ? `${nom(champ)}, sans Augmentation, se teste sur ${caracteristique.label} (p. 118).` : undefined;
    return { champ, score, caracteristique, augmentations, ...(remarque ? { remarque } : {}) };
}

/**
 * Le menu propose-t-il ce champ ? Tout, sauf une Compétence Avancée sans Augmentation (critère C6). Une
 * Caractéristique illisible ne cache rien : c'est au lancer de dire ce qui manque.
 */
export function seProposeAuJet(regle: RegleDeWarhammer, champ: string, valeurs: Record<string, unknown>): boolean {
    const competence = regle.lignes?.[champ] ? competenceDeLaLigne(regle, champ, valeurs) : regle.competences?.[champ];
    if (!competence?.avancee) return true;
    return augmentationsDe(regle, champ, nombre(valeurs[competence.caracteristique]) ?? 0, valeurs) >= 1;
}

/**
 * L'échelle que lit le moteur : 01-05 réussit toujours, 96-00 échoue toujours (p. 149). Elle n'a que deux
 * degrés ; les huit lignes du Tableau des Résultats se disent par {@link nommerLeJetDeWarhammer}.
 */
export function echelleDeWarhammer(valeur: number): EchelleDuJet {
    return {
        chances: valeur, particuliere: null, significative: null, echecParticulier: null, echecTotal: null,
        automatiques: { reussite: 5, echec: 96 },
    };
}

const signe = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);

/** Ajoute au score nu ce qui se règle au jet. */
export function calculerWarhammer(
    regle: RegleDeWarhammer, lecture: LectureDeWarhammer & { score: number }, choix: ChoixDeWarhammer, valeurs: Record<string, unknown>,
): CalculDeWarhammer {
    const remarques = lecture.remarque ? [lecture.remarque] : [];
    const difficultes = [
        ...choix.difficultes.flatMap(cle => DIFFICULTES_DE_WARHAMMER.filter(d => d.cle === cle)),
        ...(choix.situations ?? []).map(s => ({ label: s.libelle, modificateur: s.points })),
    ];

    const plafond = regle.plafondDAvantage === undefined ? Infinity
        : typeof regle.plafondDAvantage === 'number' ? regle.plafondDAvantage
        : bonusDeCaracteristique(nombre(valeurs[regle.plafondDAvantage.bonusDe]) ?? 0);
    const demande = Math.max(0, choix.avantage);
    const avantage = Math.min(demande, plafond);
    if (avantage < demande) remarques.push(`Avantage ramené de ${demande} à ${avantage}, le plafond du pilote (p. 164).`);

    const soutien = lecture.caracteristique ? bonusDeSoutien(choix.aides, lecture.caracteristique.valeur) : 0;
    if (soutien < 10 * choix.aides) {
        remarques.push(lecture.caracteristique
            ? `Soutien plafonné à + ${soutien} par le Bonus de la Caractéristique (${lecture.caracteristique.label}, p. 155).`
            : 'Soutien ignoré : le pilote ne dit pas quelle Caractéristique le plafonne (p. 155).');
    }

    const etats = Math.min(0, choix.etats ?? 0);
    const precision = bonusDePrecision(choix.arme);
    const { total, difficulte } = valeurModifiee({
        valeur: lecture.score, difficultes: difficultes.map(d => d.modificateur), avantage, soutien, exceptionnel: choix.exceptionnel + etats + precision,
    });
    const somme = difficultes.reduce((a, d) => a + d.modificateur, 0);
    if (somme !== difficulte) remarques.push(`Difficultés combinées ramenées de ${signe(somme)} à ${signe(difficulte)} (p. 162).`);

    const ajouts = [
        ...(difficulte ? [`${signe(difficulte)} (${difficultes.map(d => d.label).join(', ')})`] : []),
        ...(avantage ? [`${signe(10 * avantage)} (Avantage ${avantage})`] : []),
        ...(soutien ? [`${signe(soutien)} (Soutien)`] : []),
        ...(choix.exceptionnel ? [`${signe(choix.exceptionnel)} (situation)`] : []),
        ...(etats ? [`${signe(etats)} (États)`] : []),
        ...(precision ? [`${signe(precision)} (${choix.arme!.nom}, Précise)`] : []),
    ];
    return {
        ...lecture, difficulte, avantage, soutien, exceptionnel: choix.exceptionnel, valeur: total,
        echelle: echelleDeWarhammer(total),
        ...(ajouts.length ? { explication: [lecture.score, ...ajouts].join(' ') } : {}),
        remarques,
    };
}

/** Un camp d'un Test opposé, son dé lancé. */
export interface CampDeWarhammer {
    nom: string;
    /** « Corps à corps » ; absent quand le meneur n'a saisi qu'une valeur. */
    test?: string;
    /** La valeur nue : elle départage deux DR égaux. */
    score: number;
    /** La valeur modifiée, celle que le dé affronte. */
    valeur: number;
    /** Les DR achetés par la Chance, après le jet (p. 170). */
    bonusDR?: number;
    /** Ce que l'armure et la tenue retirent au DR d'un Test de magie (p. 237) : 0 ou négatif. */
    tenue?: number;
    /** Son arme ; le + 10 d'une arme Précise est **déjà** dans `valeur`. */
    arme?: ArmeDuTest;
}

/** Le dé d'un camp, jugé avec les DR de son arme, de sa Chance et de sa tenue de magicien. */
export function jugerLeCamp(
    { de, valeur, bonusDR = 0, tenue = 0, arme }: Pick<CampDeWarhammer, 'valeur' | 'bonusDR' | 'tenue' | 'arme'> & { de: number }, options: OptionsDeWarhammer = {},
): TestDeWarhammer {
    const { reussi } = jugerLeTest(de, valeur, options);
    return jugerLeTest(de, valeur, options, bonusDR + tenue + drDeLArme(arme, reussi));
}

/** Le même camp avec une autre arme : le + 10 de la précédente s'en va avec elle. */
export function changerLArmeDuCamp<C extends Pick<CampDeWarhammer, 'valeur' | 'arme'>>(camp: C, arme: ArmeDuTest | undefined): C {
    return { ...camp, arme, valeur: camp.valeur - bonusDePrecision(camp.arme) + bonusDePrecision(arme) };
}

/** Oppose les deux dés, et le dit : « Salundra l'emporte, DR final 5 (DR +3 contre DR −2) ». */
export function opposerWarhammer(
    premier: CampDeWarhammer & { de: number }, second: CampDeWarhammer & { de: number }, options: OptionsDeWarhammer = {},
): OppositionDeWarhammer & { titre: string; precision: string; texte: string } {
    const a = jugerLeCamp(premier, options);
    const b = jugerLeCamp(second, options);
    const issue = opposerLesTests({ dr: a.dr, score: premier.score }, { dr: b.dr, score: second.score });
    const gagnant = issue.vainqueur === null ? null : issue.vainqueur === 'premier' ? premier : second;
    const titre = gagnant ? `${gagnant.nom} l'emporte` : 'Égalité parfaite';
    const precision = !gagnant ? 'Mêmes DR, mêmes valeurs : rien ne change, ou les deux camps relancent.'
        : issue.auScore ? `DR égaux : la plus haute valeur départage, ${Math.max(premier.score, second.score)} contre ${Math.min(premier.score, second.score)}.`
        : 'Le plus haut DR gagne, même quand les deux Tests échouent.';
    return {
        ...issue, titre, precision,
        texte: `${titre}${gagnant ? `, DR final ${issue.dr}` : ''} — ${premier.nom} ${direLeDR(a.dr)} contre ${second.nom} ${direLeDR(b.dr)}`
            + (issue.auScore ? ` ; ${precision}` : ''),
    };
}

/** « DR +3 », « DR −5 », « DR 0 ». */
export function direLeDR(dr: number): string {
    return `DR ${dr > 0 ? '+' : dr < 0 ? '−' : ''}${Math.abs(dr)}`;
}

/** Le résultat du moteur, dit avec les mots du livre : « Succès, DR +3 — 21 contre 54 ». */
export function nommerLeJetDeWarhammer(
    brut: RollResult, echelle: EchelleDuJet, options: OptionsDeWarhammer = {}, bonusDR = 0, arme?: ArmeDuTest, tenue = 0,
): RollResult {
    const test = jugerLeCamp({ de: brut.total, valeur: echelle.chances, bonusDR, arme, tenue }, options);
    const parLArme = drDeLArme(arme, test.reussi);
    const ajouts = [...(bonusDR ? [`Chance +${bonusDR}`] : []), ...(tenue ? [`armure et tenue −${-tenue}`] : []), ...(parLArme ? [`${arme!.nom} ${parLArme < 0 ? '−' : '+'}${Math.abs(parLArme)}`] : [])];
    const libelle = LIBELLES_DES_RESULTATS[test.resultat];
    const de = test.de === 100 ? '00' : String(test.de).padStart(2, '0');
    const automatique = test.automatique === 'succes' ? ', succès automatique' : test.automatique === 'echec' ? ', échec automatique' : '';
    return {
        ...brut,
        degre: test.reussi ? 'reussite-normale' : 'echec-normal',
        tagSuccess: test.reussi,
        libelleDuDegre: libelle,
        totalDisplay: `${libelle}, ${direLeDR(test.dr)}${ajouts.length ? ` (${ajouts.join(', ')})` : ''} — ${de} contre ${test.valeur < 0 ? `−${-test.valeur}` : test.valeur}${automatique}`,
    };
}

/** Un libellé venu d'une tablette dit-il bien ce degré ? On ne croit que les mots du livre, du bon côté. */
export function libelleDeWarhammerPour(degre: DegreDeReussite, libelle: unknown): libelle is string {
    const cote = degre === 'reussite-normale' ? 'succes' : degre === 'echec-normal' ? 'echec' : null;
    return !!cote && Object.entries(LIBELLES_DES_RESULTATS).some(([cle, texte]) => cle.startsWith(cote) && texte === libelle);
}
