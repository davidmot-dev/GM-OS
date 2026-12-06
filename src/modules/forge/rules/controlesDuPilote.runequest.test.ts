import { expect, it } from 'vitest';
import { controlerLePilote } from './controlesDuPilote';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/** Le contrôle des armes et des rangs d'action de RuneQuest (RQ-A3, RQ-A4, 2026-11-03). */
const fiche = { id: 't', sections: [{ id: 'combat', fields: [
    { id: 'dex', type: 'number' }, { id: 'ra_dex', type: 'number' }, { id: 'arme1', type: 'number' },
    { id: 'arme1_degats', type: 'text' }, { id: 'bonus_degats', type: 'text' },
] }] } as unknown as SheetTemplate;

const pilote = (combat: Record<string, unknown>, runequest: Record<string, unknown>) => ({
    dice: { engine: 'standard' },
    jet: { sens: 'sous-ou-egal', seuil: [{ id: 'aptitude', label: 'Aptitude', sectionId: 'combat' }], reserve: { base: 1, max: 1, faces: 100 }, runequest },
    combat: { initiativeFormula: 'ra_dex', statsToTrack: [], ...combat },
} as unknown as GameDriver);

it('la Forge refuse des armes et des rangs d’action qui lisent des champs absents', () => {
    const r = controlerLePilote(pilote(
        { initiative: { mode: 'rangs-d-action' }, rangsDAction: { mecanique: 'runequest', dex: 'dex', raDex: 'ra_dex', raTai: 'ra_tai_absent' } },
        { armes: [{ score: 'arme1', degats: 'arme1_degats', ra: 'arme1_ra_absent', genre: 'melee' }], bonusAuxDegats: 'bonus_degats', con: 'con_absente' },
    ), fiche);
    const erreurs = r.filter(c => c.gravite === 'erreur').map(c => `${c.ou} ${c.message}`);
    expect(erreurs.some(e => e.startsWith('combat.rangsDAction.raTai') && e.includes('ra_tai_absent'))).toBe(true);
    expect(erreurs.some(e => e.startsWith('jet.runequest.armes') && e.includes('arme1_ra_absent'))).toBe(true);
    expect(erreurs.some(e => e.startsWith('jet.runequest ') && e.includes('con_absente'))).toBe(true);
    expect(erreurs.some(e => e.startsWith('combat.initiative.mode'))).toBe(false);
});

it('la Forge refuse un combat spirituel qui lit des champs absents ou qui en oublie (§ 315, pilote 2.4.0)', () => {
    const r = controlerLePilote(pilote({ combatSpirituel: { mecanique: 'runequest', competence: 'arme1', pou: 'pou_absent', cha: 'dex', degats: 'degats_absents' } }, {}), fiche);
    const erreurs = r.filter(c => c.gravite === 'erreur').map(c => `${c.ou} ${c.message}`);
    expect(erreurs.some(e => e.startsWith('combat.combatSpirituel.pou') && e.includes('« pou_absent »'))).toBe(true);
    expect(erreurs.some(e => e.startsWith('combat.combatSpirituel.degats') && e.includes('« degats_absents »'))).toBe(true);
    expect(erreurs.some(e => e.startsWith('combat.combatSpirituel.pm '))).toBe(true);
    expect(erreurs.some(e => e.startsWith('combat.combatSpirituel.competence') || e.startsWith('combat.combatSpirituel.cha'))).toBe(false);
    expect(erreurs.some(e => e.startsWith('combat.combatSpirituel.danse') || e.startsWith('combat.combatSpirituel.pmMax'))).toBe(false);
});

it('pilote 2.5.0 : les sorts et la limite de magie spirituelle, s’ils sont déclarés, existent sur la fiche (§ 316)', () => {
    const bloc = { mecanique: 'runequest', competence: 'arme1', pou: 'dex', cha: 'dex', pm: 'dex' };
    const erreursDe = (b: Record<string, unknown>) => controlerLePilote(pilote({ combatSpirituel: b }, {}), fiche)
        .filter(c => c.gravite === 'erreur').map(c => `${c.ou} ${c.message}`);
    const absents = erreursDe({ ...bloc, sorts: 'sorts_absents', limite: 'limite_absente' });
    expect(absents.some(e => e.startsWith('combat.combatSpirituel.sorts') && e.includes('« sorts_absents »'))).toBe(true);
    expect(absents.some(e => e.startsWith('combat.combatSpirituel.limite') && e.includes('« limite_absente »'))).toBe(true);
    // Présents sur la fiche, ou non déclarés (pilote 2.4.0) : aucune erreur.
    expect(erreursDe({ ...bloc, sorts: 'arme1_degats', limite: 'dex' }).some(e => e.startsWith('combat.combatSpirituel'))).toBe(false);
    expect(erreursDe(bloc).some(e => e.startsWith('combat.combatSpirituel'))).toBe(false);
});

it('pilote 2.6.0 : la saison lit des champs de la fiche (§ 320)', () => {
    const erreursDe = (saison: Record<string, string>) => controlerLePilote(pilote({}, { saison }), fiche)
        .filter(c => c.gravite === 'erreur').map(c => `${c.ou} ${c.message}`);
    const absents = erreursDe({ richesse: 'lunars_absents', age: 'age_absent' });
    expect(absents.some(e => e.startsWith('jet.runequest.saison.richesse') && e.includes('« lunars_absents »'))).toBe(true);
    expect(absents.some(e => e.startsWith('jet.runequest.saison.age') && e.includes('« age_absent »'))).toBe(true);
    expect(erreursDe({ richesse: 'dex' }).some(e => e.startsWith('jet.runequest.saison'))).toBe(false);
});

it('un combat spirituel d’une autre mécanique est refusé', () => {
    const r = controlerLePilote(pilote({ combatSpirituel: { mecanique: 'autre', competence: 'arme1', pou: 'dex', cha: 'dex', pm: 'dex' } }, {}), fiche);
    expect(r.some(c => c.ou === 'combat.combatSpirituel.mecanique' && c.gravite === 'erreur')).toBe(true);
});

it('le mode « rangs-d-action » sans sa déclaration est une erreur', () => {
    const r = controlerLePilote(pilote({ initiative: { mode: 'rangs-d-action' } }, {}), fiche);
    expect(r.some(c => c.ou === 'combat.rangsDAction' && c.gravite === 'erreur')).toBe(true);
});

it('la Forge refuse des attributs, une magie et une progression qui lisent des champs absents (RQ-A5, RQ-A6)', () => {
    const r = controlerLePilote(pilote({}, {
        derives: { caracteristiques: { for: 'for_absente' }, pvMax: 'pv_max_absent', zones: { tete: 'pv_tete_absent' }, modificateursDArmes: [{ champ: 'mod_armes_absent', libelle: 'Armes' }] },
        magie: { pm: 'pm_absent', pou: 'dex', cultes: [{ nom: 'culte_absent', pr: 'pr_absent' }] },
        progression: { runes: ['rune_absente'], opposees: [], passions: [], categories: { section_absente: 'mod_absent', combat: 'dex' } },
    }), fiche);
    const erreurs = r.filter(c => c.gravite === 'erreur').map(c => `${c.ou} ${c.message}`);
    for (const absent of ['for_absente', 'pv_max_absent', 'pv_tete_absent', 'mod_armes_absent', 'pm_absent', 'culte_absent', 'pr_absent', 'rune_absente', 'mod_absent']) {
        expect(erreurs.some(e => e.includes(`« ${absent} »`)), absent).toBe(true);
    }
    expect(erreurs.some(e => e.startsWith('jet.runequest.progression.categories') && e.includes('« section_absente »'))).toBe(true);
    expect(erreurs.some(e => e.includes('« dex »'))).toBe(false);
});

it('pilote 2.7.0 : la Forge contrôle les esprits du livre (§ 325, C9)', () => {
    const bloc = { mecanique: 'runequest', competence: 'arme1', pou: 'dex', cha: 'dex', pm: 'dex' };
    const erreursDe = (esprits: unknown) => controlerLePilote(pilote({ combatSpirituel: { ...bloc, esprits } }, {}), fiche)
        .filter(c => c.gravite === 'erreur' && c.ou.startsWith('combat.combatSpirituel.esprits')).map(c => c.ou);
    const fantome = { id: 'fantome', nom: 'Fantôme', page: 182, pou: { formule: '4D6', moyenne: 14 }, cha: { formule: '3D6', moyenne: 10 }, competence: 70 };
    expect(erreursDe([fantome])).toEqual([]);
    expect(erreursDe([fantome, { ...fantome, pou: { formule: '4D6', moyenne: 40 } }])).toEqual([
        'combat.combatSpirituel.esprits[1].id', 'combat.combatSpirituel.esprits[1].pou.moyenne',
    ]);
});
