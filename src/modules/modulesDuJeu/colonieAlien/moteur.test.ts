import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    appliquerCommande, attributsDeDepart, creerEtat, migrerEtat, validerEtat, vuePour,
} from '../../../../outils/alien/modules/colonie/moteur.mjs';
import type { CommandeColonie, EtatColonie, Postes } from '../../../../outils/alien/modules/colonie/moteur.mjs';
import manifeste from '../../../../outils/alien/modules/colonie/manifeste.json';

/**
 * **Le moteur de la colonie d'ALIEN** — registre § 326, T3 et T4 (06/12/2026). *Building Better
 * Worlds*, p. 279-288 : la fondation (C1), les quotas (C2), les initiatives et leurs coûts (C4), les
 * postes (C5), la fin de Cycle en quatre phases (C6 à C9), la reprise sans relancer (C9), la lecture
 * seule des joueurs (C11).
 */
const mj = { role: 'mj' as const };
const joueur = { role: 'joueur' as const, personnageId: 'pj-1' };

// Les dés : chaque appel à Math.random rend la valeur suivante ; une file vide est une erreur d'essai.
let file: number[] = [];
const sur = (faces: number) => (valeur: number) => (valeur - 0.5) / faces;
const d6 = sur(6), d3 = sur(3);
/** Un D66 : dizaines puis unités. */
const d66 = (v: number) => [d6(Math.floor(v / 10)), d6(v % 10)];
function des(...valeurs: number[]) {
    file = valeurs;
    vi.spyOn(Math, 'random').mockImplementation(() => {
        const r = file.shift();
        if (r === undefined) throw new Error('Plus de dés prévus par l’essai.');
        return r;
    });
}
afterEach(() => { vi.restoreAllMocks(); file = []; });

const vacants: Postes = { superviseur: null, directeur: null, marshal: null, prospecteur: null, delegue: null, ingenieur: null, scientifique: null };
const ripley = { id: 'pj-1', nom: 'Ripley', pj: true };
const hicks = { id: 'pj-2', nom: 'Hicks', pj: true };

function suite(etat: EtatColonie, ...commandes: CommandeColonie[]) {
    return commandes.reduce((e, c) => appliquerCommande(e, c, mj), etat);
}
/** Un brouillon aux D3+1 tous à 4, mission « Siège » (Moral −1), région neutre : 4,4,4,4,4,3 = 23, Inceptor. */
function brouillon(): EtatColonie {
    let e = suite(creerEtat(), { id: 'fondation', charge: { geste: 'ouvrir' } },
        { id: 'fondation', charge: { geste: 'champs', nom: 'Hadley', planete: 'LV-426', region: 'Plaines', missionId: 'siege' } });
    for (const attribut of ['economie', 'potentiel', 'productivite', 'maintenance', 'science', 'moral'] as const) {
        e = suite(e, { id: 'fondation', charge: { geste: 'd3', attribut, valeur: 4 } });
    }
    return e;
}
function fondee(initiatives: string[] = [], postes: Postes = { ...vacants, superviseur: ripley }) {
    return suite(brouillon(), { id: 'fonder', charge: { initiatives, postes } });
}
const cycle = (charge: Extract<CommandeColonie, { id: 'cycle' }>['charge']): CommandeColonie => ({ id: 'cycle', charge });

describe('le contrat du module', () => {
    it('un état neuf est valide ; une autre version est refusée', () => {
        const e = creerEtat();
        expect(() => validerEtat(e)).not.toThrow();
        expect(migrerEtat(e, 1)).toEqual(e);
        expect(() => migrerEtat(e, 2)).toThrow(/Version/);
    });
    it('le manifeste déclare chaque commande, au meneur seul', () => {
        expect(manifeste.id).toBe('alien-colonie');
        expect(manifeste.commandes.length).toBeLessThanOrEqual(64);
        for (const c of manifeste.commandes) expect(c.roles).toEqual(['mj']);
    });
});

describe('la fondation (p. 279 et 285, C1)', () => {
    it('les attributs de départ : D3+1, la mission, le potentiel de la région, au moins 1', () => {
        const e = brouillon();
        expect(attributsDeDepart(e.brouillon!)).toEqual({ economie: 4, potentiel: 4, productivite: 4, maintenance: 4, science: 4, moral: 3 });
        const terra = suite(e, { id: 'fondation', charge: { geste: 'champs', missionId: 'terraformation', potentielRegion: -3 } });
        // Terraformation : Économie −1, Potentiel +2, Maintenance −2, Science +1, Moral −2 ; région −3.
        expect(attributsDeDepart(terra.brouillon!)).toEqual({ economie: 3, potentiel: 3, productivite: 4, maintenance: 2, science: 5, moral: 2 });
        const vue = vuePour(e, mj);
        expect(vue.apercu).toMatchObject({ total: 23, niveau: { id: 'inceptor' } });
    });

    it('les tirages : la mission au D66, les sponsors au 2D6 (distincts), les D3+1', () => {
        des(...d66(23));
        let e = suite(creerEtat(), { id: 'fondation', charge: { geste: 'ouvrir' } }, { id: 'fondation', charge: { geste: 'tirer', quoi: 'mission' } });
        expect(e.brouillon).toMatchObject({ missionId: 'recherche', missionD66: 23 });
        des(d3(1), d3(2), d3(3), d3(1), d3(2), d3(3));
        e = suite(e, { id: 'fondation', charge: { geste: 'tirer', quoi: 'd3' } });
        expect(Object.values(e.brouillon!.d3!)).toEqual([2, 3, 4, 2, 3, 4]);
        // 2D6 = 9 : deux sponsors ; le second tirage est un doublon, il se relance.
        des(d6(4), d6(5), d6(3), d6(3), d6(3), d6(3), d6(4), d6(5));
        e = suite(e, { id: 'fondation', charge: { geste: 'tirer', quoi: 'sponsors' } });
        expect(e.brouillon!.sponsors).toHaveLength(2);
        expect(new Set(e.brouillon!.sponsors).size).toBe(2);
    });

    it('fonder : un nom, les initiatives payées, les postes ; le brouillon s’efface', () => {
        expect(() => suite(creerEtat(), { id: 'fondation', charge: { geste: 'ouvrir' } }, { id: 'fonder', charge: { initiatives: [], postes: vacants } }))
            .toThrow(/nom/);
        const e = fondee(['faible-imposition', 'radio-du-commandement']);
        expect(e.brouillon).toBeNull();
        // Faible imposition : Éco +1, Science −1, Moral +1 ; Radio du commandement : installation de Moral, −1 Moral.
        expect(e.colonie!.attributs).toEqual({ economie: 5, potentiel: 4, productivite: 4, maintenance: 4, science: 3, moral: 3 });
        expect(e.colonie!.initiatives).toEqual([
            { initiativeId: 'faible-imposition', lanceeAuCycle: 0, restants: 2 },
            { initiativeId: 'radio-du-commandement', lanceeAuCycle: 0, restants: null },
        ]);
        expect(e.colonie!.postes.superviseur).toEqual(ripley);
        expect(() => suite(e, { id: 'fondation', charge: { geste: 'ouvrir' } })).toThrow(/existe déjà/);
    });

    it('un projet coûte un point d’Économie et donne ses effets', () => {
        const e = fondee(['matieres-premieres']);
        // Éco 4 − 1 + 3 = 6 ; Potentiel +1 ; Productivité −1 ; Maintenance −1.
        expect(e.colonie!.attributs).toMatchObject({ economie: 6, potentiel: 5, productivite: 3, maintenance: 3 });
        expect(e.colonie!.initiatives[0].restants).toBe(1);
    });
});

describe('les quotas du niveau (p. 280, C2 et C4)', () => {
    it('Inceptor : une politique, une installation ou un projet ; chaque refus se dit', () => {
        expect(() => fondee(['faible-imposition', 'vie-communautaire'])).toThrow(/1 politique/);
        expect(() => fondee(['radio-du-commandement', 'matieres-premieres'])).toThrow(/1 installation\(s\) ou projet/);
        expect(() => fondee(['faible-imposition', 'faible-imposition'])).toThrow(/deux fois/);
        expect(() => fondee(['inconnue'])).toThrow(/inconnue/);
    });
    it('hors fin de Cycle, aucun attribut sous 1', () => {
        let e = suite(brouillon(), { id: 'fondation', charge: { geste: 'champs', missionId: 'terraformation', potentielRegion: 0 } });
        e = suite(e, { id: 'fondation', charge: { geste: 'd3', attribut: 'moral', valeur: 2 } });
        // Moral : 2 − 2 (Terraformation) → 1 au plancher ; « Vie communautaire » le ferait tomber à 0.
        expect(() => suite(e, { id: 'fonder', charge: { initiatives: ['vie-communautaire'], postes: vacants } })).toThrow(/Moral tomberait à 0/);
    });
});

describe('la fin de Cycle (p. 286-288, C6 à C9)', () => {
    it('phase 1 : un D66 et un de plus par effet hostile, le plus haut gardé, son effet appliqué', () => {
        let e = suite(fondee(), { id: 'effets-hostiles', charge: { ids: ['radiations', 'climat'] } }, cycle({ geste: 'commencer' }));
        des(...d66(14), ...d66(42), ...d66(12));
        e = suite(e, cycle({ geste: 'incidents' }));
        expect(e.colonie!.finDeCycle!.incidents).toEqual({ des: [14, 42, 12], relance: null, garde: 42 });
        expect(() => suite(e, cycle({ geste: 'relancer-incident', index: 1 }))).toThrow(/Durcissement/);
        expect(() => suite(e, cycle({ geste: 'annuler' }))).toThrow(/déjà tirés/);
        e = suite(e, cycle({ geste: 'confirmer' }));
        expect(e.colonie!.finDeCycle!.phase).toBe(2);
        expect(e.colonie!.attributs).toEqual(fondee().colonie!.attributs); // 42 : aucun effet.
    });

    it('le Durcissement relance un seul jet d’incident', () => {
        let e = suite(fondee(['durcissement-des-installations']), cycle({ geste: 'commencer' }));
        des(...d66(66));
        e = suite(e, cycle({ geste: 'incidents' }));
        des(...d66(14));
        e = suite(e, cycle({ geste: 'relancer-incident', index: 0 }));
        expect(e.colonie!.finDeCycle!.incidents).toEqual({ des: [14], relance: { index: 0, avant: 66 }, garde: 14 });
        expect(() => suite(e, cycle({ geste: 'relancer-incident', index: 0 }))).toThrow(/Un seul/);
        e = suite(e, cycle({ geste: 'confirmer' }));
        // 14 : Science +2, Potentiel +2.
        expect(e.colonie!.attributs).toMatchObject({ science: 6, potentiel: 6 });
    });

    function enPhase2(initiatives: string[] = [], postes?: Postes) {
        const e = suite(fondee(initiatives, postes), cycle({ geste: 'commencer' }));
        des(...d66(42));
        return suite(e, cycle({ geste: 'incidents' }), cycle({ geste: 'confirmer' }));
    }

    it('phase 2 : la réserve du titulaire, l’aide (3 au plus), le bonus d’installation ; vacant, pas de test', () => {
        let e = enPhase2(['radio-du-commandement'], { ...vacants, superviseur: ripley, marshal: hicks });
        expect(() => suite(e, cycle({ geste: 'tester', poste: 'directeur', base: 3 }))).toThrow(/vacant/);
        expect(() => suite(e, cycle({ geste: 'tester', poste: 'marshal', base: 3, aide: 4 }))).toThrow(/aide/);
        expect(() => suite(e, cycle({ geste: 'confirmer' }))).toThrow(/Superviseur/);
        // Superviseur : 3 + 1 d'aide + 1 (Radio du commandement) = 5 dés, deux 6 → deux points au hasard (D6 1 et 6).
        des(d6(6), d6(6), d6(2), d6(3), d6(1), d6(1), d6(6));
        e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 3, aide: 1 }));
        expect(e.colonie!.finDeCycle!.commandement.superviseur).toMatchObject({ base: 3, aide: 1, bonus: 1, succes: 2, effets: { economie: 1, moral: 1 } });
        expect(e.colonie!.finDeCycle!.commandement.superviseur!.des).toHaveLength(5);
        expect(() => suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 3 }))).toThrow(/déjà testé/);
        // Marshal : aucun 6 → Moral −1.
        des(d6(1), d6(2), d6(3));
        e = suite(e, cycle({ geste: 'tester', poste: 'marshal', base: 3 }));
        expect(e.colonie!.finDeCycle!.commandement.marshal).toMatchObject({ succes: 0, effets: { moral: -1 } });
        const avant = e.colonie!.attributs;
        e = suite(e, cycle({ geste: 'confirmer' }));
        expect(e.colonie!.attributs).toEqual({ ...avant, economie: avant.economie + 1 });
        expect(e.colonie!.finDeCycle).toMatchObject({ phase: 3, evolution: { avant: 'inceptor', apres: 'inceptor', echec: [] } });
    });

    it('un seul succès ne change rien ; le Superviseur qui échoue retire deux points', () => {
        let e = enPhase2([], { ...vacants, superviseur: ripley, marshal: hicks });
        des(d6(6), d6(1), d6(2));
        e = suite(e, cycle({ geste: 'tester', poste: 'marshal', base: 3 }));
        expect(e.colonie!.finDeCycle!.commandement.marshal!.effets).toEqual({});
        des(d6(1), d6(2), d6(2), d6(2));
        e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 2 }));
        expect(e.colonie!.finDeCycle!.commandement.superviseur!.effets).toEqual({ potentiel: -2 });
    });

    it('forcer : seulement avec les Améliorations de l’I.A., une fois par Cycle, les 6 gardés', () => {
        expect(() => {
            const e = enPhase2();
            des(d6(6), d6(2));
            suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 2 }), cycle({ geste: 'forcer', poste: 'superviseur' }));
        }).toThrow(/Améliorations de l’I.A./);
        let e = enPhase2(['ameliorations-de-l-ia'], { ...vacants, superviseur: ripley, marshal: hicks });
        des(d6(6), d6(1), d6(2));
        e = suite(e, cycle({ geste: 'tester', poste: 'marshal', base: 3 }));
        des(d6(6), d6(4));
        e = suite(e, cycle({ geste: 'forcer', poste: 'marshal' }));
        expect(e.colonie!.finDeCycle!.commandement.marshal).toMatchObject({ desAvantForce: [6, 1, 2], des: [6, 6, 4], force: true, succes: 2, effets: { moral: 1 } });
        des(d6(6));
        e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 1 }));
        expect(() => suite(e, cycle({ geste: 'forcer', poste: 'superviseur' }))).toThrow(/Un seul test forcé/);
    });

    it('la Place du marché ajoute un point au hasard après les officiers', () => {
        let e = enPhase2(['place-du-marche']);
        des(d6(6)); // Un seul succès : rien ne change.
        e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 1 }));
        des(d6(5));
        const avant = e.colonie!.attributs;
        e = suite(e, cycle({ geste: 'confirmer' }));
        expect(e.colonie!.finDeCycle!.marche).toEqual({ science: 1 });
        expect(e.colonie!.attributs.science).toBe(avant.science + 1);
    });

    it('phases 3 et 4 : les initiatives avancent, les quotas comptent les politiques en cours, le Cycle se clôt', () => {
        const fin = (e: EtatColonie) => {
            e = suite(e, cycle({ geste: 'commencer' }));
            des(...d66(42)); e = suite(e, cycle({ geste: 'incidents' }), cycle({ geste: 'confirmer' }));
            // Un seul succès ; au second Cycle, la Radio du commandement ajoute un dé.
            des(d6(6), d6(1)); e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 1 }), cycle({ geste: 'confirmer' }));
            return suite(e, cycle({ geste: 'confirmer' }));
        };
        let e = fin(fondee(['faible-imposition', 'matieres-premieres']));
        expect(e.colonie!.finDeCycle!.phase).toBe(4);
        // Le projet s'éteint ; la politique a encore un Cycle et tient sa place.
        expect(e.colonie!.initiatives).toEqual([{ initiativeId: 'faible-imposition', lanceeAuCycle: 0, restants: 1 }]);
        expect(() => suite(e, cycle({ geste: 'clore', initiatives: ['vie-communautaire'] }))).toThrow(/1 en cours, 0 place/);
        e = suite(e, cycle({ geste: 'clore', initiatives: ['radio-du-commandement'] }));
        expect(e.colonie).toMatchObject({ cycle: 2, finDeCycle: null });
        expect(e.colonie!.historique).toEqual([expect.objectContaining({ cycle: 1, incident: 42, initiatives: ['radio-du-commandement'], echec: false })]);
        // Une installation ne se bâtit qu'une fois ; la politique s'éteint au Cycle suivant et libère sa place.
        e = fin(e);
        expect(() => suite(e, cycle({ geste: 'clore', initiatives: ['radio-du-commandement'] }))).toThrow(/déjà bâtie/);
        e = suite(e, cycle({ geste: 'clore', initiatives: ['vie-communautaire'] }));
        expect(e.colonie!.initiatives.map(i => i.initiativeId)).toEqual(['radio-du-commandement', 'vie-communautaire']);
    });

    it('un attribut à 0 en fin de Cycle : la colonie échoue', () => {
        let e = suite(fondee(), cycle({ geste: 'commencer' }));
        des(...d66(66)); // Tous −1 : Moral 3 → 2.
        e = suite(e, cycle({ geste: 'incidents' }), cycle({ geste: 'confirmer' }));
        des(d6(1), d6(2), d6(6), d6(6)); // Superviseur sans 6 : deux points, tous deux au Moral (D6 = 6).
        e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 2 }), cycle({ geste: 'confirmer' }));
        expect(e.colonie!.finDeCycle!.evolution!.echec).toEqual(['moral']);
        e = suite(e, cycle({ geste: 'confirmer' }));
        expect(e.colonie).toMatchObject({ echec: true, cycle: 1, finDeCycle: null });
        expect(e.colonie!.historique.at(-1)).toMatchObject({ echec: true });
        expect(() => suite(e, cycle({ geste: 'commencer' }))).toThrow(/échoué/);
    });

    it('un Cycle interrompu reprend sans relancer : l’état sauvé garde les dés', () => {
        let e = suite(fondee(), cycle({ geste: 'commencer' }));
        des(...d66(42)); e = suite(e, cycle({ geste: 'incidents' }), cycle({ geste: 'confirmer' }));
        des(d6(6), d6(1)); e = suite(e, cycle({ geste: 'tester', poste: 'superviseur', base: 2 }));
        const relu = migrerEtat(JSON.parse(JSON.stringify(e)), 1);
        expect(relu.colonie!.finDeCycle).toEqual(e.colonie!.finDeCycle);
        vi.restoreAllMocks();
        const random = vi.spyOn(Math, 'random');
        // Confirmer la phase 2 ne relance rien sans Place du marché.
        const suivant = suite(relu, cycle({ geste: 'confirmer' }));
        expect(random).not.toHaveBeenCalled();
        expect(suivant.colonie!.finDeCycle!.phase).toBe(3);
    });
});

describe('en séance et sur la tablette (p. 280, C10 et C11)', () => {
    it('« Lancer l’attribut » : autant de dés que l’attribut ; Autoréparation +3 contre une catastrophe', () => {
        let e = fondee(['protocoles-d-autoreparation']);
        expect(e.colonie!.attributs.maintenance).toBe(3);
        des(d6(6), d6(1), d6(6));
        e = suite(e, { id: 'lancer-attribut', charge: { attribut: 'maintenance' } });
        expect(e.colonie!.dernierJet).toEqual({ attribut: 'maintenance', des: [6, 1, 6], succes: 2, bonus: 0 });
        des(...Array(6).fill(d6(2)));
        e = suite(e, { id: 'lancer-attribut', charge: { attribut: 'maintenance', catastrophe: true } });
        expect(e.colonie!.dernierJet).toMatchObject({ bonus: 3, succes: 0 });
        expect(e.colonie!.dernierJet!.des).toHaveLength(6);
    });

    it('le joueur lit la fiche, rien d’autre, et ne commande rien', () => {
        let e = suite(fondee(), cycle({ geste: 'commencer' }));
        des(...d66(42)); e = suite(e, cycle({ geste: 'incidents' }));
        const vue = vuePour(e, joueur);
        expect(vue.colonie).toMatchObject({ nom: 'Hadley', total: 23, niveau: { id: 'inceptor' }, finDeCycle: null, dernierJet: null });
        expect(vue.moi).toBe('pj-1');
        expect(vue.apercu).toBeUndefined();
        expect(() => appliquerCommande(e, cycle({ geste: 'confirmer' }), joueur)).toThrow(/meneur/);
        const enFondation = brouillon();
        expect(vuePour(enFondation, joueur)).toMatchObject({ brouillon: null, colonie: null });
        expect(vuePour(enFondation, mj).brouillon).not.toBeNull();
    });

    it('le meneur voit les bonus prêts à lire ; « reinitialiser » efface tout', () => {
        const e = fondee(['ameliorations-de-l-ia']);
        expect(vuePour(e, mj).colonie).toMatchObject({ peutForcer: true, peutRelancerIncident: false, bonusDesOfficiers: { superviseur: 0 } });
        expect(suite(e, { id: 'reinitialiser', charge: {} })).toMatchObject({ brouillon: null, colonie: null, revision: e.revision + 1 });
    });
});
