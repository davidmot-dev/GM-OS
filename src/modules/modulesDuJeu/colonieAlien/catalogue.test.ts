import { describe, expect, it } from 'vitest';
import {
    ATTRIBUTS, INCIDENTS, INITIATIVES, MISSIONS, NIVEAUX, POSTES, SPONSORS, NOMBRE_DE_SPONSORS,
    incidentDuD66, missionDuD66, niveauDuTotal,
} from '../../../../outils/alien/modules/colonie/catalogue.mjs';

/**
 * **Le catalogue de la colonie d'ALIEN** — registre § 326, T2 (06/12/2026). *Building Better Worlds*,
 * p. 279-287, relu en image : les quotas (C2), les 72 initiatives (C3), les missions (C1), les incidents.
 */
const valeursD66 = Array.from({ length: 36 }, (_, i) => (Math.floor(i / 6) + 1) * 10 + (i % 6) + 1);

describe('les niveaux de développement (p. 280, C2)', () => {
    it.each([
        [30, 'inceptor'], [31, 'ancrage'], [40, 'ancrage'], [41, 'expansion'], [53, 'expansion'],
        [54, 'etablie'], [68, 'etablie'], [69, 'exploitable'], [85, 'exploitable'], [86, 'autonome'], [200, 'autonome'],
    ])('total %i → %s', (total, id) => expect(niveauDuTotal(total)?.id).toBe(id));

    it('aucun niveau sous 6, les quotas du livre', () => {
        expect(niveauDuTotal(5)).toBeNull();
        expect(NIVEAUX.map(n => [n.politiques, n.installationsOuProjets, n.auMoinsUnProjet])).toEqual([
            [1, 1, false], [1, 2, false], [2, 2, true], [2, 3, true], [3, 3, true], [null, null, false],
        ]);
    });
});

describe('les 72 initiatives (p. 281-284, C3)', () => {
    it('quatre par attribut et par type, identifiants uniques', () => {
        expect(INITIATIVES).toHaveLength(72);
        expect(new Set(INITIATIVES.map(i => i.id)).size).toBe(72);
        for (const a of ATTRIBUTS) for (const t of ['politique', 'installation', 'projet']) {
            expect(INITIATIVES.filter(i => i.attribut === a && i.type === t), `${a} ${t}`).toHaveLength(4);
        }
    });

    it('politiques et projets portent des effets ; installations, des bonus', () => {
        for (const i of INITIATIVES) {
            if (i.type === 'installation') expect(i.bonus?.length, i.id).toBeGreaterThan(0);
            else {
                expect(Object.keys(i.effets ?? {}).length, i.id).toBeGreaterThan(0);
                for (const [k, v] of Object.entries(i.effets!)) {
                    expect(ATTRIBUTS, i.id).toContain(k);
                    expect(v !== 0 && Math.abs(v as number) <= 3, i.id).toBe(true);
                }
            }
            expect(i.page).toBeGreaterThanOrEqual(281);
            expect(i.page).toBeLessThanOrEqual(284);
        }
    });

    it('des lignes relues en image', () => {
        const i = (id: string) => INITIATIVES.find(x => x.id === id)!;
        expect(i('faible-imposition').effets).toEqual({ economie: 1, moral: 1, science: -1 });
        expect(i('matieres-premieres').effets).toEqual({ economie: 3, potentiel: 1, maintenance: -1, productivite: -1 });
        expect(i('remonter-la-hierarchie').effets).toEqual({ science: 3, economie: 1, potentiel: -2 });
        expect(i('vie-communautaire').effets).toEqual({ moral: -1, maintenance: 1, economie: 1 });
        expect(i('ameliorations-de-l-ia').bonus).toEqual([{ sorte: 'forcer' }]);
        expect(i('durcissement-des-installations').bonus).toEqual([{ sorte: 'relancer-incident' }]);
        expect(i('protocoles-d-autoreparation').bonus).toMatchObject([{ sorte: 'jet-d-attribut', attribut: 'maintenance', valeur: 3 }]);
        expect(i('radio-du-commandement').bonus).toEqual([{ sorte: 'officier', poste: 'superviseur', valeur: 1 }]);
        // Sept installations donnent +1 au test d'un officier : une par poste.
        const officiers = INITIATIVES.flatMap(x => x.bonus ?? []).filter(b => b.sorte === 'officier').map(b => (b as { poste: string }).poste);
        expect([...officiers].sort()).toEqual(POSTES.map(p => p.id).sort());
    });
});

describe('les tables de la création et du Cycle', () => {
    it('le D66 des missions (p. 279) et leurs modificateurs (p. 286)', () => {
        for (const v of valeursD66) expect(missionDuD66(v), String(v)).not.toBeNull();
        expect(MISSIONS).toHaveLength(10);
        expect(missionDuD66(23)?.id).toBe('recherche');
        expect(missionDuD66(11)?.modificateurs).toEqual({ economie: -1, potentiel: 2, maintenance: -2, science: 1, moral: -2 });
        expect(missionDuD66(66)?.modificateurs).toEqual({ moral: -1 });
    });

    it('les sponsors (2D6, p. 279)', () => {
        for (let v = 2; v <= 12; v++) {
            expect(SPONSORS.filter(s => v >= s.de[0] && v <= s.de[1]), String(v)).toHaveLength(1);
            expect(NOMBRE_DE_SPONSORS.filter(s => v >= s.de[0] && v <= s.de[1]), String(v)).toHaveLength(1);
        }
    });

    it('les incidents (D66, p. 287) : chaque valeur une ligne', () => {
        for (const v of valeursD66) expect(INCIDENTS.filter(n => v >= n.de[0] && v <= n.de[1]), String(v)).toHaveLength(1);
        expect(incidentDuD66(11)).toMatchObject({ tous: 1 });
        expect(incidentDuD66(42)?.effets).toEqual({});
        expect(incidentDuD66(63)).toMatchObject({ pnj: 'malade', effets: { moral: -2, science: 1, productivite: -2, maintenance: -1 } });
        expect(incidentDuD66(66)).toMatchObject({ tous: -1, pnj: 'tue' });
    });

    it('l’équipe de commandement (p. 285) : sept postes, le Superviseur sans attribut propre', () => {
        expect(POSTES.map(p => [p.id, p.competence, p.attribut])).toEqual([
            ['superviseur', 'COMMANDEMENT', null], ['directeur', 'MANIPULATION', 'economie'], ['marshal', 'COMMANDEMENT', 'moral'],
            ['prospecteur', 'OBSERVATION', 'potentiel'], ['delegue', 'MACHINES LOURDES', 'productivite'],
            ['ingenieur', 'COMTECH', 'maintenance'], ['scientifique', 'OBSERVATION', 'science'],
        ]);
    });
});
