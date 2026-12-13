import type { FantasyCalendar } from '../../../store/useClockStore';
import { extraireLHorlogeDeLaCampagne, type EtatRangeDesHorloges, type HorlogeDeLaCampagne } from './horlogeDeLaCampagne';
import { horlogeLisible, rangementLisible } from './migrationDeLHorloge';
import { leCalendrierEstFautif, type CalendrierDatable } from './formeDuCalendrier';

/**
 * **Tout Clock-OS dans la sauvegarde** — T4 du chantier « Clock-OS voyage avec la campagne »
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350).
 *
 * Jusqu'au 13/12/2026, la sauvegarde complète et l'automatique (`construireLaSauvegarde`, une
 * seule construction pour les deux) ne portaient de Clock-OS que **l'heure**. Les jauges et les
 * calendriers ne vivaient que dans le stockage local d'une application qui a déjà perdu ses
 * données deux fois.
 *
 * Format 2 : l'état ouvert, son propriétaire, les campagnes rangées et la bibliothèque des
 * calendriers. L'heure reste à la racine : un GM-OS d'avant qui relirait cette sauvegarde y
 * retrouve ce qu'il savait lire.
 */
export interface HorlogesDeLaSauvegarde extends EtatRangeDesHorloges {
    format: 2;
    timestamp: number;
    ouverte: HorlogeDeLaCampagne;
    calendars: Record<string, FantasyCalendar>;
}

type EtatDeLHorloge = HorlogeDeLaCampagne & EtatRangeDesHorloges & { calendars: Record<string, FantasyCalendar> };

export type RestaurationDeLHorloge = Partial<HorlogeDeLaCampagne & EtatRangeDesHorloges & { calendars: Record<string, FantasyCalendar> }>;

export function horlogesDeLaSauvegarde(etat: EtatDeLHorloge): HorlogesDeLaSauvegarde {
    return {
        format: 2,
        timestamp: etat.timestamp,
        ouverte: extraireLHorlogeDeLaCampagne(etat),
        campagneDeLHorloge: etat.campagneDeLHorloge,
        parCampagne: etat.parCampagne,
        calendars: etat.calendars,
    };
}

const estUnObjet = (valeur: unknown): valeur is Record<string, unknown> =>
    !!valeur && typeof valeur === 'object' && !Array.isArray(valeur);

const aDesJauges = (ouverte: { tensions: unknown[] }, rangees: Record<string, unknown>) =>
    ouverte.tensions.length > 0 || Object.keys(rangees).length > 0;

/**
 * Ce que la restauration écrit dans Clock-OS, ou `null` pour ne rien écrire.
 *
 * - **Une sauvegarde d'avant** (l'heure seule) ne rend que l'heure : elle ne connaît pas les
 *   jauges, elle n'a pas à les effacer (C7). C'était déjà ce qu'elle faisait.
 * - ⛔ **Une sauvegarde vide ne vide jamais un Clock-OS plein** — la leçon payée par Music-OS et
 *   `SessionBackupManager` : une sauvegarde prise avant la relecture du magasin porterait l'état
 *   de départ, et l'appliquer effacerait les jauges du meneur sans un mot. Elle ne rend alors que
 *   l'heure.
 * - **La bibliothèque des calendriers s'enrichit**, elle ne se remplace pas : elle est commune à
 *   toutes les campagnes (David, 12/12 : « Bibliothèque commune »). Un calendrier fautif (sans
 *   mois, année de longueur nulle) ne revient pas : il figerait l'horloge.
 */
export function restaurationDeLHorloge(lu: unknown, actuel: EtatDeLHorloge): RestaurationDeLHorloge | null {
    if (!estUnObjet(lu)) return null;
    const heure = typeof lu.timestamp === 'number' && Number.isFinite(lu.timestamp) ? { timestamp: lu.timestamp } : null;
    if (lu.format !== 2 || !estUnObjet(lu.ouverte)) return heure;

    const ouverte = horlogeLisible(lu.ouverte);
    const rangement = rangementLisible(lu);
    if (!aDesJauges(ouverte, rangement.parCampagne) && aDesJauges(actuel, actuel.parCampagne)) return heure;

    return {
        ...ouverte,
        ...rangement,
        calendars: { ...actuel.calendars, ...calendriersLisibles(lu.calendars) },
    };
}

function calendriersLisibles(valeur: unknown): Record<string, FantasyCalendar> {
    if (!estUnObjet(valeur)) return {};
    const lisibles: Record<string, FantasyCalendar> = {};
    for (const [id, calendrier] of Object.entries(valeur)) {
        const lisible = calendrierLisible(calendrier);
        if (lisible) lisibles[id] = lisible;
    }
    return lisibles;
}

/**
 * Un calendrier venu d'ailleurs (sauvegarde, archive `.gmos`), ou `null`. ⛔ Un calendrier fautif
 * (sans mois, année de longueur nulle) est refusé : il figerait l'horloge en cherchant l'année.
 */
export function calendrierLisible(calendrier: unknown): FantasyCalendar | null {
    if (!estUnObjet(calendrier) || typeof calendrier.id !== 'string' || !Array.isArray(calendrier.months)) return null;
    try {
        return leCalendrierEstFautif(calendrier as unknown as CalendrierDatable) ? null : calendrier as unknown as FantasyCalendar;
    } catch {
        return null;
    }
}
