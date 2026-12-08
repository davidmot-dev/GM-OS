import type { DisqueDesAspects } from '../logic/migrationDeLHorloge';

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
    /**
     * Les noms des heures du calendrier du jeu — **seulement** quand il en
     * nomme chacune (Rêve de Dragon : le Vaisseau… le Château Dormant). T6 : la
     * roue de l'Astrolabe les écrit dans ses secteurs.
     */
    nomsDesHeures?: string[];
    /** Le disque des aspects de la roue draconique : où poser son +4 (T6, réglage du meneur). */
    disque?: DisqueDesAspects;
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

/**
 * **La roue des heures** (§ 331, T6 — familles Astrolabe et Solaire). Un secteur
 * par heure : douze heures nommées pour Rêve de Dragon, sinon le tour du
 * cadran. Le secteur allumé et l'aiguille se calculent **ensemble**, depuis la
 * même heure : sur la planche Stitch, le secteur surligné était le voisin de
 * celui que montrait l'aiguille.
 */
export function roueDesHeures(l: Pick<LectureDeLHeure, 'h' | 'm' | 's' | 'minutesParHeure' | 'heuresParTour' | 'nomsDesHeures'>) {
    const n = l.nomsDesHeures?.length || l.heuresParTour;
    const rang = ((Math.floor(l.h) % n) + n) % n;
    const minutes = l.m + l.s / 60;
    const pas = 360 / n;
    return {
        secteurs: n,
        /** L'heure en cours, de 0 à `secteurs − 1`. */
        rang,
        debut: rang * pas,
        fin: (rang + 1) * pas,
        aiguille: (rang + minutes / l.minutesParHeure) * pas,
        /** Le nom écrit dans le secteur `i` : son nom, ou son chiffre (le haut porte le dernier, comme un cadran). */
        libelle: (i: number) => l.nomsDesHeures?.[i] ?? String(i === 0 ? n : i),
    };
}

/**
 * **Un nom d'heure coupé pour un secteur étroit** : sans son article (« Le
 * Poisson Acrobate » → « Poisson Acrobate »), puis en deux lignes s'il est
 * encore long. Le nom entier reste écrit à côté de la roue.
 */
export function nomPourLaRoue(nom: string, largeur = 9): string[] {
    const court = nom.replace(/^(le|la|les)\s+|^l['’]\s*/i, '').trim() || nom;
    if (court.length <= largeur || !court.includes(' ')) return [court];
    const mots = court.split(/\s+/);
    let meilleure: string[] = [court];
    let ecart = Infinity;
    for (let i = 1; i < mots.length; i++) {
        const a = mots.slice(0, i).join(' ');
        const b = mots.slice(i).join(' ');
        const e = Math.max(a.length, b.length);
        if (e < ecart) { ecart = e; meilleure = [a, b]; }
    }
    return meilleure;
}

export interface AspectDuDisque {
    valeur: '+4' | '+2' | '-2' | '-4';
    /** L'heure en regard, de 0 à 11. */
    heure: number;
}

/**
 * **Le disque des aspects** de la roue draconique imprimable : le +4 sur une
 * heure, le −4 à l'opposé (180°), les deux +2 à 120°, les deux −2 à 90° (livre
 * 2.3.1, p. 155). Mêmes écarts que `ajustementAstral` du Voyageur
 * (`astrologieDuVoyageur.ts`) : 0 → +4, 4 et 8 → +2, 6 → −4, 3 et 9 → −2.
 */
export function aspectsDuDisque(plus4: number): AspectDuDisque[] {
    const h = (ecart: number) => (((plus4 + ecart) % 12) + 12) % 12;
    return [
        { valeur: '+4', heure: h(0) },
        { valeur: '-4', heure: h(6) },
        { valeur: '+2', heure: h(4) },
        { valeur: '+2', heure: h(8) },
        { valeur: '-2', heure: h(3) },
        { valeur: '-2', heure: h(9) },
    ];
}

/**
 * **Le limbe gradué du minuteur de l'astrolabe** — § 331, 08/12/2026 (David,
 * sur la galerie : « l'astrolab ne ressemble pas vraiment à un astrolab » ;
 * planche Stitch gardée « avec ces corrections »).
 *
 * Le limbe porte toute la durée, de 0 en haut, dans le sens des aiguilles —
 * la planche chiffrait un côté à rebours. Au plus douze repères : en minutes
 * dès deux minutes de durée, en minutes et secondes en dessous. Le repère de
 * la durée entière tomberait sur le 0 : il n'est pas répété.
 */
export function graduationsDuMinuteur(duree: number): { secondes: number; libelle: string }[] {
    const total = Math.max(0, Math.round(duree));
    if (total === 0) return [{ secondes: 0, libelle: '0' }];
    const pas = (total >= 120
        ? [60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200]
        : [5, 10, 15, 30, 60]
    ).find(p => total / p <= 12) ?? 86400;
    const reperes: { secondes: number; libelle: string }[] = [];
    for (let t = 0; t < total; t += pas) {
        reperes.push({ secondes: t, libelle: t % 60 === 0 ? String(t / 60) : `${Math.floor(t / 60)}:${deux(t % 60)}` });
    }
    return reperes;
}
