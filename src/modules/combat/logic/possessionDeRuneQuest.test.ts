import { describe, it, expect } from 'vitest';
import {
    CLE_POSSESSION_RUNEQUEST, apresUnExorcismeRate, bandeauDeLaPossession, bloqueLaRecuperation, ecrireLaPossession,
    espritPossesseur, lireLaPossession, nouvellePossession, raisonDuBlocage,
} from './possessionDeRuneQuest';
import type { RegleDuCombatSpirituel } from './espritDeRuneQuest';
import { suivisConserves } from '../../session/store/entitySlice';
import { DonneesDeFicheSchema } from '../../../types/donneesDeFiche';

/**
 * **La possession** — RuneQuest, registre § 319, T1 (05/12/2026) : la lire et l'écrire sur la fiche
 * de l'hôte (Q2, C3), l'esprit gardé en entier pour l'exorcisme (L2, L4), ce que dit le bandeau et ce
 * que bloque la dominante (p. 370 ; Q3, C4, C5).
 */
const REGLE: RegleDuCombatSpirituel = {
    mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
    pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', sorts: 'sorts_spirituels',
};
const OMBRE = { pou: 18, cha: 12, points_de_magie: 9, pm_max: 18, combat_spirituel: 50, degats_spirituels: '1D6+1', sorts_spirituels: 'Démoralisation, Disruption' };
const LE_5_DECEMBRE = new Date('2026-12-05T20:00:00.000Z');

describe('l’esprit qui entre dans le corps (L2)', () => {
    it('sa saisie relue sur sa fiche de plateau, avec ses PM du moment et ses sorts', () => {
        expect(espritPossesseur('Ombre', OMBRE, REGLE)).toEqual({ nom: 'Ombre', pou: 18, cha: 12, competence: 50, pm: 9, sorts: 'Démoralisation, Disruption' });
    });

    it('sans PM écrits, ses PM valent son POU ; sans POU, CHA ou compétence, rien', () => {
        expect(espritPossesseur(' ', { pou: 10, cha: 8, combat_spirituel: 40 }, REGLE)).toEqual({ nom: 'Esprit', pou: 10, cha: 8, competence: 40, pm: 10 });
        expect(espritPossesseur('Ombre', { pou: 10, cha: 8 }, REGLE)).toBeUndefined();
    });
});

describe('sur la fiche de l’hôte (Q2, C3)', () => {
    const possession = nouvellePossession('dominante', espritPossesseur('Ombre', OMBRE, REGLE)!, LE_5_DECEMBRE);

    it('s’écrit sous sa clé réservée et se relit à l’identique', () => {
        const fiche = { nom: 'Vasana', ...ecrireLaPossession(possession) };
        expect(Object.keys(ecrireLaPossession(possession))).toEqual([CLE_POSSESSION_RUNEQUEST]);
        expect(lireLaPossession(fiche)).toEqual({ version: 1, genre: 'dominante', depuis: '2026-12-05T20:00:00.000Z',
            esprit: { nom: 'Ombre', pou: 18, cha: 12, competence: 50, pm: 9, sorts: 'Démoralisation, Disruption' } });
    });

    it('s’efface par `null`, et une valeur abîmée se lit comme absente', () => {
        expect(lireLaPossession(ecrireLaPossession(null))).toBeUndefined();
        expect(lireLaPossession({})).toBeUndefined();
        expect(lireLaPossession({ [CLE_POSSESSION_RUNEQUEST]: { version: 1, genre: 'totale', esprit: possession.esprit } })).toBeUndefined();
        expect(lireLaPossession({ [CLE_POSSESSION_RUNEQUEST]: { version: 1, genre: 'secrete', esprit: { nom: 'Ombre' } } })).toBeUndefined();
    });

    it('survit à une écriture de fiche qui l’ignore, et à la relecture d’une sauvegarde', () => {
        const avant = { nom: 'Vasana', ...ecrireLaPossession(possession) };
        expect(suivisConserves(avant, { nom: 'Vasana', points_de_magie: 4 })).toEqual(ecrireLaPossession(possession));
        expect(DonneesDeFicheSchema.parse(JSON.parse(JSON.stringify(avant)))).toEqual(avant);
        expect(DonneesDeFicheSchema.parse(ecrireLaPossession(null))).toEqual({ [CLE_POSSESSION_RUNEQUEST]: null });
    });
});

describe('ce que dit le bandeau, ce que bloque la dominante (p. 370 ; C4, C5)', () => {
    const esprit = espritPossesseur('Ombre', OMBRE, REGLE)!;

    it('dominante : chances de base, ni guérison ni PM ; repos et journée bloqués, avec la raison', () => {
        const p = nouvellePossession('dominante', esprit, LE_5_DECEMBRE);
        expect(bandeauDeLaPossession(p)).toEqual({ titre: 'Possession dominante — Ombre',
            effet: 'Ombre contrôle le corps, avec les seules chances de base ; l’hôte ne guérit pas et ne récupère pas de PM. Seul un exorcisme l’en chasse (p. 370-371).'.replace(/’/g, "'") });
        expect(bloqueLaRecuperation(p)).toBe(true);
        expect(raisonDuBlocage(p)).toBe("Possession dominante par Ombre : l'hôte ne récupère pas de PM (p. 370).");
    });

    it('secrète : le corps partagé, rien de bloqué', () => {
        const p = nouvellePossession('secrete', esprit, LE_5_DECEMBRE);
        expect(bandeauDeLaPossession(p).titre).toBe('Possession secrète — Ombre');
        expect(bandeauDeLaPossession(p).effet).toContain('partage le corps sans l');
        expect(bloqueLaRecuperation(p)).toBe(false);
        expect(bloqueLaRecuperation(undefined)).toBe(false);
    });
});

describe('l’exorcisme raté (L4)', () => {
    it('la possession reste, avec les PM qu’il reste à l’esprit', () => {
        const p = nouvellePossession('dominante', espritPossesseur('Ombre', OMBRE, REGLE)!, LE_5_DECEMBRE);
        expect(apresUnExorcismeRate(p, 3)).toEqual({ ...p, esprit: { ...p.esprit, pm: 3 } });
        expect(apresUnExorcismeRate(p, -2).esprit.pm).toBe(0);
        expect(apresUnExorcismeRate(p, Number.NaN).esprit.pm).toBe(9);
    });
});
