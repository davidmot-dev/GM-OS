import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { competenceSuggeree, fabriquerUnEsprit, type RegleDuCombatSpirituel } from './espritDeRuneQuest';
import { useCombatStore } from '../useCombatStore';
import { estHorsDeCombat, santeAffichee } from './SanteDuCombattant';

/** Faire paraître un esprit (§ 315, T4, C16) : PM = POU, dégâts de la table, ni PV ni zones. */
const REGLE: RegleDuCombatSpirituel = {
    mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
    pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', danse: 'danse_spirituelle',
};

/** La santé que le pilote 2.4.0 déclare : des PV totaux, au maximum de la fiche. */
const RUNEQUEST = {
    id: 'rq', name: 'RuneQuest',
    combat: {
        defaultHealthType: 'hp', santeDeDepart: 'pv_max', combatSpirituel: REGLE,
        statsToTrack: [
            { fieldId: 'points_de_vie', label: 'Points de vie', isMainHP: true, isResource: true, max: 'pv_max' },
            { fieldId: 'points_de_magie', label: 'PM', isMainHP: false, isResource: true, max: 'pm_max' },
        ],
    },
    jet: {},
};

describe('la fabrique', () => {
    it('pose POU, CHA, PM = POU, la compétence et les dégâts de la table, sans santé', () => {
        const r = fabriquerUnEsprit(REGLE, { nom: ' Fantôme du tumulus ', pou: 18, cha: 12, competence: 70 });
        expect(r.ok).toBe(true);
        if (!r.ok) return;
        expect(r.combattant).toMatchObject({ name: 'Fantôme du tumulus', init: 12, isPlayer: false, faction: 'enemy', desincarne: true });
        expect(r.combattant.sheetData).toEqual({ pou: 18, cha: 12, points_de_magie: 18, pm_max: 18, combat_spirituel: 70, degats_spirituels: '1D6+1' });
        expect(r.combattant.hp).toBeUndefined();
        expect(r.combattant.healthSystem).toBeUndefined();
    });

    it('nomme « Esprit » un esprit sans nom', () => {
        const r = fabriquerUnEsprit(REGLE, { nom: '', pou: 12, cha: 10, competence: 60 });
        expect(r.ok && r.combattant.name).toBe('Esprit');
    });

    it('refuse un POU nul, un CHA nul, une compétence absente', () => {
        expect(fabriquerUnEsprit(REGLE, { nom: 'x', pou: 0, cha: 10, competence: 50 })).toMatchObject({ ok: false });
        expect(fabriquerUnEsprit(REGLE, { nom: 'x', pou: 12, cha: 0, competence: 50 })).toMatchObject({ ok: false });
        expect(fabriquerUnEsprit(REGLE, { nom: 'x', pou: 12, cha: 10, competence: NaN })).toMatchObject({ ok: false });
    });

    it('pilote 2.5.0 : écrit ses sorts au champ déclaré, sans doublon (§ 316, C9)', () => {
        const r = fabriquerUnEsprit({ ...REGLE, sorts: 'sorts_spirituels' }, { nom: 'Ombre', pou: 18, cha: 12, competence: 70, sorts: ' Soins 2 ;\nDémoralisation, soins 2 ' });
        expect(r.ok && r.combattant.sheetData?.sorts_spirituels).toBe('Soins 2, Démoralisation');
        const vide = fabriquerUnEsprit({ ...REGLE, sorts: 'sorts_spirituels' }, { nom: 'Ombre', pou: 18, cha: 12, competence: 70, sorts: '  ' });
        expect(vide.ok && 'sorts_spirituels' in (vide.combattant.sheetData ?? {})).toBe(false);
    });

    it('pilote 2.4.0 (sans champ de sorts) : les sorts saisis ne s’écrivent nulle part', () => {
        const r = fabriquerUnEsprit(REGLE, { nom: 'Ombre', pou: 18, cha: 12, competence: 70, sorts: 'Soins 2' });
        expect(r.ok && Object.values(r.combattant.sheetData ?? {})).not.toContain('Soins 2');
    });

    it('propose POU × 5, la règle des éditions précédentes (p. 366)', () => {
        expect(competenceSuggeree(18)).toBe(90);
    });
});

describe('l’esprit au plateau', () => {
    beforeEach(() => {
        useCombatStore.getState().reset();
        (window as unknown as { useSessionOSStore: unknown }).useSessionOSStore = {
            getState: () => ({ players: [], entities: [], getActiveDriver: () => RUNEQUEST }),
        };
    });
    afterEach(() => { delete (window as unknown as { useSessionOSStore?: unknown }).useSessionOSStore; });

    it('témoin : un adversaire ordinaire y reçoit bien les PV de sa fiche — le pilote est lu', () => {
        useCombatStore.getState().addCombatant({
            name: 'Broo', init: 0, isPlayer: false, faction: 'enemy', statuses: [],
            sheetData: { pv_max: 12, points_de_vie: 12 },
        });
        expect(useCombatStore.getState().combatants[0].hp).toBe(12);
    });

    it('n’y reçoit aucune santé inventée, et n’est pas compté hors de combat', () => {
        const r = fabriquerUnEsprit(REGLE, { nom: 'Fantôme', pou: 18, cha: 12, competence: 70 });
        if (!r.ok) throw new Error(r.raison);
        useCombatStore.getState().addCombatant(r.combattant);
        const esprit = useCombatStore.getState().combatants[0];
        expect(esprit.desincarne).toBe(true);
        expect(esprit.hp).toBeUndefined();
        expect(esprit.hpMax).toBeUndefined();
        expect(santeAffichee(esprit)).toBeUndefined();
        expect(estHorsDeCombat(esprit)).toBe(false);
        expect(esprit.sheetData?.points_de_magie).toBe(18);
    });
});
