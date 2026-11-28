import { describe, expect, it, vi } from 'vitest';
import type { Ecriture } from '../../../../outils/noc/eveil/moteur.mjs';
import { empreinteReflet } from '../../../../outils/noc/eveil/regles.mjs';
import { appliquerDepenseEveil, CLE_RECUS_EVEIL_NOC, conserverRecusEveil, lireRecusEveil, recuPourEveil, refletEveil } from '../../session/logic/recusEveilNoc';
import { executerRaccordEveil } from './raccordEveilNoc';
import { actualiserPersonnageDeVoyageur } from '../../session/logic/ficheDeVoyageur';
import { DonneesDeFicheSchema } from '../../../types/donneesDeFiche';
import table from '../../../../docs/systems/noc/fiche/correspondance.json';
import { versLaFiche, versGmOs, type CorrespondanceDeFiche } from '../../fiches/correspondanceDeFiche';
import { pousseeVersLaFiche } from '../../fiches/pousseeVersLaFiche';
import { rapprocher } from '../../fiches/rapprochementDeLaFiche';
const d = { progression: 4, artisanat: 6, ingenierie: 6, nom: 'Ilya', espoir: 3 };
const w: Ecriture = { id: 'tx', personnageId: 'ilya', campagneId: 'c', projetId: 'objet', projetVersion: 1, genre: 'creation', effet: { id: 'sceau', distinction: 'Porte' },
    mode: 'permanent', intermede: 'Prochain intermède', empreinte: empreinteReflet(refletEveil('c', 'ilya', d)), interrompue: false };
function banc() {
    let fiche: Record<string, unknown> = structuredClone(d), disque: Record<string, unknown> = {}, panne = false;
    const terminer = vi.fn(async (_recu: ReturnType<typeof recuPourEveil>) => {});
    const port = { lire: () => fiche, ecrire: (p: Record<string, unknown>) => { fiche = p; }, confirmer: vi.fn(async () => { if (panne) throw new Error('Sauvegarde impossible'); disque = structuredClone(fiche); }), terminer };
    return { port, fiche: () => fiche, disque: () => disque, panne: (v = true) => { panne = v; } };
}
describe('NOC-M4 : dépense native et reçu durable', () => {
    it('coût fixe 2, fiche et reçu dans une seule mutation ; autres champs conservés', () => {
        const r = appliquerDepenseEveil(d, w); expect(r.donnees).toMatchObject({ progression: 2, espoir: 3, nom: 'Ilya' });
        expect(lireRecusEveil(r.donnees)).toEqual([r.recu]); expect(d.progression).toBe(4); expect(r.recu.avant - r.recu.apres).toBe(2);
        expect(appliquerDepenseEveil(r.donnees, w)).toMatchObject({ nouvelle: false, donnees: r.donnees });
    });
    it('une fiche modifiée ou une réserve absente ne paie pas', () => {
        expect(() => appliquerDepenseEveil({ ...d, progression: 5 }, w)).toThrow(/changé/);
        for (const progression of [undefined, '', true, null, NaN, -1, ' ']) expect(() => refletEveil('c', 'ilya', { ...d, progression })).toThrow(/Renseigner/);
        expect(refletEveil('c', 'ilya', { ...d, progression: '4' }).progression).toBe(4);
    });
    it('réserve insuffisante ou dépense interrompue sans reçu : aucun débit', () => {
        const f = { ...d, progression: 1 }, court = { ...w, empreinte: empreinteReflet(refletEveil('c', 'ilya', f)) };
        expect(() => appliquerDepenseEveil(f, court)).toThrow(/insuffisante/);
        expect(() => appliquerDepenseEveil(d, { ...w, interrompue: true })).toThrow(/interrompue/);
    });
    it('acquitte seulement après persistance du reçu', async () => {
        const b = banc(); b.port.terminer.mockImplementation(async () => { expect(b.disque().progression).toBe(2); expect(lireRecusEveil(b.disque())).toHaveLength(1); });
        await executerRaccordEveil(w, b.port); expect(b.port.confirmer).toHaveBeenCalledOnce(); expect(b.port.terminer).toHaveBeenCalledOnce();
    });
    it('panne après écriture : reprend la sauvegarde et ne paie jamais une seconde fois', async () => {
        const b = banc(); b.panne(); await expect(executerRaccordEveil(w, b.port)).rejects.toThrow(/Sauvegarde/);
        expect(b.fiche().progression).toBe(2); expect(b.port.terminer).not.toHaveBeenCalled(); b.panne(false);
        await executerRaccordEveil({ ...w, interrompue: true }, b.port); expect(b.disque().progression).toBe(2); expect(lireRecusEveil(b.disque())).toHaveLength(1);
    });
    it('panne d’acquittement : reprise à partir du reçu', async () => {
        const b = banc(); b.port.terminer.mockRejectedValueOnce(new Error('Réponse perdue')); await expect(executerRaccordEveil(w, b.port)).rejects.toThrow(/perdue/);
        await executerRaccordEveil(w, b.port); expect(b.disque().progression).toBe(2); expect(lireRecusEveil(b.disque())).toHaveLength(1);
    });
    it('annuler sans reçu ne dépense pas ; avec reçu, termine la dépense déjà faite', async () => {
        const b = banc(); await executerRaccordEveil(w, b.port, true); expect(b.disque().progression).toBe(4); expect(b.port.terminer).toHaveBeenLastCalledWith(undefined);
        await executerRaccordEveil(w, b.port); await executerRaccordEveil(w, b.port, true); expect(b.disque().progression).toBe(2); expect(b.port.terminer.mock.calls.at(-1)?.[0]).toBeDefined();
    });
    it('un reçu d’une autre opération/campagne/Héros bloque, même après annulation', async () => {
        const r = appliquerDepenseEveil(d, w);
        for (const faux of [{ ...w, campagneId: 'autre' }, { ...w, personnageId: 'autre' }, { ...w, projetId: 'autre' }, { ...w, projetVersion: 2 }]) expect(() => recuPourEveil(r.donnees, faux)).toThrow(/autre dépense/);
    });
    it('la sauvegarde accepte le reçu ; l’ancien brouillon ne l’efface pas et ne le réécrit pas', () => {
        const r = appliquerDepenseEveil(d, w); expect(DonneesDeFicheSchema.parse(r.donnees)).toEqual(r.donnees);
        expect(lireRecusEveil(conserverRecusEveil(r.donnees, { nom: 'Ilya' }))).toEqual([r.recu]);
        expect(() => conserverRecusEveil(r.donnees, { [CLE_RECUS_EVEIL_NOC]: [{ ...r.recu, operation: 'réécrite' }] })).toThrow(/réécrit/);
        const ancien = { templateId: 'noc', hp: 10, maxHp: 10, sheetData: r.donnees };
        const actualise = actualiserPersonnageDeVoyageur({ ...ancien, sheetData: { ...d } }, [], ancien); expect(lireRecusEveil(actualise.sheetData)).toEqual([r.recu]);
    });
    it('reçus invalides ou doublés refusés sans troncature silencieuse', () => {
        const r = appliquerDepenseEveil(d, w).recu;
        for (const v of [[r, r], [{ ...r, apres: r.avant }], [{ ...r, avant: -1 }], [{ ...r, id: '__proto__' }]]) expect(() => lireRecusEveil({ [CLE_RECUS_EVEIL_NOC]: v })).toThrow(/illisibles/);
    });
    it('aller-retour entre le champ natif et la clé HTML de Progression', () => {
        const t = table as CorrespondanceDeFiche;
        expect(versLaFiche({ sheetData: { progression: 4 } }, t)['progression.points']).toBe(4);
        expect(versGmOs({ 'progression.points': 7 }, t).sheetData.progression).toBe(7);
        expect(table.absents.some(a => a.fiche === 'progression.points')).toBe(false);
        expect(versLaFiche({ sheetData: {} }, t)['progression.points']).toBe('');
        expect(pousseeVersLaFiche({ sheetData: { progression: '' } }, null, { 'progression.points': 7 }, t).lot).not.toHaveProperty('progression.points');
        expect(rapprocher({ 'progression.points': 7 }, { sheetData: {} }, t).aEcrire.progression).toBe(7);
    });
});
