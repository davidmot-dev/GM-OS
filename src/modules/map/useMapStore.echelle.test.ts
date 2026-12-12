import { beforeEach, describe, expect, it } from 'vitest';
import { decalageDeLaGrille, useMapStore } from './useMapStore';
import { echelleDUnAncienPreset, type EchelleDeCarte } from './echelle/echelle';
import { cleDeLaCarte } from './echelle/registreDesEchelles';

/**
 * **Chaque carte garde son échelle** — chantier « L'échelle des cartes et les portées des
 * pilotes », T6 (C5 pour le magasin, C7, C8 pour le redémarrage et les presets).
 *
 * Avant : une seule taille de grille pour toutes les cartes, et une carte neuve héritait de
 * celle de la précédente. Les cinq chemins de chargement (médiathèque, Atlas, scène en cours,
 * lieux, storyboard) passent tous par `setMap` : c'est là que l'échelle se reprend.
 */

const calee: EchelleDeCarte = {
    caseEnPixels: 72,
    decalage: { x: 3, y: 4 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'calee' },
    acceptee: false,
};

const etat = () => useMapStore.getState();

beforeEach(() => {
    useMapStore.setState({
        mapUrl: null,
        mapName: null,
        gridSize: 50,
        echellesDesCartes: {},
        echelle: null,
        propositionDEchelle: null,
        mapPresets: [],
        projectionTarget: null,
    } as never);
});

describe('une échelle par carte (C7)', () => {
    it('charger A, la caler, charger B puis A retrouve celle de A ; B n’a pas celle de A', async () => {
        await etat().setMap('a.jpg', false, 'A');
        etat().accepterLEchelle(calee);
        expect(etat().echelle).toEqual({ ...calee, acceptee: true });
        expect(etat().gridSize).toBe(72);

        await etat().setMap('b.jpg', false, 'B');
        expect(etat().echelle).toBeNull();
        expect(etat().gridSize).toBe(50);

        await etat().setMap('a.jpg', false, 'A');
        expect(etat().echelle).toEqual({ ...calee, acceptee: true });
        expect(etat().gridSize).toBe(72);
    });

    it('la taille réglée au curseur se range pour la carte en cours', async () => {
        await etat().setMap('a.jpg');
        etat().setGridSize(64);
        expect(etat().echelle).toMatchObject({
            caseEnPixels: 64,
            valeurDUneCase: null,
            provenance: { taille: 'a-la-main', valeur: 'inconnue' },
            acceptee: true,
        });

        await etat().setMap('b.jpg');
        expect(etat().gridSize).toBe(50);
        await etat().setMap('a.jpg');
        expect(etat().gridSize).toBe(64);
    });

    it('le curseur garde la valeur déjà calée d’une case', async () => {
        await etat().setMap('a.jpg');
        etat().accepterLEchelle(calee);
        etat().setGridSize(80);
        expect(etat().echelle).toMatchObject({
            caseEnPixels: 80,
            valeurDUneCase: 1.5,
            provenance: { taille: 'a-la-main', valeur: 'calee' },
        });
    });

    it('sans carte, le curseur règle la grille sans rien ranger', () => {
        etat().setGridSize(90);
        expect(etat().gridSize).toBe(90);
        expect(etat().echellesDesCartes).toEqual({});
        expect(etat().echelle).toBeNull();
    });

    it('fermer la carte retire l’échelle courante sans toucher au registre', async () => {
        await etat().setMap('a.jpg');
        etat().accepterLEchelle(calee);
        await etat().setMap(null);
        expect(etat().echelle).toBeNull();
        expect(Object.keys(etat().echellesDesCartes)).toEqual(['a.jpg']);
    });
});

describe('rien ne s’applique sans l’accord du meneur (C5, magasin)', () => {
    it('une proposition attend : ni l’échelle ni la grille ne changent', async () => {
        await etat().setMap('a.jpg');
        etat().proposerUneEchelle('a.jpg', calee);
        expect(etat().propositionDEchelle).toEqual({ mapUrl: 'a.jpg', echelle: calee });
        expect(etat().echelle).toBeNull();
        expect(etat().gridSize).toBe(50);
        expect(etat().echellesDesCartes).toEqual({});
    });

    it('une proposition calculée pour une autre carte est ignorée (elle arrive trop tard)', async () => {
        await etat().setMap('b.jpg');
        etat().proposerUneEchelle('a.jpg', calee);
        expect(etat().propositionDEchelle).toBeNull();
    });

    it('accepter applique, range et retire la proposition', async () => {
        await etat().setMap('a.jpg');
        etat().proposerUneEchelle('a.jpg', calee);
        etat().accepterLEchelle(calee);
        expect(etat().propositionDEchelle).toBeNull();
        expect(etat().echellesDesCartes['a.jpg']).toEqual({ ...calee, acceptee: true });
    });

    it('changer de carte retire la proposition en attente', async () => {
        await etat().setMap('a.jpg');
        etat().proposerUneEchelle('a.jpg', calee);
        await etat().setMap('b.jpg');
        expect(etat().propositionDEchelle).toBeNull();
    });

    it('« carte sans échelle » se range comme une décision : la valeur est inconnue, la grille reste', async () => {
        await etat().setMap('a.jpg');
        etat().setGridSize(70);
        etat().proposerUneEchelle('a.jpg', calee);
        etat().carteSansEchelle();
        expect(etat().propositionDEchelle).toBeNull();
        expect(etat().echelle).toMatchObject({
            caseEnPixels: 70,
            valeurDUneCase: null,
            provenance: { valeur: 'inconnue' },
            acceptee: true,
        });
        await etat().setMap('b.jpg');
        await etat().setMap('a.jpg');
        expect(etat().echelle?.valeurDUneCase).toBeNull();
        expect(etat().gridSize).toBe(70);
    });

    it('sans carte, accepter et « sans échelle » ne font rien', () => {
        etat().accepterLEchelle(calee);
        etat().carteSansEchelle();
        expect(etat().echelle).toBeNull();
        expect(etat().echellesDesCartes).toEqual({});
    });
});

describe('les presets portent l’échelle (C8)', () => {
    it('un preset enregistré emporte l’échelle et la rend', async () => {
        await etat().setMap('a.jpg');
        etat().accepterLEchelle(calee);
        etat().saveCurrentAsPreset('Taverne');
        const preset = etat().mapPresets[0];
        expect(preset.echelle).toEqual({ ...calee, acceptee: true });

        useMapStore.setState({ echellesDesCartes: {}, echelle: null, gridSize: 50 } as never);
        await etat().loadPreset(preset.id);
        expect(etat().echelle).toEqual({ ...calee, acceptee: true });
        expect(etat().gridSize).toBe(72);
        expect(etat().echellesDesCartes['a.jpg']).toEqual({ ...calee, acceptee: true });
    });

    it('un preset ancien, sans échelle, se charge tel quel et se déclare « valeur inconnue »', async () => {
        useMapStore.setState({
            mapPresets: [{ id: 'vieux', name: 'Vieux', mapUrl: 'crypte.jpg', mapName: 'Crypte',
                isVideo: false, tokens: [], dangerZones: [], magicEffects: [], weatherType: 'none',
                weatherIntensity: 0.5, timeOfDay: 'day', isGridEnabled: true, gridSize: 55,
                gridColor: '#fff', gridOpacity: 0.2, fogDataUrl: null, mapWidth: 0, mapHeight: 0,
                zoom: 1, panX: 0, panY: 0 }],
        } as never);
        await etat().loadPreset('vieux');
        expect(etat().gridSize).toBe(55);
        expect(etat().echelle).toEqual(echelleDUnAncienPreset(55));
        expect(etat().echellesDesCartes['crypte.jpg']).toEqual(echelleDUnAncienPreset(55));
    });

    it('un preset ne remplace pas l’échelle déjà rangée pour sa carte', async () => {
        await etat().setMap('crypte.jpg');
        etat().accepterLEchelle({ ...calee, caseEnPixels: 55 });
        useMapStore.setState({
            mapPresets: [{ id: 'vieux', name: 'Vieux', mapUrl: 'crypte.jpg', mapName: 'Crypte',
                isVideo: false, tokens: [], dangerZones: [], magicEffects: [], weatherType: 'none',
                weatherIntensity: 0.5, timeOfDay: 'day', isGridEnabled: true, gridSize: 55,
                gridColor: '#fff', gridOpacity: 0.2, fogDataUrl: null, mapWidth: 0, mapHeight: 0,
                zoom: 1, panX: 0, panY: 0 }],
        } as never);
        await etat().loadPreset('vieux');
        // Même taille : c'est l'échelle rangée, avec sa valeur calée, qui s'applique.
        expect(etat().echelle).toEqual({ ...calee, caseEnPixels: 55, acceptee: true });
        expect(etat().echellesDesCartes['crypte.jpg'].valeurDUneCase).toBe(1.5);
    });
});

describe('le redémarrage (C8)', () => {
    const { partialize, merge } = useMapStore.persist.getOptions();

    it('le registre est persisté ; la proposition en attente et l’échelle courante non', async () => {
        await etat().setMap('a.jpg');
        etat().accepterLEchelle(calee);
        etat().proposerUneEchelle('a.jpg', calee);
        const persiste = partialize!(etat()) as Record<string, unknown>;
        expect(persiste.echellesDesCartes).toEqual({ 'a.jpg': { ...calee, acceptee: true } });
        expect(persiste).not.toHaveProperty('propositionDEchelle');
        expect(persiste).not.toHaveProperty('echelle');
    });

    it('au démarrage, l’échelle courante se déduit du registre et de la carte rangée', () => {
        const fusion = merge!(
            { mapUrl: 'a.jpg', gridSize: 72, echellesDesCartes: { 'a.jpg': calee, 'b.jpg': { abime: true } } },
            etat(),
        );
        expect(fusion.echelle).toEqual(calee);
        expect(Object.keys(fusion.echellesDesCartes)).toEqual(['a.jpg']);
    });

    it('un magasin d’avant les échelles reçoit la taille de la carte en cours et de chaque preset', () => {
        const fusion = merge!(
            { mapUrl: 'a.jpg', gridSize: 70, mapPresets: [{ mapUrl: 'crypte.jpg', gridSize: 55 }] },
            etat(),
        );
        expect(fusion.echellesDesCartes).toEqual({
            'a.jpg': echelleDUnAncienPreset(70),
            'crypte.jpg': echelleDUnAncienPreset(55),
        });
        expect(fusion.echelle).toEqual(echelleDUnAncienPreset(70));
        expect(fusion.gridSize).toBe(70);
    });

    it('un démarrage à vide ne plante pas', () => {
        const fusion = merge!(undefined, etat());
        expect(fusion.echellesDesCartes).toEqual({});
        expect(fusion.echelle).toBeNull();
    });
});

describe('une adresse démesurée', () => {
    it('une carte en « data: » se range sous son empreinte, pas sous toute son image', async () => {
        const longue = `data:image/png;base64,${'Q'.repeat(4000)}`;
        await etat().setMap(longue);
        etat().accepterLEchelle(calee);
        expect(Object.keys(etat().echellesDesCartes)).toEqual([cleDeLaCarte(longue)]);
        await etat().setMap('b.jpg');
        await etat().setMap(longue);
        expect(etat().gridSize).toBe(72);
    });
});

describe('la grille projetée suit le décalage de la carte (T13, C6)', () => {
    it('accepter une échelle décalée, carte projetée : le décalage part avec la taille', async () => {
        await etat().setMap('a.jpg');
        useMapStore.setState({ projectionTarget: 'hub' } as never);
        etat().accepterLEchelle(calee);
        expect(etat().projectedGridSize).toBe(72);
        expect(etat().projectedGridDecalage).toEqual({ x: 3, y: 4 });
    });

    it('une grille d’une autre taille que l’échelle repart de zéro', () => {
        expect(decalageDeLaGrille({ gridSize: 50, echelle: { ...calee, acceptee: true } })).toEqual({ x: 0, y: 0 });
        expect(decalageDeLaGrille({ gridSize: 72, echelle: { ...calee, acceptee: true } })).toEqual({ x: 3, y: 4 });
        expect(decalageDeLaGrille({ gridSize: 72, echelle: null })).toEqual({ x: 0, y: 0 });
    });
});

describe('ranger l’échelle d’une carte qu’on vient d’importer (T20, C19)', () => {
    const duVtt: EchelleDeCarte = {
        caseEnPixels: 140,
        decalage: { x: 0, y: 0 },
        valeurDUneCase: 5,
        unite: 'pieds',
        provenance: { taille: 'fichier-vtt', valeur: 'convention' },
        acceptee: true,
    };

    it('la range sous son adresse sans toucher à la carte chargée', async () => {
        await etat().setMap('m-carte-en-cours');
        etat().setGridSize(64);

        etat().rangerLEchelleDUneCarte('m-importee', duVtt);

        expect(etat().echellesDesCartes[cleDeLaCarte('m-importee')]).toEqual(duVtt);
        expect(etat().mapUrl).toBe('m-carte-en-cours');
        expect(etat().gridSize).toBe(64);
        expect(etat().echelle?.caseEnPixels).toBe(64);
    });

    it('la carte importée, chargée ensuite, reprend son échelle', async () => {
        etat().rangerLEchelleDUneCarte('m-importee', duVtt);
        await etat().setMap('m-importee');

        expect(etat().echelle).toEqual(duVtt);
        expect(etat().gridSize).toBe(140);
    });

    it('si c’est la carte chargée, la pose aussitôt', async () => {
        await etat().setMap('m-importee');
        etat().rangerLEchelleDUneCarte('m-importee', duVtt);

        expect(etat().echelle).toEqual(duVtt);
        expect(etat().gridSize).toBe(140);
    });

    it('refuse une échelle illisible', () => {
        etat().rangerLEchelleDUneCarte('m-importee', { caseEnPixels: -3 } as never);
        expect(etat().echellesDesCartes).toEqual({});
    });
});
