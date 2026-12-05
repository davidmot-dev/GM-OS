import { useCombatStore } from './useCombatStore';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { useJournalStore } from '../journal/useJournalStore';
import { gmToast } from '../../stores/useToastStore';
import { DiceEngine } from '../dice/DiceEngine';
import { degreDuDe } from '../dice/degresDeReussite';
import { echelleDeRuneQuest, localisationDuCoup, niveauDeRuneQuest, LIBELLES_DE_RUNEQUEST } from '../dice/systemes/runequest';
import {
    LIBELLES_DES_ISSUES, aZeroPointDeMagie, ajouterUnSort, degatsSpirituels, echecCritiqueSpirituel, formuleDuCombatSpirituel,
    lancerLEffet, lireLesSorts, pmApres, roundDeCombatSpirituel,
    type Camp, type FormuleSpirituelle, type StatutChamanique,
} from '../dice/systemes/combatSpirituelDeRuneQuest';
import { valeursDuCombattant, ecrireLaFicheDuCombattant } from './ficheDesCombattants';
import { porterUnCoupLocalise } from './coupsLocalises';
import { valeurDuChamp } from './logic/SanteDuCombattant';
import { fabriquerUnEsprit, type RegleDuCombatSpirituel, type SaisieDEsprit } from './logic/espritDeRuneQuest';
import { competenceEnMoitie, peutSeResoudre, useCombatSpirituelStore } from './useCombatSpirituelStore';
import type { Combatant } from './types';

/**
 * **Jouer le combat spirituel de RuneQuest au plateau** — 04/12/2026, registre § 315, T6.
 *
 * La règle est pure (`combatSpirituelDeRuneQuest.ts`) ; ici, on l'applique : on lit les deux
 * fiches **juste avant d'écrire** (jamais une copie gardée par le panneau), on retire les PM
 * par la porte unique `ecrireLaFicheDuCombattant`, on porte les PV d'une spéciale ou d'une
 * critique par les coups localisés (`porterUnCoupLocalise`, armure physique ignorée : David,
 * Q4), et on le dit au journal. Le panneau n'écrit rien d'autre lui-même.
 *
 * Les dés sont injectés (`de`) : les essais les fixent, la table les lance.
 */
export type De = (faces: number) => number;
const deDeLaTable: De = faces => DiceEngine.roll(faces);

export const regleDuCombatSpirituel = (): RegleDuCombatSpirituel | undefined =>
    useSessionOSStore.getState().getActiveDriver()?.combat?.combatSpirituel;

const combattantDe = (id: string): Combatant | undefined => useCombatStore.getState().combatants.find(c => c.id === id);

/** « 07 », « 00 » pour 100 : le D100 comme il se lit. */
export const deuxChiffres = (n: number) => (n === 100 ? '00' : String(n).padStart(2, '0'));

/** Ce que le panneau montre et ce que la résolution lit d'un combattant engagé. */
export interface CoteLue {
    combattant: Combatant;
    corporel: boolean;
    /** La compétence de la fiche. */
    competence: number;
    /** Les chances de ce round : la moitié après un échec critique 76-79 (p. 370). */
    chances: number;
    enMoitie: boolean;
    pm?: number;
    pmMax?: number;
    formule: FormuleSpirituelle | null;
    statut: StatutChamanique;
    armure: number;
    danse?: number;
}

export function lireLaCote(c: Combatant, regle: RegleDuCombatSpirituel, round: number): CoteLue {
    const v = valeursDuCombattant(c);
    const s = useCombatSpirituelStore.getState();
    const corporel = !c.desincarne;
    // Un esprit n'est ni chaman ni assistant : le statut ne vaut que pour un être incarné.
    const statut: StatutChamanique = corporel ? s.statuts[c.id] ?? 'aucun' : 'aucun';
    const competence = Math.max(0, valeurDuChamp(v, regle.competence) ?? 0);
    const enMoitie = competenceEnMoitie(s.moities[c.id], round);
    return {
        combattant: c,
        corporel,
        competence,
        chances: enMoitie ? Math.ceil(competence / 2) : competence,
        enMoitie,
        pm: valeurDuChamp(v, regle.pm),
        pmMax: regle.pmMax ? valeurDuChamp(v, regle.pmMax) : undefined,
        formule: formuleDuCombatSpirituel({ pou: valeurDuChamp(v, regle.pou), cha: valeurDuChamp(v, regle.cha), degatsSaisis: regle.degats ? v[regle.degats] : undefined, statut }),
        statut,
        armure: s.armures[c.id] ?? 0,
        danse: regle.danse ? valeurDuChamp(v, regle.danse) : undefined,
    };
}

export interface CompteRendu {
    /** La ligne d'issue : « Vasana : réussite spéciale (32) · Fantôme : échec (71) → Vasana l'emporte ». */
    issue: string;
    /** Qui l'emporte, pour la couleur de la ligne. */
    gagnant?: string;
    /** Le détail : dégâts, PM, PV, échecs critiques, désengagement. */
    lignes: string[];
    /** Ce qui arrive à qui tombe à 0 PM (p. 368-369). */
    zero: string[];
    /** La paire s'est fermée (0 PM, désengagement, fin du combat). */
    fermee: boolean;
}

/** Retire des PM, relus sur la fiche à l'instant. `null` si la fiche ne dit pas ses PM. */
function retirerDesPM(id: string, regle: RegleDuCombatSpirituel, perdus: number): { avant: number; apres: number } | null {
    const c = combattantDe(id);
    if (!c) return null;
    const avant = valeurDuChamp(valeursDuCombattant(c), regle.pm);
    if (avant === undefined) return null;
    const apres = pmApres(avant, perdus);
    ecrireLaFicheDuCombattant(c, { [regle.pm]: apres });
    return { avant, apres };
}

/** Porte des PV sur une localisation tirée au D20. Rend la phrase. */
function porterDesPV(id: string, pv: number, de: De): string {
    const c = combattantDe(id);
    if (!c) return '';
    if (!useSessionOSStore.getState().getActiveDriver()?.combat?.coupsLocalises) {
        return `${pv} PV à retirer à la main : le pilote ne déclare pas de coups localisés.`;
    }
    const d20 = de(20);
    const zone = localisationDuCoup(d20);
    porterUnCoupLocalise(c, zone.cle, pv, false, true);
    return `${c.name} perd ${pv} PV en ${zone.label.toLowerCase()} (D20 ${d20}), armure ignorée.`;
}

/** Au journal. Le combat spirituel se résout au RA 12 ; une arme ou un sort, au RA de l'attaquant (p. 368). */
function consigner(titre: string, round: number, lignes: string[], moment = 'RA 12') {
    useJournalStore.getState().addEvent({
        type: 'COMBAT', title: titre,
        content: `Round ${round}, ${moment} — ${lignes.join('\n')}`,
        sceneId: useCombatStore.getState().sceneId ?? undefined, metadata: { round },
    });
}

/**
 * **Résoudre une paire au RA 12** (p. 368). `saisis` : les D100 lancés par les joueurs ; un dé
 * absent se lance ici. Une paire ne se résout qu'une fois par round (C18).
 */
export function resoudreLaPaire(paireId: string, saisis: { a?: number; b?: number } = {}, de: De = deDeLaTable): CompteRendu | null {
    const regle = regleDuCombatSpirituel();
    const store = useCombatSpirituelStore.getState();
    const paire = store.paires[paireId];
    const round = useCombatStore.getState().round;
    if (!regle || !paire || !peutSeResoudre(paire, round)) return null;
    const ca0 = combattantDe(paire.attaquantId), cb0 = combattantDe(paire.cibleId);
    if (!ca0 || !cb0) return null;

    const cotes: Record<Camp, CoteLue> = { a: lireLaCote(ca0, regle, round), b: lireLaCote(cb0, regle, round) };
    const nom = (camp: Camp) => cotes[camp].combattant.name;
    const valide = (n: number | undefined) => (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 100 ? n : undefined);
    const des = { a: valide(saisis.a) ?? de(100), b: valide(saisis.b) ?? de(100) };
    const r = roundDeCombatSpirituel({ de: des.a, chances: cotes.a.chances }, { de: des.b, chances: cotes.b.chances });

    const cote = (camp: Camp) => `${nom(camp)} : ${LIBELLES_DE_RUNEQUEST[r[camp].niveau].toLowerCase()} (${deuxChiffres(des[camp])} contre ${r[camp].chances} %${cotes[camp].enMoitie ? ', réduite de moitié' : ''})`;
    const gagnant = r.issue === 'a' || r.issue === 'b' ? nom(r.issue) : undefined;
    const issue = `${cote('a')} · ${cote('b')} → ${gagnant ? `${gagnant} l’emporte` : LIBELLES_DES_ISSUES[r.issue]}`;
    const lignes: string[] = [];
    if (r.excedent > 0) lignes.push(`Au-delà de 100 % : ${r.excedent} retirés aux deux camps (p. 144).`);
    const zero: string[] = [];
    let fermee = false;
    let retraite = false;

    const toucherLesPM = (camp: Camp, perdus: number, prefixe = '') => {
        const res = retirerDesPM(cotes[camp].combattant.id, regle, perdus);
        if (!res) { lignes.push(`${prefixe}PM introuvables sur la fiche de ${nom(camp)} (${regle.pm}) : ${perdus} PM à retirer à la main.`); return; }
        lignes.push(`${prefixe}PM de ${nom(camp)} : ${res.avant} → ${res.apres}.`);
        if (res.apres === 0) {
            zero.push(`${nom(camp)} ${aZeroPointDeMagie(cotes[camp].corporel)}`);
            // § 316, D3 : l'esprit vaincu retient son vainqueur, s'il a un corps — l'élève proposé.
            if (!cotes[camp].corporel) {
                const autre = cotes[camp === 'a' ? 'b' : 'a'];
                useCombatSpirituelStore.getState().noterLeVaincu(cotes[camp].combattant.id, autre.corporel ? autre.combattant.id : undefined);
            }
            fermee = true;
            // L'esprit chassé ne revient qu'après un round visible (p. 370).
            if (camp === 'a') retraite = true;
        }
    };

    for (const f of r.frappes) {
        const formule = cotes[f.par].formule;
        if (!formule) { lignes.push(`${nom(f.par)} : dégâts introuvables (ni dégâts saisis, ni POU et CHA sur la fiche).`); continue; }
        const d = degatsSpirituels(formule, f.niveau, { armure: cotes[f.sur].armure, corporelle: cotes[f.sur].corporel }, de);
        lignes.push(`${nom(f.par)} frappe ${nom(f.sur)} — ${d.detail}.`, ...d.remarques);
        toucherLesPM(f.sur, d.pm);
        if (d.pv > 0) lignes.push(porterDesPV(cotes[f.sur].combattant.id, d.pv, de));
    }

    for (const camp of r.echecsCritiques) {
        const c = cotes[camp];
        for (const t of echecCritiqueSpirituel(de(100), { chaman: c.statut === 'chaman' }, de)) {
            lignes.push(`${nom(camp)}, échec critique — table p. 370, D100 ${deuxChiffres(t.de)} (${t.plage}) : ${t.texte}`);
            const effet = t.effet;
            if (!effet) continue;
            if (effet.genre === 'pm') {
                const n = lancerLEffet(effet.formule, de);
                toucherLesPM(camp, n, `${effet.formule} = ${n} : `);
            }
            else if (effet.genre === 'pv') {
                if (c.corporel) lignes.push(porterDesPV(c.combattant.id, lancerLEffet(effet.formule, de), de));
                else lignes.push(`${nom(camp)} n’a pas de corps : aucun point de vie à perdre.`);
            } else if (effet.genre === 'ses-propres-degats') {
                if (!c.formule) lignes.push(`${nom(camp)} : dégâts introuvables, rien à s’infliger.`);
                else {
                    const d = degatsSpirituels(c.formule, 'reussite', { armure: c.armure, corporelle: false }, de);
                    lignes.push(`${nom(camp)} s’inflige ${d.detail}.`);
                    toucherLesPM(camp, d.pm);
                }
            } else if (effet.genre === 'competence-moitie') {
                useCombatSpirituelStore.getState().marquerLaMoitie(c.combattant.id, round);
                lignes.push(`Combat spirituel de ${nom(camp)} réduit de moitié aux rounds ${round + 1} et ${round + 2}.`);
            } else if (effet.genre === 'fin-du-combat') {
                fermee = true;
                lignes.push('Le combat spirituel s’achève.');
            }
        }
    }

    if (paire.desengagement) {
        const camp = paire.desengagement;
        if (r.issue === camp) {
            fermee = true;
            retraite = true;
            lignes.push(`${nom(camp)} avait annoncé son désengagement et gagne l’opposition : la paire se défait (p. 370).`);
        } else {
            lignes.push(`${nom(camp)} avait annoncé son désengagement, mais ne gagne pas l’opposition : il reste engagé.`);
        }
    }

    // Les PM d'une égalité de critiques, ou d'un échec critique : `fermee` peut venir de plusieurs côtés.
    if (fermee) useCombatSpirituelStore.getState().fermer(paireId, round, retraite);
    else useCombatSpirituelStore.getState().marquerResolue(paireId, round);

    consigner(`Combat spirituel : ${nom('a')} ⟷ ${nom('b')}`, round, [issue, ...lignes, ...zero]);
    for (const z of zero) gmToast(z, 'warning');
    return { issue, gagnant, lignes, zero, fermee };
}

/**
 * **Se désengager par la Danse spirituelle** (p. 370) : un test réussi, à tout moment, sans
 * opposition ce round. Le désengagé ne peut être réengagé par cet esprit qu'après un round visible.
 */
export function danseSpirituelle(paireId: string, camp: Camp = 'b', saisi?: number, de: De = deDeLaTable): CompteRendu | null {
    const regle = regleDuCombatSpirituel();
    const paire = useCombatSpirituelStore.getState().paires[paireId];
    const round = useCombatStore.getState().round;
    if (!regle || !paire) return null;
    const c = combattantDe(camp === 'a' ? paire.attaquantId : paire.cibleId);
    if (!c) return null;
    const chances = Math.max(0, (regle.danse ? valeurDuChamp(valeursDuCombattant(c), regle.danse) : undefined) ?? 0);
    const d = typeof saisi === 'number' && saisi >= 1 && saisi <= 100 ? Math.trunc(saisi) : de(100);
    const niveau = niveauDeRuneQuest(degreDuDe(d, echelleDeRuneQuest(chances)));
    const reussie = niveau === 'reussite' || niveau === 'reussite-speciale' || niveau === 'reussite-critique';
    const issue = `${c.name} : Danse spirituelle, ${LIBELLES_DE_RUNEQUEST[niveau].toLowerCase()} (${deuxChiffres(d)} contre ${chances} %)`;
    const lignes = [reussie
        ? 'Il se désengage, sans opposition ce round (p. 370).'
        : 'Il reste engagé.'];
    if (reussie) useCombatSpirituelStore.getState().fermer(paireId, round, true);
    consigner('Combat spirituel : Danse spirituelle', round, [issue, ...lignes]);
    return { issue, gagnant: reussie ? c.name : undefined, lignes, zero: [], fermee: reussie };
}

/**
 * **Faire paraître un esprit** (Q1) et, si la meneuse le désigne, l'engager aussitôt.
 * `addCombatant` ne rend pas l'identifiant : on retrouve l'esprit parmi les nouveaux venus.
 */
export function faireParaitreUnEsprit(saisie: SaisieDEsprit, contreId?: string): { ok: true; id: string; raison?: string } | { ok: false; raison: string } {
    const regle = regleDuCombatSpirituel();
    if (!regle) return { ok: false, raison: 'Le pilote ne déclare pas le combat spirituel.' };
    const fabrique = fabriquerUnEsprit(regle, saisie);
    if (!fabrique.ok) return fabrique;
    const avant = new Set(useCombatStore.getState().combatants.map(c => c.id));
    useCombatStore.getState().addCombatant(fabrique.combattant);
    const esprit = useCombatStore.getState().combatants.find(c => !avant.has(c.id) && c.desincarne);
    if (!esprit) return { ok: false, raison: 'L’esprit n’a pas pu entrer au plateau.' };
    const round = useCombatStore.getState().round;
    let raison: string | undefined;
    if (contreId) {
        const e = useCombatSpirituelStore.getState().engager(esprit.id, contreId, round);
        if (!e.ok) raison = e.raison;
    }
    const cible = contreId ? combattantDe(contreId)?.name : undefined;
    consigner('Combat spirituel : un esprit paraît', round, [
        `${esprit.name} paraît : POU ${saisie.pou}, CHA ${saisie.cha}, Combat spirituel ${saisie.competence} %, ${saisie.pou} PM${cible && !raison ? ` — il engage ${cible}` : ''}.`,
    ]);
    return { ok: true, id: esprit.id, ...(raison ? { raison } : {}) };
}

// ---- Frapper un esprit avec une arme ou un sort, et le butin (§ 316) ---------------------------

export interface Frappe {
    ok: true;
    avant: number;
    apres: number;
    lignes: string[];
    /** Ce qui arrive à l'esprit tombé à 0 PM (p. 368). */
    zero: string[];
}

/**
 * **Frapper un esprit** — registre § 316, T2 (04/12/2026). Une arme enchantée ou un sort retire
 * `pm` aux PM de l'esprit, relus sur sa fiche à l'instant, par la même porte que le combat
 * spirituel. La résolution a lieu au RA de mêlée de l'attaquant, pas au RA 12 (p. 368). À 0 PM,
 * l'esprit bat en retraite : **toutes** ses paires se ferment, avec un round de retraite (David,
 * Q3), et il retient son vainqueur (D3). `pm` vient de `pmPerdusContreUnEsprit` : ni armure
 * spirituelle (Q4), ni PV.
 */
export function frapperUnEsprit(espritId: string, pm: number, motif: string, parId?: string): Frappe | { ok: false; raison: string } {
    const regle = regleDuCombatSpirituel();
    if (!regle) return { ok: false, raison: 'Le pilote ne déclare pas le combat spirituel.' };
    const esprit = combattantDe(espritId);
    if (!esprit) return { ok: false, raison: 'Cet esprit n’est plus au plateau.' };
    if (!esprit.desincarne) return { ok: false, raison: `${esprit.name} n’est pas un esprit : son coup se porte sur ses localisations.` };
    const perdus = Math.max(0, Math.trunc(Number.isFinite(pm) ? pm : 0));
    const round = useCombatStore.getState().round;
    const par = parId ? combattantDe(parId) : undefined;
    const res = retirerDesPM(espritId, regle, perdus);
    if (!res) return { ok: false, raison: `PM introuvables sur la fiche de ${esprit.name} (${regle.pm}) : ${perdus} PM à retirer à la main.` };
    const lignes = [motif.trim(), `PM de ${esprit.name} : ${res.avant} → ${res.apres}.`].filter(Boolean);
    const zero: string[] = [];
    if (res.apres === 0) {
        const s = useCombatSpirituelStore.getState();
        for (const p of Object.values(s.paires)) {
            if (p.attaquantId === espritId || p.cibleId === espritId) s.fermer(p.id, round, true);
        }
        s.noterLeVaincu(espritId, par && !par.desincarne ? par.id : undefined);
        zero.push(`${esprit.name} ${aZeroPointDeMagie(false)}`);
    }
    consigner(`Combat spirituel : ${par ? `${par.name} frappe` : 'on frappe'} ${esprit.name}`, round, [...lignes, ...zero], 'RA de l’attaquant');
    for (const z of zero) gmToast(z, 'warning');
    return { ok: true, avant: res.avant, apres: res.apres, lignes, zero };
}

/** Un esprit est vaincu s'il est noté comme tel, ou si ses PM sont à 0. */
export function estVaincu(c: Combatant, regle: RegleDuCombatSpirituel): boolean {
    if (!c.desincarne) return false;
    return !!useCombatSpirituelStore.getState().vaincus[c.id] || valeurDuChamp(valeursDuCombattant(c), regle.pm) === 0;
}

/** Les sorts que l'esprit connaît, lus sur sa fiche de plateau (pilote 2.5.0). */
export function sortsDeLEsprit(c: Combatant, regle: RegleDuCombatSpirituel): string[] {
    return regle.sorts ? lireLesSorts(valeursDuCombattant(c)[regle.sorts]) : [];
}

/**
 * **Apprendre un sort de l'esprit vaincu** — § 316, T2. « Un aventurier ayant vaincu un esprit
 * peut s'emparer de l'un des sorts de magie spirituelle de celui-ci (au choix du joueur) » (p. 368).
 * Un seul sort par esprit (D3). La ligne s'ajoute à la Magie spirituelle du vainqueur, sans rien
 * effacer ; la limite de magie spirituelle se rappelle, elle ne s'impose pas : la fiche range ses
 * sorts en texte libre.
 */
export function apprendreUnSort(espritId: string, vainqueurId: string, sort: string): { ok: true; lignes: string[] } | { ok: false; raison: string } {
    const regle = regleDuCombatSpirituel();
    if (!regle) return { ok: false, raison: 'Le pilote ne déclare pas le combat spirituel.' };
    if (!regle.sorts) return { ok: false, raison: 'Le pilote ne dit pas où ranger la magie spirituelle : réimporter le pilote 2.5.0.' };
    const esprit = combattantDe(espritId);
    if (!esprit?.desincarne) return { ok: false, raison: 'Cet esprit n’est plus au plateau.' };
    if (!estVaincu(esprit, regle)) return { ok: false, raison: `${esprit.name} n’est pas vaincu : il garde ses sorts tant qu’il a des PM.` };
    const deja = useCombatSpirituelStore.getState().vaincus[espritId]?.appris;
    if (deja) return { ok: false, raison: `${esprit.name} a déjà enseigné ${deja} : un seul sort par esprit vaincu (p. 368).` };
    const vainqueur = combattantDe(vainqueurId);
    if (!vainqueur || vainqueur.desincarne) return { ok: false, raison: 'Choisir le vainqueur parmi les êtres incarnés du plateau.' };
    const propre = sort.trim();
    if (!propre) return { ok: false, raison: 'Choisir le sort à apprendre.' };

    const valeurs = valeursDuCombattant(vainqueur);
    const ajout = ajouterUnSort(valeurs[regle.sorts], propre, esprit.name);
    ecrireLaFicheDuCombattant(vainqueur, { [regle.sorts]: ajout.texte });
    useCombatSpirituelStore.getState().noterLeSortAppris(espritId, propre, vainqueur.id);
    const lignes = [`${vainqueur.name} oblige ${esprit.name} à lui enseigner ${propre} (p. 368) : ajouté à sa Magie spirituelle.`];
    if (ajout.dejaConnu) lignes.push(`${vainqueur.name} connaissait déjà ${ajout.dejaConnu} : les deux lignes restent, à fusionner sur la fiche.`);
    const limite = regle.limite ? valeurDuChamp(valeurs, regle.limite) : undefined;
    if (limite !== undefined) lignes.push(`Limite de magie spirituelle de la fiche : ${limite} — à vérifier.`);
    consigner('Combat spirituel : un sort appris', useCombatStore.getState().round, lignes, 'après le combat');
    return { ok: true, lignes };
}
