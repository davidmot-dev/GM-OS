import { degreDuDe, type DegreDeReussite } from '../degresDeReussite';
import { echelleDeRuneQuest, issueDeLOpposition, niveauDeRuneQuest, type NiveauDeRuneQuest } from './runequest';
import { degatsDeCombatSpirituel } from './derivesDeRuneQuest';
import { lireLesDegats, ecrireLesDegats, type Terme } from './degatsDeRuneQuest';

/**
 * **Le combat spirituel de RuneQuest** — 04/12/2026, registre § 315, à la demande de David
 * (« spécifie le combat spirituel », puis « lance T2 »). Livre de base français (Deadcrows,
 * 7e éd.), pages **imprimées** p. 365-371, lues en image ; l'errata ne touche pas ces pages.
 *
 * - Une **opposition** de Combat spirituel, résolue au RA 12 de chaque round (p. 368), selon
 *   les tests en opposition (p. 142, errata) : le meilleur niveau gagne ; même niveau,
 *   égalité ; deux échecs, deux perdants. Au-delà de 100 %, l'excédent se retire aux deux
 *   camps (p. 144).
 * - Le gagnant inflige ses **dégâts de combat spirituel** : la table POU + CHA, +1 assistant
 *   chaman, +3 chaman (p. 368), aux **PM actuels** de la cible, moins son armure spirituelle.
 *   Égalité de deux critiques : chacun frappe l'autre.
 * - **Spéciale** : dégâts doublés (exemple de Vishi Dunn, 1D6+6 donne 8, doublé 16).
 *   **Critique** : « les dés de dégâts sont lancés deux fois et traversent une armure
 *   spirituelle » — **la formule entière deux fois** (décision de David du 04/12, Q3).
 * - Spéciale ou critique contre une cible corporelle : **1 PV par D6 lancé** (p. 369 : 1D6+3
 *   donne 1 point, 2D6 en donnent 2), sur une localisation au hasard. L'armure physique est
 *   ignorée (David, Q4) ; un esprit à 1D3 ne lance aucun D6 et ne coûte aucun PV (David, Q6).
 * - **Échec critique** : le D100 de la table p. 370, pour tout combattant qui en fait un.
 *
 * Tout ici est pur : le panneau lance les dés (`de` injecté) et écrit les fiches.
 */

// ---- La formule des dégâts --------------------------------------------------------------

export type StatutChamanique = 'aucun' | 'assistant' | 'chaman';

/** Ce que le statut ajoute aux dégâts de combat spirituel (table p. 368). */
export const BONUS_CHAMANIQUE: Record<StatutChamanique, number> = { aucun: 0, assistant: 1, chaman: 3 };

export const LIBELLES_DES_STATUTS: Record<StatutChamanique, string> = {
    aucun: 'Ni chaman ni assistant', assistant: 'Assistant chaman', chaman: 'Chaman',
};

export interface FormuleSpirituelle {
    termes: Terme[];
    /** « 1D6+6 ». */
    texte: string;
    /** D'où vient la formule : « 1D6+3 (POU + CHA 34, p. 368) + 3 chaman ». */
    detail: string;
}

/** Les dés regroupés par faces, les constantes additionnées : 1D6 + 3 + 3 → 1D6+6. */
function regrouper(termes: Terme[]): Terme[] {
    const des = new Map<number, number>();
    let constante = 0;
    for (const t of termes) {
        if (t.faces) des.set(t.faces, (des.get(t.faces) ?? 0) + t.n);
        else constante += t.n;
    }
    const rendus: Terme[] = [...des].filter(([, n]) => n !== 0).map(([faces, n]) => ({ n, faces }));
    if (constante) rendus.push({ n: constante });
    return rendus;
}

/**
 * La formule d'un combattant. **Les dégâts saisis sur la fiche font foi** quand ils se lisent ;
 * sinon la table POU + CHA (p. 368). Le bonus du statut chamanique s'y ajoute : la fiche
 * porte la base de la feuille, comme la carte « Attributs calculés » la propose.
 * Rend `null` faute de quoi calculer (ni dégâts saisis, ni POU et CHA).
 */
export function formuleDuCombatSpirituel(c: { pou?: number; cha?: number; degatsSaisis?: unknown; statut?: StatutChamanique }): FormuleSpirituelle | null {
    const saisis = typeof c.degatsSaisis === 'string' || typeof c.degatsSaisis === 'number' ? lireLesDegats(c.degatsSaisis) : null;
    let base: Terme[];
    let origine: string;
    if (saisis && saisis.length) {
        base = saisis;
        origine = `${ecrireLesDegats(saisis)} (fiche)`;
    } else if (Number.isFinite(c.pou) && Number.isFinite(c.cha)) {
        const somme = (c.pou as number) + (c.cha as number);
        const table = degatsDeCombatSpirituel(somme).texte;
        base = lireLesDegats(table) ?? [];
        origine = `${table} (POU + CHA ${somme}, p. 368)`;
    } else {
        return null;
    }
    const bonus = BONUS_CHAMANIQUE[c.statut ?? 'aucun'];
    const termes = regrouper(bonus ? [...base, { n: bonus }] : base);
    const detail = bonus ? `${origine} + ${bonus} ${c.statut === 'chaman' ? 'chaman' : 'assistant chaman'}` : origine;
    return { termes, texte: ecrireLesDegats(termes), detail };
}

// ---- L'opposition -----------------------------------------------------------------------

export type Camp = 'a' | 'b';

/** L'issue du round, vue de la paire : `a` est l'attaquant, `b` sa cible. */
export type IssueSpirituelle = 'a' | 'b' | 'egalite' | 'egalite-critique' | 'deux-perdants';

export const LIBELLES_DES_ISSUES: Record<IssueSpirituelle, string> = {
    a: 'L’attaquant l’emporte',
    b: 'La cible l’emporte',
    egalite: 'Égalité : la situation reste figée',
    'egalite-critique': 'Égalité de deux critiques : chacun inflige ses dégâts à l’autre',
    'deux-perdants': 'Deux perdants : rien ne se passe',
};

export interface CoteDuRound {
    de: number;
    /** Les chances après l'opposition au-delà de 100 %. */
    chances: number;
    degre: DegreDeReussite;
    niveau: NiveauDeRuneQuest;
}

export interface RoundSpirituel {
    a: CoteDuRound;
    b: CoteDuRound;
    /** L'excédent au-delà de 100 % retiré aux deux camps (p. 144), 0 sinon. */
    excedent: number;
    issue: IssueSpirituelle;
    /** Qui frappe qui, et avec quel niveau : le gagnant, ou les deux sur deux critiques. */
    frappes: { par: Camp; sur: Camp; niveau: NiveauDeRuneQuest }[];
    /** Les combattants qui tirent sur la table des échecs critiques (p. 370). */
    echecsCritiques: Camp[];
}

/**
 * Le round : deux D100 contre les deux compétences de Combat spirituel. Un échec critique
 * renvoie à la table p. 370 **quelle que soit l'issue** : le livre la donne pour « un échec
 * critique [qui] survient au cours d'un combat spirituel », pas seulement pour deux perdants.
 */
export function roundDeCombatSpirituel(a: { de: number; chances: number }, b: { de: number; chances: number }): RoundSpirituel {
    const ca = Math.max(0, Math.round(a.chances));
    const cb = Math.max(0, Math.round(b.chances));
    const excedent = Math.max(0, Math.max(ca, cb) - 100);
    const cote = (de: number, chances: number): CoteDuRound => {
        const degre = degreDuDe(de, echelleDeRuneQuest(chances));
        return { de, chances, degre, niveau: niveauDeRuneQuest(degre) };
    };
    const ra = cote(a.de, Math.max(0, ca - excedent));
    const rb = cote(b.de, Math.max(0, cb - excedent));
    const opposition = issueDeLOpposition(ra.degre, rb.degre);
    let issue: IssueSpirituelle;
    const frappes: RoundSpirituel['frappes'] = [];
    if (opposition === 'gagne') { issue = 'a'; frappes.push({ par: 'a', sur: 'b', niveau: ra.niveau }); }
    else if (opposition === 'perd') { issue = 'b'; frappes.push({ par: 'b', sur: 'a', niveau: rb.niveau }); }
    else if (opposition === 'egalite' && ra.niveau === 'reussite-critique') {
        issue = 'egalite-critique';
        frappes.push({ par: 'a', sur: 'b', niveau: ra.niveau }, { par: 'b', sur: 'a', niveau: rb.niveau });
    } else issue = opposition === 'egalite' ? 'egalite' : 'deux-perdants';
    const echecsCritiques = (['a', 'b'] as const).filter(c => (c === 'a' ? ra : rb).niveau === 'echec-critique');
    return { a: ra, b: rb, excedent, issue, frappes, echecsCritiques };
}

// ---- Les dégâts ---------------------------------------------------------------------------

export interface DegatsSpirituels {
    /** Les dégâts lancés, doublés sur une spéciale, deux tirages sur une critique. */
    total: number;
    /** Ce que l'armure spirituelle absorbe ; 0 sur une critique, qui la traverse. */
    absorbes: number;
    /** Les PM que la cible perd. */
    pm: number;
    /** Les PV d'une cible corporelle : 1 par D6 lancé, sur une spéciale ou une critique (p. 369). */
    pv: number;
    /** « 1D6+3 : 5 ; spéciale, doublés : 10 ; armure spirituelle 2 : 8 PM ». */
    detail: string;
    remarques: string[];
}

function lancer(termes: Terme[], de: (faces: number) => number): { valeur: number; des: number[]; d6: number } {
    let valeur = 0;
    let d6 = 0;
    const des: number[] = [];
    for (const t of termes) {
        if (!t.faces) { valeur += t.n; continue; }
        const signe = t.n < 0 ? -1 : 1;
        for (let i = 0; i < Math.abs(t.n); i++) {
            const tire = de(t.faces);
            des.push(tire);
            valeur += signe * tire;
            if (t.faces === 6 && signe > 0) d6++;
        }
    }
    return { valeur: Math.max(0, valeur), des, d6 };
}

/**
 * Les dégâts d'une frappe : la formule du gagnant, le niveau de sa réussite, l'armure
 * spirituelle de la cible, et si la cible a un corps (sinon, pas de PV).
 */
export function degatsSpirituels(
    formule: FormuleSpirituelle,
    niveau: NiveauDeRuneQuest,
    cible: { armure?: number; corporelle: boolean },
    de: (faces: number) => number,
): DegatsSpirituels {
    const remarques: string[] = [];
    const critique = niveau === 'reussite-critique';
    const speciale = niveau === 'reussite-speciale';
    const premier = lancer(formule.termes, de);
    let total = premier.valeur;
    let d6 = premier.d6;
    let detail = `${formule.texte} : ${premier.valeur}${premier.des.length ? ` (${premier.des.join(', ')})` : ''}`;
    if (speciale) {
        total = 2 * premier.valeur;
        detail += ` ; spéciale, doublés : ${total}`;
    } else if (critique) {
        const second = lancer(formule.termes, de);
        total = premier.valeur + second.valeur;
        d6 += second.d6;
        detail += ` ; critique, lancés deux fois : + ${second.valeur}${second.des.length ? ` (${second.des.join(', ')})` : ''} = ${total}`;
    }
    const armure = Math.max(0, Math.trunc(cible.armure ?? 0));
    const absorbes = critique ? 0 : Math.min(armure, total);
    if (armure > 0) detail += critique ? ` ; armure spirituelle ${armure} traversée` : ` ; armure spirituelle ${armure}`;
    const pm = total - absorbes;
    detail += ` : ${pm} PM`;

    let pv = 0;
    if ((speciale || critique) && cible.corporelle) {
        pv = d6;
        if (d6 === 0) remarques.push('Aucun D6 lancé : la spéciale ou la critique ne coûte aucun point de vie (p. 369 ; décision de David du 04/12).');
        else detail += ` ; ${pv} PV sur une localisation au hasard, armure ignorée`;
    }
    return { total, absorbes, pm, pv, detail, remarques };
}

// ---- Les PM à zéro -------------------------------------------------------------------------

/** Les PM après la frappe : jamais sous 0. */
export const pmApres = (pm: number, perdus: number) => Math.max(0, Math.trunc(pm) - Math.max(0, Math.trunc(perdus)));

/** Ce qu'il advient de qui tombe à 0 PM (p. 368 ; page corrigée le 05/12, § 319 : elle disait 369). */
export function aZeroPointDeMagie(corporel: boolean): string {
    return corporel
        ? 'réduit à 0 point de magie : vulnérable à la possession, si tel est le but de l’esprit, sinon inconscient jusqu’à ce qu’il récupère 1 point de magie (p. 368).'
        : 'réduit à 0 point de magie : un chaman peut le contrôler ; sinon il bat en retraite vers le monde des Esprits. Son vainqueur peut l’obliger à lui enseigner un sort qu’il connaît (p. 368).';
}

// ---- Frapper un esprit avec une arme ou un sort (p. 369) ------------------------------------
//
// Registre § 316, T1 (04/12/2026, David : « Continue Runequest », puis « commence T1 »). Un être
// corporel peut attaquer un esprit engagé dans un combat spirituel avec des armes enchantées et
// des sorts ; « la perte de points de magie causée par les armes physiques dépend de leur nature
// magique ». L'armure spirituelle n'y compte pas (David, Q4, 04/12).

export type NatureContreUnEsprit = 'arme-enchantee' | 'sort-augmente' | 'sort-offensif' | 'sans-effet';

export const NATURES_CONTRE_UN_ESPRIT: Record<NatureContreUnEsprit, { libelle: string; regle: string }> = {
    'arme-enchantee': {
        libelle: 'Arme enchantée',
        regle: 'Fer enchanté ou autre métal runique : ses dégâts normaux, sans le bonus de FOR+TAI (p. 369).',
    },
    'sort-augmente': {
        libelle: 'Sort qui augmente les dégâts',
        regle: 'Magie runique comme Arme de vérité : l’esprit ne perd que le bonus accordé par le sort — 1D8+1 sur une épée large (p. 369).',
    },
    'sort-offensif': {
        libelle: 'Sort offensif',
        regle: 'Un sort qui cause des dégâts, comme Disruption ou Éclair, blesse l’esprit (p. 369).',
    },
    'sans-effet': {
        libelle: 'Bonus magique ou métal non enchanté',
        regle: 'Vivelame, Lame de feu et les bonus magiques temporaires n’affectent pas la plupart des esprits, pas plus que le fer ordinaire (p. 369).',
    },
};

export interface FormuleContreUnEsprit {
    /** Les dés à lancer ; vides quand l'attaque ne blesse pas l'esprit. */
    termes: Terme[];
    /** « 1D8+1 », ou « — ». */
    texte: string;
    /** D'où vient la formule, page comprise. */
    explication: string;
}

/**
 * Ce qui se lance contre l'esprit, selon la nature de l'attaque.
 * - `arme` : les dégâts de l'arme **sans** le bonus de FOR+TAI (l'appelant le retire, comme
 *   `retirerLeBonusCompris`) ; ils servent à l'arme enchantée, et au sort qui augmente quand
 *   aucun bonus n'est saisi (Arme de vérité double les dés de l'arme : le bonus vaut l'arme).
 * - `sort` : les dégâts du sort offensif, ou le bonus du sort qui augmente.
 */
export function formuleContreUnEsprit(nature: NatureContreUnEsprit, o: { arme?: Terme[]; sort?: Terme[] }): FormuleContreUnEsprit {
    const regle = NATURES_CONTRE_UN_ESPRIT[nature].regle;
    const vide = (explication: string): FormuleContreUnEsprit => ({ termes: [], texte: '—', explication });
    const rendre = (termes: Terme[], origine: string): FormuleContreUnEsprit => {
        const t = regrouper(termes);
        return { termes: t, texte: ecrireLesDegats(t), explication: `${origine} ${regle}` };
    };
    const arme = o.arme?.length ? o.arme : undefined;
    const sort = o.sort?.length ? o.sort : undefined;
    switch (nature) {
        case 'sans-effet': return vide(regle);
        case 'arme-enchantee':
            return arme ? rendre(arme, 'Dégâts de l’arme.') : vide(`Dégâts de l’arme introuvables. ${regle}`);
        case 'sort-augmente':
            if (sort) return rendre(sort, 'Bonus du sort.');
            return arme ? rendre(arme, 'Bonus du sort égal aux dégâts de l’arme.') : vide(`Saisir le bonus du sort. ${regle}`);
        case 'sort-offensif':
            return sort ? rendre(sort, 'Dégâts du sort.') : vide(`Saisir les dégâts du sort. ${regle}`);
    }
}

/**
 * Les PM que l'esprit perd : les dégâts lancés, entiers. Ni armure spirituelle (Q4), ni corps :
 * l'esprit n'a ni PV ni localisations. Exemple du livre : une épée en fer enchanté qui cause 7
 * points fait passer un esprit de 18 à 11 PM (p. 370).
 */
export function pmPerdusContreUnEsprit(nature: NatureContreUnEsprit, degats: number): { pm: number; explication: string } {
    if (nature === 'sans-effet') return { pm: 0, explication: NATURES_CONTRE_UN_ESPRIT[nature].regle };
    const pm = Math.max(0, Math.trunc(Number.isFinite(degats) ? degats : 0));
    return { pm, explication: `${pm} PM perdus, sans armure spirituelle (p. 369).` };
}

// ---- Le butin : un sort de l'esprit vaincu (p. 368) ------------------------------------------

/** Les sorts d'un esprit, saisis à son apparition : une ligne, une virgule ou un point-virgule les sépare. */
export function lireLesSorts(texte: unknown): string[] {
    if (typeof texte !== 'string') return [];
    const vus = new Set<string>();
    return texte.split(/[\n,;]+/).map(s => s.trim().replace(/\s+/g, ' ')).filter(s => {
        const cle = s.toLocaleLowerCase('fr');
        if (!s || vus.has(cle)) return false;
        vus.add(cle);
        return true;
    });
}

/** Le nom du sort sans ses points : « Soins 2 » → « soins ». */
const nomDuSort = (s: string) => s.replace(/\s*\(.*\)\s*$/, '').replace(/\s+\d+\s*$/, '').trim().toLocaleLowerCase('fr');

export interface SortAjoute {
    /** Le texte de la Magie spirituelle, la ligne ajoutée à la fin. */
    texte: string;
    ligne: string;
    /** Le personnage connaissait déjà un sort du même nom : les deux lignes restent, la meneuse tranche. */
    dejaConnu?: string;
}

/**
 * Ajoute le sort appris à la Magie spirituelle du vainqueur, **sans rien effacer** : la fiche le
 * range en texte libre, que le joueur écrit aussi. Un sort variable garde tous ses points (« Soins
 * 2 ») : « le personnage prend possession de la totalité des points que celui-ci possède dans ce
 * sort » (p. 368).
 */
export function ajouterUnSort(texte: unknown, sort: string, depuis?: string): SortAjoute {
    const avant = typeof texte === 'string' ? texte.replace(/\s+$/, '') : '';
    const propre = sort.trim().replace(/\s+/g, ' ');
    const ligne = depuis?.trim() ? `${propre} (appris de ${depuis.trim()})` : propre;
    const nom = nomDuSort(propre);
    const dejaConnu = avant ? lireLesSorts(avant).find(s => nomDuSort(s) === nom) : undefined;
    return { texte: avant ? `${avant}\n${ligne}` : ligne, ligne, ...(dejaConnu ? { dejaConnu } : {}) };
}

// ---- Les échecs critiques (p. 370) -----------------------------------------------------------

/** Ce que GM-OS applique d'un effet ; le reste se dit, la meneuse le joue. */
export type EffetDeLEchec =
    | { genre: 'pm'; formule: string }
    | { genre: 'pv'; formule: string }
    | { genre: 'ses-propres-degats' }
    | { genre: 'competence-moitie'; rounds: number }
    | { genre: 'fin-du-combat' };

interface LigneDeLaTable { de: number; a: number; texte: string; effet?: EffetDeLEchec }

/** La table « Échecs critiques en combat spirituel », p. 370, recopiée de l'image. */
export const ECHECS_CRITIQUES_SPIRITUELS: readonly LigneDeLaTable[] = [
    { de: 1, a: 15, texte: 'Le combattant confond les niveaux de réalité. Il perd toutes ses actions au prochain round.' },
    { de: 16, a: 30, texte: 'Le combattant commence à rêver. Il perd ses deux prochains rounds de mêlée à attaquer des ennemis imaginaires.' },
    { de: 31, a: 45, texte: 'Le combattant confond sa cible avec lui-même. Il s’inflige ses propres dégâts de combat spirituel.', effet: { genre: 'ses-propres-degats' } },
    { de: 46, a: 60, texte: 'Le combattant hallucine. S’il est désincarné, il peut attaquer toute cible assez proche, désignée au hasard. Dans le monde du Milieu, il perd ses 1D3 prochains rounds de mêlée à négocier avec un ennemi imaginaire.' },
    { de: 61, a: 75, texte: 'Le combattant disperse ses énergies. Il perd 1D6 points de magie.', effet: { genre: 'pm', formule: '1D6' } },
    { de: 76, a: 79, texte: 'Le combattant commence à pleurer sans pouvoir se contrôler, ce qui brouille sa vision. La valeur de sa compétence de Combat spirituel est réduite de moitié pendant les deux prochains rounds de mêlée.', effet: { genre: 'competence-moitie', rounds: 2 } },
    { de: 80, a: 89, texte: 'Les énergies déployées dans le combat spirituel traversent le voile. Le combattant perd 1D3 points de vie dans une localisation déterminée au hasard.', effet: { genre: 'pv', formule: '1D3' } },
    { de: 90, a: 90, texte: 'Un objet magique (choisi aléatoirement) est endommagé au-delà de toute réparation à cause du déversement d’énergies magiques.' },
    { de: 91, a: 95, texte: 'Les énergies affectent les sens du combattant.' },
    { de: 96, a: 98, texte: 'Le corps du combattant est séparé de son esprit. Il se désincarne et ne peut voir ses deux parties réunies qu’après un Voyage spirituel réussi ou l’intervention d’un chaman. La meneuse doit déterminer les effets physiques d’une trop longue désincarnation.' },
    { de: 99, a: 100, texte: 'Le combattant perd tout espoir et croit que la seule issue possible est de se rendre. Le combat spirituel s’achève.', effet: { genre: 'fin-du-combat' } },
];

/** Le 1D6 de la ligne 91-95. */
const SENS: Record<number, string> = {
    1: 'ses jambes deviennent flasques et il tombe',
    2: 'ses bras deviennent mous et il lâche tout ce qu’il tient',
    3: 'le combattant perd le contrôle de sa vessie',
    4: 'le combattant perd le contrôle de sa vessie',
    5: 'le combattant perd le contrôle de ses intestins',
    6: 'le combattant sombre dans l’inconscience (il conserve ses points de magie restants)',
};

export interface EchecCritiqueTire {
    de: number;
    plage: string;
    texte: string;
    effet?: EffetDeLEchec;
}

const plageDe = (l: LigneDeLaTable) => (l.de === l.a ? String(l.de) : `${l.de}-${l.a === 100 ? '00' : l.a}`);

/**
 * Tire sur la table p. 370. Un **chaman** qui tombe sur 96-98 « relance deux fois les dés » :
 * les deux tirages s'ajoutent, et un nouveau 96-98 se relance encore (trois niveaux au plus,
 * le livre ne dit pas de limite).
 */
export function echecCritiqueSpirituel(premier: number, o: { chaman: boolean }, de: (faces: number) => number, profondeur = 0): EchecCritiqueTire[] {
    const d = Math.min(100, Math.max(1, Math.trunc(premier)));
    const ligne = ECHECS_CRITIQUES_SPIRITUELS.find(l => d >= l.de && d <= l.a)!;
    if (ligne.de === 96 && o.chaman && profondeur < 3) {
        return [
            { de: d, plage: plageDe(ligne), texte: 'Chaman : le corps ne se sépare pas de l’esprit, on relance deux fois les dés.' },
            ...echecCritiqueSpirituel(de(100), o, de, profondeur + 1),
            ...echecCritiqueSpirituel(de(100), o, de, profondeur + 1),
        ];
    }
    if (ligne.de === 91) {
        const d6 = de(6);
        return [{ de: d, plage: plageDe(ligne), texte: `${ligne.texte} 1D6 = ${d6} : ${SENS[d6] ?? SENS[1]}.` }];
    }
    return [{ de: d, plage: plageDe(ligne), texte: ligne.texte, ...(ligne.effet ? { effet: ligne.effet } : {}) }];
}

/** Lance la formule d'un effet chiffré (« 1D6 », « 1D3 »). */
export function lancerLEffet(formule: string, de: (faces: number) => number): number {
    return lancer(lireLesDegats(formule) ?? [], de).valeur;
}
