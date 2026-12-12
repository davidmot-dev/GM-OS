import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { NexusCampaignState } from './nexus.types';
import type { EchelleDeCarte } from '../../map/echelle/echelle';

/**
 * **L'échelle des cartes de l'Atlas part dans l'archive `.gmos` et en revient** — chantier
 * « L'échelle des cartes et les portées des pilotes », T7, C8
 * (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Dans le magasin, l'échelle est rangée sous l'adresse de l'image ; dans l'archive, sous
 * l'identifiant de la carte de l'Atlas. L'adresse change à l'import (les médias sont
 * recopiés), l'identifiant change au clonage : chacun suit sa propre réécriture.
 */

const CAMPAGNE = 'camp-1';

const calee: EchelleDeCarte = {
    caseEnPixels: 72,
    decalage: { x: 3, y: 4 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'calee' },
    acceptee: true,
};

const carte = (id: string, fileUrl: string, campaignId = CAMPAGNE) => ({
    id, name: id, fileUrl, isVideo: false, type: 'battlemap', campaignId, linkedEntities: [],
});

const etat = {
    campaigns: [{ id: CAMPAGNE, name: 'Les égouts', system: 'jeu-maison' }],
    entities: [], players: [], sessions: [],
    atlasMaps: [
        carte('map-taverne', 'media://taverne.jpg'),
        carte('map-crypte', 'media://crypte.jpg'),
        carte('map-ailleurs', 'media://ailleurs.jpg', 'camp-autre'),
    ],
    wikiEntries: [], timelineEvents: [], clues: [], actes: [], scenes: [],
    decks: [], deckStates: {}, customGameDrivers: [{ id: 'jeu-maison', name: 'Jeu maison' }],
    customSheetTemplates: [],
    getActiveDriver: () => null,
};

vi.mock('../../session/useSessionOSStore', () => ({
    useSessionOSStore: { getState: () => etat, setState: vi.fn() },
}));
vi.mock('../../sound/useSoundStore', () => ({ useSoundStore: { getState: () => ({ atmospheres: [] }) } }));
vi.mock('../../music/useMusicStore', () => ({ useMusicStore: { getState: () => ({ playlists: [] }) } }));
vi.mock('../../../stores/useMediaStore', () => ({ useMediaStore: { getState: () => ({}) } }));
vi.mock('../../../stores/useToastStore', () => ({ gmToast: vi.fn() }));
vi.mock('../../journal/useJournalStore', () => ({
    useJournalStore: { getState: () => ({ journals: [] }), setState: vi.fn() },
}));

const { nexusService } = await import('./NexusService');
const { clonerLaCampagne } = await import('./clonerLaCampagne');
const { useMapStore } = await import('../../map/useMapStore');

const injecter = (paquet: NexusCampaignState) =>
    (nexusService as unknown as { injectState: (s: NexusCampaignState) => void }).injectState(paquet);

/** Ce qu'une archive devient une fois écrite puis relue. */
const archive = () => JSON.parse(JSON.stringify(nexusService.scrapeCampaignData(CAMPAGNE))) as NexusCampaignState;

beforeEach(() => {
    vi.clearAllMocks();
    useMapStore.setState({
        mapUrl: null,
        echelle: null,
        gridSize: 50,
        echellesDesCartes: {
            'media://taverne.jpg': calee,
            'media://ailleurs.jpg': { ...calee, caseEnPixels: 99 },
        },
    } as never);
});

describe('l’export', () => {
    it('emporte l’échelle de chaque carte de la campagne qui en a une, sous son identifiant', () => {
        expect(nexusService.scrapeCampaignData(CAMPAGNE).echellesDesCartes).toEqual({ 'map-taverne': calee });
    });

    it('n’ajoute rien quand aucune carte de la campagne n’a d’échelle', () => {
        useMapStore.setState({ echellesDesCartes: {} } as never);
        expect(nexusService.scrapeCampaignData(CAMPAGNE)).not.toHaveProperty('echellesDesCartes');
    });
});

describe('l’import', () => {
    it('range l’échelle sous l’adresse de la carte importée', () => {
        const paquet = archive();
        useMapStore.setState({ echellesDesCartes: {} } as never);
        injecter(paquet);
        expect(useMapStore.getState().echellesDesCartes).toEqual({ 'media://taverne.jpg': calee });
    });

    it('suit l’adresse recopiée des médias', () => {
        const paquet = nexusService.remapPaths(archive(), { 'media://taverne.jpg': 'media://import/taverne.jpg' });
        injecter(paquet);
        expect(useMapStore.getState().echellesDesCartes['media://import/taverne.jpg']).toEqual(calee);
    });

    it('suit les nouveaux identifiants d’une copie de la campagne', () => {
        let n = 0;
        const copie = clonerLaCampagne(archive(), prefixe => `${prefixe}-copie-${++n}`);
        const idDeLaTaverne = copie.atlasMaps.find(m => m.fileUrl === 'media://taverne.jpg')!.id;
        expect(idDeLaTaverne).not.toBe('map-taverne');
        expect(copie.echellesDesCartes).toEqual({ [idDeLaTaverne]: calee });
    });

    it('remplace l’échelle de la même image, laisse les autres, et la carte chargée la reprend', () => {
        const paquet = archive();
        useMapStore.setState({
            mapUrl: 'media://taverne.jpg',
            echelle: null,
            echellesDesCartes: { 'media://taverne.jpg': { ...calee, caseEnPixels: 40 }, 'media://autre.jpg': calee },
        } as never);
        injecter(paquet);
        expect(useMapStore.getState().echellesDesCartes).toEqual({
            'media://taverne.jpg': calee,
            'media://autre.jpg': calee,
        });
        expect(useMapStore.getState().echelle).toEqual(calee);
        expect(useMapStore.getState().gridSize).toBe(72);
    });

    it('ignore une échelle illisible ou sans carte, et une archive d’avant ce jour', () => {
        const paquet = archive();
        paquet.echellesDesCartes = { 'map-crypte': { pas: 'une échelle' }, 'map-inconnue': calee } as never;
        useMapStore.setState({ echellesDesCartes: {} } as never);
        injecter(paquet);
        expect(useMapStore.getState().echellesDesCartes).toEqual({});

        const ancienne = archive();
        delete ancienne.echellesDesCartes;
        injecter(ancienne);
        expect(useMapStore.getState().echellesDesCartes).toEqual({});
    });
});
