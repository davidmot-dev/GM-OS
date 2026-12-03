import { describe, expect, it } from 'vitest';
import * as ecurie from '../../../../outils/pendragon/modules/ecurie';
import * as famille from '../../../../outils/pendragon/modules/famille';
import * as cour from '../../../../outils/pendragon/modules/cour';
import { adversaireTournoi, gloireFestin, nombreCartes, notoriete, passeDeJoute, placement, tournoiAbrege } from '../../../../outils/pendragon/modules/reglesCour';
import { creerRefletPendragon, executerRaccordPendragon } from './raccordPendragon';
import { executerCreationPendragon, type NouveauPersonnage } from './creationPendragon';
import type { Reflet } from '../../../../outils/pendragon/modules/commun';
const mj = { role: 'mj' as const }, pj = { role: 'joueur' as const, personnageId: 'alice' }, contexte = { personnages: [{ id: 'alice', nom: 'Aélis' }, { id: 'bob', nom: 'Meirion' }] };
const reflet: Reflet = { campagneId: 'c', personnageId: 'alice', nom: 'Aélis', champs: { identity_glory: 2150, identity_honour: 15, attributes_appearance: 14, skills_charge_value: 17, skills_sword_value: 18, skills_courtesy_value: 18, traits_proud: 10, traits_modest: 18, horses_best_type: 'Coursier', horses_war_hp: 55, horses_war_constitution: 15, horses_war_size: 40, horses_war_damage: 6, destrier_pv_perdus: 8, skills_romance_value: 18 }, libelles: {}, regle: { caracteristiques: [], passions: [], experience: { skills_romance_value: 'experience_romance', traits_modest: 'experience_modest' }, opposes: {}, gloire: 'identity_glory' }, inspiration: null, passions: null, honneur: null };
const random = (...des: number[]) => { let i = 0; return () => { const d = des[i++]; if (d === undefined) throw new Error('Dé supplémentaire inattendu.'); return (d - 0.5) / 20; }; };
const seed = <T>(m: { creerEtat(): T; appliquerCommande(d: unknown, c: { id: string; charge: unknown }, l: typeof mj, ctx: typeof contexte): T }) => m.appliquerCommande(m.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte);
const agirE = (s: unknown, a: unknown, alea = () => 0) => ecurie.appliquerCommande(s, { id: 'agir', charge: { personnageId: 'alice', cheval: 'war', motif: 'Recette', ...a as object } }, mj, contexte, alea);
const agirF = (s: unknown, a: unknown) => famille.appliquerCommande(s, { id: 'agir', charge: a }, mj, contexte);
const agirC = (s: unknown, a: unknown, alea = () => 0) => cour.appliquerCommande(s, { id: 'agir', charge: a }, mj, contexte, alea);
function lignee() { return agirF(seed(famille), { type: 'membre', dossierId: 'alice', nom: 'Élen', naissance: 490, deces: null, personnageId: null, particularite: 'Courtoisie', notes: 'SECRET-FAMILLE' }); }
function succession() { const s = lignee(); return agirF(s, { type: 'succession', dossierId: 'alice', membreId: s.membres[0]!.id, dateReference: 504, parents: [{ nom: 'Parent', gloire: 20000, chevalier: true }], particularite: 'Courtoisie', decisions: 'Biens à décider ; compléter la création.' }); }
function festin() { let s = seed(cour); s = agirC(s, { type: 'festin', nom: 'Pentecôte', date: '510', taille: 0, tours: 2, notes: 'SECRET-FESTIN' }); const id = s.festins[0]!.id; s = agirC(s, { type: 'inviter', festinId: id, personnageId: 'alice', vetement: 2, mode: 0 }); return { s, id }; }

describe('M4 · un seul état des cinq chevaux', () => {
    it('reflète aussi les champs hors gabarit lus par Combat-OS, sans exposer de clé arbitraire', () => {
        const r = creerRefletPendragon('c', 'alice', 'A', { destrier_pv_perdus: 8, ecurie_best_etat: 'fatigue', secret: 'NON' }, {}, []);
        expect(r.champs).toEqual({ destrier_pv_perdus: 8, ecurie_best_etat: 'fatigue' });
    });
    it('blesse et guérit par les fonctions natives sans changer une autre monture', () => {
        const s = agirE(seed(ecurie), { operation: 'blessure', points: 6, round: 2 });
        expect(s.ecriture?.apres).toMatchObject({ destrier_pv_perdus: 14, destrier_perdus_round: 6 });
        expect(Object.keys(s.ecriture!.apres).some(k => k.startsWith('ecurie_best'))).toBe(false);
        const semaine = agirE(seed(ecurie), { operation: 'semaine' }); expect(semaine.ecriture?.apres.destrier_pv_perdus).toBe(5);
    });
    it('une semaine ne ressuscite pas et ne guérit pas l’épuisement définitif', () => {
        const s = seed(ecurie); s.reflets[0]!.champs.destrier_etat = 'epuise'; expect(agirE(s, { operation: 'semaine' }).ecriture?.apres.destrier_etat).toBeUndefined();
        s.reflets[0]!.champs.destrier_etat = 'mort'; expect(() => agirE(s, { operation: 'semaine' })).toThrow();
    });
    it('une seule tentative de soins par référence, même après annulation', () => {
        const s = agirE(seed(ecurie), { operation: 'soins', valeur: 15, points: 6, blessureId: 'blessure-510-1' }); const w = s.ecriture!;
        const t = ecurie.terminerEcriture(s, 'alice', w.id, false, false, 'Annulé');
        const relu = ecurie.appliquerCommande(t, { id: 'reflet', charge: reflet }, mj, contexte);
        expect(() => agirE(relu, { operation: 'soins', valeur: 15, points: 6, blessureId: 'blessure-510-1' })).toThrow(/déjà/);
    });
    it('choisit la meilleure monture sans recopier son état dans le destrier', () => { const s = agirE(seed(ecurie), { operation: 'monter', cheval: 'best' }); expect(s.ecriture?.apres).toEqual({ ecurie_monture: 'best' }); });
    it('les champs natifs supplémentaires sont permis à M4 seulement et gardent le contrôle concurrent', async () => {
        const w = agirE(seed(ecurie), { operation: 'blessure', points: 6, round: 2 }).ecriture!;
        let fiche: Record<string, unknown> = { ...reflet.champs };
        const port = { lire: () => ({ fiche, champsPermis: [] }), ecrire: (f: Record<string, unknown>) => { fiche = f; }, confirmer: async () => {}, terminer: async () => {} };
        await expect(executerRaccordPendragon(w, 'pendragon-cour', port)).rejects.toThrow();
        fiche.destrier_pv_perdus = 9; await expect(executerRaccordPendragon(w, 'pendragon-ecurie', port)).rejects.toThrow(/changé/);
        fiche.destrier_pv_perdus = 8; await executerRaccordPendragon(w, 'pendragon-ecurie', port); await executerRaccordPendragon(w, 'pendragon-ecurie', port); expect(fiche.destrier_pv_perdus).toBe(14);
    });
});
describe('M5 · famille et création reçue', () => {
    it('ne transmet que le quart du meilleur parent chevalier, arrondi et plafonné', () => { expect(famille.gloireParentale([{ nom: 'A', gloire: 16004, chevalier: true }, { nom: 'B', gloire: 99999, chevalier: false }])).toBe(4000); expect(famille.gloireParentale([{ nom: 'A', gloire: 2102, chevalier: true }, { nom: 'B', gloire: 1000, chevalier: true }])).toBe(526); });
    it('refuse dates impossibles et filiation circulaire sans muter la lignée', () => {
        const s = lignee(), avant = JSON.stringify(s); expect(() => agirF(s, { type: 'modifier', membreId: s.membres[0]!.id, nom: 'Élen', naissance: 490, deces: 480, particularite: '', notes: '' })).toThrow(); expect(JSON.stringify(s)).toBe(avant);
        const t = agirF(s, { type: 'membre', dossierId: 'alice', nom: 'Parent', naissance: 460, deces: null, personnageId: null, particularite: '', notes: '' });
        const u = agirF(t, { type: 'lien', dossierId: 'alice', de: t.membres[1]!.id, vers: t.membres[0]!.id, nature: 'parent', date: 490, notes: '' });
        expect(() => agirF(u, { type: 'lien', dossierId: 'alice', de: t.membres[0]!.id, vers: t.membres[1]!.id, nature: 'parent', date: 490, notes: '' })).toThrow();
    });
    it('isole notes, événements privés et propositions des autres lignées', () => {
        let s = lignee(); s = agirF(s, { type: 'evenement', dossierId: 'alice', date: 510, texte: 'SECRET-EVT', prive: true });
        expect(JSON.stringify(famille.vuePour(s, pj, contexte))).not.toContain('SECRET-'); expect(famille.vuePour(s, { role: 'joueur', personnageId: 'bob' }, contexte).membres).toHaveLength(0);
        expect(() => famille.appliquerCommande(s, { id: 'agir', charge: { type: 'proposer', dossierId: 'bob', texte: 'Intrusion' } }, pj, contexte)).toThrow();
    });
    it('prépare une création et interdit Doué / les valeurs historiques futures', () => {
        const s = succession(); expect(s.creation?.gloire).toBe(4000); expect(s.ecriture).toBeNull();
        const x = lignee(), c = s.creation!;
        expect(() => agirF(x, { type: 'succession', dossierId: 'alice', membreId: x.membres[0]!.id, dateReference: 505, parents: c.parents, particularite: '', decisions: 'MJ' })).toThrow();
        expect(() => agirF(x, { type: 'succession', dossierId: 'alice', membreId: x.membres[0]!.id, dateReference: 504, parents: c.parents, particularite: 'Doué', decisions: 'MJ' })).toThrow();
    });
    it('reprend une création après panne sans clone du parent ni nouvel enfant', async () => {
        const s = succession(), c = s.creation!, personnages: NouveauPersonnage[] = [{ id: 'alice', campaignId: 'c', sheetData: { skills_sword_value: 22 } }]; let panne = true, acquittes = 0;
        const port = { lire: () => personnages, ajouter: (sheetData: Record<string, unknown>) => { personnages.push({ id: 'nouveau', campaignId: 'c', sheetData }); }, confirmer: async () => { if (panne) throw new Error('Disque'); }, terminer: async (id: string | null) => { expect(id).toBe('nouveau'); acquittes++; } };
        await expect(executerCreationPendragon(c, { skills_sword_value: 0 }, port)).rejects.toThrow(); expect(personnages).toHaveLength(2); expect(acquittes).toBe(0);
        panne = false; await executerCreationPendragon(c, {}, port, true); expect(personnages).toHaveLength(2); expect(acquittes).toBe(1); expect(personnages[0]!.sheetData!.skills_sword_value).toBe(22); expect(personnages[1]!.sheetData!.skills_sword_value).toBe(0);
        const fini = famille.terminerEcriture(s, 'alice', c.id, true, false, JSON.stringify({ personnageCreeId: 'nouveau' })); expect(fini.membres[0]!.personnageId).toBe('nouveau');
    });
    it('annule une création sans reçu et refuse un reçu altéré', async () => {
        const c = succession().creation!, ps: NouveauPersonnage[] = []; let adds = 0;
        const port = { lire: () => ps, ajouter: (sheetData: Record<string, unknown>) => { adds++; ps.push({ id: 'n', campaignId: 'c', sheetData }); }, confirmer: async () => {}, terminer: async () => {} };
        await executerCreationPendragon(c, {}, port, true); expect(adds).toBe(0); await executerCreationPendragon(c, {}, port); await expect(executerCreationPendragon({ ...c, gloire: 1 }, {}, port)).rejects.toThrow(/reçu/); expect(adds).toBe(1);
    });
});
describe('M6 · règles relues contre les tables', () => {
    it.each([[4, 0], [5, 1], [9, 1], [10, 2], [29, 5], [30, 6], [60, 6]])('ATT totale %s → %s cartes', (att, cartes) => expect(nombreCartes(att)).toBe(cartes));
    it('notoriété et placement avec relance de l’échec critique', () => { expect(notoriete(32000)).toBe(8); const p = placement(2000, 1, random(20, 1)); expect(p.siege).toBe(2); expect(p.jets).toHaveLength(2); });
    it('les deux tests abrégés sont indépendants et les dégâts ignorent l’armure', () => {
        const s = tournoiAbrege(15, 15, 0, random(15, 1, 20, 1, 1, 1, 1, 1, 1)); expect(s.gain).toBe(20); expect(s.blessure.issue).toBe('echec-critique'); expect(s.dommages).toHaveLength(5); expect(s.rappel).toContain('sans armure');
    });
    it('ne prétend pas appliquer la table Enfant-Roi à une autre période', () => { expect(adversaireTournoi(1, 1, 'enfant-roi').charge).toBe(13); expect(() => adversaireTournoi(1, 1, 'graal')).toThrow(); });
    it('un critique désarçonne sans DEX et vaut trois points, pas quatre', () => {
        const c = { charge: 15, dex: 12, equitation: 15, degatsCheval: 6 }; const p = passeDeJoute(c, c, true, random(15, 1, 1, 1, 1)); expect(p.effets[1]!.desarconne).toBe(true); expect(p.tests.map(t => t.attribut)).toEqual(['equitation']); expect(p.effets[0]!.points).toBe(3);
    });
    it('la double réussite égale brise les deux lances et teste chaque DEX une fois', () => { const c = { charge: 15, dex: 12, equitation: 15, degatsCheval: 6 }; const p = passeDeJoute(c, c, true, random(5, 5, 1, 1)); expect(p.effets.map(e => e.lances)).toEqual([1, 1]); expect(p.tests).toHaveLength(2); });
    it('la double critique est lance contre lance, avec Équitation', () => { const c = { charge: 15, dex: 12, equitation: 15, degatsCheval: 6 }; const p = passeDeJoute(c, c, true, random(15, 15, 1, 1)); expect(p.effets.map(e => e.points)).toEqual([2, 2]); expect(p.tests.map(t => t.attribut)).toEqual(['equitation', 'equitation']); });
    it('deux échecs critiques tirent un seul d6 commun et disqualifient sur 1–2', () => { const c = { charge: 15, dex: 12, equitation: 15, degatsCheval: 6 }; const p = passeDeJoute(c, c, true, random(20, 20, 1)); expect(p.effets.every(e => e.disqualifie)).toBe(true); });
    it('utilise la formule de Gloire, exclut les vêtements et attribue un seul bonus', () => {
        expect(gloireFestin(1, [{ id: 'a', att: 11, gagne: 8, tours: 3, gloire: 2000 }, { id: 'b', att: 11, gagne: 8, tours: 3, gloire: 1000 }])).toEqual([{ id: 'a', base: 57, bonus: 25 }, { id: 'b', base: 57, bonus: 0 }]);
        expect(() => gloireFestin(0, [{ id: 'a', att: 11, gagne: 8, tours: 3, gloire: 1 }, { id: 'b', att: 11, gagne: 8, tours: 3, gloire: 1 }])).toThrow(/Égalité/);
    });
});
describe('M6 · registre et droits', () => {
    it('les pertes abrégées sont un bilan distinct de la Gloire, sans case de Premiers soins ni majeure unique', () => {
        let s = seed(cour); Object.assign(s.reflets[0]!.champs, { combat_current_hp: 27, combat_max_hp: 27, combat_unconscious: 7 });
        s = agirC(s, { type: 'tournoi', nom: 'Lices', date: '510', taille: 0, periode: 'enfant-roi', modificateur: 0, conditions: 'Chevaliers', notes: '' }); const id = s.tournois[0]!.id;
        s = agirC(s, { type: 'abrege', tournoiId: id, personnageId: 'alice', epreuve: 'joute', attribut: 'skills_charge_value', chargeMinimum: 17, autorise: true }); const resultatId = s.tournois[0]!.resultats[0]!.id;
        s = agirC(s, { type: 'pertes-tournoi', tournoiId: id, resultatId }); expect(s.ecriture?.apres).toEqual({ combat_current_hp: 26 });
        const w = s.ecriture!; s = cour.terminerEcriture(s, 'alice', w.id, true, false, 'Durable'); expect(() => agirC(s, { type: 'pertes-tournoi', tournoiId: id, resultatId })).toThrow(/déjà/);
    });
    it('la projection de joute masque valeurs adverses et dés privés mais conserve scores et effets publics', () => {
        let s = seed(cour); s = agirC(s, { type: 'tournoi', nom: 'Lices', date: '510', taille: 0, periode: 'enfant-roi', modificateur: 0, conditions: 'Chevaliers', notes: 'SECRET' });
        const cav = { nom: 'Chevalier', personnageId: 'alice', charge: 17, dex: 13, equitation: 15, degatsCheval: 6, gloire: 2000, autorise: true };
        s = agirC(s, { type: 'rencontre', tournoiId: s.tournois[0]!.id, cavaliers: [cav, { ...cav, nom: 'Rival', personnageId: null }], regle: 'points', barriere: true, emoussees: true }); s = agirC(s, { type: 'passe', rencontreId: s.rencontres[0]!.id });
        const vue = cour.vuePour(s, pj, contexte); expect(vue.rencontres[0]!.cavaliers[1].charge).toBe(0); expect(vue.rencontres[0]!.passes[0]).not.toHaveProperty('jets'); expect(cour.vuePour(s, { role: 'joueur', personnageId: 'bob' }, contexte).rencontres).toEqual([]);
    });
    it('une carte d’hôte interdit de repiocher et doit être jouée avant le prochain tour', () => { const { id, s: initial } = festin(); let s = initial; const i = s.festins[0]!.invites[0]!.id; s = agirC(s, { type: 'tour', festinId: id }); s = agirC(s, { type: 'carte', festinId: id, inviteId: i, reference: 'Hôte', hote: true, modificateur: 1 }); expect(() => agirC(s, { type: 'carte', festinId: id, inviteId: i, reference: 'Triche', hote: false, modificateur: 0 })).toThrow(); expect(() => agirC(s, { type: 'tour', festinId: id })).toThrow(); });
    it('borne l’Engouement par ATT, double les pertes au-dessus du sel, conserve une seule action', () => {
        const { id, s: initial } = festin(); let s = initial; const i = s.festins[0]!.invites[0]!; i.siege = 0;
        s = agirC(s, { type: 'tour', festinId: id }); s = agirC(s, { type: 'carte', festinId: id, inviteId: i.id, reference: 'Incident', hote: false, modificateur: -2 }); s = agirC(s, { type: 'jouer', festinId: id, inviteId: i.id, effet: 0, decision: 'Incident public.' });
        expect(s.festins[0]!.invites[0]!.gagne).toBe(-4); expect(() => agirC(s, { type: 'jouer', festinId: id, inviteId: i.id, effet: 10, decision: 'Rejouer' })).toThrow();
    });
    it('conserve les tours joués, ferme puis ne propose la Gloire qu’une fois', () => {
        const { id, s: initial } = festin(); let s = initial; const i = s.festins[0]!.invites[0]!.id;
        s = agirC(s, { type: 'tour', festinId: id }); s = agirC(s, { type: 'tour', festinId: id }); s = agirC(s, { type: 'clore', festinId: id });
        const f = s.festins[0]!; expect(f.invites[0]!.gagne).toBe(0); expect(f.recompenses[0]!.base).toBe(28);
        s = agirC(s, { type: 'recompense-festin', festinId: id, inviteId: i }); const w = s.ecriture!; expect(w.apres.identity_glory).toBe(2178);
        s = cour.terminerEcriture(s, 'alice', w.id, true, false, 'Durable'); expect(() => agirC(s, { type: 'recompense-festin', festinId: id, inviteId: i })).toThrow();
    });
    it('après annulation sans application, repropose le même résultat de festin sans relancer les dés', () => {
        const { id, s: initial } = festin(); let s = initial; const inviteId = s.festins[0]!.invites[0]!.id;
        s = agirC(s, { type: 'tour', festinId: id }); s = agirC(s, { type: 'tour', festinId: id }); s = agirC(s, { type: 'clore', festinId: id });
        s = agirC(s, { type: 'recompense-festin', festinId: id, inviteId }); const avant = s.festins[0]!.recompenses;
        s = cour.terminerEcriture(s, 'alice', s.ecriture!.id, false, false, 'Conflit réconcilié.');
        s = cour.appliquerCommande(s, { id: 'reflet', charge: { ...reflet, champs: { ...reflet.champs, identity_glory: 2200 } } }, mj, contexte);
        s = agirC(s, { type: 'recompense-festin', festinId: id, inviteId }, () => { throw new Error('Relance interdite.'); });
        expect(s.festins[0]!.recompenses).toEqual(avant); expect(s.ecriture?.apres.identity_glory).toBe(2228);
    });
    it.each([ecurie, famille, cour])('refuse une version future et une commande MJ envoyée par joueur', moteur => { expect(() => moteur.migrerEtat(moteur.creerEtat(), 2)).toThrow(); expect(() => moteur.appliquerCommande(moteur.creerEtat(), { id: 'reflet', charge: reflet }, pj, contexte)).toThrow(); });
    it('les notes MJ et les dossiers étrangers disparaissent des vues joueur', () => { const { s } = festin(); expect(JSON.stringify(cour.vuePour(s, pj, contexte))).not.toContain('SECRET'); expect(cour.vuePour(s, { role: 'joueur', personnageId: 'bob' }, contexte).festins[0]!.invites).toEqual([]); });
});
