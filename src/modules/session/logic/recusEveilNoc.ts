import type { Ecriture } from '../../../../outils/noc/eveil/moteur.mjs';
import { apercuDepense, empreinteReflet, idValide, type Reflet } from '../../../../outils/noc/eveil/regles.mjs';
export const CLE_RECUS_EVEIL_NOC = '__nocRecusEveil1';
export interface RecuEveil { id: string; campagneId: string; personnageId: string; empreinte: string; operation: string; avant: number; apres: number }
const operation = (w: Ecriture) => JSON.stringify([w.projetId, w.projetVersion, w.genre, w.effet, w.mode, w.intermede]);
export function lireRecusEveil(d: Record<string, unknown>): RecuEveil[] {
    const v = d[CLE_RECUS_EVEIL_NOC]; if (v === undefined) return [];
    if (!Array.isArray(v) || v.length > 10000 || new Set(v.map(r => r?.id)).size !== v.length || !v.every(r => r && typeof r === 'object'
        && Object.keys(r).length === 7 && ['id', 'campagneId', 'personnageId'].every(k => idValide(r[k]))
        && typeof r.empreinte === 'string' && r.empreinte.length > 0 && r.empreinte.length <= 4000
        && typeof r.operation === 'string' && r.operation.length > 0 && r.operation.length <= 4000
        && Number.isSafeInteger(r.avant) && r.avant >= 2 && r.avant <= 100000 && r.apres === r.avant - 2)) throw new Error('Reçus de Progression illisibles : aucun nouveau débit.');
    return v as RecuEveil[];
}
export function conserverRecusEveil(avant: Record<string, unknown>, apres: Record<string, unknown>) {
    const vieux = lireRecusEveil(avant), nouveaux = lireRecusEveil(apres);
    for (const r of vieux) { const connu = nouveaux.find(n => n.id === r.id); if (connu && JSON.stringify(connu) !== JSON.stringify(r)) throw new Error('Un reçu de Progression ne peut pas être réécrit.'); }
    const recus = [...vieux, ...nouveaux.filter(n => !vieux.some(r => r.id === n.id))];
    if (!recus.length) return apres;
    const resultat = { ...apres, [CLE_RECUS_EVEIL_NOC]: recus }; lireRecusEveil(resultat); return resultat;
}
const lireNombre = (d: Record<string, unknown>, cle: string, minimum: number, maximum: number) => {
    const brut = d[cle];
    if (brut === null || brut === undefined || typeof brut === 'boolean' || typeof brut === 'string' && !brut.trim()
        || !['string', 'number'].includes(typeof brut) || !Number.isSafeInteger(Number(brut)) || Number(brut) < minimum || Number(brut) > maximum)
        throw new Error(`Renseigner « ${cle} » sur la fiche NOC ; ouvrir la fiche du jeu pour reprendre une ancienne valeur. Aucun débit.`);
    return Number(brut);
};
export function refletEveil(campagneId: string, personnageId: string, d: Record<string, unknown>): Reflet {
    return { campagneId, personnageId, progression: lireNombre(d, 'progression', 0, 100000), artisanat: lireNombre(d, 'artisanat', -1, 7), ingenierie: lireNombre(d, 'ingenierie', -1, 7) };
}
export function recuPourEveil(d: Record<string, unknown>, w: Ecriture) {
    const r = lireRecusEveil(d).find(r => r.id === w.id);
    if (r && (r.campagneId !== w.campagneId || r.personnageId !== w.personnageId || r.empreinte !== w.empreinte || r.operation !== operation(w))) throw new Error('Ce reçu appartient à une autre dépense. Aucun débit.');
    return r;
}
export function appliquerDepenseEveil(d: Record<string, unknown>, w: Ecriture) {
    const deja = recuPourEveil(d, w); if (deja) return { donnees: d, recu: deja, nouvelle: false };
    if (w.interrompue) throw new Error('Dépense interrompue : annuler sans débit puis préparer à nouveau.');
    const r = refletEveil(w.campagneId, w.personnageId, d);
    if (empreinteReflet(r) !== w.empreinte) throw new Error('La fiche a changé depuis l’aperçu. Annuler sans débit et relire la fiche.');
    // Montant natif fixe, aucun patch ou coût reçu du module n’est appliqué.
    const cout = apercuDepense(r);
    const recu: RecuEveil = { id: w.id, campagneId: w.campagneId, personnageId: w.personnageId, empreinte: w.empreinte, operation: operation(w), avant: cout.avant, apres: cout.apres };
    const donnees = { ...d, progression: cout.apres, [CLE_RECUS_EVEIL_NOC]: [...lireRecusEveil(d), recu] }; lireRecusEveil(donnees);
    return { donnees, recu, nouvelle: true };
}
