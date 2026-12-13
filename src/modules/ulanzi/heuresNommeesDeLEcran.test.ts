import { afterEach, describe, expect, it } from 'vitest';
import { composerLEcranDeTable, lectureDeLHeureDeLEcran } from './ecranDeTable';
import { dessinsDepuisLHorloge } from './useDiffusionDeLEcranDeTable';
import { useClockStore } from '../../store/useClockStore';
import { horodatageDeLaDate, type CalendrierDatable } from '../clock/logic/formeDuCalendrier';
import fichier from '../../../databases/calendars/reve-de-dragon.json';

/*
  § 351, T6 (13/12/2026) : sur l'Écran de table, la roue de l'astrolabe de Rêve de Dragon portait
  des chiffres — les noms des heures ne voyageaient pas. Ils partent maintenant avec les minutes
  par heure et les heures par tour, depuis la même lecture que celle des tablettes.
*/
const cal = { id: 'reve-de-dragon', ...fichier } as CalendrierDatable;
const HEURES = cal.nomsDesHeures!;
const JEU = 'reve';
const sel = (...ids: string[]) => ({ [JEU]: ids.map(widgetId => ({ widgetId, secondes: 25 })) });
const MONDE = { horloges: [], minuteur: null, reserves: [], ordre: null, maintenant: 0 };
const FANTASTIQUE = { mode: 'fantasy' as const, timestamp: 0, dateFantastique: { jour: 14, mois: 'Vaisseau', annee: 1, heure: 2, minute: 45, nomDeLHeure: 'Le Faucon' } };

describe('les heures nommées sur l’Écran de table', () => {
    it('la tuile de l’heure les porte quand un instrument la dessine', () => {
        const [tuile] = composerLEcranDeTable(JEU, sel('heure'), { ...MONDE, temps: FANTASTIQUE,
            dessins: { horloge: 'astrolabe', minutesParHeure: 120, heuresParTour: 12, nomsDesHeures: HEURES } }).tuiles;
        expect(tuile).toMatchObject({ forme: 'temps', famille: 'astrolabe', nomsDesHeures: HEURES });
    });

    it('sous le neutre, rien ne voyage : l’écran garde ses grands chiffres et le nom à part', () => {
        const [tuile] = composerLEcranDeTable(JEU, sel('heure'), { ...MONDE, temps: FANTASTIQUE,
            dessins: { horloge: 'neutre', nomsDesHeures: HEURES } }).tuiles;
        expect(tuile).not.toHaveProperty('nomsDesHeures');
    });

    it('la lecture du dessin : la roue nommée, l’heure comptée par son rang', () => {
        const [tuile] = composerLEcranDeTable(JEU, sel('heure'), { ...MONDE, temps: FANTASTIQUE,
            dessins: { horloge: 'astrolabe', minutesParHeure: 120, heuresParTour: 12, nomsDesHeures: HEURES } }).tuiles;
        if (tuile.forme !== 'temps') throw new Error('tuile temps attendue');
        expect(lectureDeLHeureDeLEcran(tuile, 0)).toMatchObject({ h: 2, m: 45, hh: '03', minutesParHeure: 120, nomsDesHeures: HEURES, date: '14 Vaisseau' });
    });

    it('hors date fantastique, des noms reçus ne s’appliquent pas à l’heure réelle', () => {
        const [tuile] = composerLEcranDeTable(JEU, sel('heure'), { ...MONDE,
            temps: { mode: 'static', timestamp: new Date(2026, 11, 13, 21, 7, 30).getTime() },
            dessins: { horloge: 'astrolabe', nomsDesHeures: HEURES } }).tuiles;
        if (tuile.forme !== 'temps') throw new Error('tuile temps attendue');
        const lu = lectureDeLHeureDeLEcran(tuile, 0);
        expect(lu.hh).toBe('21');
        expect(lu).not.toHaveProperty('nomsDesHeures');
    });
});

describe('le poste du meneur prépare les dessins de l’écran', () => {
    const quand = horodatageDeLaDate(cal, { year: 1, monthIndex: 0, day: 14, hour: 2, minute: 45, second: 0 })!;
    afterEach(() => useClockStore.setState({ calendars: {}, activeCalendarId: null, mode: 'realtime', horlogeVueParLesJoueurs: false }));

    it('Rêve de Dragon : 120 minutes, douze heures par tour, les douze noms', () => {
        useClockStore.setState({ calendars: { 'reve-de-dragon': cal }, activeCalendarId: 'reve-de-dragon', timestamp: quand, mode: 'fantasy', horlogeVueParLesJoueurs: true });
        expect(dessinsDepuisLHorloge(useClockStore.getState())).toMatchObject({ minutesParHeure: 120, heuresParTour: 12, nomsDesHeures: HEURES });
    });

    it('⛔ horloge cachée ou hors mode fantastique : ni noms ni tour du calendrier', () => {
        useClockStore.setState({ calendars: { 'reve-de-dragon': cal }, activeCalendarId: 'reve-de-dragon', timestamp: quand, mode: 'fantasy', horlogeVueParLesJoueurs: false });
        const cache = dessinsDepuisLHorloge(useClockStore.getState());
        expect(cache).not.toHaveProperty('nomsDesHeures');
        expect(cache).toMatchObject({ minutesParHeure: 60, heuresParTour: 12 });
        useClockStore.setState({ mode: 'static', horlogeVueParLesJoueurs: true });
        expect(dessinsDepuisLHorloge(useClockStore.getState())).not.toHaveProperty('nomsDesHeures');
    });
});
