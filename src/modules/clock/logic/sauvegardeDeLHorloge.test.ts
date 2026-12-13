import { describe, expect, it } from 'vitest';
import { etatDUsine } from './horlogeDeLaCampagne';
import { horlogesDeLaSauvegarde, restaurationDeLHorloge } from './sauvegardeDeLHorloge';
import type { FantasyCalendar } from '../../../store/useClockStore';

/**
 * **T4 du chantier « Clock-OS voyage avec la campagne »**
 * (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`, registre § 350) : la sauvegarde
 * complète et l'automatique portent tout Clock-OS (C6) ; une sauvegarde d'avant n'efface aucune
 * jauge (C7).
 */

const jauge = (id: string) => ({ id, name: id, totalSegments: 6, filledSegments: 2 });
const calendrier = (id: string, mois = 1): FantasyCalendar => ({
    id, name: id,
    months: Array.from({ length: mois }, (_, i) => ({ name: `M${i}`, days: 30 })),
    daysPerWeek: 7, hoursPerDay: 24, minutesPerHour: 60, secondsPerMinute: 60,
} as unknown as FantasyCalendar);

const etat = (avec: Record<string, unknown> = {}) => ({
    ...etatDUsine(1_000),
    calendars: { harptos: calendrier('harptos') },
    availableCalendars: ['harptos.json'],
    familleDeLaCampagne: null,
    jeuDeLaCampagne: null,
    campagneDeLHorloge: 'a' as string | null,
    parCampagne: { b: { ...etatDUsine(2_000), tensions: [jauge('de-b')] } },
    ...avec,
});

describe('la sauvegarde porte tout Clock-OS (C6)', () => {
    it('l’état ouvert, son propriétaire, les campagnes rangées et la bibliothèque des calendriers', () => {
        const sauvee = horlogesDeLaSauvegarde(etat({ tensions: [jauge('de-a')] }) as never);
        expect(sauvee.format).toBe(2);
        expect(sauvee.ouverte.tensions).toEqual([jauge('de-a')]);
        expect(sauvee.campagneDeLHorloge).toBe('a');
        expect(sauvee.parCampagne.b.tensions).toEqual([jauge('de-b')]);
        expect(sauvee.calendars).toEqual({ harptos: calendrier('harptos') });
    });

    it('garde l’heure à la racine, pour un GM-OS d’avant qui relirait la sauvegarde', () => {
        expect(horlogesDeLaSauvegarde(etat({ timestamp: 42 }) as never).timestamp).toBe(42);
    });

    it('ne porte ni ce qui se recalcule (famille, jeu, liste des fichiers), ni les fonctions', () => {
        const sauvee = horlogesDeLaSauvegarde({ ...etat(), ouvrirLaCampagne: () => {} } as never);
        expect(Object.keys(sauvee).sort()).toEqual(
            ['calendars', 'campagneDeLHorloge', 'format', 'ouverte', 'parCampagne', 'timestamp']);
        expect(sauvee.ouverte).not.toHaveProperty('familleDeLaCampagne');
        expect(sauvee.ouverte).not.toHaveProperty('ouvrirLaCampagne');
    });
});

describe('la restauration rend tout Clock-OS', () => {
    it('une sauvegarde neuve remplace l’état ouvert, son propriétaire et le rangement', () => {
        const sauvee = horlogesDeLaSauvegarde(etat({ tensions: [jauge('sauvee')], campagneDeLHorloge: 'c', parCampagne: {} }) as never);
        const patch = restaurationDeLHorloge(sauvee, etat({ tensions: [jauge('actuelle')] }) as never);
        expect(patch).toMatchObject({ tensions: [jauge('sauvee')], campagneDeLHorloge: 'c', parCampagne: {} });
    });

    it('la bibliothèque des calendriers s’enrichit : celui de la sauvegarde gagne, les autres restent', () => {
        const sauvee = { ...horlogesDeLaSauvegarde(etat() as never), calendars: { eberron: calendrier('eberron'), harptos: calendrier('harptos', 2) } };
        const patch = restaurationDeLHorloge(sauvee, etat({ calendars: { harptos: calendrier('harptos'), golarion: calendrier('golarion') } }) as never);
        expect(Object.keys(patch!.calendars!).sort()).toEqual(['eberron', 'golarion', 'harptos']);
        expect(patch!.calendars!.harptos.months).toHaveLength(2);
    });

    it('⛔ un calendrier sans mois ne revient pas : il figerait l’horloge', () => {
        const sauvee = { ...horlogesDeLaSauvegarde(etat() as never), calendars: { vide: calendrier('vide', 0), texte: 'abîmé' } };
        const patch = restaurationDeLHorloge(sauvee, etat({ calendars: {} }) as never);
        expect(patch!.calendars).toEqual({});
    });

    it('une campagne rangée abîmée est écartée, une incomplète complétée à l’usine', () => {
        const sauvee = { ...horlogesDeLaSauvegarde(etat() as never), parCampagne: { x: 'abîmé', y: { tensions: [jauge('y')] } } };
        const patch = restaurationDeLHorloge(sauvee, etat() as never);
        expect(Object.keys(patch!.parCampagne!)).toEqual(['y']);
        expect(patch!.parCampagne!.y).toMatchObject({ tensions: [jauge('y')], mode: 'realtime' });
    });
});

describe('une sauvegarde d’avant, ou vide, n’efface aucune jauge (C7)', () => {
    it('l’ancienne forme (l’heure seule) ne rend que l’heure', () => {
        expect(restaurationDeLHorloge({ timestamp: 60_000 }, etat() as never)).toEqual({ timestamp: 60_000 });
    });

    it('sans heure lisible, elle ne rend rien', () => {
        expect(restaurationDeLHorloge({ timestamp: 'midi' }, etat() as never)).toBeNull();
        expect(restaurationDeLHorloge(undefined, etat() as never)).toBeNull();
        expect(restaurationDeLHorloge([1, 2], etat() as never)).toBeNull();
    });

    it('une forme que ce GM-OS ne connaît pas (plus récente) ne rend que l’heure', () => {
        const future = { ...horlogesDeLaSauvegarde(etat({ tensions: [jauge('future')] }) as never), format: 3, timestamp: 8 };
        expect(restaurationDeLHorloge(future, etat() as never)).toEqual({ timestamp: 8 });
    });

    it('une forme neuve dont l’état ouvert est illisible ne rend que l’heure', () => {
        const sauvee = { ...horlogesDeLaSauvegarde(etat() as never), ouverte: 'abîmé', timestamp: 7 };
        expect(restaurationDeLHorloge(sauvee, etat() as never)).toEqual({ timestamp: 7 });
    });

    it('⛔ une sauvegarde vide ne vide jamais un Clock-OS plein — ni par l’état ouvert, ni par le rangement', () => {
        const vide = horlogesDeLaSauvegarde(etat({ tensions: [], parCampagne: {}, timestamp: 9 }) as never);
        expect(restaurationDeLHorloge(vide, etat({ tensions: [jauge('a')], parCampagne: {} }) as never)).toEqual({ timestamp: 9 });
        expect(restaurationDeLHorloge(vide, etat({ tensions: [] }) as never)).toEqual({ timestamp: 9 });
    });

    it('une sauvegarde vide sur un Clock-OS vide se restaure entière', () => {
        const vide = horlogesDeLaSauvegarde(etat({ tensions: [], parCampagne: {}, campagneDeLHorloge: 'z' }) as never);
        expect(restaurationDeLHorloge(vide, etat({ tensions: [], parCampagne: {} }) as never)).toMatchObject({ campagneDeLHorloge: 'z' });
    });

    it('une sauvegarde qui ne porte que des jauges rangées n’est pas vide', () => {
        const sauvee = horlogesDeLaSauvegarde(etat({ tensions: [] }) as never);
        expect(restaurationDeLHorloge(sauvee, etat({ tensions: [jauge('a')] }) as never)).toHaveProperty('parCampagne');
    });
});
