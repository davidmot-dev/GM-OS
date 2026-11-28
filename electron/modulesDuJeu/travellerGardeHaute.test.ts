import { describe, it, expect } from 'vitest';
import * as v from '../../outils/traveller/vaisseau/moteur.mjs';
import * as C from '../../outils/traveller/vaisseau/combat.mjs';
import type { CommandeVaisseau, EtatVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';

/**
 * **TRV-M5 — l'armement de *Garde Haute* dans le duel** (28/11/2026, spécification
 * `documentation/Planning/2026-11-28-traveller-garde-haute.md`). Garde Haute v2, pages imprimées :
 * armes et écrans p. 26-42, chasseurs p. 100-101.
 */
const MJ = { role: 'mj' as const };
const appliquer = (e: EtatVaisseau, id: string, charge: Record<string, unknown> = {}) => v.appliquerCommande(e, { id, charge } as CommandeVaisseau, MJ);
const avec = (...cs: [string, Record<string, unknown>?][]) => cs.reduce<EtatVaisseau>((e, [id, charge]) => appliquer(e, id, charge ?? {}), v.creerEtat());

describe('les tables de Garde Haute', () => {
    it('C1 · armes, montures et Points d’emport (p. 26-36)', () => {
        expect(C.ARMES['baie-m-mesons']).toMatchObject({ famille: 'baie-m', nt: 12, portee: 'longue', des: 6, sansBlindage: true, rayonnement: true });
        expect(C.ARMES['baie-g-torpilles']).toMatchObject({ salve: 30, stock: 360, torpille: true });
        expect(C.ARMES['baie-p-missiles']).toMatchObject({ salve: 12, stock: 144 });
        expect(C.ARMES['barbette-fusion']).toMatchObject({ des: 5, ap: 3 });
        expect([C.multiplicateurDe('barbette-plasma'), C.multiplicateurDe('baie-m-fusion'), C.multiplicateurDe('baie-g-particules'), C.multiplicateurDe('spinale-mesons'), C.multiplicateurDe('baie-p-missiles')])
            .toEqual([3, 20, 100, 1000, 1]);
        expect([C.pointsDEmport(250), C.pointsDEmport(20), C.pointsDEmport(50), C.pointsDEmport(80)]).toEqual([2, 1, 2, 3]);
        expect([C.MONTURES['baie-m'].points, C.MONTURES['baie-g'].points, C.MONTURES.ecran.points]).toEqual([1, 5, 0]);
        expect(C.pointsDeLaMonture({ monture: 'spinale', armes: ['spinale-mesons'], facteur: 2 })).toBe(150);
        expect([C.armePermise('barbette', 'barbette-ions'), C.armePermise('tourelle-triple', 'baie-p-fusion'), C.armePermise('baie-p', 'baie-p-fusion')]).toEqual([true, false, true]);
    });

    it('C2 · dégâts : AP, mésons, multiplicateurs, spinales en pourcentage (p. 30-36)', () => {
        // « Une baie de canons à mésons moyenne peut infliger 6D x 20 dégâts » (p. 32), sans blindage.
        expect(C.degatsDirects({ arme: 'baie-m-mesons', des: [1, 2, 3, 4, 5, 6], effet: 0, blindage: 15 })).toEqual({ brut: 21, net: 420 });
        expect(C.degatsDirects({ arme: 'barbette-fusion', des: [2, 2, 2, 2, 2], effet: 1, blindage: 5 }).net).toBe((11 - 2) * 3);
        expect(C.degatsDirects({ arme: 'spinale-particules', des: Array(8).fill(5), effet: 0, blindage: 10 }).net).toBe(28 * 1000);
        expect(C.blindageContre('baie-p-em', 14)).toBe(4);
    });

    it('C2 · MD des baies et spinales selon la cible et la portée ; Frappe orbitale (p. 30-35)', () => {
        expect(C.mdDeTaille('baie-p-fusion', 100)).toBe(-4);
        expect(C.mdDeTaille('baie-p-fusion', 1500)).toBe(-2);
        expect(C.mdDeTaille('baie-p-missiles', 100)).toBe(0);
        expect([C.mdDeTaille('spinale-mesons', 4000), C.mdDeTaille('spinale-mesons', 8000), C.mdDeTaille('spinale-mesons', 20_000)]).toEqual([-8, -4, 0]);
        expect([C.mdSpinaleDePortee('courte', 60_000), C.mdSpinaleDePortee('adjacente', 300_000), C.mdSpinaleDePortee('moyenne', 5000)]).toEqual([-4, -10, 0]);
        expect(C.mdDAttaque({ zone: 'courte', arme: 'baie-p-frappe-canon', tonnageCible: 400 }).md).toBe(1 - 2 - 8);
        expect(C.mdDAttaque({ zone: 'moyenne', arme: 'laser-pulse', tonnageCible: 400, chasseurs: 6 }).md).toBe(2 + 5);
    });

    it('C3 · munitions, temps de vol, attrition, torpilles (p. 36-40)', () => {
        expect([C.roundsDeVol('lointaine', 15), C.roundsDeVol('longue', 6), C.roundsDeVol('moyenne', 6), C.roundsDeVol('tres-longue', 12), C.roundsDeVol('longue')]).toEqual([7, 4, 1, 3, 1]);
        expect([C.apresAttrition(24, 10, 'standard'), C.apresAttrition(24, 4, 'standard'), C.apresAttrition(24, 10, 'longue-portee'), C.apresAttrition(6, 10, 't-standard')]).toEqual([6, 24, 24, 6]);
        expect(C.mdDeLaSalve({ missiles: 3, ntTireur: 12, ntCible: 12, zone: 'longue', lointaine: false, munition: 't-standard', tonnageCible: 400 }).md).toBe(3 + 1 - 2);
        expect(C.mdDeLaSalve({ missiles: 1, ntTireur: 12, ntCible: 12, zone: 'longue', lointaine: false, munition: 't-anti-radiation', tonnageCible: 5000 }).md).toBe(1 + 1 + 6);
        // Un missile nucléaire : 1DD, ×10, moins le blindage, × Effet.
        expect(C.degatsDeLaSalve({ des: [3], effet: 2, missiles: 4, blindage: 5, munition: 'nucleaire' })).toBe(50);
        expect(C.degatsDeLaSalve({ des: Array(8).fill(3), effet: 1, missiles: 1, blindage: 12, munition: 't-antimatiere-impulsion' })).toBe(22);
        expect(C.munitionsPossibles('baie-p-torpilles')).toContain('t-nucleaire');
        expect(C.munitionsPossibles('rampe-missiles')).not.toContain('t-nucleaire');
    });

    it('C4 · batteries de défense et écrans (p. 40-41)', () => {
        expect(C.interceptionDeLaBatterie({ batterie: 'batterie-laser-2', des: [2, 2, 2, 2], munition: 'leurre' })).toBe(6);
        expect(C.interceptionDeLaBatterie({ batterie: 'batterie-gauss-1', des: [5, 5], munition: 'avance' })).toBe(4);
        expect(C.interceptionDeLaBatterie({ batterie: 'batterie-laser-1', des: [4, 5], munition: 't-standard' })).toBe(4);
        expect(C.ecranApplicable('mesons', { arme: 'baie-m-mesons' })).toBe(true);
        expect(C.ecranApplicable('nucleaire', { munition: 'nucleaire' })).toBe(true);
        expect(C.ecranApplicable('nucleaire', { arme: 'barbette-plasma' })).toBe(false);
        expect(C.reductionDeLEcran({ type: 'mesons', ecrans: 1, des: [3, 4], effet: 2 })).toBe(140);
        expect([C.desDeLEcran({ type: 'nucleaire', ecrans: 3 }), C.desDeLEcran({ type: 'nucleaire', ecrans: 10, enDD: true })]).toEqual([6, 2]);
    });

    it('C5 · critiques des grands vaisseaux (p. 27)', () => {
        expect([C.critiquePossible('tourelle', 2000), C.critiquePossible('tourelle', 2400), C.critiquePossible('baie-p', 12_000), C.critiquePossible('baie-m', 12_000),
            C.critiquePossible('baie-m', 200_000), C.critiquePossible('spinale', 900_000)]).toEqual([true, false, false, true, false, true]);
    });
});

describe('le duel avec l’armement de Garde Haute', () => {
    it('C1 · les Points d’emport bornent les montures ; une spinale ne dépasse pas la moitié du vaisseau', () => {
        let e = avec(['choisir-vaisseau', { modele: 'franc-marchand', nom: 'Beowulf' }], ['monture', { vaisseau: 'voyageurs', monture: 'barbette', arme: 'barbette-fusion' }]);
        expect(() => appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'baie-g', arme: 'baie-g-fusion' })).toThrow(/Points d’emport/);
        e = appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'baie-p', arme: 'baie-p-torpilles' });
        expect(e.vaisseau!.armes[1]).toMatchObject({ munitions: 36, munition: 't-standard', facteur: 1 });
        expect(() => appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'ecran', arme: 'ecran-mesons' })).not.toThrow();
        expect(() => appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'tourelle-simple' })).toThrow(/Points d’emport/);
        expect(() => appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'spinale', arme: 'spinale-em' })).toThrow(/moitié/);
        e = appliquer(e, 'charger', { vaisseau: 'voyageurs', montureId: e.vaisseau!.armes[1]!.id, munition: 't-nucleaire' });
        expect(e.vaisseau!.armes[1]).toMatchObject({ munition: 't-nucleaire', munitions: 36 });
        expect(() => appliquer(e, 'charger', { vaisseau: 'voyageurs', montureId: e.vaisseau!.armes[1]!.id, munition: 'nucleaire' })).toThrow(/ne se tire pas/);
    });

    it('C3 · une baie de torpilles lance trois torpilles, au vol de leur Poussée', () => {
        let e = avec(['choisir-vaisseau', { modele: 'franc-marchand', nom: 'Beowulf' }], ['monture', { vaisseau: 'voyageurs', monture: 'baie-p', arme: 'baie-p-torpilles' }]);
        const baie = e.vaisseau!.armes[0]!.id;
        e = appliquer(appliquer(e, 'charger', { vaisseau: 'voyageurs', montureId: baie, munition: 't-avancee' }), 'combat-commencer', {});
        e = appliquer(e, 'adversaire', { modele: 'corvette-de-patrouille', zone: 'tres-longue' });
        e = appliquer(appliquer(e, 'initiative', { total: 7, des: [1, 1] }), 'phase-suivante');
        e = appliquer(e, 'attaque', { source: 'voyageurs', montureId: baie, cible: e.combat!.adversaires[0]!.id });
        expect(e.combat!.salves[0]).toMatchObject({ missiles: 3, munition: 't-avancee', arrivee: 1 + 2, famille: 'baie-p' });
        expect(e.vaisseau!.armes[0]!.munitions).toBe(33);
    });

    it('C6 · un escadron de chasseurs : coque additionnée, un chasseur perdu par coque d’appareil et par critique', () => {
        let e = avec(['choisir-vaisseau', { modele: 'franc-marchand', nom: 'Beowulf' }], ['monture', { vaisseau: 'voyageurs', monture: 'tourelle-simple' }]);
        const t = e.vaisseau!.armes[0]!.id;
        e = appliquer(appliquer(e, 'armer', { vaisseau: 'voyageurs', montureId: t, place: 0, arme: 'laser-pulse' }), 'combat-commencer', {});
        e = appliquer(e, 'adversaire', { modele: 'chasseur-leger', escadron: { chasseurs: 6 }, zone: 'courte' });
        const esc = e.combat!.adversaires[0]!;
        expect(esc).toMatchObject({ coqueMax: 24, coque: 24, escadron: { chasseurs: 6, coqueUnitaire: 4, perdus: 0 } });
        e = appliquer(appliquer(e, 'initiative', { total: 12, des: [1, 1] }), 'phase-suivante');
        // Effet 7 − évitement 1 = 6 ; 2D (6 + 6) + 6 − blindage 2 = 16 : quatre chasseurs ; le critique en abat un cinquième.
        e = appliquer(e, 'attaque', { source: 'voyageurs', montureId: t, cible: esc.id, effet: 7, des: [6, 6] });
        expect(e.combat!.adversaires[0]).toMatchObject({ coque: 8, escadron: { perdus: 5 } });
        expect(() => appliquer(e, 'adversaire', { modele: 'chasseur-leger', escadron: { chasseurs: 13 } })).toThrow(/2 à 12/);
    });

    it('C2 · une arme à ions retire de l’Énergie, rendue après le round suivant', () => {
        let e = avec(['choisir-vaisseau', { modele: 'franc-marchand', nom: 'Beowulf' }], ['monture', { vaisseau: 'voyageurs', monture: 'barbette', arme: 'barbette-ions' }]);
        const b = e.vaisseau!.armes[0]!.id;
        e = appliquer(appliquer(e, 'combat-commencer', {}), 'adversaire', { modele: 'corvette-de-patrouille', zone: 'moyenne' });
        const id = e.combat!.adversaires[0]!.id, energie = e.combat!.adversaires[0]!.energie;
        e = appliquer(appliquer(e, 'initiative', { total: 12, des: [1, 1] }), 'phase-suivante');
        // Effet 1 − évitement 1 = 0 : 7D (7) + 0, × 3 = 21 d'Énergie, jusqu'à la fin du round suivant.
        e = appliquer(e, 'attaque', { source: 'voyageurs', montureId: b, cible: id, effet: 1, des: [1, 1, 1, 1, 1, 1, 1] });
        expect(e.combat!.adversaires[0]!.energie).toBe(Math.max(0, energie - 21));
        expect(e.combat!.adversaires[0]!.ions).toEqual({ energie: Math.min(energie, 21), fin: 2 });
        for (let i = 0; i < 5; i++) e = appliquer(e, 'phase-suivante');
        expect(e.combat!.round).toBe(3);
        expect(e.combat!.adversaires[0]).toMatchObject({ energie, ions: null });
    });

    it('C10 · un état de la version 4 reçoit munitions et facteurs, sans bataille de flottes', () => {
        let e = avec(['choisir-vaisseau', { modele: 'corvette-de-patrouille', nom: 'Vigilante' }], ['combat-commencer', {}], ['adversaire', { modele: 'corvette-de-patrouille' }]);
        e = appliquer(e, 'initiative', { total: 7, des: [1, 1] });
        const sans = (o: object, ...cles: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !cles.includes(k)));
        const montures = (n: { armes: Record<string, unknown>[] }) => ({ ...n, armes: n.armes.map(m => sans(m, 'munition', 'facteur')) });
        const c = e.combat!;
        const v4 = { ...sans(e, 'flotte'), version: 4, vaisseau: montures(e.vaisseau as never),
            combat: { ...c, voyageurs: sans(c.voyageurs, 'ions', 'reactions', 'derniereGE'), adversaires: c.adversaires.map(a => sans(montures(a as never), 'ions', 'reactions', 'derniereGE', 'escadron')) } };
        const migre = v.migrerEtat(v4, 4);
        expect(migre).toEqual(e);
        expect(() => v.migrerEtat(e, 6)).toThrow();
    });
});
