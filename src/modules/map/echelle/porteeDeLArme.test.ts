import { describe, expect, it } from 'vitest';
import { armesDeLaFiche, champsDesArmes, lireLaPorteeDeLArme, seuilsDeLArme } from './porteeDeLArme';
import type { TacticalConfig } from '../../../types/drivers';

/*
 * **La portée d'une arme, telle qu'elle est écrite sur la fiche** — chantier « L'échelle des
 * cartes et les portées des pilotes », T9 (C20). Les catalogues l'écrivent chacun à leur façon :
 * « 3-10/25/40 » (Torg), « 50 m » (Traveller, BRP), « Courte » (Alien). On lit des longueurs, on
 * n'invente rien : ce qui ne se lit pas fait demander la portée au meneur.
 */

describe('lireLaPorteeDeLArme', () => {
    it('« 50 m » : une portée de base, en mètres', () => {
        expect(lireLaPorteeDeLArme('50 m')).toEqual({ segments: [50], unite: 'm' });
        expect(lireLaPorteeDeLArme('50 mètres')).toEqual({ segments: [50], unite: 'm' });
        expect(lireLaPorteeDeLArme('30 pieds')).toEqual({ segments: [30], unite: 'pieds' });
    });

    it('« 50 » : un nombre seul, sans unité écrite', () => {
        expect(lireLaPorteeDeLArme('50')).toEqual({ segments: [50], unite: null });
    });

    it('« 3-10/25/40 » (Torg) : trois segments, le dernier nombre de chacun', () => {
        expect(lireLaPorteeDeLArme('3-10/25/40')).toEqual({ segments: [10, 25, 40], unite: null });
        expect(lireLaPorteeDeLArme(' 10 / 25 / 40 m ')).toEqual({ segments: [10, 25, 40], unite: 'm' });
    });

    it('la virgule décimale', () => {
        expect(lireLaPorteeDeLArme('12,5 m')).toEqual({ segments: [12.5], unite: 'm' });
    });

    it('ce qui n’est pas une longueur ne se lit pas', () => {
        expect(lireLaPorteeDeLArme('Courte')).toBeNull();      // Alien : une bande, pas une longueur
        expect(lireLaPorteeDeLArme('PUI+2')).toBeNull();       // une formule
        expect(lireLaPorteeDeLArme('Force × 3 m')).toBeNull();
        expect(lireLaPorteeDeLArme('')).toBeNull();
        expect(lireLaPorteeDeLArme('   ')).toBeNull();
        expect(lireLaPorteeDeLArme(undefined)).toBeNull();
        expect(lireLaPorteeDeLArme('–')).toBeNull();
    });

    it('des segments qui reculent, ou une portée nulle, ne se lisent pas', () => {
        expect(lireLaPorteeDeLArme('40/25')).toBeNull();
        expect(lireLaPorteeDeLArme('0')).toBeNull();
        expect(lireLaPorteeDeLArme('10//40')).toBeNull();
    });

    it('deux unités différentes ne se lisent pas', () => {
        expect(lireLaPorteeDeLArme('10 m / 40 pieds')).toBeNull();
        expect(lireLaPorteeDeLArme('10 m / 40 m')).toEqual({ segments: [10, 40], unite: 'm' });
    });
});

describe('seuilsDeLArme', () => {
    const brp: TacticalConfig = {
        uniteDeDistance: 'mètres',
        mesure: 'arme',
        useTacticalAI: true,
        ranges: {
            contact: { label: 'au contact', maxUnits: 1, modifier: 0 },
            courte: { label: 'portée de base', maxUnits: 0, modifier: 0, multipleDeLaPortee: 1 },
            moyenne: { label: "jusqu'au double", maxUnits: 0, modifier: -20, multipleDeLaPortee: 2 },
            longue: { label: "jusqu'au quadruple", maxUnits: 0, modifier: -40, multipleDeLaPortee: 4 },
            extreme: { label: 'au-delà', maxUnits: 0, modifier: -80 },
        },
    };

    it('une bande à multiple vaut le multiple de la portée de base ; une bande sans facteur garde son seuil', () => {
        const s = seuilsDeLArme(brp, { segments: [50], unite: 'm' });
        expect(s.ranges.contact.maxUnits).toBe(1);
        expect(s.ranges.courte.maxUnits).toBe(50);
        expect(s.ranges.moyenne.maxUnits).toBe(100);
        expect(s.ranges.longue.maxUnits).toBe(200);
        // Une bande extrême sans facteur ramasse tout ce qui est au-delà.
        expect(s.horsDePorteeAuDela).toBeNull();
    });

    it('une bande à rang prend le segment écrit ; un rang que l’arme n’écrit pas est inatteignable', () => {
        const aRang: TacticalConfig = {
            ...brp,
            ranges: {
                contact: { label: 'corps à corps', maxUnits: 1, modifier: 0 },
                courte: { label: 'Courte', maxUnits: 0, modifier: 0, rangDansLaPortee: 1 },
                moyenne: { label: 'Moyenne', maxUnits: 0, modifier: -2, rangDansLaPortee: 2 },
                longue: { label: 'Longue', maxUnits: 0, modifier: -4, rangDansLaPortee: 3 },
                extreme: { label: 'Extrême', maxUnits: 0, modifier: -8, rangDansLaPortee: 4 },
            },
        };
        const s = seuilsDeLArme(aRang, { segments: [10, 25], unite: null });
        expect(s.ranges.courte.maxUnits).toBe(10);
        expect(s.ranges.moyenne.maxUnits).toBe(25);
        expect(s.ranges.longue.maxUnits).toBe(25);
        // L'extrême a un rang : au-delà de lui, l'arme ne porte plus.
        expect(s.horsDePorteeAuDela).toBe(25);
    });

    it('sans bande extrême déclarée, au-delà de la dernière bande, l’arme ne porte plus', () => {
        const sansExtreme = { ...brp, ranges: { contact: brp.ranges.contact, courte: brp.ranges.courte, moyenne: brp.ranges.moyenne, longue: brp.ranges.longue } } as unknown as TacticalConfig;
        const s = seuilsDeLArme(sansExtreme, { segments: [50], unite: 'm' });
        expect(s.horsDePorteeAuDela).toBe(200);
        // Les cinq bandes sont fournies : `getRangeInfo` n'a rien à suppléer.
        expect(Object.keys(s.ranges)).toEqual(['contact', 'courte', 'moyenne', 'longue', 'extreme']);
    });
});

describe('armesDeLaFiche', () => {
    const champs = { noms: 'armes', portees: 'armes_portees' };

    it('apparie les lignes des noms et des portées, comme Alien', () => {
        const fiche = { armes: 'Revolver\nFusil\n\nCouteau', armes_portees: '15 m\n50 m\n\n' };
        expect(armesDeLaFiche(fiche, champs)).toEqual([
            { nom: 'Revolver', portee: '15 m' },
            { nom: 'Fusil', portee: '50 m' },
            { nom: 'Couteau', portee: '' },
        ]);
    });

    it('rien sans champs, ni sur une fiche vide', () => {
        expect(armesDeLaFiche({ armes: 'Revolver' }, null)).toEqual([]);
        expect(armesDeLaFiche({}, champs)).toEqual([]);
    });

    /*
     * T21 (12/12) : Delta Green, Degenesis, Traveller et RuneQuest rangent chaque arme dans ses
     * propres champs numérotés. Le pilote l'écrit par un motif : « arme{n} » et « arme{n}_portee ».
     */
    it('lit des champs numérotés par un motif, dans l’ordre des numéros, sans les lignes vides', () => {
        const fiche = {
            arme_10: 'Canon', arme_10_portee: '1 km',
            arme_2: 'Fusil', arme_2_portee: '50 m',
            arme_1: 'Pistolet', arme_1_portee: '10 m',
            arme_3: '  ', arme_3_portee: '30 m',
            arme_4: 'Couteau',
            arme_1_degats: '3D6',
        };
        expect(armesDeLaFiche(fiche, { noms: 'arme_{n}', portees: 'arme_{n}_portee' })).toEqual([
            { nom: 'Pistolet', portee: '10 m' },
            { nom: 'Fusil', portee: '50 m' },
            { nom: 'Couteau', portee: '' },
            { nom: 'Canon', portee: '1 km' },
        ]);
    });

    it('un motif sans tiret (« tir{n}_nom ») ne prend pas les champs voisins', () => {
        const fiche = { tir1_nom: 'Arc', tir1_portee: '90 m', tir1: 45, tir12_nom: 'Fronde', tir12_portee: '80 m', tir1_nom_x: 'non' };
        expect(armesDeLaFiche(fiche, { noms: 'tir{n}_nom', portees: 'tir{n}_portee' })).toEqual([
            { nom: 'Arc', portee: '90 m' },
            { nom: 'Fronde', portee: '80 m' },
        ]);
    });

    it('un nombre en guise de nom se lit comme un mot', () => {
        expect(armesDeLaFiche({ a1: 12, a1_p: 30 }, { noms: 'a{n}', portees: 'a{n}_p' })).toEqual([{ nom: '12', portee: '30' }]);
    });
});

describe('champsDesArmes', () => {
    it('le bloc tactique du pilote d’abord', () => {
        expect(champsDesArmes({ tactical: { armes: { noms: 'a', portees: 'b' } } } as never)).toEqual({ noms: 'a', portees: 'b' });
    });

    it('sinon les champs d’équipement de la famille Alien, s’ils ont une portée', () => {
        const driver = { jet: { alien: { equipement: { noms: 'armes', bonus: 'b', degats: 'd', portees: 'p' } } } } as never;
        expect(champsDesArmes(driver)).toEqual({ noms: 'armes', portees: 'p' });
    });

    it('sinon rien', () => {
        expect(champsDesArmes(undefined)).toBeNull();
        expect(champsDesArmes({} as never)).toBeNull();
    });
});
