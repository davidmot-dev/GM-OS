import { describe, expect, it } from 'vitest';
import { estMesureProjetee, memesMesures, mesureAProjeter } from './mesureProjetee';
import { lireDonneesDuHub } from '../../remote/lectureDuHub';

/**
 * **La règle et les cercles du meneur, vers la table** — chantier « L'échelle des cartes et les
 * portées des pilotes », T18 (C22).
 */

const cercles = {
    cercles: [
        { category: 'Contact', label: 'Contact', rayonEnPixels: 33, modifier: 0 },
        { category: 'Courte', label: 'Courte', rayonEnPixels: 500, modifier: 0 },
    ],
    auDela: { category: 'Extrême', label: 'Extrême', modifier: -8 },
};

describe('la mesure à projeter', () => {
    it('la règle part avec son texte déjà écrit', () => {
        const m = mesureAProjeter({ trait: { a: { x: 0, y: 0 }, b: { x: 1200, y: 0 } }, texteDeLaRegle: '36 m — Moyenne (−2)', pion: null, cercles: null });
        expect(m).toEqual({ regle: { a: { x: 0, y: 0 }, b: { x: 1200, y: 0 }, texte: '36 m — Moyenne (−2)' }, cercles: null });
    });

    it('les cercles partent avec leur centre, leurs rayons et le nom de l’au-delà', () => {
        const m = mesureAProjeter({ trait: null, texteDeLaRegle: null, pion: { x: 100, y: 200 }, cercles });
        expect(m?.regle).toBeNull();
        expect(m?.cercles).toEqual({
            centre: { x: 100, y: 200 },
            cercles: [
                { category: 'Contact', label: 'Contact', rayonEnPixels: 33 },
                { category: 'Courte', label: 'Courte', rayonEnPixels: 500 },
            ],
            auDela: 'Extrême',
        });
    });

    it('rien à montrer : rien ne part', () => {
        expect(mesureAProjeter({ trait: null, texteDeLaRegle: null, pion: null, cercles: null })).toBeNull();
        // Un trait sans libellé (un simple clic) ne se projette pas.
        expect(mesureAProjeter({ trait: { a: { x: 0, y: 0 }, b: { x: 0, y: 0 } }, texteDeLaRegle: null, pion: null, cercles: null })).toBeNull();
        // Des cercles impossibles (aucun cercle) non plus : l'explication reste chez le meneur.
        expect(mesureAProjeter({ trait: null, texteDeLaRegle: null, pion: { x: 1, y: 1 }, cercles: { cercles: [], auDela: null } })).toBeNull();
    });

    it('deux mesures identiques ne se renvoient pas', () => {
        const a = mesureAProjeter({ trait: null, texteDeLaRegle: null, pion: { x: 100, y: 200 }, cercles });
        const b = mesureAProjeter({ trait: null, texteDeLaRegle: null, pion: { x: 100, y: 200 }, cercles });
        expect(memesMesures(a, b)).toBe(true);
        expect(memesMesures(a, null)).toBe(false);
        expect(memesMesures(null, undefined)).toBe(true);
    });
});

describe('la relecture à la frontière du transport', () => {
    const valide = { regle: { a: { x: 0, y: 0 }, b: { x: 10, y: 0 }, texte: '1 case' }, cercles: null };

    it('accepte une mesure entière, ou rien', () => {
        expect(estMesureProjetee(valide)).toBe(true);
        expect(estMesureProjetee(null)).toBe(true);
        expect(estMesureProjetee({ regle: null, cercles: { centre: { x: 1, y: 1 }, cercles: [{ category: 'Courte', label: 'Courte', rayonEnPixels: 5 }], auDela: null } })).toBe(true);
    });

    it('refuse une mesure abîmée', () => {
        expect(estMesureProjetee({ regle: { a: { x: 0 }, b: { x: 1, y: 1 }, texte: 'x' }, cercles: null })).toBe(false);
        expect(estMesureProjetee({ regle: null, cercles: { centre: { x: 1, y: 1 }, cercles: [{ category: 'C', label: 'C', rayonEnPixels: -5 }], auDela: null } })).toBe(false);
        expect(estMesureProjetee('règle')).toBe(false);
    });

    it('le Player Hub lit la mesure projetée avec la carte', () => {
        expect(lireDonneesDuHub({ map: { projectedMesure: valide } })?.map?.projectedMesure).toEqual(valide);
        expect(lireDonneesDuHub({ map: { projectedMesure: null } })?.map?.projectedMesure).toBeNull();
        // Une mesure abîmée fait refuser la carte, comme tout champ illisible.
        expect(lireDonneesDuHub({ map: { projectedMesure: { regle: 'x', cercles: null } } })).toBeNull();
    });
});
