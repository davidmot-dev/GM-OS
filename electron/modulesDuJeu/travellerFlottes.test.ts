import { describe, it, expect } from 'vitest';
import * as v from '../../outils/traveller/vaisseau/moteur.mjs';
import * as F from '../../outils/traveller/vaisseau/flottes.mjs';
import type { CommandeVaisseau, EtatVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';
import manifeste from '../../outils/traveller/vaisseau/manifeste.json';
import { validerLeManifeste } from '../../outils/modules-du-jeu/contrat.mjs';

/**
 * **TRV-M5 — bataille entre flottes et escadrons** (28/11/2026, spécification
 * `documentation/Planning/2026-11-28-traveller-garde-haute.md`). Garde Haute v2, pages imprimées :
 * chasseurs p. 100-102, bataille entre flottes p. 103-122.
 */
const MJ = { role: 'mj' as const };
/** Les gestes de la flotte partent par la commande « flotte » et son champ `geste`. */
const appliquer = (e: EtatVaisseau, id: string, charge: Record<string, unknown> = {}) => v.appliquerCommande(e,
    (id.startsWith('flotte-') ? { id: 'flotte', charge: { ...charge, geste: id.slice(7) } } : { id, charge }) as CommandeVaisseau, MJ);

/** Le *Panthère*, cuirassé géant de classe Tigresse, l'exemple du livre (p. 105, 108-111). */
const PANTHERE = {
    nom: 'Panthère', classe: 'Cuirassé géant de classe Tigresse', tonnage: 500_000, nt: 15, competence: 1, coque: 366_666, blindage: 17, poussee: 6, saut: 4,
    logiciels: { controleTir: 3, solution: 3, evitement: 3, autoReparation: 2, guerreElectronique: 4 }, traits: { antirad: true },
    defenses: { batteries: [0, 0, 50], tourellesLaser: { triple: 100 }, repulseurs: { g: 4, m: 2 }, operateurs: 67, ecransMesons: 7, amortisseurs: 9, lanceSables: 300 },
};
function bataille() {
    let e = appliquer(v.creerEtat(), 'flotte-commencer', { nomA: 'Flotte impériale', nomB: 'Escadre vargr', zone: 'moyenne' });
    e = appliquer(e, 'flotte-unite', { camp: 'a', type: 'vaisseau', fiche: PANTHERE });
    e = appliquer(e, 'flotte-unite', { camp: 'b', type: 'vaisseau', modele: 'corvette-de-patrouille' });
    e = appliquer(e, 'flotte-unite', { camp: 'b', type: 'vaisseau', modele: 'escorte-rapprochee' });
    const [a, b1, b2] = e.flotte!.unites.map(u => u.id);
    return { e, a: a!, b1: b1!, b2: b2! };
}

describe('les tables de la bataille de flottes', () => {
    it('C7 · la fiche du Panthère se retrouve (p. 105, 108-111)', () => {
        const { e, a } = bataille();
        const f = F.ficheCalculee(e.flotte!.unites.find(u => u.id === a)!);
        expect(f).toMatchObject({ mdOffensif: 6, mdMissiles: 5, mdDefensif: 6, coqueAjustee: 104_762, blindageFlotte: 5, ecransMesons: 315, amortisseurs: 405, lanceSables: 300 });
        expect(f.seuils[0]).toBe(10_477);
        expect(f.defenseSalve).toEqual({ pdb: 600, lasers: 300, repulseurs: 220, ge: 115, total: 1235 });
    });

    it('C8 · l’exemple des 50 petites baies et l’Efficacité des attaques (p. 116)', () => {
        expect(F.degatsStandard({ systeme: 'baie-p', arme: 'faisceau-particules', nombre: 50, blindage: 3, facteur: 1 })).toEqual({ ajuste: 3, sousTotal: 1500, final: 1500 });
        expect(F.degatsStandard({ systeme: 'baie-p', arme: 'mesons', nombre: 2, blindage: 30, facteur: 5 }).final).toBe(Math.floor(5 * 10 * 2 * 1.5));
        // Blindage 8 : une arme de 4 ou moins n'inflige rien (p. 116).
        expect(F.degatsStandard({ systeme: 'tourelle', arme: 'canon-fusion', nombre: 100, blindage: 8, facteur: 3 }).final).toBe(0);
        expect([-7, -5, -3, 0, 2, 4, 5].map(F.multiplicateurDEfficacite)).toEqual([0, 0.25, 0.5, 0.75, 1, 1.25, 1.5]);
        expect(F.facteurDAttaque({ mdOffensif: 6, mdDefensif: 3, zone: 'longue', systeme: 'baie-m', tonnageCible: 50 }).facteur).toBe(3 - 2 - 2);
        expect([0, 2, 3].map(F.multiplicateurDuSable)).toEqual([0.5, 0.75, 1]);
    });

    it('C9 · dispersion, chaîne de tâches, moral (p. 120)', () => {
        expect([-1, 0, 2, 3].map(x => F.issueDeLaDispersion(x).rounds)).toEqual([2, 3, 2, 1]);
        expect(F.issueDeLaDispersion(0).md).toBe(-1);
        expect(F.mdDuMoral({ amiralPresent: true, amiralAdversePerdu: true, amiralPerdu: false, partPerdue: 0.5, partAdversePerdue: 0.6 }).md).toBe(1 + 1 + 1 - 2);
    });
});

describe('la bataille de flottes', () => {
    it('le manifeste passe en version de données 5 ; une seule commande « flotte » pour les gestes de la bataille', () => {
        expect(validerLeManifeste(manifeste)).toEqual([]);
        expect(manifeste.versionDonnees).toBe(5);
        expect(manifeste.commandes.filter(c => c.id.startsWith('flotte'))).toEqual([{ id: 'flotte', roles: ['mj'] }]);
        expect(() => v.appliquerCommande(v.creerEtat(), { id: 'flotte', charge: { geste: 'inconnu' } } as unknown as CommandeVaisseau, MJ)).toThrow(/Commande inconnue/);
    });

    it('C7 · un vaisseau du livre devient une fiche de flotte ; corriger, puis rendre au calcul', () => {
        const b = bataille();
        let e = b.e;
        const { b1 } = b;
        const corvette = e.flotte!.unites.find(u => u.id === b1)!;
        expect(corvette).toMatchObject({ tonnage: 400, coque: 160, blindage: 4, poussee: 4 });
        expect(corvette.armes).toEqual([expect.objectContaining({ systeme: 'tourelle', arme: 'laser-faisceau', nombre: 6 })]);
        expect(corvette.missiles).toEqual([expect.objectContaining({ type: 'standard', quantite: 24, systeme: 'tourelle' })]);
        expect(corvette.defenses.tourellesLaser).toEqual({ simple: 0, double: 0, triple: 2 });
        e = appliquer(e, 'flotte-corriger', { unite: b1, cle: 'mdDefensif', valeur: 4 });
        expect(v.vuePour(e, MJ).flotte!.fiches[b1]!.mdDefensif).toBe(4);
        e = appliquer(e, 'flotte-corriger', { unite: b1, cle: 'mdDefensif', valeur: null });
        expect(v.vuePour(e, MJ).flotte!.fiches[b1]!.mdDefensif).toBe(1 + 1);
    });

    it('C8 · Initiative, manœuvre, tir sans jet, critiques aux seuils, salves et défense de salve', () => {
        const b = bataille();
        let e = b.e;
        const { a, b1 } = b;
        e = appliquer(e, 'flotte-arme', { unite: a, systeme: 'baie-p', arme: 'faisceau-particules', nombre: 50 });
        e = appliquer(e, 'flotte-missile', { unite: a, type: 'nucleaire', quantite: 360 });
        e = appliquer(e, 'flotte-camp', { camp: 'a', amiral: a });
        e = appliquer(e, 'flotte-initiative', { tactique: 2, des: [3, 3, 3, 3] });
        expect(e.flotte).toMatchObject({ round: 1, phase: 'manoeuvre' });
        // Poussée de la flotte vargr : la plus lente de ses deux vaisseaux (corvette 4, escorte 5).
        expect(e.flotte!.camps.b.pousseeRestante).toBe(4);
        e = appliquer(e, 'flotte-manoeuvre', { camp: 'a', poussee: 5, sens: 'rapprocher' });
        expect(e.flotte!.zone).toBe('courte');
        e = appliquer(e, 'flotte-phase');
        const baie = e.flotte!.unites.find(u => u.id === a)!.armes[0]!.id;
        // (6 − 2) × 10 × 50 = 2 000 ; facteur 6 − 2 + 1 = 5 → × 1,5 = 3 000 ; la corvette (coque ajustée 46) est une épave.
        e = appliquer(e, 'flotte-tir', { source: a, armeId: baie, cible: b1, nombre: 50 });
        expect(e.flotte!.unites.find(u => u.id === b1)!.etat.detruit).toBe(true);
        expect(e.journal.at(-1)).toMatch(/× 1\.5 = 3000/);
        const missiles = e.flotte!.unites.find(u => u.id === a)!.missiles[0]!.id;
        const b2 = e.flotte!.unites[2]!.id;
        e = appliquer(e, 'flotte-salve', { source: a, missileId: missiles, nombre: 10, cible: b2 });
        expect(e.flotte!.salves[0]).toMatchObject({ nombre: 10, arrivee: 1, type: 'nucleaire' });
        const def = v.vuePour(e, MJ).flotte!.fiches[b2]!.defenseSalveRound;
        e = appliquer(e, 'flotte-impact', { salveId: e.flotte!.salves[0]!.id, des: [1, 1, 1, 1, 1, 1] });
        const escorte = e.flotte!.unites.find(u => u.id === b2)!;
        expect(e.journal.at(-1)).toMatch(new RegExp(`Défense de salve : ${def} point`));
        expect(escorte.etat.degats).toBeGreaterThan(0);
    });

    it('C8 · une arme spinale tire au jet ; une flotte qui rompt ne s’en sert pas (p. 116, 120)', () => {
        const b = bataille();
        let e = b.e;
        const { a } = b;
        e = appliquer(e, 'flotte-unite', { camp: 'b', type: 'vaisseau', fiche: { nom: 'Croiseur', tonnage: 50_000, coque: 20_000, blindage: 10, poussee: 4 } });
        const croiseur = e.flotte!.unites.at(-1)!.id;
        e = appliquer(e, 'flotte-arme', { unite: a, systeme: 'spinale', arme: 'mesons', nombre: 1, facteur: 11 });
        e = appliquer(appliquer(e, 'flotte-initiative', { des: [3, 3, 3, 3] }), 'flotte-phase');
        const sp = e.flotte!.unites.find(u => u.id === a)!.armes[0]!.id;
        e = appliquer(e, 'flotte-tir', { source: a, armeId: sp, cible: croiseur, effet: 0 });
        // 6 × 1 000 × 11 = 66 000 : plus que la coque ajustée (5 715) — épave.
        expect(e.journal.at(-1)).toMatch(/× 1 000 × 11 = 66000/);
        expect(e.flotte!.unites.find(u => u.id === croiseur)!.etat.detruit).toBe(true);
        e = appliquer(e, 'flotte-rompre', { camp: 'a' });
        expect(() => appliquer(e, 'flotte-tir', { source: a, armeId: sp, cible: e.flotte!.unites[1]!.id, effet: 3 })).toThrow();
    });

    it('C8 · coups critiques de flotte : Sévérité 1 au premier coup, +1 au suivant ; effet sur la fiche', () => {
        const { e, b1 } = bataille();
        const f = structuredClone(e.flotte!);
        const u = f.unites.find(x => x.id === b1)!;
        const des = [1, 1, 1, 1, 6, 6]; let i = 0;
        const de = () => des[i++]!;
        const lignes: string[] = [];
        F.critique(f, u, de, lignes, 'essai');
        F.critique(f, u, de, lignes, 'essai');
        expect(u.etat.critiques.capteurs).toEqual({ severite: 2, repare: false });
        expect(F.valeursDuRound(f, u).mdOffensif).toBe(F.ficheCalculee(u).mdOffensif - 1);
        F.critique(f, u, de, lignes, 'essai');
        expect(u.etat.critiques.passerelle).toEqual({ severite: 1, repare: false });
    });

    it('C9 · réparation, moral, dispersion, escadrons lancés et récupérés', () => {
        const b = bataille();
        let e = b.e;
        const { a } = b;
        e = appliquer(e, 'flotte-unite', { camp: 'a', type: 'escadron', modele: 'chasseur-leger', fiche: { chasseurs: 12, porteur: a } });
        e = appliquer(appliquer(e, 'flotte-modifier', { unite: a, fiche: { tubes: 2 } }), 'flotte-camp', { camp: 'a', amiral: a });
        const esc = e.flotte!.unites.at(-1)!;
        expect(esc).toMatchObject({ coqueUnitaire: 4, chasseurs: 12, lance: false, armes: [expect.objectContaining({ arme: 'laser-pulse', nombre: 1 })] });
        expect(v.vuePour(e, MJ).flotte!.fiches[esc.id]).toMatchObject({ coqueAjustee: 48, mdOffensif: 2 + 1, blindageFlotte: 1 });
        e = appliquer(e, 'flotte-initiative', { des: [3, 3, 3, 3] });
        e = appliquer(e, 'flotte-lancer', { unite: esc.id });
        expect(e.flotte!.unites.at(-1)).toMatchObject({ lance: true, zone: 'moyenne' });
        e = appliquer(appliquer(e, 'flotte-phase'), 'flotte-phase');
        e = appliquer(e, 'flotte-moral', { camp: 'a', des: [4, 4] });
        expect(e.flotte!.camps.a.moral).toMatchObject({ round: 2, md: 1, total: 9, competence: 0 });
        e = appliquer(e, 'flotte-moral-competence', { camp: 'a', competence: 1 });
        e = appliquer(e, 'flotte-disperser', { camp: 'a', mode: 'disperser', leadership: 1, tactique: 0 });
        expect(e.flotte!.camps.a.dispersion).toMatchObject({ fin: 4, md: -1 });
        e = appliquer(e, 'flotte-recuperer', { unite: esc.id, pousseeChasseur: 0, pousseePorteur: 0, effet: -1 });
        expect(e.flotte!.unites.at(-1)!.lance).toBe(true);
        e = appliquer(e, 'flotte-recuperer', { unite: esc.id, pousseeChasseur: 0, pousseePorteur: 0, effet: 0 });
        expect(e.flotte!.unites.at(-1)!.lance).toBe(false);
        e = appliquer(e, 'flotte-phase');
        // Round 2 : le moral a donné +1 de Compétence, la dispersion −1 aux MD.
        expect(v.vuePour(e, MJ).flotte!.fiches[a]).toMatchObject({ competence: 2, mdOffensifRound: 6 - 1 });
    });

    it('C11, C10 · la tablette ne voit pas le vaisseau amiral adverse ; l’état survit', () => {
        const b = bataille();
        let e = b.e;
        const { b1 } = b;
        e = appliquer(e, 'flotte-camp', { camp: 'b', amiral: b1 });
        const vue = v.vuePour(e, { role: 'joueur', personnageId: 'kathya' });
        expect(vue.flotte!.camps.b.amiral).toBeNull();
        expect(v.vuePour(e, MJ).flotte!.camps.b.amiral).toBe(b1);
        expect(v.migrerEtat(e, 5)).toEqual(e);
        e = appliquer(e, 'flotte-terminer');
        expect(e.flotte).toBeNull();
    });
});
