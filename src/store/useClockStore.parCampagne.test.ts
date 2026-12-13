import { beforeEach, describe, expect, it } from 'vitest';
import { useClockStore } from './useClockStore';
import { CHAMPS_DE_LA_CAMPAGNE, etatDUsine, extraireLHorlogeDeLaCampagne } from '../modules/clock/logic/horlogeDeLaCampagne';
import { rappelsEnAttente } from '../modules/clock/logic/rappelDeLaJauge';

/**
 * **T2 du chantier « Clock-OS voyage avec la campagne »**
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350) : le magasin range
 * les campagnes fermées et échange l'état ouvert par `ouvrirLaCampagne`.
 */

const etatInitial = useClockStore.getState();

beforeEach(() => {
    useClockStore.setState(etatInitial, true);
});

const jauge = (id: string) => ({ id, name: id, totalSegments: 6, filledSegments: 2 });

describe('le magasin de Clock-OS par campagne', () => {
    it('démarre à l’usine, sans propriétaire et sans rien de rangé', () => {
        const etat = useClockStore.getState();
        expect(etat.campagneDeLHorloge).toBeNull();
        expect(etat.parCampagne).toEqual({});
        const { timestamp, ...sansHeure } = extraireLHorlogeDeLaCampagne(etat);
        const { timestamp: _t, ...usineSansHeure } = etatDUsine(0);
        expect(sansHeure).toEqual(usineSansHeure);
        expect(Number.isFinite(timestamp)).toBe(true);
    });

    it('la première campagne ouverte prend l’état d’aujourd’hui (C8)', () => {
        useClockStore.setState({ tensions: [jauge('aujourdhui')] });
        useClockStore.getState().ouvrirLaCampagne('a');
        expect(useClockStore.getState().campagneDeLHorloge).toBe('a');
        expect(useClockStore.getState().tensions).toEqual([jauge('aujourdhui')]);
    });

    it('changer de campagne range la précédente et ouvre l’autre, en un seul set (C1)', () => {
        useClockStore.getState().ouvrirLaCampagne('a');
        useClockStore.setState({ tensions: [jauge('de-a')], timerRemaining: 90, timerIsRunning: true });

        const vus: unknown[] = [];
        const desabonner = useClockStore.subscribe(etat => vus.push(etat.campagneDeLHorloge));
        useClockStore.getState().ouvrirLaCampagne('b');
        desabonner();

        expect(vus).toEqual(['b']);
        const etat = useClockStore.getState();
        expect(etat.tensions).toEqual([]);
        expect(etat.parCampagne.a.tensions).toEqual([jauge('de-a')]);
        expect(etat.parCampagne.a.timerIsRunning).toBe(false);
        expect(etat.parCampagne.a.timerRemaining).toBe(90);

        useClockStore.getState().ouvrirLaCampagne('a');
        expect(useClockStore.getState().tensions).toEqual([jauge('de-a')]);
        expect(useClockStore.getState().timerRemaining).toBe(90);
    });

    it('rouvrir la même campagne, ou aucune, n’écrit rien', () => {
        useClockStore.getState().ouvrirLaCampagne('a');
        let ecritures = 0;
        const desabonner = useClockStore.subscribe(() => { ecritures += 1; });
        useClockStore.getState().ouvrirLaCampagne('a');
        useClockStore.getState().ouvrirLaCampagne(null);
        desabonner();
        expect(ecritures).toBe(0);
    });

    it('la bibliothèque des calendriers ne bouge pas au changement de campagne (Q4)', () => {
        const calendrier = { id: 'commun' } as never;
        useClockStore.setState({ calendars: { commun: calendrier }, availableCalendars: ['commun'] });
        useClockStore.getState().ouvrirLaCampagne('a');
        useClockStore.getState().ouvrirLaCampagne('b');
        expect(useClockStore.getState().calendars).toEqual({ commun: calendrier });
        expect(useClockStore.getState().availableCalendars).toEqual(['commun']);
    });

    it('l’enregistrement garde l’état ouvert, son propriétaire et le rangement', () => {
        useClockStore.getState().ouvrirLaCampagne('a');
        useClockStore.getState().ouvrirLaCampagne('b');
        const partialize = useClockStore.persist.getOptions().partialize!;
        const enregistre = partialize(useClockStore.getState()) as Record<string, unknown>;
        expect(enregistre.campagneDeLHorloge).toBe('b');
        expect(Object.keys(enregistre.parCampagne as object)).toEqual(['a']);
        for (const champ of CHAMPS_DE_LA_CAMPAGNE) expect(enregistre, champ).toHaveProperty(champ);
    });
});

/* T7 (§ 350, C10) : les rappels ne suivent que la campagne ouverte. */
describe('les rappels après un changement de campagne', () => {
    const auBout = (id: string) => ({ id, name: id, totalSegments: 4, filledSegments: 4, rappel: { texte: `Lancer pour ${id}` } });

    it('les rappels de la campagne quittée ne s’affichent plus, ceux de la nouvelle si', () => {
        useClockStore.setState({ campagneDeLHorloge: 'a', tensions: [auBout('ja')], parCampagne: { b: { ...etatDUsine(0), tensions: [auBout('jb')] } } });
        expect(rappelsEnAttente(useClockStore.getState().tensions).map(r => r.jaugeId)).toEqual(['ja']);
        useClockStore.getState().ouvrirLaCampagne('b');
        expect(rappelsEnAttente(useClockStore.getState().tensions).map(r => r.jaugeId)).toEqual(['jb']);
    });

    it('répondre à un rappel ne touche pas la jauge rangée d’une autre campagne, même au même identifiant', () => {
        // Une copie de campagne (T5) garde les identifiants de ses jauges.
        useClockStore.setState({ campagneDeLHorloge: 'a', tensions: [auBout('j')], parCampagne: { copie: { ...etatDUsine(0), tensions: [auBout('j')] } } });
        useClockStore.getState().traiterLeRappel('j');
        expect(useClockStore.getState().tensions[0].rappel).toEqual({ texte: 'Lancer pour j', traite: true });
        expect(useClockStore.getState().parCampagne.copie.tensions[0].rappel).toEqual({ texte: 'Lancer pour j' });
    });
});
