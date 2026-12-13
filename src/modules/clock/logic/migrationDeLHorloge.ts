/**
 * **L'horloge et le minuteur se séparent — la reprise des réglages enregistrés.**
 *
 * David, 07/12/2026 : « Je veux pouvoir afficher une horloge, un minuteur et des
 * jauges » — en même temps. Jusque-là, `mode` choisissait l'heure **ou** le
 * minuteur (`'timer'`), et `isClockProjected` décidait seul, pour tous les
 * écrans des joueurs, de l'horloge, du minuteur **et des jauges**. Désormais
 * chacun a sa visibilité : l'horloge, le minuteur, et chaque jauge par son
 * `vueParLesJoueurs` (chantier § 331, critère C16). David, même jour : « Oui » —
 * une jauge vue par les joueurs reste visible quand l'horloge est cachée.
 *
 * ⚠️ **La reprise ne révèle rien de ce qui était caché** :
 * - `mode: 'timer'` → l'heure en temps réel, **cachée** aux joueurs (ils ne la
 *   voyaient pas : le minuteur tenait sa place) ; le minuteur suit l'ancien
 *   interrupteur ;
 * - un ancien interrupteur éteint cache l'horloge et le minuteur, et **referme
 *   chaque jauge** (`vueParLesJoueurs: false`) : elle était cachée par lui, elle
 *   le reste par elle-même.
 *
 * Fonction pure, appelée par le `migrate` de `persist` (`useClockStore`), pour
 * pouvoir être essayée sans le magasin.
 */

import { estUneFamille, type FamilleDInstrument } from '../instruments/familles';
import { etatDUsine, type EtatRangeDesHorloges, type HorlogeDeLaCampagne } from './horlogeDeLaCampagne';

/**
 * 1 — 07/12/2026 : l'horloge et le minuteur se séparent (T3).
 * 2 — 07/12/2026 : le meneur peut choisir la famille de chaque instrument (T4).
 * 3 — 08/12/2026 : le disque des aspects de la roue de Rêve de Dragon (T6).
 * 4 — 12/12/2026 : Clock-OS par campagne (chantier § 350, T2) — l'état enregistré n'a pas encore
 *     de propriétaire, il revient à la première campagne ouverte (décision Q2 de David).
 */
export const VERSION_DE_L_HORLOGE = 4;

/** Le choix du meneur pour chaque instrument ; `null` = automatique, la famille du jeu. */
export interface FamillesChoisies {
    horloge: FamilleDInstrument | null;
    minuteur: FamilleDInstrument | null;
}

/**
 * **Un choix illisible vaut « automatique »** — une famille retirée, une valeur
 * écrite par une version plus récente, un champ abîmé. Il ne bloque jamais
 * l'ouverture de Clock-OS (C1) : on retombe sur la famille du jeu.
 */
export function famillesLisibles(valeur: unknown): FamillesChoisies {
    const v = valeur && typeof valeur === 'object' ? valeur as Record<string, unknown> : {};
    return {
        horloge: estUneFamille(v.horloge) ? v.horloge : null,
        minuteur: estUneFamille(v.minuteur) ? v.minuteur : null,
    };
}

/**
 * **Où le meneur pose le +4 du disque des aspects** — la roue draconique
 * imprimable (`Roue draconique imprimable.pdf`, dossier Rêve de Dragon du NAS) :
 * un disque qui tourne sur la roue des heures, le +4 sur une heure, et ses
 * lignes vers le −4, les deux +2 et les deux −2 (livre 2.3.1, p. 155).
 * David, 08/12/2026 : « Un choix, l'heure en cours d'office » — `'heure'` suit
 * l'alidade, un nombre de 0 à 11 fixe le +4 sur cette heure, `'aucun'` retire
 * le disque.
 */
export type DisqueDesAspects = 'heure' | 'aucun' | number;

/** Un réglage illisible revient au défaut, l'heure en cours. */
export function disqueLisible(valeur: unknown): DisqueDesAspects {
    if (valeur === 'aucun') return 'aucun';
    if (typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= 0 && valeur < 12) return valeur;
    return 'heure';
}

const MODES_DE_L_HEURE = ['realtime', 'static', 'fantasy'] as const;

type Enregistre = Record<string, unknown>;

export function migrerLHorloge(enregistre: unknown, version: number): Enregistre {
    const etat: Enregistre = enregistre && typeof enregistre === 'object' ? { ...(enregistre as Enregistre) } : {};
    if (version < 1) reprendreLaVersion0(etat);
    /* Version 2 : aucun choix enregistré avant elle — tout reste automatique ; un choix abîmé aussi. */
    etat.instruments = famillesLisibles(etat.instruments);
    /* Version 3 : pas de disque avant elle — il suit l'heure en cours. */
    etat.disqueDesAspects = disqueLisible(etat.disqueDesAspects);
    /* Version 4 : ni propriétaire ni rangement avant elle ; un rangement abîmé se relit. */
    Object.assign(etat, rangementLisible(etat));
    return etat;
}

/**
 * **Le rangement des campagnes, relu sans confiance** (§ 350, T2). Un propriétaire qui n'est pas
 * une chaîne vaut « aucun » ; une entrée qui n'est pas un objet est écartée ; une entrée incomplète
 * ou abîmée est complétée à l'usine, champ par champ — rien de ce qui se lit n'est jeté, et rien
 * ne fait tomber l'ouverture de Clock-OS.
 */
export function rangementLisible(etat: Enregistre): EtatRangeDesHorloges {
    const campagneDeLHorloge = typeof etat.campagneDeLHorloge === 'string' ? etat.campagneDeLHorloge : null;
    const brut = etat.parCampagne && typeof etat.parCampagne === 'object' && !Array.isArray(etat.parCampagne)
        ? etat.parCampagne as Record<string, unknown> : {};
    const parCampagne: Record<string, HorlogeDeLaCampagne> = {};
    for (const [id, entree] of Object.entries(brut)) {
        if (!entree || typeof entree !== 'object' || Array.isArray(entree)) continue;
        parCampagne[id] = horlogeLisible(entree as Enregistre);
    }
    return { campagneDeLHorloge, parCampagne };
}

/** Une horloge de campagne relue : complétée à l'usine, chaque champ douteux remis droit. Lue aussi par la restauration d'une sauvegarde (§ 350, T4). */
export function horlogeLisible(entree: Enregistre): HorlogeDeLaCampagne {
    const usine = etatDUsine();
    return {
        ...usine,
        ...(entree as Partial<HorlogeDeLaCampagne>),
        mode: (MODES_DE_L_HEURE as readonly unknown[]).includes(entree.mode) ? entree.mode as HorlogeDeLaCampagne['mode'] : usine.mode,
        timestamp: typeof entree.timestamp === 'number' && Number.isFinite(entree.timestamp) ? entree.timestamp : usine.timestamp,
        tensions: Array.isArray(entree.tensions) ? entree.tensions as HorlogeDeLaCampagne['tensions'] : [],
        instruments: famillesLisibles(entree.instruments),
        disqueDesAspects: disqueLisible(entree.disqueDesAspects),
    };
}

function reprendreLaVersion0(etat: Enregistre): void {
    /* Absent = projetée : c'était le défaut du magasin avant cette version. */
    const projetee = etat.isClockProjected !== false;
    const ancienMode = etat.mode;
    const minuteurALaPlace = ancienMode === 'timer';

    etat.mode = (MODES_DE_L_HEURE as readonly unknown[]).includes(ancienMode) ? ancienMode : 'realtime';
    etat.horlogeVueParLesJoueurs = projetee && !minuteurALaPlace;
    etat.minuteurVuParLesJoueurs = projetee;
    if (!projetee && Array.isArray(etat.tensions)) {
        etat.tensions = etat.tensions.map(jauge =>
            jauge && typeof jauge === 'object' ? { ...jauge, vueParLesJoueurs: false } : jauge);
    }
    delete etat.isClockProjected;
}
