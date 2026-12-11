import { describe, it, expect } from 'vitest';
import { identiteDuPersonnage } from './identiteDuPersonnage';
import type { GameDriver } from '../../types/drivers';

/**
 * **L'image d'un personnage prend le style de SON jeu** — David, 2026-12-11 :
 * « l'identité visuelle ajoutée est celle du pilote actif et pas celle du
 * pilote du personnage ».
 */

const pilotes = [
    { id: 'br', name: 'Blade Runner', identiteVisuelle: { style: 'neo-noir' } },
    { id: 'dune', name: 'Dune', templateId: 'fiche-dune', identiteVisuelle: { style: 'desert epic' } },
] as unknown as GameDriver[];

const campagnes = [
    { id: 'anges', system: 'br', identiteVisuelle: { style: 'Los Angeles 2037', mode: 'complete' as const } },
    { id: 'arrakis', system: 'dune', identiteVisuelle: { style: 'Arrakeen', mode: 'complete' as const } },
];

describe('identiteDuPersonnage', () => {
    it('un personnage de Dune garde le style de Dune quand une campagne Blade Runner est ouverte', () => {
        expect(identiteDuPersonnage({ systemId: 'dune', campaignId: null }, campagnes, pilotes, 'anges')?.style)
            .toBe('desert epic');
    });

    it('sa propre campagne complète le style de son jeu', () => {
        expect(identiteDuPersonnage({ systemId: 'dune', campaignId: 'arrakis' }, campagnes, pilotes, 'anges')?.style)
            .toBe('desert epic. Arrakeen');
    });

    it('une campagne d’un autre jeu ne déteint jamais, même rattachée par erreur', () => {
        expect(identiteDuPersonnage({ systemId: 'dune', campaignId: 'anges' }, campagnes, pilotes, 'anges')?.style)
            .toBe('desert epic');
    });

    it('sans campagne à lui, la campagne ouverte s’applique si elle est de son jeu', () => {
        expect(identiteDuPersonnage({ systemId: 'br', campaignId: null }, campagnes, pilotes, 'anges')?.style)
            .toBe('neo-noir. Los Angeles 2037');
    });

    it('un personnage d’avant `systemId` est retrouvé par son gabarit', () => {
        expect(identiteDuPersonnage({ templateId: 'fiche-dune', campaignId: null }, campagnes, pilotes, 'anges')?.style)
            .toBe('desert epic');
    });
});
