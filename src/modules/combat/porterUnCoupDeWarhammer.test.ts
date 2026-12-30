import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useJournalStore } from '../journal/useJournalStore';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { porterUnCoupDeWarhammer } from './porterUnCoupDeWarhammer';
import { useCombatStore } from './useCombatStore';

/** « Porter le coup » et l'Avantage sur le plateau (T6, 30/12/2026) : C11, C14, C16, C17, C18. */
const PILOTE = {
    id: 'wh-test', name: 'Warhammer', templateId: 'tpl', version: '1', dice: {}, jet: { sens: 'sous-ou-egal', seuil: [], warhammer: { caracteristiques: ['e', 'f'] } },
    combat: { defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true, max: 'pb_max' }], blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f' } },
};
const FICHE = { e: 35, f: 30, pb: 11, pb_max: 11 };
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState(), journal: useJournalStore.getState() };
const combat = () => useCombatStore.getState();
const un = (nom: string) => combat().combatants.find(c => c.name === nom)!;
/** Ce que le journal reçoit, séance ouverte ou non. */
const consigne = vi.fn();
const recits = () => consigne.mock.calls.map(([e]) => `${e.title} | ${e.content}`).join('\n');

beforeEach(() => {
    useSessionOSStore.setState({
        customGameDrivers: [PILOTE], campaigns: [{ id: 'camp', system: 'wh-test' }], activeCampaignId: 'camp', scenes: [], sessions: [],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'pj', name: 'Salundra', campaignId: 'camp', hp: 11, maxHp: 11, sheetData: FICHE }] }],
        entities: [{ id: 'pnj', type: 'npc', name: 'Garde', campaignId: 'camp', hp: 10, maxHp: 10, status: 'alive', sheetData: FICHE }],
    } as never);
    combat().reset();
    useCombatStore.setState({ ouvertureConsignee: false, dejaConsigne: false, faitsDArmes: {} });
    consigne.mockClear();
    useJournalStore.setState({ addEvent: consigne } as never);
    const base = { init: 1, statuses: [], faction: 'enemy' as const };
    combat().addCombatant({ ...base, name: 'Salundra', isPlayer: true, sourcePlayerId: 'pj', hp: 11, hpMax: 11 });
    combat().addCombatant({ ...base, name: 'Garde', isPlayer: false, sourceEntityId: 'pnj', hp: 11, hpMax: 11 });
    combat().addCombatant({ ...base, name: 'Rat', isPlayer: false, sheetData: FICHE });
});
afterEach(() => {
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true); useJournalStore.setState(depart.journal, true);
});
const surLaFiche = (nom: string) => nom === 'Salundra' ? useSessionOSStore.getState().players[0].characters[0].sheetData!.pb
    : nom === 'Garde' ? useSessionOSStore.getState().entities[0].sheetData!.pb : un('Rat').sheetData!.pb;

describe.each(['Salundra', 'Garde', 'Rat'])('le coup sur %s', nom => {
    it('part de sa fiche, l’écrit, et recommence d’où il est', () => {
        expect(porterUnCoupDeWarhammer({ cible: un(nom).id, perte: 8, zone: 'Bras droit', calcul: 'Épée 7 + DR 5 = 12' })).toEqual({ restants: 3, aTerre: false, blessureCritique: false, depassement: 0 });
        expect([surLaFiche(nom), un(nom).hp]).toEqual([3, 3]);
        expect(recits()).toContain('Bras droit');
        expect(recits()).toContain('Épée 7 + DR 5 = 12');
        expect(porterUnCoupDeWarhammer({ cible: un(nom).id, perte: 1 })!.restants).toBe(2);
        expect(surLaFiche(nom)).toBe(2);
    });

    it('au-delà de ce qui reste : 0, À Terre une seule fois, et pas un décès (C11)', () => {
        expect(porterUnCoupDeWarhammer({ cible: un(nom).id, perte: 14 })).toEqual({ restants: 0, aTerre: true, blessureCritique: true, depassement: 3 });
        porterUnCoupDeWarhammer({ cible: un(nom).id, perte: 2 });
        expect(surLaFiche(nom)).toBe(0);
        expect(un(nom).statuses.map(s => s.name)).toEqual(['À Terre']);
        expect(recits()).not.toContain('Décès');
        if (nom === 'Garde') expect(useSessionOSStore.getState().entities[0].status).toBe('alive');
    });
});

it('l’étiquette « Mort », elle, reste un décès', () => {
    porterUnCoupDeWarhammer({ cible: un('Rat').id, perte: 14 });
    combat().addStatus(un('Rat').id, { name: 'dead', icon: '💀', duration: 0 });
    expect(recits()).toContain('Décès : Rat');
});

it('une cible partie du plateau : rien ne s’écrit', () => {
    expect(porterUnCoupDeWarhammer({ cible: 'inconnu', perte: 8 })).toBeNull();
    expect(consigne).not.toHaveBeenCalled();
});

describe('l’Avantage', () => {
    const avantage = (nom: string) => un(nom).warhammer?.avantage ?? 0;

    it('se règle à la main, de 0 à 20, et retient le Round du gain (C18)', () => {
        combat().reglerLAvantage(un('Rat').id, 3);
        expect(un('Rat').warhammer).toEqual({ avantage: 3, gagneAuRound: 1 });
        useCombatStore.setState({ round: 2 });
        combat().reglerLAvantage(un('Rat').id, 2);
        expect(un('Rat').warhammer).toEqual({ avantage: 2, gagneAuRound: 1 });
        combat().reglerLAvantage(un('Rat').id, 99);
        expect(avantage('Rat')).toBe(20);
    });

    it('tombe à 0 par le coup, par « Calculer » et par un État, pas par un soin (C16)', () => {
        for (const perdre of [
            () => porterUnCoupDeWarhammer({ cible: un('Rat').id, perte: 1 }),
            () => combat().applyDamage(1, 'Physique', [un('Rat').id]),
            () => combat().addStatus(un('Rat').id, { name: 'Sonné', icon: '💫', duration: 0 }),
        ]) {
            combat().reglerLAvantage(un('Rat').id, 2);
            perdre();
            expect(avantage('Rat')).toBe(0);
        }
        combat().reglerLAvantage(un('Rat').id, 2);
        combat().applyDamage(-1, '', [un('Rat').id]);
        expect(avantage('Rat')).toBe(2);
    });

    it('un soin ne guérit pas le poison', () => {
        combat().addStatus(un('Rat').id, { name: 'Empoisonné', icon: '🤢', duration: 0 });
        combat().applyDamage(-1, '', [un('Rat').id]);
        expect(un('Rat').statuses.map(s => s.name)).toEqual(['Empoisonné']);
    });

    it('le Round réglé retire 1 aux cochés, et ne se repropose pas (C17)', () => {
        combat().reglerLAvantage(un('Rat').id, 2); combat().reglerLAvantage(un('Garde').id, 1);
        combat().cloreLeRoundDeWarhammer(1, [un('Rat').id]);
        expect([avantage('Rat'), avantage('Garde')]).toEqual([1, 1]);
        expect(un('Salundra').warhammer?.regleAuRound).toBe(1);
    });

    it('finit avec le combat, même terminé deux fois', () => {
        combat().reglerLAvantage(un('Rat').id, 2); combat().consignerLeCombat();
        expect(un('Rat').warhammer).toBeUndefined();
        combat().reglerLAvantage(un('Rat').id, 2); combat().consignerLeCombat();
        expect(un('Rat').warhammer).toBeUndefined();
        combat().reglerLAvantage(un('Rat').id, 2); combat().resetCombat();
        expect(un('Rat').warhammer).toBeUndefined();
    });
});
