import { describe, it, expect, vi } from 'vitest';
import * as v from '../../outils/traveller/vaisseau/moteur.mjs';
import manifeste from '../../outils/traveller/vaisseau/manifeste.json';
import { validerLeManifeste } from '../../outils/modules-du-jeu/contrat.mjs';
import { REGISTRE_DES_MOTEURS } from './registre';
import { ServiceDesModules } from './service';
import type { ContexteDesModules, CommandeDeModule } from '../../src/modules/modulesDuJeu/protocole';
import type { CommandeVaisseau, EtatVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';

/**
 * **TRV-M1 — Vaisseau et sauts** (27/11/2026, spécification
 * `documentation/Planning/2026-11-27-traveller-vaisseau-et-sauts.md`). Livre de règles v2.2, pages
 * imprimées : opérations des vaisseaux p. 145-155, vaisseaux communs p. 186-220.
 */
const MJ = { role: 'mj' as const };
const avec = (...commandes: CommandeVaisseau[]) => commandes.reduce<EtatVaisseau>((e, c) => v.appliquerCommande(e, c, MJ), v.creerEtat());
const beowulf = (): CommandeVaisseau => ({ id: 'choisir-vaisseau', charge: { modele: 'franc-marchand', nom: 'Beowulf' } });

describe('le module du vaisseau de Traveller', () => {
    it('respecte le contrat des modules et s’enregistre dans l’hôte', () => {
        expect(validerLeManifeste(manifeste)).toEqual([]);
        expect(REGISTRE_DES_MOTEURS.get('traveller-vaisseau')?.manifeste.id).toBe('traveller-vaisseau');
    });

    it('C1 · les 21 vaisseaux du livre, relevés en image : Franc-Marchand (p. 190), Croiseur mercenaire (p. 212)', () => {
        expect(v.VAISSEAUX_DU_LIVRE).toHaveLength(21);
        expect(v.VAISSEAUX_DU_LIVRE.find(x => x.id === 'franc-marchand')).toMatchObject({
            type: 'A', tonnage: 200, coque: 80, blindage: 2, saut: 1, poussee: 1, energie: 75, carburant: 21, cabines: 10, cryocapsules: 20,
            cargaison: 80, achatMCr: 46.242, maintenanceCr: 3854, page: 190,
        });
        expect(v.VAISSEAUX_DU_LIVRE.find(x => x.id === 'croiseur-mercenaire')).toMatchObject({ tonnage: 800, coque: 320, saut: 3, carburant: 250, energie: 540 });
        expect(v.VAISSEAUX_DU_LIVRE.find(x => x.id === 'marchand-au-long-cours')).toMatchObject({ blindage: 2, saut: 2, carburant: 41 });
        const e = avec(beowulf());
        expect(e.vaisseau).toMatchObject({ nom: 'Beowulf', carburant: 21, carburantMax: 21, coque: 80, pretCr: 192_675 }); // 46,242 MCr ÷ 240 (p. 145)
        const libre = avec({ id: 'choisir-vaisseau', charge: { vaisseau: { nom: 'Noctule', tonnage: 200, saut: 1 } } });
        expect(libre.vaisseau).toMatchObject({ nom: 'Noctule', modele: null });
    });

    it('C2 · les postes : un Voyageur ou un PNJ engagé, le salaire du livre pour un poste payé (p. 150)', () => {
        const e = avec(beowulf(),
            { id: 'poste', charge: { poste: { role: 'Pilote', nom: 'Kathya', personnageId: 'kathya' } } },
            { id: 'poste', charge: { poste: { role: 'Intendant', nom: 'PNJ engagé', salarie: true } } });
        expect(e.vaisseau!.postes.map(p => p.role)).toEqual(['Pilote', 'Intendant']);
        expect(v.coutsDeLaPeriode(e.vaisseau!, 0).couts.salaires).toBe(2000);
    });

    it('C3 · le saut : carburant, refus, MD de l’Astrogation et de l’Ingénieur (p. 145, 153)', () => {
        expect(v.carburantDuSaut(200, 2)).toBe(40); // l'exemple du livre
        const fm = v.vaisseauDuLivre('franc-marchand');
        expect(v.refusDuSaut(fm, 2)).toContain('ne va pas au-delà de 1 parsec');
        expect(v.refusDuSaut({ ...fm, carburant: 10 }, 1)).toContain('Il faut 20 t');
        expect(v.refusDuSaut(v.vaisseauDuLivre('chaloupe'), 1)).toContain('ne peut pas sauter');
        // Le Marchand au long cours (p. 192) : 75 d'Énergie, 80 pour sauter, l'obscuration-S suffit.
        const mlc = v.vaisseauDuLivre('marchand-au-long-cours');
        expect([v.energieDuSaut(mlc).total, v.energieDuSaut(mlc, true).total, v.refusDuSaut(mlc, 2)]).toEqual([80, 60, null]);
        expect(() => avec(beowulf(), { id: 'preparer-saut', charge: { parsecs: 2 } })).toThrow(/au-delà/);
        expect(v.mdDeLIngenieur({ mdChaine: 2, maintenanceOmise: 1, nonRaffine: true, dansLes100: true }).md).toBe(-5);
        expect([-6, -2, -1, 0, 3, 6].map(v.mdDeLaChaine)).toEqual([-3, -2, -1, 1, 2, 3]);
    });

    it('C3 · une Astrogation ratée fait replanifier ; réussie, elle donne son MD à l’Ingénieur', () => {
        let e = avec(beowulf(), { id: 'preparer-saut', charge: { parsecs: 1 } }, { id: 'effet-astrogation', charge: { effet: -1 } });
        expect(e.saut).toMatchObject({ etape: 'astrogation', essais: 1 });
        e = v.appliquerCommande(e, { id: 'effet-astrogation', charge: { effet: 3 } }, MJ);
        expect(e.saut).toMatchObject({ etape: 'ingenieur', mdChaine: 2 });
    });

    it('C4 · le saut réussi : −20 t, 148 + 6D heures ; puis la sortie de l’Espace-S', () => {
        let e = avec(beowulf(), { id: 'preparer-saut', charge: { parsecs: 1 } }, { id: 'effet-astrogation', charge: { effet: 2 } },
            { id: 'effet-ingenieur', charge: { effet: 0, des: [1, 2, 3, 4, 5, 6] } });
        expect(e.vaisseau!.carburant).toBe(1);
        expect(e.saut).toMatchObject({ etape: 'en-saut', heures: 169 });
        e = v.appliquerCommande(e, { id: 'arrivee', charge: {} }, MJ);
        expect(e.saut).toBeNull();
    });

    it('C4 · le saut dysfonctionnel, selon l’Effet (p. 153-154)', () => {
        const sauter = (effet: number) => avec(beowulf(), { id: 'preparer-saut', charge: { parsecs: 1 } }, { id: 'effet-astrogation', charge: { effet: 0 } },
            { id: 'effet-ingenieur', charge: { effet, des: [1, 1, 1, 1, 1, 1, 4, 3] } }).saut!.issue;
        expect(sauter(-1)).toContain('arrivée 4 jours plus tard');
        expect(sauter(-2)).toContain('à 400 diamètres');
        expect(sauter(-4)).toContain('12 parsecs');
    });

    it('C5 · la période de maintenance : chaque coût, le total, payée ou omise (p. 149-150)', () => {
        const e = avec(beowulf(), { id: 'modifier-vaisseau', charge: { passagers: 2, cryoOccupees: 3 } },
            { id: 'poste', charge: { poste: { role: 'Pilote', nom: 'Kathya' } } });
        const { couts, total } = v.coutsDeLaPeriode(e.vaisseau!, e.carburantAchete);
        // Support de vie : 10 cabines + 3 personnes à bord à 1 000 Cr, 3 cryocapsules occupées à 100 Cr.
        expect(couts).toEqual({ pret: 192_675, supportDeVie: 13_300, carburant: 0, maintenance: 3854, salaires: 0 });
        expect(total).toBe(209_829);
        const omise = v.appliquerCommande(e, { id: 'periode', charge: { statut: 'omise' } }, MJ);
        expect([omise.maintenanceOmise, omise.periodes[0].statut]).toEqual([1, 'omise']);
    });

    it('C5 · la maintenance négligée : 2D + périodes omises, 8+ = Maintenance défaillante (p. 150)', () => {
        let e = avec(beowulf(), { id: 'periode', charge: { statut: 'omise' } });
        // 2D = 3 + 3, + 1 omise = 7 : rien.
        e = v.appliquerCommande(e, { id: 'periode', charge: { statut: 'omise', des: [3, 3] } }, MJ);
        expect(e.periodes[1].incident).toContain('pas de défaillance');
        // 2D = 4 + 3, + 2 omises = 9 : défaillance ; table 2D = 3 + 3 = 6, propulseur ; 1D = 5 : Propulseur-S désactivé.
        e = v.appliquerCommande(e, { id: 'periode', charge: { statut: 'payee', des: [4, 3, 3, 3, 5] } }, MJ);
        expect(e.periodes[2].incident).toContain('Propulseur-S touché');
        expect([e.vaisseau!.propulseurSHorsService, e.maintenanceOmise]).toEqual([true, 0]);
        expect(v.refusDuSaut(e.vaisseau!, 1)).toContain('hors service');
        expect([2, 5, 8, 10].map(v.maintenanceDefaillante)).toEqual(['carburant', 'propulseur', 'armes', 'generateur']);
    });

    it('C6 · le ravitaillement : raffiné ou non, coût, plafond du réservoir (p. 150, 152-153)', () => {
        let e = avec(beowulf(), { id: 'preparer-saut', charge: { parsecs: 1 } }, { id: 'effet-astrogation', charge: { effet: 0 } },
            { id: 'effet-ingenieur', charge: { effet: 0, des: [1, 1, 1, 1, 1, 1] } }, { id: 'arrivee', charge: {} });
        e = v.appliquerCommande(e, { id: 'ravitailler', charge: { tonnes: 50, source: 'ecopage' } }, MJ);
        expect(e.vaisseau).toMatchObject({ carburant: 21, carburantNonRaffine: 20 });
        expect(e.carburantAchete).toBe(0);
        const saut = v.appliquerCommande(e, { id: 'preparer-saut', charge: { parsecs: 1 } }, MJ);
        expect(saut.saut!.nonRaffine).toBe(true); // MD−2 à l'Ingénieur
        expect(() => v.appliquerCommande(e, { id: 'ravitailler', charge: { tonnes: 5, source: 'astroport-raffine' } }, MJ)).toThrow(/plein/);
    });

    it('C7 · le meneur seul commande ; l’équipage lit sans le journal', () => {
        const e = avec(beowulf());
        expect(() => v.appliquerCommande(e, { id: 'periode', charge: { statut: 'payee' } }, { role: 'joueur', personnageId: 'kathya' })).toThrow(/meneur/);
        const vueJoueur = v.vuePour(e, { role: 'joueur', personnageId: 'kathya' });
        expect(vueJoueur.journal).toEqual([]);
        expect(vueJoueur.vaisseau!.nom).toBe('Beowulf');
        expect(v.vuePour(e, MJ, { personnages: [{ id: 'kathya', nom: 'Kathya' }] }).personnages).toEqual([{ id: 'kathya', nom: 'Kathya' }]);
    });

    it('C8 · un état invalide est refusé ; la migration garde l’état (version 3 depuis TRV-M3, 28/11)', () => {
        const e = avec(beowulf());
        expect(v.migrerEtat(e, 5)).toEqual(e);
        expect(() => v.migrerEtat({ ...e, vaisseau: { ...e.vaisseau, carburant: 99 } }, 5)).toThrow();
        expect(() => v.migrerEtat(e, 6)).toThrow();
        // Un état de TRV-M1 (version 1) garde son vaisseau, reçoit une caisse vide (TRV-M2) et son armement du livre (TRV-M3).
        const { nt: _nt, armes: _armes, critiques: _critiques, ...vaisseauV1 } = e.vaisseau!;
        const { commerce: _commerce, combat: _combat, atlas: _atlas, flotte: _flotte, ...v1 } = { ...e, version: 1, vaisseau: vaisseauV1 };
        expect(v.migrerEtat(v1, 1)).toEqual({ ...e, commerce: v.creerCommerce() });
        expect(() => v.migrerEtat({ ...v1, vaisseau: { ...vaisseauV1, carburant: 99 } }, 1)).toThrow();
    });

    it('C9 · chaque geste a sa ligne au journal', () => {
        const e = avec(beowulf(), { id: 'preparer-saut', charge: { parsecs: 1 } }, { id: 'effet-astrogation', charge: { effet: 0 } },
            { id: 'effet-ingenieur', charge: { effet: 0, des: [1, 1, 1, 1, 1, 1] } }, { id: 'arrivee', charge: {} },
            { id: 'ravitailler', charge: { tonnes: 20, source: 'astroport-raffine' } }, { id: 'periode', charge: { statut: 'payee' } });
        expect(e.journal).toHaveLength(7);
        expect(e.journal[5]).toContain('+20 t raffiné à 10');
        expect(e.periodes[0].couts.carburant).toBe(10_000); // 20 t à 500 Cr (p. 150)
    });
});

describe('le vaisseau de Traveller dans l’hôte des modules (C7, C8)', () => {
    it('se sauvegarde par campagne, et montre les Voyageurs au meneur', async () => {
        const contexte: ContexteDesModules = { campagneId: 'part-des-absents', seanceId: 'seance-1',
            pilote: { id: 'traveller', name: 'Traveller', corpusId: 'traveller', modulesDuJeu: [{ id: 'traveller-vaisseau' }] } as never,
            personnages: [{ id: 'kathya', nom: 'Kathya' }] };
        let disque: unknown = null;
        const stockage = { lire: vi.fn(async () => disque && JSON.parse(JSON.stringify(disque))), ecrire: vi.fn(async (x: unknown) => { disque = JSON.parse(JSON.stringify(x)); }) };
        const service = new ServiceDesModules(stockage, vi.fn());
        await service.changerContexte(contexte);
        const vue = await service.vueMJ();
        expect(vue.modules.map(m => m.id)).toContain('traveller-vaisseau');
        await service.commander({ requeteId: 'r1', campagneId: 'part-des-absents', contexte: vue.contexte, moduleId: 'traveller-vaisseau',
            commande: beowulf() as CommandeDeModule }, { role: 'mj', appareilId: 'poste-mj' });
        expect(JSON.stringify(disque)).toContain('Beowulf');
    });
});
