import { afterEach, describe, expect, it } from 'vitest';
import { useClockStore } from '../../../store/useClockStore';
import { horodatageDeLaDate, type CalendrierDatable } from '../../clock/logic/formeDuCalendrier';
import { lectureDuCalendrier } from '../../clock/logic/lectureDuCalendrier';
import fichierDuReve from '../../../../databases/calendars/reve-de-dragon.json';
import { segmentDesHorloges } from './segmentDesHorloges';
import { lireDonneesDuHub } from '../lectureDuHub';

describe('la première connexion reçoit la même horloge que les changements', () => {
    it('porte le mode statique, son thème et les deux visibilités', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), mode: 'static', timestamp: 1234, theme: 'oldstyle', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(segment).toMatchObject({ mode: 'static', timestamp: 1234, theme: 'oldstyle', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
    });
    it('porte le libellé et la durée du minuteur, à côté de l’heure', () => {
        expect(segmentDesHorloges({ ...useClockStore.getState(), mode: 'realtime', timerLabel: 'Relais', timerDuration: 120, timerRemaining: 65, timerIsRunning: true }))
            .toMatchObject({ mode: 'realtime', timerLabel: 'Relais', timerDuration: 120, timerRemaining: 65, timerIsRunning: true });
    });
    it('retire la jauge réservée au meneur', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), tensions: [
            { id: 'public', name: 'Public', totalSegments: 4, filledSegments: 1, vueParLesJoueurs: true },
            { id: 'secret', name: 'Secret', totalSegments: 4, filledSegments: 2, vueParLesJoueurs: false },
        ] });
        expect(segment.tensions.map(c => c.id)).toEqual(['public']);
    });
    /*
      ⭐ L'envoi et le contrôle à la réception changent ensemble : un champ ajouté
      d'un seul côté est rejeté en silence (dossier § 331, § 0).
    */
    it('la tablette accepte ce que le meneur envoie, et refuse l’ancien mode minuteur', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(segment)) })?.clock)
            .toMatchObject({ horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(lireDonneesDuHub({ clock: { mode: 'timer' } })).toBeNull();
    });

    /*
      § 331, T9 (08/12/2026) : le choix du meneur tel qu'il est, la famille du
      jeu et le disque des aspects ; la tablette résout l'instrument elle-même.
    */
    it('porte le choix des instruments, la famille du jeu et le disque', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(),
            instruments: { horloge: null, minuteur: 'solaire' }, familleDeLaCampagne: 'sablier', disqueDesAspects: 6 });
        const lu = lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(segment)) })?.clock;
        expect(lu).toMatchObject({ instruments: { horloge: null, minuteur: 'solaire' }, familleDeLaCampagne: 'sablier', disqueDesAspects: 6 });
    });
    it('refuse une famille inconnue ou un disque hors de la roue', () => {
        expect(lireDonneesDuHub({ clock: { instruments: { horloge: 'rouleaux', minuteur: null } } })).toBeNull();
        expect(lireDonneesDuHub({ clock: { familleDeLaCampagne: 'pixi' } })).toBeNull();
        expect(lireDonneesDuHub({ clock: { disqueDesAspects: 12 } })).toBeNull();
        expect(lireDonneesDuHub({ clock: { disqueDesAspects: 'aucun', familleDeLaCampagne: null } })?.clock)
            .toEqual({ disqueDesAspects: 'aucun', familleDeLaCampagne: null });
    });
});

/*
  § 351, T3 (13/12/2026) : la date du monde, déjà lue chez le meneur, part avec les horloges. Une
  tablette n'a pas le calendrier du jeu : sans elle, elle lisait l'horodatage comme une date réelle.
*/
describe('la date du calendrier part aux tablettes', () => {
    const cal = { id: 'reve-de-dragon', ...fichierDuReve } as CalendrierDatable;
    const quand = horodatageDeLaDate(cal, { year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 30 })!;
    const poser = (etat: Partial<ReturnType<typeof useClockStore.getState>>) => useClockStore.setState({
        calendars: { 'reve-de-dragon': cal }, activeCalendarId: 'reve-de-dragon', timestamp: quand,
        mode: 'fantasy', horlogeVueParLesJoueurs: true, ...etat });
    afterEach(() => useClockStore.setState({ calendars: {}, activeCalendarId: null, mode: 'realtime', horlogeVueParLesJoueurs: false }));

    it('horloge montrée en mode fantastique : la lecture du calendrier choisi, acceptée telle quelle', () => {
        poser({});
        const segment = segmentDesHorloges(useClockStore.getState());
        expect(segment.dateDuCalendrier).toEqual(lectureDuCalendrier(cal, useClockStore.getState().getFantasyDate()!));
        expect(segment.dateDuCalendrier?.ligne).toBe('14 Vaisseau 1 — Pleine lune · Le Faucon');
        expect(lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(segment)) })?.clock?.dateDuCalendrier).toEqual(segment.dateDuCalendrier);
    });

    it('⛔ horloge cachée, ou hors mode fantastique : la lecture part vide, et la tablette l’accepte', () => {
        poser({ horlogeVueParLesJoueurs: false });
        const cache = segmentDesHorloges(useClockStore.getState());
        expect(cache.dateDuCalendrier).toBeNull();
        expect(lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(cache)) })?.clock).toHaveProperty('dateDuCalendrier', null);
        poser({ mode: 'static' });
        expect(segmentDesHorloges(useClockStore.getState()).dateDuCalendrier).toBeNull();
    });

    it('la première connexion reçoit la même lecture que les changements', () => {
        poser({});
        expect(segmentDesHorloges(useClockStore.getState())).toEqual(segmentDesHorloges({ ...useClockStore.getState() }));
    });

    it('refuse une lecture malformée', () => {
        poser({});
        const bonne = JSON.parse(JSON.stringify(segmentDesHorloges(useClockStore.getState()).dateDuCalendrier));
        for (const mauvaise of [
            'le 14', 42, [], { ...bonne, ligne: 3 }, { ...bonne, h: '2' }, { ...bonne, hh: 3 },
            { ...bonne, minutesParHeure: 0 }, { ...bonne, heuresParTour: -12 },
            { ...bonne, minutesParHeure: '120' }, { ...bonne, heuresParTour: '12' }, { ...bonne, nomsDesHeures: [1, 2] },
            { ...bonne, nomsDesHeures: 'Le Faucon' }, { ligne: bonne.ligne },
        ]) expect(lireDonneesDuHub({ clock: { dateDuCalendrier: mauvaise } }), JSON.stringify(mauvaise)).toBeNull();
        const { nomsDesHeures: _sansNoms, ...sansNoms } = bonne;
        expect(lireDonneesDuHub({ clock: { dateDuCalendrier: sansNoms } })?.clock?.dateDuCalendrier).toEqual(sansNoms);
    });

    it('un meneur d’avant ce champ : rien n’est inventé à l’arrivée', () => {
        expect(lireDonneesDuHub({ clock: { mode: 'fantasy' } })?.clock).not.toHaveProperty('dateDuCalendrier');
    });
});
