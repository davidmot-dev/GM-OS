import type { FantasyCalendar } from '../../../store/useClockStore';
import { CHAMPS_DE_LA_CAMPAGNE, horlogeDeLaCampagne, type EtatRangeDesHorloges, type HorlogeDeLaCampagne } from './horlogeDeLaCampagne';
import { horlogeLisible } from './migrationDeLHorloge';
import { calendrierLisible } from './sauvegardeDeLHorloge';
import { departDeLaJauge, sensDe } from './sensDeLaJauge';

/**
 * **Les horloges d'une campagne dans l'archive `.gmos`** — T5 du chantier « Clock-OS voyage avec la
 * campagne » (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350).
 *
 * L'archive emporte l'horloge **de cette campagne** : l'état ouvert si c'est elle qui est ouverte,
 * sinon celle qui est rangée. Et la définition du calendrier qu'elle a choisi — pas toute la
 * bibliothèque, commune à toutes les campagnes (David, 12/12 : « Bibliothèque commune »), qui
 * reçoit ce calendrier à l'import s'il lui manque.
 *
 * L'horloge ne porte aucun identifiant de la campagne : une copie (`clonerLaCampagne`) l'emporte
 * telle quelle, et l'import la range sous l'identifiant que porte l'archive — le nouveau, pour
 * une copie.
 */
export interface HorlogesDeLArchive {
    horloges?: HorlogeDeLaCampagne;
    calendrierChoisi?: FantasyCalendar;
}

type EtatDeLHorloge = HorlogeDeLaCampagne & EtatRangeDesHorloges & { calendars: Record<string, FantasyCalendar> };

export function horlogesAEmporter(etat: EtatDeLHorloge, campagneId: string): HorlogesDeLArchive {
    const sienne = horlogeDeLaCampagne(etat, campagneId);
    if (!sienne) return {};
    /* Un minuteur qui tourne dans un fichier n'a pas de sens : il part arrêté, comme une campagne
       qu'on quitte (David, 12/12 : « Il se met en pause »). */
    const horloges = { ...sienne, timerIsRunning: false };
    const calendrier = horloges.activeCalendarId ? etat.calendars[horloges.activeCalendarId] : undefined;
    return { horloges, ...(calendrier ? { calendrierChoisi: calendrier } : {}) };
}

/**
 * Ce que l'import écrit dans Clock-OS, ou `null` pour ne rien écrire — une archive d'avant ce
 * chantier, ou une horloge illisible : la campagne démarrera alors aux réglages d'usine (C5).
 *
 * - La campagne importée est celle qui est ouverte (« Remplacer ») : l'état ouvert est remplacé.
 * - Sinon, l'horloge est rangée sous la campagne importée.
 * - Le calendrier choisi entre dans la bibliothèque s'il n'y est pas ; un calendrier du même
 *   identifiant déjà présent n'est pas écrasé — c'est celui de David.
 */
export function horlogesApresImport(
    etat: EtatDeLHorloge, campagneId: string, archive: { horloges?: unknown; calendrierChoisi?: unknown },
): Partial<EtatDeLHorloge> | null {
    const lue = archive.horloges;
    if (!lue || typeof lue !== 'object' || Array.isArray(lue)) return null;
    const horloge = horlogeLisible(lue as Record<string, unknown>);

    const calendrier = calendrierLisible(archive.calendrierChoisi);
    const calendars = calendrier && !etat.calendars[calendrier.id]
        ? { calendars: { ...etat.calendars, [calendrier.id]: calendrier } } : {};

    if (etat.campagneDeLHorloge === campagneId) {
        const ouverte: Partial<HorlogeDeLaCampagne> = {};
        for (const champ of CHAMPS_DE_LA_CAMPAGNE) (ouverte as Record<string, unknown>)[champ] = horloge[champ];
        return { ...ouverte, ...calendars };
    }
    return { parCampagne: { ...etat.parCampagne, [campagneId]: horloge }, ...calendars };
}

/**
 * **L'horloge d'une partie qu'on recommence** (« Rejouer la campagne », `effacerLeParcours`).
 * David, 13/12/2026 : « Jauges remises au départ » — la même règle que les réserves de table.
 * Les jauges préparées restent (nom, taille, forme, sens, rappel) et chacune revient à son
 * départ : vide, ou pleine pour un consommable ; son rappel est réarmé. Le minuteur est remis à
 * sa durée, arrêté. L'heure, le calendrier choisi et les réglages restent.
 */
export function horlogeAuDepart(horloge: HorlogeDeLaCampagne): HorlogeDeLaCampagne {
    return {
        ...horloge,
        tensions: horloge.tensions.filter(jauge => jauge && typeof jauge === 'object').map(jauge => ({
            ...jauge,
            filledSegments: departDeLaJauge(sensDe(jauge), jauge.totalSegments),
            ...(jauge.rappel ? { rappel: { texte: jauge.rappel.texte } } : {}),
        })),
        timerRemaining: horloge.timerDuration,
        timerIsRunning: false,
    };
}
