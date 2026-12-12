import { beforeEach, describe, expect, it } from 'vitest';
import { construireLaSauvegarde, SessionService } from './SessionService';
import { useMapStore } from '../modules/map/useMapStore';
import { validateSession } from '../types/schemas';
import { echelleDUnAncienPreset, type EchelleDeCarte } from '../modules/map/echelle/echelle';

/**
 * **L'échelle de chaque carte entre dans la sauvegarde automatique** — chantier « L'échelle
 * des cartes et les portées des pilotes », T6, C8.
 *
 * Le registre des échelles vit dans le `localStorage` du magasin de cartes. Sans cette
 * ligne, la sauvegarde qui a tout ramené le 2026-09-11 ne l'aurait pas ramené : la même
 * question que pour les tuiles de Light-OS, *« qui écrit une donnée que personne ne
 * ramasse ? »*.
 */

const calee: EchelleDeCarte = {
    caseEnPixels: 72,
    decalage: { x: 3, y: 4 },
    valeurDUneCase: 1.5,
    unite: 'm',
    provenance: { taille: 'grille-reperee', valeur: 'calee' },
    acceptee: true,
};

beforeEach(() => {
    useMapStore.setState({
        mapUrl: null,
        echellesDesCartes: { 'taverne.jpg': calee },
        echelle: null,
        mapPresets: [],
        dangerZonePresets: [],
    } as never);
});

describe('les échelles des cartes entrent dans la sauvegarde', () => {
    it('la sauvegarde porte le registre des échelles', () => {
        expect(construireLaSauvegarde().modules.map?.echellesDesCartes).toEqual({ 'taverne.jpg': calee });
    });

    it('et le schéma le laisse traverser', () => {
        const relue = validateSession(construireLaSauvegarde());
        expect(
            relue.modules.map?.echellesDesCartes,
            'les échelles ont été jetées à la validation — `modules.map` ne les nomme pas',
        ).toEqual({ 'taverne.jpg': calee });
    });
});

describe('la restauration rend les échelles', () => {
    it('l’échelle restaurée d’une carte remplace l’actuelle, les autres cartes gardent la leur', async () => {
        useMapStore.setState({
            echellesDesCartes: { 'taverne.jpg': echelleDUnAncienPreset(50), 'crypte.jpg': calee },
        } as never);
        await SessionService.distributeData(validateSession({
            modules: { map: { echellesDesCartes: { 'taverne.jpg': calee, 'abime.jpg': { pas: 'une échelle' } } } },
        }));
        expect(useMapStore.getState().echellesDesCartes).toEqual({ 'taverne.jpg': calee, 'crypte.jpg': calee });
    });

    it('la carte chargée reprend aussitôt son échelle restaurée', async () => {
        useMapStore.setState({ mapUrl: 'port.jpg', echellesDesCartes: {}, echelle: null, gridSize: 50 } as never);
        await SessionService.distributeData(validateSession({
            modules: { map: { echellesDesCartes: { 'port.jpg': calee } } },
        }));
        expect(useMapStore.getState().echelle).toEqual(calee);
        expect(useMapStore.getState().gridSize).toBe(72);
    });

    it('une sauvegarde sans échelles, ou d’avant ce jour, ne vide rien', async () => {
        await SessionService.distributeData(validateSession({ modules: { map: { echellesDesCartes: {} } } }));
        await SessionService.distributeData(validateSession({ modules: { map: { mapPresets: [] } } }));
        expect(useMapStore.getState().echellesDesCartes).toEqual({ 'taverne.jpg': calee });
    });
});
