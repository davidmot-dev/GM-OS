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
    ['une silhouette absente de la fiche', { silhouette: 'x' }, {}, 'erreur combat.blessuresWarhammer.silhouette', '« x »'],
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

/** Second chantier (31/12/2026, T2) : la Corruption, les prières et la magie. */
const COMPLETE = { ...fiche, sections: [...fiche.sections, { id: 'ame', label: 'Âme', fields: [
    ...nombres('end', 'fm', 'calme', 'pc', 'peche', 's1_ni', 'foc_dr', 't1_niveau'),
    ...['mutation', 'race', 's1', 's1_effets', 'foc_sort', 't1'].map(id => ({ id, label: id, type: 'text' })),
] }] } as unknown as SheetTemplate;
const SECOND = {
    caracteristiques: ['ag', 'int', 'end', 'fm'], codes: { E: 'end', FM: 'fm' },
    competences: { ...BLOC.competences, calme: { caracteristique: 'fm' } },
    talents: [{ nom: 't1', niveau: 't1_niveau' }],
    sorts: [{ nom: 's1', ni: 's1_ni', effets: 's1_effets' }],
    corruption: { points: 'pc', mutation: 'mutation', race: 'race', resistance: 'athletisme', calme: 'calme' },
    prieres: { peche: 'peche' },
    magie: { focalisation: { sort: 'foc_sort', dr: 'foc_dr' } },
};
const constatsDuSecond = (warhammer: Record<string, unknown> = {}) => constats({ ...SECOND, ...warhammer }, {}, COMPLETE);

it('le second chantier : complet, ou absent, il ne dit rien', () => {
    expect(constatsDuSecond()).toEqual([]);
    expect(constatsDuSecond({ corruption: undefined, prieres: undefined, magie: undefined, sorts: undefined, talents: undefined })).toEqual([]);
    // Une prière n'a pas de NI.
    expect(constatsDuSecond({ magie: undefined, sorts: [{ nom: 's1' }] })).toEqual([]);
});

it.each([
    ['des Points de Corruption absents', { corruption: { ...SECOND.corruption, points: 'x' } }, 'erreur jet.warhammer.corruption.points', '« x »'],
    ['une case Mutation qui ne prend qu’un nombre', { corruption: { ...SECOND.corruption, mutation: 'pc' } }, 'erreur jet.warhammer.corruption.mutation', 'champ texte'],
    ['une race oubliée', { corruption: { ...SECOND.corruption, race: undefined } }, 'erreur jet.warhammer.corruption.race', 'la race'],
    ['une Résistance qui n’est pas une Compétence', { corruption: { ...SECOND.corruption, resistance: 'pc' } }, 'erreur jet.warhammer.corruption.resistance', '« pc »'],
    ['un Péché en texte', { prieres: { peche: 'race' } }, 'erreur jet.warhammer.prieres.peche', 'champ nombre'],
    ['une Focalisation sans total', { magie: { focalisation: { sort: 'foc_sort' } } }, 'erreur jet.warhammer.magie.focalisation', 'le total'],
    ['une magie sans Sorts', { sorts: [] }, 'erreur jet.warhammer.sorts', 'aucune'],
    ['un Sort sans NI', { sorts: [{ nom: 's1' }] }, 'erreur jet.warhammer.sorts', 'NI'],
    ['un détail de Sort absent', { sorts: [{ nom: 's1', ni: 's1_ni', portee: 'x' }] }, 'erreur jet.warhammer.sorts', '« x »'],
    ['un Talent absent', { talents: [{ nom: 'x' }] }, 'erreur jet.warhammer.talents', '« x »'],
    ['aucun Talent', { talents: undefined }, 'avertissement jet.warhammer.talents', 'Âme pure'],
    ['une Force Mentale introuvable', { codes: { E: 'end' } }, 'erreur jet.warhammer.codes', 'où lire FM'],
])('le second chantier : signale %s', (_nom, warhammer, tete, extrait) => {
    expect(constatsDuSecond(warhammer).some(c => c.startsWith(`${tete} `) && c.includes(extrait))).toBe(true);
});
