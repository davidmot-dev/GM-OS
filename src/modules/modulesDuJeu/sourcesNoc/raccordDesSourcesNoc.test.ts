import { describe, it, expect } from 'vitest';
import { creerEtat, appliquerCommande, type Ecriture } from '../../../../outils/noc/sources/moteur.mjs';
import { executerRaccordSources, refletDeCabale, recuPourSources } from './raccordDesSourcesNoc';
import { CLE_RECUS_SOURCES_NOC, conserverRecusSourcesNoc, lireRecusSourcesNoc } from '../../session/logic/recusDesSourcesNoc';
import { contactsDeCabale, depenserLesFaveurs, rechargerLesFaveurs } from '../../table/faveursDeCabale';
import { appliquerAuGroupe, lireLEcritureDuGroupe } from '../../session/logic/groupeDeLaCampagne';
import { apportsDisponibles } from '../../table/reservesDuGroupe';
import type { ApportDuGroupe } from '../../../types/drivers';
const ficheInitiale = () => ({ 'identity.name': 'L’Aiguille', 'assets.status.network': 2, 'assets.erudition.files': 2 } as Record<string, unknown>);
const cmd = (e: unknown, id: string, charge: unknown) => appliquerCommande(e, { id, charge }, { role: 'mj' });
function intention() {
    let e = cmd(creerEtat(), 'reflet', refletDeCabale('campagne', ficheInitiale(), 2));
    for (const i of [0, 1]) e = cmd(e, 'affecter', { i, faction: 'goran' });
    e = cmd(e, 'faveur', { transactionId: 'tx-grande', contacts: [0, 1], grande: true, perdu: 1 });
    return e.ecriture!;
}
function banc(w: Ecriture = intention()) {
    let memoire = ficheInitiale(), disque = structuredClone(memoire), panneDisque = false, panneAcquit = false, termine = 0, menace = 2;
    const port = { lire: () => ({ sheetData: memoire, menace }), ecrire: (d: Record<string, unknown>) => { memoire = d; },
        confirmer: async () => { if (panneDisque) throw new Error('Disque'); disque = structuredClone(memoire); },
        terminer: async () => { if (panneAcquit) throw new Error('Acquittement'); termine++; } };
    return { w, port, memoire: () => memoire, disque: () => disque, termine: () => termine,
        disqueEnPanne: (v: boolean) => { panneDisque = v; }, acquitEnPanne: (v: boolean) => { panneAcquit = v; }, menace: (v: number) => { menace = v; } };
}
describe('NOC-M2 : raccord récupérable et Contacts natifs', () => {
    it('écrit le débit et le reçu ensemble puis vérifie la persistance avant acquittement', async () => {
        const b = banc(); await executerRaccordSources(b.w, b.port);
        expect(b.disque()).toEqual(b.memoire()); expect(b.termine()).toBe(1);
        expect(contactsDeCabale(b.memoire()).map(c => [c.points, c.perdu])).toEqual([[0, false], [0, true]]);
        expect(recuPourSources(b.disque(), b.w)?.id).toBe('tx-grande');
    });
    it('une panne disque laisse l’intention non acquittée ; reprise sans nouveau débit malgré une Menace différente', async () => {
        const b = banc(); b.disqueEnPanne(true);
        await expect(executerRaccordSources(b.w, b.port)).rejects.toThrow('Disque'); expect(b.termine()).toBe(0);
        expect(lireRecusSourcesNoc(b.disque())).toEqual([]); expect(lireRecusSourcesNoc(b.memoire())).toHaveLength(1);
        b.disqueEnPanne(false); b.menace(5); await executerRaccordSources(b.w, b.port);
        expect(lireRecusSourcesNoc(b.disque())).toHaveLength(1); expect(b.termine()).toBe(1);
    });
    it('acquittement perdu puis nouvelle demande d’annulation : le reçu termine sans remboursement', async () => {
        const b = banc(); b.acquitEnPanne(true);
        await expect(executerRaccordSources(b.w, b.port)).rejects.toThrow('Acquittement');
        const paye = structuredClone(b.disque()); b.acquitEnPanne(false);
        await executerRaccordSources(b.w, b.port, true); expect(b.disque()).toEqual(paye); expect(b.termine()).toBe(1);
    });
    it('annulation avant débit vérifie l’absence de reçu ; fiche ou Menace changée invalide l’aperçu', async () => {
        const b = banc(); b.menace(3); await expect(executerRaccordSources(b.w, b.port)).rejects.toThrow(/changé/);
        expect(b.memoire()).toEqual(ficheInitiale()); await executerRaccordSources(b.w, b.port, true);
        expect(lireRecusSourcesNoc(b.disque())).toHaveLength(0); expect(b.termine()).toBe(1);
        const c = banc(); c.memoire()['network.contacts.0.favours'] = 1;
        await expect(executerRaccordSources(c.w, c.port)).rejects.toThrow(/changé/);
    });
    it('Contact perdu ne renaît pas au Nouveau scénario, ne paie pas et se remplace explicitement', async () => {
        const b = banc(); await executerRaccordSources(b.w, b.port); const fiche = b.memoire();
        expect(rechargerLesFaveurs(fiche)).toEqual({ 'network.contacts.0.favours': 2 });
        expect(depenserLesFaveurs(fiche, [1], 1)).toBeNull();
        const avecNouveau = { ...fiche, [CLE_RECUS_SOURCES_NOC]: [...lireRecusSourcesNoc(fiche), { id: 'tx-remplace', campagneId: 'campagne', empreinte: 'remplacement', perdu: null, remplace: 1 }], 'network.contacts.1.favours': 2 };
        expect(contactsDeCabale(avecNouveau)[1].perdu).toBe(false);
    });
    it('ancienne sauvegarde de fiche conserve les reçus et leur ordre ; refus de mutation et de message distant', async () => {
        const b = banc(); await executerRaccordSources(b.w, b.port); const fiche = b.memoire();
        expect(lireRecusSourcesNoc(conserverRecusSourcesNoc(fiche, ficheInitiale()))).toHaveLength(1);
        expect(() => conserverRecusSourcesNoc(fiche, { [CLE_RECUS_SOURCES_NOC]: [{ ...lireRecusSourcesNoc(fiche)[0], perdu: 0 }] })).toThrow();
        expect(lireLEcritureDuGroupe({ characterId: 'ilya', sheetData: { [CLE_RECUS_SOURCES_NOC]: 'faux' } })).toBeNull();
        expect(appliquerAuGroupe({ sheetData: fiche }, { aEcrire: { [CLE_RECUS_SOURCES_NOC]: 'faux', x: 1 } }).sheetData[CLE_RECUS_SOURCES_NOC]).toEqual(fiche[CLE_RECUS_SOURCES_NOC]);
        expect(() => contactsDeCabale({ [CLE_RECUS_SOURCES_NOC]: 'corrompu' })).toThrow();
    });
    it('un reçu d’une autre opération est refusé', async () => {
        const b = banc(); await executerRaccordSources(b.w, b.port);
        expect(() => recuPourSources(b.memoire(), { ...b.w, perdu: 0 })).toThrow();
    });
    it('la perte de capacité borne les supports, la remontée ne recharge pas le stock dépensé', () => {
        const champ = 'assets.erudition.files', reserve = { [`groupe:${champ}`]: 1 };
        const apport: ApportDuGroupe = { id: 'support', label: 'Fichier', effet: 'bonus', parPoint: 1, epuisement: 'scenario', stocks: [{ champ, label: 'Fichier' }] };
        const lire = (niveau: number) => apportsDisponibles([apport], {}, {}, { support: 4 }, { [champ]: niveau }, reserve)[0];
        expect(lire(0).dispo).toBe(0); expect(lire(2).dispo).toBe(1); expect(reserve[`groupe:${champ}`]).toBe(1);
    });
});
