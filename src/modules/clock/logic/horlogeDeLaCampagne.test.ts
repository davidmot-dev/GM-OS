import { describe, it, expect } from 'vitest';
import type { TensionClock } from '../../../store/useClockStore';
import {
    CHAMPS_DE_LA_CAMPAGNE,
    changerDeCampagne,
    etatDUsine,
    extraireLHorlogeDeLaCampagne,
    horlogeDeLaCampagne,
    jaugesDeLaCampagne,
    lHorlogeOuverteEstCelleDe,
    oublierLaCampagne,
    type EtatRangeDesHorloges,
    type HorlogeDeLaCampagne,
} from './horlogeDeLaCampagne';

/**
 * **T1 du chantier « Clock-OS voyage avec la campagne »**
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350) : ce qui suit la
 * campagne, et l'échange au changement de campagne, en logique pure.
 */

const MAINTENANT = 1_800_000_000_000;

const jauge = (id: string, remplis = 0): TensionClock => ({ id, name: id, totalSegments: 6, filledSegments: remplis });

/** L'état d'une campagne en cours de partie : tout diffère de l'usine. */
const enPartie = (nom: string): HorlogeDeLaCampagne => ({
    mode: 'fantasy',
    theme: 'oldstyle',
    timestamp: 1_234_567,
    timerDuration: 600,
    timerRemaining: 420,
    timerIsRunning: true,
    timerLabel: `Rituel de ${nom}`,
    activeCalendarId: `calendrier-${nom}`,
    tensions: [jauge(`alerte-${nom}`, 3)],
    horlogeVueParLesJoueurs: false,
    minuteurVuParLesJoueurs: false,
    instruments: { horloge: 'gousset', minuteur: 'sablier' },
    disqueDesAspects: 4,
    sonnerieDuMinuteur: false,
});

/** L'état du magasin : l'horloge ouverte, ce qui reste commun, et le rangement. */
const magasin = (ouverte: HorlogeDeLaCampagne, rangement: EtatRangeDesHorloges) => ({
    ...ouverte,
    calendars: { commun: { id: 'commun' } },
    availableCalendars: ['commun'],
    familleDeLaCampagne: null,
    ...rangement,
});

describe('ce qui suit la campagne', () => {
    it('tout Clock-OS, sauf la bibliothèque des calendriers (décision Q1 et Q4 du 12/12)', () => {
        expect([...CHAMPS_DE_LA_CAMPAGNE].sort()).toEqual([
            'activeCalendarId', 'disqueDesAspects', 'horlogeVueParLesJoueurs', 'instruments',
            'minuteurVuParLesJoueurs', 'mode', 'sonnerieDuMinuteur', 'tensions', 'theme',
            'timerDuration', 'timerIsRunning', 'timerLabel', 'timerRemaining', 'timestamp',
        ]);
        expect(CHAMPS_DE_LA_CAMPAGNE).not.toContain('calendars');
        expect(CHAMPS_DE_LA_CAMPAGNE).not.toContain('availableCalendars');
    });

    it("l'extraction ne prend que ces champs", () => {
        const extraite = extraireLHorlogeDeLaCampagne(magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }));
        expect(Object.keys(extraite).sort()).toEqual([...CHAMPS_DE_LA_CAMPAGNE].sort());
        expect(extraite).toEqual(enPartie('a'));
    });

    it("l'état d'usine : aucune jauge, l'heure réelle, aucun calendrier, minuteur arrêté", () => {
        expect(etatDUsine(MAINTENANT)).toEqual({
            mode: 'realtime', theme: 'modern', timestamp: MAINTENANT,
            timerDuration: 0, timerRemaining: 0, timerIsRunning: false, timerLabel: '',
            activeCalendarId: null, tensions: [],
            horlogeVueParLesJoueurs: true, minuteurVuParLesJoueurs: true,
            instruments: { horloge: null, minuteur: null }, disqueDesAspects: 'heure',
            sonnerieDuMinuteur: true,
        });
    });
});

describe('changer de campagne', () => {
    it('range la campagne quittée, minuteur en pause, et ouvre une campagne jamais vue à l’usine (C1, C9)', () => {
        const patch = changerDeCampagne(magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), 'b', MAINTENANT)!;
        expect(patch.campagneDeLHorloge).toBe('b');
        expect(patch.parCampagne.a).toEqual({ ...enPartie('a'), timerIsRunning: false });
        expect(patch.parCampagne.a.timerRemaining).toBe(420);
        expect(extraireLHorlogeDeLaCampagne({ ...enPartie('x'), ...patch })).toEqual(etatDUsine(MAINTENANT));
        // La bibliothèque des calendriers n'est pas dans l'échange : elle reste commune.
        expect(patch).not.toHaveProperty('calendars');
        expect(patch).not.toHaveProperty('availableCalendars');
    });

    it('revenir rend exactement l’état laissé, minuteur en pause (C1)', () => {
        const versB = changerDeCampagne(magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), 'b', MAINTENANT)!;
        const dansB = { ...magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), ...versB };
        const retour = changerDeCampagne(dansB, 'a', MAINTENANT)!;
        expect(extraireLHorlogeDeLaCampagne({ ...dansB, ...retour })).toEqual({ ...enPartie('a'), timerIsRunning: false });
        expect(retour.campagneDeLHorloge).toBe('a');
        // B est rangée à son tour, et A n'a plus de copie rangée : l'état ouvert fait foi.
        expect(Object.keys(retour.parCampagne)).toEqual(['b']);
    });

    it('une jauge ajoutée dans B ne change rien à A (C2)', () => {
        const versB = changerDeCampagne(magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), 'b', MAINTENANT)!;
        const dansB = { ...magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), ...versB, tensions: [jauge('seulement-b', 1)] };
        const retour = changerDeCampagne(dansB, 'a', MAINTENANT)!;
        expect(retour.tensions).toEqual([jauge('alerte-a', 3)]);
        expect(retour.parCampagne.b.tensions).toEqual([jauge('seulement-b', 1)]);
    });

    it('rouvrir la campagne déjà ouverte ne fait rien (un rechargement repasse par elle)', () => {
        expect(changerDeCampagne(magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), 'a', MAINTENANT)).toBeNull();
    });

    it('aucune campagne ouverte : rien ne bouge, l’état reste à sa campagne', () => {
        expect(changerDeCampagne(magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} }), null, MAINTENANT)).toBeNull();
    });

    it('premier lancement : l’état d’aujourd’hui revient à la première campagne ouverte, tel quel (C8, Q2)', () => {
        const patch = changerDeCampagne(magasin(enPartie('aujourdhui'), { campagneDeLHorloge: null, parCampagne: {} }), 'a', MAINTENANT)!;
        expect(patch).toEqual({ campagneDeLHorloge: 'a', parCampagne: {} });
        // Le minuteur qui tournait continue : on n'a quitté aucune campagne.
        expect(patch).not.toHaveProperty('timerIsRunning');
    });

    it('premier lancement sans campagne ouverte : on attend la première', () => {
        expect(changerDeCampagne(magasin(enPartie('aujourdhui'), { campagneDeLHorloge: null, parCampagne: {} }), null, MAINTENANT)).toBeNull();
    });

    it("un état sans campagne ne prend jamais la place de l'état rangé d'une campagne", () => {
        // Après la suppression de la campagne qui détenait l'état ouvert (T6), il retombe à l'usine
        // sans propriétaire : ouvrir une campagne qui a ses horloges rangées doit les rendre.
        const patch = changerDeCampagne(
            magasin(etatDUsine(MAINTENANT), { campagneDeLHorloge: null, parCampagne: { b: enPartie('b') } }), 'b', MAINTENANT)!;
        expect(extraireLHorlogeDeLaCampagne({ ...etatDUsine(MAINTENANT), ...patch })).toEqual(enPartie('b'));
        expect(patch.parCampagne).toEqual({});
    });

    it('ne modifie pas l’état reçu', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: { b: enPartie('b') } });
        const copie = JSON.parse(JSON.stringify(etat));
        changerDeCampagne(etat, 'b', MAINTENANT);
        expect(etat).toEqual(copie);
    });
});

/*
  T6 (§ 350) : supprimer une campagne retire son horloge (C11). L'horloge ouverte d'une campagne
  supprimée repart à l'usine, sans propriétaire : la prochaine campagne ouverte la prendra.
*/
describe('oublier une campagne supprimée', () => {
    it('l’horloge rangée part, les autres restent, l’état ouvert ne bouge pas', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: { b: enPartie('b'), c: enPartie('c') } });
        expect(oublierLaCampagne(etat, 'b', MAINTENANT)).toEqual({ parCampagne: { c: enPartie('c') } });
    });

    it('l’horloge ouverte de la campagne supprimée repart à l’usine, sans propriétaire', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: { b: enPartie('b') } });
        expect(oublierLaCampagne(etat, 'a', MAINTENANT)).toEqual({
            ...etatDUsine(MAINTENANT), campagneDeLHorloge: null, parCampagne: { b: enPartie('b') },
        });
    });

    it('une campagne sans horloge ne change rien', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} });
        expect(oublierLaCampagne(etat, 'z', MAINTENANT)).toBeNull();
    });

    it('ce qui reste commun ne part pas avec elle', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} });
        expect(oublierLaCampagne(etat, 'a', MAINTENANT)).not.toHaveProperty('calendars');
    });

    it('l’horloge d’une campagne : l’ouverte si c’est elle, sinon la rangée, sinon rien', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: { b: enPartie('b') } });
        expect(horlogeDeLaCampagne(etat, 'a')).toEqual(enPartie('a'));
        expect(horlogeDeLaCampagne(etat, 'b')).toEqual(enPartie('b'));
        expect(horlogeDeLaCampagne(etat, 'z')).toBeUndefined();
    });
});

/*
  T7 (§ 350, C10) : la fin de scène, les rappels et le bilan de clôture n'agissent que sur la
  campagne à laquelle ils appartiennent.
*/
describe('à quelle campagne est l’horloge ouverte', () => {
    it('à son propriétaire ; sans propriétaire, à la campagne qui la prendra', () => {
        const a = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: {} });
        expect(lHorlogeOuverteEstCelleDe(a, 'a')).toBe(true);
        expect(lHorlogeOuverteEstCelleDe(a, 'b')).toBe(false);
        const libre = magasin(enPartie('a'), { campagneDeLHorloge: null, parCampagne: {} });
        expect(lHorlogeOuverteEstCelleDe(libre, 'b')).toBe(true);
    });

    it('les jauges d’une campagne : les ouvertes, les rangées, ou aucune', () => {
        const etat = magasin(enPartie('a'), { campagneDeLHorloge: 'a', parCampagne: { b: enPartie('b') } });
        expect(jaugesDeLaCampagne(etat, 'a')).toEqual(enPartie('a').tensions);
        expect(jaugesDeLaCampagne(etat, 'b')).toEqual(enPartie('b').tensions);
        expect(jaugesDeLaCampagne(etat, 'z')).toEqual([]);
    });

    it('sans propriétaire, les jauges ouvertes valent pour toute campagne (avant le premier échange)', () => {
        const libre = magasin(enPartie('a'), { campagneDeLHorloge: null, parCampagne: { b: enPartie('b') } });
        expect(jaugesDeLaCampagne(libre, 'z')).toEqual(enPartie('a').tensions);
        expect(jaugesDeLaCampagne(libre, 'b')).toEqual(enPartie('b').tensions);
    });
});
