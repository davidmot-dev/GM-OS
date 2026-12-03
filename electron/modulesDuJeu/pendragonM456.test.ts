import { describe, expect, it, vi } from 'vitest';
import { ServiceDesModules } from './service';
import type { CommandeDeModule, ContexteDesModules, SauvegardeDesModules } from '../../src/modules/modulesDuJeu/protocole';
import type { Reflet } from '../../outils/pendragon/modules/commun';
import type { VueEcurie } from '../../outils/pendragon/modules/ecurie';
import type { VueFamille } from '../../outils/pendragon/modules/famille';
import type { VueCour } from '../../outils/pendragon/modules/cour';
const ids = ['pendragon-ecurie', 'pendragon-famille', 'pendragon-cour'];
const contexte: ContexteDesModules = { campagneId: 'c', seanceId: 's', pilote: { id: 'pdr', name: 'Pendragon', corpusId: 'pendragon', modulesDuJeu: ids.map(id => ({ id })) }, personnages: [{ id: 'alice', nom: 'Aélis' }, { id: 'bob', nom: 'Meirion' }] };
const reflet: Reflet = { campagneId: 'c', personnageId: 'alice', nom: 'Aélis', champs: { identity_glory: 2150, attributes_appearance: 14, horses_best_type: 'Coursier' }, libelles: {}, regle: { caracteristiques: [], passions: [], experience: {}, opposes: {}, gloire: 'identity_glory' }, inspiration: null, passions: null, honneur: null };
const copie = <T>(v: T): T => JSON.parse(JSON.stringify(v));
async function ouvrir(initial: unknown = null) {
    let disque = initial, numero = 0;
    const stockage = { lire: vi.fn(async () => copie(disque)), ecrire: vi.fn(async (v: unknown) => { disque = copie(v); }) };
    const hote = new ServiceDesModules(stockage, vi.fn()); await hote.changerContexte(contexte);
    const commander = async (moduleId: string, commande: CommandeDeModule, joueur?: string) => hote.commander({ moduleId, campagneId: 'c', contexte: (await hote.vueMJ()).contexte, requeteId: `r${++numero}`, commande }, joueur ? { role: 'joueur', personnageId: joueur, appareilId: `tablette-${joueur}` } : { role: 'mj', appareilId: 'poste-mj' });
    const autoriser = async (moduleId: string, personnages: string[]) => hote.autoriser({ moduleId, personnages, campagneId: 'c', contexte: (await hote.vueMJ()).contexte });
    const vue = async (id: string) => (await hote.vueMJ()).modules.find(m => m.id === id)!.vue;
    return { hote, stockage, disque: () => disque, commander, autoriser, vue };
}
describe('M4–M6 dans le véritable hôte', () => {
    it('conserve le bilan d’écurie au redémarrage et n’accorde aucun accès par défaut', async () => {
        const x = await ouvrir(); expect((await x.hote.vueMJ()).modules.map(m => m.id)).toEqual(ids); expect((await x.hote.vueJoueur('alice', 'a')).modules).toEqual([]);
        await x.commander(ids[0]!, { id: 'reflet', charge: reflet }); await x.commander(ids[0]!, { id: 'agir', charge: { personnageId: 'alice', cheval: 'best', operation: 'monter', motif: 'Départ' } });
        const avant = await x.vue(ids[0]!) as VueEcurie, y = await ouvrir(x.disque()); expect((await y.vue(ids[0]!) as VueEcurie).ecriture).toEqual(avant.ecriture);
        await y.autoriser(ids[0]!, ['alice']); await expect(y.commander(ids[0]!, { id: 'agir', charge: {} }, 'alice')).rejects.toThrow();
        await y.hote.acquitterFiche({ campagneId: 'c', contexte: (await y.hote.vueMJ()).contexte, moduleId: ids[0]!, personnageId: 'alice', transactionId: avant.ecriture!.id, appliquee: false, sortieForcee: false, detail: 'Annulé sans reçu.' }); expect((await y.vue(ids[0]!) as VueEcurie).ecriture).toBeNull();
    });
    it('export/import préserve la création préparée et les secrets restent hors de la tablette', async () => {
        const x = await ouvrir(), id = ids[1]!; await x.commander(id, { id: 'reflet', charge: reflet });
        await x.commander(id, { id: 'agir', charge: { type: 'membre', dossierId: 'alice', nom: 'Élen', naissance: 490, deces: null, personnageId: null, particularite: '', notes: 'SECRET-FAMILLE' } });
        let vue = await x.vue(id) as VueFamille;
        await x.commander(id, { id: 'agir', charge: { type: 'succession', dossierId: 'alice', membreId: vue.membres[0]!.id, dateReference: 504, parents: [{ nom: 'Parent', gloire: 2000, chevalier: true }], particularite: '', decisions: 'SECRET-DECISION' } });
        vue = await x.vue(id) as VueFamille; const y = await ouvrir(); await y.hote.importer(copie((await x.hote.vueMJ()).sauvegarde!)); expect((await y.vue(id) as VueFamille).creation).toEqual(vue.creation);
        await y.autoriser(id, ['alice', 'bob']); expect(JSON.stringify(await y.hote.vueJoueur('alice', 'a'))).not.toContain('SECRET'); expect(JSON.stringify(await y.hote.vueJoueur('bob', 'b'))).not.toContain('Élen');
        await y.hote.acquitterFiche({ campagneId: 'c', contexte: (await y.hote.vueMJ()).contexte, moduleId: id, personnageId: 'alice', transactionId: vue.creation!.id, appliquee: true, sortieForcee: false, detail: JSON.stringify({ personnageCreeId: 'nouveau' }) }); expect((await y.vue(id) as VueFamille).membres[0]!.personnageId).toBe('nouveau');
        await y.autoriser(id, []); expect((await y.hote.vueJoueur('alice', 'a')).modules).toEqual([]);
    });
    it('préserve les tours de festin, refuse une commande en panne et garde une version future intacte', async () => {
        const x = await ouvrir(), id = ids[2]!; await x.commander(id, { id: 'reflet', charge: reflet });
        await x.commander(id, { id: 'agir', charge: { type: 'festin', nom: 'Pentecôte', date: '510', taille: 0, tours: 2, notes: 'SECRET-COUR' } }); const f = (await x.vue(id) as VueCour).festins[0]!;
        await x.commander(id, { id: 'agir', charge: { type: 'inviter', festinId: f.id, personnageId: 'alice', vetement: 2, mode: 0 } }); await x.commander(id, { id: 'agir', charge: { type: 'tour', festinId: f.id } });
        const y = await ouvrir(x.disque()); expect((await y.vue(id) as VueCour).festins[0]!.tour).toBe(1); await y.autoriser(id, ['alice']); expect(JSON.stringify(await y.hote.vueJoueur('alice', 'a'))).not.toContain('SECRET');
        y.stockage.ecrire.mockRejectedValueOnce(new Error('Disque')); await expect(y.commander(id, { id: 'agir', charge: { type: 'tour', festinId: f.id } })).rejects.toThrow(); expect((await y.vue(id) as VueCour).festins[0]!.tour).toBe(1);
        const future: SauvegardeDesModules = { version: 1, campagnes: { c: Object.fromEntries(ids.map(id => [id, { versionDonnees: 2, donnees: { futur: id } }])) } };
        await y.hote.importer(future); expect((await y.hote.vueMJ()).indisponibles).toHaveLength(3); expect((await y.hote.vueMJ()).sauvegarde?.campagnes.c).toEqual(future.campagnes.c);
    });
});
