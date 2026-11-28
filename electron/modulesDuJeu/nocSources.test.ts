import { describe, it, expect, vi } from 'vitest';
import { ServiceDesModules } from './service';
import { modulesDuPilote } from '../../src/modules/modulesDuJeu/catalogue';
import { ATOUTS, EXEMPLES } from '../../outils/noc/sources/regles.mjs';
import type { VueSourcesMJ, VueSourcesJoueur } from '../../outils/noc/sources/moteur.mjs';
import type { ContexteDesModules, SauvegardeDesModules, CommandeDeModule } from '../../src/modules/modulesDuJeu/protocole';
const moduleId = 'noc-sources-factions';
const contexte: ContexteDesModules = { campagneId: 'noc-recette', seanceId: 'seance-noc', pilote: { id: 'custom-noc', name: 'NOC', corpusId: 'noc', modulesDuJeu: [{ id: moduleId }] },
    personnages: [{ id: 'ilya', nom: 'Ilya' }, { id: 'mara', nom: 'Mara' }] };
const copie = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
async function banc(initial: SauvegardeDesModules | null = null) {
    let disque = copie(initial), panne = false, sequence = 0;
    const service = new ServiceDesModules({ lire: async () => copie(disque), ecrire: async d => { if (panne) throw new Error('Disque indisponible'); disque = copie(d as SauvegardeDesModules); } }, vi.fn());
    await service.changerContexte(contexte);
    const vue = async () => (await service.vueMJ()).modules[0].vue as VueSourcesMJ;
    const generation = async () => (await service.vueMJ()).contexte;
    const commander = async (id: string, charge: unknown, joueur?: string) => service.commander({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), requeteId: `r-${++sequence}`, commande: { id, charge } as CommandeDeModule },
        joueur ? { role: 'joueur', personnageId: joueur, appareilId: 'tablette' } : { role: 'mj', appareilId: 'poste' });
    const autoriser = async () => service.autoriser({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), personnages: ['ilya', 'mara'] });
    const preparer = async () => {
        await commander('reflet', { campagneId: contexte.campagneId, nom: 'L’Aiguille', menace: 2, atouts: Object.fromEntries(Object.keys(ATOUTS).map(k => [k, 2])), contacts: [] });
        await commander('source', { transactionId: 'tx-source', source: { ...EXEMPLES[0], controle: true, visible: true, noteLoi: 'SECRET-SOURCE' }, dejaInclus: true });
    };
    const acquitter = async (appliquee = true) => service.acquitterFiche({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), personnageId: `groupe:${contexte.campagneId}`,
        transactionId: 'tx-source', appliquee, sortieForcee: false, detail: 'Reçu durable relu au poste.' });
    return { service, vue, commander, preparer, autoriser, acquitter, disque: () => copie(disque), panne: () => { panne = true; } };
}
describe('NOC-M2 dans le service réel des modules', () => {
    it('référence explicite et corpus NOC requis', () => {
        expect(modulesDuPilote(contexte.pilote!).modules[0].disponibilite).toBe('pret');
        expect(modulesDuPilote({ ...contexte.pilote!, modulesDuJeu: [] }).modules).toEqual([]);
        expect(modulesDuPilote({ ...contexte.pilote!, corpusId: 'alien' }).modules[0].disponibilite).toBe('incompatible');
    });
    it('intention durable avant publication ; acquittement de groupe puis projection privée', async () => {
        const h = await banc(); await h.autoriser(); await h.preparer();
        expect((await h.vue()).ecriture?.id).toBe('tx-source');
        expect(((await h.service.vueJoueur('ilya', 'a')).modules[0].vue as VueSourcesJoueur).sources).toHaveLength(0);
        await h.acquitter(); expect((await h.vue()).sources).toHaveLength(1);
        const j = (await h.service.vueJoueur('ilya', 'a')).modules[0].vue;
        expect((j as VueSourcesJoueur).sources).toHaveLength(1); expect(JSON.stringify(j)).not.toContain('SECRET-SOURCE');
        await expect(h.commander('piste', {}, 'ilya')).rejects.toThrow();
    });
    it('panne de persistance de l’acquittement conserve l’intention pour reprise', async () => {
        const h = await banc(); await h.preparer(); h.panne();
        await expect(h.acquitter()).rejects.toThrow(); expect((await h.vue()).ecriture?.id).toBe('tx-source');
        expect((await h.vue()).sources).toHaveLength(0);
    });
    it('redémarrage et import conservent l’intention sans rouvrir les accès', async () => {
        const h = await banc(); await h.preparer(); await h.autoriser();
        const redemarre = await banc(h.disque()); expect((await redemarre.vue()).ecriture?.id).toBe('tx-source');
        expect((await redemarre.service.vueJoueur('ilya', 'a')).modules).toHaveLength(0);
        await redemarre.acquitter(); expect((await redemarre.vue()).sources).toHaveLength(1);
        const importe = await banc(); await importe.service.importer(h.disque()!);
        expect((await importe.vue()).ecriture?.id).toBe('tx-source'); expect((await importe.service.vueJoueur('ilya', 'a')).modules).toHaveLength(0);
    });
    it('annulation sans reçu et refus d’un mauvais groupe', async () => {
        const h = await banc(); await h.preparer();
        await expect(h.service.acquitterFiche({ campagneId: contexte.campagneId!, moduleId, contexte: (await h.service.vueMJ()).contexte,
            personnageId: 'ilya', transactionId: 'tx-source', appliquee: true, sortieForcee: false, detail: '' })).rejects.toThrow();
        await h.acquitter(false); expect((await h.vue()).sources).toHaveLength(0); expect((await h.vue()).ecriture).toBeNull();
    });
});
