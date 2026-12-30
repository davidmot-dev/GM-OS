import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: vi.fn() }));
vi.mock('../../logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../../../voice/useVoiceStore', () => ({
    useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) },
}));

import PanneauDeJet from './PanneauDeJet';
import { useCombatStore } from '../../../combat/useCombatStore';
import { annoncerQuiEstAuSol } from '../../../combat/ficheDesCombattants';
import { caviarderPourLesJoueurs } from '../../../remote/logic/caviardageDesJoueurs';
import { useSessionOSStore } from '../../useSessionOSStore';
import type { Combatant } from '../../../combat/types';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';

/**
 * **Au sol, depuis la fiche du personnage** — § 317, suite du 05/12/2026 (David : « oui, fais-le pour
 * la fiche du personnage »). Le jet d'un personnage au plateau de Combat-OS lit lui-même s'il est au
 * sol (÷ 2 à l'attaque) et si la cible de sa carte l'est (+40 %), p. 147. Hors du plateau, rien.
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal',
    seuil: [{ id: 'aptitude', label: 'Aptitude', sectionId: 'armes' }],
    reserve: { base: 1, max: 1, faces: 100 },
    runequest: {
        caracteristiques: ['con'], localisations: { poitrine: 'pv_poitrine' },
        armes: [{ score: 'arme1', nom: 'arme1_nom', degats: 'arme1_degats', genre: 'melee' }],
        bonusAuxDegats: 'bonus_degats', con: 'con',
    },
};
const DICE = { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' } as unknown as DiceConfig;
const FICHE = {
    id: 'tpl-rq', name: 'RuneQuest', emoji: '🏺',
    sections: [{ id: 'armes', label: 'Armes', fields: [
        { id: 'arme1_nom', label: 'Arme 1 — nom', type: 'text' },
        { id: 'arme1', label: 'Arme de mêlée 1', type: 'number', libelleSur: 'arme1_nom' },
        { id: 'chant', label: 'Chant', type: 'number' },
    ] }],
} as unknown as SheetTemplate;
const SAINE = { arme1: 65, arme1_nom: 'Épée large', arme1_degats: '1D8+1', bonus_degats: '+1D4', con: 12, chant: 60,
    pv_jambe_gauche: 4, degats_jambe_gauche: 0 };
const AU_SOL = { ...SAINE, degats_jambe_gauche: 4 };

const PILOTE = {
    id: 'rq', name: 'RuneQuest', templateId: 'tpl-rq', dice: DICE,
    combat: { defaultHealthType: 'hp', statsToTrack: [], coupsLocalises: { mecanique: 'runequest', zones: {
        'jambe-gauche': { pv: 'pv_jambe_gauche', degats: 'degats_jambe_gauche' },
    } } },
};

const vasana = { id: 'cb-vasana', name: 'Vasana', isPlayer: true, sourcePlayerId: 'vasana', hp: 12, hpMax: 12, statuses: [],
    targetId: 'broo', sheetData: {} } as unknown as Combatant;
const broo = (degats: number) => ({ id: 'broo', name: 'Broo', isPlayer: false, hp: 12, hpMax: 12, statuses: [],
    sheetData: { pv_jambe_gauche: 5, degats_jambe_gauche: degats } }) as unknown as Combatant;

const session = useSessionOSStore.getState();
const combat = useCombatStore.getState();
beforeEach(() => {
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [PILOTE], customSheetTemplates: [], players: [], entities: [],
        campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }],
    } as never);
    useCombatStore.setState({ combatants: [vasana, broo(0)], currentTurnIdx: 0, round: 3 });
});
afterEach(() => {
    cleanup();
    useCombatStore.setState(combat, true);
    useSessionOSStore.setState(session, true);
});

const preparer = (valeurs: Record<string, unknown>, personnageId = 'vasana') => {
    const p = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={valeurs} personnageId={personnageId} />).container;
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'arme1' } });
    return {
        auSol: () => p.querySelector('[data-au-sol]'),
        cibleAuSol: () => p.querySelector('[data-cible-au-sol]'),
        composition: () => p.querySelector('[data-composition-runequest]')!.textContent,
    };
};

describe('au sol, depuis la fiche du personnage (§ 317, p. 147)', () => {
    it('Vasana au sol, au plateau : son attaque à la moitié, la case « Parade » la rend', () => {
        const jet = preparer(AU_SOL);
        expect(jet.auSol()!.textContent).toContain('Vasana est au sol — jambe gauche hors d’usage (p. 147) : ses chances d’attaque sont divisées par deux.');
        expect(jet.composition()).toContain('Épée large 65 % puis ÷ 2 au sol = 33 %');
        fireEvent.click(screen.getByLabelText('Parade (pas de ÷ 2)'));
        expect(jet.composition()).not.toContain('÷ 2');
    });

    it('la cible de sa carte est au sol : +40 % (L4)', () => {
        useCombatStore.setState({ combatants: [vasana, broo(5)] });
        const jet = preparer(SAINE);
        expect(jet.auSol()).toBeNull();
        expect(jet.cibleAuSol()!.textContent).toBe('Cible au solBroo est au sol : +40 % pour qui l’attaque (p. 147).');
        expect(jet.composition()).toContain('Épée large 65 % + 40 cible au sol');
    });

    it('sur la tablette, la fiche de la cible n’arrive pas : le poste dit qu’elle est au sol (30/12/2026)', () => {
        const regle = PILOTE.combat.coupsLocalises as never;
        const annonces = annoncerQuiEstAuSol([vasana, broo(5)], regle);
        expect(annonces.map(c => c.auSol)).toEqual([undefined, true]);
        expect(annoncerQuiEstAuSol([broo(0)], regle)[0].auSol).toBeUndefined();
        useCombatStore.setState({ combatants: caviarderPourLesJoueurs({ combat: { combatants: annonces, currentTurnIdx: 0 } }).combat.combatants });
        const jet = preparer(SAINE);
        expect(useCombatStore.getState().combatants[1]).not.toHaveProperty('sheetData');
        expect(jet.composition()).toContain('Épée large 65 % + 40 cible au sol');
    });

    it('debout contre une cible debout : rien ne change', () => {
        const jet = preparer(SAINE);
        expect(jet.auSol()).toBeNull();
        expect(jet.cibleAuSol()).toBeNull();
        expect(jet.composition()).not.toContain('au sol');
    });

    it('hors du plateau, rien : aucun combat, même la jambe hors d’usage', () => {
        useCombatStore.setState({ combatants: [broo(5)] });
        const jet = preparer(AU_SOL);
        expect(jet.auSol()).toBeNull();
        expect(jet.cibleAuSol()).toBeNull();
        expect(jet.composition()).not.toContain('au sol');
    });
});
