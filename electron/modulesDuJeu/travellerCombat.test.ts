import { describe, it, expect } from 'vitest';
import * as v from '../../outils/traveller/vaisseau/moteur.mjs';
import * as C from '../../outils/traveller/vaisseau/combat.mjs';
import manifeste from '../../outils/traveller/vaisseau/manifeste.json';
import { validerLeManifeste } from '../../outils/modules-du-jeu/contrat.mjs';
import type { CommandeVaisseau, EtatVaisseau } from '../../outils/traveller/vaisseau/moteur.mjs';

/**
 * **TRV-M3 — Combat spatial et abordages** (28/11/2026, spécification
 * `documentation/Planning/2026-11-28-traveller-combat-spatial.md`). Livre de règles v2.2, pages
 * imprimées : combat spatial p. 160-170, trait Intelligente p. 76, vaisseaux communs p. 186-220.
 */
const MJ = { role: 'mj' as const };
const appliquer = (e: EtatVaisseau, id: string, charge: Record<string, unknown> = {}) => v.appliquerCommande(e, { id, charge } as CommandeVaisseau, MJ);
const avec = (...cs: [string, Record<string, unknown>?][]) => cs.reduce<EtatVaisseau>((e, [id, charge]) => appliquer(e, id, charge ?? {}), v.creerEtat());

/** Le Beowulf, une tourelle double (laser pulsé et une seconde arme), en combat contre une Corvette de patrouille. */
function enCombat(seconde: string, zone: string, equipage: Record<string, unknown> = { pilote: 2, artilleur: 1, tactique: 1 }) {
    let e = avec(['choisir-vaisseau', { modele: 'franc-marchand', nom: 'Beowulf' }], ['monture', { vaisseau: 'voyageurs', monture: 'tourelle-double' }]);
    const t = e.vaisseau!.armes[0]!.id;
    e = appliquer(appliquer(e, 'armer', { vaisseau: 'voyageurs', montureId: t, place: 0, arme: 'laser-pulse' }), 'armer', { vaisseau: 'voyageurs', montureId: t, place: 1, arme: seconde });
    e = appliquer(appliquer(e, 'combat-commencer', { pilote: 1 }), 'adversaire', { modele: 'corvette-de-patrouille', nom: 'Le Charognard', equipage, zone });
    return { e, t, adv: e.combat!.adversaires[0]!.id };
}

describe('les tables du combat spatial', () => {
    it('C3 · les Zones de Portée et la Poussée de mouvement (p. 161-162)', () => {
        expect(C.ZONES).toHaveLength(7);
        expect(C.deplacer('longue', 0, 4)).toEqual({ zone: 'longue', accumule: 4 });
        // Deux vaisseaux qui se rapprochent additionnent leur Poussée : 4 + 6 = 10, la Longue est franchie.
        expect(C.deplacer('longue', 4, 6)).toEqual({ zone: 'moyenne', accumule: 0 });
        expect(C.deplacer('moyenne', 0, -5)).toEqual({ zone: 'longue', accumule: 0 });
        expect(C.deplacer('courte', 0, 4)).toEqual({ zone: 'adjacente', accumule: 0 });
        expect([C.enCombatRapproche('proche'), C.enCombatRapproche('courte')]).toEqual([true, false]);
    });

    it('C4 · les MD d’attaque, la portée des armes et les dégâts (p. 162-164)', () => {
        expect(C.mdDAttaque({ zone: 'longue', arme: 'laser-pulse', tonnageCible: 2400 }).md).toBe(-2 + 2 + 2);
        expect(C.mdDAttaque({ zone: 'courte', arme: 'laser-faisceau', tonnageCible: 9000, tirCible: true, evitement: 2 }).md).toBe(1 + 4 + 6 - 2 - 2);
        expect([C.aPortee('laser-faisceau', 'longue'), C.aPortee('laser-pulse', 'longue'), C.aPortee('barbette-particules', 'lointaine')]).toEqual([false, true, false]);
        // L'exemple du livre : une tourelle triple de lasers pulsés fait 2D + 4.
        expect(C.degatsDirects({ arme: 'laser-pulse', nombre: 3, des: [3, 3], effet: 0, blindage: 0 })).toEqual({ brut: 10, net: 10 });
        // La barbette à particules multiplie par 3 après le blindage.
        expect(C.degatsDirects({ arme: 'barbette-particules', des: [1, 1, 1, 1], effet: 2, blindage: 3 }).net).toBe(9);
        expect(C.tourellesPossibles(250)).toBe(2);
    });

    it('C5 · la Sévérité, son cumul et les dégâts soutenus (p. 164)', () => {
        expect([C.nouvelleSeverite(2, 0), C.nouvelleSeverite(1, 3), C.nouvelleSeverite(9, 0)]).toEqual([2, 4, 6]);
        expect(C.tranchesSoutenues(80, 16)).toBe(2);
        expect(C.LOCALISATIONS[7]).toBe('coque');
        expect(C.EFFETS_DES_CRITIQUES['propulseur-s'][1]).toBe('Propulseur-S désactivé');
    });

    it('C7 · les missiles : vol, Intelligente, impact (p. 76, 167-168)', () => {
        expect(['moyenne', 'longue', 'tres-longue', 'lointaine'].map(z => C.roundsDeVol(z as never))).toEqual([0, 1, 4, 10]);
        expect([C.mdIntelligente(12, 10, 'longue'), C.mdIntelligente(12, 14, 'longue'), C.mdIntelligente(15, 5, 'longue'), C.mdIntelligente(12, 10, 'proche')]).toEqual([2, 1, 6, 0]);
        expect(C.mdDeLaSalve({ missiles: 3, ntTireur: 12, ntCible: 12, zone: 'lointaine', lointaine: true, evitement: 1 }).md).toBe(3 + 1 - 2 - 1);
        expect(C.degatsDeLaSalve({ des: [4, 4, 4, 4], effet: 3, missiles: 2, blindage: 6 })).toBe(20);
    });

    it('C8 · la table des Actions d’abordage (p. 170)', () => {
        expect([-8, -5, -2, 0, 2, 5, 7].map(t => C.issueDeLAbordage(t).cle)).toEqual(['ecrasee', 'vaincus', 'continue-defenseur', 'continue', 'continue-attaquant', 'reussie', 'prise']);
    });
});

describe('le combat dans le module du vaisseau', () => {
    it('le manifeste passe en version de données 3 ; les vaisseaux du livre ont leurs armes et leur NT', () => {
        expect(validerLeManifeste(manifeste)).toEqual([]);
        expect(manifeste.versionDonnees).toBeGreaterThanOrEqual(3);
        const corvette = v.VAISSEAUX_DU_LIVRE.find(x => x.id === 'corvette-de-patrouille')!;
        expect(corvette.armes.map(a => a.armes[0])).toEqual(['laser-faisceau', 'laser-faisceau', 'rampe-missiles', 'rampe-missiles']);
        expect(v.VAISSEAUX_DU_LIVRE.find(x => x.id === 'escorte-rapprochee')).toMatchObject({ nt: 14 });
        expect(v.VAISSEAUX_DU_LIVRE.find(x => x.id === 'franc-marchand')).toMatchObject({ nt: 12, armes: [] });
        expect(v.vaisseauDuLivre('corvette-de-patrouille').armes[2]).toMatchObject({ munitions: 12, etats: ['ok', 'ok', 'ok'] });
    });

    it('C1 · monter les armes : une tourelle par 100 t, une barbette ne prend que sa barbette', () => {
        const { e, t } = enCombat('rampe-missiles', 'longue');
        expect(e.vaisseau!.armes[0]).toMatchObject({ armes: ['laser-pulse', 'rampe-missiles'], munitions: 12 });
        const deux = appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'tourelle-simple' });
        expect(() => appliquer(deux, 'monture', { vaisseau: 'voyageurs', monture: 'tourelle-simple' })).toThrow(/Points d’emport : 2 pris sur 2/);
        const b = appliquer(e, 'monture', { vaisseau: 'voyageurs', monture: 'barbette' });
        expect(() => appliquer(b, 'armer', { vaisseau: 'voyageurs', montureId: b.vaisseau!.armes[1]!.id, place: 0, arme: 'laser-pulse' })).toThrow(/impossible/);
        expect(appliquer(e, 'armer', { vaisseau: 'voyageurs', montureId: t, place: 1, arme: null }).vaisseau!.armes[0]).toMatchObject({ armes: ['laser-pulse'], munitions: 0 });
    });

    it('C2, C4, C5, C7, C9 · un combat : Initiative, manœuvre, tir, critique, salves, guerre électronique, impact', () => {
        const { e: e0, t, adv } = enCombat('rampe-missiles', 'longue'); let e = e0;
        // Le Charognard : 2D (3 + 3) + Pilote 2 + Poussée 4 + Tactique (2D 4 + 4 + 1 − 8 = 1) = 13 ; le Beowulf : 9 + 1 + 1 = 11.
        e = appliquer(e, 'initiative', { total: 9, tactique: 1, des: [3, 3, 4, 4] });
        expect(v.vuePour(e, MJ).ordre.map(o => [o.nom, o.initiative])).toEqual([['Le Charognard', 13], ['Beowulf', 11]]);
        e = appliquer(e, 'manoeuvre', { vaisseau: adv, poussee: 4, sens: 'rapprocher' });
        e = appliquer(e, 'manoeuvre', { vaisseau: 'voyageurs', adversaire: adv, poussee: 1, sens: 'rapprocher' });
        expect(e.combat!.adversaires[0]).toMatchObject({ zone: 'longue', accumule: 5 });
        expect(() => appliquer(e, 'manoeuvre', { vaisseau: 'voyageurs', adversaire: adv, poussee: 1, sens: 'rapprocher' })).toThrow(/n’a que 0/);
        e = appliquer(e, 'phase-suivante');
        // Effet 7 : 2D (5 + 4) + 7 − blindage 4 = 12 ; critique de Sévérité 2, localisation 2D (3 + 4) = Coque : 2D (1 + 1).
        e = appliquer(e, 'attaque', { source: 'voyageurs', montureId: t, arme: 'laser-pulse', cible: adv, effet: 7, des: [5, 4, 3, 4, 1, 1] });
        expect(e.combat!.adversaires[0]).toMatchObject({ coque: 146, critiques: { coque: { severite: 2 } } });
        expect(e.journal.at(-1)).toContain('Coup critique sur Le Charognard — Coque, Sévérité 2');
        // Le laser à faisceau ne porte pas à Longue ; les missiles, si : une salve de trois, impact au round 2.
        expect(() => appliquer(e, 'attaque', { source: adv, montureId: e.combat!.adversaires[0]!.armes[0]!.id })).toThrow(/hors de portée/);
        e = appliquer(e, 'attaque', { source: adv, montureId: e.combat!.adversaires[0]!.armes[2]!.id });
        e = appliquer(e, 'attaque', { source: 'voyageurs', montureId: t, arme: 'rampe-missiles', cible: adv });
        expect(e.combat!.salves.map(s => [s.source === 'voyageurs' ? 'B' : 'C', s.missiles, s.arrivee])).toEqual([['C', 3, 2], ['B', 1, 2]]);
        expect(e.vaisseau!.armes[0]!.munitions).toBe(11);
        e = appliquer(e, 'phase-suivante');
        e = appliquer(e, 'contre-mesure', { salveId: e.combat!.salves[0]!.id, type: 'guerre-electronique', effet: 2 });
        expect(e.combat!.salves[0]!.missiles).toBe(1);
        expect(() => appliquer(e, 'contre-mesure', { salveId: e.combat!.salves[0]!.id, type: 'guerre-electronique', effet: 2 })).toThrow(/une seule/i);
        e = appliquer(appliquer(e, 'phase-suivante'), 'phase-suivante');
        expect(e.combat).toMatchObject({ round: 2, phase: 'attaque' });
        // Impact : 2D (5 + 5) + 1 missile + Intelligente 1 = 12, Effet 4, plafonné à 1 missile : (4D 12 − 2) × 1 = 10 ; dégâts soutenus (8 par tranche) :
        // critique de Sévérité 1, 2D (2 + 5) = Coque, 1D (2).
        e = appliquer(e, 'impact', { salveId: e.combat!.salves.find(s => s.cible === 'voyageurs')!.id, des: [5, 5, 3, 3, 3, 3, 2, 5, 2] });
        expect(e.vaisseau!.coque).toBe(68);
        expect(e.vaisseau!.critiques.coque!.severite).toBe(1);
        expect(e.journal.at(-1)).toContain('Dégâts soutenus');
    });

    it('C5, C6 · tir ciblé au Propulseur-M, puis réparation rapide de l’adversaire (p. 164-166)', () => {
        const { e: e0, t, adv } = enCombat('lance-sable', 'courte', { pilote: 0, artilleur: 1, tactique: null, ingenieur: 0 }); let e = e0;
        e = appliquer(appliquer(e, 'initiative', { total: 8, des: [1, 1] }), 'phase-suivante');
        e = appliquer(e, 'attaque', { source: 'voyageurs', montureId: t, arme: 'laser-pulse', cible: adv, effet: 7, tirCible: 'propulseur-m', des: [1, 1] });
        expect(e.combat!.adversaires[0]).toMatchObject({ coque: 155, poussee: 3, critiques: { 'propulseur-m': { severite: 2, retablir: { poussee: 1 } } } });
        e = appliquer(e, 'phase-suivante');
        // Ingénieur 0 : 2D (6 + 6) − Sévérité 2 − 8 = 2, réussie ; l'effet tient 1D (3) heures.
        e = appliquer(e, 'reparation', { vaisseau: adv, localisation: 'propulseur-m', des: [6, 6, 3] });
        expect(e.combat!.adversaires[0]).toMatchObject({ poussee: 4, critiques: { 'propulseur-m': { reparee: true } } });
        expect(() => appliquer(e, 'reparation', { vaisseau: adv, localisation: 'coque' })).toThrow();
    });

    it('C6 · le sable contre un laser, saisi pour les Voyageurs (p. 166)', () => {
        const { e: e0, adv } = enCombat('lance-sable', 'courte'); let e = e0;
        e = appliquer(e, 'retirer-adversaire', { id: adv });
        e = appliquer(e, 'adversaire', { modele: 'chasseur-leger', nom: 'Le Frelon', zone: 'courte', equipage: { pilote: 1, artilleur: 1 } });
        const frelon = e.combat!.adversaires[0]!;
        e = appliquer(appliquer(e, 'initiative', { total: 8, des: [1, 1] }), 'phase-suivante');
        // 2D (5 + 5) + Artilleur 1 + Courte 1 + laser pulsé 2 = 14, Effet 6 ; sable 1D (4) + 2 = 6 ;
        // 2D (3 + 3) + 6 − blindage 2 − sable 6 = 4 ; critique de Sévérité 1 en Coque (2D 3 + 4) : 1D (1).
        e = appliquer(e, 'attaque', { source: frelon.id, montureId: frelon.armes[0]!.id, sable: 2, des: [5, 5, 4, 3, 3, 3, 4, 1] });
        expect(e.vaisseau!.coque).toBe(75);
        expect(e.vaisseau!.armes[0]!.sable).toBe(19);
        expect(e.journal.at(-1)).toContain('Sable : blindage +6');
    });

    it('C2 · un vaisseau surpris n’agit pas au premier round (p. 161)', () => {
        let { e } = enCombat('rampe-missiles', 'longue');
        e = appliquer(e, 'initiative', { total: 8, surpris: true, des: [1, 1, 1, 1] });
        expect(() => appliquer(e, 'manoeuvre', { vaisseau: 'voyageurs', adversaire: e.combat!.adversaires[0]!.id, poussee: 1, sens: 'rapprocher' })).toThrow(/surpris/);
    });

    it('C8 · l’abordage à Portée Adjacente, et sa suite (p. 170)', () => {
        const { e: e0, adv } = enCombat('rampe-missiles', 'adjacente'); let e = e0;
        e = appliquer(e, 'initiative', { total: 8, des: [1, 1, 1, 1] });
        e = appliquer(appliquer(e, 'phase-suivante'), 'phase-suivante');
        // 2D (2 + 1) + 2 contre 2D (1 + 1) − 2 (sans marines) : 5 − 0 = 5 → réussi, 1D (4) sans blindage.
        const prise = appliquer(e, 'abordage', { attaquant: 'voyageurs', defenseur: adv, mdAttaquant: ['competences'], mdDefenseur: ['sansMarines'], des: [2, 1, 1, 1, 4] });
        expect(prise.combat!.adversaires[0]!.coque).toBe(156);
        expect(prise.journal.at(-1)).toContain('L’abordage réussit');
        // 2D (2 + 2) contre 2D (1 + 1) : 2 → le combat continue, MD+2 à l'attaquant, 2D (1 + 1) de coque, reprise 1D (3) rounds plus tard.
        const suite = appliquer(e, 'abordage', { attaquant: 'voyageurs', defenseur: adv, des: [2, 2, 1, 1, 1, 1, 3] });
        expect(suite.combat!.abordage).toMatchObject({ bonusAttaquant: 2, prochain: 4 });
        expect(() => appliquer(suite, 'abordage', { attaquant: 'voyageurs', defenseur: adv })).toThrow(/round 4/);
        const loin = appliquer(e, 'modifier-adversaire', { id: adv, zone: 'courte' });
        expect(() => appliquer(loin, 'abordage', { attaquant: 'voyageurs', defenseur: adv })).toThrow(/Adjacente/);
    });

    it('C10, C11 · la tablette voit le combat ; la fin garde les dégâts ; la migration de la version 2', () => {
        let { e } = enCombat('rampe-missiles', 'longue');
        const vue = v.vuePour(e, { role: 'joueur', personnageId: 'kathya' });
        expect([vue.combat!.adversaires[0]!.nom, vue.journal]).toEqual(['Le Charognard', []]);
        e = appliquer(appliquer(e, 'modifier-vaisseau', { coque: 50 }), 'combat-terminer');
        expect([e.combat, e.vaisseau!.coque]).toEqual([null, 50]);
        expect(v.migrerEtat(e, 5)).toEqual(e);
        // Un état de TRV-M2 (version 2) : l'Éclaireur reçoit son NT et sa tourelle double vide du livre.
        const eclaireur = avec(['choisir-vaisseau', { modele: 'eclaireur-messager' }]);
        const { nt: _nt, armes: _armes, critiques: _critiques, ...ancien } = eclaireur.vaisseau!;
        const { combat: _combat, atlas: _atlas, flotte: _flotte, ...v2 } = { ...eclaireur, version: 2, vaisseau: ancien };
        expect(v.migrerEtat(v2, 2).vaisseau).toMatchObject({ nt: 12, armes: [{ monture: 'tourelle-double', armes: [] }], critiques: {} });
        expect(() => v.migrerEtat(e, 6)).toThrow();
    });
});
