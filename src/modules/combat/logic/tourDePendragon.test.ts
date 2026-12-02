import { describe, it, expect } from 'vitest';
import {
    attaquesDePendragon, calculerLeCoup, competenceDAttaque, desALancer, direLaChute, lireLesDegats, protectionDuBouclier, resoudreLeTour, valeurDArmeDe,
} from './tourDePendragon';
import type { ActionDePendragon, IssueDePendragon } from '../../dice/systemes/pendragon';
import { lancerPendragon } from '../../dice/systemes/pendragon';

/** Le tour de combat de Pendragon (C2, 02/12/2026) : table 7.1, p. 132-134 ; tables 8.1 et 9.4. */
const t = (issue: IssueDePendragon, resultat = 10) => ({ issue, resultat });

describe('la table 7.1', () => {
    it('critique contre succès : le personnage gagne, +4D6, la cible garde bouclier ou parade (succès partiel)', () => {
        const r = resoudreLeTour(t('critique', 15), t('succes', 12));
        expect(r.issue).toBe('personnage');
        expect(r.coups).toEqual([{ frappeur: 'personnage', cible: 'adversaire', critique: true, bouclierOuParade: true, desEnPlus: 4 }]);
    });

    it('succès contre échec : dégâts normaux, armure seule', () => {
        const r = resoudreLeTour(t('succes', 8), t('echec', 18));
        expect(r.coups).toEqual([{ frappeur: 'personnage', cible: 'adversaire', critique: false, bouclierOuParade: false, desEnPlus: 0 }]);
    });

    it('succès contre succès plus haut : le défenseur gagne et frappe le personnage, qui garde son bouclier', () => {
        const r = resoudreLeTour(t('succes', 8), t('succes', 14));
        expect(r.issue).toBe('adversaire');
        expect(r.coups).toEqual([{ frappeur: 'adversaire', cible: 'personnage', critique: false, bouclierOuParade: true, desEnPlus: 0 }]);
    });

    it('échec critique contre succès : le personnage encaisse sans bouclier, et lâche ou brise son arme', () => {
        const r = resoudreLeTour(t('echec-critique', 20), t('succes', 5));
        expect(r.coups).toEqual([{ frappeur: 'adversaire', cible: 'personnage', critique: false, bouclierOuParade: false, desEnPlus: 0 }]);
        expect(r.armesPerdues).toEqual(['personnage']);
    });

    it('égalité — deux critiques, ou deux succès égaux : chacun frappe l’autre, bouclier des deux côtés, sans +4D6', () => {
        for (const r of [resoudreLeTour(t('critique', 16), t('critique', 12)), resoudreLeTour(t('succes', 9), t('succes', 9))]) {
            expect(r.issue).toBe('egalite');
            expect(r.coups.map(c => [c.frappeur, c.critique, c.bouclierOuParade])).toEqual([['personnage', false, true], ['adversaire', false, true]]);
        }
    });

    it('échec contre échec critique : personne ne subit de dégât, l’adversaire lâche son arme', () => {
        const r = resoudreLeTour(t('echec', 15), t('echec-critique', 20));
        expect(r).toMatchObject({ issue: 'personne', coups: [], armesPerdues: ['adversaire'] });
    });
});

describe('les dégâts, la Chute et la protection (p. 133-134)', () => {
    const fiche = { combat_weapon_damage: 5, combat_brawl_damage: 3, horses_war_damage: 6 };

    it('table 8.1 : « Personnage », « Personnage +2D6 », « Rixe + 1D6 », « Charge du cheval », « 4D6+2 »', () => {
        expect(lireLesDegats('Personnage', fiche)).toMatchObject({ des: 5, fixe: 0 });
        expect(lireLesDegats('Personnage +2D6', fiche)).toMatchObject({ des: 7, fixe: 0 });
        expect(lireLesDegats('Rixe + 1D6', fiche)).toMatchObject({ des: 1, fixe: 3 });
        expect(lireLesDegats('Charge du cheval', fiche)).toMatchObject({ des: 6, fixe: 0 });
        expect(lireLesDegats('4D6+2', fiche)).toMatchObject({ des: 4, fixe: 2 });
        expect(lireLesDegats('', fiche)).toMatchObject({ des: 5, fixe: 0 });
    });

    it('un critique ajoute 4D6', () => {
        expect(desALancer({ des: 5, fixe: 0, libelle: '' }, { desEnPlus: 4 })).toBe(9);
    });

    it('dégâts de base contre la TAI : au-delà, un test de DEX ; au-delà du double, à terre ; puis l’armure et le bouclier', () => {
        const coup = (lances: number[]) => calculerLeCoup({ degats: { des: lances.length, fixe: 0, libelle: '' }, critique: false, lances, tai: 12, armure: 10, bouclier: 6 });
        expect(coup([6, 6])).toMatchObject({ base: 12, chute: 'rien', net: 0 });
        expect(coup([6, 6, 1])).toMatchObject({ base: 13, chute: 'test-dex', net: 0 });
        expect(coup([6, 6, 6, 6, 1])).toMatchObject({ base: 25, chute: 'a-terre', net: 9 });
    });

    it('table 9.4 : un nombre écrit fait foi ; rondache ou targe 4 ; tout autre bouclier 6 ; rien, 0', () => {
        expect(protectionDuBouclier('Écu 6')).toBe(6);
        expect(protectionDuBouclier('Rondache')).toBe(4);
        expect(protectionDuBouclier('Bouclier normand')).toBe(6);
        expect(protectionDuBouclier('')).toBe(0);
    });

    it('les lignes « Attaques » : l’épée pare de 3 ; la valeur d’arme opposée, la compétence d’attaque', () => {
        const chevalier = { ...fiche, attacks_0_weapon: 'Épée', attacks_0_value: 15, attacks_0_damage: 'Personnage', skills_sword_value: 15, skills_spear_value: 12 };
        expect(attaquesDePendragon(chevalier)).toEqual([expect.objectContaining({ arme: 'Épée', valeur: 15, parade: 3 })]);
        expect(valeurDArmeDe(chevalier)).toEqual({ valeur: 15, libelle: 'Épée' });
        expect(valeurDArmeDe({ skills_spear_value: 12, skills_sword_value: 4 })).toEqual({ valeur: 12, libelle: 'Lance' });
        expect(competenceDAttaque(chevalier)).toBe('skills_sword_value');
        expect(valeurDArmeDe({})).toBeNull();
    });
});

/** Les actions de combat (02/12/2026, « passe aux actions de combat ») : p. 137-143. */
describe('les actions de combat', () => {
    const avec = (p: ActionDePendragon, a: ActionDePendragon) => ({ personnage: p, adversaire: a });

    it('p. 143 : se défendre — gagnant ou égalité, ni dégât subi ni infligé ; perdant, il encaisse', () => {
        expect(resoudreLeTour(t('succes', 14), t('succes', 9), undefined, avec('defendre', 'attaquer')).coups).toEqual([]);
        expect(resoudreLeTour(t('succes', 9), t('succes', 9), undefined, avec('defendre', 'attaquer')).coups).toEqual([]);
        const perdu = resoudreLeTour(t('echec', 18), t('succes', 9), undefined, avec('defendre', 'attaquer'));
        expect(perdu.coups).toMatchObject([{ frappeur: 'adversaire', cible: 'personnage' }]);
    });

    it('p. 138 : à outrance — +2D6, +6D6 sur un critique, jamais de bouclier ; l’adversaire armé gagne +5 ; contre Se défendre, tout s’annule', () => {
        expect(resoudreLeTour(t('succes', 12), t('succes', 8), undefined, avec('outrance', 'attaquer')).coups)
            .toEqual([{ frappeur: 'personnage', cible: 'adversaire', critique: false, bouclierOuParade: false, desEnPlus: 2 }]);
        expect(resoudreLeTour(t('critique', 15), t('succes', 8), undefined, avec('outrance', 'attaquer')).coups[0].desEnPlus).toBe(6);
        const r = lancerPendragon(12, (() => { const d = [10, 10]; return () => d.shift()!; })(), {
            choix: { opposition: 'adversaire', valeurAdverse: 12, reduireLesBonus: false, testDeGloire: false, action: 'outrance', actionAdverse: 'attaquer' } });
        expect(r.pendragon.opposition!.valeur).toBe(17);
        const annule = lancerPendragon(12, (() => { const d = [10, 10]; return () => d.shift()!; })(), {
            choix: { opposition: 'adversaire', valeurAdverse: 12, reduireLesBonus: false, testDeGloire: false, action: 'outrance', actionAdverse: 'defendre' } });
        expect([annule.pendragon.valeur, annule.pendragon.opposition!.valeur]).toEqual([12, 12]);
    });

    it('p. 141 : esquiver — gagné, aucun dégât, au sol ; critique, debout ; perdu, tous les dégâts sans bouclier, au sol', () => {
        const gagne = resoudreLeTour(t('succes', 12), t('succes', 8), undefined, avec('esquiver', 'attaquer'));
        expect(gagne.coups).toEqual([]);
        expect(gagne.suites.join(' ')).toMatch(/au sol, arme en main/);
        expect(resoudreLeTour(t('critique', 14), t('succes', 8), undefined, avec('esquiver', 'attaquer')).suites.join(' ')).toMatch(/retombe sur ses pieds/);
        const perdu = resoudreLeTour(t('succes', 6), t('succes', 9), undefined, avec('esquiver', 'attaquer'));
        expect(perdu.coups).toMatchObject([{ cible: 'personnage', bouclierOuParade: false }]);
    });

    it('p. 143 : se désengager — gagné, désengagé sans dégâts ; échec critique, il tombe sans lâcher d’arme', () => {
        expect(resoudreLeTour(t('succes', 12), t('succes', 8), undefined, avec('desengager', 'attaquer')).suites.join(' ')).toMatch(/se désengage/);
        const chute = resoudreLeTour(t('echec-critique', 20), t('succes', 8), undefined, avec('desengager', 'attaquer'));
        expect(chute.armesPerdues).toEqual([]);
        expect(chute.suites.join(' ')).toMatch(/tombe en se désengageant/);
    });

    it('p. 139 : désarmer — l’arme adverse tombe, sans dégâts ; loin sur un critique', () => {
        const r = resoudreLeTour(t('succes', 12), t('succes', 8), { personnage: 'Gauvain', adversaire: 'le Saxon' }, avec('desarmer', 'attaquer'));
        expect(r.coups).toEqual([]);
        expect(r.suites.join(' ')).toMatch(/le Saxon lâche son arme près de lui/);
    });

    it('p. 140, 142 : la charge et les coups retenus marquent le coup ; une charge en succès partiel brise la lance', () => {
        expect(resoudreLeTour(t('succes', 12), t('succes', 8), undefined, avec('charge', 'attaquer')).coups[0]).toMatchObject({ charge: true });
        expect(resoudreLeTour(t('succes', 12), t('succes', 8), undefined, avec('retenir', 'attaquer')).coups[0]).toMatchObject({ retenu: true });
        expect(resoudreLeTour(t('succes', 8), t('succes', 12), undefined, avec('charge', 'attaquer')).suites.join(' ')).toMatch(/lance ou son arme à manche se brise/);
    });

    it('p. 142 : du plat de la lame, la moitié des dégâts, arrondie', () => {
        expect(calculerLeCoup({ degats: { des: 3, fixe: 0, libelle: '' }, critique: false, lances: [6, 6, 5], tai: 12, armure: 0, bouclier: 0, moitie: true }))
            .toMatchObject({ base: 9, net: 9 });
    });
});

/** La rixe avancée (02/12/2026, « passe à la rixe avancée ») : p. 144-147. */
describe('la rixe avancée', () => {
    const avec = (p: ActionDePendragon, a: ActionDePendragon) => ({ personnage: p, adversaire: a });

    it('p. 145 : à mains nues, le coup est de rixe, +2D6 sur un critique ; son échec critique fait trébucher, sans épée lâchée', () => {
        expect(resoudreLeTour(t('succes', 12), t('succes', 8), undefined, avec('mainsNues', 'attaquer')).coups[0]).toMatchObject({ rixe: 'mainsNues', desEnPlus: 0 });
        expect(resoudreLeTour(t('critique', 14), t('succes', 8), undefined, avec('mainsNues', 'attaquer')).coups[0]).toMatchObject({ rixe: 'mainsNues', desEnPlus: 2 });
        const rate = resoudreLeTour(t('echec-critique', 20), t('succes', 8), undefined, avec('mainsNues', 'attaquer'));
        expect(rate.armesPerdues).toEqual([]);
        expect(rate.suites.join(' ')).toMatch(/trébuche : −5/);
    });

    it('p. 145-146 : percuter frappe en rixe, +4D6 sur un critique, à pied seulement', () => {
        const r = resoudreLeTour(t('critique', 14), t('succes', 8), undefined, avec('percuter', 'attaquer'));
        expect(r.coups[0]).toMatchObject({ rixe: 'percuter', desEnPlus: 4 });
        expect(r.suites.join(' ')).toMatch(/à pied/);
    });

    it('p. 146 : saisir gagné — aucun coup, une saisie à jouer ; perdu, l’adversaire frappe', () => {
        const gagne = resoudreLeTour(t('critique', 13), t('succes', 8), { personnage: 'Dame Tamura', adversaire: 'le brigand' }, avec('saisir', 'attaquer'));
        expect(gagne.coups).toEqual([]);
        expect(gagne.saisies).toEqual([{ genre: 'saisir', auteur: 'personnage', cible: 'adversaire', critique: true }]);
        expect(gagne.suites.join(' ')).toMatch(/Dame Tamura saisit le brigand/);
        const perdu = resoudreLeTour(t('succes', 6), t('succes', 9), undefined, avec('saisir', 'attaquer'));
        expect(perdu.saisies).toEqual([]);
        expect(perdu.coups).toMatchObject([{ frappeur: 'adversaire', cible: 'personnage' }]);
    });

    it('une saisie à égalité ne prend pas : la table 7.1 fait frapper l’attaquant', () => {
        const r = resoudreLeTour(t('succes', 9), t('succes', 9), undefined, avec('saisir', 'attaquer'));
        expect(r.saisies).toEqual([]);
        expect(r.coups).toMatchObject([{ frappeur: 'adversaire', cible: 'personnage' }]);
    });

    it('p. 147 : se libérer gagné — une saisie « liberer » ; perdu — celui qui tient enchaîne, sans doublon s’il saisit', () => {
        expect(resoudreLeTour(t('succes', 6), t('echec', 15), undefined, avec('liberer', 'attaquer')).saisies)
            .toEqual([{ genre: 'liberer', auteur: 'personnage', cible: 'adversaire', critique: false }]);
        const perdu = resoudreLeTour(t('echec', 15), t('succes', 12), undefined, avec('liberer', 'defendre'));
        expect(perdu.saisies).toEqual([{ genre: 'saisir', auteur: 'adversaire', cible: 'personnage', critique: false }]);
        expect(resoudreLeTour(t('echec', 15), t('succes', 12), undefined, avec('liberer', 'saisir')).saisies).toHaveLength(1);
    });
});

/** Les chevaux (02/12/2026, « passe aux chevaux ») : p. 141, 150. */
describe('les chevaux au tour de combat', () => {
    it('p. 141 : piétiner gagné porte un coup du cheval ; son échec critique ne fait lâcher aucune arme', () => {
        expect(resoudreLeTour(t('succes', 12), t('succes', 8), undefined, { personnage: 'pietiner', adversaire: 'attaquer' }).coups[0]).toMatchObject({ cheval: true });
        expect(resoudreLeTour(t('echec-critique', 20), t('succes', 8), undefined, { personnage: 'pietiner', adversaire: 'attaquer' }).armesPerdues).toEqual([]);
    });

    it('p. 150 : un cavalier qui tombe tente une Chute contrôlée ; à pied, le texte d’avant', () => {
        expect(direLaChute('a-terre', 'Clarion', true)).toMatch(/Chute contrôlée \(table 7\.4/);
        expect(direLaChute('a-terre', 'Clarion')).toMatch(/1D6 et son arme lâchée/);
    });
});

/** Planter sa lance et Harponner (02/12/2026, « passe à Planter sa lance et Harponner ») : p. 141-142. */
describe('Planter sa lance et Harponner', () => {
    it('p. 142 : la lance plantée contre une charge — le coup « planté », +2D6 à deux mains', () => {
        const r = resoudreLeTour(t('succes', 12), t('succes', 8), undefined, { personnage: 'planter', adversaire: 'charge' }, { personnage: true });
        expect(r.coups).toMatchObject([{ frappeur: 'personnage', plantee: true, deuxMains: true }]);
        expect(r.suites.join(' ')).toMatch(/les dégâts de .* ou de sa monture, pas les siens/);
    });

    it('sans charge adverse, une attaque ordinaire', () => {
        const r = resoudreLeTour(t('succes', 12), t('succes', 8), undefined, { personnage: 'planter', adversaire: 'attaquer' });
        expect(r.coups[0]!.plantee).toBeUndefined();
        expect(r.suites.join(' ')).toMatch(/ne charge pas : une attaque ordinaire/);
    });

    it('le chargeur l’emporte : à deux mains, pas de bouclier pour le planteur ; à une main, si', () => {
        expect(resoudreLeTour(t('succes', 8), t('succes', 12), undefined, { personnage: 'planter', adversaire: 'charge' }, { personnage: true }).coups[0])
            .toMatchObject({ frappeur: 'adversaire', charge: true, bouclierOuParade: false });
        expect(resoudreLeTour(t('succes', 8), t('succes', 12), undefined, { personnage: 'planter', adversaire: 'charge' }).coups[0])
            .toMatchObject({ bouclierOuParade: true });
    });

    it('p. 141 : harponner gagné — aucun coup, un harponnage à jouer', () => {
        const r = resoudreLeTour(t('succes', 12), t('succes', 8), undefined, { personnage: 'harponner', adversaire: 'attaquer' });
        expect(r.coups).toEqual([]);
        expect(r.harponnages).toEqual([{ auteur: 'personnage', cible: 'adversaire' }]);
    });
});

/** Les armes de jet (02/12/2026, « passe aux actions à distance ») : table p. 166. */
describe('les dégâts des armes de jet', () => {
    it('« Personnage –1D6, Maximum 5D6 » : Dégâts 6 → 5D6 ; Dégâts 4 → 3D6', () => {
        expect(lireLesDegats('Personnage –1D6 Maximum 5D6', { combat_weapon_damage: 6 }).des).toBe(5);
        expect(lireLesDegats('Personnage –1D6 Maximum 5D6', { combat_weapon_damage: 4 }).des).toBe(3);
    });
    it('le maximum borne : arc simple, Dégâts 6 → 3D6 ; un trait d’union vaut le tiret', () => {
        expect(lireLesDegats('Personnage -1D6 Maximum 3D6', { combat_weapon_damage: 6 }).des).toBe(3);
        expect(lireLesDegats('Personnage', { combat_weapon_damage: 6 }).des).toBe(6);
    });
});
