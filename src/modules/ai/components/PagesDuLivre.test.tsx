import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LeLivreEnParle, PagesDeLaFiche, PLAFOND_DES_PAGES_DE_FICHE } from './PagesDuLivre';
import type { LivreDuJeu } from '../../forge/rules/livres';

/**
 * **L'Oracle ouvre le livre à la page** — registre § 327 (06/12/2026), C1 à C4 et C6. Les ponts
 * `ai.readDoc` (fiches et registres des livres) et `livres.ouvrir` sont simulés ; l'ouverture a son
 * essai côté processus principal.
 */
const TORG: LivreDuJeu = { cle: 'jeu', titre: 'Torg Eternity', chemin: '\\\\CLOUDDAVID\\Media\\Torg.pdf', decalage: 2 };
const ALIEN: LivreDuJeu = { cle: 'jeu', titre: 'ALIEN, le jeu de rôle', chemin: '\\\\CLOUDDAVID\\Media\\ALIEN.pdf', decalage: 3 };
const CM: LivreDuJeu = { cle: 'colonial-marines', titre: 'Colonial Marines Operations Manual', chemin: '\\\\CLOUDDAVID\\Media\\CM.pdf', decalage: 3 };

const FICHE_TORG = 'systems/torg/rules/sante-et-blessures.md';
const FICHE_CM = 'systems/alien/supplements/colonial-marines/rules/armes.md';

let disque: Record<string, string>;
const readDoc = vi.fn(async (chemin: string) => disque[chemin] ?? null);
const ouvrir = vi.fn();

beforeEach(() => {
    disque = {
        'systems/torg/livres.json': JSON.stringify([TORG]),
        'systems/alien/livres.json': JSON.stringify([ALIEN, CM]),
        [FICHE_TORG]: '---\nrelu: true\n---\nChoc (p. 117). Voir p. 82, 116-118 ; puis p. 123, 129 et p. 117.',
        [FICHE_CM]: 'Fusil à impulsions M41A (p. 112-113), lance-grenades p. 112.',
    };
    readDoc.mockClear();
    ouvrir.mockReset().mockResolvedValue({ ouvert: true, titre: 'x', pagePdf: 1, alaPage: true });
    (window as unknown as { appBridge: unknown }).appBridge = { ai: { readDoc }, livres: { ouvrir } };
});
afterEach(() => { delete (window as unknown as { appBridge?: unknown }).appBridge; });

const cliquer = async (page: number) => {
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: new RegExp(`Livre, p\\. ${page}$`) })); });
};

describe('« Le livre en parle » (C1, C4)', () => {
    it('chaque page est un bouton qui ouvre le livre de l’index servi à cette page', async () => {
        render(<LeLivreEnParle trouvailles={[{ titre: 'Choc', page: 117 }, { titre: 'KO', page: 118 }]} livre={{ racine: 'systems/torg', cle: 'jeu' }} />);
        expect(screen.getByText('Le livre en parle')).toBeTruthy();
        await screen.findByRole('button', { name: /Livre, p\. 117$/ });
        expect(readDoc).toHaveBeenCalledWith('systems/torg/livres.json');
        await cliquer(117);
        expect(ouvrir).toHaveBeenCalledWith({ racine: 'systems/torg', cle: 'jeu', page: 117 });
    });

    it('sans PDF au registre, ou hors du poste du meneur, la page reste du texte qui dit où l’ajouter', async () => {
        disque['systems/torg/livres.json'] = '[]';
        const { unmount } = render(<LeLivreEnParle trouvailles={[{ titre: 'Choc', page: 117 }]} livre={{ racine: 'systems/torg', cle: 'jeu' }} />);
        await waitFor(() => expect(readDoc).toHaveBeenCalled());
        expect(screen.queryByRole('button')).toBeNull();
        expect(screen.getByText('p. 117').getAttribute('title')).toMatch(/PDF du livre/);
        unmount();
        // La tablette : pas de pont des livres.
        (window as unknown as { appBridge: unknown }).appBridge = { ai: { readDoc } };
        disque['systems/torg/livres.json'] = JSON.stringify([TORG]);
        render(<LeLivreEnParle trouvailles={[{ titre: 'Choc', page: 117 }]} livre={{ racine: 'systems/torg', cle: 'jeu' }} />);
        await waitFor(() => expect(readDoc).toHaveBeenCalledTimes(2));
        expect(screen.queryByRole('button')).toBeNull();
        expect(screen.getByText('p. 117')).toBeTruthy();
    });

    it('un livre injoignable le dit', async () => {
        ouvrir.mockResolvedValueOnce({ ouvert: false, motif: 'introuvable' });
        render(<LeLivreEnParle trouvailles={[{ titre: 'Choc', page: 117 }]} livre={{ racine: 'systems/torg', cle: 'jeu' }} />);
        await screen.findByRole('button', { name: /Livre, p\. 117$/ });
        await cliquer(117);
        expect(screen.getByRole('status').textContent).toMatch(/ne répond pas/);
    });

    it('rien trouvé : rien affiché ; livre inconnu : du texte', () => {
        const { container, rerender } = render(<LeLivreEnParle trouvailles={[]} livre={undefined} />);
        expect(container.textContent).toBe('');
        rerender(<LeLivreEnParle trouvailles={[{ titre: 'Choc', page: 117 }]} livre={undefined} />);
        expect(screen.getByText('p. 117')).toBeTruthy();
        expect(readDoc).not.toHaveBeenCalled();
    });
});

describe('les pages d’une fiche source (C2, C3, C6)', () => {
    it('sans doublon, triées, une plage par sa première page ; chacune ouvre le livre de base', async () => {
        const { container } = render(<PagesDeLaFiche chemin={FICHE_TORG} />);
        await screen.findByRole('button', { name: /Livre, p\. 129$/ });
        const pages = [...container.querySelectorAll('[data-livre-a-la-page]')].map(b => Number(b.getAttribute('data-livre-a-la-page')));
        expect(pages).toEqual([82, 116, 117, 123, 129]);
        await cliquer(82);
        expect(ouvrir).toHaveBeenCalledWith({ racine: 'systems/torg', cle: 'jeu', page: 82 });
    });

    it('une fiche de supplément ouvre le supplément', async () => {
        render(<PagesDeLaFiche chemin={FICHE_CM} />);
        await screen.findByRole('button', { name: /Livre, p\. 112$/ });
        await cliquer(112);
        expect(ouvrir).toHaveBeenCalledWith({ racine: 'systems/alien', cle: 'colonial-marines', page: 112 });
    });

    it('un supplément sans PDF au registre : du texte, jamais le livre de base', async () => {
        disque['systems/alien/livres.json'] = JSON.stringify([ALIEN]);
        render(<PagesDeLaFiche chemin={FICHE_CM} />);
        await screen.findByText('p. 112');
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('une note de campagne garde ses pages en texte', async () => {
        disque['campagnes/hadley/notes.md'] = 'Voir le livre p. 40.';
        render(<PagesDeLaFiche chemin="campagnes/hadley/notes.md" />);
        await screen.findByText('p. 40');
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('une fiche illisible le dit ; une fiche sans page aussi', async () => {
        const { unmount } = render(<PagesDeLaFiche chemin="systems/torg/rules/absente.md" />);
        expect((await screen.findByRole('status')).textContent).toMatch(/illisible/);
        unmount();
        disque['systems/torg/rules/vide.md'] = 'Rien à citer.';
        render(<PagesDeLaFiche chemin="systems/torg/rules/vide.md" />);
        await screen.findByText('Cette fiche ne cite aucune page.');
    });

    it(`au-delà de ${PLAFOND_DES_PAGES_DE_FICHE} pages, la liste s’arrête sur « … »`, async () => {
        disque[FICHE_TORG] = Array.from({ length: 15 }, (_, i) => `p. ${i + 1}`).join(' ; ');
        const { container } = render(<PagesDeLaFiche chemin={FICHE_TORG} />);
        await screen.findByRole('button', { name: /Livre, p\. 12$/ });
        expect(container.querySelectorAll('[data-livre-a-la-page]')).toHaveLength(PLAFOND_DES_PAGES_DE_FICHE);
        expect(screen.getByTitle('15 pages citées').textContent).toBe('…');
    });
});
