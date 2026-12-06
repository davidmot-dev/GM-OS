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
