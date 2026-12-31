import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

/**
 * **Le chiffre saisi dans la barre d'un PJ tient** — 31/12/2026 (registre § 1 bis ; David : « corrige la
 * barre des PJ »). On écrivait 5 : `hp` passait à 5, la barre et la fiche restaient à 12, et le coup
 * suivant repartait de 12. Un geste écrit la fiche et prévient le plateau ; une recopie du plateau,
 * elle, ne touche pas la fiche.
 */
vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string) => cle, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

const { useSessionOSStore } = await import('../session/useSessionOSStore');
const { useCombatStore } = await import('./useCombatStore');
const { HealthManager } = await import('../session/components/health/HealthManager');

const jeu = (combat: object = {}, jet: object = {}) => ({
    id: 'jeu', name: 'Jeu', templateId: 'tpl', version: '1', dice: {}, jet,
    combat: { defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pv', label: 'PV', isMainHP: true, max: 'pv_max' }], ...combat },
});
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };

const monter = (pilote: object = jeu(), fiche: Record<string, unknown> = { pv: 12, pv_max: 12 }) => {
    useSessionOSStore.setState({
        customGameDrivers: [pilote], campaigns: [{ id: 'camp', system: 'jeu' }], activeCampaignId: 'camp', scenes: [], sessions: [],
        entities: [{ id: 'pnj', type: 'npc', name: 'Garde', campaignId: 'camp', hp: 10, maxHp: 10, status: 'alive', sheetData: {} }],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'pj', name: 'Tom', campaignId: 'camp', hp: 12, maxHp: 12, sheetData: fiche }] }],
    } as never);
    useCombatStore.getState().reset();
    useCombatStore.getState().addCombatant({ name: 'Tom', isPlayer: true, sourcePlayerId: 'pj', init: 2, statuses: [], faction: 'player', hp: 12, hpMax: 12 } as never);
    useCombatStore.getState().addCombatant({ name: 'Garde', isPlayer: false, sourceEntityId: 'pnj', init: 1, statuses: [], faction: 'enemy', hp: 10, hpMax: 10 });
};
const session = () => useSessionOSStore.getState();
const pj = () => session().players[0].characters[0];
const surLePlateau = (nom: string) => useCombatStore.getState().combatants.find(c => c.name === nom)!;
const partout = () => [pj().sheetData!.pv, pj().hp, pj().healthSystem?.data.current, surLePlateau('Tom').hp];
const etat = (nom: string) => act(() => useCombatStore.getState().addStatus(surLePlateau(nom).id, { name: 'Sonné', icon: '💫', duration: 1 }));
const saisir = (valeur: string) => fireEvent.change(screen.getByTitle('Actuel'), { target: { value: valeur } });
const affiche = () => (screen.getByTitle('Actuel') as HTMLInputElement).value;

beforeEach(() => monter());
afterEach(() => {
    cleanup();
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true);
});

describe('la barre d’un PJ', () => {
    it('garde le chiffre saisi, sur la fiche et au plateau', () => {
        render(<HealthManager id="pj" type="pc" disposition="carte" />);
        saisir('5');
        expect(affiche()).toBe('5');
        expect(partout()).toEqual([5, 5, 5, 5]);
    });
    it('le coup suivant en repart', () => {
        session().updateCharacterHP('j', 'pj', 5);
        session().handleApplyImpact('pj', 'pc', { value: 1 } as never);
        expect(partout()).toEqual([4, 4, 4, 4]);
    });
    it('un État posé ensuite ne ramène pas l’ancien chiffre', () => {
        session().updateCharacterHP('j', 'pj', 5);
        etat('Tom');
        expect(partout()).toEqual([5, 5, 5, 5]);
    });
    it('la tablette du joueur écrit de même', () => {
        session().remoteUpdateCharacterVitals('j', 'pj', { hp: 7 });
        expect(partout()).toEqual([7, 7, 7, 7]);
    });
});

describe('ce qui ne doit pas écrire la fiche', () => {
    it('la recopie d’un plateau en retard', () => {
        session().updateCharacterSheetData('j', 'pj', 'pv', 8);
        useCombatStore.setState(s => ({ combatants: s.combatants.map(c => (c.name === 'Tom' ? { ...c, hp: 12 } : c)) }));
        etat('Tom');
        expect(pj().sheetData!.pv).toBe(8);
    });
    it('un champ qui porte autre chose qu’un nombre, ou une fiche muette', () => {
        monter(jeu(), { pv: 'blessé' });
        session().updateCharacterHP('j', 'pj', 5);
        expect([pj().sheetData!.pv, pj().hp]).toEqual(['blessé', 5]);
        monter(jeu(), {});
        session().updateCharacterHP('j', 'pj', 5);
        expect([pj().sheetData, pj().hp]).toEqual([{}, 5]);
    });
    it('Traveller : le total vient de trois caractéristiques, un chiffre ne dit pas laquelle change', () => {
        monter(jeu({ physiqueTraveller: { mecanique: 'traveller', endurance: 'e', force: 'f', dexterite: 'd' } }), { pv: 12, pv_max: 12, e: 4, f: 4, d: 4 });
        session().updateCharacterHP('j', 'pj', 5);
        expect(pj().sheetData).toMatchObject({ pv: 12, e: 4, f: 4, d: 4 });
    });
});

it('un PNJ : le chiffre saisi survit à un État posé ensuite', () => {
    render(<HealthManager id="pnj" type="npc" disposition="carte" />);
    saisir('6');
    etat('Garde');
    expect([session().entities[0].hp, surLePlateau('Garde').hp]).toEqual([6, 6]);
});
