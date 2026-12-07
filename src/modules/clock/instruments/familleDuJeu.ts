import type { FamilleDInstrument } from './familles';

/**
 * **La table jeu → famille** — chantier § 331, T10, avancée avec T5 à la demande
 * de David (07/12/2026 : « Table jeu → famille aussi »), pour que les dessins se
 * voient sans réglage.
 *
 * La clé est le **corpus** du jeu actif (`useCorpusDeLaCampagne`, le dossier de
 * `docs/systems/`), pas le nom du pilote ni son numéro de version : un pilote
 * réimporté ou renommé garde son corpus. Ni le pilote ni la campagne ne portent
 * la famille (décision du 07/12) : elle vit ici, dans l'application.
 *
 * Le regroupement est celui du dossier, § 3 bis, approuvé sur les planches.
 * Un jeu absent de la table — BRP, Within, les SRD, un jeu neuf — prend le neutre.
 */
const FAMILLE_PAR_CORPUS: Record<string, FamilleDInstrument> = {
    'alien': 'terminal',
    'blade-runner': 'terminal',
    'shadowrun-anarchy': 'terminal',
    'traveller': 'terminal',
    'delta-green': 'terminal',
    'star-trek': 'console',
    'coc': 'mecanique-moderne',
    'vampire': 'mecanique-moderne',
    'cthulhu-hack': 'mecanique-moderne',
    'degenesis': 'mecanique-moderne',
    'noc': 'mecanique-moderne',
    'torg': 'mecanique-moderne',
    'crime': 'gousset',
    'runequest': 'solaire',
    'barbarian': 'solaire',
    'dune': 'sablier',
    'symbaroum': 'sablier',
    'argyropee': 'sablier',
    'penombre': 'sablier',
    'nephilim': 'astrolabe',
    'pendragon': 'astrolabe',
    'reves-de-dragons': 'astrolabe',
};

/**
 * Un corpus s'écrit parfois avec des espaces (« reves de dragons »,
 * « cthulhu hack »), des majuscules ou des accents : on compare une forme
 * réduite, la même des deux côtés.
 */
export const formeDuCorpus = (corpus: string) => corpus
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** La famille d'un jeu, ou `null` : la résolution prendra alors le neutre. */
export function familleDuJeu(corpus: string | null | undefined): FamilleDInstrument | null {
    if (!corpus) return null;
    return FAMILLE_PAR_CORPUS[formeDuCorpus(corpus)] ?? null;
}

/** Les corpus rangés, pour les essais et l'écran de choix (T8). */
export const CORPUS_RANGES = Object.keys(FAMILLE_PAR_CORPUS);
