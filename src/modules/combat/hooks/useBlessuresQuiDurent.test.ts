import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useJournalStore } from '../../journal/useJournalStore';
import type { GameDriver } from '../../../types/drivers';
import type { Combatant } from '../types';
import { useCombatStore } from '../useCombatStore';
import { useBlessuresDeRuneQuestStore } from '../useBlessuresDeRuneQuestStore';
import { suivreLesBlessures } from './useBlessuresQuiDurent';

/**
 * **Le round qui passe et la fin du combat** (§ 317, T3) : le crochet suit le numéro du round, traite
 * chaque round une fois, annonce la mort, retire 1 PV par zone vitale au double, et écrit au journal
 * les hémorragies en cours quand le combat se ferme.
 */

const RUNEQUEST = {
    id: 'runequest', name: 'RuneQuest', templateId: 'tpl',
    combat: {
        defaultHealthType: 'hp', initiativeFormula: 'ra_dex + ra_tai',
        statsToTrack: [{ fieldId: 'points_de_vie', label: 'Points de vie', isMainHP: true, isResource: true, max: 'pv_max' }],
        coupsLocalises: {
            mecanique: 'runequest',
            zones: {
                tete: { pv: 'pv_tete', armure: 'pa_tete', degats: 'degats_tete' },
                poitrine: { pv: 'pv_poitrine', degats: 'degats_poitrine' },
                'bras-droit': { pv: 'pv_bras_droit', degats: 'degats_bras_droit' },
            },
        },
    },
} as unknown as GameDriver;

const FICHE = {
    pv_max: 12, points_de_vie: 12, pv_tete: 4, pa_tete: 1, degats_tete: 0,
    pv_poitrine: 5, degats_poitrine: 0, pv_bras_droit: 3, degats_bras_droit: 0,
};

const session = useSessionOSStore.getState();
const combat = useCombatStore.getState();
const journal = useJournalStore.getState();
const fenetre = window as unknown as { useCombatStore?: unknown };
const addEvent = vi.fn();
let arreter: () => void = () => {};

const harmast = { id: 'ch', name: 'Harmast', isPlayer: true, sourcePlayerId: 'harmast', hp: 12, hpMax: 12, statuses: [] } as unknown as Combatant;
const blessures = () => useBlessuresDeRuneQuestStore.getState();
const ficheDHarmast = () => useSessionOSStore.getState().players[0].characters[0].sheetData;
const poserLaFiche = (valeurs: Record<string, number>) => useSessionOSStore.setState({
    players: [{ id: 'p', realName: 'Léa', avatarUrl: '', isOnline: false, characters: [{
        id: 'harmast', name: 'Harmast', campaignId: 'c', templateId: 'tpl', systemId: 'runequest',
        hp: valeurs.points_de_vie ?? 12, maxHp: 12, sheetData: { ...FICHE, ...valeurs },
    }] }],
} as never);
const auRound = (round: number) => useCombatStore.setState({ round });
const titres = () => addEvent.mock.calls.map(([e]) => (e as { title: string }).title);

beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    fenetre.useCombatStore = useCombatStore;
    addEvent.mockReset();
    useJournalStore.setState({ addEvent } as never);
    useBlessuresDeRuneQuestStore.setState({ parCombattant: {}, dernierRoundTraite: undefined });
    useSessionOSStore.setState({
        activeCampaignId: 'c', customGameDrivers: [RUNEQUEST],
        campaigns: [{ id: 'c', name: 'Pavis', system: 'runequest', activeLocationIds: [] }],
    } as never);
    poserLaFiche({});
    useCombatStore.setState({ combatants: [harmast], round: 1, sceneId: null, combatsGares: {} });
    arreter = suivreLesBlessures();
});
afterEach(() => {
    arreter();
    vi.restoreAllMocks();
    delete fenetre.useCombatStore;
    useJournalStore.setState(journal, true);
    useSessionOSStore.setState(session, true);
    useCombatStore.setState(combat, true);
});

describe('la tête au double : 1 PV par round (C2, C3)', () => {
    beforeEach(() => poserLaFiche({ degats_tete: 9, points_de_vie: 3 }));

    it('chaque round franchi retire 1 PV au total, par la porte des dégâts, et le journal cite la p. 148', () => {
        auRound(2);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 2 });
        expect(titres()).toContain('Harmast — 1 PV perdu au round 2');
        expect(addEvent.mock.calls.find(([e]) => (e as { title: string }).title.includes('round 2'))?.[0])
            .toMatchObject({ content: expect.stringMatching(/tête au double.*\(p\. 148\)/) });
    });

    it('le tour suivant de Combat-OS fait passer le round lui aussi', () => {
        useCombatStore.setState({ currentTurnIdx: 0 });
        useCombatStore.getState().nextTurn();
        expect(useCombatStore.getState().round).toBe(2);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 2 });
    });

    it('revenir en arrière ne retire rien, ni repasser un round déjà traité', () => {
        auRound(2);
        auRound(3);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 1 });
        auRound(2);
        auRound(3);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 1 });
    });

    it('un saut de plusieurs rounds les traite tous, un par un', () => {
        auRound(3);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 1 });
    });

    it('une hémorragie arrêtée arrête la perte (L1, C4)', () => {
        useBlessuresDeRuneQuestStore.setState({ parCombattant: { harmast: {
            hemorragies: [{ zone: 'tete', debut: 1, duree: 25, arretee: true }], atteintes: [] } } });
        auRound(2);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 3 });
    });

    it('un combattant marqué mort ne perd plus rien', () => {
        useCombatStore.setState({ combatants: [{ ...harmast, statuses: [{ name: 'Mort', icon: '💀' }] } as unknown as Combatant] });
        auRound(2);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 3 });
    });
});

describe('la mort s’annonce, le meneur confirme (C5, Q2)', () => {
    it('le total à 0 à la fin du round', () => {
        poserLaFiche({ degats_poitrine: 5, points_de_vie: 0 });
        auRound(2);
        expect(blessures().parCombattant.harmast?.mortAnnoncee).toMatch(/^0 PV au total à la fin du round/);
        expect(useCombatStore.getState().combatants[0].statuses).toEqual([]);
    });

    it('l’hémorragie arrivée à son terme : au 26e round pour la tête touchée au round 1', () => {
        poserLaFiche({ degats_tete: 5, points_de_vie: 7 });
        useBlessuresDeRuneQuestStore.setState({ parCombattant: { harmast: {
            hemorragies: [{ zone: 'tete', debut: 1, duree: 25 }], atteintes: [] } } });
        auRound(25);
        expect(blessures().parCombattant.harmast.mortAnnoncee).toBeUndefined();
        auRound(26);
        expect(blessures().parCombattant.harmast.mortAnnoncee).toBe('meurt d’hémorragie : tête hors d’usage depuis 25 rounds sans soin (p. 148)');
    });
});

describe('le combattant autonome', () => {
    it('perd son PV sur le plateau', () => {
        const broo = { id: 'b', name: 'Broo', isPlayer: false, hp: 6, hpMax: 12, statuses: [],
            sheetData: { ...FICHE, degats_poitrine: 10, points_de_vie: 6 } } as unknown as Combatant;
        useCombatStore.setState({ combatants: [broo] });
        auRound(2);
        expect(useCombatStore.getState().combatants[0]).toMatchObject({ hp: 5, sheetData: { points_de_vie: 5 } });
    });
});

describe('la fin du combat (C12, Q4)', () => {
    beforeEach(() => {
        poserLaFiche({ degats_poitrine: 5, points_de_vie: 7 });
        useBlessuresDeRuneQuestStore.setState({ parCombattant: { harmast: {
            hemorragies: [{ zone: 'poitrine', debut: 2, duree: 50 }], atteintes: [] } } });
        auRound(14);
    });

    it('chaque hémorragie en cours s’écrit au journal, puis le décompte se vide', () => {
        useCombatStore.getState().clearCombatants();
        const fin = addEvent.mock.calls.map(([e]) => e as { title: string; content: string })
            .find(e => e.title === 'Fin du combat — hémorragies en cours');
        expect(fin?.content).toMatch(/^Harmast — hémorragie de la poitrine en cours, 38 rounds restaient \(p\. 148\)\./);
        expect(blessures().parCombattant).toEqual({});
        expect(blessures().dernierRoundTraite).toBe(1);
    });

    it('une hémorragie arrêtée ne s’y écrit pas', () => {
        useBlessuresDeRuneQuestStore.getState().arreterLHemorragie('harmast', 'poitrine');
        useCombatStore.getState().clearCombatants();
        expect(titres()).not.toContain('Fin du combat — hémorragies en cours');
    });

    it('un plateau garé sous sa scène n’est pas fini : les blessures restent, aucun round ne se traite', () => {
        useCombatStore.setState({ sceneId: 'scene-a' });
        useCombatStore.getState().basculerVersLaScene('scene-b', { sansLesPJ: true });
        expect(useCombatStore.getState().combatants).toEqual([]);
        expect(blessures().parCombattant.harmast.hemorragies).toHaveLength(1);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 7 });
    });
});

describe('le redémarrage (C9)', () => {
    it('le dernier round traité est gardé : rien ne se retraite', () => {
        arreter();
        poserLaFiche({ degats_tete: 9, points_de_vie: 3 });
        useBlessuresDeRuneQuestStore.setState({ dernierRoundTraite: 5 });
        useCombatStore.setState({ round: 5 });
        arreter = suivreLesBlessures();
        auRound(5);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 3 });
        auRound(6);
        expect(ficheDHarmast()).toMatchObject({ points_de_vie: 2 });
    });
});
