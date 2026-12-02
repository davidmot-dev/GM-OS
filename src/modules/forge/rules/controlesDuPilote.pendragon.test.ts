import { expect, it } from 'vitest';
import { controlerLePilote } from './controlesDuPilote';
import { estUneSauvegarde, decrireLeJetDuPilote } from '../../dice/lectureDuPilote';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/** Le contrôle du jet de Pendragon (2026-12-02), et sa lecture : jamais une Sauvegarde. */
const fiche = { id: 't', sections: [{ id: 'attributes', fields: [
    { id: 'attributes.strength', type: 'number' }, { id: 'skills.sword.value', type: 'number' },
] }] } as unknown as SheetTemplate;
const jet = {
    seuil: [{ id: 'attribut', label: 'Attribut', sectionId: 'attributes' }],
    reserve: { base: 1, max: 1, faces: 20 }, sens: 'sous-ou-egal',
    modificateurDuSeuil: { min: -20, max: 20, defaut: 0 },
};

it('un pilote Pendragon selon le livre passe sans constat sur le jet', () => {
    const d = { dice: { engine: 'standard', defaultDice: '1d20' }, jet: { ...jet, pendragon: { caracteristiques: ['attributes.strength'] } }, combat: { statsToTrack: [] } } as unknown as GameDriver;
    expect(controlerLePilote(d, fiche).filter(c => c.ou.startsWith('jet') || c.ou.startsWith('dice'))).toEqual([]);
});

it('une caractéristique absente de la fiche est une erreur ; un jet qui n’est pas un d20, un avertissement', () => {
    const d = { dice: { engine: 'standard', defaultDice: '2d6' }, jet: { ...jet, reserve: { base: 2, max: 2, faces: 6 }, pendragon: { caracteristiques: ['siz'] } }, combat: { statsToTrack: [] } } as unknown as GameDriver;
    const r = controlerLePilote(d, fiche);
    expect(r.some(c => c.ou === 'jet.pendragon.caracteristiques' && c.gravite === 'erreur')).toBe(true);
    expect(r.some(c => c.ou === 'jet.pendragon' && c.gravite === 'avertissement')).toBe(true);
});

it('le d20 de Pendragon n’est pas lu comme une Sauvegarde : la tablette ouvre le panneau de jet', () => {
    const pilote = { dice: { engine: 'standard', defaultDice: '1d20' }, jet: { ...jet, pendragon: {} } };
    expect(estUneSauvegarde(decrireLeJetDuPilote(pilote))).toBe(false);
    // Le pilote forgé, sans bloc Pendragon, l'était : critique sur 1.
    expect(estUneSauvegarde(decrireLeJetDuPilote({ ...pilote, jet })).valueOf()).toBe(true);
});
