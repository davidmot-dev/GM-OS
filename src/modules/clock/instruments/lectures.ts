/**
 * **Ce que les dessins de Clock-OS reçoivent** — chantier § 331, T5.
 *
 * Les cadrans par famille ne calculent rien : `ClockVisualizer` lit l'heure (temps
 * réel, figée ou calendrier du jeu) et le minuteur, et leur passe ces lectures.
 * *Le dessin ne change jamais la valeur* : il ne lit pas le magasin, il ne
 * l'écrit pas, et son animation ne fait pas avancer le temps.
 *
 * Fonctions pures, essayées dans `lectures.test.ts`.
 */

export interface LectureDeLHeure {
    /** Heure, minute, seconde du jour, calendrier du jeu compris. */
    h: number;
    m: number;
    s: number;
    /** 60, sauf calendrier du jeu (Rêve de Dragon : 120). */
    minutesParHeure: number;
    /** Combien d'heures fait un tour de l'aiguille : 12, ou le nombre d'heures du calendrier. */
    heuresParTour: number;
    /** L'heure écrite : « 21 », ou le rang d'une heure nommée. */
    hh: string;
    mm: string;
    ss: string;
    /** La date telle qu'elle se lit, fête et heure nommée comprises. */
    date: string;
}

export interface LectureDuMinuteur {
    restant: number;
    duree: number;
    enMarche: boolean;
    libelle: string;
    /** Ce qu'il reste, de 1 (plein) à 0 (fini). */
    fraction: number;
    /** Arrivé à zéro après avoir été réglé. */
    epuise: boolean;
    /** Proche de la fin ou fini : l'instrument le dit par une icône et un contour, pas par la couleur seule (C11). */
    alarme: boolean;
}

/**
 * **Combien d'heures pour un tour de cadran.** Une journée de 24 heures se lit
 * sur 12, comme toute montre ; un calendrier de jeu garde son compte — douze
 * heures draconiques font un tour, et une journée de 20 heures se lit sur 10.
 * *Un cadran ne suppose jamais 24 heures* (C9).
 */
export function heuresParTour(heuresParJour: number | undefined): number {
    const n = heuresParJour && heuresParJour > 0 ? Math.round(heuresParJour) : 24;
    return n > 12 && n % 2 === 0 ? n / 2 : n;
}

/** Les angles des aiguilles, en degrés depuis midi, sens horaire. */
export function anglesDesAiguilles(l: Pick<LectureDeLHeure, 'h' | 'm' | 's' | 'minutesParHeure' | 'heuresParTour'>) {
    const minutes = l.m + l.s / 60;
    return {
        heures: (((l.h % l.heuresParTour) + minutes / l.minutesParHeure) / l.heuresParTour) * 360,
        minutes: (minutes / l.minutesParHeure) * 360,
        secondes: l.s * 6,
    };
}

/**
 * **Quand le minuteur crie.** À zéro, ou dans son dernier dixième — jamais
 * moins de dix secondes, la limite d'urgence que le minuteur historique
 * appliquait déjà. Un minuteur jamais réglé ne crie pas : `00:00` au repos n'est
 * pas une fin (`minuteurAuRepos.test.tsx`).
 */
export function lireLeMinuteur(m: { restant: number; duree: number; enMarche: boolean; libelle: string }): LectureDuMinuteur {
    const restant = Math.max(0, Math.round(m.restant));
    const duree = Math.max(0, Math.round(m.duree));
    const configure = duree > 0;
    const epuise = configure && restant === 0;
    const seuil = Math.max(10, Math.ceil(duree * 0.1));
    return {
        restant, duree, enMarche: m.enMarche, libelle: m.libelle,
        fraction: configure ? Math.min(1, restant / duree) : 0,
        epuise,
        alarme: configure && (epuise || restant <= seuil),
    };
}

const deux = (n: number) => String(n).padStart(2, '0');

/** « 05:42 » — au-delà d'une heure, « 1:05:42 ». */
export function enMinutes(secondes: number): string {
    const s = Math.max(0, Math.round(secondes));
    const h = Math.floor(s / 3600);
    const reste = `${deux(Math.floor((s % 3600) / 60))}:${deux(s % 60)}`;
    return h > 0 ? `${h}:${reste}` : reste;
}

/** Combien de cases d'une barre compartimentée sont allumées : jamais zéro tant qu'il reste du temps. */
export function casesAllumees(fraction: number, cases: number): number {
    if (fraction <= 0) return 0;
    return Math.min(cases, Math.max(1, Math.ceil(fraction * cases)));
}
