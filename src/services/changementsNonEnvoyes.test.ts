import { describe, it, expect } from 'vitest';
import { jetonsAvecLesGestesNonEnvoyes, pingsAvecLesGestesNonEnvoyes } from './changementsNonEnvoyes';

const jeton = (id: string, x: number, y = 0) => ({ id, name: id, avatar: '', x, y, size: 1 });
const ping = (id: string) => ({ id, x: 1, y: 2, color: '#0f0', createdAt: 0 });

describe('les jetons qu’une fenêtre n’a pas encore envoyés', () => {
    it('sans geste en attente, la liste reçue est prise telle quelle', () => {
        const connus = [jeton('a', 1)];
        const recus = [jeton('a', 5)];
        expect(jetonsAvecLesGestesNonEnvoyes(recus, connus, connus)).toBe(recus);
    });

    it('le jeton déplacé ici garde sa place, les autres suivent le meneur', () => {
        const connus = [jeton('a', 1), jeton('b', 2)];
        const locaux = [jeton('a', 99), jeton('b', 2)];
        const recus = [jeton('a', 1), jeton('b', 77)];
        expect(jetonsAvecLesGestesNonEnvoyes(recus, locaux, connus)).toEqual([jeton('a', 99), jeton('b', 77)]);
    });

    it('un jeton retiré par le meneur reste retiré, même déplacé ici', () => {
        const connus = [jeton('a', 1), jeton('b', 2)];
        const locaux = [jeton('a', 99), jeton('b', 2)];
        expect(jetonsAvecLesGestesNonEnvoyes([jeton('b', 2)], locaux, connus)).toEqual([jeton('b', 2)]);
    });
});

describe('les pings qu’une fenêtre n’a pas encore envoyés', () => {
    it('sans geste en attente, la liste reçue est prise telle quelle', () => {
        const connus = [ping('p1')];
        const recus = [ping('p1'), ping('m1')];
        expect(pingsAvecLesGestesNonEnvoyes(recus, connus, connus)).toBe(recus);
    });

    it('un ping posé ici s’ajoute à ceux du meneur', () => {
        const recus = [ping('m1')];
        expect(pingsAvecLesGestesNonEnvoyes(recus, [ping('p1')], [])).toEqual([ping('m1'), ping('p1')]);
    });

    it('un ping retiré ici ne revient pas avec l’écho du meneur', () => {
        const connus = [ping('p1')];
        expect(pingsAvecLesGestesNonEnvoyes([ping('p1'), ping('m1')], [], connus)).toEqual([ping('m1')]);
    });

    it('un ping posé ici que le meneur a déjà n’est pas doublé', () => {
        expect(pingsAvecLesGestesNonEnvoyes([ping('p1')], [ping('p1')], [])).toEqual([ping('p1')]);
    });
});
