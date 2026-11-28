import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ImagePriveeNoc } from './ImagePriveeNoc';
import { EditeurPieceNoc } from './EditeurPieceNoc';
import { imageDeRecette, pieceDeRecette } from '../../../../outils/noc/archives/recette.mjs';
const prive = (c = 'a') => ({ type: 'image' as const, nom: 'Image publique', source: `/modules-prives/camp/noc-archives-cladogrammes/${c.repeat(64)}` });
const ressources = { port: 3001, jeton: 'j'.repeat(64), base: 'http://127.0.0.1:3001' };
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
describe('NOC-M3 : chargements privés et réponses tardives', () => {
    it('charge avec en-tête privé sans jeton dans l’URL, puis libère le blob au retrait', async () => {
        const fetch = vi.fn(async () => ({ ok: true, blob: async () => new Blob(['image'], { type: 'image/png' }) })); vi.stubGlobal('fetch', fetch);
        const creer = vi.fn(() => 'blob:noc-image'), liberer = vi.fn(); vi.stubGlobal('URL', class extends URL { static createObjectURL = creer; static revokeObjectURL = liberer; });
        const r = render(<ImagePriveeNoc media={prive()} ressources={ressources} />);
        expect((await screen.findByAltText('Image publique')).getAttribute('src')).toBe('blob:noc-image');
        const appel = fetch.mock.calls[0] as unknown as [URL, RequestInit];
        expect(String(appel[0])).not.toContain(ressources.jeton); expect(appel[1].headers).toEqual({ 'x-gmos-module-session': ressources.jeton }); expect(appel[1].cache).toBe('no-store');
        r.unmount(); expect(liberer).toHaveBeenCalledWith('blob:noc-image'); expect((appel[1].signal as AbortSignal).aborted).toBe(true);
    });
    it('une ancienne réponse n’affiche pas une image après changement de pièce', async () => {
        let finir!: (v: { ok: boolean; blob: () => Promise<Blob> }) => void;
        const fetch = vi.fn(() => new Promise<{ ok: boolean; blob: () => Promise<Blob> }>(resolve => { finir = resolve; })); vi.stubGlobal('fetch', fetch);
        const creer = vi.fn(() => 'blob:ancien'), liberer = vi.fn(); vi.stubGlobal('URL', class extends URL { static createObjectURL = creer; static revokeObjectURL = liberer; });
        const r = render(<ImagePriveeNoc media={prive()} ressources={ressources} />);
        r.rerender(<ImagePriveeNoc media={imageDeRecette.media} />);
        await act(async () => { finir({ ok: true, blob: async () => new Blob(['ancien']) }); await Promise.resolve(); });
        expect(creer).not.toHaveBeenCalled(); expect(screen.getByAltText(imageDeRecette.media.nom).getAttribute('src')).toBe(imageDeRecette.media.source);
    });
    it('un accès retiré indique l’indisponibilité, sans image résiduelle ni requête extérieure', async () => {
        const fetch = vi.fn(async () => ({ ok: false })); vi.stubGlobal('fetch', fetch);
        render(<ImagePriveeNoc media={prive()} ressources={ressources} />);
        await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Image indisponible')); expect(screen.queryByRole('img')).toBeNull();
        cleanup(); render(<ImagePriveeNoc media={{ ...prive(), source: 'https://exemple.test/cache.png' }} ressources={ressources} />);
        expect(fetch).toHaveBeenCalledTimes(1); expect(screen.queryByRole('img')).toBeNull();
    });
    it('le changement de jeton ne réutilise pas un blob de la session précédente', async () => {
        let n = 0; vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob(['image']) })));
        const liberer = vi.fn(); vi.stubGlobal('URL', class extends URL { static createObjectURL = () => `blob:${++n}`; static revokeObjectURL = liberer; });
        const r = render(<ImagePriveeNoc media={prive()} ressources={ressources} />); await screen.findByRole('img');
        r.rerender(<ImagePriveeNoc media={prive()} ressources={{ ...ressources, jeton: 'nouveau' }} />);
        await waitFor(() => expect(screen.getByRole('img').getAttribute('src')).toBe('blob:2')); expect(liberer).toHaveBeenCalledWith('blob:1');
    });
    it('une lecture locale arrivée après changement d’éditeur ne remplace pas l’autre pièce', async () => {
        const lecteurs: FileReader[] = [];
        vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) { lecteurs.push(this); });
        const enregistrer = vi.fn(async () => true), annuler = vi.fn();
        const r = render(<EditeurPieceNoc key="premier" piece={{ ...pieceDeRecette, version: 1 }} images={[]} occupe={false} enregistrer={enregistrer} annuler={annuler} />);
        fireEvent.change(screen.getByLabelText('Image de la pièce'), { target: { files: [new File(['image'], 'retard.png', { type: 'image/png' })] } });
        r.rerender(<EditeurPieceNoc key="autre" piece={{ ...pieceDeRecette, id: 'autre', titre: 'Autre pièce', version: 1 }} images={[]} occupe={false} enregistrer={enregistrer} annuler={annuler} />);
        await act(async () => { const lecteur = lecteurs[0]; Object.defineProperty(lecteur, 'result', { value: imageDeRecette.media.source }); lecteur.onload?.call(lecteur, new ProgressEvent('load') as ProgressEvent<FileReader>); await Promise.resolve(); });
        expect(screen.queryByText(/retard.png/)).toBeNull(); fireEvent.click(screen.getByRole('button', { name: 'Enregistrer la pièce en privé' }));
        expect(enregistrer.mock.calls[0]).toMatchObject([{ id: 'autre', imageId: null }, 1, null]);
    });
    it('refuse un fichier trop grand et conserve la saisie en cours', async () => {
        render(<EditeurPieceNoc piece={{ ...pieceDeRecette, version: 1 }} images={[]} occupe={false} enregistrer={async () => true} annuler={() => {}} />);
        const fichier = new File(['trop grand'], 'grand.png', { type: 'image/png' }); Object.defineProperty(fichier, 'size', { value: 4 * 1024 * 1024 + 1 });
        fireEvent.change(screen.getByLabelText('Titre de la pièce'), { target: { value: 'Titre à garder' } });
        fireEvent.change(screen.getByLabelText('Image de la pièce'), { target: { files: [fichier] } });
        expect((await screen.findByRole('alert')).textContent).toContain('4 Mo'); expect((screen.getByLabelText('Titre de la pièce') as HTMLInputElement).value).toBe('Titre à garder');
    });
});
