import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { IconeDuChamp } from './IconeDuChamp';
import { iconeDuChampDuGabarit, iconeValide } from '../../theme/iconesDesChamps';
import { NOMS_D_ICONES, VERSION_DU_CONTRAT } from '../../theme/contratDuTheme';
import { chargerLesIcones } from '../../theme/icones';

/** Registre § 322 (06/12/2026) : les icônes des notions de jeu, déclarées par le champ. */
describe('le contrat v1.8 (C1)', () => {
    it('porte les trois notions neuves, sans retirer ni renommer un nom', () => {
        const noms = NOMS_D_ICONES.map(i => i.nom);
        expect(VERSION_DU_CONTRAT).toBe('1.8');
        expect(noms).toEqual(expect.arrayContaining(['sante-mentale', 'humanite', 'promotion']));
        expect(noms).toHaveLength(33);
        expect(new Set(noms).size).toBe(noms.length);
    });

    it('un thème peut fournir le dessin de la santé mentale', async () => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2 2h20v20z" fill="currentColor"/></svg>';
        const fichiers: Record<string, string> = {
            'systems/ch/theme/icones.json': JSON.stringify({ 'sante-mentale': 'icones/sante-mentale.svg' }),
            'systems/ch/theme/icones/sante-mentale.svg': svg,
        };
        const icones = await chargerLesIcones(async c => fichiers[c] ?? null, 'systems/ch');
        expect(Object.keys(icones)).toEqual(['sante-mentale']);
    });
});

describe('<IconeDuChamp> (C2 à C5)', () => {
    it('sans dessin du thème, l’icône de GM-OS : le repli de chaque notion neuve', () => {
        for (const nom of ['sante-mentale', 'humanite', 'promotion']) {
            const { container, unmount } = render(<IconeDuChamp nom={nom} />);
            expect(container.querySelector(`[data-icone-du-champ="${nom}"]`)).not.toBeNull();
            expect(container.querySelector(`[data-icone="${nom}"]`)).not.toBeNull();
            expect(container.querySelector(`[data-icone-repli="${nom}"] svg`)).not.toBeNull();
            unmount();
        }
    });

    it('un champ sans icône, ou un nom hors du § 9 : rien, sans erreur', () => {
        const erreur = vi.spyOn(console, 'error');
        expect(render(<IconeDuChamp />).container.innerHTML).toBe('');
        expect(render(<IconeDuChamp nom="sang-froid" />).container.innerHTML).toBe('');
        expect(erreur).not.toHaveBeenCalled();
        erreur.mockRestore();
    });

    it('un nom du § 9 sans repli ne s’affiche qu’avec le dessin du thème', () => {
        const { container } = render(<IconeDuChamp nom="indice" />);
        expect(container.querySelector('[data-icone="indice"]')).not.toBeNull();
        expect(container.querySelector('[data-icone-repli="indice"] svg')).toBeNull();
    });

    it('les jauges de combat retrouvent l’icône par l’identifiant du champ', () => {
        const gabarit = { sections: [{ id: 's', label: 'S', fields: [
            { id: 'mentalHealth', label: 'Santé Mentale', type: 'number' as const, defaultValue: 0, icone: 'sante-mentale' },
            { id: 'hp', label: 'PV', type: 'number' as const, defaultValue: 0 },
            { id: 'faux', label: 'Faux', type: 'number' as const, defaultValue: 0, icone: 'inconnue' },
        ] }] };
        expect(iconeDuChampDuGabarit(gabarit, 'mentalHealth')).toBe('sante-mentale');
        expect(iconeDuChampDuGabarit(gabarit, 'hp')).toBeUndefined();
        expect(iconeDuChampDuGabarit(gabarit, 'faux')).toBeUndefined();
        expect(iconeDuChampDuGabarit(undefined, 'hp')).toBeUndefined();
        expect(iconeValide('promotion')).toBe('promotion');
    });
});
