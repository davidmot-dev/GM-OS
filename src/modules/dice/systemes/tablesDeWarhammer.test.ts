import { describe, it, expect } from 'vitest';
import type { TableData } from '../../tables/types';
import { TableEngine } from '../../tables/TableEngine';
import { jugerLeTest } from './warhammer';
import { ZONES_DE_WARHAMMER, perdreLesPoints } from './degatsDeWarhammer';
import { lireLaColere } from './prieresDeWarhammer';
import { TABLES_DE_CORRUPTION, TABLES_IMPARFAITES, TABLE_DE_LA_COLERE, TABLE_DES_OUPS, incidentDeTir, lireLeCritique, tableDesCritiques } from './tablesDeWarhammer';

/**
 * Les tables du combat de Warhammer (4e édition, livre de base français ; pages **imprimées**, PDF =
 * imprimée + 2). Critères C26 à C28 de `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 */
const fichiers = import.meta.glob('/databases/tables/Warhammer/*.json', { eager: true, import: 'default' }) as Record<string, TableData>;
const table = ({ univers, table: nom }: { univers: string; table: string }) => fichiers[`/databases/tables/${univers}/${nom}.json`];

/** Les bornes communes aux quatre Tableaux des Critiques (p. 174-178). */
const BORNES = [
    '1-10', '11-20', '21-25', '26-30', '31-35', '36-40', '41-45', '46-50', '51-55', '56-60',
    '61-65', '66-70', '71-75', '76-80', '81-85', '86-90', '91-93', '94-96', '97-99', '100-100',
];
/** La colonne « Pts de Blessure », relevée en image. Seul le bras s'écarte du motif commun. */
const COMMUN = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 'Mort'];
const BRAS = [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 'Mort'];

function points(effet = '') {
    if (effet.startsWith('Mort. ')) return 'Mort';
    return Number(/^Perte : (\d) Points? de Blessure\. /.exec(effet)?.[1]);
}

describe('C26 — chaque zone a sa table (p. 174-178)', () => {
    it('les deux bras partagent la leur, les deux jambes aussi', () => {
        expect(ZONES_DE_WARHAMMER.map(z => tableDesCritiques(z.cle).table)).toEqual([
            'critiques_tete', 'critiques_bras', 'critiques_bras', 'critiques_torse', 'critiques_jambe', 'critiques_jambe',
        ]);
    });

    it.each([['tete', COMMUN], ['brasDroit', BRAS], ['corps', COMMUN], ['jambeGauche', COMMUN]] as const)(
        '%s : vingt lignes, leurs bornes et leurs Points de Blessure', (zone, colonne) => {
            const t = table(tableDesCritiques(zone));
            expect(t.dice).toBe('1d100');
            expect(t.entries.map(e => `${e.min}-${e.max}`)).toEqual(BORNES);
            expect(t.entries.map(e => points(e.effect))).toEqual(colonne);
        });

    it('le Tableau des Oups ! a ses sept lignes (p. 160)', () => {
        const t = table(TABLE_DES_OUPS);
        expect(t.entries.map(e => `${e.min}-${e.max}`)).toEqual(['1-20', '21-40', '41-60', '61-70', '71-80', '81-90', '91-100']);
    });

    it('un tirage tombe sur la bonne ligne', () => {
        expect(TableEngine.resolveEntry(table(tableDesCritiques('tete')), 100).title).toBe('Décapitation');
        // L'errata (p. 178) remplace une Hémorragie par « Assommé » : le livre imprime bien Sonné.
        expect(TableEngine.resolveEntry(table(tableDesCritiques('jambeDroite')), 83).effect)
            .toBe('Perte : 4 Points de Blessure. 1 État Sonné et 1 État À Terre. Fracture (Majeure).');
    });

    it('ne nomme que des États du livre (p. 167-169)', () => {
        const etats = new Set(Object.values(fichiers).flatMap(t => t.entries)
            .flatMap(e => [...(e.effect ?? '').matchAll(/États? (À Terre|[A-ZÉ]\p{L}+)/gu)].map(m => m[1])));
        expect([...etats].sort()).toEqual(['Assourdi', 'Aveuglé', 'Brisé', 'Empêtré', 'Enflammé', 'Exténué', 'Hémorragique', 'Inconscient', 'Sonné', 'Surpris', 'À Terre'].sort());
    });
});

describe('les Tableaux de Corruption (p. 184-185, relevés en image ; second chantier, C5)', () => {
    /** Les effets chiffrés, ligne à ligne ; `null` : la ligne n'en a pas. */
    const chiffres = (nature: 'corps' | 'esprit') => table(TABLES_DE_CORRUPTION[nature]).entries
        .map(e => (e.effect ?? '').match(/[+−]\d+/g)?.map(n => Number(n.replace('−', '-'))) ?? null);

    it.each(['corps', 'esprit'] as const)('%s : vingt lignes de cinq faces, de 01 à 00', nature => {
        const t = table(TABLES_DE_CORRUPTION[nature]);
        expect(t.dice).toBe('1d100');
        expect(t.entries.map(e => [e.min, e.max])).toEqual(Array.from({ length: 20 }, (_, i) => [5 * i + 1, 5 * i + 5]));
        expect(new Set(t.entries.map(e => e.title)).size).toBe(20);
    });

    it('les nombres du livre', () => {
        expect(chiffres('corps')).toEqual([[1], [-1, 5, 5], [10], [-10, 5], [10], [5], null, null, null, [10],
            [-20], [2, -10], [-10], null, [-1], [1], [1], null, [10], null]);
        expect(chiffres('esprit')).toEqual([[-5, -5], [10, -5, -5], null, [-5, -5], [-5, -5], [-10], null, [10, -10], [-10], [-10],
            [-10], [-10, 10], null, [-5, -5], [10, -10], [-10], [-20, 10], [-10, 10], [10], [5, -5]]);
    });
});

describe('le Tableau de la Colère des dieux (p. 218-219, relevé en image ; second chantier, C12)', () => {
    const colere = table(TABLE_DE_LA_COLERE);
    const ligne = (de: number, peche: number) => TableEngine.resolveEntry(colere, lireLaColere(de, peche));

    it('trente et une lignes, de 01 à 151 et plus, sans trou', () => {
        expect(colere.dice).toBe('1d100');
        expect(colere.entries.map(e => e.min)).toEqual([
            1, 6, 11, 16, 21, 26, 31, 36, 41, 46, 51, 56, 61, 66, 71, 76, 81, 88, 89, 96,
            101, 106, 111, 116, 121, 126, 131, 136, 141, 146, 151,
        ]);
        colere.entries.slice(1).forEach((e, i) => expect(e.min).toBe(colere.entries[i].max + 1));
    });

    it('le Péché pousse vers le bas du tableau', () => {
        expect(ligne(35, 0).title).toBe('Je trouve inquiétant votre manque de foi');
        expect(ligne(35, 2).title).toBe('Ressentez ma colère');
        expect(ligne(88, 0).title).toBe('Interférences démoniaques');
        expect(ligne(100, 5).title).toBe('Je te chasse');
        expect(ligne(100, 6).title).toBe('Appelé à rendre des comptes');
        expect(ligne(100, 200).title).toBe('Appelé à rendre des comptes');
    });

    it('les effets que les Points de Péché aggravent (sans compter un nombre fixe)', () => {
        const aggraves = colere.entries.filter(e => e.effect?.includes('+ Points de Péché')).map(e => e.min);
        expect(aggraves).toEqual([11, 26, 31, 36, 41, 46, 51, 56, 61, 66, 71, 76, 81, 89, 106, 116, 131]);
    });
});

describe('les Tableaux des Incantations Imparfaites (p. 234-235, relevés en image ; second chantier, C17 et C18)', () => {
    it.each(['mineure', 'majeure'] as const)('%s : vingt lignes de cinq faces, de 01 à 00', gravite => {
        const t = table(TABLES_IMPARFAITES[gravite]);
        expect(t.dice).toBe('1d100');
        expect(t.entries.map(e => [e.min, e.max])).toEqual(Array.from({ length: 20 }, (_, i) => [5 * i + 1, 5 * i + 5]));
        expect(new Set(t.entries.map(e => e.title)).size).toBe(20);
    });

    it('les lignes qui touchent à la Corruption, et celle qui renvoie à l’autre tableau', () => {
        const corrompt = (g: 'mineure' | 'majeure') => table(TABLES_IMPARFAITES[g]).entries.filter(e => e.effect?.includes('Corruption')).map(e => e.min);
        expect([corrompt('mineure'), corrompt('majeure')]).toEqual([[26, 81], [1, 56, 81]]);
        expect(TableEngine.resolveEntry(table(TABLES_IMPARFAITES.mineure), 100).effect).toContain('Imparfaites Majeures');
        expect(TableEngine.resolveEntry(table(TABLES_IMPARFAITES.majeure), 100).title).toBe('Contre-réaction aethyrique');
    });
});

describe('C27 — le −20 d’un petit dépassement (p. 172 et errata ; David, 30/12/2026)', () => {
    it('dépassement sous le Bonus d’Endurance : −20', () => {
        expect(lireLeCritique(65, { depassement: 3, bonusDEndurance: 4 })).toBe(45);
    });

    it('au Bonus d’Endurance ou au-delà : le dé tel quel', () => {
        expect(lireLeCritique(65, { depassement: 4, bonusDEndurance: 4 })).toBe(65);
        expect(lireLeCritique(65, { depassement: 9, bonusDEndurance: 4 })).toBe(65);
    });

    it('jamais sous 01', () => {
        expect(lireLeCritique(12, { depassement: 1, bonusDEndurance: 3 })).toBe(1);
        expect(lireLeCritique(20, { depassement: 1, bonusDEndurance: 3 })).toBe(1);
    });

    it('00 vaut 100, donc 80 après le −20', () => {
        expect(lireLeCritique(0, { depassement: 1, bonusDEndurance: 3 })).toBe(80);
        expect(lireLeCritique(0)).toBe(100);
    });

    it('un Coup Critique, sans dépassement, ne bénéficie de rien', () => {
        expect(lireLeCritique(65)).toBe(65);
        expect(lireLeCritique(65, { depassement: 0, bonusDEndurance: 4 })).toBe(65);
    });

    it('à la suite d’un coup : 5 de perte pour 2 restants, BE 4', () => {
        const { depassement } = perdreLesPoints(2, 5);
        expect(lireLeCritique(50, { depassement, bonusDEndurance: 4 })).toBe(30);
    });
});

describe('C28 — l’Incident de tir (p. 160)', () => {
    it('une Maladresse paire : le chiffre des unités donne le DR', () => {
        expect(incidentDeTir(jugerLeTest(88, 40))).toEqual({ dr: 8 });
        expect(incidentDeTir(jugerLeTest(100, 40))).toEqual({ dr: 0 });
    });

    it('une Maladresse impaire, un Critique ou un échec ordinaire n’en sont pas', () => {
        expect(incidentDeTir(jugerLeTest(77, 40))).toBeNull();
        expect(incidentDeTir(jugerLeTest(22, 40))).toBeNull();
        expect(incidentDeTir(jugerLeTest(86, 40))).toBeNull();
    });
});
