import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { FieldCheckbox, FieldGauge, FieldNumber, FieldRating, FieldSelect, FieldText, FieldTextarea } from './SheetFields';
import type { SheetField } from '../../../../data/defaultSheetTemplates';

/**
 * **L'icône d'un champ devant son libellé, dans la fiche** (registre § 322, 06/12/2026).
 * Les points d'Humanité et de Promotion de Blade Runner sont des champs nombre ; la santé
 * mentale de Cthulhu Hack, une jauge. Chaque rendu de champ porte la même règle.
 */

afterEach(() => cleanup());

const champ = (type: SheetField['type'], icone?: string): SheetField =>
    ({ id: `c-${type}`, label: 'Points d’Humanité', type, defaultValue: 0, ...(icone ? { icone } : {}), ...(type === 'select' ? { options: ['a'] } : {}) });
const rien = () => {};

const RENDUS: [string, (f: SheetField) => React.ReactElement][] = [
    ['nombre', f => <FieldNumber field={f} value={2} onChange={rien} />],
    ['jauge', f => <FieldGauge field={f} value={2} onChange={rien} />],
    ['texte', f => <FieldText field={f} value="" onChange={rien} />],
    ['case', f => <FieldCheckbox field={f} value={false} onChange={rien} />],
    ['liste', f => <FieldSelect field={f} value="a" onChange={rien} />],
    ['zone de texte', f => <FieldTextarea field={f} value="" onChange={rien} />],
    ['échelle', f => <FieldRating field={f} value={1} onChange={rien} />],
];

describe('les bornes d’un champ nombre, sur demande du pilote (Rêve de Dragon, 09/12)', () => {
    it('la saisie du Moral est ramenée entre −3 et +3 ; un max de pilote forgé reste sans effet', async () => {
        const { fireEvent } = await import('@testing-library/react');
        const recus: number[] = [];
        const moral: SheetField = { id: 'moral', label: 'Moral', type: 'number', defaultValue: 0, bornes: { min: -3, max: 3 } };
        const { container } = render(<FieldNumber field={moral} value={0} onChange={v => recus.push(v)} />);
        const saisie = container.querySelector('input') as HTMLInputElement;
        expect(saisie.min).toBe('-3');
        expect(saisie.max).toBe('3');
        fireEvent.change(saisie, { target: { value: '5' } });
        fireEvent.change(saisie, { target: { value: '-7' } });
        expect(recus).toEqual([3, -3]);
        cleanup();

        const force: SheetField = { id: 'force', label: 'Force', type: 'number', defaultValue: 1, max: 5 };
        const libre: number[] = [];
        const rendu = render(<FieldNumber field={force} value={1} onChange={v => libre.push(v)} />);
        fireEvent.change(rendu.container.querySelector('input') as HTMLInputElement, { target: { value: '8' } });
        expect(libre).toEqual([8]);
    });

    it('une valeur déjà hors bornes s’affiche en alerte', () => {
        const destinee: SheetField = { id: 'destinee', label: 'Destinée', type: 'number', defaultValue: 0, bornes: { min: 0, max: 7 } };
        const { container } = render(<FieldNumber field={destinee} value={9} onChange={rien} />);
        expect((container.querySelector('input') as HTMLInputElement).className).toContain('text-etat-danger');
    });
});

describe('l’icône du champ dans la fiche (C3)', () => {
    it.each(RENDUS)('champ %s : l’icône déclarée précède le libellé', (_nom, rendu) => {
        const { container } = render(rendu(champ('number', 'humanite')));
        const icone = container.querySelector('[data-icone-du-champ="humanite"]');
        expect(icone).not.toBeNull();
        expect(icone!.parentElement!.textContent).toContain('Points d’Humanité');
    });

    it.each(RENDUS)('champ %s sans icône : rien de plus qu’avant', (_nom, rendu) => {
        const { container } = render(rendu(champ('number')));
        expect(container.querySelector('[data-icone-du-champ]')).toBeNull();
    });
});
