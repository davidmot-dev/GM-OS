import { describe, expect, it } from 'vitest';
import { cartesDeLAtlasPourLaTable } from './cartesDeLAtlasPourLaTable';
import { echelleDeLAtlas } from '../map/echelle/regleDeLaTablette';
import type { AtlasMap } from '../../types/chronicle.types';
import type { EchelleDeCarte } from '../map/echelle/echelle';

/**
 * **L'échelle part avec chaque carte de l'Atlas vers les tablettes** — chantier « L'échelle
 * des cartes et les portées des pilotes », T19 (C21).
 */

const calee: EchelleDeCarte = {
    caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: 1.5, unite: 'm',
    provenance: { taille: 'calee', valeur: 'calee' }, acceptee: true,
};
const carte = (id: string, fileUrl: string): AtlasMap => ({
    id, name: id, fileUrl, isVideo: false, type: 'battlemap', narrativeDescription: '', gmNotes: '',
    linkedEntities: [], campaignId: 'c1', isVisited: true,
});
const envoyable = async (adresse: string) => `http://192.168.1.10:3001/temp/${adresse}`;

describe('les cartes de l’Atlas pour la tablette', () => {
    it('l’échelle se lit sous l’adresse d’origine, même quand l’image change d’adresse', async () => {
        const [station] = await cartesDeLAtlasPourLaTable([carte('station', 'm-station')], { 'm-station': calee }, envoyable);
        expect(station.fileUrl).toBe('http://192.168.1.10:3001/temp/m-station');
        expect(echelleDeLAtlas(station)).toEqual(calee);
    });

    it('une carte sans échelle rangée part sans échelle : la tablette n’offre pas la règle', async () => {
        const [cave] = await cartesDeLAtlasPourLaTable([carte('cave', 'm-cave')], { 'm-station': calee }, envoyable);
        expect(cave.echelle).toBeNull();
        expect(echelleDeLAtlas(cave)).toBeNull();
    });

    it('l’Atlas du meneur n’est pas touché', async () => {
        const origine = carte('station', 'm-station');
        await cartesDeLAtlasPourLaTable([origine], { 'm-station': calee }, envoyable);
        expect(origine).not.toHaveProperty('echelle');
        expect(origine.fileUrl).toBe('m-station');
    });
});
