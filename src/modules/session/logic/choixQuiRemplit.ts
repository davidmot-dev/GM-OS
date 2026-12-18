import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * **Ce qu'une option choisie écrit sur la fiche** (18/12/2026, Arkeos ; David : « fais la suite », dont
 * « archetype »). L'Archétype fixe les bonus des trois Traits (p. 7) : choisir « Le balèze » pose
 * Action 2, Réflexion 0, Interaction 0. Le pilote le déclare par `remplit` sur le menu ; rien n'est
 * deviné au nom des champs.
 *
 * Ne rend que des champs de la fiche, autres que le menu lui-même : une clé absente du gabarit
 * n'a nulle part où s'afficher, et l'écrire ferait une valeur fantôme dans `sheetData`.
 */
export function valeursQueLeChoixRemplit(
    gabarit: Pick<SheetTemplate, 'sections'> | null | undefined,
    champId: string,
    valeur: unknown,
): Record<string, number | string | boolean> {
    if (!gabarit) return {};
    const champs = gabarit.sections.flatMap(s => s.fields);
    const menu = champs.find(f => f.id === champId);
    const posees = menu?.remplit?.[String(valeur)];
    if (!posees) return {};
    const connus = new Set(champs.map(f => f.id));
    return Object.fromEntries(Object.entries(posees).filter(([id]) => id !== champId && connus.has(id)));
}
