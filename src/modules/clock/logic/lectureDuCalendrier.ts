import type { FantasyCalendar, FantasyDate } from '../../../store/useClockStore';
import { heureNommee, mentionDeLaFete, type CalendrierDatable } from './formeDuCalendrier';
import { heuresParTour } from '../instruments/lectures';

/**
 * **La date du monde, déjà lue** — ce qu'un écran de joueur montre du calendrier du jeu.
 *
 * *Demandé par David le 13/12/2026* (« Spécifie le chantier du calendrier sur la tablette »,
 * registre § 351, sur le constat du § 1 bis du 08/12). Le cadran calculait la date avec le
 * calendrier **de l'appareil qui l'affiche** : une tablette n'en a pas, elle lisait l'horodatage
 * comme une date réelle et la roue de Rêve de Dragon portait des chiffres. Le Player Hub
 * d'Electron gardait le calendrier de son ouverture.
 *
 * ⭐ **Le meneur calcule, les écrans montrent** (décision de David du 13/12 : « La date
 * calculée ») : cette lecture part, **jamais le calendrier** — les descriptions des fêtes ne
 * quittent pas son poste. Elle porte **tout ce que le meneur voit** (« Tout, comme le meneur ») :
 * jour de la semaine, date, fête du jour et nom de l'heure.
 *
 * Un objet simple, sans fonction ni date JavaScript : il traverse le réseau et le pont entre
 * fenêtres tel quel.
 */
export interface LectureDuCalendrier {
    /** La ligne de date, telle que le cadran l'écrit : « 14 Vaisseau 1 · Le Faucon ». */
    ligne: string;
    h: number;
    m: number;
    s: number;
    /** L'heure en deux chiffres ; une heure nommée se compte par son rang (le Faucon : 03). */
    hh: string;
    /** Rêve de Dragon : 120. Une heure qui n'en déclare pas en fait 60. */
    minutesParHeure: number;
    /** Combien d'heures pour un tour de cadran (`heuresParTour`). */
    heuresParTour: number;
    /** Seulement si le calendrier nomme **chacune** de ses heures (`heureNommee` le vérifie). */
    nomsDesHeures?: string[];
}

const deuxChiffres = (n: number) => String(n).padStart(2, '0');

/**
 * **Lire une date fantastique avec son calendrier.** La seule mise en forme de la ligne de date :
 * le cadran du meneur l'emploie aussi (T2), pour que la tablette écrive exactement la même chose.
 *
 * Rend `null` si le mois de la date n'existe pas dans le calendrier.
 */
export function lectureDuCalendrier(calendrier: CalendrierDatable, date: FantasyDate): LectureDuCalendrier | null {
    const mois = calendrier.months?.[date.monthIndex];
    if (!mois) return null;
    const nomDuMois = mois.displayName || mois.name;

    let ligne = mois.isIntercalary ? `${nomDuMois} ${date.year}` : `${date.day} ${nomDuMois} ${date.year}`;
    /* Un jour hors calendrier n'a AUCUN jour de semaine : le calcul rend alors `undefined`. */
    if (date.dayOfWeek) ligne = `${date.dayOfWeek} ${ligne}`;
    /* La fête qualifie la date, elle ne la remplace pas (David, 15/09/2026). */
    const fete = mentionDeLaFete(date.fete ?? null);
    if (fete) ligne = `${ligne} — ${fete}`;
    /* Rêve de Dragon (24/10/2026) : l'heure se dit par son nom, « le Faucon ». */
    const nommee = heureNommee(calendrier, date.hour);
    if (nommee) ligne = `${ligne} · ${nommee.nom}`;

    return {
        ligne,
        h: date.hour, m: date.minute, s: date.second,
        hh: deuxChiffres(nommee ? nommee.rang : date.hour),
        minutesParHeure: calendrier.minutesPerHour && calendrier.minutesPerHour > 0 ? calendrier.minutesPerHour : 60,
        heuresParTour: heuresParTour(calendrier.hoursPerDay),
        ...(heureNommee(calendrier, 0) ? { nomsDesHeures: [...calendrier.nomsDesHeures!] } : {}),
    };
}

/** Ce qu'il faut savoir de Clock-OS pour lire sa date aux joueurs. */
export interface HorlogeAuCalendrier {
    mode: 'realtime' | 'static' | 'fantasy';
    horlogeVueParLesJoueurs: boolean;
    activeCalendarId: string | null;
    calendars: Record<string, FantasyCalendar>;
    getFantasyDate: () => FantasyDate | null;
}

/**
 * **La lecture qui part aux écrans des joueurs**, ou `null`.
 *
 * ⛔ **Le caviardage se fait à la source**, comme pour l'Écran de table (`tempsPourLaTable`) :
 * horloge cachée aux joueurs, rien ne part. `null` aussi hors mode fantastique, sans calendrier
 * choisi ou sans date — et `null` **remplace** une lecture déjà reçue : un écran qui garderait la
 * précédente montrerait une date que le meneur a quittée.
 */
export function lectureDuCalendrierPourLesJoueurs(horloge: HorlogeAuCalendrier): LectureDuCalendrier | null {
    if (!horloge.horlogeVueParLesJoueurs || horloge.mode !== 'fantasy' || !horloge.activeCalendarId) return null;
    const calendrier = horloge.calendars?.[horloge.activeCalendarId];
    if (!calendrier) return null;
    const date = horloge.getFantasyDate();
    return date ? lectureDuCalendrier(calendrier, date) : null;
}

const nombreFini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * **Une lecture reçue est-elle lisible ?** Le contrôle à l'arrivée sur une tablette ou au Player
 * Hub (`lectureDuHub`, § 351, T3). Les minutes par heure et les heures par tour divisent l'angle
 * des aiguilles : zéro ou un nombre négatif sont refusés.
 */
export function estUneLectureDuCalendrier(v: unknown): v is LectureDuCalendrier {
    if (typeof v !== 'object' || v === null) return false;
    const l = v as Record<string, unknown>;
    return typeof l.ligne === 'string' && typeof l.hh === 'string'
        && nombreFini(l.h) && nombreFini(l.m) && nombreFini(l.s)
        && nombreFini(l.minutesParHeure) && l.minutesParHeure > 0
        && nombreFini(l.heuresParTour) && l.heuresParTour > 0
        && (l.nomsDesHeures === undefined || (Array.isArray(l.nomsDesHeures) && l.nomsDesHeures.every(n => typeof n === 'string')));
}
