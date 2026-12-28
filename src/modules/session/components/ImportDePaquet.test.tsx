import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../../../i18n';
import DeckLibrary from './DeckLibrary';
import { useSessionOSStore } from '../useSessionOSStore';
import { FichierRefuse, lireLesFichiers, type PageAffichable, type SuiviDeLecture } from '../import/lireLesFichiers';

/* La lecture demande un vrai canevas : elle s'éprouve en e2e. Ici, l'écran. */
vi.mock('../import/lireLesFichiers', async original => ({ ...await original<object>(), lireLesFichiers: vi.fn() }));
vi.mock('../import/rendu', async original => ({ ...await original<object>(), dosNeutre: async () => new Blob(['neutre']) }));

const page = (n: number): PageAffichable => ({
    page: n, largeur: 250, hauteur: 350, lignes: [], image: new Blob([`p${n}`]), vignette: new Blob([`v${n}`]),
});
const lire = (nombre: number) => async (_: File[], suivi?: SuiviDeLecture) => {
    const pages = Array.from({ length: nombre }, (_x, i) => page(i + 1));
    pages.forEach((p, i) => suivi?.progression?.(i + 1, nombre, p));
    return pages;
};
const pont = {
    ouvrir: vi.fn(), ecrireImage: vi.fn(), clore: vi.fn(), abandonner: vi.fn(),
};
const paquets = () => useSessionOSStore.getState().decks;
const bouton = (nom: string | RegExp) => screen.getByRole('button', { name: nom });

async function ouvrirLeTri(nombre = 6) {
    vi.mocked(lireLesFichiers).mockImplementation(lire(nombre));
    const vue = render(<DeckLibrary />);
    fireEvent.change(screen.getByTestId('fichiers-a-importer'), { target: { files: [new File([''], 'exploration.pdf')] } });
    await screen.findByRole('button', { name: 'Enregistrer' });
    return vue;
}
function nommerLaCategorie(n: number, nom: string) {
    fireEvent.click(bouton('Début de catégorie'));
    fireEvent.click(bouton(new RegExp(`^Page ${n}\\b`)));
    const champ = screen.getByRole('textbox', { name: 'Nom de la catégorie' });
    fireEvent.change(champ, { target: { value: nom } });
    fireEvent.blur(champ);
}

beforeEach(() => {
    vi.clearAllMocks();
    let n = 0;
    pont.ouvrir.mockImplementation(async () => `dossier-${++n}`);
    pont.ecrireImage.mockResolvedValue(undefined);
    pont.clore.mockResolvedValue({ copie: true });
    pont.abandonner.mockResolvedValue(undefined);
    window.appBridge = { paquets: pont } as never;
    URL.createObjectURL = vi.fn(() => 'blob:essai');
    URL.revokeObjectURL = vi.fn();
    useSessionOSStore.setState({ decks: [] });
});

describe('l’import d’un paquet', () => {
    it('trie les pages puis crée un paquet par catégorie, fermé aux joueurs', async () => {
        await ouvrirLeTri();
        fireEvent.click(bouton('Page 1'));
        fireEvent.click(bouton('Écarter'));
        fireEvent.click(bouton('Page 6'));
        nommerLaCategorie(2, 'Lieux');
        nommerLaCategorie(4, 'Objets');

        expect(screen.getByRole('status').textContent).toBe('4 cartes · 2 paquets · 1 écartée');
        expect(bouton('Page 1, Dos')).toBeTruthy();
        expect(screen.getByAltText('Aperçu du dos')).toBeTruthy();
        expect(within(screen.getByTitle('Lieux')).getByText('2')).toBeTruthy();

        fireEvent.click(bouton('Enregistrer'));
        await waitFor(() => expect(paquets()).toHaveLength(2));
        expect(paquets().map(p => [p.name, p.cardCount, p.ouvertAuxJoueurs ?? false]))
            .toEqual([['exploration · Lieux', 2, false], ['exploration · Objets', 2, false]]);
        expect(await screen.findByText('Bibliothèque de paquets', { exact: false })).toBeTruthy();
    });

    it('le dos et l’écart s’excluent sur une même page', async () => {
        await ouvrirLeTri(3);
        fireEvent.click(bouton('Page 1'));
        fireEvent.click(bouton('Écarter'));
        fireEvent.click(bouton('Page 1, Dos'));
        expect(bouton('Page 1, Écartée')).toBeTruthy();
        expect(screen.getByText('Dos neutre, fabriqué par GM-OS')).toBeTruthy();
        fireEvent.click(bouton('Dos'));
        fireEvent.click(bouton('Page 1, Écartée'));
        expect(screen.getByRole('status').textContent).toBe('2 cartes · 1 paquet · 0 écartée');
    });

    it('montre le dos venu d’un fichier, et sait revenir au dos neutre', async () => {
        await ouvrirLeTri(2);
        fireEvent.change(screen.getByTestId('fichier-du-dos'), { target: { files: [new File([''], 'dos.png')] } });
        expect(await screen.findByText('Image choisie')).toBeTruthy();
        expect(screen.getByAltText('Aperçu du dos')).toBeTruthy();
        fireEvent.click(bouton('Revenir au dos neutre'));
        expect(screen.queryByAltText('Aperçu du dos')).toBeNull();
    });

    it('Échap laisse le nom de la catégorie, un nom vide la retire', async () => {
        await ouvrirLeTri(3);
        nommerLaCategorie(2, 'Lieux');
        fireEvent.click(bouton('Renommer « Lieux »'));
        const champ = screen.getByRole('textbox', { name: 'Nom de la catégorie' });
        fireEvent.change(champ, { target: { value: 'Autre' } });
        fireEvent.keyDown(champ, { key: 'Escape' });
        expect(screen.getByTitle('Lieux')).toBeTruthy();
        nommerLaCategorie(2, ' ');
        expect(screen.queryByTitle('Lieux')).toBeNull();
    });

    it('sans nom ou sans carte, ne s’enregistre pas', async () => {
        await ouvrirLeTri(1);
        const enregistrer = bouton('Enregistrer') as HTMLButtonElement;
        expect(enregistrer.disabled).toBe(false);
        fireEvent.change(screen.getByLabelText('Nom du paquet'), { target: { value: ' ' } });
        expect(enregistrer.disabled).toBe(true);
        fireEvent.change(screen.getByLabelText('Nom du paquet'), { target: { value: 'X' } });
        fireEvent.click(bouton('Page 1'));
        expect(enregistrer.disabled).toBe(true);
    });

    it('un échec d’écriture le dit, garde le tri et n’ajoute rien', async () => {
        await ouvrirLeTri(2);
        pont.ecrireImage.mockRejectedValue(new Error('disque plein'));
        fireEvent.click(bouton('Enregistrer'));
        expect((await screen.findByRole('alert')).textContent).toContain('a échoué');
        expect(bouton('Page 1')).toBeTruthy();
        expect(pont.abandonner).toHaveBeenCalledWith(['dossier-1']);
        expect(paquets()).toHaveLength(0);
    });

    it('quitter l’écran pendant l’écriture abandonne l’import', async () => {
        const vue = await ouvrirLeTri(2);
        let finir = () => {};
        pont.ecrireImage.mockImplementationOnce(() => new Promise<void>(r => { finir = r; }));
        fireEvent.click(bouton('Enregistrer'));
        await waitFor(() => expect(pont.ecrireImage).toHaveBeenCalled());
        vue.unmount();
        finir();
        await waitFor(() => expect(pont.abandonner).toHaveBeenCalled());
        expect(pont.clore).not.toHaveBeenCalled();
        expect(paquets()).toHaveLength(0);
    });

    it('annuler la lecture revient à la liste, et une réponse tardive ne rouvre rien', async () => {
        let rendre: (p: PageAffichable[]) => void = () => {};
        vi.mocked(lireLesFichiers).mockImplementation(() => new Promise(r => { rendre = r; }));
        render(<DeckLibrary />);
        fireEvent.change(screen.getByTestId('fichiers-a-importer'), { target: { files: [new File([''], 'a.pdf')] } });
        fireEvent.click(await screen.findByRole('button', { name: 'Annuler' }));
        rendre([page(1)]);
        await Promise.resolve();
        expect(screen.queryByRole('button', { name: 'Enregistrer' })).toBeNull();
        expect(screen.queryByRole('progressbar')).toBeNull();
    });

    it('dit pourquoi un choix est refusé', async () => {
        vi.mocked(lireLesFichiers).mockRejectedValue(new FichierRefuse('choix'));
        render(<DeckLibrary />);
        fireEvent.change(screen.getByTestId('fichiers-a-importer'), { target: { files: [new File([''], 'a.pdf'), new File([''], 'b.png')] } });
        expect((await screen.findByRole('alert')).textContent).toContain('un seul PDF');
    });
});
