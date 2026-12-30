import { describe, expect, it } from 'vitest';
import {
    aDesReserves, depenserUneReserve, gestesAvecLaChance, plafondsDesReserves, regagnerLaDetermination, type ReservesDeWarhammer,
} from './reservesDeWarhammer';
import { nommerLeJetDeWarhammer, opposerWarhammer, echelleDeWarhammer } from './jetDeWarhammer';
import { jugerLeTest } from './warhammer';
import { recuperationDesHeros } from '../../table/gestesDesHeros';

/** T7 (30/12/2026) : C19 à C21, p. 170-172. */
const R: ReservesDeWarhammer = { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're', chanceux: 't_ch', obstine: 't_ob' };
const SALUNDRA = { ch: 2, de: 3, dt: 1, re: 2 };

describe('les réserves', () => {
    it('le Destin et la Résilience plafonnent, les Talents ajoutent leur niveau', () => {
        expect(plafondsDesReserves(R, SALUNDRA)).toEqual({ chance: 3, determination: 2 });
        expect(plafondsDesReserves(R, { ...SALUNDRA, t_ch: 2, t_ob: '1' })).toEqual({ chance: 5, determination: 3 });
    });

    it('un point se dépense, une réserve vide ne passe pas sous 0', () => {
        expect(depenserUneReserve(R, 'chance', SALUNDRA)).toEqual({ ch: 1 });
        expect(depenserUneReserve(R, 'chance', { ...SALUNDRA, ch: 0 })).toBeNull();
        expect(depenserUneReserve(R, 'determination', {})).toBeNull();
    });

    it('perdre un point de Destin ou de Résilience rétrécit la réserve liée (p. 170)', () => {
        expect(depenserUneReserve(R, 'destin', { ...SALUNDRA, ch: 3 })).toEqual({ de: 2, ch: 2 });
        expect(depenserUneReserve(R, 'destin', SALUNDRA)).toEqual({ de: 2 });
        expect(depenserUneReserve(R, 'destin', { ...SALUNDRA, ch: 3, t_ch: 1 })).toEqual({ de: 2 });
        expect(depenserUneReserve(R, 'resilience', { ...SALUNDRA, dt: 2 })).toEqual({ re: 1, dt: 1 });
    });

    it('la Motivation rend un point, jamais au-delà du maximum', () => {
        expect(regagnerLaDetermination(R, SALUNDRA)).toEqual({ dt: 2 });
        expect(regagnerLaDetermination(R, { ...SALUNDRA, dt: 2 })).toBeNull();
    });

    it('un PNJ sans réserve n’en montre aucune', () => {
        expect(aDesReserves(R, { ch: '', de: 0 })).toBe(false);
        expect(aDesReserves(R, SALUNDRA)).toBe(true);
    });
});

describe('« Début de séance » (C20)', () => {
    const heros = (valeurs: Record<string, unknown>) => [{ joueurId: 'j', id: 'h', nom: 'Salundra', valeurs }];
    const rendre = (valeurs: Record<string, unknown>) => recuperationDesHeros(gestesAvecLaChance(undefined, R)!.debutDeSeance, heros(valeurs))[0].maj;

    it('la Chance remonte au Destin actuel, plus Chanceux ; rien d’autre ne bouge', () => {
        expect(rendre(SALUNDRA)).toEqual({ ch: 3 });
        expect(rendre({ ...SALUNDRA, t_ch: 1 })).toEqual({ ch: 4 });
        expect(rendre({ ...SALUNDRA, ch: 3 })).toEqual({});
    });

    it('s’ajoute aux gestes du pilote sans les remplacer, ni se doubler', () => {
        const sien = { finDeScene: [], debutDeSeance: [{ champ: 'xp', delta: 1 }] };
        expect(gestesAvecLaChance(sien, R)).toMatchObject({ finDeScene: [], debutDeSeance: [{ champ: 'xp' }, { champ: 'ch', delta: 'plein' }] });
        const deja = { debutDeSeance: [{ champ: 'ch', delta: 1 }] };
        expect(gestesAvecLaChance(deja, R)).toBe(deja);
    });

    it('un autre jeu garde ses gestes tels quels', () => {
        expect(gestesAvecLaChance(undefined, undefined)).toBeUndefined();
        const gestes = { finDeScene: [] };
        expect(gestesAvecLaChance(gestes, undefined)).toBe(gestes);
    });
});

describe('le DR ajouté après coup (C19)', () => {
    it('s’ajoute au DR et déplace la ligne, sans changer un échec en réussite', () => {
        expect(jugerLeTest(35, 54, {}, 2)).toMatchObject({ dr: 4, reussi: true, resultat: 'succes-impressionnant' });
        expect(jugerLeTest(71, 55, {}, 3)).toMatchObject({ dr: 1, reussi: false, resultat: 'echec-minime' });
        // 96-00 vaut au plus −1 ; la Chance s'ajoute ensuite.
        expect(jugerLeTest(97, 120, {}, 1).dr).toBe(0);
    });

    it('se dit au journal, et compte dans l’opposition', () => {
        const brut = { total: 21, modifier: 0, rolls: [], totalDisplay: '21' };
        expect(nommerLeJetDeWarhammer(brut, echelleDeWarhammer(54), {}, 1).totalDisplay).toBe('Succès Impressionnant, DR +4 (Chance +1) — 21 contre 54');
        const camp = (nom: string, de: number, bonusDR?: number) => ({ nom, de, valeur: 50, score: 50, ...(bonusDR ? { bonusDR } : {}) });
        expect(opposerWarhammer(camp('A', 30), camp('B', 20)).vainqueur).toBe('second');
        expect(opposerWarhammer(camp('A', 30, 2), camp('B', 20))).toMatchObject({ vainqueur: 'premier', dr: 1 });
    });
});
