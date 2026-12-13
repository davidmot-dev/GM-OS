import type { ClockMode, ClockTheme, TensionClock } from '../../../store/useClockStore';
import type { DisqueDesAspects, FamillesChoisies } from './migrationDeLHorloge';

/**
 * **Ce qui suit la campagne dans Clock-OS** — chantier « Clock-OS voyage avec la campagne », T1
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350).
 *
 * Jusqu'au 12/12/2026, Clock-OS rangeait tout dans un stockage local **commun à toutes les
 * campagnes** : changer de campagne gardait les jauges de la précédente, et les tablettes
 * recevaient les jauges publiques d'une autre partie. David, le 12/12 : « **Tout Clock-OS** »
 * suit la campagne — sauf la bibliothèque des calendriers, commune (« Bibliothèque commune ») :
 * un calendrier chargé sert dans toutes les campagnes, chacune garde celui qu'elle a choisi.
 *
 * Les lecteurs de Clock-OS (36 fichiers) lisent toujours **l'état ouvert**, celui de la campagne
 * ouverte. Les campagnes fermées sont rangées à côté, et l'échange se fait ici, sans magasin.
 */
export interface HorlogeDeLaCampagne {
    mode: ClockMode;
    theme: ClockTheme;
    /** L'heure, ou la date du monde : la date d'un calendrier fantastique s'y lit aussi. */
    timestamp: number;
    timerDuration: number;
    timerRemaining: number;
    timerIsRunning: boolean;
    timerLabel: string;
    activeCalendarId: string | null;
    tensions: TensionClock[];
    horlogeVueParLesJoueurs: boolean;
    minuteurVuParLesJoueurs: boolean;
    instruments: FamillesChoisies;
    disqueDesAspects: DisqueDesAspects;
    sonnerieDuMinuteur: boolean;
}

/** Les champs qui suivent la campagne, nommés une fois (l'extraction, la sauvegarde, l'archive). */
export const CHAMPS_DE_LA_CAMPAGNE = [
    'mode', 'theme', 'timestamp',
    'timerDuration', 'timerRemaining', 'timerIsRunning', 'timerLabel',
    'activeCalendarId', 'tensions',
    'horlogeVueParLesJoueurs', 'minuteurVuParLesJoueurs',
    'instruments', 'disqueDesAspects', 'sonnerieDuMinuteur',
] as const satisfies readonly (keyof HorlogeDeLaCampagne)[];

/**
 * **À qui appartient l'état ouvert, et où sont rangées les autres campagnes.**
 *
 * `campagneDeLHorloge` vaut `null` tant que l'état n'a pas de propriétaire : au premier lancement
 * après la mise à jour (l'état d'aujourd'hui attend la première campagne ouverte, décision Q2), ou
 * après la suppression de la campagne qui le détenait.
 */
export interface EtatRangeDesHorloges {
    campagneDeLHorloge: string | null;
    parCampagne: Record<string, HorlogeDeLaCampagne>;
}

/**
 * **L'état de départ d'une campagne** : celui de Clock-OS neuf. David, le 12/12 : « Les réglages
 * d'usine » — pour les campagnes qui n'étaient pas ouvertes au premier lancement comme pour les
 * campagnes neuves ; pas de copie des réglages d'une autre campagne.
 */
export function etatDUsine(maintenant: number = Date.now()): HorlogeDeLaCampagne {
    return {
        mode: 'realtime',
        theme: 'modern',
        timestamp: maintenant,
        timerDuration: 0,
        timerRemaining: 0,
        timerIsRunning: false,
        timerLabel: '',
        activeCalendarId: null,
        tensions: [],
        horlogeVueParLesJoueurs: true,
        minuteurVuParLesJoueurs: true,
        instruments: { horloge: null, minuteur: null },
        disqueDesAspects: 'heure',
        sonnerieDuMinuteur: true,
    };
}

/** L'état ouvert, réduit à ce qui suit la campagne. */
export function extraireLHorlogeDeLaCampagne(etat: HorlogeDeLaCampagne): HorlogeDeLaCampagne {
    const extraite = {} as Record<keyof HorlogeDeLaCampagne, unknown>;
    for (const champ of CHAMPS_DE_LA_CAMPAGNE) extraite[champ] = etat[champ];
    return extraite as unknown as HorlogeDeLaCampagne;
}

/**
 * **Changer de campagne** : ce que le magasin doit poser, en un seul `set`, ou `null` s'il n'y a
 * rien à faire.
 *
 * - La campagne quittée est rangée **minuteur en pause**, temps restant gardé (David, 12/12 : « Il
 *   se met en pause ») : il ne sonne pas pendant qu'on est ailleurs.
 * - La campagne ouverte reprend son état rangé, ou l'état d'usine si elle n'en a pas. Son entrée
 *   quitte le rangement : **l'état ouvert fait foi**, une seconde copie finirait par mentir.
 * - Rouvrir la campagne déjà ouverte ne fait rien : un rechargement repasse par elle.
 * - Aucune campagne ouverte (`null`) ne fait rien : l'état reste à sa campagne, il sera rangé à la
 *   prochaine ouverture d'une autre.
 * - Un état sans propriétaire revient à la campagne ouverte, tel quel (le minuteur qui tournait
 *   continue : on n'a quitté aucune campagne) — **sauf** si cette campagne a déjà un état rangé :
 *   un état sans propriétaire n'existe alors qu'après la suppression de sa campagne, il est à
 *   l'usine, et prendre sa place effacerait les horloges de la campagne qu'on ouvre.
 */
export function changerDeCampagne(
    etat: HorlogeDeLaCampagne & EtatRangeDesHorloges,
    nouvelle: string | null,
    maintenant: number = Date.now(),
): (Partial<HorlogeDeLaCampagne> & EtatRangeDesHorloges) | null {
    const ancienne = etat.campagneDeLHorloge;
    if (nouvelle === null || nouvelle === ancienne) return null;

    const { [nouvelle]: rangee, ...autres } = etat.parCampagne;

    if (ancienne === null) {
        if (!rangee) return { campagneDeLHorloge: nouvelle, parCampagne: etat.parCampagne };
        return { ...rangee, campagneDeLHorloge: nouvelle, parCampagne: autres };
    }

    const quittee: HorlogeDeLaCampagne = { ...extraireLHorlogeDeLaCampagne(etat), timerIsRunning: false };
    return {
        ...(rangee ?? etatDUsine(maintenant)),
        campagneDeLHorloge: nouvelle,
        parCampagne: { ...autres, [ancienne]: quittee },
    };
}

/**
 * **L'horloge d'une campagne**, où qu'elle soit : l'état ouvert si c'est elle qui l'a, sinon celle
 * qui est rangée, sinon rien. Lue par l'archive `.gmos` (T5) et par la purge (T6).
 */
export function horlogeDeLaCampagne(
    etat: HorlogeDeLaCampagne & EtatRangeDesHorloges, campagneId: string,
): HorlogeDeLaCampagne | undefined {
    return etat.campagneDeLHorloge === campagneId ? extraireLHorlogeDeLaCampagne(etat) : etat.parCampagne[campagneId];
}

/**
 * **Oublier une campagne supprimée** — T6 (§ 350, C11). Son horloge rangée part ; si c'est elle
 * qui tenait l'état ouvert, il repart à l'usine **sans propriétaire** : la prochaine campagne
 * ouverte le prendra (`changerDeCampagne`). Ce qui est commun (les calendriers) reste. `null` :
 * elle n'avait pas d'horloge, rien à écrire.
 */
export function oublierLaCampagne(
    etat: HorlogeDeLaCampagne & EtatRangeDesHorloges, campagneId: string, maintenant: number = Date.now(),
): Partial<HorlogeDeLaCampagne & EtatRangeDesHorloges> | null {
    const ouverte = etat.campagneDeLHorloge === campagneId;
    if (!ouverte && !(campagneId in etat.parCampagne)) return null;
    const { [campagneId]: _partie, ...parCampagne } = etat.parCampagne;
    return ouverte ? { ...etatDUsine(maintenant), campagneDeLHorloge: null, parCampagne } : { parCampagne };
}

/**
 * **L'horloge ouverte est-elle celle de cette campagne ?** — T7 (§ 350, C10). Oui pour son
 * propriétaire ; et, sans propriétaire (avant le premier échange, ou après la suppression de la
 * campagne qui la tenait), pour toute campagne : c'est elle qui la prendra en s'ouvrant.
 */
export function lHorlogeOuverteEstCelleDe(etat: EtatRangeDesHorloges, campagneId: string): boolean {
    return etat.campagneDeLHorloge === null || etat.campagneDeLHorloge === campagneId;
}

/**
 * **Les jauges d'une campagne**, où qu'elles soient — T7 (§ 350, C10), pour le bilan de clôture :
 * une clôture partie après un changement de campagne relève celles de SA campagne, pas celles de
 * l'horloge ouverte.
 */
export function jaugesDeLaCampagne<J>(
    etat: { tensions: J[]; campagneDeLHorloge: string | null; parCampagne: Record<string, { tensions: J[] }> },
    campagneId: string,
): J[] {
    if (campagneId in etat.parCampagne) return etat.parCampagne[campagneId].tensions;
    return etat.campagneDeLHorloge === null || etat.campagneDeLHorloge === campagneId ? etat.tensions : [];
}
