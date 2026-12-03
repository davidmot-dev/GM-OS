import { describe, expect, it } from 'vitest';
import * as hiver from '../../../../outils/pendragon/modules/hiver';
import * as passions from '../../../../outils/pendragon/modules/passions';
import * as honneur from '../../../../outils/pendragon/modules/honneur';
import { conception, deriveesHiver, diminutionsAge, entretien, experience, multiples, survieCheval, survieEnfant, tragedie } from '../../../../outils/pendragon/modules/reglesHiver';
import { refletSchema, type Reflet } from '../../../../outils/pendragon/modules/commun';
import { malusAfflictions, malusHonneur, lireSuiviPassions } from '../../dice/systemes/afflictionsDePendragon';
import { executerRaccordPendragon, type PortPendragon } from './raccordPendragon';
import type { Ecriture } from '../../../../outils/pendragon/modules/commun';
import { DonneesDeFicheSchema } from '../../../types/donneesDeFiche';
import { validerLeManifeste } from '../../../../outils/modules-du-jeu/contrat.mjs';
import m1 from '../../../../outils/pendragon/modules/hiver/manifeste.json';
import m2 from '../../../../outils/pendragon/modules/passions/manifeste.json';
import m3 from '../../../../outils/pendragon/modules/honneur/manifeste.json';

const mj = { role: 'mj' as const }, pj = { role: 'joueur' as const, personnageId: 'p1' }, contexte = { personnages: [{ id: 'p1', nom: 'Yvain' }, { id: 'p2', nom: 'Lynette' }] };
const reflet = (): Reflet => ({ campagneId: 'c', personnageId: 'p1', nom: 'Yvain',
    champs: { skills_sword: 15, skills_court: 9, experience_sword: true, traits_valorous: 16, traits_cowardly: 4, passion: 16, identity_honour: 15, identity_glory: 950, identity_session_glory: 30, attributes_constitution: 12, attributes_strength: 15, attributes_dexterity: 11, attributes_size: 14, attributes_appearance: 10 },
    libelles: Object.fromEntries(['skills_sword', 'skills_court', 'traits_valorous', 'traits_cowardly', 'passion', 'identity_honour', 'identity_glory', 'attributes_constitution'].map(k => [k, k])),
    regle: { caracteristiques: ['attributes_constitution', 'attributes_strength', 'attributes_dexterity', 'attributes_size', 'attributes_appearance'], passions: ['passion', 'identity_honour'], experience: { skills_sword: 'experience_sword', skills_court: 'experience_court', traits_valorous: 'experience_valorous', passion: 'experience_passion' }, opposes: { traits_valorous: 'traits_cowardly', traits_cowardly: 'traits_valorous' }, gloire: 'identity_glory' },
    inspiration: null, passions: null, honneur: null });
const jet = (face: number, faces = 20) => () => (face - 0.5) / faces;
function hiverOuvert() {
    let s = hiver.appliquerCommande(hiver.creerEtat(), { id: 'reflet', charge: reflet() }, mj, contexte);
    s = hiver.appliquerCommande(s, { id: 'ouvrir', charge: { personnageId: 'p1', annee: 510, age: 34, prestige: 0 } }, mj, contexte);
    return s;
}
function avancer(s: hiver.EtatHiver, jusqua: number) {
    while (s.dossiers[0].etape < jusqua) s = hiver.appliquerCommande(s, { id: 'valider-etape', charge: { dossierId: s.dossiers[0].id } }, mj, contexte);
    return s;
}
const calcul = (s: hiver.EtatHiver, operation: hiver.OperationHiver, alea = jet(20)) => hiver.appliquerCommande(s, { id: 'calculer', charge: { dossierId: s.dossiers[0].id, operation } }, mj, contexte, alea);
describe('tables relues du Livre du joueur', () => {
    it('caractéristiques dérivées : p. 48–49, arrondis et absence de soins', () => {
        expect(deriveesHiver({ attributes_size: 12, attributes_strength: 12, attributes_dexterity: 12, attributes_constitution: 15 })).toEqual({ combat_fall: 12, combat_weapon_damage: 4, combat_brawl_damage: 4, combat_movement: 17, combat_major_wound: 15, combat_healing_rate: 3, combat_max_hp: 27, combat_unconscious: 7 });
        expect(() => deriveesHiver({})).toThrow(/requises/);
    });
    it('entretien : les douze seuils, y compris les demi-livres', () => {
        for (const [foyer, seuils] of [['seul', [1.5, 3, 4.5, 6]], ['ecuyer', [2, 4, 6, 8]], ['famille', [3, 6, 9, 12]]] as const) {
            expect(entretien(0, foyer)).toBe('Démuni');
            seuils.forEach((s, i) => { expect(entretien(s, foyer)).toBe(['Pauvre', 'Ordinaire', 'Riche', 'Somptueux'][i]); });
        }
    });
    it('expérience : supérieur strict ou naturel 20, même au-delà de 20', () => {
        expect(experience(15, 15)).toBe(15); expect(experience(15, 16)).toBe(16); expect(experience(25, 19)).toBe(25); expect(experience(25, 20)).toBe(26);
    });
    it('vieillissement : les onze cases de 2d6', () => expect(Array.from({ length: 11 }, (_, i) => diminutionsAge(i + 2))).toEqual([4, 3, 2, 1, 0, 0, 0, 1, 2, 3, 4]));
    it('chevaux : seuils après modificateur et quatre issues du test distinct', () => {
        expect(survieCheval(2, -1)).toMatch(/inutilisable/); expect(survieCheval(3, 0)).toMatch(/saine/);
        expect(survieCheval(2, 0, { de: 15, valeur: 15 })).toMatch(/saine/);
        expect(survieCheval(2, 0, { de: 5, valeur: 15 })).toMatch(/Mvt −2/);
        expect(survieCheval(2, 0, { de: 18, valeur: 15 })).toMatch(/Mvt −4/);
        expect(survieCheval(2, 0, { de: 20, valeur: 15 })).toMatch(/morte/);
    });
    it('famille : âge, dernière naissance, stérilité, multiples et survie', () => {
        expect(conception(13, 39, true, 0, 1).valeur).toBe(-1);
        expect(conception(13, 25, false, 0, 13).issue).toBe('critique');
        expect(tragedie(6, true)).toMatch(/union stérile/); expect(multiples(20)).toMatch(/Triplés/);
        expect(survieEnfant(1, 4, 0)).toBe(false); expect(survieEnfant(1, 5, 0)).toBe(true); expect(survieEnfant(2, 2, -1)).toBe(false);
    });
});
describe('PDR-M1 — hiver et reprise annuelle', () => {
    it('une cour à 40 exige la compensation avant le dé et ignore les bonus de critique', () => {
        const s = avancer(hiverOuvert(), 2), r = s.dossiers[0].base;
        const a = 'passions_fervor_0_value', c = 'passions_fervor_1_value', e = 'passions_fervor_2_value';
        r.regle.passions = [a, c, e]; Object.assign(r.regle.experience, { [a]: 'croix' });
        Object.assign(r.champs, { [a]: 15, [c]: 20, [e]: 5, croix: true });
        expect(() => calcul(s, { type: 'experience', champ: a }, () => { throw new Error('dé trop tôt'); })).toThrow(/Cour à 40/);
        const apres = calcul(s, { type: 'experience', champ: a, compenser: c }); expect(apres.dossiers[0].patch).toMatchObject({ [a]: 16, [c]: 19 });
        r.champs[c] = 24; r.champs[e] = 1;
        expect(() => calcul(s, { type: 'experience', champ: a })).not.toThrow();
    });
    it('les noms français et les espaces restent valides dans le registre familial', () => {
        const s = calcul(avancer(hiverOuvert(), 10), { type: 'enfant', nom: 'Éléonore de l’Orme', age: 2, modificateur: 0, beni: true });
        expect(s.dossiers[0].faits.at(-1)?.texte).toContain('Éléonore de l’Orme');
    });
    it('un événement annuel ne se relance pas ; la décrépitude conserve son dé', () => {
        const s = calcul(avancer(hiverOuvert(), 1), { type: 'evenement' }, jet(2));
        expect(s.dossiers[0].faits.at(-1)?.texte).toContain('Énergique'); expect(() => calcul(s, { type: 'evenement' })).toThrow(/déjà/);
        const vieux = avancer(hiverOuvert(), 4); vieux.dossiers[0].base.champs.attributes_constitution = 5;
        const apres = calcul(vieux, { type: 'age' }, () => .999);
        expect(apres.dossiers[0].faits.at(-1)?.texte).toMatch(/Décrépitude : d6 6.*décès/);
    });
    it('Embonpoint : les trois augmentations de TAI ont leurs coûts propres', () => {
        const s = calcul(avancer(hiverOuvert(), 7), { type: 'formation', genre: 'embonpoint', allocations: [{ champ: 'attributes_size', points: 1 }], autoriser35: false, embonpoint: 2, bonusEvenement: 0 });
        expect(s.dossiers[0].patch).toMatchObject({ attributes_size: 15, attributes_dexterity: 10, attributes_constitution: 11 });
    });
    it('une garantie de naissance consomme un prestige et ne concerne que l’enfant du PJ', () => {
        let s = avancer(hiverOuvert(), 9); s.dossiers[0].prestige = 1;
        s = calcul(s, { type: 'prestige-naissance', nom: 'Aélis et Meirion', garantie: 'heritier', sexe: 'fille', enfantDuPJ: true });
        expect(s.dossiers[0].prestige).toBe(0); s = avancer(s, 10);
        s = calcul(s, { type: 'conception', nom: 'Aélis et Meirion', con: 13, age: 25, derniereNaissance: false, premiere: true, modificateur: 0, sterile: false }, () => { throw new Error('aucun dé nécessaire'); });
        expect(s.dossiers[0].faits.at(-1)?.texte).toContain('Héritier sain');
    });
    it('garde onze étapes, ne relance pas une expérience après sérialisation', () => {
        let s = avancer(hiverOuvert(), 2); s = calcul(s, { type: 'experience', champ: 'skills_sword' }, jet(16));
        expect(s.dossiers[0].patch).toMatchObject({ skills_sword: 16, experience_sword: false });
        expect(() => calcul(JSON.parse(JSON.stringify(s)), { type: 'experience', champ: 'skills_sword' })).toThrow(/déjà/);
        expect(hiver.vuePour(s, pj, contexte).etapes).toHaveLength(11);
    });
    it('interdit un nouvel hiver et clôture avant les onze validations', () => {
        const s = hiverOuvert(); expect(() => hiver.appliquerCommande(s, { id: 'ouvrir', charge: { personnageId: 'p1', annee: 510, age: 34, prestige: 0 } }, mj, contexte)).toThrow();
        expect(() => hiver.appliquerCommande(s, { id: 'clore', charge: { dossierId: s.dossiers[0].id } }, mj, contexte)).toThrow(/onze/);
    });
    it('le joueur ne lance aucun calcul et ne lit aucune note MJ', () => {
        const s = hiver.appliquerCommande(hiverOuvert(), { id: 'note-mj', charge: { dossierId: 'hiver-2', texte: 'secret-jurande' } }, mj, contexte);
        expect(JSON.stringify(hiver.vuePour(s, pj, contexte))).not.toContain('secret-jurande');
        expect(hiver.vuePour(s, { role: 'joueur', personnageId: 'p2' }, contexte).dossiers).toEqual([]);
        expect(() => hiver.appliquerCommande(s, { id: 'calculer', charge: { dossierId: 'hiver-2', operation: { type: 'age' } } }, pj, contexte)).toThrow();
    });
    it('forme une seule fois, ajuste l’opposé et refuse le dépassement de plafond', () => {
        let s = avancer(hiverOuvert(), 7);
        const o = { type: 'formation' as const, genre: 'trait' as const, allocations: [{ champ: 'traits_valorous', points: 1 }], autoriser35: false, embonpoint: 0, bonusEvenement: 0 };
        s = calcul(s, o); expect(s.dossiers[0].patch).toMatchObject({ traits_valorous: 17, traits_cowardly: 3 }); expect(() => calcul(s, o)).toThrow(/déjà/);
        expect(() => calcul(avancer(hiverOuvert(), 7), { ...o, genre: 'competences', allocations: [{ champ: 'skills_court', points: 7 }] })).toThrow();
    });
    it('attribue seulement les nouveaux paliers et conserve un bilan récupérable', () => {
        let s = calcul(avancer(hiverOuvert(), 8), { type: 'gloire', annuelle: 30, passive: 20, hiver: 15 });
        expect(s.dossiers[0].patch.identity_glory).toBe(1015); expect(s.dossiers[0].prestige).toBe(1);
        s = avancer(s, 11); s = hiver.appliquerCommande(s, { id: 'clore', charge: { dossierId: s.dossiers[0].id } }, mj, contexte);
        expect(s.ecriture?.apres.identity_glory).toBe(1015);
        const w = s.ecriture!; s = hiver.terminerEcriture(s, 'p1', w.id, true, false, 'relu'); expect(s.dossiers[0].statut).toBe('clos');
        expect(() => calcul(s, { type: 'gloire', annuelle: 30, passive: 20, hiver: 15 })).toThrow();
    });
});
function etatPassions() {
    return passions.appliquerCommande(passions.creerEtat(), { id: 'reflet', charge: reflet() }, mj, contexte);
}
function agirPassions(s: passions.EtatPassions, action: passions.ActionPassions, alea = jet(5)) {
    return passions.appliquerCommande(s, { id: 'agir', charge: { personnageId: 'p1', action } }, mj, contexte, alea);
}
function confirmerPassions(s: passions.EtatPassions) {
    const r = reflet(), w = s.ecriture!;
    Object.assign(r.champs, Object.fromEntries(Object.entries(w.apres).filter(([k]) => !k.startsWith('__'))));
    const prochain = refletSchema.parse({ ...r, passions: w.apres.__passionsPendragon ?? r.passions, inspiration: w.apres.__inspirationPendragon ?? null });
    s = passions.terminerEcriture(s, 'p1', w.id, true, false, 'relu');
    return passions.appliquerCommande(s, { id: 'reflet', charge: prochain }, mj, contexte);
}
describe('PDR-M2 — passions et afflictions', () => {
    it('une écriture annulée conserve le résultat et reprend son gain sans relancer', () => {
        let s = confirmerPassions(agirPassions(etatPassions(), { type: 'jour', jour: 'jour1' }));
        s = confirmerPassions(agirPassions(s, { type: 'ouvrir-crise', passion: 'passion', modificateur: 0, motif: 'Tâche ratée' }));
        s = agirPassions(s, { type: 'crise', danger: false }, jet(5)); const w = s.ecriture!;
        s = passions.terminerEcriture(s, 'p1', w.id, false, false, 'Aucun reçu.');
        const r = reflet(); r.champs.identity_glory = 1000; r.passions = { ...s.suivis[0].suivi, afflictions: [], crise: { passion: 'passion', valeur: 16, modificateur: 0 } };
        s = passions.appliquerCommande(s, { id: 'reflet', charge: r }, mj, contexte);
        expect(() => agirPassions(s, { type: 'jour', jour: 'jour2' })).toThrow(/Reprendre/);
        s = agirPassions(s, { type: 'publier' }, () => { throw new Error('aucun nouveau dé'); });
        expect(s.ecriture?.apres.identity_glory).toBe(1025); expect(s.suivis[0].suivi.afflictions).toHaveLength(1);
        expect(s.suivis[0].suivi.crise).toBeNull();
    });
    it('sépare le jour fictionnel et l’Inspiration, bloque la seconde invocation', () => {
        let s = confirmerPassions(agirPassions(etatPassions(), { type: 'jour', jour: '510-été-2' }));
        s = agirPassions(s, { type: 'invoquer', passion: 'passion', attribut: 'skills_sword', danger: false }, jet(16));
        expect(s.ecriture?.apres.__inspirationPendragon).toMatchObject({ etat: 'enflamme', bonus: 10, attribut: 'skills_sword' });
        s = confirmerPassions(s); s = confirmerPassions(agirPassions(s, { type: 'fin-inspiration' }));
        expect(() => agirPassions(s, { type: 'invoquer', passion: 'passion', danger: false })).toThrow(/déjà/);
    });
    it('échec → nouveau test de Crise ; Mélancolie reportée puis −5', () => {
        let s = confirmerPassions(agirPassions(etatPassions(), { type: 'jour', jour: 'jour1' }));
        s = confirmerPassions(agirPassions(s, { type: 'invoquer', passion: 'passion', danger: true }, jet(18)));
        expect(s.suivis[0].suivi.crise).toMatchObject({ valeur: 16 });
        s = agirPassions(s, { type: 'crise', danger: true }, jet(5));
        const suivi = lireSuiviPassions({ __passionsPendragon: s.ecriture!.apres.__passionsPendragon })!;
        expect(suivi.afflictions[0]).toMatchObject({ type: 'melancolie', reportee: true, unite: 'jour' });
        expect(malusAfflictions({ __passionsPendragon: suivi }, 'skills_sword', reflet().regle)).toBe(0);
        suivi.afflictions[0].reportee = false;
        expect(malusAfflictions({ __passionsPendragon: suivi }, 'skills_sword', reflet().regle)).toBe(-5);
        expect(malusAfflictions({ __passionsPendragon: suivi }, 'attributes_constitution', reflet().regle)).toBe(0);
    });
    it('durées : valeur non modifiée et aucune conversion calendaire', () => {
        expect(passions.dureeAffliction('melancolie', 4, 6)).toEqual({ restant: 6, unite: 'heure' });
        expect(passions.dureeAffliction('folie', 20, 6)).toEqual({ restant: 6, unite: 'mois' });
        expect(passions.dureeAffliction('folie', 21, 6)).toEqual({ restant: 6, unite: 'an' });
    });
    it('fumble d’invocation suit la table 4.2 ; pas de Folie inventée', () => {
        let s = confirmerPassions(agirPassions(etatPassions(), { type: 'jour', jour: 'jour1' }));
        s = agirPassions(s, { type: 'invoquer', passion: 'passion', danger: false }, jet(20));
        expect(s.ecriture!.apres.passion).toBe(15); expect(s.suivis[0].suivi.crise).toBeNull();
        expect(s.suivis[0].suivi.afflictions).toHaveLength(0);
    });
});
describe('PDR-M3 — faveurs, Honneur et confidentialité', () => {
    const agir = (s: honneur.EtatHonneur, action: honneur.ActionHonneur) => honneur.appliquerCommande(s, { id: 'agir', charge: action }, mj, contexte);
    it('règlements partiels, plafond, refus et extinction définitive', () => {
        let s = agir(honneur.creerEtat(), { type: 'faveur', creancier: { nom: 'Yvain', personnageId: 'p1' }, debiteur: { nom: 'Roi' }, origine: 'Service extraordinaire accepté', valeur: 3, acceptee: true });
        s = agir(s, { type: 'regler', faveurId: 'fav-1', montant: 1, date: '510', motif: 'Secours' }); expect(s.faveurs[0].restant).toBe(2);
        expect(() => agir(s, { type: 'regler', faveurId: 'fav-1', montant: 3, date: '510', motif: 'Trop' })).toThrow(/supérieur/);
        s = agir(s, { type: 'eteindre', faveurId: 'fav-1', raison: 'refusee', date: '510', motif: 'Refus' });
        expect(() => agir(s, { type: 'regler', faveurId: 'fav-1', montant: 1, date: '510', motif: 'Reprise' })).toThrow();
        expect(honneur.vuePour(s, { role: 'joueur', personnageId: 'p2' }, contexte).faveurs).toEqual([]);
    });
    it('aucun fait secret dans une projection joueur, une intention ou une fiche', () => {
        let s = honneur.appliquerCommande(honneur.creerEtat(), { id: 'reflet', charge: reflet() }, mj, contexte);
        s = agir(s, { type: 'fait', personnageId: 'p1', nature: 'secret', points: -2, date: '510', motif: 'secret-archiviste' });
        expect(JSON.stringify(honneur.vuePour(s, pj, contexte))).not.toContain('secret-archiviste');
        expect(JSON.stringify(s.ecriture)).not.toContain('secret-archiviste');
        expect(s.ecriture!.apres.__honneurPendragon).toEqual({ malus: 2 });
        expect(malusHonneur(s.ecriture!.apres, 'identity_honour')).toBe(-2);
        expect(s.honneurs[0].public).toBe(15);
    });
    it('rejette toutes les commandes MJ depuis un joueur et les états futurs', () => {
        for (const moteur of [hiver, passions, honneur]) {
            expect(() => moteur.appliquerCommande(moteur.creerEtat(), { id: 'reflet', charge: reflet() }, pj, contexte)).toThrow();
            expect(() => moteur.migrerEtat(moteur.creerEtat(), 2)).toThrow();
            expect(() => moteur.validerEtat({ ...moteur.creerEtat(), autre: true })).toThrow();
        }
        for (const m of [m1, m2, m3]) expect(validerLeManifeste(m)).toEqual([]);
    });
});
describe('reçu de fiche — pertes de persistance et conflits', () => {
    const w: Ecriture = { id: 'pdr-4', campagneId: 'c', personnageId: 'p1', avant: { skills_sword: 15 }, apres: { skills_sword: 16 }, motif: 'Hiver 510' };
    function port() {
        let fiche: Record<string, unknown> = { skills_sword: 15, autre: 8 }; let confirmations = 0, terminaisons = 0;
        const p: PortPendragon = { lire: () => ({ fiche, champsPermis: ['skills_sword'] }), ecrire: f => { fiche = f; }, confirmer: async () => { confirmations++; }, terminer: async () => { terminaisons++; } };
        return { p, fiche: () => fiche, bilan: () => ({ confirmations, terminaisons }) };
    }
    it('rejoue la persistance puis l’acquittement sans réappliquer le gain', async () => {
        const x = port(); x.p.confirmer = async () => { throw new Error('disque'); };
        await expect(executerRaccordPendragon(w, 'pendragon-hiver', x.p)).rejects.toThrow('disque');
        expect(x.fiche().skills_sword).toBe(16); expect(x.bilan().terminaisons).toBe(0);
        x.p.confirmer = async () => {}; await executerRaccordPendragon(w, 'pendragon-hiver', x.p);
        expect(x.fiche().skills_sword).toBe(16); expect((x.fiche().__recusModulesPendragon as unknown[])).toHaveLength(1);
        expect(DonneesDeFicheSchema.safeParse(x.fiche()).success).toBe(true);
    });
    it('refuse un champ modifié ou un reçu réutilisé avec un autre contenu', async () => {
        const x = port(); x.p.ecrire({ skills_sword: 17 });
        await expect(executerRaccordPendragon(w, 'pendragon-hiver', x.p)).rejects.toThrow(/changé/);
        x.p.ecrire({ skills_sword: 15 }); await executerRaccordPendragon(w, 'pendragon-hiver', x.p);
        await expect(executerRaccordPendragon({ ...w, apres: { skills_sword: 18 } }, 'pendragon-hiver', x.p)).rejects.toThrow(/reçu/);
    });
    it('une annulation après reçu termine l’opération déjà appliquée', async () => {
        const x = port(); await executerRaccordPendragon(w, 'pendragon-hiver', x.p);
        await executerRaccordPendragon(w, 'pendragon-hiver', x.p, true); expect(x.fiche().skills_sword).toBe(16);
        const y = port(); await executerRaccordPendragon(w, 'pendragon-hiver', y.p, true); expect(y.fiche().skills_sword).toBe(15);
    });
    it('un reçu copié d’une autre campagne ne bloque pas la nouvelle campagne', async () => {
        const x = port(); await executerRaccordPendragon({ ...w, campagneId: 'ancienne' }, 'pendragon-hiver', x.p);
        x.p.ecrire({ ...x.fiche(), skills_sword: 15 });
        await executerRaccordPendragon(w, 'pendragon-hiver', x.p); expect(x.fiche().skills_sword).toBe(16);
        expect(x.fiche().__recusModulesPendragon).toHaveLength(2);
    });
});
