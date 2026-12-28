import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../../../i18n';
import { TexteDeLaCarte } from './TexteDeLaCarte';

const lireLesTextes = vi.fn();
beforeEach(() => {
    lireLesTextes.mockReset().mockImplementation(async (id: string) => id === 'x' ? ['un', 'deux', ''] : ['autre']);
    window.appBridge = { paquets: { lireLesTextes } } as never;
});

describe('le texte de la carte tirée', () => {
    it('suit la carte, et ne relit pas le fichier à chaque tirage', async () => {
        const vue = render(<TexteDeLaCarte dossierId="x" index={1} />);
        expect(await screen.findByText('un')).toBeTruthy();
        vue.rerender(<TexteDeLaCarte dossierId="x" index={2} />);
        expect(screen.getByText('deux')).toBeTruthy();
        expect(lireLesTextes).toHaveBeenCalledOnce();
    });
    it('une carte sans texte n’affiche rien', async () => {
        const vue = render(<TexteDeLaCarte dossierId="x" index={3} />);
        await waitFor(() => expect(lireLesTextes).toHaveBeenCalled());
        expect(vue.container.innerHTML).toBe('');
    });
    it('changer de paquet ne montre jamais le texte du précédent, même en réponse tardive', async () => {
        let tard: (t: string[]) => void = () => {};
        lireLesTextes.mockImplementationOnce(() => new Promise(r => { tard = r; }));
        const vue = render(<TexteDeLaCarte dossierId="x" index={1} />);
        vue.rerender(<TexteDeLaCarte dossierId="y" index={1} />);
        expect(await screen.findByText('autre')).toBeTruthy();
        tard(['un']);
        await Promise.resolve();
        expect(screen.queryByText('un')).toBeNull();
    });
});
