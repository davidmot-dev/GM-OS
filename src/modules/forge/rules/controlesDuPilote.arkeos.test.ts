import { expect, it } from 'vitest';
import { controlerLePilote } from './controlesDuPilote';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * Le contrôle du jet d'Arkeos (2026-12-17). Le pilote forgé lançait un dé à une face et
 * comptait le Danger en réussites : il échouait toujours, et `controlerLePilote` ne disait rien.
 */
const fiche = { id: 't', sections: [
    { id: 'archetype', fields: [{ id: 'trait_action', type: 'number' }, { id: 'trait_reflexion', type: 'number' }] },
    { id: 'jauges', fields: [{ id: 'audace', type: 'number' }, { id: 'audace_immobilisee', type: 'number' }, { id: 'reminiscience', type: 'number' }] },
] } as unknown as SheetTemplate;
const seuil = [{ id: 'trait', label: 'Trait', sectionId: 'archetype' }];
const combat = { initiativeFormula: '', statsToTrack: [] };

const intrigue = [{ id: 'jauge_intrigue_heros', label: "Jauge d'Intrigue (héros)", proprietaire: 'joueurs', depart: 0, min: 0, max: 12 }];

it('le pilote 2.1.0 d’Arkeos passe sans constat sur le jet', () => {
    const d = {
        dice: { defaultDice: '1d6', logic: 'sum', engine: 'standard' },
        jet: { sens: 'superieur-ou-egal', seuil, arkeos: { audace: 'audace', immobilises: 'audace_immobilisee', reminiscience: 'reminiscience', intrigue: 'jauge_intrigue_heros' } },
        combat, ressourcesDeTable: intrigue,
    } as unknown as GameDriver;
    expect(controlerLePilote(d, fiche).filter(c => c.ou.startsWith('jet'))).toEqual([]);
});

it('2.1.0 : la jauge d’Intrigue du Souvenir doit être une réserve de table ; absente, un avertissement (p. 50)', () => {
    const avec = (arkeos: Record<string, string>) => controlerLePilote({
        dice: { defaultDice: '1d6', logic: 'sum', engine: 'standard' },
        jet: { sens: 'superieur-ou-egal', seuil, arkeos: { audace: 'audace', ...arkeos } }, combat, ressourcesDeTable: intrigue,
    } as unknown as GameDriver, fiche).filter(c => c.ou === 'jet.arkeos.intrigue');
    expect(avec({ intrigue: 'intrigue_absente' }).map(c => c.gravite)).toEqual(['erreur']);
    expect(avec({}).map(c => c.gravite)).toEqual(['avertissement']);
});

it('referentielRemplit : un champ texte relié à une liste ; champ absent ou liste oubliée signalés (Warhammer, 01/01/2027)', () => {
    const avec = (referentielRemplit: Record<string, string>, referentiel?: string) => controlerLePilote({
        id: 'x', name: 'x', jet: { sens: 'superieur-ou-egal', seuil: [] }, combat: {},
    } as unknown as GameDriver, { id: 'f', name: 'f', sections: [
        { id: 's', fields: [{ id: 'sort_1', label: 'Sort 1', type: 'text', referentiel, referentielRemplit }, { id: 'sort_1_ni', label: 'NI', type: 'number' }] },
    ] } as unknown as SheetTemplate).filter(c => c.ou.endsWith('.referentielRemplit')).map(c => c.gravite);
    expect(avec({ sort_1_ni: 'NI' }, 'sorts/catalogue.json')).toEqual([]);
    expect(avec({ sort_1_duree: 'Durée' }, 'sorts/catalogue.json')).toEqual(['erreur']);
    expect(avec({ sort_1_ni: 'NI' })).toEqual(['avertissement']);
});

it('remplit : un menu dont une option pose les Traits ; option inconnue ou champ absent signalés (p. 7)', () => {
    const avecArchetype = (remplit: Record<string, Record<string, number>>, type = 'select') => controlerLePilote({
        dice: { defaultDice: '1d6', logic: 'sum', engine: 'standard' }, combat,
    } as unknown as GameDriver, { id: 't', sections: [
        ...fiche.sections,
        { id: 'arch', fields: [{ id: 'archetype', label: 'Archétype', type, options: ['Le balèze', 'Le malin'], remplit }] },
    ] } as unknown as SheetTemplate).filter(c => c.ou.endsWith('.remplit'));
    expect(avecArchetype({ 'Le balèze': { trait_action: 2, trait_reflexion: 0 } })).toEqual([]);
    expect(avecArchetype({ 'Le cérébral': { trait_reflexion: 2 } }).map(c => c.gravite)).toEqual(['avertissement']);
    expect(avecArchetype({ 'Le balèze': { trait_force: 2 } }).map(c => c.gravite)).toEqual(['erreur']);
    expect(avecArchetype({ 'Le balèze': { trait_action: 2 } }, 'text').map(c => c.gravite)).toEqual(['avertissement']);
});

it('le pilote forgé : un dé à une face est une erreur, même sans bloc Arkeos', () => {
    const d = {
        dice: { defaultDice: '1d6', logic: 'count-success', engine: 'standard' },
        jet: { sens: 'superieur-ou-egal', seuil: [{ id: 'mise', label: "Mise d'Audace", sectionId: 'jauges' }],
            reserve: { base: 1, max: 12, faces: 1 }, critique: 1, complication: 1, difficulte: { min: 4, max: 12, defaut: 4 } },
        combat,
    } as unknown as GameDriver;
    const r = controlerLePilote(d, fiche);
    expect(r.some(c => c.ou === 'jet.reserve.faces' && c.gravite === 'erreur')).toBe(true);
});

it('le bloc Arkeos signale la réserve, la difficulté, les critiques et les champs absents', () => {
    const d = {
        dice: { defaultDice: '1d6', logic: 'sum', engine: 'standard' },
        jet: { sens: 'superieur-ou-egal', seuil, reserve: { base: 1, max: 1, faces: 6 }, critique: 6,
            difficulte: { min: 4, max: 24, defaut: 8 },
            arkeos: { audace: 'audace_absente', immobilises: 'audace_immobilisee', reminiscience: 'remi_absente' } },
        combat,
    } as unknown as GameDriver;
    const r = controlerLePilote(d, fiche);
    const ou = (cle: string, gravite: string) => r.some(c => c.ou === cle && c.gravite === gravite);
    expect(ou('jet.reserve', 'avertissement')).toBe(true);
    expect(ou('jet.difficulte', 'avertissement')).toBe(true);
    expect(ou('jet.critique', 'avertissement')).toBe(true);
    expect(ou('jet.arkeos.audace', 'erreur')).toBe(true);
    expect(ou('jet.arkeos.reminiscience', 'erreur')).toBe(true);
    expect(ou('jet.arkeos.immobilises', 'erreur')).toBe(false);
});
