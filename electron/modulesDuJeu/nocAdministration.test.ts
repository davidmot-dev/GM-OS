import { describe, it, expect, vi } from 'vitest';
import { ServiceDesModules } from './service';
import { modulesDuPilote } from '../../src/modules/modulesDuJeu/catalogue';
import type { CommandeDeModule, ContexteDesModules, SauvegardeDesModules } from '../../src/modules/modulesDuJeu/protocole';
import type { VueAdministrationMJ, VueDocumentsJoueur } from '../../outils/noc/administration/moteur.mjs';
import type { Formulaire } from '../../outils/noc/administration/regles.mjs';

const contexte: ContexteDesModules = { campagneId: 'noc-recette', seanceId: 'seance-noc',
    pilote: { id: 'custom-noc', name: 'NOC', corpusId: 'noc', modulesDuJeu: [{ id: 'noc-administration' }] },
    personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'mara', nom: 'Mara Kest' }] };
const formulaire: Formulaire = { id: 'av-1', reference: 'AV-0001', type: 'acces', demandeur: { id: 'ilya', nom: 'Ilya Vorn', rang: 2, bureau: 0 },
    beneficiaires: [contexte.personnages[0]], objet: 'Archives', motif: 'Inspection', noteLoi: 'SECRET-NOC-ARCHIVISTE', parametres: { zone: 2 }, effets: [] };
const copie = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
async function preparer(initial: SauvegardeDesModules | null = null) {
    let disque = copie(initial), refuser = false, sequence = 0;
    const service = new ServiceDesModules({ lire: async () => copie(disque), ecrire: async donnees => {
        if (refuser) throw new Error('Disque indisponible'); disque = copie(donnees as SauvegardeDesModules);
    } }, vi.fn());
    await service.changerContexte(contexte);
    const generation = async () => (await service.vueMJ()).contexte;
    const commander = async (commande: CommandeDeModule, personnageId?: string) => service.commander({
        campagneId: contexte.campagneId!, moduleId: 'noc-administration', contexte: await generation(), requeteId: `noc-${++sequence}`, commande,
    }, personnageId ? { role: 'joueur', personnageId, appareilId: `tablette-${personnageId}` } : { role: 'mj', appareilId: 'poste-loi' });
    const autoriser = async (personnages: string[]) => service.autoriser({ campagneId: contexte.campagneId!, moduleId: 'noc-administration', contexte: await generation(), personnages });
    const delivrer = async () => {
        await commander({ id: 'brouillon', charge: { formulaire } }); await commander({ id: 'deposer', charge: { id: 'av-1' } });
        await commander({ id: 'avancer', charge: { heure: 3 } }); await commander({ id: 'delivrer', charge: { id: 'av-1' } });
    };
    return { service, commander, autoriser, delivrer, disque: () => copie(disque), refuser: () => { refuser = true; } };
}

describe('NOC-M1 — Bureau de l’Administration dans le vrai hôte des modules', () => {
    it('exige une référence explicite NOC et refuse les autres corpus', () => {
        expect(modulesDuPilote({ ...contexte.pilote!, modulesDuJeu: [] }).modules).toEqual([]);
        expect(modulesDuPilote(contexte.pilote!).modules[0].disponibilite).toBe('pret');
        expect(modulesDuPilote({ ...contexte.pilote!, corpusId: 'alien' }).modules[0].disponibilite).toBe('incompatible');
    });
    it('droits et projection : les brouillons et secrets restent à la Loi, les bénéficiaires lisent le document', async () => {
        const h = await preparer(); await h.autoriser(['ilya', 'mara']);
        await h.commander({ id: 'brouillon', charge: { formulaire } });
        expect(((await h.service.vueJoueur('ilya', 'a')).modules[0].vue as VueDocumentsJoueur).dossiers).toEqual([]);
        await h.commander({ id: 'deposer', charge: { id: 'av-1' } }); await h.commander({ id: 'avancer', charge: { heure: 3 } });
        await h.commander({ id: 'delivrer', charge: { id: 'av-1' } });
        const ilya = await h.service.vueJoueur('ilya', 'a'), mara = await h.service.vueJoueur('mara', 'b');
        expect((ilya.modules[0].vue as VueDocumentsJoueur).dossiers).toHaveLength(1);
        expect((mara.modules[0].vue as VueDocumentsJoueur).dossiers).toHaveLength(0);
        expect(JSON.stringify(ilya)).not.toContain('SECRET-NOC-ARCHIVISTE');
        expect(JSON.stringify(ilya)).not.toContain('noteLoi');
        expect(JSON.stringify(await h.service.vueMJ())).toContain('SECRET-NOC-ARCHIVISTE');
        await expect(h.commander({ id: 'avancer', charge: { heure: 100 } }, 'ilya')).rejects.toThrow();
    });
    it('fermer les accès et tout couper conservent les documents sans carte joueur', async () => {
        const h = await preparer(); await h.delivrer(); await h.autoriser(['ilya']);
        expect((await h.service.vueJoueur('ilya', 'a')).modules).toHaveLength(1);
        await h.autoriser([]); expect((await h.service.vueJoueur('ilya', 'a')).modules).toEqual([]);
        await h.autoriser(['ilya']); const vue = await h.service.vueMJ();
        await h.service.toutCouper({ campagneId: contexte.campagneId!, contexte: vue.contexte });
        expect((await h.service.vueJoueur('ilya', 'a')).modules).toEqual([]);
        expect(((await h.service.vueMJ()).modules[0].vue as VueAdministrationMJ).dossiers).toHaveLength(1);
    });
    it('redémarrage et import de la sauvegarde de campagne conservent le dossier sans rouvrir les droits', async () => {
        const h = await preparer(); await h.delivrer(); await h.autoriser(['ilya']);
        const redemarre = await preparer(h.disque());
        expect((await redemarre.service.vueJoueur('ilya', 'a')).modules).toEqual([]);
        const m = (await redemarre.service.vueMJ()).modules[0].vue as VueAdministrationMJ;
        expect([m.heure, m.dossiers[0].expireA, m.dossiers[0].demandes]).toEqual([3, 52, 1]);
        const importe = await preparer(); await importe.service.importer(h.disque()!);
        expect(((await importe.service.vueMJ()).modules[0].vue as VueAdministrationMJ).dossiers).toHaveLength(1);
        expect((await importe.service.vueJoueur('ilya', 'a')).modules).toEqual([]);
    });
    it('un échec de stockage ne publie ni heure ni changement de document', async () => {
        const h = await preparer(); await h.delivrer(); const avant = h.disque(); h.refuser();
        await expect(h.commander({ id: 'avancer', charge: { heure: 100 } })).rejects.toThrow();
        expect(h.disque()).toEqual(avant);
        expect(((await h.service.vueMJ()).modules[0].vue as VueAdministrationMJ).heure).toBe(3);
    });
});
