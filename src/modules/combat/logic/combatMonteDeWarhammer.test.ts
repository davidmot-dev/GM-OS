import { describe, expect, it } from 'vitest';
import type { RegleDeWarhammer } from '../../dice/systemes/jetDeWarhammer';
import { enChargeMontee, esquiveGeneeACheval, laMontureEnCible, quiAttaque, situationsDuPlateau, type CampAuPlateau } from './combatMonteDeWarhammer';
import { armesDuTest, compterLeCoup, silhouetteDe, type RegleDesBlessuresDeWarhammer } from './coupsDeWarhammer';

/** Le combat monté (T14, 01/01/2027) : critères C31 et C32, p. 163. Pages imprimées. */
const c = (id: string, monture?: { force?: number }) => ({ id, warhammer: { avantage: 0, ...(monture ? { monture } : {}) } });
const PLATEAU = [c('cavalier', { force: 45 }), c('autre', {}), c('pieton'), { id: 'neuf' }];
const camp = (id: string | undefined, nature: CampAuPlateau['nature'] = null, esquiveGenee = false): CampAuPlateau => ({ ...(id ? { id } : {}), nature, esquiveGenee });
const dites = (lanceur: CampAuPlateau, adverse: CampAuPlateau, visee?: 'cavalier' | 'monture') =>
    situationsDuPlateau({ plateau: PLATEAU, lanceur, adverse, ...(visee ? { visee } : {}) }).map(s => [s.pour, s.libelle, s.points, s.allumee]);
const PLUS_PETITE = 'Cible plus petite que la monture', VISE_LE_CAVALIER = 'Plus petit que la monture, vise le cavalier';

describe('les situations du combat monté (C31)', () => {
    it('+ 20 au cavalier contre un piéton, au corps à corps comme au tir', () => {
        for (const nature of ['corps-a-corps', 'projectiles'] as const) {
            expect(dites(camp('cavalier', nature), camp('pieton'))).toEqual([['lanceur', PLUS_PETITE, 20, true]]);
        }
        expect(dites(camp('cavalier', 'corps-a-corps'), camp('neuf'))).toHaveLength(1);
    });
    it('contre un autre cavalier, + 20 se propose éteint, sans malus', () => {
        expect(dites(camp('cavalier', 'corps-a-corps'), camp('autre'))).toEqual([['lanceur', PLUS_PETITE, 20, false]]);
    });
    it('− 10 pour viser le cavalier depuis le sol, ni au tir, ni contre la monture', () => {
        expect(dites(camp('pieton', 'corps-a-corps'), camp('cavalier'))).toEqual([['lanceur', VISE_LE_CAVALIER, -10, true]]);
        expect(dites(camp('pieton', 'projectiles'), camp('cavalier'))).toEqual([]);
        expect(dites(camp('pieton', 'corps-a-corps'), camp('cavalier'), 'monture')).toEqual([]);
    });
    it('au bon camp quand c’est l’autre qui attaque, l’Esquive du cavalier comprise', () => {
        expect(dites(camp('pieton'), camp('cavalier', 'corps-a-corps'))).toEqual([['adverse', PLUS_PETITE, 20, true]]);
        expect(dites(camp('cavalier', null, true), camp('pieton', 'corps-a-corps'))).toEqual([['adverse', VISE_LE_CAVALIER, -10, true], ['lanceur', 'Esquive à cheval', -20, true]]);
        expect(dites(camp('pieton', 'corps-a-corps'), camp('cavalier', null, true)).at(-1)).toEqual(['adverse', 'Esquive à cheval', -20, true]);
    });
    it('deux Tests de Corps à corps : celui qui lance attaque, l’autre pare', () => {
        expect(quiAttaque(camp('a', 'corps-a-corps'), camp('b', 'corps-a-corps'))).toBe('lanceur');
        expect(dites(camp('pieton', 'corps-a-corps'), camp('cavalier', 'corps-a-corps'))).toEqual([['lanceur', VISE_LE_CAVALIER, -10, true]]);
    });
    it('rien à pied, rien hors du plateau ; un piéton esquive librement', () => {
        expect(dites(camp('pieton', 'corps-a-corps'), camp('neuf', null, true))).toEqual([]);
        expect(dites(camp('cavalier', 'corps-a-corps'), camp(undefined))).toEqual([]);
        expect(dites(camp(undefined, 'corps-a-corps'), camp('pieton'))).toEqual([]);
    });
    it('s’ajoute à l’Empoignade, mais la monture n’est pas Empoignée', () => {
        const plateau = [{ id: 'a', warhammer: { avantage: 1, empoigneAvec: 'b', monture: {} } }, { id: 'b', warhammer: { avantage: 0, empoigneAvec: 'a' } }, c('t')];
        const points = (visee: 'cavalier' | 'monture') => situationsDuPlateau({ plateau, lanceur: camp('t', 'corps-a-corps'), adverse: camp('a'), visee }).map(s => s.points);
        expect([points('cavalier'), points('monture')]).toEqual([[10, -10], []]);
    });
    it('les clés distinguent le camp et l’adversaire : éteindre l’une laisse l’autre', () => {
        const cles = [camp('pieton'), camp('autre')].flatMap(cible => situationsDuPlateau({ plateau: PLATEAU, lanceur: camp('cavalier', 'corps-a-corps'), adverse: cible }).map(s => s.cle));
        expect(new Set(cles).size).toBe(2);
    });
});

describe('l’Esquive à cheval (p. 132, 163)', () => {
    const regle: RegleDeWarhammer = { caracteristiques: ['ag'], talents: [{ nom: 't1', niveau: 't1n' }], lignes: { l1: { nom: 'l1_nom' } } } as never;
    it('reconnaît l’Esquive par son libellé ou par la ligne de la fiche', () => {
        expect(esquiveGeneeACheval(regle, 'esq', {}, 'Esquive')).toBe(true);
        expect(esquiveGeneeACheval(regle, 'esq', {}, 'Athlétisme')).toBe(false);
        expect(esquiveGeneeACheval(regle, 'l1', { l1_nom: 'Esquive' }, 'Compétence 1')).toBe(true);
        expect(esquiveGeneeACheval(regle, undefined, {}, 'Esquive')).toBe(false);
    });
    it('Acrobaties équestres la rend libre', () => {
        expect(esquiveGeneeACheval(regle, 'esq', { t1: 'Acrobaties équestres', t1n: 1 }, 'Esquive')).toBe(false);
        expect(esquiveGeneeACheval(regle, 'esq', { t1: 'Ambidextre', t1n: 1 }, 'Esquive')).toBe(true);
    });
});

describe('la Charge et la monture visée (C32)', () => {
    const REGLE: RegleDesBlessuresDeWarhammer = { mecanique: 'warhammer', endurance: 'e', force: 'f', armures: { tete: 'pa' }, armes: [{ nom: 'arme', degats: 'degats' }], silhouette: 'sil' };
    const fiche = { f: 35, e: 30, pa: 2, arme: 'Lance', degats: '+BF +6', sil: 'Humanoïde' };
    const cavalier = { nom: 'Greta', nature: 'corps-a-corps' as const, valeurs: fiche, combattant: 'x' };
    it('la Force de la monture remplace celle du cavalier dans les Dégâts, sans toucher sa fiche', () => {
        const total = (valeurs: Record<string, unknown>) => armesDuTest(REGLE, valeurs, 'corps-a-corps')[0].degats?.total;
        expect([total(fiche), total(enChargeMontee(cavalier, REGLE, 45).valeurs)]).toEqual([9, 10]);
        expect(enChargeMontee(cavalier, REGLE, 45).combattant).toBe('x');
        expect(fiche.f).toBe(35);
    });
    it('la monture a quatre pattes, et ni l’armure ni les Points de Blessure de son cavalier', () => {
        const bete = laMontureEnCible(cavalier, REGLE);
        expect(bete).toEqual({ nom: 'La monture de Greta', nature: 'corps-a-corps', valeurs: { sil: 'Quadrupède' } });
        expect(silhouetteDe(REGLE, bete.valeurs).silhouette).toBe('quadrupede');
        expect(compterLeCoup({ regle: REGLE, degatsDArme: 7, dr: 2, zone: 'tete', valeursDeLaCible: bete.valeurs })).toMatchObject({ armure: 0, bonusDEndurance: 0, perte: 9 });
        expect(laMontureEnCible(cavalier, undefined).valeurs).toEqual({});
    });
});
