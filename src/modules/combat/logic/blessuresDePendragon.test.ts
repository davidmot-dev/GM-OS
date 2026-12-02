import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import type { GameDriver } from '../../../types/drivers';
import { blessureDePendragon, blessuresDePendragonSelonLeJeu, decrireLaBlessure, type RegleDesBlessuresDePendragon } from './blessuresDePendragon';

/**
 * Les blessures de Pendragon (C1, 02/12/2026) sur les exemples du Livre du joueur, chapitre 11
 * (pages imprimées ; PDF = imprimée + 4).
 */
const REGLE: RegleDesBlessuresDePendragon = {
    mecanique: 'pendragon',
    cases: ['wounds_0_value', 'wounds_1_value', 'wounds_2_value'],
    pointsDeVie: 'combat_current_hp', total: 'combat_max_hp', affaibli: 'combat_weakened',
    blessureMajeure: 'combat_major_wound', constitution: 'attributes_constitution',
    inconscience: 'combat_unconscious', aggravation: 'wounds_aggravation',
};
// Hunwulf le Rouge : CON 9, points de vie 27, Inconscience 7, Blessure majeure 9 (p. 190).
const HUNWULF = {
    attributes_constitution: 9, combat_major_wound: 9, combat_max_hp: 27, combat_current_hp: 27, combat_unconscious: 7,
    wounds_0_value: '', wounds_1_value: '', wounds_2_value: '', combat_weakened: false,
};

describe('les blessures de Pendragon', () => {
    it('p. 190 : Hunwulf prend 9 après armure — Blessure majeure, inconscient, Affaibli ; un 2 sur la table 11.1, DEX', () => {
        const b = blessureDePendragon(REGLE, HUNWULF, 9, { de: () => 2 })!;
        expect(b).toMatchObject({ genre: 'majeure', rang: 1, caseDeLaBlessure: 'wounds_0_value', pvApres: 18, inconscient: true, affaibli: true });
        expect(b.diminution).toEqual({ de: 2, caracteristique: 'DEX' });
        expect(decrireLaBlessure(b, 3)).toContain('table 11.1 : 2, DEX −1');
    });

    it('8 points sur Hunwulf : Blessure mineure, rien d’autre', () => {
        const b = blessureDePendragon(REGLE, HUNWULF, 8, { de: () => 1 })!;
        expect(b).toMatchObject({ genre: 'mineure', inconscient: false, affaibli: false, diminution: null, mortImminente: false });
    });

    it('p. 197 : Dame Lynelle, plusieurs blessures légères, 6 PV pour une Inconscience de 7 — inconsciente, Affaiblie', () => {
        const lynelle = { attributes_constitution: 19, combat_max_hp: 28, combat_current_hp: 10, combat_unconscious: 7, wounds_0_value: 6, wounds_1_value: 6 };
        const b = blessureDePendragon(REGLE, lynelle, 4)!;
        expect(b).toMatchObject({ genre: 'mineure', rang: 3, pvApres: 6, inconscient: true, affaibli: true });
    });

    it('p. 191 : un coup égal au total des points de vie est une Blessure mortelle, et mène à la mort imminente', () => {
        const b = blessureDePendragon(REGLE, HUNWULF, 27)!;
        expect(b).toMatchObject({ genre: 'mortelle', inconscient: true, affaibli: true, mortImminente: true, diminution: null });
        expect(decrireLaBlessure(b, 3)).toMatch(/Premiers soins dans l’heure/);
    });

    it('sans Blessure majeure saisie, la CON fait le seuil ; sans Inconscience saisie, le total / 4', () => {
        const b = blessureDePendragon(REGLE, { ...HUNWULF, combat_major_wound: '', combat_unconscious: '' }, 9, { de: () => 6 })!;
        expect(b).toMatchObject({ genre: 'majeure', seuilMajeure: 9, inconscience: 7, diminution: { de: 6, caracteristique: null } });
    });

    it('toutes les cases prises : la blessure se dit, à noter à la main', () => {
        const b = blessureDePendragon(REGLE, { ...HUNWULF, wounds_0_value: 3, wounds_1_value: 2, wounds_2_value: 1 }, 2)!;
        expect(b.caseDeLaBlessure).toBeNull();
        expect(decrireLaBlessure(b, 3)).toContain('plus de case libre');
    });

    it('la porte : la fiche reçoit la blessure et la case Affaibli, le montant ne change pas', () => {
        const r = blessuresDePendragonSelonLeJeu(REGLE, HUNWULF, { value: 9, type: 'Dégâts' }, () => 4)!;
        expect(r.impact.value).toBe(9);
        expect(r.fiche).toEqual({ wounds_0_value: 9, combat_weakened: true });
        expect(r.texte).toMatch(/^Blessure majeure de 9 \(blessure 1\) : 27 → 18 PV ; inconscient/);
    });

    it('p. 192 : l’aggravation retire des points sans blessure, et s’additionne à sa ligne', () => {
        const r = blessuresDePendragonSelonLeJeu(REGLE, { ...HUNWULF, wounds_aggravation: 1 }, { value: 2, type: 'Aggravation' })!;
        expect(r.fiche).toEqual({ wounds_aggravation: 3 });
        expect(r.bilan.genre).toBeNull();
    });

    it('un soin, une fiche sans points de vie, un pilote sans la règle : la porte ne s’en mêle pas', () => {
        expect(blessuresDePendragonSelonLeJeu(REGLE, HUNWULF, { value: 3, isRecovery: true })).toBeNull();
        expect(blessuresDePendragonSelonLeJeu(REGLE, {}, { value: 3 })).toBeNull();
        expect(blessuresDePendragonSelonLeJeu(undefined, HUNWULF, { value: 3 })).toBeNull();
    });
});

describe('à la porte des dégâts d’un PJ', () => {
    const session = useSessionOSStore.getState();
    const STATS = [{ fieldId: 'combat_current_hp', label: 'Points de vie', isMainHP: true, max: 'combat_max_hp' }];
    const PENDRAGON = {
        id: 'pendragon', name: 'Pendragon', templateId: 'tpl',
        combat: { defaultHealthType: 'hp', initiativeFormula: '', statsToTrack: STATS, blessuresPendragon: REGLE },
    } as unknown as GameDriver;

    beforeEach(() => {
        vi.spyOn(console, 'log').mockImplementation(() => {});
        useSessionOSStore.setState({
            activeCampaignId: 'c', customGameDrivers: [PENDRAGON],
            campaigns: [{ id: 'c', name: 'Salisbury', system: 'pendragon', activeLocationIds: [] }],
            players: [{ id: 'p', realName: 'Léa', avatarUrl: '', isOnline: false, characters: [{
                id: 'hunwulf', name: 'Hunwulf', campaignId: 'c', templateId: 'tpl', systemId: 'pendragon',
                hp: 27, maxHp: 27, sheetData: { ...HUNWULF },
            }] }],
        } as never);
    });
    afterEach(() => {
        vi.restoreAllMocks();
        useSessionOSStore.setState(session, true);
    });

    it('p. 190 : Hunwulf prend 9 — 18 PV une seule fois, la blessure dans sa case, Affaibli coché', () => {
        useSessionOSStore.getState().handleApplyImpact('hunwulf', 'pc', { value: 9 });
        const hunwulf = useSessionOSStore.getState().players[0].characters[0];
        expect(hunwulf.sheetData).toMatchObject({ wounds_0_value: 9, combat_weakened: true, combat_current_hp: 18 });
        expect(hunwulf.hp).toBe(18);
    });
});
