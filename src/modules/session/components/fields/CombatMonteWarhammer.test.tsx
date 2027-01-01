import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useJournalStore } from '../../../journal/useJournalStore';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { GameDriver } from '../../../../types/drivers';

/**
 * **T14 — le combat monté au panneau** (01/01/2027, p. 163). Critères C31, C32 et C35 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`, sur les nombres de la maquette C : 48 + 20, 40 − 10, Esquive
 * 30 − 20, et la Force 45 de la monture.
 */
const nombre = (id: string, label: string) => ({ id, label, type: 'number' });
const FICHE = { id: 'tpl-wh', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [nombre('ag', 'Agilité'), nombre('cc', 'Capacité de Combat'), nombre('f', 'Force'), nombre('e', 'Endurance')] },
    { id: 'competences', label: 'Compétences', fields: [nombre('esquive', 'Esquive'), nombre('melee', 'Corps à corps'), nombre('tir', 'Projectiles')] },
    { id: 'combat', label: 'Combat', fields: [nombre('pb', 'Points de Blessure'), nombre('pa_jambe', 'PA'), nombre('arme', 'Arme'), nombre('degats', 'Dégâts')] },
] } as unknown as SheetTemplate;
const PILOTE = {
    id: 'wh', name: 'Warhammer', templateId: 'tpl-wh', version: '1', dice: { defaultDice: '1d100', logic: 'count-success', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
        reserve: { base: 1, max: 1, faces: 100 },
        warhammer: {
            caracteristiques: ['ag', 'cc', 'f', 'e'], saisie: 'augmentations',
            competences: { esquive: { caracteristique: 'ag' }, melee: { caracteristique: 'cc' }, tir: { caracteristique: 'ag' } }, talents: [{ nom: 'talent', niveau: 'talent_n' }],
            combat: { corpsACorps: ['melee'], projectiles: ['tir'], avantage: ['esquive'] },
        },
    },
    combat: {
        defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true, max: 'pb_max' }],
        blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f', silhouette: 'silhouette', armures: { jambeGauche: 'pa_jambe' }, armes: [{ nom: 'arme', degats: 'degats' }] },
    },
} as unknown as GameDriver;
const GRETA = { ag: 30, cc: 38, melee: 10, f: 35, e: 32, pb: 12, pb_max: 12, arme: 'Épée', degats: '+BF +4' };
const PILLARD = { ag: 30, cc: 35, melee: 5, f: 30, e: 30, pb: 12, pb_max: 12, pa_jambe: 2, arme: 'Hache', degats: '+BF +4' };

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState(), journal: useJournalStore.getState() };
const combat = () => useCombatStore.getState();
const un = (nom: string) => combat().combatants.find(c => c.name === nom)!;
const pbDuPillard = () => (useSessionOSStore.getState().entities.find(e => e.id === 'pnj')!.sheetData as Record<string, unknown>).pb;
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`);
const bouton = (name: string | RegExp) => screen.getByRole('button', { name });
/** Le dé du personnage (deux d10), puis celui de l'adversaire. */
const lancer = (sien: number, autre: number) => {
    file.push(Math.floor((sien % 100) / 10) / 10 + 0.001, (sien % 10) / 10 + 0.001, (autre - 1) / 100 + 0.001);
    fireEvent.click(screen.getByText('Lancer', { exact: true }));
};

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
const sonTest = (champ: string) => fireEvent.change(screen.getByRole('combobox', { name: 'Son Test' }), { target: { value: champ } });
const monture = (nom: string, force?: number) => combat().mettreEnSelle(un(nom).id, force === undefined ? {} : { force });
const valeur = () => bloc('valeur-warhammer')!.textContent;

describe('les situations, au bon camp (C31)', () => {
    it('le cavalier qui attaque a + 20, éteignable ; rien à pied', () => {
        monter(); testDe('melee'); viser('Pillard');
        expect([bloc('situation-warhammer'), bloc('charge-montee'), bloc('viser-warhammer')]).toEqual([null, null, null]);
        cleanup(); monture('Greta'); monter(); testDe('melee'); viser('Pillard');
        const s = bouton(/^Cible plus petite que la monture\+ 20$/);
        expect([s.getAttribute('aria-pressed'), valeur()]).toEqual(['true', expect.stringContaining('68')]);
        fireEvent.click(s);
        expect(valeur()).toContain('48');
    });

    it('contre un autre cavalier, le + 20 attend que David l’allume', () => {
        monture('Greta'); monture('Pillard'); monter(); testDe('melee'); viser('Pillard');
        const s = bouton(/^Cible plus petite que la monture/);
        expect([s.getAttribute('aria-pressed'), valeur()]).toEqual(['false', expect.stringContaining('48')]);
        fireEvent.click(s);
        expect(valeur()).toContain('68');
    });

    it('contre un cavalier : − 10 sur l’homme, rien sur la bête, qui ne se dit pas Empoignée', () => {
        monture('Pillard'); monter(); testDe('melee'); viser('Pillard');
        expect(valeur()).toContain('38');
        expect(bloc('declarer-l-empoignade')).not.toBeNull();
        fireEvent.click(bouton(/^La monture/));
        expect(valeur()).toContain('48');
        expect([bloc('situation-warhammer'), bloc('declarer-l-empoignade')]).toEqual([null, null]);
        viser('Lothar');
        expect([bloc('viser-warhammer'), bloc('declarer-l-empoignade') !== null]).toEqual([null, true]);
    });

    it('un attaquant hors du plateau choisit aussi qui viser', () => {
        monture('Pillard'); combat().removeCombatant(un('Lothar').id);
        monter({ personnageId: 'pj2', nomDuPersonnage: 'Lothar' }); testDe('melee'); viser('Pillard');
        expect(valeur()).toContain('38');
        fireEvent.click(bouton(/^La monture/)); lancer(18, 90);
        expect(bloc('coup-warhammer')!.textContent).toContain('La monture de Pillard n’est pas sur le plateau');
        expect(pbDuPillard()).toBe(12);
    });

    it('l’Esquive du cavalier perd 20, chez lui comme en face', () => {
        monture('Greta'); monter(); testDe('esquive');
        expect(valeur()).toContain('10');
        cleanup(); monture('Pillard'); monter({ personnageId: 'pj2', nomDuPersonnage: 'Lothar' }); testDe('melee'); viser('Pillard'); sonTest('esquive');
        expect(bloc('valeur-adverse')!.textContent).toContain('Pillard : 10');
        expect(screen.getByText('Situation, pour Pillard')).toBeTruthy();
        fireEvent.click(bouton(/^Esquive à cheval− 20$/));
        expect(bloc('valeur-adverse')!.textContent).toContain('Pillard : 30');
    });

    it('sauf Acrobaties équestres', () => {
        monture('Greta'); monter({ valeurs: { ...GRETA, talent: 'Acrobaties équestres', talent_n: 1 } }); testDe('esquive');
        expect([bloc('situation-warhammer'), valeur()]).toEqual([null, expect.stringContaining('30')]);
    });

    it('le cavalier qui attaque pendant qu’on se défend a son + 20, et sa Charge', () => {
        monture('Pillard', 45); monter(); testDe('esquive'); viser('Pillard'); sonTest('melee');
        expect(bloc('valeur-adverse')!.textContent).toContain('Pillard : 60');
        expect(bloc('charge-montee')!.textContent).toContain('Force 45, Bonus de Force 4');
        sonTest('tir');
        expect([bloc('valeur-adverse')!.textContent, bloc('charge-montee')]).toEqual([expect.stringContaining('Pillard : 50'), null]);
    });

    it('la tablette ne propose rien', () => {
        monture('Greta', 45); monter({ pourLesJoueurs: true }); testDe('melee');
        expect([bloc('situation-warhammer'), bloc('charge-montee'), valeur()]).toEqual([null, null, expect.stringContaining('48')]);
    });
});

describe('les Dégâts (C32)', () => {
    it('la Charge se saisit, s’allume, et prend la Force de la monture', () => {
        monture('Greta'); monter(); testDe('melee'); viser('Pillard');
        expect(bloc('charge-montee')!.textContent).toContain('saisis la Force de la monture sur la carte de combat de Greta');
        cleanup(); monture('Greta', 45); monter(); testDe('melee'); viser('Pillard');
        const charge = bouton(/^Charge : Force de la monture/);
        expect(charge.getAttribute('aria-pressed')).toBe('false');
        fireEvent.click(charge); lancer(18, 90);
        const calcul = bloc('calcul-warhammer')!.textContent!;
        expect(calcul).toContain('Bonus de Force de la monture 4');
        expect(calcul).toContain('la Taille de la monture');
        expect(pbDuPillard()).toBe(12);
    });

    it('sans la Charge, la Force reste la sienne', () => {
        monture('Greta', 45); monter(); testDe('melee'); viser('Pillard'); lancer(18, 90);
        expect(bloc('calcul-warhammer')!.textContent).toContain('Bonus de Force 3');
        expect(bloc('taille-a-la-main')).toBeNull();
    });

    it('le coup sur la monture ne touche pas son cavalier', () => {
        monture('Pillard'); monter(); testDe('melee'); viser('Pillard');
        fireEvent.click(bouton(/^La monture/)); lancer(18, 90);
        expect(bloc('coup-warhammer')!.textContent).toContain('La monture de Pillard n’est pas sur le plateau');
        expect(screen.queryByRole('button', { name: 'Porter le coup' })).toBeNull();
        fireEvent.click(bouton('Appliquer l’Avantage'));
        expect([pbDuPillard(), un('Greta').warhammer?.avantage]).toEqual([12, 1]);
    });
});
