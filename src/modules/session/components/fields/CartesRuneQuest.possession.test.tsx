import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MagieEtProgressionRuneQuest } from './CartesRuneQuest';
import { CLE_POSSESSION_RUNEQUEST } from '../../../combat/logic/possessionDeRuneQuest';
import type { RegleDeRuneQuest } from '../../../dice/systemes/runequest';

/**
 * **La possession sur la fiche** — RuneQuest, registre § 319, T5 (05/12/2026). Sur la carte « Magie
 * et progression », le bandeau de la possession ; la dominante grise « Repos de 6 h » et « Journée
 * entière » avec la raison (p. 370 ; Q3, C4) ; la secrète ne bloque rien (C5).
 */
const RQ: RegleDeRuneQuest = {
    caracteristiques: ['for', 'con', 'tai', 'dex', 'int', 'pou', 'cha'],
    magie: {
        pm: 'points_de_magie', pmMax: 'pm_max', pou: 'pou',
        cultes: [{ nom: 'culte', rang: 'culte_rang', pr: 'points_de_rune', prMax: 'pr_max', veneration: 'veneration' }],
    },
};
const VASANA = { pou: 15, pm_max: 15, points_de_magie: 0, culte: 'Orlanth', culte_rang: 'initié', points_de_rune: 3, pr_max: 3, veneration: 60 };
const possession = (genre: 'dominante' | 'secrete') => ({
    [CLE_POSSESSION_RUNEQUEST]: { version: 1, genre, depuis: '2026-12-05T20:00:00.000Z', esprit: { nom: 'Ombre du tumulus', pou: 18, cha: 12, competence: 50, pm: 18 } },
});
const carte = (valeurs: Record<string, unknown>, appliquer = vi.fn()) => ({
    appliquer,
    ...render(<MagieEtProgressionRuneQuest regle={RQ} sections={[]} valeurs={valeurs} appliquer={appliquer} consigner={vi.fn()} />),
});

afterEach(cleanup);

describe('la carte « Magie et progression » d’un possédé (§ 319)', () => {
    it('sans possession : ni bandeau ni blocage', () => {
        const { container, appliquer } = carte(VASANA);
        expect(container.querySelector('[data-bandeau-de-possession]')).toBeNull();
        fireEvent.click(screen.getByText(/Repos de 6 h/));
        expect(appliquer).toHaveBeenCalledWith({ points_de_magie: 4 });
    });

    it('dominante : le bandeau en tête, repos et journée grisés, la raison dite (C4)', () => {
        const { container, appliquer } = carte({ ...VASANA, ...possession('dominante') });
        const bandeau = container.querySelector('[data-bandeau-de-possession="dominante"]')!;
        expect(bandeau.textContent).toContain('Possession dominante — Ombre du tumulus');
        expect(bandeau.textContent).toContain('18 PM gardés');
        const repos = screen.getByText(/Repos de 6 h/).closest('button')!;
        const journee = screen.getByText('Journée entière : PM au maximum').closest('button')!;
        expect(repos.disabled && journee.disabled).toBe(true);
        expect(repos.title).toBe("Possession dominante par Ombre du tumulus : l'hôte ne récupère pas de PM (p. 370).");
        expect(container.querySelector('[data-recuperation-bloquee]')!.textContent).toBe(repos.title);
        fireEvent.click(repos);
        fireEvent.click(journee);
        expect(appliquer).not.toHaveBeenCalled();
    });

    it('secrète : le bandeau, rien de bloqué (C5)', () => {
        const { container, appliquer } = carte({ ...VASANA, ...possession('secrete') });
        expect(container.querySelector('[data-bandeau-de-possession="secrete"]')).not.toBeNull();
        expect(container.querySelector('[data-recuperation-bloquee]')).toBeNull();
        fireEvent.click(screen.getByText('Journée entière : PM au maximum'));
        expect(appliquer).toHaveBeenCalledWith({ points_de_magie: 15 });
    });
});
