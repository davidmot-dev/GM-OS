import { describe, expect, it, vi } from 'vitest';
import { ServiceDesModules } from './service';
import type { CommandeDeModule, ContexteDesModules, SauvegardeDesModules } from '../../src/modules/modulesDuJeu/protocole';
import type { VueHiver } from '../../outils/pendragon/modules/hiver';
import type { VueHonneur } from '../../outils/pendragon/modules/honneur';
import type { Reflet } from '../../outils/pendragon/modules/commun';
const ids = ['pendragon-hiver', 'pendragon-passions', 'pendragon-honneur'];
const contexte: ContexteDesModules = { campagneId: 'c', seanceId: 's', pilote: { id: 'pdr', name: 'Pendragon', corpusId: 'pendragon', modulesDuJeu: ids.map(id => ({ id })) }, personnages: [{ id: 'alice', nom: 'Aélis' }, { id: 'bob', nom: 'Meirion' }] };
const reflet: Reflet = { campagneId: 'c', personnageId: 'alice', nom: 'Aélis', champs: { identity_honour: 15, identity_glory: 1500 }, libelles: { identity_honour: 'Honneur', identity_glory: 'Gloire' }, regle: { caracteristiques: [], passions: ['identity_honour'], experience: {}, opposes: {}, gloire: 'identity_glory' }, inspiration: null, passions: null, honneur: null };
const copie = <T>(v: T): T => JSON.parse(JSON.stringify(v));
async function ouvrir(initial: unknown = null) {
    let disque = initial;
    const stockage = { lire: vi.fn(async () => copie(disque)), ecrire: vi.fn(async (v: unknown) => { disque = copie(v); }) };
    const hote = new ServiceDesModules(stockage, vi.fn()); await hote.changerContexte(contexte);
    let numero = 0;
    const commander = async (moduleId: string, commande: CommandeDeModule, joueur?: string) => hote.commander({ moduleId, campagneId: 'c', contexte: (await hote.vueMJ()).contexte, requeteId: `r${++numero}`, commande }, joueur ? { role: 'joueur', personnageId: joueur, appareilId: `tablette-${joueur}` } : { role: 'mj', appareilId: 'poste-mj' });
    const autoriser = async (moduleId: string, personnages: string[]) => hote.autoriser({ moduleId, personnages, campagneId: 'c', contexte: (await hote.vueMJ()).contexte });
    return { hote, stockage, disque: () => disque, commander, autoriser };
}
describe('Pendragon dans l’hôte réel des modules', () => {
    it('déclare trois modules distincts et ne les accorde pas implicitement aux joueurs', async () => {
        const x = await ouvrir(); expect((await x.hote.vueMJ()).modules.map(m => m.id)).toEqual(ids);
        expect((await x.hote.vueJoueur('alice', 'a')).modules).toEqual([]);
    });
    it('sauvegarde, redémarrage et import conservent le dossier ; les accès sont éphémères', async () => {
        const x = await ouvrir(); await x.commander(ids[0], { id: 'reflet', charge: reflet });
        await x.commander(ids[0], { id: 'ouvrir', charge: { personnageId: 'alice', annee: 510, age: 24, prestige: 0 } });
        await x.autoriser(ids[0], ['alice', 'bob']);
        await x.commander(ids[0], { id: 'note', charge: { dossierId: 'hiver-2', texte: 'Entraînement souhaité : Épée.' } }, 'alice');
        await expect(x.commander(ids[0], { id: 'note', charge: { dossierId: 'hiver-2', texte: 'Intrusion' } }, 'bob')).rejects.toThrow();
        const sauvegarde = (await x.hote.vueMJ()).sauvegarde!, y = await ouvrir(x.disque());
        expect((await y.hote.vueJoueur('alice', 'a')).modules).toEqual([]);
        const vue = (await y.hote.vueMJ()).modules.find(m => m.id === ids[0])!.vue as VueHiver;
        expect(vue.dossiers[0].notes).toEqual(['Entraînement souhaité : Épée.']);
        const z = await ouvrir(); await z.hote.importer(copie(sauvegarde));
        expect(((await z.hote.vueMJ()).modules[0].vue as VueHiver).dossiers[0].notes).toEqual(vue.dossiers[0].notes);
        expect((await z.hote.vueJoueur('alice', 'a')).modules).toEqual([]);
    });
    it('le secret et une intention de fiche survivent à la reprise sans fuite joueur', async () => {
        const x = await ouvrir(); await x.commander(ids[2], { id: 'reflet', charge: reflet });
        await x.commander(ids[2], { id: 'agir', charge: { type: 'fait', personnageId: 'alice', nature: 'secret', points: -2, date: '510', motif: 'SECRET-CHAPELAIN' } });
        const avant = (await x.hote.vueMJ()).modules.find(m => m.id === ids[2])!.vue as VueHonneur;
        const y = await ouvrir(x.disque()); await y.autoriser(ids[2], ['alice', 'bob']);
        const apres = (await y.hote.vueMJ()).modules.find(m => m.id === ids[2])!.vue as VueHonneur;
        expect(apres.ecriture).toEqual(avant.ecriture);
        expect(JSON.stringify(await y.hote.vueJoueur('alice', 'a'))).not.toContain('SECRET-CHAPELAIN');
        expect(JSON.stringify(await y.hote.vueJoueur('bob', 'b'))).not.toContain('SECRET-CHAPELAIN');
        await y.autoriser(ids[2], []); expect((await y.hote.vueJoueur('alice', 'a')).modules).toEqual([]);
    });
    it('un stockage en panne ne valide pas la commande ; une version future ne remplace rien', async () => {
        const x = await ouvrir(); const avant = copie((await x.hote.vueMJ()).sauvegarde!);
        x.stockage.ecrire.mockRejectedValueOnce(new Error('Disque indisponible'));
        await expect(x.commander(ids[0], { id: 'reflet', charge: reflet })).rejects.toThrow();
        expect((await x.hote.vueMJ()).sauvegarde).toEqual(avant);
        const future: SauvegardeDesModules = { version: 1, campagnes: { c: { [ids[0]]: { versionDonnees: 2, donnees: { futur: true } } } } };
        await x.hote.importer(future);
        expect((await x.hote.vueMJ()).indisponibles?.some(m => m.id === ids[0])).toBe(true);
        expect((await x.hote.vueMJ()).sauvegarde?.campagnes.c[ids[0]].donnees).toEqual({ futur: true });
    });
});
