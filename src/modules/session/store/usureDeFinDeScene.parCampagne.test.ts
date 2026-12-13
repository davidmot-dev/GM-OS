import { describe, it, expect, beforeEach } from 'vitest';
import { createStore } from 'zustand';
import { createTrameSlice, type TrameSlice } from './trameSlice';
import { useClockStore } from '../../../store/useClockStore';
import { etatDUsine } from '../../clock/logic/horlogeDeLaCampagne';

/**
 * **L'usure de fin de scène n'use que les jauges de la campagne de la scène** — chantier
 * « Clock-OS voyage avec la campagne », T7, C10 (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`,
 * registre § 350).
 */

const rations = (id: string) => ({ id, name: id, totalSegments: 6, filledSegments: 6, sens: 'epuisement' as const, pasParScene: 1 });
const horlogeInitiale = useClockStore.getState();

let s: ReturnType<typeof nouveauStore>;
const nouveauStore = () => createStore<TrameSlice>()((...a) => createTrameSlice(...a));
const sceneDe = (campagne: string) => {
    const acte = s.getState().ajouterActe(campagne, `Acte de ${campagne}`);
    const id = s.getState().ajouterScene(acte, 'Le campement');
    s.getState().ouvrirLaScene(id, 'seance-1');
    return id;
};

beforeEach(() => {
    useClockStore.setState(horlogeInitiale, true);
    s = nouveauStore();
});

describe('la fin de scène (C10)', () => {
    it('une scène de la campagne ouverte use ses jauges', () => {
        useClockStore.setState({ campagneDeLHorloge: 'a', tensions: [rations('vivres-a')] });
        s.getState().terminerLaScene(sceneDe('a'));
        expect(useClockStore.getState().tensions[0].filledSegments).toBe(5);
    });

    it('une scène d’une autre campagne n’use pas les jauges ouvertes', () => {
        useClockStore.setState({ campagneDeLHorloge: 'b', tensions: [rations('vivres-b')] });
        s.getState().terminerLaScene(sceneDe('a'));
        expect(useClockStore.getState().tensions[0].filledSegments).toBe(6);
    });

    it('juste après un changement de campagne, la scène de la nouvelle use la sienne, la rangée ne bouge pas', () => {
        useClockStore.setState({
            campagneDeLHorloge: 'b', tensions: [rations('vivres-b')],
            parCampagne: { a: { ...etatDUsine(0), tensions: [rations('vivres-a')] } },
        });
        useClockStore.getState().ouvrirLaCampagne('a');
        s.getState().terminerLaScene(sceneDe('a'));
        expect(useClockStore.getState().tensions).toMatchObject([{ id: 'vivres-a', filledSegments: 5 }]);
        expect(useClockStore.getState().parCampagne.b.tensions).toMatchObject([{ id: 'vivres-b', filledSegments: 6 }]);
    });
});
