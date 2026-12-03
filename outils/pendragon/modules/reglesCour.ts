import { jugerPendragon, opposerPendragon, type TestDePendragon } from '../../../src/modules/dice/systemes/pendragon';
import { de } from './commun';

/** Livre du Maître v1, tables 3.13 à 3.17 p. 53,57 ; PDF = imprimée +4. */
export const TAILLES_TOURNOI = [
    { nom: 'Voisinage', participation: 15, champion: 20, tours: 6, cour: '1d3', trophee: '1–2 £', chevaliers: '25–50', barbier: 14 },
    { nom: 'Local', participation: 25, champion: 35, tours: 7, cour: '1d6', trophee: '4–6 £', chevaliers: '100–150', barbier: 14 },
    { nom: 'Régional, petit', participation: 50, champion: 75, tours: 8, cour: '1d6', trophee: '8–12 £', chevaliers: '200–300', barbier: 17 },
    { nom: 'Régional, grand', participation: 75, champion: 150, tours: 9, cour: '1d6+1', trophee: '16–24 £', chevaliers: '400–600', barbier: 18 },
    { nom: 'Royal', participation: 100, champion: 350, tours: 10, cour: '1d6+3', trophee: '32–64 £', chevaliers: '800–1600', barbier: 19 },
    { nom: 'Royal, grandiose', participation: 150, champion: 500, tours: 11, cour: '2d6+4', trophee: '96 £', chevaliers: '2400', barbier: 20 },
] as const;
export type ResultatTournoi = 'critique' | 'victoire' | 'egalite' | 'succes-partiel' | 'defaite' | 'echec-critique';
export function categorieTournoi(a: TestDePendragon, b: TestDePendragon): ResultatTournoi {
    const oppose = opposerPendragon(a, b);
    if (oppose === 'egalite') return 'egalite';
    if (a.issue === 'echec-critique') return 'echec-critique';
    if (a.issue === 'critique' && oppose === 'victoire') return 'critique';
    return oppose === 'echec-mutuel' ? 'defaite' : oppose;
}
export function tournoiAbrege(valeur: number, ndt: number, taille: number, alea = Math.random) {
    const t = TAILLES_TOURNOI[taille]; if (!t) throw new Error('Taille de tournoi inconnue.');
    const tirer = () => { const propre = jugerPendragon(de(20, alea), valeur), adverse = jugerPendragon(de(20, alea), ndt); return { propre, adverse, issue: categorieTournoi(propre, adverse) }; };
    const gloire = tirer(), blessure = tirer();
    const gains: Record<ResultatTournoi, number> = { critique: t.champion, victoire: t.participation * 2, egalite: t.participation * 1.5, 'succes-partiel': t.participation, defaite: t.participation, 'echec-critique': t.participation / 2 };
    const des: Record<ResultatTournoi, number> = { critique: 0, victoire: 1, egalite: 1, 'succes-partiel': 3, defaite: 4, 'echec-critique': 5 };
    const dommages = Array.from({ length: des[blessure.issue] }, () => de(6, alea));
    return { gloire, blessure, gain: Math.floor(gains[gloire.issue] + 0.5), dommages, perte: dommages.reduce((a, b) => a + b, 0), rappel: 'Blessures cumulées sans armure ; guérison naturelle seulement. Pas de nouvelle blessure majeure unique (Maître p. 53).' };
}
export function adversaireTournoi(d20: number, tour: number, periode: string) {
    if (periode !== 'enfant-roi') throw new Error('Table 3.14 réservée à l’Enfant-Roi ; saisir un adversaire adapté à la période.');
    const total = d20 + tour;
    return total <= 5 ? { charge: 13, arme: 13, degats: 4, armure: 10, bouclier: 6, cheval: 5, armureCheval: 1, dex: 12 }
        : total <= 13 ? { charge: 15, arme: 15, degats: 5, armure: 10, bouclier: 6, cheval: 6, armureCheval: 2, dex: 12 }
            : total <= 19 ? { charge: 17, arme: 16, degats: 5, armure: 11, bouclier: 6, cheval: 6, armureCheval: 4, dex: 12 }
                : { charge: 19, arme: 18, degats: 5, armure: 12, bouclier: 6, cheval: 6, armureCheval: 4, dex: 12 };
}
export type CavalierJoute = { charge: number; dex: number; equitation: number; degatsCheval: number };
export function passeDeJoute(a: CavalierJoute, b: CavalierJoute, barriere: boolean, alea = Math.random) {
    const jets = [jugerPendragon(de(20, alea), a.charge), jugerPendragon(de(20, alea), b.charge)];
    const effets = [0, 1].map(() => ({ points: 0, lances: 0, touches: 0, desarconne: false, disqualifie: false, degats: 0, chevalATerre: false, degatsCheval: 0, malusCour: 0, notes: [] as string[] }));
    const cavaliers = [a, b], tests: { cavalier: number; attribut: string; jet: TestDePendragon }[] = [];
    const d6s = (n: number) => Array.from({ length: n }, () => de(6, alea)).reduce((x, y) => x + y, 0);
    const tester = (i: number, attribut: 'dex' | 'equitation') => { const jet = jugerPendragon(de(20, alea), cavaliers[i]![attribut], { caracteristique: attribut === 'dex' }); tests.push({ cavalier: i, attribut, jet }); return jet.issue === 'critique' || jet.issue === 'succes'; };
    const tomber = (i: number, n: number) => { effets[i]!.desarconne = true; effets[i]!.degats += d6s(n); };
    const briser = (i: number, points = 1) => { effets[i]!.lances++; effets[i]!.touches++; effets[i]!.points = points; };
    const deuxCrit = jets.every(j => j.issue === 'critique'), deuxFumbles = jets.every(j => j.issue === 'echec-critique');
    if (deuxFumbles) {
        const sort = de(6, alea);
        for (let i = 0; i < 2; i++) {
            effets[i]!.notes.push(`Double échec critique : d6 ${sort}.`);
            if (sort <= 2) effets[i]!.disqualifie = true;
            else if (sort <= 4 && !barriere) { effets[i]!.degatsCheval = d6s(cavaliers[1 - i]!.degatsCheval); effets[i]!.notes.push('Collision des chevaux.'); }
            else tomber(i, 1);
        }
    } else if (deuxCrit) {
        for (let i = 0; i < 2; i++) { briser(i, 2); if (!tester(i, 'equitation')) { effets[i]!.chevalATerre = true; effets[i]!.notes.push('Cheval à terre : conséquences à arbitrer.'); } }
    } else if (jets[0]!.issue === 'succes' && jets[1]!.issue === 'succes' && jets[0]!.resultat === jets[1]!.resultat) {
        for (let i = 0; i < 2; i++) { briser(i); if (!tester(i, 'dex')) { effets[i]!.desarconne = true; effets[i]!.notes.push('Chute : dégâts à arbitrer, table muette pour cette égalité.'); } }
    } else {
        for (let i = 0; i < 2; i++) {
            const j = jets[i]!, autre = jets[1 - i]!, e = effets[i]!, oppose = opposerPendragon(j, autre);
            if (j.issue === 'echec-critique') {
                const sort = de(20, alea); e.notes.push(`Incident : d20 ${sort}.`);
                if (sort <= 5 && barriere) e.points = -2;
                else if (sort <= 10) e.disqualifie = true;
                else if (sort <= 12) { e.malusCour = -5; e.notes.push('Lance lâchée.'); }
                else if (sort <= 14) { tomber(i, 1); e.notes.push('Cheval enfui.'); }
                else if (sort <= 16) { e.points = -1; e.notes.push('Selle touchée : adversaire teste Indulgent.'); }
                else if (sort <= 18) tomber(i, 1);
                else { tomber(i, 3); e.notes.push('Traîné : ces dégâts ignorent l’armure.'); }
            } else if (j.issue === 'critique' && oppose === 'victoire') {
                briser(i); tomber(1 - i, 2); e.points = 3;
                if (!tester(1 - i, 'equitation')) { effets[1 - i]!.degats += d6s(cavaliers[1 - i]!.degatsCheval); effets[1 - i]!.notes.push('Écrasé sous son cheval.'); }
            } else if (oppose === 'victoire') { briser(i); }
            else if (oppose === 'succes-partiel') { e.touches++; if (j.de % 2) { e.lances++; e.points = 1; } }
        }
        // Une seule DEX pour le cavalier vaincu, jamais après le désarçonnement automatique d'un critique.
        for (let i = 0; i < 2; i++) if (!effets[i]!.desarconne && jets[i]!.issue === 'echec' && jets[1 - i]!.issue !== 'echec' && jets[1 - i]!.issue !== 'echec-critique' && !tester(i, 'dex')) { tomber(i, 1); effets[1 - i]!.points = 3; }
        // Le gagnant impose aussi une DEX à un succès partiel adverse (pas la ligne « Perdant »).
        for (let i = 0; i < 2; i++) if (opposerPendragon(jets[i]!, jets[1 - i]!) === 'victoire' && jets[i]!.issue !== 'critique' && jets[1 - i]!.issue === 'succes' && !effets[1 - i]!.desarconne && !tester(1 - i, 'dex')) { effets[1 - i]!.desarconne = true; effets[1 - i]!.notes.push('Chute après touche : dégâts à arbitrer.'); effets[i]!.points = 3; }
    }
    return { jets, tests, effets };
}

/** Maître p. 39–44, tables 3.1 à 3.7. */
export const TAILLES_FESTIN = [ { nom: 'Petit', tours: 2, seuil: 5, bonus: 10 }, { nom: 'Moyen', tours: 3, seuil: 7, bonus: 25 }, { nom: 'Grand', tours: 4, seuil: 9, bonus: 50 }, { nom: 'Royal', tours: 5, seuil: 11, bonus: 100 } ] as const;
export const VETEMENTS = [ { nom: 'Démuni', bonus: -5 }, { nom: 'Pauvre', bonus: -3 }, { nom: 'Ordinaire', bonus: 1 }, { nom: 'Riche', bonus: 2 }, { nom: 'Somptueux', bonus: 3 }, { nom: 'Majestueux', bonus: 4 }, { nom: 'Extravagant', bonus: 5 }, { nom: 'Opulent', bonus: 6 } ] as const;
export const SIEGES = ['Au-dessus du sel', 'Près du sel', 'Loin du sel', 'Au sol'] as const;
export const notoriete = (gloire: number) => [1000, 3000, 4000, 6000, 8000, 12000, 16000, 32000].filter(n => gloire >= n).length;
export const nombreCartes = (attTotal: number) => Math.min(6, Math.max(0, Math.floor(attTotal / 5)));
export function placement(gloire: number, taille: number, alea = Math.random) {
    const premier = jugerPendragon(de(20, alea), Math.floor(gloire / 1000 + 0.5)), jets = [premier];
    let siege = premier.issue === 'critique' ? 0 : premier.issue === 'succes' ? 1 : 2;
    if (premier.issue === 'echec-critique') { const second = jugerPendragon(de(20, alea), Math.floor(gloire / 1000 + 0.5)); jets.push(second); siege = second.issue === 'critique' ? 1 : second.issue === 'succes' ? 2 : 3; }
    else if (taille === 0) siege = Math.max(0, siege - 1); else if (taille === 3) siege = Math.min(2, siege + 1);
    return { siege, jets, solAggrave: siege === 3 && premier.issue === 'echec-critique', rappel: premier.issue === 'echec-critique' ? 'Honneur : −1 automatique si Fier célèbre ou exalté ; examiner le placement et Modeste avec le MJ.' : 'Un inférieur du même rang mieux placé peut imposer Modeste ou −1 Honneur (p. 41).' };
}
export type InvitePourGloire = { id: string; att: number; gagne: number; tours: number; gloire: number };
export function gloireFestin(taille: number, invites: InvitePourGloire[], departage?: string) {
    const t = TAILLES_FESTIN[taille]; if (!t) throw new Error('Taille de festin inconnue.');
    const eligibles = invites.filter(i => i.gagne >= t.seuil).sort((a, b) => b.gagne - a.gagne || b.gloire - a.gloire);
    const premiers = eligibles.filter(i => i.gagne === eligibles[0]?.gagne && i.gloire === eligibles[0]?.gloire);
    if (premiers.length > 1 && !premiers.some(i => i.id === departage)) throw new Error('Égalité parfaite : le MJ doit désigner le bénéficiaire unique.');
    const gagnant = premiers.length > 1 ? departage : premiers[0]?.id;
    return invites.map(i => ({ id: i.id, base: Math.min(100, Math.max(0, (i.att + i.gagne) * i.tours)), bonus: i.id === gagnant ? t.bonus : 0 }));
}
