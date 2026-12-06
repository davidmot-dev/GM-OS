import { describe, expect, it } from 'vitest';
import { POSTES } from '../../../../outils/alien/modules/colonie/catalogue.mjs';
import type { RegleDesJetsAlien } from '../../dice/systemes/jetsAlien';
import { COMPETENCE_DU_POSTE, reserveDeLOfficier } from './reserveDesOfficiers';

/**
 * **La réserve d'un officier** — registre § 326, T5 (06/12/2026), C7 : attribut du personnage +
 * compétence clé, lus sur la fiche (p. 288). Les champs sont ceux du pilote Alien exporté le
 * 26/10 (`jet.alien.competences`, section `attributs`).
 */
const regle: RegleDesJetsAlien = {
    competence: 'compétence',
    competences: { machines_lourdes: 'machines', endurance: 'endurance', combat_rapproche: 'rapproche', mobilite: 'mobilite', combat_a_distance: 'distance',
        pilotage: 'pilotage', observation: 'observation', comtech: 'comtech', survie: 'survie', commandement: 'commandement', manipulation: 'manipulation', soins_medicaux: 'soins' },
    equipement: { noms: 'n', bonus: 'b', degats: 'd', portees: 'p' },
};
const attributs = [{ id: 'force', label: 'Force' }, { id: 'agilite', label: 'Agilité' }, { id: 'esprit', label: 'Esprit' }, { id: 'empathie', label: 'Empathie' }];
const ripley = { force: 3, agilite: 4, esprit: '4', empathie: 5, commandement: 2, comtech: '', machines_lourdes: 1, observation: 3 };

describe('la réserve d’un officier (p. 288, C7)', () => {
    it('chaque poste a la compétence clé du livre', () => {
        const nom = { commandement: 'COMMANDEMENT', manipulation: 'MANIPULATION', observation: 'OBSERVATION', machines: 'MACHINES LOURDES', comtech: 'COMTECH' } as const;
        for (const p of POSTES) expect(nom[COMPETENCE_DU_POSTE[p.id] as keyof typeof nom], p.id).toBe(p.competence);
    });

    it('attribut du personnage + compétence clé', () => {
        expect(reserveDeLOfficier('superviseur', ripley, regle, attributs)).toEqual({ base: 7, detail: 'Empathie 5 + COMMANDEMENT 2' });
        expect(reserveDeLOfficier('delegue', ripley, regle, attributs)).toEqual({ base: 4, detail: 'Force 3 + MACHINES LOURDES 1' });
        expect(reserveDeLOfficier('scientifique', ripley, regle, attributs)).toEqual({ base: 7, detail: 'Esprit 4 + OBSERVATION 3' });
        // Une compétence vide vaut 0.
        expect(reserveDeLOfficier('ingenieur', ripley, regle, attributs)).toEqual({ base: 4, detail: 'Esprit 4 + COMTECH 0' });
    });

    it('l’attribut se reconnaît aussi à son libellé', () => {
        expect(reserveDeLOfficier('directeur', { emp: 2, manipulation: 1 }, regle, [{ id: 'emp', label: 'Empathie' }])).toEqual({ base: 3, detail: 'Empathie 2 + MANIPULATION 1' });
    });

    it('ce qui manque se dit, au lieu de compter zéro', () => {
        expect(reserveDeLOfficier('superviseur', ripley, undefined, attributs)).toMatchObject({ erreur: expect.stringMatching(/à la main/) });
        expect(reserveDeLOfficier('ingenieur', ripley, { ...regle, competences: {} }, attributs)).toMatchObject({ erreur: expect.stringMatching(/COMTECH/) });
        expect(reserveDeLOfficier('superviseur', ripley, regle, [])).toMatchObject({ erreur: expect.stringMatching(/Empathie/) });
        expect(reserveDeLOfficier('superviseur', { ...ripley, empathie: '' }, regle, attributs)).toMatchObject({ erreur: expect.stringMatching(/Empathie illisible/) });
        expect(reserveDeLOfficier('superviseur', { ...ripley, commandement: 'deux' }, regle, attributs)).toMatchObject({ erreur: expect.stringMatching(/COMMANDEMENT illisible/) });
    });
});
