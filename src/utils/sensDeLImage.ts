import type { CSSProperties } from 'react';

/**
 * **Une image à montrer à l'envers** — la carte inversée d'un tarot (David, 28/12/2026).
 *
 * Le sens voyage au bout de l'adresse, en fragment : une projection ne transporte que
 * l'adresse d'une image jusqu'au Player Hub, au projecteur et aux tablettes. Un écran
 * qui l'ignore charge la même image, à l'endroit.
 */
const MARQUE = '#inversee';

export const estALEnvers = (adresse: string | null | undefined): boolean => !!adresse?.endsWith(MARQUE);

export const sansLeSens = (adresse: string): string => estALEnvers(adresse) ? adresse.slice(0, -MARQUE.length) : adresse;

export const dansLeSens = (adresse: string, inversee: boolean): string => sansLeSens(adresse) + (inversee ? MARQUE : '');

/** Le style qui retourne l'image, ou rien. */
export const styleDuSens = (adresse: string | null | undefined): CSSProperties | undefined =>
    estALEnvers(adresse) ? { transform: 'rotate(180deg)' } : undefined;
