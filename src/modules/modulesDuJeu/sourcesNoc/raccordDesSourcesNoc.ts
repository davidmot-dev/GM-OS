import { ATOUTS } from '../../../../outils/noc/sources/regles.mjs';
import { empreinteReflet, type Ecriture, type Reflet } from '../../../../outils/noc/sources/moteur.mjs';
import { niveauDuGroupe } from '../../table/reservesDuGroupe';
import { contactsDeCabale } from '../../table/faveursDeCabale';
import { CLE_RECUS_SOURCES_NOC, lireRecusSourcesNoc, type RecuSourcesNoc } from '../../session/logic/recusDesSourcesNoc';

export function refletDeCabale(campagneId: string, fiche: Record<string, unknown>, menace: number): Reflet {
    return { campagneId, nom: String(fiche['identity.name'] ?? 'Cabale').slice(0, 200), menace,
        atouts: Object.fromEntries(Object.keys(ATOUTS).map(k => [k, niveauDuGroupe(fiche, k)])),
        contacts: contactsDeCabale(fiche).map(c => ({ ...c, nom: c.nom.slice(0, 200) })) };
}
export function recuPourSources(fiche: Record<string, unknown>, w: Ecriture): RecuSourcesNoc | undefined {
    const r = lireRecusSourcesNoc(fiche).find(r => r.id === w.id);
    if (r && (r.campagneId !== w.campagneId || r.empreinte !== w.empreinte || r.perdu !== w.perdu || r.remplace !== w.remplace)) throw new Error('Ce reçu ne correspond pas à l’opération en attente.');
    return r;
}
export interface PortSourcesNoc {
    lire(): { sheetData: Record<string, unknown>; menace: number };
    ecrire(fiche: Record<string, unknown>): void;
    confirmer(recu: RecuSourcesNoc | undefined): Promise<void>;
    terminer(recu: RecuSourcesNoc | undefined): Promise<void>;
}
export async function executerRaccordSources(w: Ecriture, port: PortSourcesNoc, annuler = false) {
    const actuel = port.lire(); let recu = recuPourSources(actuel.sheetData, w);
    if (!recu && annuler) {
        port.ecrire(actuel.sheetData); await port.confirmer(undefined); await port.terminer(undefined); return;
    }
    if (!recu) {
        if (empreinteReflet(refletDeCabale(w.campagneId, actuel.sheetData, actuel.menace)) !== w.empreinte)
            throw new Error('La fiche ou la Menace a changé depuis l’aperçu. Annuler sans débit puis préparer de nouveau.');
        recu = { id: w.id, campagneId: w.campagneId, empreinte: w.empreinte, perdu: w.perdu, remplace: w.remplace };
        const fiche = { ...actuel.sheetData, ...w.patch, [CLE_RECUS_SOURCES_NOC]: [...lireRecusSourcesNoc(actuel.sheetData), recu] };
        lireRecusSourcesNoc(fiche); port.ecrire(fiche);
    } else port.ecrire(actuel.sheetData); // reprise d'une persistance ratée, jamais un second delta/débit
    await port.confirmer(recu); await port.terminer(recu);
}
