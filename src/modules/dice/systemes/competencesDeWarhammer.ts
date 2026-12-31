/**
 * **Les Compétences du livre, par leur nom** — 31/12/2026, tâche T9 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (critère C6).
 *
 * La feuille de personnage a treize lignes libres, « Compétences groupées et avancées » : le joueur y
 * écrit « Projectiles (Arc) » ou « Savoir (Loi) ». Sa Caractéristique, et si elle est Avancée, se lisent
 * alors sur ce nom. Liste p. 118, Caractéristiques p. 118 à 133 (pages **imprimées**, PDF = imprimée + 2).
 */
export const CODES_DES_CARACTERISTIQUES = ['CC', 'CT', 'F', 'E', 'I', 'Ag', 'Dex', 'Int', 'FM', 'Soc'] as const;
export type CodeDeCaracteristique = typeof CODES_DES_CARACTERISTIQUES[number];

const DE_BASE: Record<string, CodeDeCaracteristique> = {
    'Art': 'Dex', 'Athlétisme': 'Ag', 'Calme': 'FM', 'Charme': 'Soc', 'Chevaucher': 'Ag', 'Commandement': 'Soc',
    'Conduite d’attelage': 'Ag', 'Corps à corps': 'CC', 'Discrétion': 'Ag', 'Divertissement': 'Soc',
    'Emprise sur les animaux': 'FM', 'Escalade': 'F', 'Esquive': 'Ag', 'Intimidation': 'F', 'Intuition': 'I',
    'Marchandage': 'Soc', 'Orientation': 'I', 'Pari': 'Int', 'Perception': 'I', 'Ragot': 'Soc', 'Ramer': 'F',
    'Résistance': 'E', 'Résistance à l’alcool': 'E', 'Subornation': 'Soc', 'Survie en extérieur': 'Int',
};
const AVANCEES: Record<string, CodeDeCaracteristique> = {
    'Crochetage': 'Dex', 'Dressage': 'Int', 'Escamotage': 'Dex', 'Évaluation': 'Int', 'Focalisation': 'FM',
    'Guérison': 'Int', 'Langue': 'Int', 'Métier': 'Dex', 'Musicien': 'Dex', 'Natation': 'F', 'Piégeage': 'Dex',
    'Pistage': 'I', 'Prière': 'Soc', 'Projectiles': 'CT', 'Recherche': 'Int', 'Représentation': 'Ag',
    'Savoir': 'Int', 'Signes secrets': 'Int', 'Soin aux animaux': 'Int', 'Voile': 'Ag',
};

export interface CompetenceDuLivre {
    nom: string;
    caracteristique: CodeDeCaracteristique;
    avancee: boolean;
}

export const COMPETENCES_DU_LIVRE: readonly CompetenceDuLivre[] = [
    ...Object.entries(DE_BASE).map(([nom, caracteristique]) => ({ nom, caracteristique, avancee: false })),
    ...Object.entries(AVANCEES).map(([nom, caracteristique]) => ({ nom, caracteristique, avancee: true })),
];

/** Sans casse, sans accents, sans ponctuation : « Résistance à l'alcool » et « resistance a l’alcool » se valent. */
export const net = (texte: string) => texte.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Les plus longs d'abord : « Résistance à l'alcool » n'est pas « Résistance ».
const PAR_NOM = COMPETENCES_DU_LIVRE.map(c => ({ cle: net(c.nom), competence: c })).sort((a, b) => b.cle.length - a.cle.length);

/** « Projectiles (Arc) » → Projectiles, CT, Avancée. `null` : ce nom n'est pas dans le livre. */
export function competenceDuLivre(nom: unknown): CompetenceDuLivre | null {
    const lu = net(String(nom ?? ''));
    return PAR_NOM.find(({ cle }) => lu === cle || lu.startsWith(`${cle} `))?.competence ?? null;
}

/** La colonne « Caractéristique » d'une ligne : « Ag », « Ag 34 », « FM ». Un nombre seul n'en dit pas le nom. */
export function lireLeCodeDeCaracteristique(texte: unknown): CodeDeCaracteristique | null {
    const mot = net(String(texte ?? '')).split(' ').find(m => /^[a-z]+$/.test(m));
    return CODES_DES_CARACTERISTIQUES.find(c => c.toLowerCase() === mot) ?? null;
}
