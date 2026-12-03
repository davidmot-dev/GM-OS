import { describe, expect, it } from 'vitest';
import * as ecurie from '../../../../outils/pendragon/modules/ecurie';
import type { Reflet } from '../../../../outils/pendragon/modules/commun';
import { creerRefletPendragon } from './raccordPendragon';

/**
 * **L'élevage dans le module Écurie** (03/12/2026, « ok fait l'élevage » ; § 312) — Livre du joueur p. 184-187.
 * Les dés se donnent face par face : `de(f)` = ⌊alea × f⌋ + 1.
 */
const mj = { role: 'mj' as const }, pj = { role: 'joueur' as const, personnageId: 'alice' };
const contexte = { personnages: [{ id: 'alice', nom: 'Aélis' }, { id: 'bob', nom: 'Meirion' }] };
const reflet: Reflet = { campagneId: 'c', personnageId: 'alice', nom: 'Aélis',
    champs: { horses_war_hp: 55, horses_war_constitution: 15, horses_war_size: 40, horses_war_damage: 6, horses_best_type: 'Roncin',
        destrier_personnalite: 'Loyal ; Courageux', destrier_robe: 'Gris', ecurie_best_personnalite: 'Têtu' },
    libelles: {}, regle: { caracteristiques: [], passions: [], experience: {}, opposes: {}, gloire: 'identity_glory' }, inspiration: null, passions: null, honneur: null };
const des = (...faces: [number, number][]) => { let i = 0; return () => { const x = faces[i++]; if (!x) throw new Error('Dé de trop.'); return (x[1] - 0.5) / x[0]; }; };
const seed = () => ecurie.appliquerCommande(ecurie.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte);
const elever = (s: unknown, charge: object, alea: () => number = () => 0) => ecurie.appliquerCommande(s, { id: 'elevage', charge: { personnageId: 'alice', motif: 'Recette', ...charge } }, mj, contexte, alea);
const agir = (s: unknown, charge: object, alea: () => number = () => 0) => ecurie.appliquerCommande(s, { id: 'agir', charge: { personnageId: 'alice', cheval: 'war', motif: 'Recette', ...charge } }, mj, contexte, alea);
const naissance = () => elever(seed(), { operation: 'naissance', nom: 'Fleur-de-Lune', type: 'Roncin, normal', robe: 'Alezan',
    parents: [{ source: 'fiche', cheval: 'war' }, { source: 'fiche', cheval: 'best' }] }, des([6, 2], [6, 5], [6, 1]));

describe('C1, C2 · ce qui fait un cheval, écrit sur sa ligne par le reçu', () => {
    it('la personnalité : 1D3 traits de la table 10.5', () => {
        const s = agir(seed(), { operation: 'personnalite' }, des([3, 2], [20, 6], [20, 13]));
        expect(s.ecriture?.apres).toEqual({ destrier_personnalite: 'Alerte ; Têtu' });
    });
    it('la robe, l’âge, les tours', () => {
        expect(agir(seed(), { operation: 'robe', robe: 'blanc' }).ecriture?.apres).toEqual({ destrier_robe: 'Blanc' });
        expect(agir(seed(), { operation: 'age', age: 9 }).ecriture?.apres).toEqual({ destrier_age: 9 });
        expect(agir(seed(), { operation: 'tours', tours: ['Danse', 'Rien'] }).ecriture?.apres).toEqual({ destrier_tours: 'Danse' });
        expect(() => agir(seed(), { operation: 'robe', robe: 'Pie' })).toThrow(/Robe inconnue/);
    });
    it('les champs d’élevage sont lus par le reflet, comme ceux de l’état des chevaux', () => {
        const r = creerRefletPendragon('c', 'alice', 'A', { destrier_robe: 'Gris', ecurie_best_age: 3, secret: 'NON' }, {}, []);
        expect(r.champs).toEqual({ destrier_robe: 'Gris', ecurie_best_age: 3 });
    });
});

describe('C3 · une naissance', () => {
    it('du destrier et du roncin : un roncin, la robe choisie, les traits hérités sur 1D6 de 1 à 3', () => {
        const s = naissance();
        expect(s.poulains).toEqual([expect.objectContaining({ nom: 'Fleur-de-Lune', type: 'Roncin, normal', robe: 'Alezan', age: 0,
            personnalite: ['Loyal', 'Têtu'], parents: ['Destrier', 'Roncin'] })]);
        expect(s.ecriture).toBeNull();
        expect(s.journal.at(-1)?.texte).toMatch(/Loyal 2 transmis, Courageux 5 non, Têtu 1 transmis/);
    });
    it('le livre refuse un destrier né d’un roncin (p. 184), sans rien changer', () => {
        const s = seed(), avant = JSON.stringify(s);
        expect(() => elever(s, { operation: 'naissance', nom: 'X', type: 'Destrier, normal', robe: '', parents: [{ source: 'fiche', cheval: 'war' }, { source: 'fiche', cheval: 'best' }] }))
            .toThrow(/que par des destriers/);
        expect(JSON.stringify(s)).toBe(avant);
    });
});

describe('C4 · les années et le placement', () => {
    it('une année passe : les poulains de ce chevalier vieillissent d’un an', () => {
        let s = naissance();
        s = elever(s, { operation: 'annee' }); s = elever(s, { operation: 'annee' });
        expect(s.poulains[0]!.age).toBe(2);
        expect(s.journal.at(-1)?.texte).toMatch(/2 ans \(trop jeune pour le dressage\)/);
    });
    it('placer prépare la ligne par le reçu ; le poulain ne quitte la liste qu’à l’application', () => {
        const n = naissance(), id = n.poulains[0]!.id;
        const s = elever(n, { operation: 'placer', poulainId: id, cheval: 'other_0' });
        expect(s.ecriture?.apres).toMatchObject({ horses_other_0_type: 'Roncin, normal', horses_other_0_movement: 16, ecurie_other_0_robe: 'Alezan',
            ecurie_other_0_age: 0, ecurie_other_0_personnalite: 'Loyal ; Têtu', ecurie_other_0_perdus: 0 });
        const annule = ecurie.terminerEcriture(s, 'alice', s.ecriture!.id, false, false, 'Annulé');
        expect(annule.poulains).toHaveLength(1); expect(annule.placement).toBeNull();
        const relu = ecurie.appliquerCommande(annule, { id: 'reflet', charge: reflet }, mj, contexte);
        const s2 = elever(relu, { operation: 'placer', poulainId: id, cheval: 'other_0' });
        const applique = ecurie.terminerEcriture(s2, 'alice', s2.ecriture!.id, true, false, 'Appliqué');
        expect(applique.poulains).toEqual([]);
    });
    it('le destrier refuse un poulain qui n’est pas de combat', () => {
        const n = naissance();
        expect(() => elever(n, { operation: 'placer', poulainId: n.poulains[0]!.id, cheval: 'war' })).toThrow(/cheval de combat/);
    });
});

describe('les droits et la sauvegarde', () => {
    it('le joueur voit ses seuls poulains ; seul le meneur fait naître', () => {
        const s = naissance();
        expect(ecurie.vuePour(s, pj, contexte).poulains).toHaveLength(1);
        expect(ecurie.vuePour(s, { role: 'joueur', personnageId: 'bob' }, contexte).poulains).toEqual([]);
        expect(() => ecurie.appliquerCommande(s, { id: 'elevage', charge: { operation: 'annee', personnageId: 'alice', motif: 'x' } }, pj, contexte)).toThrow();
    });
    it('un registre d’avant l’élevage reste valide : les poulains partent vides', () => {
        const ancien = { ...ecurie.creerEtat() } as Record<string, unknown>; delete ancien.poulains; delete ancien.placement;
        expect(ecurie.validerEtat(ancien)).toMatchObject({ poulains: [], placement: null });
    });
});

describe('l’armure portée (table 10.7, 03/12/2026)', () => {
    it('la décision « harnois » écrit l’armure portée par le reçu, et avertit sans refuser', () => {
        const s = agir(seed(), { operation: 'harnois', harnois: 'Gambison, complet' });
        expect(s.ecriture?.apres).toEqual({ destrier_harnois: 'Gambison, complet' });
        expect(s.ecriture?.motif).toMatch(/armure \+4, 4 au total.*la FOR du cheval n'est pas connue/);
        expect(agir(seed(), { operation: 'harnois', harnois: '' }).ecriture?.apres).toEqual({ destrier_harnois: '' });
        expect(() => agir(seed(), { operation: 'harnois', harnois: 'Plates' })).toThrow(/table 10.7/);
    });
});
