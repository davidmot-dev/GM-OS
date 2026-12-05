import { beforeEach, describe, expect, it } from 'vitest';
import { competenceEnMoitie, pairesAuPlateau, peutSeResoudre, useCombatSpirituelStore } from './useCombatSpirituelStore';

/** Le magasin du combat spirituel (§ 315, T3) : les paires, une résolution par round, la retraite. */
const store = () => useCombatSpirituelStore.getState();
const engager = (a: string, b: string, round = 1) => {
    const r = store().engager(a, b, round);
    if (!r.ok) throw new Error(r.raison);
    return r.id;
};

beforeEach(() => store().clore());

describe('les paires engagées', () => {
    it('engage un esprit contre sa cible, et plusieurs esprits contre la même (p. 366)', () => {
        const un = engager('esprit-1', 'vasana');
        const deux = engager('esprit-2', 'vasana');
        expect(Object.keys(store().paires)).toEqual([un, deux]);
        expect(store().paires[un]).toMatchObject({ attaquantId: 'esprit-1', cibleId: 'vasana' });
    });

    it('refuse la même paire deux fois, et un combattant contre lui-même', () => {
        engager('esprit-1', 'vasana');
        expect(store().engager('esprit-1', 'vasana', 1)).toMatchObject({ ok: false });
        expect(store().engager('vasana', 'vasana', 1)).toMatchObject({ ok: false });
    });

    it('ne se résout qu’une fois par round ; le round suivant la rouvre (C18)', () => {
        const id = engager('esprit-1', 'vasana');
        expect(peutSeResoudre(store().paires[id], 1)).toBe(true);
        store().marquerResolue(id, 1);
        expect(peutSeResoudre(store().paires[id], 1)).toBe(false);
        expect(peutSeResoudre(store().paires[id], 2)).toBe(true);
    });

    it('le désengagement annoncé se garde jusqu’à la résolution du round', () => {
        const id = engager('esprit-1', 'vasana');
        store().annoncerLeDesengagement(id, 'b');
        expect(store().paires[id].desengagement).toBe('b');
        store().marquerResolue(id, 1);
        expect(store().paires[id].desengagement).toBeUndefined();
    });

    it('un esprit qui se retire ne réengage pas le même round (p. 370)', () => {
        const id = engager('esprit-1', 'vasana', 3);
        store().fermer(id, 3, true);
        expect(store().paires[id]).toBeUndefined();
        expect(store().engager('esprit-1', 'vasana', 3)).toMatchObject({ ok: false });
        expect(store().engager('esprit-1', 'vasana', 4)).toMatchObject({ ok: true });
    });

    it('une paire fermée sans retraite se rouvre aussitôt', () => {
        const id = engager('esprit-1', 'vasana', 3);
        store().fermer(id, 3);
        expect(store().engager('esprit-1', 'vasana', 3)).toMatchObject({ ok: true });
    });

    it('un combattant retiré du plateau sort de ses paires, à la lecture', () => {
        engager('esprit-1', 'vasana');
        engager('esprit-2', 'harald');
        expect(pairesAuPlateau(store().paires, ['esprit-1', 'vasana', 'harald']).map(p => p.attaquantId)).toEqual(['esprit-1']);
    });
});

describe('statut chamanique, armure spirituelle, clore', () => {
    it('garde le statut et l’armure par combattant, l’armure entière et jamais négative', () => {
        store().definirStatut('vishi', 'chaman');
        store().definirArmure('vishi', 3.7);
        store().definirArmure('vasana', -2);
        expect(store().statuts.vishi).toBe('chaman');
        expect(store().armures).toEqual({ vishi: 3, vasana: 0 });
    });

    it('« Clore » vide tout', () => {
        engager('esprit-1', 'vasana');
        store().definirStatut('vishi', 'chaman');
        store().marquerLaMoitie('esprit-1', 1);
        store().noterLeVaincu('esprit-1', 'vasana');
        store().noterLeSortAppris('esprit-1', 'Soins 2', 'vasana');
        expect(store().vaincus['esprit-1']).toEqual({ par: 'vasana', appris: 'Soins 2' });
        store().clore();
        expect(store()).toMatchObject({ paires: {}, statuts: {}, armures: {}, retraites: {}, moities: {}, vaincus: {} });
    });

    it('un échec critique 76-79 au round 3 : compétence de moitié aux rounds 4 et 5, pas après (p. 370)', () => {
        store().marquerLaMoitie('esprit-1', 3);
        const depuis = store().moities['esprit-1'];
        expect([3, 4, 5, 6].map(r => competenceEnMoitie(depuis, r))).toEqual([false, true, true, false]);
        expect(competenceEnMoitie(undefined, 4)).toBe(false);
    });
});
