import { describe, expect, it } from 'vitest';
import { CORPUS_RANGES, familleDuJeu, formeDuCorpus } from './familleDuJeu';
import { estUneFamille, resoudreLInstrument } from './familles';

/**
 * § 331, T10 avancée avec T5 (David, 07/12 : « Table jeu → famille aussi »).
 * Les corpus de `docs/systems/`, relevés le 07/12/2026 — liste écrite ici plutôt
 * que lue sur le disque : pas de `node:fs` dans les essais du rendu.
 */
const CORPUS_DU_DEPOT = ['2d20', 'alien', 'argyropee', 'barbarian', 'blade-runner', 'brp-srd', 'coc', 'crime',
    'cthulhu hack', 'degenesis', 'delta-green', 'dune', 'nephilim', 'noc', 'pendragon', 'penombre',
    'reves de dragons', 'runequest', 'shadowrun-anarchy', 'srd-yze', 'star-trek', 'symbaroum', 'torg',
    'traveller', 'vampire'];
const NEUTRES = ['2d20', 'brp-srd', 'srd-yze'];

describe('la famille du jeu actif', () => {
    it('chaque jeu du dépôt a sa famille, sauf les socles génériques', () => {
        for (const corpus of CORPUS_DU_DEPOT) {
            const famille = familleDuJeu(corpus);
            if (NEUTRES.includes(corpus)) expect(famille, corpus).toBeNull();
            else expect(estUneFamille(famille), corpus).toBe(true);
        }
        expect(CORPUS_RANGES).toHaveLength(CORPUS_DU_DEPOT.length - NEUTRES.length);
    });

    it('les trois prototypes de T5', () => {
        expect(familleDuJeu('alien')).toBe('terminal');
        expect(familleDuJeu('crime')).toBe('gousset');
        expect(familleDuJeu('star-trek')).toBe('console');
    });

    it('un corpus écrit avec espaces, majuscules ou accents se reconnaît', () => {
        expect(formeDuCorpus('Rêves de Dragons')).toBe('reves-de-dragons');
        expect(familleDuJeu('Cthulhu Hack')).toBe('mecanique-moderne');
        expect(familleDuJeu('reves de dragons')).toBe('astrolabe');
    });

    it('un jeu inconnu, ou pas de campagne : le neutre', () => {
        expect(familleDuJeu('generic')).toBeNull();
        expect(familleDuJeu(null)).toBeNull();
        expect(resoudreLInstrument({ familleDuJeu: familleDuJeu('within'), theme: 'modern' }).famille).toBe('neutre');
    });
});
