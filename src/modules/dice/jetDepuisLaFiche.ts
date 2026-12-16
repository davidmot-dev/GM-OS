import { DiceEngine, type RollResult, type ModificateurDeSauvegarde } from './DiceEngine';
import { sansCritiqueDeBase } from './systemes/symbaroumRegles';
import { baisseDuSeuilParLaConstitution, lamesDeLaFiche, lancerMalefices, type RegleDeMalefices } from './systemes/malefices';
import { estUneSauvegarde, decrireLeJetDuPilote } from './lectureDuPilote';
import { deCourant, ecrireLeDe, ressourcesDUsure } from './ressourcesDUsure';
import { CLE_CTHULHU_HACK, memoriserTestCH, modificateursCH, type RegleCthulhuHack } from './systemes/cthulhuHack';

/**
 * **Un jet demandé depuis la fiche d'un joueur, résolu chez le meneur** —
 * Cthulhu Hack, 2026-09-30.
 *
 * La tablette dit **ce qu'elle veut lancer** — « ma Sauvegarde de Force, à
 * l'avantage », « ma Torche » — et rien d'autre : ni la valeur, ni le dé, ni le
 * résultat. C'est ici, chez le meneur, qu'on lit la fiche **qu'il détient**,
 * qu'on lance, et qu'on dit quel dé la ressource devient. *La vérité reste
 * chez le meneur ; la tablette demande.* Même parti que les dés échelonnés, qui
 * voyagent en lettres et jamais en faces.
 *
 * Rend `null` pour toute demande que la fiche ne soutient pas — un champ qui
 * n'est pas une Sauvegarde du jeu, une ressource épuisée, une valeur illisible :
 * **on ne lance jamais un dé inventé.**
 */
export interface DemandeDeJetDeFiche {
    playerId: string;
    characterId: string;
    genre: 'sauvegarde' | 'ressource';
    /** Le champ de la fiche : la caractéristique, ou la ressource. */
    champ: string;
    modificateur?: ModificateurDeSauvegarde;
    /** La demande du meneur à laquelle cette Sauvegarde répond (T4, 11/11). */
    demandeId?: string;
}

export interface JetDeFicheResolu {
    resultat: RollResult;
    titre: string;
    /** Ce que la fiche doit devenir — une ressource qui a descendu. */
    ecrire?: { champ: string; valeur: string };
    suiviCH?: Record<string,unknown>;
}

interface PersonnageLu {
    name: string;
    sheetData?: Record<string, unknown>;
}

interface PiloteLu {
    dice?: { engine?: string; defaultDice?: string };
    jet?: {
        cthulhuHack?: RegleCthulhuHack;
        symbaroum?: unknown;
        malefices?: RegleDeMalefices;
        sens?: string;
        reserve?: { max?: number; faces?: number };
        desEchelonnes?: unknown;
        seuil?: { sectionId: string; sectionsSupplementaires?: string[]; motif?: string }[];
    };
    desDUsure?: { fieldId: string; label: string; plafond?: number }[];
    combat?: { statsToTrack?: { fieldId: string; label: string; isMainHP?: boolean; isResource?: boolean }[] };
}

interface GabaritLu {
    sections: { id: string; fields: { id: string; label: string }[] }[];
}

const DIT: Record<ModificateurDeSauvegarde, string> = { aucun: '', avantage: ' · avantage', desavantage: ' · désavantage' };

/** Les caractéristiques qu'une Sauvegarde peut viser : les champs des sections du seuil. */
export function caracteristiquesDeSauvegarde(pilote: PiloteLu | null | undefined, gabarit: GabaritLu | null | undefined) {
    if (!pilote || !gabarit || !estUneSauvegarde(decrireLeJetDuPilote(pilote))) return [];
    /*
      **Le motif de la composante** (Symbaroum, 2026-10-23) : la Défense se jette
      depuis les valeurs secondaires, pas l'Endurance ni le Seuil de Corruption.
      Sans lui, une section supplémentaire offrait tous ses champs.
    */
    const motifs = new Map<string, (RegExp | null)[]>();
    for (const c of pilote.jet?.seuil ?? []) {
        let motif: RegExp | null = null;
        try { motif = c.motif ? new RegExp(c.motif) : null; } catch { motif = null; }
        for (const id of [c.sectionId, ...(c.sectionsSupplementaires ?? [])]) motifs.set(id, [...(motifs.get(id) ?? []), motif]);
    }
    return gabarit.sections
        .filter(s => motifs.has(s.id))
        .flatMap(s => s.fields
            .filter(f => motifs.get(s.id)!.some(m => !m || m.test(f.id)))
            .map(f => ({ fieldId: f.id, label: f.label })));
}

export function resoudreLeJetDeFiche(
    demande: DemandeDeJetDeFiche,
    personnage: PersonnageLu,
    pilote: PiloteLu | null | undefined,
    gabarit: GabaritLu | null | undefined,
): JetDeFicheResolu | null {
    const fiche = personnage.sheetData ?? {};
    const ch = pilote?.jet?.cthulhuHack ? modificateursCH(pilote.jet.cthulhuHack, fiche, demande.genre === 'sauvegarde' ? demande.champ : undefined) : undefined;
    if (ch?.indisponible) return null;

    if (demande.genre === 'sauvegarde') {
        const caracteristique = caracteristiquesDeSauvegarde(pilote, gabarit).find(c => c.fieldId === demande.champ);
        if (!caracteristique) return null;
        const valeur = Number(fiche[demande.champ]) - (ch?.malus ?? 0);
        if (!Number.isFinite(valeur)) return null;
        /*
          Maléfices (2026-12-09) : le d20 juge la réussite particulière et les lames de la
          Chance et de la Mort lues sur la fiche (p. 224). Le jeu n'a ni avantage ni
          désavantage : la demande est lancée telle quelle, sous la capacité.
          Depuis le 16/12, le pilote de Maléfices n'est plus une Sauvegarde : sa tablette
          offre le panneau de jet. Seul un pilote qui nomme le moteur `sauvegarde` passe ici.
        */
        if (pilote?.jet?.malefices) {
            // Pilote 2.1.0 : les Aptitudes physiques baissées par la Constitution (p. 230).
            const seuil = valeur - baisseDuSeuilParLaConstitution(pilote.jet.malefices, demande.champ, fiche);
            const resultat = lancerMalefices(seuil, () => DiceEngine.roll(20), lamesDeLaFiche(pilote.jet.malefices, fiche));
            return { resultat, titre: `${personnage.name} — ${caracteristique.label}` };
        }
        const modificateur = ch?.desavantage ? (demande.modificateur === 'avantage' ? 'aucun' : 'desavantage') : demande.modificateur ?? 'aucun';
        // Le d20 de Symbaroum n'a pas de critique de base (S8) : la mention du moteur s'efface.
        const lance = DiceEngine.rollSauvegarde(valeur, modificateur);
        const resultat = pilote?.jet?.symbaroum ? sansCritiqueDeBase(lance) : lance;
        return {
            resultat,
            ...(pilote?.jet?.cthulhuHack ? {suiviCH:{[CLE_CTHULHU_HACK]:memoriserTestCH(fiche,{id:crypto.randomUUID(),champ:demande.champ,genre:'sauvegarde',seuil:valeur,modificateur,desavantagePresent:!!ch?.desavantage||demande.modificateur==='desavantage',reussi:resultat.tagSuccess===true})[CLE_CTHULHU_HACK]}}:{}),
            titre: `${personnage.name} — Sauvegarde de ${caracteristique.label}${DIT[modificateur]}`,
        };
    }

    const ressource = ressourcesDUsure(pilote, fiche).find(r => r.fieldId === demande.champ);
    if (!ressource) return null;
    const de = deCourant(fiche[demande.champ]);
    if (typeof de !== 'number') return null;
    const modificateur = ch?.desavantage ? (demande.modificateur === 'avantage' ? 'aucun' : 'desavantage') : demande.modificateur ?? 'aucun';
    const resultat = DiceEngine.rollUsure(de, modificateur);
    const apres = resultat.usure!.apres;
    return {
        resultat,
        ...(pilote?.jet?.cthulhuHack ? {suiviCH:{[CLE_CTHULHU_HACK]:memoriserTestCH(fiche,{id:crypto.randomUUID(),champ:demande.champ,genre:'ressource',seuil:de,modificateur,desavantagePresent:!!ch?.desavantage||demande.modificateur==='desavantage',reussi:apres===de})[CLE_CTHULHU_HACK]}}:{}),
        titre: `${personnage.name} — ${ressource.label} d${de}`,
        ...(apres !== de ? { ecrire: { champ: demande.champ, valeur: ecrireLeDe(apres) } } : {}),
    };
}
