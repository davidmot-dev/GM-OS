import { expect, it } from 'vitest';
import { controlerLePilote } from './controlesDuPilote';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/** Le contrôle du bloc `jet.warhammer` (T4, 30/12/2026) : ce qui se tromperait en silence à la table. */
const nombres = (...ids: string[]) => ids.map(id => ({ id, label: id, type: 'number' }));
const fiche = { id: 't', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: nombres('ag', 'int') },
    { id: 'competences', label: 'Compétences', fields: nombres('athletisme', 'guerison') },
    { id: 'combat', label: 'Combat', fields: nombres('e', 'f', 'pb', 'pa_tete', 'epee', 'epee_degats', 'epee_atouts', 'ch', 'de', 'dt', 're') },
] } as unknown as SheetTemplate;
const BLOC = {
    caracteristiques: ['ag', 'int'], saisie: 'augmentations',
    competences: { athletisme: { caracteristique: 'ag' }, guerison: { caracteristique: 'int', avancee: true } },
    combat: { corpsACorps: ['athletisme'] },
    reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' },
};
const ARMURES = { tete: 'pa_tete', brasGauche: 'pa_tete', brasDroit: 'pa_tete', corps: 'pa_tete', jambeGauche: 'pa_tete', jambeDroite: 'pa_tete' };
const COMBAT = {
    statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true }],
    blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f', armures: ARMURES, armes: [{ nom: 'epee', degats: 'epee_degats', atouts: 'epee_atouts' }] },
};
const SEUIL = [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }];
const constats = (warhammer: Record<string, unknown> = {}, jet: Record<string, unknown> = {}, modele = fiche) => controlerLePilote({
    dice: { engine: 'standard', defaultDice: '1d100', logic: 'd100-low' },
    jet: { sens: 'sous-ou-egal', seuil: SEUIL, reserve: { base: 1, max: 1, faces: 100 }, warhammer: { ...BLOC, ...warhammer }, ...jet },
    combat: COMBAT,
} as unknown as GameDriver, modele).filter(c => c.ou.startsWith('jet')).map(c => `${c.gravite} ${c.ou} ${c.message}`);

it('un bloc bien écrit ne dit rien', () => {
    expect(constats()).toEqual([]);
    expect(constats({ plafondDAvantage: 10 })).toEqual([]);
    expect(constats({ plafondDAvantage: { bonusDe: 'ag' } })).toEqual([]);
});

it.each([
    ['un champ absent de la fiche', { caracteristiques: ['ag', 'int', 'cc'] }, {}, 'jet.warhammer.caracteristiques', '« cc »'],
    ['aucune Caractéristique', { caracteristiques: [], competences: {} }, {}, 'jet.warhammer.caracteristiques', 'aucun'],
    ['une Compétence absente', { competences: { ...BLOC.competences, pari: { caracteristique: 'int' } } }, {}, 'jet.warhammer.competences', '« pari »'],
    ['une Compétence sans sa Caractéristique', { competences: { ...BLOC.competences, athletisme: { caracteristique: 'force' } } }, {}, 'jet.warhammer.competences', '« force »'],
    ['un champ dont on ne sait pas ce qu’il porte', { saisie: undefined }, {}, 'jet.warhammer.saisie', 'compterait deux fois'],
    ['une Compétence proposée mais oubliée', { competences: { athletisme: { caracteristique: 'ag' } } }, {}, 'jet.warhammer.competences', '« guerison »'],
    ['un plafond d’Avantage illisible', { plafondDAvantage: { bonusDe: 'cc' } }, {}, 'jet.warhammer.plafondDAvantage', 'plafond'],
    ['un autre sens', {}, { sens: 'superieur-ou-egal' }, 'jet.warhammer', 'd100'],
    ['un d20', {}, { reserve: { base: 1, max: 1, faces: 20 } }, 'jet.warhammer', 'd100'],
    ['une Caractéristique additionnée en plus', {}, { seuil: [...SEUIL, { id: 'c', label: 'C', sectionId: 'caracteristiques' }] }, 'jet.seuil', 'une seule composante'],
])('refuse %s', (_nom, warhammer, jet, ou, extrait) => {
    expect(constats(warhammer, jet).some(c => c.startsWith(`erreur ${ou} `) && c.includes(extrait))).toBe(true);
});

it('signale les réglages d’autres jeux', () => {
    const dits = constats({}, { critique: 1, modificateurDuSeuil: { min: -30, max: 60, defaut: 0 } });
    expect(dits.some(c => c.startsWith('avertissement jet.critique '))).toBe(true);
    expect(dits.some(c => c.startsWith('avertissement jet.modificateurDuSeuil '))).toBe(true);
});

it('une ligne libre, nommée par le joueur, se déclare aussi', () => {
    const libre = { ...fiche, sections: [...fiche.sections, { id: 'groupees', label: 'Groupées', fields: [
        { id: 'g1_nom', label: 'Nom', type: 'text' }, { id: 'g1', label: 'Ligne 1', type: 'number', libelleSur: 'g1_nom' },
    ] }] } as unknown as SheetTemplate;
    const seuil = [{ ...SEUIL[0], sectionsSupplementaires: ['caracteristiques', 'groupees'] }];
    expect(constats({}, { seuil }, libre).some(c => c.includes('« g1 »'))).toBe(true);
    expect(constats({ competences: { ...BLOC.competences, g1: { caracteristique: 'int', avancee: true } } }, { seuil }, libre)).toEqual([]);
});

/** T9 (31/12/2026) : les lignes que le joueur nomme sur la feuille du livre. */
it('une ligne libre lue sur son nom demande où est chaque Caractéristique', () => {
    const TOUTES = ['cc', 'ct', 'f2', 'e2', 'i', 'ag', 'dex', 'int', 'fm', 'soc'];
    const modele = { ...fiche, sections: [{ id: 'caracteristiques', label: 'C', fields: nombres(...TOUTES) }, ...fiche.sections.slice(1), { id: 'libres', label: 'Libres', fields: [
        { id: 'l1_nom', label: 'Nom', type: 'text' }, { id: 'l1', label: 'Ligne 1', type: 'number', libelleSur: 'l1_nom' },
    ] }] } as unknown as SheetTemplate;
    const jet = { seuil: [{ ...SEUIL[0], sectionsSupplementaires: ['caracteristiques', 'libres'] }] };
    const codes = { CC: 'cc', CT: 'ct', F: 'f2', E: 'e2', I: 'i', Ag: 'ag', Dex: 'dex', Int: 'int', FM: 'fm', Soc: 'soc' };
    const dits = (lignes: unknown, autres: object = { codes }) => constats({ caracteristiques: TOUTES, lignes, ...autres }, jet, modele);
    expect(dits({ l1: { nom: 'l1_nom' } })).toEqual([]);
    expect(dits({ l1: { nom: 'absent' } }).join()).toContain('« absent »');
    expect(dits({ l1: { nom: 'l1_nom' } }, { codes: { ...codes, CT: undefined } }).join()).toContain('où lire CT');
});

/** T6 (30/12/2026) : ce qu'il faut pour porter un coup. */
const constatsDuCoup = (blessures: Record<string, unknown>, combat: Record<string, unknown> = {}) => controlerLePilote({
    dice: { engine: 'standard', defaultDice: '1d100', logic: 'd100-low' },
    jet: { sens: 'sous-ou-egal', seuil: SEUIL, reserve: { base: 1, max: 1, faces: 100 }, warhammer: BLOC },
    combat: { ...COMBAT, blessuresWarhammer: { ...COMBAT.blessuresWarhammer, ...blessures }, ...combat },
} as unknown as GameDriver, fiche).filter(c => c.ou.startsWith('combat.')).map(c => `${c.gravite} ${c.ou} ${c.message}`);

it('des blessures bien reliées ne disent rien', () => {
    expect(constatsDuCoup({}).filter(c => /blessuresWarhammer|jauge principale/i.test(c))).toEqual([]);
});

it.each([
    ['une Endurance absente', { endurance: 'x' }, {}, 'erreur combat.blessuresWarhammer.endurance', '« x »'],
    ['une arme absente', { armes: [{ nom: 'epee', degats: 'x' }] }, {}, 'erreur combat.blessuresWarhammer.armes', 'les Dégâts'],
    ['des Atouts absents de la fiche', { armes: [{ nom: 'epee', degats: 'epee_degats', atouts: 'x' }] }, {}, 'erreur combat.blessuresWarhammer.armes', 'les Atouts'],
    ['des armes sans Atouts', { armes: [{ nom: 'epee', degats: 'epee_degats' }] }, {}, 'avertissement combat.blessuresWarhammer.armes', '« atouts »'],
    ['une zone inventée', { armures: { ...ARMURES, queue: 'pa_tete' } }, {}, 'erreur combat.blessuresWarhammer.armures', '« queue »'],
    ['une zone oubliée', { armures: { ...ARMURES, corps: undefined } }, {}, 'avertissement combat.blessuresWarhammer.armures', 'corps'],
    ['une autre mécanique', { mecanique: 'wh40k' }, {}, 'erreur combat.blessuresWarhammer.mecanique', 'wh40k'],
    ['aucune jauge principale', {}, { statsToTrack: [] }, 'erreur combat.statsToTrack', 'Points de Blessure'],
])('le coup : signale %s', (_nom, blessures, combat, tete, extrait) => {
    expect(constatsDuCoup(blessures, combat).some(c => c.startsWith(`${tete} `) && c.includes(extrait))).toBe(true);
});

it('un Test de combat inconnu, ou aucun, est dit', () => {
    expect(constats({ combat: { corpsACorps: ['melee'] } }).some(c => c.startsWith('erreur jet.warhammer.combat.corpsACorps ') && c.includes('« melee »'))).toBe(true);
    expect(constats({ combat: undefined }).some(c => c.startsWith('avertissement jet.warhammer.combat '))).toBe(true);
});

/** T7 (30/12/2026) : une réserve mal nommée se dépenserait dans le vide. */
it('les réserves : absentes, incomplètes ou mal reliées, c’est dit', () => {
    const dit = (reserves: unknown, tete: string, extrait: string) =>
        expect(constats({ reserves }).some(c => c.startsWith(`${tete} jet.warhammer.reserves `) && c.includes(extrait))).toBe(true);
    dit(undefined, 'avertissement', 'Aucune réserve');
    dit({ ...BLOC.reserves, destin: undefined }, 'erreur', '« Destin »');
    dit({ ...BLOC.reserves, chance: 'x' }, 'erreur', '« x »');
    dit({ ...BLOC.reserves, chanceux: 'talent' }, 'erreur', '« talent »');
    expect(constats({ reserves: { ...BLOC.reserves, chanceux: undefined } })).toEqual([]);
});
