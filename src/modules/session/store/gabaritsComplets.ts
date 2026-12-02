import type { SheetSection, SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * Un modèle de fiche qui porte toujours ses tableaux, quitte à ce qu'ils soient vides.
 *
 * **Le défaut, signalé par David le 2026-12-02 au démarrage avec Pendragon.**
 * « Module failure: Dashboard — Cannot read properties of undefined (reading
 * 'reduce') », à `TemplateDashboard.tsx:427` : la carte de l'atelier compte
 * les champs par `sections.reduce(...)`, et un modèle n'avait **pas** de
 * `sections`.
 *
 * Ce modèle n'est pas une erreur de saisie : quand l'IA n'en rend pas, la Forge
 * garde exprès le modèle sans lui inventer de sections (`ForgeDashboard.tsx`,
 * « leur absence est dite à l'écran plutôt que comblée »). Le contrôle du
 * pilote s'en gardait (`template.sections ?? []`) ; une soixantaine d'autres
 * lecteurs non — fiche, panneau de jet, combat, tablette. Garder chacun aurait
 * laissé le prochain lecteur oublier la garde.
 *
 * **On répare donc à l'entrée du magasin**, une fois : au chargement de la base
 * (`PersistenceService`, ce qui répare le modèle déjà écrit chez David), à
 * l'ajout et à la mise à jour (`forgeSlice`), à l'import d'un pilote
 * (`NexusService`). Un tableau vide n'invente rien : l'absence reste dite
 * (« 0 champ » dans l'atelier, « aucune section » dans l'éditeur).
 */
export function gabaritComplet<T extends SheetTemplate>(gabarit: T): T {
    const sections = Array.isArray(gabarit.sections) ? gabarit.sections : [];
    const sectionsCompletes = sections
        // Une entrée qui n'est pas un objet n'est pas une section : la garder
        // ferait planter `s.fields` plus loin, l'inventer serait deviner.
        .filter((s): s is SheetSection => !!s && typeof s === 'object')
        .map(s => (Array.isArray(s.fields) ? s : { ...s, fields: [] }));
    const intact = sections === gabarit.sections
        && sectionsCompletes.length === sections.length
        && sectionsCompletes.every((s, i) => s === sections[i]);
    // Même référence quand rien ne manque : zustand ne voit pas de changement.
    return intact ? gabarit : { ...gabarit, sections: sectionsCompletes };
}

/** Le même soin pour une liste de modèles ; rend la liste d'origine si rien n'a changé. */
export function gabaritsComplets<T extends SheetTemplate>(gabarits: readonly T[] | undefined | null): T[] {
    if (!Array.isArray(gabarits)) return [];
    const complets = gabarits.map(gabaritComplet);
    return complets.every((g, i) => g === gabarits[i]) ? (gabarits as T[]) : complets;
}
