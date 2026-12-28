import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** **Le pilote et ses paquets importés, côté meneur** — registre § 381, T10 (C16 à C18). */
vi.mock('../../../stores/useToastStore', () => ({ gmToast: vi.fn() }));
vi.mock('../../session/logic/SessionBackupManager', async (original) => ({
    ...(await original<typeof import('../../session/logic/SessionBackupManager')>()),
    instantaneAvant: vi.fn(async () => ({ statut: 'ecrit' })),
}));
const { nexusService } = await import('./NexusService');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');
const { NEXUS_SCHEMA_VERSION } = await import('./nexus.types');

const JEU = 'jeu-maison';
const pilote = { id: JEU, name: 'Maison' };
const paquet = (id: string, dossierId?: string) => ({
    id, name: `Paquet ${id}`, systemId: JEU, cardCount: 2, folderPath: 'x', format: 'poker', orientation: 'portrait', useDiscard: true,
    ...(dossierId ? { importe: { dossierId, le: '' } } : {}),
});
const pontInitial = window.appBridge;
const poserLesPaquets = vi.fn(async (_f: string, _p: object[]) => ({ neufs: ['doss-2'], refuses: [] as string[] }));
const effacer = vi.fn(async () => true);
const exportBundle = vi.fn();
let paquets: object[] | undefined;

beforeEach(() => {
    vi.clearAllMocks();
    useSessionOSStore.setState({ decks: [paquet('d1', 'doss-1')], customGameDrivers: [pilote], customSheetTemplates: [] } as never);
    window.appBridge = { ...pontInitial, paquets: { effacer }, nexus: {
        selectImportFile: async () => 'maison.gmos-driver',
        selectExportPath: async () => 'sortie',
        importBundle: async () => ({
            success: true, assetData: {}, stateJson: JSON.stringify({ gameDriver: pilote, paquets }),
            manifestJson: JSON.stringify({ schemaVersion: NEXUS_SCHEMA_VERSION, bundleType: 'driver', driverId: JEU, driverName: 'Maison', exportedAt: 'x', assetMap: [] }),
        }),
        poserLesPaquets, exportBundle,
    } } as unknown as Window['appBridge'];
});
afterEach(() => { window.appBridge = pontInitial; vi.restoreAllMocks(); });
const ids = () => useSessionOSStore.getState().decks.map(d => d.id);
const importer = (strategy: 'replace' | 'clone' | 'cancel' = 'replace') => nexusService.importBundle(async () => ({ strategy }));

describe('import', () => {
    it('ne pose que les images des paquets qui entrent, et le dit', async () => {
        paquets = [paquet('d1', 'doss-1'), paquet('d2', 'doss-2'), paquet('d3')];
        const { bilan } = await importer();
        expect(poserLesPaquets).toHaveBeenCalledExactlyOnceWith('maison.gmos-driver', [{ dossierId: 'doss-2', cartes: 2 }]);
        expect(ids()).toEqual(['d1', 'd2', 'd3']);
        expect(bilan!.join('\n')).toContain('Dont 1 paquet(s) importé(s)');
    });

    it('chaque paquet qui entre a sa pioche ; celui du poste garde la sienne', async () => {
        const enCours = { deckId: 'd1', remainingIndices: [2], discardedIndices: [1], currentCardIndex: null, enMain: [] };
        useSessionOSStore.setState({ deckStates: { d1: enCours } });
        paquets = [paquet('d1', 'doss-1'), paquet('d2', 'doss-2'), paquet('d3')];
        await importer();
        const etats = useSessionOSStore.getState().deckStates;
        expect(etats.d1).toEqual(enCours);
        for (const id of ['d2', 'd3']) expect([...etats[id].remainingIndices].sort()).toEqual([1, 2]);
    });

    it('un paquet aux images illisibles n’entre pas, et se nomme', async () => {
        paquets = [paquet('d2', 'doss-2'), paquet('d3')];
        poserLesPaquets.mockResolvedValueOnce({ neufs: [], refuses: ['doss-2'] });
        const { bilan } = await importer();
        expect(ids()).toEqual(['d1', 'd3']);
        expect(bilan!.some(l => l.startsWith('⚠️') && l.includes('Paquet d2'))).toBe(true);
    });

    it('la copie d’un pilote cite les mêmes images que l’original', async () => {
        paquets = [paquet('d1', 'doss-1')];
        await importer('clone');
        const copie = useSessionOSStore.getState().decks[1];
        expect(copie.id).not.toBe('d1');
        expect(copie.importe!.dossierId).toBe('doss-1');
        expect(poserLesPaquets).toHaveBeenCalledWith('maison.gmos-driver', [{ dossierId: 'doss-1', cartes: 2 }]);
    });

    it('une archive d’avant n’appelle rien (C18) ; « Annuler » non plus', async () => {
        paquets = [paquet('d3')];
        expect((await importer()).success).toBe(true);
        expect(ids()).toEqual(['d1', 'd3']);
        paquets = [paquet('d2', 'doss-2')];
        await importer('cancel');
        expect(poserLesPaquets).not.toHaveBeenCalled();
    });

    it('si le pilote n’entre pas, les images qu’on vient de poser repartent', async () => {
        paquets = [paquet('d2', 'doss-2')];
        vi.spyOn(nexusService as unknown as { injectDriverState: () => void }, 'injectDriverState').mockImplementation(() => { throw new Error('non'); });
        expect((await importer()).success).toBe(false);
        expect(effacer).toHaveBeenCalledExactlyOnceWith('doss-2', ['doss-1']);
    });
});

describe('export (C16)', () => {
    it('annonce le nombre, le poids, le texte qui reste et les paquets laissés', async () => {
        exportBundle.mockResolvedValue({ success: true, missingAssets: [], paquetsImportes: { nombre: 3, octets: 12.5 * 1024 * 1024, sansImages: ['Perdu'] } });
        const bilan = (await nexusService.exportDriverBundle(JEU)).bilan!.join('\n');
        expect(bilan).toContain('3 dans l\'archive, images comprises (12,5 Mo)');
        expect(bilan).toContain('Le texte de leurs cartes reste sur ce poste');
        expect(bilan).toMatch(/⚠️ 1 .*Perdu/);
        expect(JSON.parse(exportBundle.mock.calls[0][2] as string).paquets).toHaveLength(1);
    });
    it('ne dit rien quand il n’y en a pas', async () => {
        exportBundle.mockResolvedValue({ success: true, missingAssets: [] });
        expect((await nexusService.exportDriverBundle(JEU)).bilan).toBeUndefined();
    });
});
