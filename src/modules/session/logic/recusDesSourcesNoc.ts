/** Reçus append-only : la fiche de Cabale et son reçu sont écrits dans la même mutation. */
export const CLE_RECUS_SOURCES_NOC = '__nocRecusSources1';
export interface RecuSourcesNoc { id: string; campagneId: string; empreinte: string; perdu: number | null; remplace: number | null }
const index = (n: unknown) => n === null || (Number.isInteger(n) && Number(n) >= 0 && Number(n) < 100);
export function lireRecusSourcesNoc(fiche: Record<string, unknown>): RecuSourcesNoc[] {
    const valeur = fiche[CLE_RECUS_SOURCES_NOC]; if (valeur === undefined) return [];
    if (!Array.isArray(valeur) || valeur.length > 10000 || new Set(valeur.map(r => r?.id)).size !== valeur.length
        || !valeur.every(r => r && typeof r === 'object' && Object.keys(r).length === 5
            && typeof r.id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(r.id)
            && typeof r.campagneId === 'string' && r.campagneId.length <= 128 && typeof r.empreinte === 'string'
            && r.empreinte.length <= 50000 && index(r.perdu) && index(r.remplace))) throw new Error('Reçus NOC illisibles : aucun débit effectué.');
    return valeur as RecuSourcesNoc[];
}
export function contactsPerdusNoc(fiche: Record<string, unknown>): Set<number> {
    const perdus = new Set<number>();
    for (const r of lireRecusSourcesNoc(fiche)) { if (r.perdu !== null) perdus.add(r.perdu); if (r.remplace !== null) perdus.delete(r.remplace); }
    return perdus;
}
export function conserverRecusSourcesNoc(avant: Record<string, unknown>, apres: Record<string, unknown>): Record<string, unknown> {
    const vieux = lireRecusSourcesNoc(avant), nouveaux = lireRecusSourcesNoc(apres);
    for (const r of vieux) { const copie = nouveaux.find(n => n.id === r.id);
        if (copie && JSON.stringify(copie) !== JSON.stringify(r)) throw new Error('Un reçu NOC existant ne se réécrit pas.'); }
    // L'ordre des événements perte/remplacement doit survivre aux sauvegardes d'une fiche ancienne.
    const reunis = [...vieux, ...nouveaux.filter(n => !vieux.some(v => v.id === n.id))];
    if (!reunis.length) return apres;
    const resultat = { ...apres, [CLE_RECUS_SOURCES_NOC]: reunis }; lireRecusSourcesNoc(resultat); return resultat;
}
