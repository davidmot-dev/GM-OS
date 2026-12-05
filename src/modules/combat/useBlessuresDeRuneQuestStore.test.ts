import { beforeEach, describe, expect, it } from 'vitest';
import type { Localisation } from '../dice/systemes/runequest';
import { porterLeCoup, type ZoneDuCombattant } from './logic/coupsDeRuneQuest';
import { blessuresDe, cleDesBlessures } from './blessuresQuiDurent';
import { useBlessuresDeRuneQuestStore } from './useBlessuresDeRuneQuestStore';

/** Le magasin des blessures qui durent (§ 317, T2) : hémorragies, atteintes, soin, mort sur le coup. */
const store = () => useBlessuresDeRuneQuestStore.getState();
const de = (cle: string) => blessuresDe(store().parCombattant, cle);
const MEMBRES: Localisation[] = ['jambe-droite', 'jambe-gauche', 'bras-droit', 'bras-gauche'];
const zone = (cle: Localisation, pv: number, armure = 0, degats = 0): ZoneDuCombattant => ({
    cle, label: cle === 'tete' ? 'Tête' : cle[0].toUpperCase() + cle.slice(1), pv, armure, degats,
    champDesDegats: `degats_${cle}`, membre: MEMBRES.includes(cle),
});

beforeEach(() => store().clore());

describe('noter un coup (C1, C8)', () => {
    it('la poitrine hors d’usage ouvre une hémorragie de 50 rounds, au round du coup', () => {
        store().noterLeCoup('vishi', porterLeCoup(zone('poitrine', 6), 6), 3);
        expect(de('vishi')).toEqual({ hemorragies: [{ zone: 'poitrine', debut: 3, duree: 50 }], atteintes: [] });
    });

    it('un coup sans suite ne crée rien', () => {
        store().noterLeCoup('vishi', porterLeCoup(zone('poitrine', 6), 2), 3);
        expect(store().parCombattant).toEqual({});
    });

    it('un deuxième coup ne relance pas l’hémorragie', () => {
        store().noterLeCoup('vishi', porterLeCoup(zone('poitrine', 6), 6), 3);
        store().noterLeCoup('vishi', porterLeCoup(zone('poitrine', 6, 0, 6), 4), 7);
        expect(de('vishi').hemorragies).toEqual([{ zone: 'poitrine', debut: 3, duree: 50 }]);
    });

    it('un membre au double puis au triple : la pire atteinte reste, une seule par membre', () => {
        store().noterLeCoup('broo', porterLeCoup(zone('bras-droit', 2), 5), 1);
        expect(de('broo').atteintes).toEqual([{ zone: 'bras-droit', atteinte: 'double' }]);
        store().noterLeCoup('broo', porterLeCoup(zone('bras-droit', 2), 8), 2);
        store().noterLeCoup('broo', porterLeCoup(zone('bras-droit', 2), 5), 3);
        expect(de('broo').atteintes).toEqual([{ zone: 'bras-droit', atteinte: 'triple' }]);
    });

    it('la tête au triple : la mort sur le coup s’annonce, sans hémorragie (p. 148)', () => {
        store().noterLeCoup('soldat', porterLeCoup(zone('tete', 6), 18), 2);
        expect(de('soldat')).toEqual({
            hemorragies: [], atteintes: [], mortAnnoncee: 'tête au triple en un seul coup : mort sur le coup (p. 148)',
        });
    });

    it('les combattants ne se mêlent pas', () => {
        store().noterLeCoup('a', porterLeCoup(zone('abdomen', 4), 4), 1);
        expect(de('b')).toEqual({ hemorragies: [], atteintes: [] });
    });
});

describe('le soin et « Hémorragie arrêtée » (C4)', () => {
    beforeEach(() => store().noterLeCoup('vishi', porterLeCoup(zone('poitrine', 6), 6), 3));

    it('une zone revenue sous ses PV ne saigne plus', () => {
        store().noterLeSoin('vishi', [zone('poitrine', 6, 0, 2)]);
        expect(de('vishi').hemorragies).toEqual([{ zone: 'poitrine', debut: 3, duree: 50, arretee: true }]);
    });

    it('un soin qui laisse la zone hors d’usage ne change rien', () => {
        const avant = store().parCombattant;
        store().noterLeSoin('vishi', [zone('poitrine', 6, 0, 6)]);
        expect(store().parCombattant).toBe(avant);
    });

    it('« Hémorragie arrêtée » vise la zone', () => {
        store().arreterLHemorragie('vishi', 'poitrine');
        expect(de('vishi').hemorragies[0].arretee).toBe(true);
    });

    it('un combattant sans blessure notée n’est pas créé par un soin', () => {
        store().noterLeSoin('autre', [zone('poitrine', 6)]);
        store().arreterLHemorragie('autre', 'poitrine');
        expect(Object.keys(store().parCombattant)).toEqual(['vishi']);
    });
});

describe('la clé d’un combattant', () => {
    it('sa fiche de PJ, sa fiche de la Galerie, ou lui-même', () => {
        expect(cleDesBlessures({ id: 'c1', sourcePlayerId: 'vasana' })).toBe('vasana');
        expect(cleDesBlessures({ id: 'c2', sourceEntityId: 'broo-1' })).toBe('broo-1');
        expect(cleDesBlessures({ id: 'c3' })).toBe('c3');
    });
});

describe('le redémarrage (C9)', () => {
    it('persiste les blessures, et elles seules, dans la fenêtre du meneur', () => {
        const options = useBlessuresDeRuneQuestStore.persist.getOptions();
        expect(options.name).toBe('gmos-blessures-runequest');
        store().noterLeCoup('vishi', porterLeCoup(zone('poitrine', 6), 6), 3);
        expect(options.partialize?.(store())).toEqual({ parCombattant: store().parCombattant, dernierRoundTraite: store().dernierRoundTraite });
    });
});
