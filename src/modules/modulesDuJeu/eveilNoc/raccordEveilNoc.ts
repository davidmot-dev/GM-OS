import type { Ecriture } from '../../../../outils/noc/eveil/moteur.mjs';
import { appliquerDepenseEveil, recuPourEveil, type RecuEveil } from '../../session/logic/recusEveilNoc';
export interface PortEveil { lire(): Record<string, unknown>; ecrire(d: Record<string, unknown>): void; confirmer(r: RecuEveil | undefined): Promise<void>; terminer(r: RecuEveil | undefined): Promise<void> }
export async function executerRaccordEveil(w: Ecriture, port: PortEveil, annuler = false) {
    const d = port.lire(); let recu = recuPourEveil(d, w);
    if (!recu && annuler) { port.ecrire(d); await port.confirmer(undefined); await port.terminer(undefined); return; }
    if (!recu) { const r = appliquerDepenseEveil(d, w); recu = r.recu; port.ecrire(r.donnees); }
    else port.ecrire(d);
    await port.confirmer(recu); await port.terminer(recu);
}
