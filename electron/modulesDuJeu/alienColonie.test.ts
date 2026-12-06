import { afterEach, describe, expect, it, vi } from 'vitest';
import manifeste from '../../outils/alien/modules/colonie/manifeste.json';
import { validerLeManifeste } from '../../outils/modules-du-jeu/contrat.mjs';
import { REGISTRE_DES_MOTEURS } from './registre';
import { ServiceDesModules } from './service';
import type { CommandeDeModule, ContexteDesModules } from '../../src/modules/modulesDuJeu/protocole';
import type { VueColonie } from '../../outils/alien/modules/colonie/moteur.mjs';

/**
 * **La colonie d'ALIEN dans l'hôte des modules** — registre § 326, T7 (06/12/2026), C10 et C11 :
 * l'état se sauve par campagne, un Cycle interrompu se relit sans relancer, et la tablette ne lit que
 * la fiche, sans rien commander.
 */
afterEach(() => { vi.restoreAllMocks(); });
const contexte: ContexteDesModules = { campagneId: 'hadley', seanceId: 'seance-1',
    pilote: { id: 'alien', name: 'ALIEN', corpusId: 'alien', modulesDuJeu: [{ id: 'alien-colonie' }] } as never,
    personnages: [{ id: 'ripley', nom: 'Ripley' }] };
const d6 = (v: number) => (v - 0.5) / 6;

function disque() {
    let contenu: unknown = null;
    return { lire: vi.fn(async () => contenu && JSON.parse(JSON.stringify(contenu))), ecrire: vi.fn(async (x: unknown) => { contenu = JSON.parse(JSON.stringify(x)); }) };
}
async function ouvrir(stockage: ReturnType<typeof disque>) {
    const service = new ServiceDesModules(stockage, vi.fn());
    await service.changerContexte(contexte);
    let n = 0;
    const commander = async (id: string, charge: unknown) => {
        const vue = await service.vueMJ();
        return service.commander({ requeteId: `r${++n}`, campagneId: 'hadley', contexte: vue.contexte, moduleId: 'alien-colonie', commande: { id, charge } as CommandeDeModule },
            { role: 'mj', appareilId: 'poste-mj' });
    };
    const vueMJ = async () => (await service.vueMJ()).modules.find(m => m.id === 'alien-colonie')!.vue as VueColonie;
    return { service, commander, vueMJ };
}

describe('la colonie dans l’hôte des modules (C10, C11)', () => {
    it('respecte le contrat et s’enregistre', () => {
        expect(validerLeManifeste(manifeste)).toEqual([]);
        expect(REGISTRE_DES_MOTEURS.get('alien-colonie')?.manifeste.id).toBe('alien-colonie');
    });

    it('se sauve par campagne ; un Cycle interrompu reprend avec ses dés, sans relancer', async () => {
        const stockage = disque();
        const { commander, vueMJ } = await ouvrir(stockage);
        // Le service lève au refus et ne rend rien au succès.
        const ok = (id: string, charge: unknown) => commander(id, charge);
        await ok('fondation', { geste: 'ouvrir' });
        await ok('fondation', { geste: 'champs', nom: 'Hadley’s Hope', planete: 'LV-426' });
        for (const attribut of ['economie', 'potentiel', 'productivite', 'maintenance', 'science', 'moral']) await ok('fondation', { geste: 'd3', attribut, valeur: 3 });
        expect((await vueMJ()).personnages).toEqual([{ id: 'ripley', nom: 'Ripley' }]);
        await ok('fonder', { initiatives: [], postes: { superviseur: { id: 'ripley', nom: 'Ripley', pj: true }, directeur: null, marshal: null, prospecteur: null,
            delegue: null, ingenieur: null, scientifique: null } });
        await ok('cycle', { geste: 'commencer' });
        const des = [d6(4), d6(2), d6(6), d6(1)];
        vi.spyOn(Math, 'random').mockImplementation(() => des.shift() ?? 0);
        await ok('cycle', { geste: 'incidents' });
        await ok('cycle', { geste: 'confirmer' });
        await ok('cycle', { geste: 'tester', poste: 'superviseur', base: 2 });
        const avant = (await vueMJ()).colonie!.finDeCycle;
        expect(avant).toMatchObject({ phase: 2, incidents: { garde: 42 }, commandement: { superviseur: { des: [6, 1], succes: 1 } } });
        const sauve = JSON.stringify(stockage.ecrire.mock.calls.at(-1)![0]);
        expect(sauve).toContain('Hadley’s Hope');

        // Le poste redémarre : un service neuf relit le disque ; rien ne se relance.
        vi.restoreAllMocks();
        const random = vi.spyOn(Math, 'random');
        const relu = await ouvrir(stockage);
        expect((await relu.vueMJ()).colonie!.finDeCycle).toEqual(avant);
        expect(random).not.toHaveBeenCalled();
        await relu.commander('cycle', { geste: 'confirmer' });
        expect((await relu.vueMJ()).colonie!.finDeCycle).toMatchObject({ phase: 3 });
    });

    it('la tablette lit la fiche après autorisation, sans la fin de Cycle, et ne commande rien', async () => {
        const stockage = disque();
        const { service, commander } = await ouvrir(stockage);
        await commander('fondation', { geste: 'ouvrir' });
        await commander('fondation', { geste: 'champs', nom: 'Hadley’s Hope' });
        for (const attribut of ['economie', 'potentiel', 'productivite', 'maintenance', 'science', 'moral']) await commander('fondation', { geste: 'd3', attribut, valeur: 3 });
        await commander('fonder', { initiatives: [], postes: { superviseur: null, directeur: null, marshal: null, prospecteur: null, delegue: null, ingenieur: null, scientifique: null } });
        await commander('cycle', { geste: 'commencer' });
        const vue = await service.vueMJ();
        await service.autoriser({ campagneId: 'hadley', moduleId: 'alien-colonie', contexte: vue.contexte, personnages: ['ripley'] });
        const tablette = (await service.vueJoueur('ripley', 'tablette-1')).modules.find(m => m.id === 'alien-colonie')!.vue as VueColonie;
        expect(tablette.colonie).toMatchObject({ nom: 'Hadley’s Hope', finDeCycle: null });
        await expect(service.commander({ requeteId: 'j1', campagneId: 'hadley', contexte: vue.contexte, moduleId: 'alien-colonie',
            commande: { id: 'cycle', charge: { geste: 'annuler' } } }, { role: 'joueur', personnageId: 'ripley', appareilId: 'tablette-1' })).rejects.toThrow();
        expect((await service.vueMJ()).modules.find(m => m.id === 'alien-colonie')!.vue).toMatchObject({ colonie: { finDeCycle: { phase: 1 } } });
    });
});
