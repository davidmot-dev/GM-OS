import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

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
import { useCombatSpirituelStore } from '../../../combat/useCombatSpirituelStore';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useJournalStore } from '../../../journal/useJournalStore';
import type { Combatant } from '../../../combat/types';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';

/**
 * **Frapper l'esprit sous le jet** — § 316, T5 (05/12/2026). Une arme enchantée ou un sort contre
 * un esprit : l'opposition au Combat spirituel de l'esprit (p. 369), les dégâts sans bonus de
 * FOR+TAI, la spéciale comptée (D1), le sort offensif non opposé (D2), et « Porter le coup » qui
 * n'offre plus les esprits (C1).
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
const VALEURS = { arme1: 65, arme1_nom: 'Épée large', arme1_degats: '1D8+1', bonus_degats: '+1D4', con: 12, chant: 60 };

const PILOTE = {
    id: 'rq', name: 'RuneQuest', templateId: 'tpl-rq', dice: DICE,
    combat: { defaultHealthType: 'hp', statsToTrack: [], combatSpirituel: {
        mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
        pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', sorts: 'sorts_spirituels',
    } },
};

let hasard: ReturnType<typeof vi.spyOn>;
const file: number[] = [];
const d100 = (n: number) => { const v = n % 100; file.push(Math.floor(v / 10) / 10 + 0.001, (v % 10) / 10 + 0.001); };
const de = (faces: number, n: number) => file.push((n - 1) / faces + 0.001);

const ombre = { id: 'ombre', name: 'Ombre', isPlayer: false, init: 12, faction: 'enemy', statuses: [], desincarne: true,
    sheetData: { pou: 18, cha: 12, points_de_magie: 18, pm_max: 18, combat_spirituel: 50, degats_spirituels: '1D6+1' } } as unknown as Combatant;
const broo = { id: 'broo', name: 'Broo', isPlayer: false, hp: 12, hpMax: 12, statuses: [], sheetData: { pv_poitrine: 5, con: 11 } } as unknown as Combatant;
const vasana = { id: 'vasana', name: 'Vasana', isPlayer: true, hp: 12, hpMax: 12, statuses: [], targetId: 'ombre', sheetData: {} } as unknown as Combatant;

const session = useSessionOSStore.getState();
const combat = useCombatStore.getState();
const journal = useJournalStore.getState().addEvent;
const consigne = vi.fn();
beforeEach(() => {
    file.length = 0;
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [PILOTE], customSheetTemplates: [], players: [], entities: [],
        campaigns: [{ id: 'c', name: 'RQ', system: 'rq' }],
    } as never);
    useCombatStore.setState({ combatants: [vasana, broo, ombre], currentTurnIdx: 0, round: 3 });
    useCombatSpirituelStore.getState().clore();
    consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
});
afterEach(() => {
    cleanup();
    hasard.mockRestore();
    useCombatStore.setState(combat, true);
    useSessionOSStore.setState(session, true);
    useJournalStore.setState({ addEvent: journal } as never);
});

const lancer = (aptitude: string, d: number) => {
    const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={VALEURS} />).container;
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: aptitude } });
    file.length = 0; d100(d);
    fireEvent.click(screen.getByText('Lancer', { exact: true }));
    return panneau;
};
const bloc = (p: HTMLElement) => p.querySelector('[data-frapper-l-esprit]') as HTMLElement | null;
const pmDeLOmbre = () => useCombatStore.getState().combatants.find(c => c.id === 'ombre')!.sheetData?.points_de_magie;
const deLEsprit = (n: number) => fireEvent.change(screen.getByLabelText('D100 de l’esprit'), { target: { value: String(n) } });
const frapper = () => screen.getByText('Frapper l’esprit', { selector: 'button' }) as HTMLButtonElement;

describe('frapper l’esprit sous le jet (§ 316)', () => {
    it('arme enchantée : l’opposition au CS de l’esprit, les dégâts sans bonus, 7 points font passer de 18 à 11 PM (C2, C3, C7, exemple p. 370)', () => {
        const p = lancer('arme1', 40);
        expect(bloc(p)).not.toBeNull();
        expect((screen.getByLabelText('Esprit frappé') as HTMLSelectElement).selectedOptions[0].textContent).toBe('Ombre — CS 50 % · PM 18/18');
        expect(bloc(p)!.textContent).toContain('Combat spirituel de l’esprit : 50 %');
        expect(bloc(p)!.querySelector('[data-formule-esprit]')).toBeNull();
        deLEsprit(64);
        expect(bloc(p)!.querySelector('[data-issue-esprit]')?.textContent).toContain('L’attaque passe.');
        expect(bloc(p)!.querySelector('[data-formule-esprit]')?.textContent).toBe('1D8+1');
        file.length = 0; de(8, 6);
        fireEvent.click(screen.getByText('Lancer les dégâts', { selector: '[data-frapper-l-esprit] button' }));
        expect((screen.getByLabelText('PM retirés à l’esprit') as HTMLInputElement).value).toBe('7');
        fireEvent.click(frapper());
        expect(pmDeLOmbre()).toBe(11);
        expect(bloc(p)!.querySelector('[data-frappe-esprit]')?.textContent).toBe('PM de Ombre : 18 → 11. Consigné au journal (RA de l’attaquant).');
        expect(consigne.mock.calls.map(c => `${c[0]?.title} ${c[0]?.content}`).join(' ')).toContain('Vasana frappe Ombre');
    });

    it('une spéciale compte contre l’esprit, toujours sans bonus : empalement, 2D8+2 (D1)', () => {
        const p = lancer('arme1', 9);
        deLEsprit(64);
        expect(bloc(p)!.querySelector('[data-formule-esprit]')?.textContent).toBe('2D8+2');
        expect(bloc(p)!.textContent).not.toContain('1D4');
    });

    it('l’esprit l’emporte à l’opposition : il n’est pas touché, rien à frapper', () => {
        const p = lancer('arme1', 40);
        deLEsprit(2);
        expect(bloc(p)!.querySelector('[data-issue-esprit]')?.textContent).toContain('l’esprit n’est pas touché');
        expect(screen.queryByLabelText('PM retirés à l’esprit')).toBeNull();
        expect(frapper().disabled).toBe(true);
    });

    it('métal non enchanté ou bonus temporaire : aucun PM, et la raison (C5)', () => {
        const p = lancer('arme1', 40);
        fireEvent.change(screen.getByLabelText('Nature de l’attaque'), { target: { value: 'sans-effet' } });
        expect(bloc(p)!.querySelector('[data-regle-esprit]')?.textContent).toContain('n’affectent pas la plupart des esprits');
        expect(frapper().disabled).toBe(true);
    });

    it('sort qui augmente : seul le bonus du sort compte (C4)', () => {
        const p = lancer('arme1', 40);
        fireEvent.change(screen.getByLabelText('Nature de l’attaque'), { target: { value: 'sort-augmente' } });
        deLEsprit(64);
        fireEvent.change(screen.getByLabelText('Dégâts du sort'), { target: { value: '1D6' } });
        expect(bloc(p)!.querySelector('[data-formule-esprit]')?.textContent).toBe('1D6');
    });

    it('sort offensif : pas d’opposition (D2) ; à 0 PM l’esprit bat en retraite, vaincu par celui qui frappe (C6, C8)', () => {
        const p = lancer('chant', 30);
        expect((screen.getByLabelText('Nature de l’attaque') as HTMLSelectElement).value).toBe('sort-offensif');
        expect(screen.queryByLabelText('D100 de l’esprit')).toBeNull();
        expect(bloc(p)!.querySelector('[data-sans-opposition]')).not.toBeNull();
        fireEvent.change(screen.getByLabelText('Dégâts du sort'), { target: { value: '3D6' } });
        expect(bloc(p)!.querySelector('[data-formule-esprit]')?.textContent).toBe('3D6');
        fireEvent.change(screen.getByLabelText('PM retirés à l’esprit'), { target: { value: '25' } });
        fireEvent.click(frapper());
        expect(pmDeLOmbre()).toBe(0);
        expect(bloc(p)!.querySelector('[data-zero-pm-esprit]')?.textContent).toContain('Vaincu par Vasana');
        expect(useCombatSpirituelStore.getState().vaincus.ombre).toEqual({ par: 'vasana' });
    });

    it('« Porter le coup » n’offre plus les esprits et renvoie au bloc (C1)', () => {
        lancer('arme1', 40);
        file.length = 0; de(20, 13);
        fireEvent.click(screen.getByText('Localiser le coup (1D20)'));
        const cibles = [...(screen.getByLabelText('Cible du coup') as HTMLSelectElement).options].map(o => o.textContent);
        expect(cibles).toEqual(['— choisir —', 'Vasana', 'Broo']);
        // La cible du tour était l'esprit : le coup ne la reprend pas.
        expect((screen.getByLabelText('Cible du coup') as HTMLSelectElement).value).toBe('');
        expect(document.querySelector('[data-esprit-sans-zone]')?.textContent).toBe('Un esprit n’a pas de localisation : le frapper ci-dessus.');
    });

    it('sans esprit au plateau, le bloc ne paraît pas', () => {
        useCombatStore.setState({ combatants: [vasana, broo] });
        const p = lancer('arme1', 40);
        expect(bloc(p)).toBeNull();
        expect(document.querySelector('[data-esprit-sans-zone]')).toBeNull();
    });
});
