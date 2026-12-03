import { jugerPendragon } from '../../../src/modules/dice/systemes/pendragon';
export const ETAPES_HIVER = ['Solo', 'Événements personnels', 'Tests d’expérience', 'Situation économique', 'Vieillissement et grand âge', 'Écuyer et entourage', 'Survie des chevaux', 'Formation et entraînement', 'Décompte de Gloire', 'Récompenses de prestige', 'Famille'] as const;
/** Livre p. 48–49 ; arrondi au plus proche, 0,5 au supérieur. Aucun soin implicite. */
export function deriveesHiver(v: Record<string, unknown>) {
    const [tai, dex, force, con] = ['attributes_size', 'attributes_dexterity', 'attributes_strength', 'attributes_constitution'].map(k => Number(v[k]));
    if (![tai, dex, force, con].every(Number.isFinite)) throw new Error('TAI, DEX, FOR et CON requises pour calculer les caractéristiques dérivées.');
    const arrondi = (n: number) => Math.floor(n + 0.5), pv = con + tai;
    return { combat_fall: tai, combat_weapon_damage: arrondi((force + tai) / 6), combat_brawl_damage: arrondi((force + tai) / 6), combat_movement: arrondi((force + dex) / 2 + 5), combat_major_wound: con, combat_healing_rate: arrondi(con / 5), combat_max_hp: pv, combat_unconscious: arrondi(pv / 4) };
}
export const SOURCES_HIVER = ['p. 221–226', 'p. 222–226', 'p. 227', 'p. 227–229, table 14.2', 'p. 229–230, tables 14.3–14.4', 'p. 231–232, tables 14.5–14.6', 'p. 232, table 14.7', 'p. 232–233', 'p. 233', 'p. 233–234', 'p. 234–235, tables 14.8–14.12'];
export function experience(valeur: number, d20: number) { return d20 > valeur || d20 === 20 ? valeur + 1 : valeur; }
export function entretien(livres: number, foyer: 'seul' | 'ecuyer' | 'famille') {
    const seuils = { seul: [1.5, 3, 4.5, 6], ecuyer: [2, 4, 6, 8], famille: [3, 6, 9, 12] }[foyer];
    return ['Démuni', 'Pauvre', 'Ordinaire', 'Riche', 'Somptueux'][seuils.filter(s => livres >= s).length];
}
export function diminutionsAge(total2d6: number) { return ({ 2: 4, 3: 3, 4: 2, 5: 1, 6: 0, 7: 0, 8: 0, 9: 1, 10: 2, 11: 3, 12: 4 } as Record<number, number>)[total2d6]; }
export function survieCheval(d20: number, modificateur: number, equitation?: { de: number; valeur: number }) {
    const total = d20 + modificateur;
    if (total <= 1) return 'Monture inutilisable ou morte ; remplacement à arbitrer par le MJ.';
    if (total >= 3) return 'Monture saine.';
    if (!equitation) return 'Test d’Équitation requis (table 14.7).';
    const issue = jugerPendragon(equitation.de, equitation.valeur).issue;
    return { critique: 'Monture saine.', succes: 'Affaiblie : Mvt −2, PV max −1d6, survie prochaine −1.', echec: 'Affaiblie : Mvt −4, perte de PV max doublée (2 × 1d6), charge −1d6, survie prochaine −2.', 'echec-critique': 'Monture morte.' }[issue];
}
export function conception(con: number, age: number, derniereNaissance: boolean, modificateur: number, d20: number) {
    const valeur = con - Math.max(0, age - 35) - (derniereNaissance ? 10 : 0) + modificateur;
    if (valeur <= 0) return { valeur, issue: 'echec', texte: 'Aucune conception possible cette année (valeur ≤ 0).' };
    const issue = jugerPendragon(d20, valeur).issue;
    return { valeur, issue, texte: issue === 'critique' ? 'Naissance multiple ou bénie : lancer 1d6 (1–4 table 14.11 ; 5 garçon béni ; 6 fille bénie, table 14.12).' : issue === 'succes' ? `Enfant sain : ${d20 % 2 ? 'garçon' : 'fille'}.` : issue === 'echec-critique' && !derniereNaissance ? 'Tragédie : table 14.8, 1d6 (+1 à la première conception).' : 'Aucune naissance.' };
}
export function tragedie(d6: number, premiere: boolean) {
    const n = d6 + Number(premiere);
    return n <= 2 ? 'Mère et enfant meurent.' : n <= 4 ? 'Mère meurt ; enfant sain (parité du dé).' : n === 5 ? 'Mère stérile ; enfant sain (nouveau d6 pour le sexe).' : n === 6 ? 'Mère stérile ; enfant mort.' : 'Pas d’enfant ; union stérile.';
}
export function multiples(d20: number) { return d20 <= 7 ? 'Jumeaux fille et garçon' : d20 <= 10 ? 'Jumelles fraternelles' : d20 <= 13 ? 'Jumeaux fraternels' : d20 <= 16 ? 'Jumelles identiques' : d20 <= 19 ? 'Jumeaux identiques' : 'Triplés : 3d6, parité pour les sexes ; mêmes trois faces = identiques'; }
export function survieEnfant(age: number, d20: number, modificateur: number) { return age === 1 ? d20 + modificateur > 4 : age >= 2 && age <= 5 ? d20 + modificateur > 1 : true; }
export const BENEDICTIONS = ['CON +1', 'ATT +1', 'DEX +1', 'FOR +1', 'Vigilance +5', 'Composition +5', 'Danse +5', 'Romance +5', 'Fauconnerie +5', 'Premiers soins +5', 'Folklore +5', 'Équitation +5', 'Chasse +5', 'Intrigue +5', 'Éloquence +5', 'Instrument +5', 'Lettres au choix +5', 'Religion +5', 'Chant +5', 'Gestion +5'];
