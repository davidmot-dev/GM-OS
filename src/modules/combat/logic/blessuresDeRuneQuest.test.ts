import { describe, expect, it } from 'vitest';
import type { Localisation } from '../../dice/systemes/runequest';
import {
    DELAIS_D_HEMORRAGIE, ROUNDS_PAR_TOUR_COMPLET, apresLeSoin, arreterLHemorragie, auPassageDuRound, blessureDuCoup,
    estAuSol, etatsDuCombattant, nAgitPas, roundsRestants, type Hemorragie,
} from './blessuresDeRuneQuest';
import { porterLeCoup, type ZoneDuCombattant } from './coupsDeRuneQuest';

/** Registre § 317, T1 — les exemples du livre de base, p. 146-149. */
const MEMBRES: Localisation[] = ['jambe-droite', 'jambe-gauche', 'bras-droit', 'bras-gauche'];
const zone = (cle: Localisation, pv: number, armure = 0, degats = 0): ZoneDuCombattant => ({
    cle, label: cle === 'tete' ? 'Tête' : cle[0].toUpperCase() + cle.slice(1), pv, armure, degats,
    champDesDegats: `degats_${cle}`, membre: MEMBRES.includes(cle),
});
const apres = (z: ZoneDuCombattant, degats: number) => ({ ...z, degats });

describe('les délais (p. 137, 148)', () => {
    it('dix minutes pour l’abdomen et la poitrine, cinq pour la tête, à 25 rounds le tour complet', () => {
        expect(ROUNDS_PAR_TOUR_COMPLET).toBe(25);
        expect(DELAIS_D_HEMORRAGIE).toEqual({ abdomen: 50, poitrine: 50, tete: 25 });
    });

    it('compte les rounds qui restent, sans descendre sous zéro', () => {
        const h: Hemorragie = { zone: 'poitrine', debut: 3, duree: 50 };
        expect(roundsRestants(h, 3)).toBe(50);
        expect(roundsRestants(h, 4)).toBe(49);
        expect(roundsRestants(h, 53)).toBe(0);
        expect(roundsRestants(h, 60)).toBe(0);
    });
});

describe('un coup porté ouvre une hémorragie (C1, C8)', () => {
    it('Vishi, poitrine à 6/6 : hors d’usage, 50 rounds (p. 148)', () => {
        const coup = porterLeCoup(zone('poitrine', 6), 6);
        expect(coup.atteinte).toBe('hors-d-usage');
        const b = blessureDuCoup(coup, 2, []);
        expect(b).toEqual({ hemorragies: [{ zone: 'poitrine', debut: 2, duree: 50 }], mortSurLeCoup: false });
    });

    it('Harmast, tête au double : l’hémorragie de 25 rounds court aussi (L1)', () => {
        const coup = porterLeCoup(zone('tete', 4, 1), 10);
        expect(coup.atteinte).toBe('double');
        expect(blessureDuCoup(coup, 1, []).hemorragies).toEqual([{ zone: 'tete', debut: 1, duree: 25 }]);
    });

    it('une zone vitale touchée sans être hors d’usage ne saigne pas', () => {
        expect(blessureDuCoup(porterLeCoup(zone('abdomen', 5), 4), 1, []).hemorragies).toEqual([]);
    });

    it('une armure qui arrête tout n’ouvre rien, même sur une zone déjà hors d’usage', () => {
        const coup = porterLeCoup(zone('abdomen', 5, 4, 5), 3);
        expect(coup.atteinte).toBe('arretee');
        expect(blessureDuCoup(coup, 4, []).hemorragies).toEqual([]);
    });

    it('un deuxième coup sur une hémorragie qui court ne la relance pas', () => {
        const avant: Hemorragie[] = [{ zone: 'abdomen', debut: 1, duree: 50 }];
        const coup = porterLeCoup(zone('abdomen', 5, 0, 5), 2);
        expect(blessureDuCoup(coup, 6, avant).hemorragies).toEqual(avant);
    });

    it('une blessure neuve sur une hémorragie arrêtée en ouvre une autre (p. 149)', () => {
        const avant: Hemorragie[] = [{ zone: 'abdomen', debut: 1, duree: 50, arretee: true }];
        const coup = porterLeCoup(zone('abdomen', 5, 0, 5), 2);
        expect(blessureDuCoup(coup, 6, avant).hemorragies).toEqual([{ zone: 'abdomen', debut: 6, duree: 50 }]);
    });

    it('garde les hémorragies des autres zones', () => {
        const avant: Hemorragie[] = [{ zone: 'tete', debut: 1, duree: 25 }];
        const b = blessureDuCoup(porterLeCoup(zone('poitrine', 6), 7), 3, avant);
        expect(b.hemorragies).toEqual([...avant, { zone: 'poitrine', debut: 3, duree: 50 }]);
    });

    it('le soldat lunar, tête au triple : mort sur le coup, pas d’hémorragie (p. 148)', () => {
        const coup = porterLeCoup(zone('tete', 6), 18);
        expect(coup.atteinte).toBe('triple');
        expect(blessureDuCoup(coup, 1, [])).toEqual({ hemorragies: [], mortSurLeCoup: true });
    });

    it('un membre au double ou au triple en un seul coup se note ; un membre ne saigne pas', () => {
        expect(blessureDuCoup(porterLeCoup(zone('bras-gauche', 2), 5), 1, []))
            .toEqual({ hemorragies: [], atteinte: { zone: 'bras-gauche', atteinte: 'double' }, mortSurLeCoup: false });
        expect(blessureDuCoup(porterLeCoup(zone('bras-gauche', 2), 8), 1, []).atteinte)
            .toEqual({ zone: 'bras-gauche', atteinte: 'triple' });
        expect(blessureDuCoup(porterLeCoup(zone('jambe-droite', 4), 4), 1, []).atteinte).toBeUndefined();
    });
});

describe('le soin arrête l’hémorragie (C4)', () => {
    const hemorragies: Hemorragie[] = [{ zone: 'poitrine', debut: 1, duree: 50 }, { zone: 'tete', debut: 2, duree: 25 }];

    it('une zone revenue sous ses PV ne saigne plus ; les autres continuent', () => {
        const zones = [zone('poitrine', 6, 0, 5), zone('tete', 4, 0, 4)];
        expect(apresLeSoin(zones, hemorragies)).toEqual([
            { zone: 'poitrine', debut: 1, duree: 50, arretee: true }, { zone: 'tete', debut: 2, duree: 25 },
        ]);
    });

    it('« Hémorragie arrêtée » vise une zone', () => {
        expect(arreterLHemorragie(hemorragies, 'tete')[1]).toEqual({ zone: 'tete', debut: 2, duree: 25, arretee: true });
        expect(arreterLHemorragie(hemorragies, 'tete')[0].arretee).toBeUndefined();
    });
});

describe('les états du combattant (C6, C7, L5, L6)', () => {
    const sain = [zone('jambe-droite', 4), zone('jambe-gauche', 4), zone('abdomen', 4), zone('poitrine', 5),
        zone('bras-droit', 3), zone('bras-gauche', 3), zone('tete', 4)];
    const blesser = (cle: Localisation, degats: number) => sain.map(z => (z.cle === cle ? apres(z, degats) : z));
    const etats = (...args: Parameters<typeof etatsDuCombattant>) => etatsDuCombattant(...args).map(e => e.etat);

    it('sain : aucun état, il agit', () => {
        expect(etatsDuCombattant(sain, 12)).toEqual([]);
        expect(nAgitPas(etatsDuCombattant(sain, 12))).toBeUndefined();
    });

    it('1 ou 2 PV au total : inconscient (p. 146)', () => {
        expect(etatsDuCombattant(sain, 2)).toEqual([{ etat: 'inconscient', libelle: 'Inconscient', raison: '2 PV au total (p. 146)' }]);
        expect(etats(sain, 3)).toEqual([]);
    });

    it('une jambe ou l’abdomen hors d’usage : au sol, mais il agit encore', () => {
        expect(etats(blesser('jambe-gauche', 4), 10)).toEqual(['au-sol']);
        expect(etats(blesser('abdomen', 4), 10)).toEqual(['au-sol']);
        expect(nAgitPas(etatsDuCombattant(blesser('abdomen', 4), 10))).toBeUndefined();
        expect(estAuSol(blesser('jambe-droite', 4))).toBe(true);
        expect(estAuSol(blesser('jambe-droite', 3))).toBe(false);
        expect(estAuSol(blesser('bras-droit', 3))).toBe(false);
    });

    it('la poitrine hors d’usage : ne peut agir', () => {
        const lus = etatsDuCombattant(blesser('poitrine', 5), 10);
        expect(lus.map(e => e.etat)).toEqual(['ne-peut-agir']);
        expect(nAgitPas(lus)).toMatch(/poitrine hors d’usage/);
    });

    it('la tête hors d’usage : inconscient', () => {
        expect(etats(blesser('tete', 4), 10)).toEqual(['inconscient']);
    });

    it('une zone vitale au double : inconscient ; l’abdomen au double est aussi au sol', () => {
        expect(etats(blesser('abdomen', 8), 6)).toEqual(['inconscient', 'au-sol']);
        expect(etats(blesser('poitrine', 10), 6)).toEqual(['inconscient', 'ne-peut-agir']);
    });

    it('un membre au double en un seul coup : neutralisé tant que la zone n’est pas soignée', () => {
        const atteintes = [{ zone: 'bras-gauche' as const, atteinte: 'double' as const }];
        expect(etats(blesser('bras-gauche', 6), 6, atteintes)).toEqual(['neutralise']);
        expect(etats(blesser('bras-gauche', 2), 10, atteintes)).toEqual([]);
    });

    it('un membre au triple : hors combat, même soigné', () => {
        const atteintes = [{ zone: 'jambe-droite' as const, atteinte: 'triple' as const }];
        expect(etats(blesser('jambe-droite', 8), 6, atteintes)).toEqual(['hors-combat', 'au-sol']);
        expect(etats(sain, 12, atteintes)).toEqual(['hors-combat']);
    });

    it('n’agit pas donne la première raison, dans l’ordre de gravité', () => {
        const lus = etatsDuCombattant(blesser('poitrine', 10), 2);
        expect(lus[0]).toMatchObject({ etat: 'inconscient', raison: '2 PV au total (p. 146)' });
        expect(nAgitPas(lus)).toBe('2 PV au total (p. 146)');
    });

    it('sans total connu, les zones parlent seules', () => {
        expect(etats(blesser('tete', 4), undefined)).toEqual(['inconscient']);
    });
});

describe('au passage du round (C2, C3, C5, C8)', () => {
    it('Harmast, tête au double : 1 PV par round ; l’hémorragie échoit au 25e round', () => {
        const zones = [zone('tete', 4, 1, 9)];
        const h: Hemorragie[] = [{ zone: 'tete', debut: 1, duree: 25 }];
        expect(auPassageDuRound(zones, 5, h, 2)).toEqual({ pertes: ['tete'], echues: [], mortDuTotal: false });
        expect(auPassageDuRound(zones, 5, h, 26).echues).toEqual(h);
        expect(auPassageDuRound(zones, 5, h, 27).echues).toEqual([]);
    });

    it('deux zones vitales au double coûtent deux PV', () => {
        const zones = [zone('abdomen', 4, 0, 8), zone('poitrine', 5, 0, 10), zone('bras-droit', 3, 0, 6)];
        expect(auPassageDuRound(zones, 10, [], 3).pertes).toEqual(['abdomen', 'poitrine']);
    });

    it('une zone hors d’usage sans être au double ne perd rien', () => {
        expect(auPassageDuRound([zone('poitrine', 6, 0, 6)], 8, [], 2).pertes).toEqual([]);
    });

    it('une hémorragie arrêtée n’échoit pas et arrête la perte au double (L1)', () => {
        const zones = [zone('tete', 4, 0, 8)];
        const h: Hemorragie[] = [{ zone: 'tete', debut: 1, duree: 25, arretee: true }];
        expect(auPassageDuRound(zones, 5, h, 26)).toEqual({ pertes: [], echues: [], mortDuTotal: false });
    });

    it('le total à 0 ou moins à la fin du round : la mort s’annonce (p. 146-147)', () => {
        expect(auPassageDuRound([], 0, [], 4).mortDuTotal).toBe(true);
        expect(auPassageDuRound([], -3, [], 4).mortDuTotal).toBe(true);
        expect(auPassageDuRound([], 1, [], 4).mortDuTotal).toBe(false);
        expect(auPassageDuRound([], undefined, [], 4).mortDuTotal).toBe(false);
    });
});
