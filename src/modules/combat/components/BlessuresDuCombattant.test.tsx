import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import type { Combatant } from '../types';

/**
 * **Les blessures qui durent, sur la carte** (§ 317, T5) : les états et leur raison, le décompte de
 * l'hémorragie et « Hémorragie arrêtée », le bandeau de la mort annoncée avec Mort et Écarter.
 */

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string) => cle, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../../session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../../voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));

const { default: BlessuresDuCombattant } = await import('./BlessuresDuCombattant');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');
const { useCombatStore } = await import('../useCombatStore');
const { useJournalStore } = await import('../../journal/useJournalStore');
const { useBlessuresDeRuneQuestStore } = await import('../useBlessuresDeRuneQuestStore');

const RQ = {
    id: 'rq', name: 'RuneQuest', templateId: 'tpl-rq',
    combat: {
        defaultHealthType: 'hp', initiativeFormula: 'ra_dex + ra_tai',
        statsToTrack: [{ fieldId: 'points_de_vie', label: 'Points de vie', isMainHP: true }],
        coupsLocalises: { mecanique: 'runequest', zones: {
            'jambe-gauche': { pv: 'pv_jambe_gauche', degats: 'degats_jambe_gauche' },
            poitrine: { pv: 'pv_poitrine', degats: 'degats_poitrine' },
            tete: { pv: 'pv_tete', degats: 'degats_tete' },
        } },
    },
};
const SAIN = { points_de_vie: 12, pv_jambe_gauche: 5, degats_jambe_gauche: 0, pv_poitrine: 6, degats_poitrine: 0, pv_tete: 5, degats_tete: 0 };
const vishi = { id: 'cb-vishi', name: 'Vishi', init: 0, isPlayer: true, sourcePlayerId: 'vishi', hp: 12, hpMax: 12, statuses: [] } as unknown as Combatant;

const consigne = vi.fn();
const journal = useJournalStore.getState().addEvent;
const carte = (valeurs: Record<string, unknown>) => render(<BlessuresDuCombattant combatant={vishi} valeurs={{ ...SAIN, ...valeurs }} />);
const blessures = () => useBlessuresDeRuneQuestStore.getState().parCombattant.vishi;

beforeEach(() => {
    useSessionOSStore.setState({ activeCampaignId: 'c', customGameDrivers: [RQ], campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }] } as never);
    useCombatStore.setState({ round: 14, combatants: [vishi], sceneId: null } as never);
    useBlessuresDeRuneQuestStore.setState({ parCombattant: {} });
    consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
});
afterEach(() => { cleanup(); useJournalStore.setState({ addEvent: journal } as never); vi.restoreAllMocks(); });

describe('les états (C7)', () => {
    it('un combattant sain : rien sur la carte', () => {
        const { container } = carte({});
        expect(container.querySelector('[data-blessures-qui-durent]')).toBeNull();
    });

    it('la poitrine et la jambe hors d’usage : « Ne peut agir » et « Au sol », chacun avec sa raison', () => {
        carte({ degats_poitrine: 6, degats_jambe_gauche: 5 });
        expect(screen.getByText('Ne peut agir').closest('[data-etat-de-blessure]')?.textContent)
            .toBe('Ne peut agirpoitrine hors d’usage : ni agir ni se soigner (p. 148)');
        expect(screen.getByText('Au sol').closest('[data-etat-de-blessure]')?.textContent).toBe('Au soljambe gauche hors d’usage (p. 147)');
    });

    it('un membre au double en un seul coup : neutralisé', () => {
        useBlessuresDeRuneQuestStore.setState({ parCombattant: { vishi: { hemorragies: [], atteintes: [{ zone: 'jambe-gauche', atteinte: 'double' }] } } });
        carte({ degats_jambe_gauche: 10 });
        expect(screen.getByText('Neutralisé, en état de choc')).toBeTruthy();
    });
});

describe('l’hémorragie (C1, C4)', () => {
    beforeEach(() => useBlessuresDeRuneQuestStore.setState({ parCombattant: { vishi: {
        hemorragies: [{ zone: 'poitrine', debut: 2, duree: 50 }], atteintes: [] } } }));

    it('dit les rounds qui restent', () => {
        carte({ degats_poitrine: 6 });
        expect(screen.getByText('meurt dans 38 rounds sans soin')).toBeTruthy();
    });

    it('« Hémorragie arrêtée » l’arrête au round en cours, et le journal le dit', () => {
        carte({ degats_poitrine: 6 });
        fireEvent.click(screen.getByText('Hémorragie arrêtée'));
        expect(blessures().hemorragies).toEqual([{ zone: 'poitrine', debut: 2, duree: 50, arretee: true, arreteeAuRound: 14 }]);
        expect(screen.getByText('Hémorragie — poitrine : arrêtée au round 14')).toBeTruthy();
        expect(screen.queryByText('Hémorragie arrêtée')).toBeNull();
        expect(consigne).toHaveBeenCalledWith(expect.objectContaining({ title: 'Vishi — hémorragie arrêtée',
            content: expect.stringMatching(/poitrine.*round 14.*\(p\. 149\)/) }));
    });
});

describe('la mort annoncée (C5, Q2)', () => {
    const RAISON = '0 PV au total à la fin du round : mort, sauf soin qui le ramène au-dessus de 0 (p. 146-147)';
    beforeEach(() => useBlessuresDeRuneQuestStore.setState({ parCombattant: { vishi: { hemorragies: [], atteintes: [], mortAnnoncee: RAISON } } }));

    it('un bandeau, sans rien poser', () => {
        carte({ points_de_vie: 0 });
        expect(screen.getByRole('alert').textContent).toContain(`Mort annoncée — ${RAISON}`);
        expect(useCombatStore.getState().combatants[0].statuses).toEqual([]);
    });

    it('« Mort » pose le statut de la carte, retire le bandeau et le consigne', () => {
        carte({ points_de_vie: 0 });
        fireEvent.click(screen.getByText('Mort'));
        expect(useCombatStore.getState().combatants[0].statuses).toMatchObject([{ name: 'dead', icon: '💀', duration: 0 }]);
        expect(blessures().mortAnnoncee).toBeUndefined();
        expect(screen.queryByRole('alert')).toBeNull();
        expect(consigne).toHaveBeenCalledWith(expect.objectContaining({ title: 'Vishi — mort', content: `${RAISON} — confirmé par le meneur.` }));
    });

    it('« Écarter » retire l’annonce sans rien poser', () => {
        carte({ points_de_vie: 1 });
        fireEvent.click(screen.getByText('Écarter'));
        expect(blessures().mortAnnoncee).toBeUndefined();
        expect(useCombatStore.getState().combatants[0].statuses).toEqual([]);
    });
});
