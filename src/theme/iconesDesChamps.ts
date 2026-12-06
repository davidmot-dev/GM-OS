import { NOMS_D_ICONES } from './contratDuTheme';
import type { SheetTemplate } from '../data/defaultSheetTemplates';

/**
 * **L'icône qu'un champ de fiche déclare** — registre § 322, 06/12/2026.
 *
 * `SheetField.icone` nomme une icône du § 9 du contrat ; un nom absent ou hors du
 * § 9 vaut « pas d'icône » (la Forge le signale, l'écran ne casse pas).
 */
const NOMS = new Set(NOMS_D_ICONES.map(i => i.nom));

/** Le nom d'icône qu'un champ déclare, s'il est au § 9 ; sinon `undefined`. */
export const iconeValide = (nom: string | undefined): string | undefined =>
    nom && NOMS.has(nom) ? nom : undefined;

/** L'icône déclarée par le champ `fieldId` du gabarit (les jauges de combat ne portent que l'identifiant). */
export const iconeDuChampDuGabarit = (gabarit: Pick<SheetTemplate, 'sections'> | null | undefined, fieldId: string): string | undefined =>
    iconeValide(gabarit?.sections?.flatMap(s => s.fields ?? []).find(f => f.id === fieldId)?.icone);
