import { describe, it, expect } from 'vitest';
import * as v from '../../outils/traveller/vaisseau/moteur.mjs';
import * as K from '../../outils/traveller/vaisseau/commerce.mjs';
import manifeste from '../../outils/traveller/vaisseau/manifeste.json';
import { validerLeManifeste } from '../../outils/modules-du-jeu/contrat.mjs';
import type { CommandeVaisseau, EtatVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';

/**
 * **TRV-M2 — Commerce et exploitation** (28/11/2026, spécification
 * `documentation/Planning/2026-11-28-traveller-commerce-et-exploitation.md`). Livre de règles v2.2,
 * pages imprimées : commerce p. 234-241, amarrage p. 150 et 253, codes commerciaux p. 256-257.
 */
const MJ = { role: 'mj' as const };
const appliquer = (e: EtatVaisseau, id: string, charge: Record<string, unknown>) => v.appliquerCommande(e, { id, charge } as CommandeVaisseau, MJ);
const avec = (...cs: [string, Record<string, unknown>][]) => cs.reduce<EtatVaisseau>((e, [id, charge]) => appliquer(e, id, charge), v.creerEtat());
const BEOWULF: [string, Record<string, unknown>] = ['choisir-vaisseau', { modele: 'franc-marchand', nom: 'Beowulf' }];
const REGINA = { nom: 'Regina', profil: 'A788899-C' };
const JENGHE = { nom: 'Jenghe', profil: 'B544548-9' };
const ROCHER = { nom: 'Rocher', profil: 'A000000-C' };
const FORGE = { nom: 'Forge', profil: 'A877977-C' };
const tous = (d: number, n = 200) => Array.from({ length: n }, () => d);

describe('les tables du commerce', () => {
    it('C2 · le profil d’un monde et ses codes commerciaux (p. 244, 257)', () => {
        expect(K.lireLeProfil('A788899-C')).toEqual({ astroport: 'A', taille: 7, atmosphere: 8, hydro: 8, population: 8, gouvernement: 9, loi: 9, nt: 12, codes: ['Ht', 'Ri'] });
        expect(K.lireLeProfil('b544548-9')!.codes).toEqual(['Ag', 'Ni']);
        expect(K.lireLeProfil('A000000-C')!.codes).toEqual(['As', 'Ba', 'Ht', 'Va']);
        expect(K.lireLeProfil('A877977-C')!.codes).toEqual(['Hi', 'Ht', 'In']);
        expect(K.lireLeProfil('C6A5586-7')!.codes).toEqual(['Fl', 'Ni']);
        expect(K.lireLeProfil('Regina')).toBeNull();
        expect(K.profilDe(K.lireLeProfil('A788899C')!)).toBe('A788899-C');
    });

    it('C3, C4 · la table Passage et Cargaison et les deux tables de trafic (p. 235, 237)', () => {
        expect(K.tarifs(2)).toEqual({ superieure: 14_000, intermediaire: 10_000, eco: 3_000, inferieure: 1_300, cargaison: 1_600 });
        expect(K.tarifs(6).superieure).toBe(210_000);
        expect([1, 2, 4, 7, 11, 14, 16, 19, 25].map(K.desDePassagers)).toEqual([0, 1, 2, 3, 4, 5, 6, 9, 10]);
        expect([1, 3, 5, 6, 9, 12, 15, 17, 30].map(K.desDeLots)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 10]);
        const regina = { ...K.lireLeProfil('A788899-C')!, zone: 'verte' as const }, jenghe = { ...K.lireLeProfil('B544548-9')!, zone: 'verte' as const };
        // Effet 2 + Intendant 1 − 4 (supérieure) + 3 (Population 8) + 2 (astroport A) + 1 (astroport B) − 1 (2 parsecs).
        expect(K.mdDesPassagers({ effet: 2, intendant: 1, classe: 'superieure', depart: regina, destination: jenghe, parsecs: 2 }).md).toBe(4);
        expect(K.mdDesPassagers({ effet: 0, intendant: 0, classe: 'eco', depart: { ...regina, zone: 'rouge' }, destination: jenghe, parsecs: 1 }).md).toBe(2);
        // Effet 1 + 4 (Population 8) + 2 (A) + 2 (NT 12) + 1 (B) + 2 (NT 9) − 1 (2 parsecs).
        expect(K.mdDuFret({ effet: 1, depart: regina, destination: jenghe, parsecs: 2 }).md).toBe(11);
        expect(K.reductionDeRetard(1)).toBe(50);
    });

    it('C5 · le MD du courrier (p. 237)', () => {
        expect(K.mdDuCourrier({ mdFret: -10, arme: false, ntDuMonde: 9, grade: 0, mdSoc: 0 }).md).toBe(-2);
        expect(K.mdDuCourrier({ mdFret: 11, arme: true, ntDuMonde: 5, grade: 3, mdSoc: 1 }).md).toBe(2 + 2 - 4 + 3 + 1);
    });

    it('C6 · les 36 marchandises, les prix modifiés et le meilleur MD de chaque colonne (p. 239-241)', () => {
        expect(K.MARCHANDISES).toHaveLength(35); // 11 à 65 ; le 66, « Exotiques », est hors des règles commerciales
        expect(K.marchandise(46)).toMatchObject({ nom: 'Robots', prix: 400_000, dispo: ['In'], tonnes: { des: 1, fois: 5 } });
        expect(K.marchandise(62)).toMatchObject({ illegal: true, vente: { As: 4, Ic: 4, Ri: 8, Ambre: 6, Rouge: 6 } });
        expect([K.prixModifie(-5), K.prixModifie(8), K.prixModifie(30)]).toEqual([[300, 10], [100, 80], [15, 400]]);
        // Consommables communs sur un monde d'astéroïdes : le seul MD d'achat qui s'applique est −4.
        expect(K.meilleurMd(K.marchandise(15)!.achat, { codes: ['As', 'Va'], zone: 'verte' })).toBe(-4);
        expect(K.meilleurMd(K.marchandise(24)!.vente, { codes: ['Po'], zone: 'rouge' })).toBe(4);
        // Électroniques communes achetées sur un monde Industriel : 3D (9) + Courtier 1 + 2 − 0 − 2 = 10 → 90 %.
        expect(K.prixDeTransaction({ sens: 'achat', m: K.marchandise(11)!, monde: { codes: ['In'], zone: 'verte' }, courtier: 1, des: [3, 3, 3] }))
            .toMatchObject({ resultat: 10, pourcent: 90 });
        expect(K.tonnesDisponibles(K.marchandise(11)!, 2, [1, 1])).toBe(0); // 2D − 3 à Population 3 ou moins
        expect(K.tonnesDisponibles(K.marchandise(11)!, 9, [1, 1])).toBe(50);
    });

    it('C6 · le fournisseur d’un monde Industriel (exemple p. 238), le marché noir, le courtier local', () => {
        const sansTirage = () => { throw new Error('pas de tirage à Population 0'); };
        const { lots } = K.marchandisesDuFournisseur({ codes: ['In'], population: 0 }, 'courtier', sansTirage, sansTirage);
        // L'exemple du livre cite les communes, 21 à 25, Polymères et Robots ; la table donne aussi les Véhicules (56) aux mondes Industriels.
        expect(lots).toEqual([11, 12, 13, 14, 15, 16, 21, 22, 23, 24, 25, 43, 46, 56]);
        // Tirages D66 : un 63 se relance hors marché noir, un 66 est un Exotique.
        const d66 = [63, 52, 66];
        expect(K.marchandisesDuFournisseur({ codes: [], population: 2 }, 'courtier', () => d66.shift()!, sansTirage)).toEqual({ lots: [11, 12, 13, 14, 15, 16, 52], exotiques: 1 });
        expect(K.marchandisesDuFournisseur({ codes: ['Ht'], population: 1 }, 'marche-noir', sansTirage, () => 4)).toEqual({ lots: [62, 65, 64], exotiques: 0 });
        expect(K.courtierLocal([6, 6], false)).toEqual({ niveau: 4, md: 2, commission: 10, traitre: false });
        expect(K.courtierLocal([1, 1], true)).toEqual({ niveau: 0, md: 2, commission: 20, traitre: true });
    });

    it('C8 · l’amarrage selon l’astroport (p. 253)', () => {
        expect(['A', 'B', 'C', 'D', 'E', 'X'].map(a => K.amarrage(a, 4))).toEqual([4000, 2000, 400, 40, 0, 0]);
    });
});

describe('le commerce dans le module du vaisseau', () => {
    it('le manifeste déclare les gestes du commerce (données en version 2 depuis TRV-M2, 3 depuis TRV-M3)', () => {
        expect(validerLeManifeste(manifeste)).toEqual([]);
        expect(manifeste.versionDonnees).toBeGreaterThanOrEqual(2);
        expect(manifeste.commandes.map(c => c.id)).toEqual(expect.arrayContaining(['escale', 'embarquer', 'acheter', 'vendre', 'mouvement']));
    });

    it('C1, C2, C8 · l’escale : le monde noté par son profil, l’amarrage débité, une correction', () => {
        let e = avec(BEOWULF, ['escale', { monde: REGINA }], ['amarrage', { des: [4] }]);
        expect(e.commerce.mondes[0]).toMatchObject({ id: 'regina', astroport: 'A', population: 8, nt: 12, codes: ['Ht', 'Ri'] });
        expect(e.commerce.caisse).toBe(-4000);
        expect(e.commerce.mouvements).toEqual([{ montant: -4000, libelle: 'Amarrage, Regina, semaine 1' }]);
        e = appliquer(e, 'corriger-monde', { mondeId: 'regina', population: 9, zone: 'ambre' });
        expect(e.commerce.mondes[0]).toMatchObject({ profil: 'A788999-C', zone: 'ambre', codes: ['Hi', 'Ht'] });
        expect(() => appliquer(e, 'escale', { monde: { nom: 'Nulle part', profil: 'Z' } })).toThrow(/Profil illisible/);
        e = appliquer(e, 'mouvement', { montant: 50_000, libelle: 'Prime du patron' });
        expect(e.commerce.caisse).toBe(46_000);
    });

    it('C3 · les passagers : disponibles, embarqués dans la limite des cabines, encaissés', () => {
        // Supérieure : 2D (3 + 3) + 4 = 10 → 3D ; Intermédiaire, Éco : 2 + 8 = 10 → 3D ; Inférieure : 2 + 9 = 11 → 4D.
        const des = [3, 3, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
        const base = avec(BEOWULF, ['escale', { monde: REGINA }], ['destination', { monde: JENGHE, parsecs: 2 }], ['chercher-passagers', { effet: 2, intendant: 1, des }]);
        expect(Object.values(base.commerce.offres.passagers!).map(p => p.nombre)).toEqual([3, 6, 3, 4]);
        const e = appliquer(base, 'embarquer', { superieure: 3, intermediaire: 6, eco: 3, inferieure: 4 });
        expect(e.commerce.caisse).toBe(3 * 14_000 + 6 * 10_000 + 3 * 3_000 + 4 * 1_300);
        expect([e.vaisseau!.passagers, e.vaisseau!.cryoOccupees]).toEqual([12, 4]);
        // Dix cabines : neuf privées, une pour deux passagers éco, le troisième en soute (2 t) ; bagages 3 t + 0,6 t.
        expect(v.vuePour(e, MJ).commerce.derive.place).toMatchObject({ cabinesLibres: 0, ecoEnSoute: 1, soute: 5.6, intendantRequis: 2 });
        // Quatre postes d'équipage prennent quatre cabines : neuf passagers privés ne tiennent plus.
        const equipage = ['Pilote', 'Astrogateur', 'Ingénieur', 'Intendant'].reduce((x, role) => appliquer(x, 'poste', { poste: { role, nom: role } }), base);
        expect(() => appliquer(equipage, 'embarquer', { superieure: 3, intermediaire: 6 })).toThrow(/cabines/);
        expect(() => appliquer(base, 'embarquer', { superieure: 4 })).toThrow(/disponibles/);
    });

    it('C4, C5 · fret et courrier : un lot entier, payé à la livraison, réduit en retard', () => {
        // MD du fret : Effet −10 + 10 (les deux mondes, la distance) = 0. Majeurs : 2 − 4 → aucun ; mineurs : 2 → 1D (2) lots
        // de 3 × 5 et 4 × 5 t ; accessoires : 2 + 2 = 4 → 2D (1 + 1) lots de 5 et 6 t.
        let e = avec(BEOWULF, ['escale', { monde: REGINA }], ['destination', { monde: JENGHE, parsecs: 2 }],
            ['chercher-fret', { effet: -10, des: [1, 1, 1, 1, 2, 3, 4, 1, 1, 1, 1, 5, 6] }]);
        expect(e.commerce.offres.lots.map(l => [l.taille, l.tonnes])).toEqual([['mineur', 15], ['mineur', 20], ['accessoire', 5], ['accessoire', 6]]);
        // Courrier : 2D (6 + 4) + 2 (vaisseau armé) = 12 → 1D (3) conteneurs.
        e = appliquer(e, 'chercher-courrier', { arme: true, des: [6, 4, 3] });
        expect(e.commerce.offres.courrier).toBe(3);
        e = appliquer(appliquer(e, 'prendre-courrier', {}), 'accepter-lot', { lotId: e.commerce.offres.lots[1].id });
        expect(v.vuePour(e, MJ).commerce.derive.place!.soute).toBe(35);
        expect(e.commerce.caisse).toBe(0);
        expect(() => appliquer(e, 'livrer', {})).toThrow(/Rien n’est à livrer à Regina/);
        e = appliquer(appliquer(e, 'escale', { mondeId: 'jenghe' }), 'livrer', { retard: true, des: [2] });
        expect(e.commerce.mouvements.map(m => m.montant)).toEqual([Math.round(20 * 1_600 * 0.4), 75_000]);
        expect(e.commerce.aBord).toEqual({ passagers: [], lots: [], courrier: [], marchandises: [] });
    });

    it('C6 · spéculer : acheter à Rocher, revendre à Forge, le bénéfice au journal', () => {
        // Rocher (A000000-C, Population 0) : communes seulement, 2D (3 + 3) − 3 = 3 → 30 ou 60 t ; 1D − 3 = 0 pour les autres.
        let e = avec(BEOWULF, ['escale', { monde: ROCHER }], ['chercher-fournisseur', { type: 'courtier', effet: 1, courtier: 1, des: tous(3) }]);
        expect(e.commerce.offres.fournisseur!.marchandises.map(m => [m.d66, m.tonnes])).toEqual([[11, 30], [12, 30], [13, 30], [14, 60], [15, 60], [16, 60]]);
        // Minéraux communs : 9 + 1 + 4 (Astéroïdes) − 2 = 12 → 80 %, 800 Cr la tonne.
        expect(e.commerce.offres.fournisseur!.marchandises.find(m => m.d66 === 16)!.pourcent).toBe(80);
        e = appliquer(e, 'acheter', { d66: 16, tonnes: 20 });
        expect(e.commerce.caisse).toBe(-16_000);
        expect(e.commerce.aBord.marchandises[0]).toMatchObject({ d66: 16, tonnes: 20, prixParTonne: 800, origine: 'rocher' });
        // Forge (Industriel) : 9 + 1 + 3 − 0 − 2 = 11 → vente 100 %.
        e = appliquer(appliquer(e, 'escale', { monde: FORGE }), 'chercher-acheteur', { type: 'courtier', effet: 0, courtier: 1, des: tous(3) });
        e = appliquer(e, 'vendre', { marchandiseId: e.commerce.aBord.marchandises[0].id, tonnes: 20 });
        expect(e.commerce.caisse).toBe(4_000);
        expect(e.journal.at(-1)).toMatch(/bénéfice 4\s000 Cr/);
        expect(e.commerce.aBord.marchandises).toEqual([]);
    });

    it('C6, C7 · le test raté, les recherches du mois, la recherche en ligne, le marché noir et son intermédiaire', () => {
        let e = avec(BEOWULF, ['escale', { monde: ROCHER }], ['chercher-fournisseur', { type: 'courtier', effet: -2, courtier: 1 }]);
        expect(e.commerce.offres.fournisseur).toBeNull();
        expect(v.vuePour(e, MJ).commerce.derive.fournisseur!.md).toBe(6 - 1); // astroport A, une recherche déjà faite
        // Intermédiaire du marché noir : un 2 naturel, Sens de la rue 0 + 2, 20 % ; puis les illégales des codes (62, 63, 65).
        e = appliquer(e, 'chercher-fournisseur', { type: 'marche-noir', effet: 0, courtier: 0, courtierLocal: true, des: [1, 1, ...tous(6)] });
        expect(e.commerce.offres.fournisseur).toMatchObject({ courtier: 2, commission: 20, traitre: true });
        expect(e.commerce.offres.fournisseur!.marchandises.map(m => m.d66)).toEqual([62, 63, 65]);
        expect(e.journal.at(-1)).toContain('informateur, agent ou traître');
        const commission = appliquer(e, 'acheter', { d66: 63, tonnes: 1 });
        const offre = e.commerce.offres.fournisseur!.marchandises.find(m => m.d66 === 63)!;
        expect(commission.commerce.caisse).toBe(-Math.round(100_000 * offre.pourcent / 100 * 1.2));
        const bas = avec(BEOWULF, ['escale', { monde: { nom: 'Plaine', profil: 'C544548-7' } }]);
        expect(() => appliquer(bas, 'chercher-fournisseur', { type: 'en-ligne', effet: 1, courtier: 1 })).toThrow(/NT 8/);
        expect(() => appliquer(bas, 'chercher-acheteur', { type: 'courtier', effet: 1, courtier: 1 })).toThrow(/Aucune marchandise/);
    });

    it('C9 · sans double débit : le carburant acheté se paie avec la période, « Omise » épargne la maintenance (p. 150)', () => {
        let e = avec(BEOWULF, ['preparer-saut', { parsecs: 1 }], ['effet-astrogation', { effet: 0 }], ['effet-ingenieur', { effet: 0, des: tous(1, 6) }],
            ['arrivee', {}], ['ravitailler', { tonnes: 20, source: 'astroport-raffine' }]);
        expect(e.commerce.mouvements).toEqual([]);
        const { total, couts } = v.coutsDeLaPeriode(e.vaisseau!, e.carburantAchete);
        expect(couts.carburant).toBe(10_000);
        e = appliquer(e, 'periode', { statut: 'payee' });
        expect(e.commerce.mouvements).toEqual([{ montant: -total, libelle: 'Période de maintenance 1 payée' }]);
        e = appliquer(e, 'periode', { statut: 'omise' });
        expect(e.commerce.caisse).toBe(-total - (total - 10_000 - couts.maintenance));
    });

    it('C10 · l’équipage voit la caisse, la soute et les passagers, pas les mouvements ni les offres', () => {
        const e = avec(BEOWULF, ['escale', { monde: REGINA }], ['amarrage', { des: [2] }], ['destination', { monde: JENGHE, parsecs: 1 }],
            ['chercher-fret', { effet: 0 }]);
        const vue = v.vuePour(e, { role: 'joueur', personnageId: 'kathya' });
        expect(vue.commerce.caisse).toBe(-2000);
        expect(vue.commerce.mouvements).toEqual([]);
        expect(vue.commerce.offres.lots).toEqual([]);
        expect(vue.commerce.derive.actuel!.nom).toBe('Regina');
        expect(() => v.appliquerCommande(e, { id: 'amarrage', charge: {} }, { role: 'joueur', personnageId: 'kathya' })).toThrow(/meneur/);
    });
});
