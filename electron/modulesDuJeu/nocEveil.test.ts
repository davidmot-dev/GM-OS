import { describe, it, expect, vi } from 'vitest';
import { ServiceDesModules } from './service';
import { modulesDuPilote } from '../../src/modules/modulesDuJeu/catalogue';
import type { VueEveilMJ, VueEveilJoueur } from '../../outils/noc/eveil/moteur.mjs';
import type { ContexteDesModules, SauvegardeDesModules } from '../../src/modules/modulesDuJeu/protocole';
const moduleId = 'noc-eveil-transcendance';
const contexte: ContexteDesModules = { campagneId: 'noc-eveil', seanceId: 'seance', pilote: { id: 'noc', name: 'NOC', corpusId: 'noc', modulesDuJeu: [{ id: moduleId }] }, personnages: [{ id: 'ilya', nom: 'Ilya' }, { id: 'nina', nom: 'Nina' }] };
const copie = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
async function banc(initial: SauvegardeDesModules | null = null) {
    let disque = copie(initial), panne = false, numero = 0;
    const service = new ServiceDesModules({ lire: async () => copie(disque), ecrire: async d => { if (panne) throw new Error('Disque en panne'); disque = copie(d as SauvegardeDesModules); } }, vi.fn());
    await service.changerContexte(contexte);
    const generation = async () => (await service.vueMJ()).contexte;
    const commander = async (id: string, charge: unknown, joueur?: string) => service.commander({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), requeteId: `r${++numero}`, commande: { id, charge } }, joueur ? { role: 'joueur', personnageId: joueur, appareilId: joueur } : { role: 'mj', appareilId: 'poste' });
    const autoriser = async (personnages = ['ilya', 'nina']) => service.autoriser({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), personnages });
    const vue = async () => (await service.vueMJ()).modules[0].vue as VueEveilMJ;
    const joueur = async (id = 'ilya') => (await service.vueJoueur(id, id)).modules[0]?.vue as VueEveilJoueur | undefined;
    const preparer = async () => {
        await commander('heros', { personnageId: 'ilya', versionAttendue: 0, illumination: 'Illumination passée', noteLoi: 'SECRET-DOSSIER' });
        await commander('jalon', { personnageId: 'ilya', versionAttendue: 0, jalon: { id: 'cri', titre: 'Le Cri', texte: 'Une révélation reçue', noteLoi: 'SECRET-JALON' } });
        await commander('projet', { personnageId: 'ilya', versionAttendue: 0, projet: { id: 'clef', genre: 'merveille', titre: 'Clef', description: 'Texte public', noteLoi: 'SECRET-PROJET', effet: { id: 'sceau', distinction: 'Porte' }, intermede: 'Après le scénario', mode: 'permanent' } });
        await commander('reflet', { campagneId: contexte.campagneId, personnageId: 'ilya', progression: 4, artisanat: 6, ingenierie: 6 });
        await commander('preparer-depense', { personnageId: 'ilya', transactionId: 'tx', projetId: 'clef', projetVersion: 1, fonction: null, mode: 'permanent', intermede: 'Après le scénario' });
    };
    const acquitter = async (appliquee = true) => service.acquitterFiche({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), personnageId: 'ilya', transactionId: 'tx', appliquee, sortieForcee: false, detail: 'Reçu durable relu.' });
    return { service, commander, autoriser, vue, joueur, preparer, acquitter, disque: () => copie(disque), panne: () => { panne = true; } };
}
describe('NOC-M4 dans le vrai service des modules', () => {
    it('référence explicite et corpus NOC seulement', () => {
        expect(modulesDuPilote(contexte.pilote!).modules[0].disponibilite).toBe('pret');
        expect(modulesDuPilote({ ...contexte.pilote!, corpusId: 'alien' }).modules[0].disponibilite).toBe('incompatible');
        expect(modulesDuPilote({ ...contexte.pilote!, modulesDuJeu: [] }).modules).toEqual([]);
    });
    it('intention durable, acquittement natif et réalisation séparés', async () => {
        const b = await banc(); await b.preparer(); expect(b.disque()?.campagnes['noc-eveil'][moduleId].donnees).toMatchObject({ ecriture: { id: 'tx' } });
        await b.acquitter(); expect((await b.vue()).heros[0].projets[0].etat).toBe('reserve');
        await b.commander('realiser', { personnageId: 'ilya', projetId: 'clef', projetVersion: 2, intermede: 'Intermède joué' }); expect((await b.vue()).heros[0].projets[0].etat).toBe('realise');
    });
    it('copies privées, ciblées et figées ; aucun secret ni solde dans la projection', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer(); await b.acquitter(false); expect((await b.joueur())?.documents).toEqual([]);
        await b.commander('reveler', { personnageId: 'ilya', id: 'pub', genre: 'jalon', sourceId: 'cri', sourceVersion: 1 });
        expect((await b.joueur())?.documents[0].texte).toBe('Une révélation reçue'); expect((await b.joueur('nina'))?.documents).toEqual([]);
        const s = JSON.stringify(await b.joueur()); expect(s).not.toContain('SECRET'); expect(s).not.toContain('progression'); expect(s).not.toContain('nina');
        await b.commander('jalon', { personnageId: 'ilya', versionAttendue: 1, jalon: { id: 'cri', titre: 'Privé', texte: 'SECRET-CORRECTION', noteLoi: '' } }); expect((await b.joueur())?.documents[0].texte).toBe('Une révélation reçue');
        await b.commander('retirer', { personnageId: 'ilya', id: 'pub' }); expect((await b.joueur())?.documents).toEqual([]);
    });
    it('panne d’acquittement conserve l’intention et ne publie pas le financement', async () => {
        const b = await banc(); await b.preparer(); const avant = b.disque(); b.panne(); await expect(b.acquitter()).rejects.toThrow();
        expect(b.disque()).toEqual(avant); expect((await b.vue()).ecriture?.id).toBe('tx'); expect((await b.vue()).heros[0].projets[0].etat).toBe('brouillon');
    });
    it('redémarrage/import conservent les preuves et ferment les accès, intention interrompue', async () => {
        const b = await banc(); await b.preparer(); await b.autoriser(); const r = await banc(b.disque());
        expect(await r.joueur()).toBeUndefined(); expect((await r.vue()).ecriture?.interrompue).toBe(true); await r.acquitter(); expect((await r.vue()).operations).toHaveLength(1);
        const i = await banc(); await i.service.importer(b.disque()!); expect((await i.vue()).ecriture?.interrompue).toBe(true); expect(await i.joueur()).toBeUndefined();
    });
    it('tout couper conserve l’écriture ; annulation possible sans financer le projet', async () => {
        const b = await banc(); await b.preparer(); await b.autoriser(); const v = await b.service.vueMJ();
        await b.service.toutCouper({ campagneId: 'noc-eveil', contexte: v.contexte }); expect(await b.joueur()).toBeUndefined(); expect((await b.vue()).ecriture?.interrompue).toBe(true);
        await b.acquitter(false); expect((await b.vue()).operations).toHaveLength(0); expect((await b.vue()).heros[0].projets[0].etat).toBe('brouillon');
    });
    it('le joueur ne commande pas et ne choisit pas une autre identité', async () => {
        const b = await banc(); await b.autoriser(); await expect(b.commander('heros', { personnageId: 'nina', versionAttendue: 0, illumination: 'Fausse', noteLoi: '' }, 'ilya')).rejects.toThrow();
        expect((await b.vue()).heros).toEqual([]);
    });
});
