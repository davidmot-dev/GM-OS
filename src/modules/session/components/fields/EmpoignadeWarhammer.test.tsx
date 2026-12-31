import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { useCombatStore } from '../../../combat/useCombatStore';
import { changerLEmpetrement } from '../../../combat/changerLEmpetrement';
import { niveauDEmpetre } from '../../../combat/logic/empoignadeDeWarhammer';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useJournalStore } from '../../../journal/useJournalStore';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { GameDriver } from '../../../../types/drivers';

/**
 * **T13 — l'Empoignade, de la déclaration à ses suites** (01/01/2027). Critères C28 à C30 et C35 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`, sur les nombres de la maquette A : Force 35 + 10 contre 30 − 10,
 * dés 18 et 47, 8 Dégâts moins 3 d'Endurance.
 */
const nombre = (id: string, label: string) => ({ id, label, type: 'number' });
const FICHE = { id: 'tpl-wh', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [nombre('ag', 'Agilité'), nombre('cc', 'Capacité de Combat'), nombre('f', 'Force'), nombre('e', 'Endurance')] },
    { id: 'competences', label: 'Compétences', fields: [nombre('esquive', 'Esquive'), nombre('melee', 'Corps à corps')] },
    { id: 'combat', label: 'Combat', fields: [nombre('pb', 'Points de Blessure'), nombre('pa_jambe', 'PA'), nombre('arme', 'Arme'), nombre('degats', 'Dégâts')] },
] } as unknown as SheetTemplate;
const PILOTE = {
    id: 'wh', name: 'Warhammer', templateId: 'tpl-wh', version: '1', dice: { defaultDice: '1d100', logic: 'count-success', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
        reserve: { base: 1, max: 1, faces: 100 },
        warhammer: {
            caracteristiques: ['ag', 'cc', 'f', 'e'], saisie: 'augmentations',
            competences: { esquive: { caracteristique: 'ag' }, melee: { caracteristique: 'cc' } },
            combat: { corpsACorps: ['melee'], avantage: ['esquive'] },
        },
    },
    combat: {
        defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true, max: 'pb_max' }],
        blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f', armures: { jambeGauche: 'pa_jambe' }, armes: [{ nom: 'arme', degats: 'degats' }] },
    },
} as unknown as GameDriver;
const GRETA = { ag: 30, cc: 38, melee: 10, f: 35, e: 32, pb: 12, pb_max: 12, arme: 'Épée', degats: '+BF +4' };
const PILLARD = { ag: 30, cc: 35, melee: 5, f: 30, e: 30, pb: 12, pb_max: 12, pa_jambe: 2, arme: 'Hache', degats: '+BF +4' };

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState(), journal: useJournalStore.getState() };
const combat = () => useCombatStore.getState();
const un = (nom: string) => combat().combatants.find(c => c.name === nom)!;
const avantages = () => ['Greta', 'Pillard'].map(n => un(n).warhammer?.avantage ?? 0);
const empetres = () => ['Greta', 'Pillard'].map(n => niveauDEmpetre(un(n).statuses));
const pbDuPillard = () => (useSessionOSStore.getState().entities.find(e => e.id === 'pnj')!.sheetData as Record<string, unknown>).pb;
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`);
const bouton = (name: string | RegExp) => screen.getByRole('button', { name });
/** Le dé du personnage (deux d10), puis celui de l'adversaire. */
const lancer = (sien: number, autre: number) => {
    file.push(Math.floor((sien % 100) / 10) / 10 + 0.001, (sien % 10) / 10 + 0.001, (autre - 1) / 100 + 0.001);
    fireEvent.click(screen.getByText('Lancer', { exact: true }));
};
const dits = () => consigner.mock.calls.map(a => JSON.stringify(a)).join('\n');

beforeEach(() => {
    file.length = 0;
    consigner.mockClear();
    useSessionOSStore.setState({
        customGameDrivers: [PILOTE], customSheetTemplates: [FICHE], campaigns: [{ id: 'camp', system: 'wh' }], activeCampaignId: 'camp', scenes: [], sessions: [],
        players: [{ id: 'j', realName: 'J', characters: [
            { id: 'pj', name: 'Greta', campaignId: 'camp', hp: 12, maxHp: 12, sheetData: GRETA }, { id: 'pj2', name: 'Lothar', campaignId: 'camp', hp: 12, maxHp: 12, sheetData: { ...GRETA, cc: 35 } },
        ] }],
        entities: [{ id: 'pnj', type: 'npc', name: 'Pillard', campaignId: 'camp', hp: 12, maxHp: 12, status: 'alive', sheetData: PILLARD }],
    } as never);
    useJournalStore.setState({ addEvent: vi.fn() } as never);
    combat().reset();
    combat().addCombatant({ init: 3, statuses: [], faction: 'player', name: 'Greta', isPlayer: true, sourcePlayerId: 'pj', hp: 12, hpMax: 12 } as never);
    combat().addCombatant({ init: 2, statuses: [], faction: 'enemy', name: 'Pillard', isPlayer: false, sourceEntityId: 'pnj', hp: 12, hpMax: 12 } as never);
    combat().addCombatant({ init: 1, statuses: [], faction: 'player', name: 'Lothar', isPlayer: true, sourcePlayerId: 'pj2', hp: 12, hpMax: 12 } as never);
    // Après les combattants : leur identifiant se tire au hasard, un dé fixe leur donnerait le même.
    // Les États aussi : sans file, le hasard avance, sinon deux Empêtré porteraient le même identifiant.
    let n = 0;
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.3 + (n++ % 1000) / 10000);
});
afterEach(() => {
    cleanup(); hasard.mockRestore();
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true); useJournalStore.setState(depart.journal, true);
});

const monter = (props: Partial<React.ComponentProps<typeof PanneauDeJet>> = {}) =>
    render(<PanneauDeJet descripteur={PILOTE.jet!} dice={PILOTE.dice} template={FICHE} valeurs={GRETA} personnageId="pj" nomDuPersonnage="Greta" {...props} />);
const testDe = (champ: string) => fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
const viser = (nom: string) => fireEvent.change(screen.getByLabelText('Test opposé à'), { target: { value: `combat:${un(nom).id}` } });
/** Greta tient le Pillard, comme après la maquette : Avantage 1 contre 0, Pillard Empêtré. */
const empoignes = (greta = 1, pillard = 0) => {
    combat().empoigner(un('Greta').id, un('Pillard').id);
    changerLEmpetrement(un('Pillard').id, 1);
    combat().reglerLAvantage(un('Greta').id, greta); combat().reglerLAvantage(un('Pillard').id, pillard);
};

describe('se déclare avant le jet (C28)', () => {
    const declarer = () => { monter(); testDe('melee'); viser('Pillard'); fireEvent.click(bouton(/^Empoigner/)); };

    it('gagnée : aucun Dégât, les deux sont Empoignés, la cible est Empêtrée ; rien avant « Empoigner »', () => {
        declarer(); lancer(23, 61);
        expect(bloc('calcul-warhammer')).toBeNull();
        expect(bloc('empoignade-gagnee')!.textContent).toBe('EmpoignadeAucun Dégât.Greta et Pillard sont Empoignés.Pillard : Empêtré 0 → 1');
        expect([un('Greta').warhammer?.empoigneAvec, empetres(), avantages()]).toEqual([undefined, [0, 0], [0, 0]]);
        fireEvent.click(bouton('Empoigner'));
        expect([un('Greta').warhammer?.empoigneAvec, un('Pillard').warhammer?.empoigneAvec]).toEqual([un('Pillard').id, un('Greta').id]);
        expect([empetres(), avantages(), pbDuPillard()]).toEqual([[0, 1], [1, 0], 12]);
        expect(bloc('empoignade-gagnee')!.textContent).toContain('Empêtré 0 → 1');
        expect(dits()).toContain('Greta et Pillard sont Empoignés');
    });

    it('l’Avantage de la cible tombe, et un second État s’ajoute au premier', () => {
        combat().addStatus(un('Pillard').id, { name: 'Empêtré', icon: '', duration: 0 });
        combat().reglerLAvantage(un('Pillard').id, 2);
        declarer(); lancer(3, 90);
        fireEvent.click(bouton('Empoigner'));
        expect([empetres(), avantages()]).toEqual([[0, 2], [1, 0]]);
    });

    it('perdue, elle ne pose rien ; « Blesser » compte les Dégâts comme avant', () => {
        declarer(); lancer(90, 5);
        expect(bloc('empoignade-gagnee')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Empoigner' })).toBeNull();
        fireEvent.click(bouton(/^Blesser/)); lancer(23, 61);
        expect(bloc('empoignade-gagnee')).toBeNull();
        expect(bloc('calcul-warhammer')!.textContent).toContain('Épée');
    });

    it('un Critique garde sa Blessure critique, même sans Dégât (p. 159)', () => {
        declarer(); lancer(22, 61);
        expect(bloc('empoignade-gagnee')).not.toBeNull();
        expect(bouton('Tirer la Blessure critique')).toBeTruthy();
    });

    it('ne se propose ni hors du corps à corps, ni sans adversaire du plateau, ni à la tablette', () => {
        monter(); testDe('melee');
        expect(bloc('declarer-l-empoignade')).toBeNull();
        testDe('esquive'); viser('Pillard');
        expect(bloc('declarer-l-empoignade')).toBeNull();
        cleanup();
        monter({ pourLesJoueurs: true }); testDe('melee');
        expect(bloc('declarer-l-empoignade')).toBeNull();
    });
});

describe('au tour d’un Empoigné (C29)', () => {
    const forceContreForce = () => { monter(); fireEvent.click(bouton(/^Force contre Force/)); };

    it('oppose les Forces, Avantage et Empêtré comptés, puis fait mal sans armure', () => {
        empoignes(); monter();
        expect(bloc('empoignade-en-cours')!.textContent).toContain('Empoigné avec PillardAvantage 1 contre 0 · Pillard : Empêtré 1');
        fireEvent.click(bouton(/^Force contre Force.*35 \+ 10 = 45, contre 30 − 10 = 20/));
        expect(bloc('valeur-warhammer')!.textContent).toContain('45');
        expect(bloc('valeur-adverse')!.textContent).toContain('Pillard : 20');
        lancer(18, 47);
        expect(bloc('issue-warhammer')!.textContent).toContain('DR final 5');
        const suites = bloc('suites-de-la-force')!;
        expect(suites.textContent).toContain('Bonus de Force 3 + DR 5 = 8 Dégâts, jambe gauche (81), sans armure');
        expect(suites.textContent).toContain('8 − 3 d’Endurance = 5');
        expect((screen.getByRole('radio', { name: /^Se défaire/ }) as HTMLInputElement).disabled).toBe(true);
        expect(pbDuPillard()).toBe(12);
        fireEvent.click(bouton('Appliquer'));
        expect([pbDuPillard(), avantages(), empetres()]).toEqual([7, [2, 0], [0, 1]]);
        expect(bloc('suites-de-la-force')!.textContent).toContain('12 → 7');
        expect(screen.queryByRole('button', { name: 'Relancer sa défense' })).toBeNull();
    });

    it('empêtre davantage, ou se défait d’un État et d’un de plus par DR', () => {
        empoignes(); forceContreForce(); lancer(18, 47);
        fireEvent.click(screen.getByRole('radio', { name: /^Empêtrer davantage/ })); fireEvent.click(bouton('Appliquer'));
        expect([empetres(), pbDuPillard()]).toEqual([[0, 2], 12]);
        cleanup();
        changerLEmpetrement(un('Greta').id, 3);
        combat().reglerLAvantage(un('Greta').id, 1);
        // Empêtrée 3 : 35 + 10 − 30 = 15 ; le Pillard, Empêtré 2 : 10. Dés 12 et 18 : DR 0 et 0, la Force départage.
        forceContreForce(); lancer(12, 18);
        fireEvent.click(screen.getByRole('radio', { name: /^Se défaire/ })); fireEvent.click(bouton('Appliquer'));
        expect(empetres()).toEqual([2, 2]);
    });

    it('perdu : rien, et 1 Avantage à l’autre', () => {
        empoignes(); forceContreForce(); lancer(95, 5);
        expect(bloc('suites-de-la-force')!.textContent).toContain('Greta se débat sans rien obtenir');
        fireEvent.click(bouton('Appliquer l’Avantage'));
        expect([avantages(), pbDuPillard(), empetres()]).toEqual([[0, 1], 12, [0, 1]]);
    });

    it('rompt sans Test avec plus d’Avantage seulement', () => {
        empoignes(1, 1); monter();
        expect(screen.queryByRole('button', { name: /^Rompre/ })).toBeNull();
        cleanup();
        combat().reglerLAvantage(un('Greta').id, 2); monter();
        fireEvent.click(bouton(/^Rompre/));
        expect([un('Greta').warhammer?.empoigneAvec, un('Pillard').warhammer?.empoigneAvec]).toEqual([undefined, undefined]);
        expect(screen.getByText(/Greta rompt l’Empoignade avec Pillard/)).toBeTruthy();
    });

    it('un Test de Force contre un autre ne compte ni l’Avantage ni l’État', () => {
        empoignes(); monter(); testDe('f'); viser('Lothar');
        expect(bloc('valeur-warhammer')!.textContent).not.toContain('Avantage');
    });

    it('l’autre parti du plateau, l’Empoignade a cessé', () => {
        empoignes(); combat().removeCombatant(un('Pillard').id); monter();
        expect(bloc('empoignade-en-cours')).toBeNull();
    });
});

describe('un tiers frappe un Empoigné (C30)', () => {
    const lothar = () => monter({ personnageId: 'pj2', nomDuPersonnage: 'Lothar', valeurs: { ...GRETA, cc: 35 } });

    it('+ 20 proposé contre le plus faible Avantage, éteignable ; + 10 contre l’autre', () => {
        empoignes(); lothar(); testDe('melee'); viser('Pillard');
        const s = bouton(/^Empoigné, le moins d’Avantage\+ 20$/);
        expect([s.getAttribute('aria-pressed'), bloc('valeur-warhammer')!.textContent]).toEqual(['true', expect.stringContaining('65')]);
        fireEvent.click(s);
        expect(bloc('valeur-warhammer')!.textContent).toContain('45');
        viser('Greta');
        expect(bloc('valeur-warhammer')!.textContent).toContain('55');
    });

    it('un tiers qui attaque l’Empoigné pendant qu’il se défend a son bonus aussi', () => {
        empoignes(); monter(); testDe('esquive'); viser('Lothar');
        fireEvent.change(screen.getByRole('combobox', { name: 'Son Test' }), { target: { value: 'melee' } });
        expect(bloc('situation-warhammer')!.textContent).toContain('Situation, pour LotharEmpoigné, le plus d’Avantage+ 10');
        expect(bloc('valeur-adverse')!.textContent).toContain('Lothar : 55');
    });

    it('rien entre les deux Empoignés', () => {
        empoignes(); monter(); testDe('melee'); viser('Pillard');
        expect(bloc('situation-warhammer')).toBeNull();
        expect(bloc('declarer-l-empoignade')).toBeNull();
    });
});
