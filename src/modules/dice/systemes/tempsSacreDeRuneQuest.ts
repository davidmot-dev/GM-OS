import { degreAdverse, niveauDeRuneQuest, LIBELLES_DE_RUNEQUEST, type NiveauDeRuneQuest } from './runequest';

/**
 * **Le Temps sacré de RuneQuest** — registre § 320, lot 2, T8 (05/12/2026), à la demande de David
 * (« On passe au lot 2, le Temps sacré » ; Q5 à Q8, lectures L6 à L14 et détails D5 à D9 validés le
 * 05/12). Spécification : `documentation/Planning/2026-12-05-runequest-la-saison.md`.
 *
 * La règle pure, sans magasin ni fiche : les tables du livre de base, chapitre « Entre les
 * aventures », p. 420-427 (pages imprimées, PDF − 1), toutes relues **en image** le 05/12. Les dés
 * arrivent en arguments (un D100 vaut 1 à 100, « 00 » = 100) ; la Vénération réutilise `jourSaint`
 * (`magieDeRuneQuest.ts`) et le gain de POU `testDeGainDeCaracteristique` (`saisonDeRuneQuest.ts`).
 */

/** Un dé : le nombre de faces → un résultat de 1 à faces. */
export type De = (faces: number) => number;

/** Une tranche d'une table au D100 : `max` inclus, la précédente donnant le minimum. */
interface Tranche<C> { max: number; cle: C; libelle: string }

const dansLaTable = <T extends Tranche<unknown>>(table: readonly T[], total: number): T =>
    table.find(t => total <= t.max) ?? table[table.length - 1];

const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

// ── 1. Vénération (p. 420) ────────────────────────────────────────────────────

/**
 * « Tout initié ou membre plus élevé dans la hiérarchie du culte bénéficie d'un test de gain de
 * POU » : le rang se lit dans la fiche ; un rang vide ou laïque n'y a pas droit.
 */
export const aDroitAuTestDePou = (rang: string): boolean =>
    rang.trim() !== '' && !/la[iï]c|la[iï]que|profane/i.test(rang);

/** « Les Chantres sacrés, Prêtres runiques et Seigneurs runiques reçoivent 1 point gratuit de magie spirituelle du culte » (D9 : annoncé). */
export const recoitUnPointDeMagieSpirituelle = (rang: string): boolean => /chantre|pr[eê]tre|seigneur/i.test(rang);

// ── 3. Récoltes et augures (p. 421, 427) ──────────────────────────────────────

export type Augure = 'malediction' | 'mauvais' | 'ordinaires' | 'bons' | 'benediction';

/** La table Augures (p. 421) : D100, et le modificateur des récoltes de l'année suivante. */
export const AUGURES: readonly (Tranche<Augure> & { recolte: number })[] = [
    { max: 10, cle: 'malediction', libelle: 'Malédiction', recolte: -25 },
    { max: 30, cle: 'mauvais', libelle: 'Mauvais présages', recolte: -10 },
    { max: 70, cle: 'ordinaires', libelle: 'Ordinaires', recolte: 0 },
    { max: 90, cle: 'bons', libelle: 'Bons', recolte: 10 },
    { max: 100, cle: 'benediction', libelle: 'Bénédiction', recolte: 25 },
];

export const augure = (cle: Augure) => AUGURES.find(a => a.cle === cle)!;

/** Les augures tirés (p. 421, 427) : la première année, ou à la fin de chaque Temps sacré. */
export const tirerLAugure = (d100: number): Augure => dansLaTable(AUGURES, d100).cle;

export type Recolte = 'famine' | 'mauvaises' | 'bonnes' | 'excellentes' | 'exceptionnelles';

/**
 * Le bilan des récoltes (p. 421) : la tranche du total, le modificateur des tests de revenus, et
 * celui qu'elles donnent aux récoltes de l'an suivant. Le livre imprime « 61–95 » puis « 95–00 » :
 * 95 reste excellentes (L6).
 */
export const RECOLTES: readonly (Tranche<Recolte> & { revenus: number; suivante: number })[] = [
    { max: 10, cle: 'famine', libelle: 'Famine', revenus: -60, suivante: -10 },
    { max: 40, cle: 'mauvaises', libelle: 'Mauvaises', revenus: -30, suivante: 0 },
    { max: 60, cle: 'bonnes', libelle: 'Bonnes', revenus: 0, suivante: 0 },
    { max: 95, cle: 'excellentes', libelle: 'Excellentes', revenus: 30, suivante: 10 },
    { max: Infinity, cle: 'exceptionnelles', libelle: 'Exceptionnelles', revenus: 75, suivante: 15 },
];

export const recolte = (cle: Recolte) => RECOLTES.find(r => r.cle === cle)!;

export type Raid = 'limite' | 'consequent' | 'invasion' | 'trolls' | 'broos';

/** Raids et invasions (p. 421), cumulables. */
export const RAIDS: Record<Raid, { libelle: string; recolte: number }> = {
    limite: { libelle: 'Raid limité', recolte: -10 },
    consequent: { libelle: 'Raid conséquent', recolte: -20 },
    invasion: { libelle: 'Invasion majeure', recolte: -40 },
    trolls: { libelle: 'Trolls ou Monteurs de sangliers', recolte: -10 },
    broos: { libelle: 'Broos ou hommes-scorpions', recolte: -20 },
};

export interface ModificateursDeRecolte {
    /** Les augures annoncés l'an passé (ou choisis, la première année). */
    augures?: Augure;
    raids?: Raid[];
    /** Les récoltes de l'an passé. */
    precedentes?: Recolte;
    /** Le modificateur de la quête héroïque, à la meneuse (p. 421). */
    quete?: number;
}

/** Les modificateurs du test de récolte, ligne à ligne, et leur somme (« cumulatifs », p. 421). */
export function modificateursDeRecolte(m: ModificateursDeRecolte): { lignes: { libelle: string; valeur: number }[]; total: number } {
    const lignes: { libelle: string; valeur: number }[] = [];
    if (m.augures) lignes.push({ libelle: `Augures : ${augure(m.augures).libelle.toLowerCase()}`, valeur: augure(m.augures).recolte });
    for (const r of m.raids ?? []) lignes.push({ libelle: RAIDS[r].libelle, valeur: RAIDS[r].recolte });
    if (m.precedentes) lignes.push({ libelle: `Récoltes précédentes : ${recolte(m.precedentes).libelle.toLowerCase()}`, valeur: recolte(m.precedentes).suivante });
    if (m.quete) lignes.push({ libelle: 'Quête héroïque', valeur: m.quete });
    return { lignes: lignes.filter(l => l.valeur !== 0), total: lignes.reduce((s, l) => s + l.valeur, 0) };
}

export interface BilanDesRecoltes { d100: number; modificateur: number; total: number; recolte: Recolte; revenus: number; ligne: string }

/** Le bilan des récoltes de la région : un D100 + les modificateurs (Harmast : 22 − 10 = 12, mauvaises). */
export function bilanDesRecoltes(d100: number, modificateur: number): BilanDesRecoltes {
    const total = d100 + modificateur;
    const r = dansLaTable(RECOLTES, total);
    const revenus = r.revenus ? `revenus ${signe(r.revenus)} %` : 'revenus sans modificateur';
    return { d100, modificateur, total, recolte: r.cle, revenus: r.revenus,
        ligne: `Récoltes : ${d100} ${modificateur < 0 ? '−' : '+'} ${Math.abs(modificateur)} = ${total} : ${r.libelle.toLowerCase()}, ${revenus} (p. 421).` };
}

// ── 4. Revenus (p. 422-425) ───────────────────────────────────────────────────

/** Un revenu de base possible d'une occupation : par spécialité, statut ou compétence. */
export interface RevenuDeBase { libelle: string; revenu: number; competence?: string }

export interface Occupation {
    cle: string;
    libelle: string;
    /** Les compétences d'occupation de la table, au choix de la meneuse. */
    competences: string[];
    bases: RevenuDeBase[];
    /** Un test par carucate ou par atelier (L14) ; la première et les suivantes, si elles diffèrent. */
    parUnite?: 'carucate' | 'atelier';
    premiere?: string;
    suivantes?: string;
    /** Le bilan des récoltes s'applique-t-il ? Non pour le conducteur de char, le scribe, le guerrier. */
    recoltes: boolean;
    /** Au service d'un maître, il ne paie pas son niveau de vie (conducteur de char, guerrier). */
    peutServir?: boolean;
    /** Part des revenus reversée au culte, qui compte pour la dîme (fermier : 20 %). */
    dime?: number;
    /** Le marchand : 10 % de la valeur du stock (p. 425), saisie. */
    stock?: boolean;
    /** Le bandit : aucun revenu hormis ce qu'il vole. */
    sansRevenu?: boolean;
    remarque?: string;
}

/** La table Revenu d'occupation (p. 423, relue en image) : dix-sept occupations. */
export const OCCUPATIONS: readonly Occupation[] = [
    { cle: 'assistant-chaman', libelle: 'Assistant chaman', competences: ['Combat spirituel', 'Voyage spirituel'], bases: [{ libelle: 'Assistant chaman', revenu: 20 }], recoltes: true },
    { cle: 'bandit', libelle: 'Bandit', competences: [], bases: [], recoltes: true, sansRevenu: true, remarque: 'Un bandit n\'a aucun revenu hormis ce qu\'il vole.' },
    { cle: 'conducteur-de-char', libelle: 'Conducteur de char', competences: ['Bataille', 'Conduite'], bases: [{ libelle: 'Conducteur de char', revenu: 60 }], recoltes: false, peutServir: true },
    { cle: 'artisan', libelle: 'Artisan', competences: ['Artisanat'], parUnite: 'atelier', premiere: 'Artisanat', suivantes: 'Intendance', recoltes: true,
        bases: [['Brasseur', 80], ['Charpentier', 60], ['Joaillier', 160], ['Maroquinier', 60], ['Maçon', 100], ['Potier', 80], ['Tanneur', 80], ['Forgeron', 80], ['Tisserand', 60]]
            .map(([libelle, revenu]) => ({ libelle: libelle as string, revenu: revenu as number })) },
    { cle: 'artiste', libelle: 'Artiste', competences: ['Chant', 'Danse', 'Jouer (instrument)'], recoltes: true,
        bases: [{ libelle: 'Chant', revenu: 100, competence: 'Chant' }, { libelle: 'Danse', revenu: 80, competence: 'Danse' }, { libelle: 'Jouer (instrument)', revenu: 80, competence: 'Jouer (instrument)' }] },
    { cle: 'fermier', libelle: 'Fermier', competences: ['Agriculture', 'Intendance'], parUnite: 'carucate', premiere: 'Agriculture', suivantes: 'Intendance', recoltes: true, dime: 20,
        bases: [{ libelle: 'Fermier libre', revenu: 80 }, { libelle: 'Métayer', revenu: 40 }],
        remarque: '20 % des revenus de la ferme vont au culte d\'Ernalda et au dieu local : cela compte comme sa dîme.' },
    { cle: 'pecheur', libelle: 'Pêcheur', competences: ['Canotage', 'Nage'], bases: [{ libelle: 'Pêcheur', revenu: 60 }], recoltes: true },
    { cle: 'guerisseur', libelle: 'Guérisseur', competences: ['Connaissance des plantes', 'Premiers soins', 'Traitement des maladies'], bases: [{ libelle: 'Guérisseur', revenu: 80 }], recoltes: true },
    { cle: 'eleveur', libelle: 'Éleveur', competences: ['Élevage'], bases: [{ libelle: 'Éleveur', revenu: 60 }], recoltes: true },
    { cle: 'chasseur', libelle: 'Chasseur', competences: ['Connaissance des animaux', 'Pistage'], bases: [{ libelle: 'Chasseur', revenu: 40 }], recoltes: true },
    { cle: 'marchand', libelle: 'Marchand', competences: ['Intendance', 'Marchandage'], bases: [], recoltes: true, stock: true,
        remarque: 'Revenu de base : 10 % de la valeur du stock, reconstitué (p. 425).' },
    { cle: 'noble', libelle: 'Noble', competences: ['Éloquence', 'Intendance'], parUnite: 'carucate', recoltes: true,
        bases: [{ libelle: 'Par carucate', revenu: 40 }], remarque: 'En général au moins 5 carucates ; pas de dîme sur des terres allouées par le temple.' },
    { cle: 'philosophe', libelle: 'Philosophe', competences: ['Connaissance', 'Lecture/Écriture'], bases: [{ libelle: 'Philosophe', revenu: 60 }], recoltes: true },
    { cle: 'pretre', libelle: 'Prêtre', competences: ['Intendance'], parUnite: 'carucate', recoltes: true,
        bases: [{ libelle: 'Par carucate', revenu: 40 }], remarque: 'Pas de dîme sur des terres allouées par le temple.' },
    { cle: 'scribe', libelle: 'Scribe', competences: ['Bureaucratie', 'Lecture/Écriture'], recoltes: false,
        bases: [{ libelle: 'Bureaucratie', revenu: 200, competence: 'Bureaucratie' }, { libelle: 'Lecture/Écriture', revenu: 120, competence: 'Lecture/Écriture' }] },
    { cle: 'voleur', libelle: 'Voleur', competences: ['Déguisement', 'Déplacement silencieux', 'Escamotage'], bases: [{ libelle: 'Voleur', revenu: 30 }], recoltes: true },
    { cle: 'guerrier', libelle: 'Guerrier', competences: ['Bataille'], bases: [{ libelle: 'Guerrier', revenu: 60 }], recoltes: false, peutServir: true },
];

export const occupation = (cle: string) => OCCUPATIONS.find(o => o.cle === cle);

/** Sans accents ni casse, pour rapprocher un texte de la fiche. */
export const sansAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const MOTS_DES_OCCUPATIONS: [RegExp, string][] = [
    [/chaman/, 'assistant-chaman'], [/bandit/, 'bandit'], [/\bchar\b|conducteur/, 'conducteur-de-char'],
    [/artisan|brasseur|charpentier|joaillier|maroquinier|macon|potier|tanneur|forgeron|tisserand/, 'artisan'],
    [/artiste|chanteu|danseu|musicien/, 'artiste'], [/fermier|metayer|paysan/, 'fermier'], [/pecheur/, 'pecheur'],
    [/guerisseu/, 'guerisseur'], [/eleveu|berger|pasteur/, 'eleveur'], [/chasseu/, 'chasseur'], [/marchand/, 'marchand'],
    [/noble/, 'noble'], [/philosophe/, 'philosophe'], [/pretre|pretresse/, 'pretre'], [/scribe/, 'scribe'],
    [/voleu/, 'voleur'], [/guerri/, 'guerrier'],
];

/** L'occupation de la fiche rapprochée de la table (« Guerrière » → guerrier) ; la meneuse corrige. */
export function occupationDeLaFiche(texte: string): Occupation | undefined {
    const t = sansAccents(texte);
    const trouve = MOTS_DES_OCCUPATIONS.find(([motif]) => motif.test(t));
    return trouve ? occupation(trouve[1]) : undefined;
}

/**
 * Le revenu de base proposé (D6) : celui de la fiche s'il est rempli, sinon celui de la table pour la
 * compétence ou la spécialité choisie, sinon le premier de l'occupation ; le marchand, 10 % du stock.
 */
export function revenuDeBaseDeLOccupation(o: Occupation | undefined, fiche: number, competence?: string, stock = 0): number {
    if (fiche > 0) return fiche;
    if (!o || o.sansRevenu) return 0;
    if (o.stock) return Math.floor(stock / 10);
    return (o.bases.find(b => b.competence && b.competence === competence) ?? o.bases[0])?.revenu ?? 0;
}

/** Les compétences des tests de l'année (L14) : un par carucate ou atelier, sinon un seul. */
export function competencesDesTests(o: Occupation | undefined, competence: string, unites: number): string[] {
    if (!o?.parUnite) return [competence];
    const n = Math.max(1, Math.floor(unites));
    return Array.from({ length: n }, (_, i) => (i === 0 ? (o.premiere ?? competence) : (o.suivantes ?? competence)));
}

/**
 * Le malus d'absence (p. 422, L13) : −20 % par période de trois semaines **commencée** au-delà des
 * trois premières (4 semaines : −20 % ; 7 : −40 %) ; absent toute l'année, aucun test.
 */
export function malusDAbsence(semaines: number, touteLAnnee = false): { malus: number; aucunTest: boolean } {
    if (touteLAnnee) return { malus: 0, aucunTest: true };
    const periodes = Math.ceil(Math.max(0, Math.floor(semaines) - 3) / 3);
    return { malus: periodes ? -20 * periodes : 0, aucunTest: false };
}

/** Ce que rapporte chaque niveau, en part du revenu de base (p. 422). */
export const PARTS_DU_REVENU: Record<NiveauDeRuneQuest, number> = {
    'reussite-critique': 2, 'reussite-speciale': 1.5, reussite: 1, echec: 0.5, 'echec-critique': 0,
};

export interface TestDeRevenu {
    competence: string;
    chances: number;
    d100: number;
    niveau: NiveauDeRuneQuest;
    /** Ce que rapporte ce test. */
    revenu: number;
    /** La dette d'un échec critique : la moitié du revenu de base. */
    dette: number;
}

/** Un test de revenu : D100 sous les chances modifiées, en cinq niveaux (p. 422). */
export function testDeRevenu(competence: string, chances: number, base: number, d100: number): TestDeRevenu {
    const niveau = niveauDeRuneQuest(degreAdverse(d100, chances));
    return { competence, chances, d100, niveau, revenu: base * PARTS_DU_REVENU[niveau], dette: niveau === 'echec-critique' ? base / 2 : 0 };
}

/** Les chances d'un test : le score, le bilan des récoltes s'il s'applique, l'absence. */
export const chancesDuRevenu = (score: number, o: Occupation | undefined, revenusDesRecoltes: number, malusDAbsence: number) =>
    score + (o?.recoltes === false ? 0 : revenusDesRecoltes) + malusDAbsence;

/** Les tests de l'année résumés (Vasana : 81, 39, 50, 36 et 09 à 20 % → 120 L, p. 424). */
export function revenuDeLAnnee(tests: TestDeRevenu[]): { revenu: number; dette: number; detail: string } {
    const revenu = tests.reduce((s, t) => s + t.revenu, 0);
    const dette = tests.reduce((s, t) => s + t.dette, 0);
    const detail = tests.map(t => `${t.competence} ${String(t.d100).padStart(2, '0')} / ${t.chances} % : ${LIBELLES_DE_RUNEQUEST[t.niveau].toLowerCase()}`).join(' ; ');
    return { revenu, dette, detail };
}

/** La dîme proposée : la part de l'occupation (fermier, 20 % de la ferme) ; sinon à la meneuse. */
export const dimeProposee = (o: Occupation | undefined, revenu: number) => (o?.dime ? Math.floor(revenu * o.dime / 100) : 0);

export type NiveauDeVie = 'indigent' | 'pauvre' | 'libre' | 'noble' | 'roitelet';

/** Les niveaux de vie (p. 422) : le coût, la rançon (L8), la mortalité infantile, la naissance. */
export const NIVEAUX_DE_VIE: Record<NiveauDeVie, { libelle: string; cout: number; rancon?: number; mortalite: number; naissance: number | null }> = {
    indigent: { libelle: 'Indigent', cout: 0, rancon: 0, mortalite: -75, naissance: null },
    pauvre: { libelle: 'Pauvre', cout: 15, rancon: 250, mortalite: -15, naissance: 0 },
    libre: { libelle: 'Libre', cout: 60, rancon: 500, mortalite: 0, naissance: 0 },
    noble: { libelle: 'Noble', cout: 200, mortalite: 5, naissance: 15 },
    roitelet: { libelle: 'Roitelet', cout: 600, mortalite: 15, naissance: 25 },
};

/** Le niveau de vie écrit sur la fiche (« Libre », « noble »), sinon rien. */
export function niveauDeVieDeLaFiche(texte: string): NiveauDeVie | undefined {
    const t = sansAccents(texte);
    return (Object.keys(NIVEAUX_DE_VIE) as NiveauDeVie[]).find(n => t.includes(n));
}

export interface DepensesDeLAnnee {
    revenu: number;
    dime: number;
    niveauDeVie: number;
    /** Revenu − dîme − niveau de vie : un reste négatif se prend dans la réserve. */
    reste: number;
    lunarsAvant: number;
    lunarsApres: number;
    /** Ce que la réserve n'a pas pu couvrir, dette comprise (L12) : écrit au bilan. */
    manque: number;
    rancon?: number;
    ligne: string;
}

/**
 * Après les revenus (p. 422) : la dîme, puis le niveau de vie (rien à payer au service d'un maître),
 * le reste à la fortune, puis la dette d'un échec critique retirée des lunars (L12). Les lunars ne
 * descendent pas sous zéro : ce qui manque reste une dette.
 */
export function depensesDeLAnnee(a: {
    revenu: number; dette: number; dime: number; niveau: NiveauDeVie; auService?: boolean; lunars: number;
}): DepensesDeLAnnee {
    const nv = NIVEAUX_DE_VIE[a.niveau];
    const coutDeVie = a.auService ? 0 : nv.cout;
    const reste = a.revenu - a.dime - coutDeVie;
    const brut = a.lunars + reste - a.dette;
    const lunarsApres = Math.max(0, brut);
    const manque = Math.max(0, -brut);
    const morceaux = [`revenu ${a.revenu} L`];
    if (a.dime) morceaux.push(`dîme ${a.dime} L`);
    morceaux.push(a.auService ? `${nv.libelle.toLowerCase()} payé par son maître` : `${nv.libelle.toLowerCase()} ${coutDeVie} L`);
    if (a.dette) morceaux.push(`dette ${a.dette} L`);
    const fin = manque ? ` ; il manque ${manque} L, dette au bilan` : '';
    return {
        revenu: a.revenu, dime: a.dime, niveauDeVie: coutDeVie, reste, lunarsAvant: a.lunars, lunarsApres, manque, rancon: nv.rancon,
        ligne: `${morceaux.join(', ')} : reste ${signe(reste)} L ; lunars ${a.lunars} → ${lunarsApres}${fin} (p. 422).`,
    };
}

/** Indigent : un test sous CON×5, ou 1 point de CON perdu définitivement (p. 422). */
export function testDeConDeLIndigent(con: number, d100: number): { reussi: boolean; conApres: number; ligne: string } {
    const chances = con * 5;
    const reussi = d100 <= chances;
    return { reussi, conApres: reussi ? con : con - 1,
        ligne: `Indigent : CON×5 = ${chances} %, ${d100} : ${reussi ? 'réussi' : `raté, CON ${con} → ${con - 1}`} (p. 422).` };
}

// ── 5. Vieillissement (p. 425) ────────────────────────────────────────────────

export type CaracteristiqueQuiVieillit = 'tai' | 'dex' | 'for' | 'con';

/** Vieillissement : 2D6 → le nombre de caractéristiques touchées (p. 425, en image). */
export const TOUCHEES_PAR_LE_2D6: Record<number, number> = { 2: 4, 3: 3, 4: 2, 5: 1, 6: 0, 7: 0, 8: 0, 9: 1, 10: 2, 11: 3, 12: 4 };

/** Perte de points de caractéristique : 1D10 (p. 425, en image). */
export const perteDuD10 = (d10: number): CaracteristiqueQuiVieillit | null =>
    d10 <= 2 ? 'tai' : d10 <= 4 ? 'dex' : d10 <= 6 ? 'for' : d10 <= 8 ? 'con' : null;

/** La TAI ne descend pas sous le minimum de l'espèce : 8 pour un humain (D1). */
export const TAI_MINIMUM = 8;

export interface Vieillissement {
    ageAvant: number;
    age: number;
    lance: boolean;
    d2d6?: number;
    touchees: number;
    pertes: { d10: number; car: CaracteristiqueQuiVieillit | null; relance?: boolean }[];
    apres: Record<CaracteristiqueQuiVieillit, number>;
    /** Une caractéristique tombée à 0 : « le personnage meurt » ; la meneuse décide. */
    morts: CaracteristiqueQuiVieillit[];
    ligne: string;
}

/**
 * Un an de plus (p. 425) ; à 40 ans et plus, l'année ajoutée (L9), 2D6 puis 1D10 par
 * caractéristique touchée. Une perte de TAI sous 8 se relance.
 */
export function vieillissement(ageAvant: number, carac: Record<CaracteristiqueQuiVieillit, number>, de: De): Vieillissement {
    const age = ageAvant + 1;
    const apres = { ...carac };
    if (age < 40) return { ageAvant, age, lance: false, touchees: 0, pertes: [], apres, morts: [], ligne: `Âge ${ageAvant} → ${age} (p. 425).` };
    const d2d6 = de(6) + de(6);
    const touchees = TOUCHEES_PAR_LE_2D6[d2d6] ?? 0;
    const pertes: Vieillissement['pertes'] = [];
    for (let i = 0; i < touchees; i++) {
        let d10 = de(10);
        let car = perteDuD10(d10);
        for (let essais = 0; car === 'tai' && apres.tai <= TAI_MINIMUM && essais < 50; essais++) {
            pertes.push({ d10, car, relance: true });
            d10 = de(10);
            car = perteDuD10(d10);
        }
        pertes.push({ d10, car });
        if (car) apres[car] -= 1;
    }
    const morts = (Object.keys(apres) as CaracteristiqueQuiVieillit[]).filter(c => apres[c] <= 0);
    const effets = pertes.filter(p => !p.relance).map(p => (p.car ? `${p.d10} : −1 ${p.car.toUpperCase()}` : `${p.d10} : aucune perte`));
    const relances = pertes.filter(p => p.relance).length;
    const ligne = `Âge ${ageAvant} → ${age} ; 2D6 = ${d2d6} : ${touchees} caractéristique${touchees > 1 ? 's' : ''}${effets.length ? ` (${effets.join(', ')})` : ''}`
        + `${relances ? ` ; ${relances} relance${relances > 1 ? 's' : ''}, TAI au minimum de ${TAI_MINIMUM}` : ''}`
        + `${morts.length ? ` ; ${morts.map(m => m.toUpperCase()).join(', ')} à 0 : le personnage meurt` : ''} (p. 425).`;
    return { ageAvant, age, lance: true, d2d6, touchees, pertes, apres, morts, ligne };
}

// ── 6. Famille (p. 425-427) ───────────────────────────────────────────────────

/** Mariage, si la meneuse l'accorde : CHA×5 ou Coutumes (locales), en cinq niveaux (p. 425-426). */
export function testDeMariage(voie: 'cha' | 'coutumes', valeur: number, d100: number): { chances: number; niveau: NiveauDeRuneQuest; reussi: boolean; ligne: string } {
    const chances = voie === 'cha' ? valeur * 5 : valeur;
    const niveau = niveauDeRuneQuest(degreAdverse(d100, chances));
    const reussi = niveau !== 'echec' && niveau !== 'echec-critique';
    return { chances, niveau, reussi,
        ligne: `Mariage : ${voie === 'cha' ? 'CHA×5' : 'Coutumes'} ${chances} %, ${d100} : ${LIBELLES_DE_RUNEQUEST[niveau].toLowerCase()} (p. 425-426).` };
}

export type Naissance = 'aucun' | 'mort-ne' | 'un-enfant' | 'jumeaux';

/** La table Naissances (p. 426). */
export const NAISSANCES: readonly Tranche<Naissance>[] = [
    { max: 45, cle: 'aucun', libelle: 'Aucun enfant' },
    { max: 49, cle: 'mort-ne', libelle: 'Enfant mort-né' },
    { max: 95, cle: 'un-enfant', libelle: 'Un enfant' },
    { max: Infinity, cle: 'jumeaux', libelle: 'Des jumeaux' },
];

export interface Naissances { d100?: number; total?: number; resultat: Naissance; enfants: ('fille' | 'garcon')[]; ligne: string }

/**
 * Le test de naissance (p. 426) : D100 + le bonus du niveau de vie (L10 : noble +15, roitelet +25) +
 * le modificateur de Rune saisi ; un indigent n'a aucun enfant. 1D6 par nouveau-né : impair fille.
 */
export function naissances(niveau: NiveauDeVie, d100: number, modRune: number, de: De): Naissances {
    const bonus = NIVEAUX_DE_VIE[niveau].naissance;
    if (bonus === null) return { resultat: 'aucun', enfants: [], ligne: 'Naissances : indigent, aucun enfant n\'est né (p. 422).' };
    const total = d100 + bonus + modRune;
    const t = dansLaTable(NAISSANCES, total);
    const n = t.cle === 'un-enfant' ? 1 : t.cle === 'jumeaux' ? 2 : 0;
    const enfants = Array.from({ length: n }, () => (de(6) % 2 === 1 ? 'fille' as const : 'garcon' as const));
    const calcul = bonus || modRune ? `${d100}${bonus ? ` ${signe(bonus)}` : ''}${modRune ? ` ${signe(modRune)}` : ''} = ${total}` : String(d100);
    const qui = enfants.length ? ` (${enfants.map(e => (e === 'fille' ? 'une fille' : 'un garçon')).join(' et ')})` : '';
    return { d100, total, resultat: t.cle, enfants, ligne: `Naissances : ${calcul} : ${t.libelle.toLowerCase()}${qui} (p. 426).` };
}

export type IssueDeLEnfance = 'meurt' | 'malade' | 'vit';

/**
 * Mortalité infantile (p. 426), pour chaque enfant de moins de 15 ans, nouveau-nés compris (L11) :
 * D100 + le modificateur du niveau de vie + celui de la Rune de Fertilité saisi ; 5 ou moins, il meurt.
 */
export function mortaliteInfantile(niveau: NiveauDeVie, d100: number, modRune = 0): { total: number; issue: IssueDeLEnfance; ligne: string } {
    const mod = NIVEAUX_DE_VIE[niveau].mortalite + modRune;
    const total = d100 + mod;
    const issue: IssueDeLEnfance = total <= 5 ? 'meurt' : total <= 50 ? 'malade' : 'vit';
    const libelle = { meurt: 'l\'enfant meurt', malade: 'l\'enfant tombe malade, mais survit', vit: 'l\'enfant vit' }[issue];
    return { total, issue, ligne: `${mod ? `${d100} ${signe(mod)} = ${total}` : d100} : ${libelle}` };
}

export type EvenementFamilial = 'deces' | 'mariage' | 'naissance' | 'benediction' | 'rien' | 'scandale';

export const EVENEMENTS_FAMILIAUX: readonly Tranche<EvenementFamilial>[] = [
    { max: 10, cle: 'deces', libelle: 'Décès' },
    { max: 40, cle: 'mariage', libelle: 'Mariage' },
    { max: 60, cle: 'naissance', libelle: 'Naissance' },
    { max: 75, cle: 'benediction', libelle: 'Bénédiction' },
    { max: 90, cle: 'rien', libelle: 'Aucun événement notable' },
    { max: 100, cle: 'scandale', libelle: 'Scandale' },
];

export const MEMBRES_DE_LA_FAMILLE: readonly Tranche<string>[] = [
    [15, 'Père'], [30, 'Mère'], [45, 'Frère'], [60, 'Sœur'], [65, 'Oncle paternel'], [70, 'Oncle maternel'],
    [75, 'Tante paternelle'], [80, 'Tante maternelle'], [95, 'Cousin(e)'], [100, 'Grand-parent'],
].map(([max, libelle]) => ({ max: max as number, cle: libelle as string, libelle: libelle as string }));

export const BENEDICTIONS: readonly Tranche<string>[] = [
    [15, 'Bénédiction par une entité magique (héros, divinité, esprit, etc.)'],
    [20, 'Acquisition d\'un objet magique'],
    [40, 'Une aubaine sous forme de récoltes, de bétail ou la découverte d\'un trésor'],
    [45, 'Progression dans la hiérarchie du culte (comme passer d\'initié à maître des Runes)'],
    [50, 'Initiation dans un nouveau culte'],
    [65, 'Reconnaissance en tant que dirigeant de la communauté'],
    [80, 'Médiation dans une dispute récompensée en gloire et richesse'],
    [90, 'Patronage d\'un chef tribal ou de cité'],
    [100, 'Patronage d\'un chef de culte ou d\'un héros'],
].map(([max, libelle]) => ({ max: max as number, cle: libelle as string, libelle: libelle as string }));

export const SCANDALES: readonly Tranche<string>[] = [
    [10, 'Insulte un maître des Runes local'],
    [15, 'Insulte une personne importante d\'une communauté voisine, une compensation est exigée'],
    [25, 'Accusé d\'adultère'],
    [35, 'Accusé de vol de bétail (ou d\'un autre bien)'],
    [50, 'A tué quelqu\'un, les proches de la victime exigent le paiement de sa rançon'],
    [60, 'Des rumeurs parlent d\'un serment brisé'],
    [65, 'Cible d\'un esprit de représailles'],
    [75, 'Très endetté'],
    [80, 'Des rumeurs parlent d\'un meurtre'],
    [95, 'Impliqué dans une histoire d\'amour compliquée'],
    [96, 'Accusé de lien avec le Chaos'],
].map(([max, libelle]) => ({ max: max as number, cle: libelle as string, libelle: libelle as string }));

export interface ResultatFamilial {
    evenement: EvenementFamilial;
    d100: number;
    membre?: string;
    benediction?: string;
    scandale?: string;
    /** Scandale 97-00 : « relancez les dés, mais l'événement s'avère cette fois vrai ». */
    vrai?: boolean;
    ligne: string;
}

/**
 * L'événement familial de l'année (p. 426-427) : la table, puis le membre de la famille (décès,
 * mariage, naissance, bénédiction, scandale), la bénédiction ou le scandale. Un scandale de 97-00 se
 * relance et devient vrai. La meneuse relance ce qui lui paraît absurde.
 */
export function evenementFamilial(de: De): ResultatFamilial {
    const d100 = de(100);
    const e = dansLaTable(EVENEMENTS_FAMILIAUX, d100);
    if (e.cle === 'rien') return { evenement: 'rien', d100, ligne: `Événement familial : ${d100}, aucun événement notable (p. 426).` };
    const membre = dansLaTable(MEMBRES_DE_LA_FAMILLE, de(100)).libelle;
    let benediction: string | undefined;
    let scandale: string | undefined;
    let vrai = false;
    if (e.cle === 'benediction') benediction = dansLaTable(BENEDICTIONS, de(100)).libelle;
    if (e.cle === 'scandale') {
        let d = de(100);
        for (let essais = 0; d >= 97 && essais < 50; essais++) { vrai = true; d = de(100); }
        scandale = dansLaTable(SCANDALES, d).libelle;
    }
    const precision = benediction ? ` : ${benediction.charAt(0).toLowerCase()}${benediction.slice(1)}`
        : scandale ? ` : ${scandale.charAt(0).toLowerCase()}${scandale.slice(1)}${vrai ? ', et c\'est vrai' : ''}` : '';
    return { evenement: e.cle, d100, membre, benediction, scandale, ...(vrai ? { vrai } : {}),
        ligne: `Événement familial : ${d100}, ${e.libelle.toLowerCase()} — ${membre.toLowerCase()}${precision} (p. 426-427).` };
}
