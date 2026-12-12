/**
 * **Ce que dit la règle de mesure** — chantier « L'échelle des cartes et les portées des
 * pilotes », T14 (C10, C9, C14).
 *
 * « 34 m — Moyenne (−2) » : la distance dans l'unité du jeu, le nom que le pilote donne à la
 * bande et son modificateur. « environ » quand la valeur d'une case n'est que supposée. Sur une
 * carte sans échelle, des cases et aucune portée. Le reste est dit en clair, jamais deviné.
 *
 * Tout vient de `porteeEntre` : la règle dit ce que disent le pupitre et le Cortex.
 */

import type { PorteeEntre } from './porteeEntre';

/** Une fonction de traduction de l'espace `modules` (celle de `useTranslation` convient). */
export type Traduire = (cle: string, options?: Record<string, unknown>) => string;

export interface LibelleDeLaMesure {
    /** « 34 m », « environ 34 m », « 23 cases ». */
    distance: string;
    /** « Moyenne (−2) » ; `null` sans bande calculée. */
    bande: string | null;
    /** Pourquoi il n'y a pas de bande, ou que le jeu ne dit pas comment il compte. */
    note: string | null;
    texte: string;
}

const auDixieme = (v: number) => Math.round(v * 10) / 10;

function modificateur(n: number): string {
    if (n < 0) return `−${Math.abs(n)}`;
    if (n > 0) return `+${n}`;
    return '0';
}

export function libelleDeLaMesure(portee: PorteeEntre, t: Traduire, langue: string): LibelleDeLaMesure {
    const { distance, bande, raison, faconNonDite } = portee;
    const nombre = (v: number) => auDixieme(v).toLocaleString(langue, { maximumFractionDigits: 1 });

    let texteDistance: string;
    if (distance.valeur === null || distance.unite === 'cases') {
        const cases = auDixieme(distance.valeur ?? distance.cases);
        texteDistance = t('map.regle.cases', { count: cases, n: nombre(cases) });
    } else {
        texteDistance = t('map.regle.longueur', {
            n: nombre(distance.valeur),
            unite: t(`map.sidebar.echelle.unites.${distance.unite}`),
        });
    }
    if (distance.supposee) texteDistance = t('map.regle.environ', { distance: texteDistance });

    const texteBande = bande
        ? t('map.regle.bande', { label: bande.label ?? bande.category, modificateur: modificateur(bande.modifier) })
        : null;

    let note: string | null = null;
    if (faconNonDite) note = t('map.regle.notes.facon_non_dite');
    else if (raison) note = t(`map.regle.notes.${raison}`);

    const texte = [texteDistance, texteBande].filter(Boolean).join(' — ') + (note ? ` · ${note}` : '');
    return { distance: texteDistance, bande: texteBande, note, texte };
}
