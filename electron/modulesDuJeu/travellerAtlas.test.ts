import { describe, it, expect } from 'vitest';
import * as v from '../../outils/traveller/vaisseau/moteur.mjs';
import * as A from '../../outils/traveller/vaisseau/mondes.mjs';
import manifeste from '../../outils/traveller/vaisseau/manifeste.json';
import { validerLeManifeste } from '../../outils/modules-du-jeu/contrat.mjs';
import type { CommandeVaisseau, EtatVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';

/**
 * **TRV-M4 — Atlas des mondes** (28/11/2026, spécification
 * `documentation/Planning/2026-11-28-traveller-atlas-des-mondes.md`). Livre de règles v2.2, pages
 * imprimées : création de mondes et d'univers p. 242-257.
 */
const MJ = { role: 'mj' as const };
const appliquer = (e: EtatVaisseau, id: string, charge: Record<string, unknown> = {}) => v.appliquerCommande(e, { id, charge } as CommandeVaisseau, MJ);
const avec = (...cs: [string, Record<string, unknown>?][]) => cs.reduce<EtatVaisseau>((e, [id, charge]) => appliquer(e, id, charge ?? {}), v.creerEtat());
const suite = (des: number[]) => { const d = [...des]; return () => d.shift()!; };
/** Un monde tiré dé par dé : B666788-7, bases M et S, géante gazeuse (voir l'essai C2). */
const DES_DU_MONDE = [4, 4, 3, 4, 3, 4, 3, 4, 4, 5, 4, 4, 2, 3, 3, 4, 4, 2, 4, 3, 4, 5, 5, 3, 4, 4, 3, 4, 5, 4, 3, 3];
const monde = (nom: string, profil: string, hex: string, extra: Record<string, unknown> = {}) => ['noter-monde', { monde: { nom, profil, hex, ...extra } }] as [string, Record<string, unknown>];

describe('les tables de l’atlas', () => {
    it('C1 · la carte : 80 hexagones, numérotés colonne-ligne, et la distance en parsecs (p. 243, 256)', () => {
        expect(A.TOUS_LES_HEX).toHaveLength(80);
        expect([A.TOUS_LES_HEX[0], A.TOUS_LES_HEX[79]]).toEqual(['0101', '0810']);
        // La carte du livre : 2205 touche 2106 et 2306 ; 2204 est à deux hexagones de 2106.
        expect([A.distance('2205', '2106'), A.distance('2205', '2306'), A.distance('2204', '2106'), A.distance('0101', '0201'), A.distance('0101', '0810')]).toEqual([1, 1, 2, 1, 13]);
        expect([A.hexValide('0810'), A.hexValide('0911'), A.hexValide('0100')]).toEqual([true, false, false]);
    });

    it('C2 · un monde généré selon le livre, jet par jet (p. 245-256)', () => {
        // Dimension 2D (4 + 4) − 2 = 6 ; Atmosphère 2D (3 + 4) − 7 + 6 = 6 ; température 2D 7, tempéré ; Hydrographie 2D 7 − 7 + 6 = 6 ;
        // Population 2D (4 + 5) − 2 = 7 ; Gouvernement 2D 8 − 7 + 7 = 8 ; 1 faction (D3 : 1D 2), Gouvernement 6, puissance 2D 8 ;
        // culture 24 ; Loi 2D 7 − 7 + 8 = 8 ; astroport 2D 10 = B ; NT 1D 3 + 4 (astroport B) = 7 ; bases : M 2D 8 (8+), N 2D 7 (8+), S 2D 9 (9+) ;
        // géante gazeuse 2D 6.
        const g = A.genererMonde(suite(DES_DU_MONDE));
        expect(g.monde).toMatchObject({ profil: 'B666788-7', temperature: 'tempere', culture: 24, bases: ['M', 'S'], geante: true, codes: ['Ag', 'Ga', 'Ri'],
            factions: [{ gouvernement: 6, puissance: 'groupe notable' }] });
        expect([g.ambre, g.ntSousLeMinimum]).toEqual([false, false]);
        expect(A.CULTURES[24]).toBe('Honorable');
    });

    it('C2 · NT et ses MD, NT minimal, zone Ambre à examiner, présence selon la densité', () => {
        expect(A.mdDuNt({ astroport: 'A', taille: 0, atmosphere: 0, hydro: 0, population: 9, gouvernement: 7 })).toBe(6 + 2 + 1 + 1 + 2 + 2);
        expect([A.ntMinimal(1), A.ntMinimal(11), A.ntMinimal(6)]).toEqual([8, 9, 0]);
        expect([A.ambreAExaminer({ atmosphere: 10, gouvernement: 4, loi: 4 }), A.ambreAExaminer({ atmosphere: 6, gouvernement: 4, loi: 0 }),
            A.ambreAExaminer({ atmosphere: 6, gouvernement: 4, loi: 4 })]).toEqual([true, true, false]);
        expect(A.hexagonesOccupes(() => 3, 'normale')).toHaveLength(0);
        expect(A.hexagonesOccupes(() => 3, 'dense', ['0101'])).toHaveLength(79);
    });

    it('C5 · les routes commerciales : table p. 244, moins de quatre parsecs, route de Saut 1 ou 2 (p. 245)', () => {
        const m = (hex: string, codes: string[], astroport = 'C', geante = false) => ({ hex, codes, astroport, geante });
        expect(A.routesCommerciales([m('0101', ['In']), m('0102', ['As'])])).toEqual([['0101', '0102']]);
        expect(A.routesCommerciales([m('0101', ['In']), m('0102', ['Ri'])])).toEqual([]);
        // Trois parsecs sans point de ravitaillement entre eux : pas de route ; une géante gazeuse en 0102 l'ouvre.
        expect(A.routesCommerciales([m('0101', ['In']), m('0104', ['Ni'])])).toEqual([]);
        expect(A.routesCommerciales([m('0101', ['In']), m('0104', ['Ni']), m('0102', [], 'X', true)])).toEqual([['0101', '0104']]);
        expect(A.routesCommerciales([m('0101', ['Hi']), m('0105', ['Ag']), m('0103', [], 'B')])).toEqual([]);
    });
});

describe('l’atlas dans le module du vaisseau', () => {
    it('le manifeste passe en version de données 4 (5 depuis TRV-M5)', () => {
        expect(validerLeManifeste(manifeste)).toEqual([]);
        expect(manifeste.versionDonnees).toBeGreaterThanOrEqual(4);
    });

    it('C3 · proposer un monde, le garder et le nommer ; corrigé, il devient « généré puis modifié »', () => {
        let e = avec(['atlas', { nom: 'La Traverse de Sel', densite: 'normale' }], ['generer-monde', { hex: '0305', des: DES_DU_MONDE }]);
        expect(e.atlas.proposition).toMatchObject([{ hex: '0305', monde: { profil: 'B666788-7' } }]);
        expect(e.journal.at(-1)).toContain('Proposition 0305 : B666788-7 MS G Ag Ga Ri');
        e = appliquer(e, 'garder-proposition', { hex: '0305', nom: 'Jenghe' });
        expect(e.commerce.mondes[0]).toMatchObject({ id: 'jenghe', nom: 'Jenghe', hex: '0305', provenance: 'livre', connu: false, bases: ['M', 'S'] });
        expect(e.atlas.proposition).toEqual([]);
        const vu = appliquer(e, 'corriger-monde', { mondeId: 'jenghe', connu: true, notes: 'Le patron du bar doit de l’argent.' });
        expect(vu.commerce.mondes[0]!.provenance).toBe('livre');
        expect(appliquer(e, 'corriger-monde', { mondeId: 'jenghe', population: 9 }).commerce.mondes[0]).toMatchObject({ provenance: 'modifie', codes: ['Ga', 'Hi'] });
        expect(() => appliquer(e, 'generer-monde', { hex: '0305' })).toThrow(/déjà un monde/);
    });

    it('C2, C3 · générer tout le sous-secteur, puis tout garder sous « Monde XXYY »', () => {
        let e = avec(['atlas', { densite: 'dense' }], monde('Regina', 'A788899-C', '0104'));
        e = appliquer(e, 'generer-sous-secteur');
        expect(e.atlas.proposition.length).toBeGreaterThan(0);
        expect(e.atlas.proposition.some(p => p.hex === '0104')).toBe(false);
        e = appliquer(e, 'garder-proposition');
        expect(e.commerce.mondes.length).toBe(1 + e.commerce.mondes.filter(m => m.provenance === 'livre').length);
        expect(e.commerce.mondes.find(m => m.provenance === 'livre')!.nom).toMatch(/^Monde \d{4}$/);
    });

    it('C4, C5 · un monde choisi par le meneur ; un seul par hexagone ; les voies et les routes', () => {
        let e = avec(monde('Regina', 'A788899-C', '0104', { bases: ['N', 'S'], geante: true }), monde('Pixie', 'B544A48-9', '0105'));
        expect(e.commerce.mondes[0]).toMatchObject({ provenance: 'meneur', connu: false, bases: ['N', 'S'], geante: true });
        expect(() => appliquer(e, 'noter-monde', { monde: { nom: 'Autre', profil: 'C000000-0', hex: '0104' } })).toThrow(/déjà un monde/);
        e = appliquer(e, 'voie', { a: '0105', b: '0104' });
        expect(e.atlas.voies).toEqual([['0104', '0105']]);
        expect(appliquer(e, 'voie', { a: '0104', b: '0105' }).atlas.voies).toEqual([]);
        // Regina (Ht Ri) et Pixie (B544A48-9 : Hi In) : aucune paire de la table p. 244 ; pas de route.
        expect(v.vuePour(e, MJ).atlas.routes).toEqual([]);
    });

    it('C6 · l’escale et la destination sur la carte donnent les parsecs ; trop loin, refusé', () => {
        let e = avec(monde('Regina', 'A788899-C', '0104'), monde('Jenghe', 'B544548-9', '0305'), monde('Loin', 'C544548-9', '0810'), ['escale', { mondeId: 'regina' }]);
        e = appliquer(e, 'destination', { mondeId: 'jenghe' });
        expect(e.commerce.destination).toEqual({ mondeId: 'jenghe', parsecs: 2 });
        expect(() => appliquer(e, 'destination', { mondeId: 'loin' })).toThrow(/Loin est à 10 parsecs/);
        expect(appliquer(e, 'destination', { mondeId: 'loin', parsecs: 4 }).commerce.destination!.parsecs).toBe(4);
        expect(() => appliquer(e, 'retirer-monde', { mondeId: 'jenghe' })).toThrow(/sert au commerce/);
        expect(appliquer(e, 'retirer-monde', { mondeId: 'loin' }).commerce.mondes.map(m => m.id)).toEqual(['regina', 'jenghe']);
    });

    it('C7 · la tablette voit les mondes connus, sans factions, culture, notes ni provenance', () => {
        let e = avec(['generer-monde', { hex: '0305', des: DES_DU_MONDE }], ['garder-proposition', { hex: '0305', nom: 'Jenghe' }], monde('Secret', 'C544548-9', '0707'));
        e = appliquer(e, 'corriger-monde', { mondeId: 'jenghe', connu: true, notes: 'Secret du meneur' });
        const vue = v.vuePour(e, { role: 'joueur', personnageId: 'kathya' });
        expect(vue.commerce.mondes.map(m => m.nom)).toEqual(['Jenghe']);
        expect(vue.commerce.mondes[0]).toMatchObject({ factions: [], culture: null, notes: '', bases: ['M', 'S'], hex: '0305' });
        expect(vue.atlas.proposition).toEqual([]);
        expect(v.vuePour(e, MJ).commerce.mondes).toHaveLength(2);
    });

    it('C8 · un état de la version 3 : les mondes du commerce entrent dans l’atlas, connus, choisis par le meneur', () => {
        const e = avec(['escale', { monde: { nom: 'Regina', profil: 'A788899-C' } }]);
        const ancien = { ...e, version: 3, commerce: { ...e.commerce, mondes: e.commerce.mondes.map(({ hex: _h, bases: _b, geante: _g, temperature: _t, factions: _f, culture: _c, provenance: _p, connu: _k, notes: _n, ...m }) => m) } };
        const { atlas: _atlas, flotte: _flotte, ...v3 } = ancien;
        const migre = v.migrerEtat(v3, 3);
        expect(migre.commerce.mondes[0]).toMatchObject({ nom: 'Regina', hex: null, provenance: 'meneur', connu: true });
        expect(migre.atlas).toEqual(v.creerAtlas());
        expect(migre).toEqual(e);
    });
});
