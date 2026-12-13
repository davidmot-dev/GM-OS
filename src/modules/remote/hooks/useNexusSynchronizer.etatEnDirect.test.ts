import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { DonneesDuHub } from '../types/donneesDuHub';

/**
 * **L'état en direct se lit après les résolutions de médias, jamais avant.**
 *
 * *Trouvé par David le 2026-09-25 : un moment de storyboard projetait sa carte
 * sur le Player Hub, « la carte apparaît une seconde puis disparaît pour
 * laisser place au fond d'écran ».* Une synchronisation partie au début du
 * moment photographiait la carte, attendait la résolution des médias, puis
 * envoyait la photo — **la carte d'avant la projection**.
 */

/** La carte du meneur, qu'on fait changer pendant la résolution. */
const carte = vi.hoisted(() => ({ etat: { projectionTarget: null as string | null, projectedMapUrl: null as string | null } }));

/** Une résolution de média qui prend son temps, comme les vraies. */
vi.mock('../../../utils/mediaResolver', () => ({
    resolveToSendableUrl: async (u: unknown) => {
        await new Promise(r => setTimeout(r, 30));
        return u;
    },
}));

vi.mock('../../../services/CrossWindowEventService', () => ({
    crossWindowSync: { isSyncing: () => false },
}));

const storeVide = vi.hoisted(() => (extra: Record<string, unknown> = {}) => ({
    getState: () => ({
        sessions: [], campaigns: [], entities: [], players: [], clues: [], atlasMaps: [],
        customSheetTemplates: [], customGameDrivers: [], activeCampaignId: null,
        combatants: [], moments: [], atmospheres: [], notes: {}, pads: [], favorites: [],
        paths: [], tensions: [], isSystemSyncing: false, masterVolume: 1, outputDeviceId: 'default',
        playlists: [], presets: [], mediaList: [], diaporamas: [], tracks: [],
        ...extra,
    }),
    subscribe: () => () => { /* pas d'abonnement en test */ },
}));

vi.mock('../../sound/useSoundStore', () => ({ useSoundStore: storeVide({ activeAtmosphereId: null }) }));
vi.mock('../../storyboard/useStoryboardStore', () => ({ useStoryboardStore: storeVide() }));
vi.mock('../../combat/useCombatStore', () => ({ useCombatStore: storeVide({
    combatants: [
        { id: 'pj', name: 'PJ', init: 10, isPlayer: true, faction: 'player', statuses: [], gmSecretInfo: 'secret' },
        { id: 'cache', name: 'PNJ caché', init: 5, isPlayer: false, faction: 'enemy', statuses: [{ id: 's1', name: 'hidden' }] },
    ],
}) }));
/* Une entité à portrait : c'est elle qui oblige à attendre une résolution. */
vi.mock('../../session/useSessionOSStore', () => ({
    useSessionOSStore: storeVide({
        entities: [{ id: 'e-1', name: 'Rachael', avatar: 'rachael.png', gmSecretInfo: 'secret', roleplayingNotes: 'secret' }],
        players: [{ id: 'p1', realName: 'Joueur', avatarUrl: '', isOnline: true,
            characters: [{ id: 'pj', name: 'PJ', portraitUrl: '', campaignId: null, templateId: 'generic', sheetData: {} }],
        }],
        getActiveDriver: () => null,
        activeCampaignId: 'camp',
        // Torg : un Paquet d'Action dont la carte 7 déstabilise les Héros.
        decks: [{ id: 'pa', name: 'Action', systemId: 'torg', folderPath: 'x', cardCount: 66, format: 'poker', orientation: 'portrait',
            useDiscard: true, role: 'action', cardMetadata: { 7: { action: { standard: { premier: 'V', heros: ['destabilises'] }, dramatique: { premier: 'V' }, approuvees: [] } } } }],
    }),
}));
vi.mock('../../favorite/useFavoriteStore', () => ({ useFavoriteStore: storeVide() }));
vi.mock('../../whiteboard/useWhiteboardStore', () => ({ useWhiteboardStore: storeVide() }));
vi.mock('../../../store/useClockStore', () => ({
    useClockStore: storeVide(),
    jaugesVuesParLesJoueurs: (t: unknown) => t,
}));
vi.mock('../../music/useMusicStore', () => ({ useMusicStore: storeVide() }));
vi.mock('../../image/useImageStore', () => ({ useImageStore: storeVide() }));
vi.mock('../../ambient/useAmbientStore', () => ({ useAmbientStore: storeVide() }));
vi.mock('../../../stores/useDiceStore', () => ({ useDiceStore: storeVide() }));
vi.mock('../../map/useMapStore', () => ({
    useMapStore: {
        getState: () => ({ ...carte.etat }),
        subscribe: () => () => { /* pas d'abonnement en test */ },
    },
}));

const { useNexusSynchronizer } = await import('./useNexusSynchronizer');
const { useOrdreDuTourStore } = await import('../../combat/useOrdreDuTourStore');
const { useRessourcesDeTableStore } = await import('../../table/useRessourcesDeTableStore');

afterEach(() => {
    delete (window as unknown as { appBridge?: unknown }).appBridge;
});

describe('useNexusSynchronizer — ce qui part est l’état du départ', () => {
    it('transmet faction et portraits vides, sans PNJ caché ni secrets au Hub', async () => {
        const envois: DonneesDuHub[] = [];
        (window as unknown as { appBridge: unknown }).appBridge = {
            remote: { sendSync: (payload: DonneesDuHub, cible: string) => { if (cible === 'hub') envois.push(payload); } },
        };
        renderHook(() => useNexusSynchronizer(true));
        await vi.waitFor(() => expect(envois.length).toBeGreaterThan(0));
        const paquet = envois.at(-1)!;
        expect(paquet.combat?.combatants?.map(c => [c.id, c.faction])).toEqual([['pj', 'player']]);
        expect(paquet.session?.players?.[0].avatarUrl).toBe('');
        expect(paquet.session?.players?.[0].characters[0].portraitUrl).toBe('');
        expect(JSON.stringify(paquet)).not.toContain('"secret"');
    });

    /** **Le test qui garde le signalement de David.** */
    it('la carte projetée PENDANT la résolution des médias part telle qu’elle est à l’envoi', async () => {
        const envoisAuHub: Array<{ map?: { projectionTarget?: string | null } }> = [];
        (window as unknown as { appBridge: unknown }).appBridge = {
            remote: {
                sendSync: (payload: { map?: { projectionTarget?: string | null } }, cible: string) => {
                    if (cible === 'hub') envoisAuHub.push(payload);
                },
            },
        };
        carte.etat = { projectionTarget: null, projectedMapUrl: null };

        /* Le montage lance une synchronisation : c'est elle qui est en vol. */
        renderHook(() => useNexusSynchronizer(true));

        /* Le moment projette sa carte pendant qu'elle attend ses médias. */
        await new Promise(r => setTimeout(r, 5));
        carte.etat = { projectionTarget: 'hub', projectedMapUrl: 'carte-egouts' };

        await new Promise(r => setTimeout(r, 150));

        const cartes = envoisAuHub.map(p => p.map).filter(Boolean);
        expect(cartes.length).toBeGreaterThan(0);
        expect(cartes.at(-1)?.projectionTarget).toBe('hub');
    });
});

/**
 * § 352, C7 (13/12/2026) : le chantier de la carte projetée change le pont entre les fenêtres
 * d'Electron, pas le chemin des tablettes. Celui-ci envoie la grille **entière** à chaque fois —
 * couleur, opacité et son compris — et doit continuer.
 */
describe('useNexusSynchronizer — la tablette reçoit toute la grille', () => {
    it('le segment de la carte porte affichage, taille, décalage, couleur, opacité et son', async () => {
        const envois: DonneesDuHub[] = [];
        (window as unknown as { appBridge: unknown }).appBridge = {
            remote: { sendSync: (payload: DonneesDuHub, cible: string) => { if (cible === 'hub') envois.push(payload); } },
        };
        const avant = carte.etat;
        carte.etat = Object.assign({ projectionTarget: 'hub', projectedMapUrl: 'carte.jpg' }, {
            projectedIsGridEnabled: true, projectedGridSize: 70, projectedGridDecalage: { x: 12, y: 4 },
            projectedGridColor: '#ff0000', projectedGridOpacity: 0.8,
            projectedIsMapMuted: false, projectedMapVolume: 0.2,
        });
        try {
            renderHook(() => useNexusSynchronizer(true));
            await new Promise(r => setTimeout(r, 150));
            expect(envois.map(p => p.map).filter(Boolean).at(-1)).toMatchObject({
                projectedIsGridEnabled: true, projectedGridSize: 70, projectedGridDecalage: { x: 12, y: 4 },
                projectedGridColor: '#ff0000', projectedGridOpacity: 0.8,
                projectedIsMapMuted: false, projectedMapVolume: 0.2,
            });
        } finally {
            carte.etat = avant;
        }
    });
});

/**
 * **Deux magasins diffusés que rien n'écoutait** (16/10) : la carte du round de
 * Torg n'atteignait jamais la tablette, et un clic sur une réserve de table
 * attendait qu'un autre magasin bouge pour partir.
 */
describe('useNexusSynchronizer — la carte du round et les réserves partent dès qu’elles changent', () => {
    const ecouter = () => {
        const envois: DonneesDuHub[] = [];
        (window as unknown as { appBridge: unknown }).appBridge = {
            remote: { sendSync: (payload: DonneesDuHub, cible: string) => { if (cible === 'hub') envois.push(payload); } },
        };
        return envois;
    };
    afterEach(() => {
        useOrdreDuTourStore.setState({ tour: null, carte: null, carteEnAttente: false });
        useRessourcesDeTableStore.setState({ reserves: {} });
    });

    it('une carte retournée envoie ses effets pour les Héros', async () => {
        const envois = ecouter();
        renderHook(() => useNexusSynchronizer(true));
        await vi.waitFor(() => expect(envois.length).toBeGreaterThan(0));
        expect(envois.at(-1)?.session?.effetsDuRound).toEqual([]);
        useOrdreDuTourStore.setState({
            tour: { round: 1, campActif: 'adversaires', ontAgi: [], activationsConsecutives: 0, enAttenteDeDecision: false },
            carte: { deckId: 'pa', index: 7 }, carteEnAttente: false, scene: 'standard',
        });
        await vi.waitFor(() => expect(envois.some(p => p.session?.effetsDuRound?.includes('destabilises'))).toBe(true), { timeout: 3000 });
    });

    it('une réserve ajustée part sans attendre un autre magasin', async () => {
        const envois = ecouter();
        renderHook(() => useNexusSynchronizer(true));
        await vi.waitFor(() => expect(envois.length).toBeGreaterThan(0));
        useRessourcesDeTableStore.setState({ reserves: { camp: { Impulsion: 3 } } });
        await vi.waitFor(() => expect(envois.some(p => p.session?.reservesDeTable?.Impulsion === 3)).toBe(true), { timeout: 3000 });
    });
});
