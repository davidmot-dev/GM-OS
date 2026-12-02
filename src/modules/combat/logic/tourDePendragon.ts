import type { ActionDePendragon, IssueDePendragon, TestDePendragon } from '../../dice/systemes/pendragon';
import { opposerPendragon } from '../../dice/systemes/pendragon';
import { lireLeCheval, montureDuJour } from './ecurieDePendragon';

/**
 * **Le tour de combat de Pendragon** — C2, 2026-12-02, à la demande de David (« fais C1 puis C2 puis
 * C3 »). Livre du joueur, chapitre 7, p. 132-134, et tables 8.1 (armes, p. 162) et 9.4 (boucliers,
 * p. 176) — pages imprimées ; PDF = imprimée + 4.
 *
 * Les deux combattants lancent leur compétence d'arme en opposition (le test opposé du panneau) ; la
 * table 7.1 dit qui frappe qui. **Le défenseur peut gagner** : c'est alors l'attaquant qui encaisse.
 *
 * - le gagnant lance ses Dégâts en d6, +4D6 sur un critique (p. 133) ;
 * - le perdant compare les dégâts **de base** à sa Chute (= TAI) : au-delà, un test de DEX ; au-delà
 *   du double, à terre d'office ; désarçonné, 1D6 et son arme lâchée (p. 134) ;
 * - il retire son armure, et son bouclier **ou** sa parade s'il a obtenu un succès partiel (p. 134) ;
 * - sur un échec critique, il lâche son épée ou brise son arme (p. 134) ;
 * - deux succès égaux, ou deux critiques : **égalité**, chacun frappe l'autre, armure et bouclier
 *   des deux côtés. La table 7.1 ne donne pas les +4D6 à deux critiques égaux : on la suit (choix
 *   annoncé à David le 02/12, sans objection).
 */

export type Camp = 'personnage' | 'adversaire';

export interface CoupDuTour {
    frappeur: Camp;
    cible: Camp;
    /** Un critique du frappeur (p. 133). */
    critique: boolean;
    /** La cible a obtenu un succès partiel : bouclier ou parade s'ajoutent à l'armure (p. 134). */
    bouclierOuParade: boolean;
    /** Les d6 ajoutés aux dégâts : +4 sur un critique ; à outrance, +2, ou +6 sur un critique (p. 133, 138). */
    desEnPlus: number;
    /** Le frappeur retient ses coups : moitié des dégâts ou des dés en moins, à choisir (p. 142). */
    retenu?: boolean;
    /** Le frappeur charge : l'arme +1D6, ou les dégâts de charge du cheval à la lance couchée (p. 140). */
    charge?: boolean;
    /**
     * Un coup de rixe (p. 145-146) : à mains nues, les dégâts de Rixe (+2D6 sur un critique) ; en
     * percutant, les dégâts normaux jugent la chute, la blessure ne vaut que les dégâts de Rixe.
     */
    rixe?: 'mainsNues' | 'percuter';
    /** Piétiner : les dégâts normaux du cheval (table 10.2, p. 141). */
    cheval?: boolean;
    /**
     * Planter sa lance contre une charge (p. 142) : on lance les dégâts du chargeur ou de sa monture, pas
     * les siens ; `deuxMains` : +2D6.
     */
    plantee?: boolean;
    deuxMains?: boolean;
}

/**
 * **Une saisie à jouer** (p. 146-147) : Saisir l'a emporté — choisir l'action de la table 7.3 —, ou Se
 * libérer l'a emporté — dépasser la FOR de qui tient —, ou Se libérer a perdu — qui tient peut enchaîner
 * une action de Saisie. `critique` : +2D6 aux dés de la saisie.
 */
export interface SaisieDuTour {
    genre: 'saisir' | 'liberer';
    auteur: Camp;
    cible: Camp;
    critique: boolean;
}

export interface TourDePendragon {
    issue: 'personnage' | 'adversaire' | 'egalite' | 'personne';
    coups: CoupDuTour[];
    /** Les saisies à jouer (table 7.3, p. 146). */
    saisies: SaisieDuTour[];
    /** Harponner gagné : le test de FOR qui fait tomber la cible (p. 141). */
    harponnages: { auteur: Camp; cible: Camp }[];
    /** Les combattants qui lâchent leur épée ou brisent leur arme (échec critique, p. 134). */
    armesPerdues: Camp[];
    texte: string;
    /** Ce que les actions de combat ajoutent : au sol, désengagé, désarmé, lance brisée (p. 137-143). */
    suites: string[];
}

const reussi = (i: IssueDePendragon) => i === 'critique' || i === 'succes';
const autre = (c: Camp): Camp => (c === 'personnage' ? 'adversaire' : 'personnage');

/** Les actions qui portent des coups ; les autres n'infligent jamais de dégâts (p. 139-143). */
const FRAPPENT: readonly ActionDePendragon[] = ['attaquer', 'outrance', 'retenir', 'charge', 'mainsNues', 'percuter', 'pietiner', 'planter'];
/** Les actions de rixe : sans arme en main, leur échec critique ne fait pas lâcher d'épée (p. 145). */
const SANS_ARME: readonly ActionDePendragon[] = ['desengager', 'mainsNues', 'percuter', 'saisir', 'liberer', 'pietiner'];
/** Les actions qui épargnent leur auteur tant qu'il ne perd pas (p. 141, 143). */
const PROTEGENT: readonly ActionDePendragon[] = ['defendre', 'esquiver', 'desengager'];

/**
 * La table 7.1, du côté du personnage (celui dont c'est le jet), et les **actions de combat** déclarées
 * (02/12/2026, « passe aux actions de combat » ; p. 137-143) :
 * - « Se défendre », « Esquiver », « Se désengager », « Désarmer » n'infligent pas de dégâts ;
 * - les trois premières épargnent leur auteur s'il gagne ou fait égalité ; « Esquiver » perdu prend tous
 *   les dégâts, sans bouclier ;
 * - « Attaquer à outrance » : +2D6, ou +6D6 sur un critique ; personne n'a droit au bouclier ni à la parade ;
 * - « Retenir ses coups » et « Charge montée » marquent le coup, que la carte des dégâts règle.
 */
export function resoudreLeTour(
    personnage: Pick<TestDePendragon, 'issue' | 'resultat'>,
    adversaire: Pick<TestDePendragon, 'issue' | 'resultat'>,
    noms: Record<Camp, string> = { personnage: 'Le personnage', adversaire: 'L’adversaire' },
    declarees: Record<Camp, ActionDePendragon> = { personnage: 'attaquer', adversaire: 'attaquer' },
    deuxMains: Partial<Record<Camp, boolean>> = {},
): TourDePendragon {
    // Planter sa lance ne vaut que contre une charge ; sinon, une attaque ordinaire (p. 142).
    const sansCharge = (c: Camp) => declarees[c] === 'planter' && declarees[autre(c)] !== 'charge';
    const actions: Record<Camp, ActionDePendragon> = {
        personnage: sansCharge('personnage') ? 'attaquer' : declarees.personnage,
        adversaire: sansCharge('adversaire') ? 'attaquer' : declarees.adversaire,
    };
    const issues: Record<Camp, IssueDePendragon> = { personnage: personnage.issue, adversaire: adversaire.issue };
    // Se désengager ou esquiver n'est pas un test d'arme : son échec critique ne la fait pas lâcher (p. 141, 143).
    const armesPerdues = (['personnage', 'adversaire'] as const).filter(c => issues[c] === 'echec-critique' && !SANS_ARME.includes(actions[c]));
    const perdues = armesPerdues.length
        ? ` ${armesPerdues.map(c => noms[c]).join(' et ')} ${armesPerdues.length > 1 ? 'lâchent leur épée ou brisent leur arme' : 'lâche son épée ou brise son arme'} (p. 134).`
        : '';
    const o = opposerPendragon(personnage, adversaire);
    const gagne = (c: Camp) => (c === 'personnage' ? o === 'victoire' : o === 'defaite' || o === 'succes-partiel');
    const perd = (c: Camp) => gagne(autre(c));
    const outrance = actions.personnage === 'outrance' || actions.adversaire === 'outrance';

    // La table 7.1 seule : qui frappe qui.
    const base: { frappeur: Camp; cible: Camp }[] = o === 'echec-mutuel' ? []
        : o === 'egalite' ? [{ frappeur: 'personnage', cible: 'adversaire' }, { frappeur: 'adversaire', cible: 'personnage' }]
        : [{ frappeur: o === 'victoire' ? 'personnage' : 'adversaire', cible: o === 'victoire' ? 'adversaire' : 'personnage' }];
    const coups: CoupDuTour[] = base
        .filter(c => FRAPPENT.includes(actions[c.frappeur]))
        .filter(c => !(PROTEGENT.includes(actions[c.cible]) && !perd(c.cible)))
        .map(c => {
            // Sur une égalité, ni +4D6 (table 7.1) ni dés d'outrance (« Gagnant : », p. 138).
            const critique = o !== 'egalite' && issues[c.frappeur] === 'critique';
            const aOutrance = o !== 'egalite' && actions[c.frappeur] === 'outrance';
            const a = actions[c.frappeur];
            return {
                ...c, critique,
                // La lance plantée à deux mains laisse le bouclier (p. 142).
                bouclierOuParade: !outrance && actions[c.cible] !== 'esquiver' && !(actions[c.cible] === 'planter' && deuxMains[c.cible])
                    && (o === 'egalite' || reussi(issues[c.cible])),
                // À mains nues, le critique ajoute +2D6 ; avec une dague, la carte le remonte à +4D6 (p. 145).
                desEnPlus: critique ? (aOutrance ? 6 : a === 'mainsNues' ? 2 : 4) : (aOutrance ? 2 : 0),
                ...(a === 'retenir' ? { retenu: true } : {}),
                ...(a === 'charge' ? { charge: true } : {}),
                ...(a === 'mainsNues' || a === 'percuter' ? { rixe: a } : {}),
                ...(a === 'pietiner' ? { cheval: true } : {}),
                ...(a === 'planter' ? { plantee: true, ...(deuxMains[c.frappeur] ? { deuxMains: true } : {}) } : {}),
            };
        });

    const suites: string[] = [];
    const saisies: SaisieDuTour[] = [];
    const harponnages: TourDePendragon['harponnages'] = [];
    for (const c of ['personnage', 'adversaire'] as const) {
        const a = actions[c], n = noms[c], lui = noms[autre(c)];
        // Planter sa lance et Harponner (02/12/2026, p. 141-142).
        if (sansCharge(c)) suites.push(`${n} plante sa lance, mais ${lui} ne charge pas : une attaque ordinaire (p. 142).`);
        if (a === 'planter' && gagne(c)) suites.push(`${n} reçoit la charge sur sa lance : on lance les dégâts de ${lui} ou de sa monture, pas les siens (p. 142).`);
        if (a === 'harponner' && gagne(c)) {
            harponnages.push({ auteur: c, cible: autre(c) });
            suites.push(`${n} harponne ${lui} : aucun dégât, mais un test de FOR qui, réussi, le fait tomber (p. 141).`);
        }
        if (a === 'defendre' && !perd(c)) suites.push(`${n} se défend : ni dégât subi ni infligé (p. 143).`);
        if (a === 'esquiver') {
            if (!perd(c)) suites.push(issues[c] === 'critique' ? `${n} esquive et retombe sur ses pieds, prêt au combat (p. 141).`
                : `${n} esquive tout dégât, mais commence le tour suivant au sol, arme en main (p. 141).`);
            else suites.push(issues[c] === 'echec-critique' ? `${n} rate son esquive : il prend tous les dégâts, tombe et lâche son arme (p. 141).`
                : `${n} rate son esquive : il prend tous les dégâts et commence le tour suivant au sol, arme en main (p. 141).`);
        }
        if (a === 'desengager') {
            if (gagne(c)) suites.push(`${n} se désengage, sans dégâts (p. 143).`);
            if (issues[c] === 'echec-critique') suites.push(`${n} tombe en se désengageant : au sol au tour suivant, 1D6 s'il était à cheval (p. 143).`);
        }
        if (a === 'desarmer' && gagne(c)) {
            suites.push(issues[c] === 'critique' ? `${lui} lâche son arme : elle atterrit loin, ou aux pieds de ${n}, au choix de ${n} (p. 139).`
                : `${lui} lâche son arme près de lui ; la ramasser lui coûte une action au tour suivant (p. 139).`);
        }
        if (a === 'charge') {
            const partiel = perd(c) && reussi(issues[c]);
            if (partiel || (o === 'egalite')) suites.push(`${n} : sa lance ou son arme à manche se brise (p. 140).`);
            if (o === 'egalite' && issues.personnage === 'critique' && issues.adversaire === 'critique' && actions[autre(c)] === 'charge' && c === 'personnage') {
                suites.push('Deux critiques en charge : les chevaux se percutent, chacun inflige ses dégâts de charge à l’autre (p. 140).');
            }
            if (issues[c] === 'echec-critique') suites.push(`${n} : épée lâchée, arme à manche brisée ; à la lance couchée, test d'Équitation sur la table 7.2 (p. 140).`);
        }
        if (a === 'outrance') {
            suites.push(`${n} attaque à outrance : il coche Téméraire, et personne n'a droit au bouclier ni à la parade (p. 138).`);
        }
        // La rixe avancée (02/12/2026, p. 144-147).
        if (a === 'mainsNues' && issues[c] === 'echec-critique') {
            suites.push(`${n} trébuche : −5 à toute action au tour suivant ; une arme de bois improvisée se casse, une dague ou un couteau tombe (p. 145).`);
        }
        if (a === 'percuter') suites.push(`${n} percute : seulement si les deux combattants sont à pied (p. 145).`);
        // Les chevaux (02/12/2026, « passe aux chevaux »).
        if (a === 'pietiner') suites.push(`${n} fait piétiner ${lui} : un cheval entraîné au combat, contre un adversaire au sol à portée de son Mouvement (p. 141).`);
        if (a === 'saisir' && gagne(c)) {
            saisies.push({ genre: 'saisir', auteur: c, cible: autre(c), critique: issues[c] === 'critique' });
            suites.push(`${n} saisit ${lui} : choisir une action de Saisie sur la table 7.3 (p. 146).`);
        }
        if (a === 'liberer') {
            if (gagne(c)) {
                saisies.push({ genre: 'liberer', auteur: c, cible: autre(c), critique: issues[c] === 'critique' });
                suites.push(`${n} l’emporte : ses dés de dégâts doivent dépasser la FOR de ${lui} pour se libérer (p. 147).`);
            } else if (perd(c)) {
                // Qui tient et a déclaré Saisir a déjà sa saisie : pas de doublon.
                if (actions[autre(c)] !== 'saisir') saisies.push({ genre: 'saisir', auteur: autre(c), cible: c, critique: issues[autre(c)] === 'critique' });
                suites.push(`${n} ne se libère pas : ${lui} peut tenter une action de Saisie normalement (p. 147).`);
            } else suites.push(`${n} ne se libère pas (p. 147).`);
        }
    }

    const dits = coups.map(c => `${noms[c.frappeur]} frappe ${noms[c.cible]} : ${c.desEnPlus ? `les dégâts +${c.desEnPlus}D6${c.critique ? ' (critique)' : ''}` : 'les dégâts'}, ${
        c.bouclierOuParade ? 'armure et bouclier ou parade' : 'armure seule'}`);
    const issue: TourDePendragon['issue'] = o === 'echec-mutuel' ? 'personne' : o === 'egalite' ? 'egalite' : o === 'victoire' ? 'personnage' : 'adversaire';
    const simple = actions.personnage === 'attaquer' && actions.adversaire === 'attaquer';
    let texte: string;
    if (simple && o === 'echec-mutuel') texte = `Les deux perdent : personne ne subit de dégât.${perdues}`;
    else if (simple && o === 'egalite') texte = `Égalité : chacun frappe l’autre, armure et bouclier ou parade des deux côtés (table 7.1).${perdues}`;
    else if (simple) {
        const coup = coups[0];
        texte = `${noms[coup.frappeur]} gagne : ${noms[coup.cible]} subit ${coup.critique ? 'les dégâts +4D6 (critique)' : 'les dégâts'}, ${
            coup.bouclierOuParade ? 'armure et bouclier ou parade (succès partiel)' : 'armure seule (pas de bouclier ni de parade)'}.${perdues}`;
    } else {
        const tete = o === 'echec-mutuel' ? 'Les deux échouent' : o === 'egalite' ? 'Égalité' : `${noms[issue as Camp]} l’emporte`;
        texte = `${tete} : ${dits.length ? dits.join(' ; ') : 'personne n’est blessé'}.${perdues}`;
    }
    return { issue, coups, saisies, harponnages, armesPerdues, texte, suites };
}

/** Des dégâts de Pendragon : des d6 lancés, plus une part fixe (les dégâts de Rixe, p. 33, 162). */
export interface DegatsDePendragon {
    des: number;
    fixe: number;
    libelle: string;
}

/** Une ligne « Attaques » de la fiche. */
export interface AttaqueDePendragon {
    index: number;
    arme: string;
    valeur: number | null;
    degats: DegatsDePendragon;
    /** La parade de l'arme, quand elle en a une sans bouclier (épée +3, scramasaxe +1, p. 162). */
    parade: number;
}

const nombre = (v: unknown): number | null => {
    if (v === undefined || v === null || String(v).trim() === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
};

/**
 * Les dégâts d'une arme, lus comme le livre les écrit (table 8.1) : « Personnage » (les Dégâts du
 * personnage, en d6), « Personnage +2D6 », « Rixe + 1D6 » (les dégâts de rixe, un nombre, plus des
 * d6), « Charge du cheval » (les dégâts du destrier) — ou directement « 5D6 », « 4D6+2 ».
 */
export function lireLesDegats(texte: unknown, valeurs: Record<string, unknown>): DegatsDePendragon {
    const t = String(texte ?? '').trim();
    const dmg = Math.max(0, Math.trunc(nombre(valeurs.combat_weapon_damage) ?? 0));
    const rixe = Math.max(0, Math.trunc(nombre(valeurs.combat_brawl_damage) ?? 0));
    // La charge de la monture du jour ; un cheval qui n'est pas de combat n'en a pas (l'écurie, 02/12/2026).
    const destrier = Math.max(0, lireLeCheval(valeurs, montureDuJour(valeurs)).degatsCharge ?? 0);
    /*
      Les armes de jet (02/12/2026, « passe aux actions à distance » ; p. 166) : « Personnage –1D6,
      Maximum 5D6 ». Jusqu'ici, le « –1D6 » et le « Maximum » étaient ignorés : un arc faisait les dégâts
      pleins du personnage.
    */
    const plus = [...t.matchAll(/\+\s*(\d+)\s*d\s*6/gi)].reduce((s, m) => s + Number(m[1]), 0)
        - [...t.matchAll(/[-–−]\s*(\d+)\s*d\s*6/gi)].reduce((s, m) => s + Number(m[1]), 0);
    const maximum = t.match(/maximum\s*(\d+)\s*d\s*6/i);
    const borne = (des: number) => Math.max(0, maximum ? Math.min(des, Number(maximum[1])) : des);
    const fixePlus = [...t.matchAll(/\+\s*(\d+)(?!\s*d)\b/gi)].reduce((s, m) => s + Number(m[1]), 0);
    if (/rixe/i.test(t)) return { des: borne(plus), fixe: rixe + fixePlus, libelle: t };
    if (/charge|cheval/i.test(t)) return { des: borne(destrier + plus), fixe: fixePlus, libelle: t };
    const direct = t.match(/^(\d+)\s*d\s*6/i);
    if (direct && !/personnage/i.test(t)) return { des: borne(Number(direct[1]) + plus), fixe: fixePlus, libelle: t };
    return { des: borne(dmg + plus), fixe: fixePlus, libelle: t || 'Personnage' };
}

/** La parade d'une arme sans bouclier (table 8.1) : épée +3, scramasaxe +1. */
export function paradeDeLArme(arme: string): number {
    if (/scramasaxe/i.test(arme)) return 1;
    if (/[ée]p[ée]e/i.test(arme)) return 3;
    return 0;
}

/** Les quatre lignes « Attaques » de la fiche qui portent une arme. */
export function attaquesDePendragon(valeurs: Record<string, unknown>): AttaqueDePendragon[] {
    const lignes: AttaqueDePendragon[] = [];
    for (let i = 0; i < 4; i++) {
        const arme = String(valeurs[`attacks_${i}_weapon`] ?? '').trim();
        if (!arme) continue;
        lignes.push({ index: i, arme, valeur: nombre(valeurs[`attacks_${i}_value`]), degats: lireLesDegats(valeurs[`attacks_${i}_damage`], valeurs), parade: paradeDeLArme(arme) });
    }
    return lignes;
}

/**
 * La protection de bouclier (table 9.4, p. 176) : le nombre écrit sur la ligne « Bouclier », sinon
 * 4 pour une rondache ou une targe (petits), 6 pour tout autre bouclier nommé (moyens et grands).
 */
export function protectionDuBouclier(texte: unknown): number {
    const t = String(texte ?? '').trim();
    if (!t || /^(aucun|non|-|—)$/i.test(t)) return 0;
    const n = t.match(/\d+/);
    if (n) return Number(n[0]);
    return /rondache|targe/i.test(t) ? 4 : 6;
}

/** L'armure de la fiche : la protection totale saisie. */
export function protectionDArmure(valeurs: Record<string, unknown>): number {
    return Math.max(0, Math.trunc(nombre(valeurs.armour_total) ?? 0));
}

/**
 * La valeur d'arme que la cible oppose : sa première attaque chiffrée, sinon sa meilleure compétence
 * de combat (Épée, Lance, Haches et masses…). `null` quand la fiche n'en porte aucune.
 */
export function valeurDArmeDe(valeurs: Record<string, unknown>): { valeur: number; libelle: string } | null {
    const attaque = attaquesDePendragon(valeurs).find(a => a.valeur !== null && a.valeur > 0);
    if (attaque) return { valeur: attaque.valeur!, libelle: attaque.arme };
    const competences: [string, string][] = [
        ['skills_sword_value', 'Épée'], ['skills_spear_value', 'Lance'], ['skills_axes_maces_value', 'Haches et masses'],
        ['skills_long_weapons_value', 'Armes longues'], ['skills_brawling_value', 'Rixe'], ['skills_charge_value', 'Charge'],
    ];
    const lues = competences.map(([id, libelle]) => ({ id, libelle, valeur: nombre(valeurs[id]) ?? 0 })).filter(c => c.valeur > 0);
    if (!lues.length) return null;
    const meilleure = lues.reduce((a, b) => (b.valeur > a.valeur ? b : a));
    return { valeur: meilleure.valeur, libelle: meilleure.libelle };
}

/** Le champ de compétence de la meilleure arme, pour composer le jet d'attaque d'un adversaire. */
export function competenceDAttaque(valeurs: Record<string, unknown>): string | null {
    const ids = ['skills_sword_value', 'skills_spear_value', 'skills_axes_maces_value', 'skills_long_weapons_value', 'skills_brawling_value', 'skills_charge_value'];
    const lues = ids.map(id => ({ id, v: nombre(valeurs[id]) ?? 0 })).filter(c => c.v > 0);
    return lues.length ? lues.reduce((a, b) => (b.v > a.v ? b : a)).id : null;
}

export interface CalculDuCoup {
    lances: number[];
    base: number;
    /** `rien`, un test de DEX (dégâts > TAI), ou à terre d'office (dégâts > 2 × TAI) (p. 134). */
    chute: 'rien' | 'test-dex' | 'a-terre';
    armure: number;
    bouclier: number;
    net: number;
}

/**
 * Les dégâts d'un coup : les d6 (+4 sur un critique), la Chute sur la TAI, la protection retirée. `moitie` :
 * un coup retenu du plat de la lame, dés lancés normalement puis divisés par deux, arrondis (p. 26, 142).
 */
export function calculerLeCoup(entree: {
    degats: DegatsDePendragon; critique: boolean; lances: number[]; tai: number | null; armure: number; bouclier: number; moitie?: boolean;
}): CalculDuCoup {
    const brut = entree.lances.reduce((s, d) => s + d, 0) + entree.degats.fixe;
    const base = entree.moitie ? Math.floor(brut / 2 + 0.5) : brut;
    const tai = entree.tai ?? 0;
    const chute = tai > 0 && base > 2 * tai ? 'a-terre' : tai > 0 && base > tai ? 'test-dex' : 'rien';
    const net = Math.max(0, base - entree.armure - entree.bouclier);
    return { lances: entree.lances, base, chute, armure: entree.armure, bouclier: entree.bouclier, net };
}

/** Le nombre de d6 à lancer : ceux de l'arme, plus ceux du coup (+4 sur un critique, l'outrance, p. 133, 138). */
export function desALancer(degats: DegatsDePendragon, coup: Pick<CoupDuTour, 'desEnPlus'>): number {
    return Math.max(0, degats.des) + coup.desEnPlus;
}

/**
 * `monte` : la cible est déclarée à cheval — elle tente alors une Chute contrôlée (table 7.4, p. 150),
 * que la carte du coup propose (02/12/2026, « passe aux chevaux »).
 */
export function direLaChute(chute: CalculDuCoup['chute'], nom: string, monte = false): string {
    const suite = monte ? 'désarçonné, il tente une Chute contrôlée (table 7.4, p. 150)' : 'désarçonné, 1D6 et son arme lâchée (p. 134)';
    if (chute === 'a-terre') return `${nom} est mis à terre d’office (dégâts au-delà du double de sa TAI) ; ${suite}.`;
    if (chute === 'test-dex') return `${nom} teste sa DEX : sur un échec, à terre ; ${suite}.`;
    return '';
}
