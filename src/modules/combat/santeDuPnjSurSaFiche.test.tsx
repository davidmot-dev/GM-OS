import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

/**
 * **Soigner ou blesser un PNJ depuis sa carte écrit sa fiche** — 31/12/2026, trouvé en vérifiant la
 * campagne Warhammer (registre § 388). La carte disait 7, la fiche restait à 4, et le coup suivant
 * repartait de 4. Deux jeux lisent la fiche d'un PNJ d'abord : Warhammer et RuneQuest.
 */
vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string) => cle, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

const { useSessionOSStore } = await import('../session/useSessionOSStore');
const { useCombatStore } = await import('./useCombatStore');
const { porterUnCoupDeWarhammer } = await import('./porterUnCoupDeWarhammer');
const { perdreAuTotal } = await import('./coupsLocalises');
const { HealthManager } = await import('../session/components/health/HealthManager');

const jeu = (plus: object) => ({
    id: 'jeu', name: 'Jeu', templateId: 'tpl', version: '1', dice: {},
    combat: { defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'PB', isMainHP: true, max: 'pb_max' }], ...plus },
});
const WARHAMMER = { ...jeu({ blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f' } }), jet: { sens: 'sous-ou-egal', seuil: [], warhammer: { caracteristiques: ['e', 'f'] } } };
const RUNEQUEST = jeu({ coupsLocalises: { mecanique: 'runequest', zones: [] } });
const AUTRE = jeu({});
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };

/** Un PNJ de la Galerie, né à 10 / 10 comme tous, dont la fiche dit `pb` sur 12. */
const monter = (pilote: object, pb: unknown = 4) => {
    useSessionOSStore.setState({
        customGameDrivers: [pilote], campaigns: [{ id: 'camp', system: 'jeu' }], activeCampaignId: 'camp', scenes: [], sessions: [], players: [],
        entities: [{ id: 'pnj', type: 'npc', name: 'Garde', campaignId: 'camp', hp: 10, maxHp: 10, status: 'alive', sheetData: { e: 35, f: 30, pb, pb_max: 12 } }],
    } as never);
    useCombatStore.getState().reset();
    useCombatStore.getState().addCombatant({ name: 'Garde', isPlayer: false, sourceEntityId: 'pnj', init: 1, statuses: [], faction: 'enemy', hp: 10, hpMax: 10 });
};
const pnj = () => useSessionOSStore.getState().entities[0];
const garde = () => useCombatStore.getState().combatants[0];
const partout = () => [pnj().sheetData!.pb, pnj().hp, pnj().healthSystem?.data.current, garde().hp];
const impact = (value: number, isRecovery = false) => useSessionOSStore.getState().handleApplyImpact('pnj', 'npc', { value, isRecovery });

afterEach(() => {
    cleanup();
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true);
});

describe.each([['Warhammer', WARHAMMER], ['RuneQuest', RUNEQUEST]])('%s : la fiche du PNJ fait foi', (_, pilote) => {
    beforeEach(() => monter(pilote));

    it('« Soigner » part de la fiche et l’écrit', () => {
        impact(3, true);
        expect(partout()).toEqual([7, 7, 7, 7]);
        expect(pnj().maxHp).toBe(12);
    });
    it('un soin s’arrête au maximum de la fiche', () => {
        impact(20, true);
        expect(partout()).toEqual([12, 12, 12, 12]);
    });
    it('« Infliger dégâts » et « Calculer » aussi, l’un après l’autre', () => {
        impact(1);
        expect(partout()).toEqual([3, 3, 3, 3]);
        useCombatStore.getState().applyDamage(2, '', [garde().id]);
        expect(partout()).toEqual([1, 1, 1, 1]);
    });
    it('une fiche corrigée à la main entre deux coups est celle qui encaisse', () => {
        impact(1);
        useSessionOSStore.getState().updateEntitySheetData('pnj', 'pb', 10);
        impact(1);
        expect(partout()).toEqual([9, 9, 9, 9]);
    });
    it('un combattant touché pour autre chose ne ramène pas l’ancienne valeur sur la fiche', () => {
        useSessionOSStore.getState().updateEntitySheetData('pnj', 'pb', 10);
        useCombatStore.getState().addStatus(garde().id, { name: 'Sonné', icon: '💫', duration: 1 });
        expect(pnj().sheetData!.pb).toBe(10);
    });
    it('un champ qui porte autre chose qu’un nombre n’est pas écrasé', () => {
        monter(pilote, 'blessé');
        impact(2);
        expect([pnj().sheetData!.pb, pnj().hp]).toEqual(['blessé', 8]);
    });
    it('la barre lit la fiche, et le chiffre saisi l’écrit', () => {
        render(<HealthManager id="pnj" type="npc" disposition="carte" />);
        const actuel = screen.getByTitle('Actuel') as HTMLInputElement;
        expect([actuel.value, (screen.getByTitle('Max') as HTMLInputElement).value]).toEqual(['4', '12']);
        fireEvent.change(actuel, { target: { value: '9' } });
        expect(pnj().sheetData!.pb).toBe(9);
        expect((screen.getByTitle('Actuel') as HTMLInputElement).value).toBe('9');
    });
});

it('Warhammer : après un soin à la carte, le coup suivant part de la valeur soignée', () => {
    monter(WARHAMMER, 12);
    porterUnCoupDeWarhammer({ cible: garde().id, perte: 8 });
    impact(3, true);
    expect(porterUnCoupDeWarhammer({ cible: garde().id, perte: 1 })!.restants).toBe(6);
    expect(partout()).toEqual([6, 6, 6, 6]);
});

it('RuneQuest : la perte de 1 PV par round descend sur la fiche, que le passage du round relit', () => {
    monter(RUNEQUEST);
    perdreAuTotal(garde(), 1);
    expect(partout()).toEqual([3, 3, 3, 3]);
});

it('les autres jeux gardent leur règle : la santé du PNJ, à part de sa fiche', () => {
    monter(AUTRE);
    impact(3);
    expect(partout()).toEqual([4, 7, 7, 7]);
});
