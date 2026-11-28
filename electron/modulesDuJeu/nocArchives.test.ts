import { describe, it, expect, vi } from 'vitest';
import { ServiceDesModules } from './service';
import { identifiantMedia, mediasDeLaVue, projeterMedias } from './medias';
import { modulesDuPilote } from '../../src/modules/modulesDuJeu/catalogue';
import type { VueArchivesMJ, VueArchivesJoueur } from '../../outils/noc/archives/moteur.mjs';
import type { ContexteDesModules, SauvegardeDesModules } from '../../src/modules/modulesDuJeu/protocole';
const moduleId = 'noc-archives-cladogrammes';
const contexte: ContexteDesModules = { campagneId: 'noc-archives', seanceId: 'seance', pilote: { id: 'custom-noc', name: 'NOC', corpusId: 'noc', modulesDuJeu: [{ id: moduleId }] },
    personnages: [{ id: 'ilya', nom: 'Ilya' }, { id: 'mara', nom: 'Mara' }] };
const dossier = { id: 'citadelle', titre: 'Citadelle', cote: 'CT-14', classement: 'Archives', noteLoi: 'SECRET-DOSSIER' };
const piece = { id: 'avis', titre: 'Avis de transfert', genre: 'document', texte: 'Transfert au prochain quart.', legende: '', reference: 'CT-14/07', noteLoi: 'SECRET-PIECE', imageId: null };
const image = { id: 'image-1', media: { type: 'image' as const, nom: 'SECRET-FICHIER.png', source: 'data:image/png;base64,aW1hZ2U=' } };
const copie = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
async function banc(initial: SauvegardeDesModules | null = null) {
    let disque = copie(initial), panne = false, numero = 0;
    const service = new ServiceDesModules({ lire: async () => copie(disque), ecrire: async d => { if (panne) throw new Error('Disque'); disque = copie(d as SauvegardeDesModules); } }, vi.fn());
    await service.changerContexte(contexte);
    const generation = async () => (await service.vueMJ()).contexte;
    const commander = async (id: string, charge: unknown, pj?: string) => service.commander({ campagneId: contexte.campagneId!, moduleId,
        contexte: await generation(), requeteId: `r-${++numero}`, commande: { id, charge } }, pj ? { role: 'joueur', personnageId: pj, appareilId: pj } : { role: 'mj', appareilId: 'poste' });
    const autoriser = async (personnages = ['ilya', 'mara']) => service.autoriser({ campagneId: contexte.campagneId!, moduleId, contexte: await generation(), personnages });
    const vue = async () => (await service.vueMJ()).modules[0].vue as VueArchivesMJ;
    const joueur = async (id = 'ilya') => (await service.vueJoueur(id, id)).modules[0]?.vue as VueArchivesJoueur | undefined;
    const media = (id = 'ilya') => service.mediaPour(contexte.campagneId!, moduleId, identifiantMedia(image.media.source), { role: 'joueur', personnageId: id, appareilId: id });
    const preparer = async () => { await commander('enregistrer-dossier', { dossier, versionAttendue: 0 });
        await commander('enregistrer-piece', { dossierId: dossier.id, piece, versionAttendue: 0, image }); };
    const reveler = () => commander('reveler', { id: 'transmission', dossierId: dossier.id, pieceId: piece.id, versionAttendue: 1, destinataires: ['ilya'] });
    return { service, commander, autoriser, vue, joueur, media, preparer, reveler, disque: () => copie(disque), panne: () => { panne = true; } };
}
describe('NOC-M3 : hôte et médias privés existants', () => {
    it('catalogue natif explicite, compatible NOC seulement', () => {
        expect(modulesDuPilote(contexte.pilote!).modules[0].disponibilite).toBe('pret');
        expect(modulesDuPilote({ ...contexte.pilote!, modulesDuJeu: [] }).modules).toEqual([]);
        expect(modulesDuPilote({ ...contexte.pilote!, corpusId: 'alien' }).modules[0].disponibilite).toBe('incompatible');
    });
    it('un brouillon et son média restent privés ; seul le destinataire les reçoit après écriture', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer();
        expect((await b.joueur())?.publications).toEqual([]); await expect(b.media()).rejects.toThrow();
        await b.reveler(); expect((await b.joueur())?.publications).toHaveLength(1);
        expect((await b.joueur('mara'))?.publications).toEqual([]); await expect(b.media('mara')).rejects.toThrow();
        expect((await b.media()).source).toBe(image.media.source); expect((await b.media()).nom).toBe('Image — Avis de transfert');
        expect(JSON.stringify(await b.joueur())).not.toContain('SECRET');
    });
    it('le transport remplace seulement les médias autorisés par une route privée, sans octets dans le WebSocket', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer(); await b.reveler(); const v = (await b.joueur())!;
        expect(mediasDeLaVue(v).size).toBe(1);
        const projete = projeterMedias(v, contexte.campagneId!, moduleId, { jeton: 'a'.repeat(64), port: 3001 });
        expect(JSON.stringify(projete)).not.toContain(';base64,'); expect(JSON.stringify(projete)).toContain('/modules-prives/noc-archives/noc-archives-cladogrammes/');
        expect(v.images[0].media.source).toBe(image.media.source);
    });
    it('retirer une transmission, archiver et couper le module révoquent les nouvelles lectures du média', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer(); await b.reveler();
        await b.commander('retirer', { id: 'transmission', destinataires: ['ilya'] }); await expect(b.media()).rejects.toThrow();
        await b.commander('reveler', { id: 'transmission-2', dossierId: dossier.id, pieceId: piece.id, versionAttendue: 1, destinataires: ['ilya'] });
        await b.autoriser(['mara']); await expect(b.media()).rejects.toThrow(); await b.autoriser(); expect(await b.media()).toBeTruthy();
        await b.commander('archiver', { dossierId: dossier.id, archive: true, versionAttendue: 1 }); await expect(b.media()).rejects.toThrow();
        expect((await b.vue()).publications).toHaveLength(2);
    });
    it('une correction privée n’apparaît pas chez le joueur ni par son accès média', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer(); await b.reveler();
        await b.commander('enregistrer-piece', { dossierId: dossier.id, piece: { ...piece, texte: 'SECRET-CORRECTION', imageId: null }, versionAttendue: 1,
            image: { id: 'nouvelle-image', media: { ...image.media, source: 'data:image/png;base64,bm91dmVsbGU=' } } });
        expect((await b.joueur())?.publications[0].texte).toBe(piece.texte); expect((await b.media()).source).toBe(image.media.source);
        await expect(b.service.mediaPour(contexte.campagneId!, moduleId, identifiantMedia('data:image/png;base64,bm91dmVsbGU='), { role: 'joueur', personnageId: 'ilya', appareilId: 'ilya' })).rejects.toThrow();
    });
    it('une panne disque ne publie pas une révélation ni une nouvelle image', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer(); const avant = b.disque(); b.panne();
        await expect(b.reveler()).rejects.toThrow(); expect((await b.joueur())?.publications).toEqual([]); expect(b.disque()).toEqual(avant);
        await expect(b.media()).rejects.toThrow();
    });
    it('redémarrage et import conservent les versions/images avec accès fermés ; réouverture retrouve les pièces', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer(); await b.reveler();
        const r = await banc(b.disque()); expect(await r.joueur()).toBeUndefined(); await expect(r.media()).rejects.toThrow();
        expect((await r.vue()).images).toEqual([image]); await r.autoriser(); expect((await r.joueur())?.publications).toHaveLength(1);
        const importe = await banc(); await importe.service.importer(b.disque()!); expect(await importe.joueur()).toBeUndefined();
        expect((await importe.vue()).images).toEqual([image]);
    });
    it('les joueurs ne peuvent publier ni se donner le média d’un autre personnage', async () => {
        const b = await banc(); await b.autoriser(); await b.preparer();
        await expect(b.commander('reveler', { id: 'vol', dossierId: dossier.id, pieceId: piece.id, versionAttendue: 1, destinataires: ['mara'] }, 'mara')).rejects.toThrow();
        await expect(b.media('mara')).rejects.toThrow();
    });
});
