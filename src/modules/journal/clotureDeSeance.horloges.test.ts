import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useJournalStore } from './useJournalStore';
import { cloturerLeJournalDeLaSeance } from './clotureDeSeance';

/**
 * **Le bilan de clôture relève les jauges de la séance qui se clôt** — chantier « Clock-OS voyage
 * avec la campagne », T7, C10 (`documentation/Planning/2026-12-12-clock-os-par-campagne.md`,
 * registre § 350).
 *
 * Une clôture peut partir en différé (`queueMicrotask`, voir `clotureDeSeance.ts`), donc après
 * qu'on a ouvert une autre campagne : l'horloge ouverte n'est alors plus la sienne. Le bilan lit
 * l'horloge de la campagne de la séance, où qu'elle soit rangée.
 */

const jauge = (name: string, filledSegments: number) => ({ id: name, name, totalSegments: 6, filledSegments });
const journal = () => useJournalStore.getState();

const poserLesMagasins = (horloges: Record<string, unknown>) => {
    const w = window as unknown as Record<string, unknown>;
    w.useSessionOSStore = { getState: () => ({ sessions: [], players: [], entities: [], clues: [], actes: [], scenes: [] }) };
    w.useClockStore = { getState: () => horloges };
};

beforeEach(() => {
    journal().clearJournal();
    journal().startJournal({ id: 'a', nom: 'Hadley Hope' }, 'Séance 1');
});

afterEach(() => {
    const w = window as unknown as Record<string, unknown>;
    delete w.useSessionOSStore;
    delete w.useClockStore;
});

const relevees = () => journal().journals[0].etatDeFin?.clocks?.map(c => c.name);

describe('le bilan de clôture (C10)', () => {
    it('la séance de la campagne ouverte relève ses jauges ouvertes', () => {
        poserLesMagasins({ campagneDeLHorloge: 'a', tensions: [jauge('Alerte', 3)], parCampagne: {} });
        cloturerLeJournalDeLaSeance('a');
        expect(relevees()).toEqual(['Alerte']);
    });

    it('une clôture partie après un changement de campagne relève les jauges de SA campagne, rangées', () => {
        poserLesMagasins({
            campagneDeLHorloge: 'b',
            tensions: [jauge('Jauge de B', 1)],
            parCampagne: { a: { tensions: [jauge('Alerte', 5)] } },
        });
        cloturerLeJournalDeLaSeance('a');
        expect(relevees()).toEqual(['Alerte']);
        expect(journal().journals[0].etatDeFin?.clocks?.[0].filled).toBe(5);
    });

    it('une campagne sans horloge ne relève les jauges d’aucune autre', () => {
        poserLesMagasins({ campagneDeLHorloge: 'b', tensions: [jauge('Jauge de B', 1)], parCampagne: {} });
        cloturerLeJournalDeLaSeance('a');
        expect(relevees() ?? []).toEqual([]);
    });
});
