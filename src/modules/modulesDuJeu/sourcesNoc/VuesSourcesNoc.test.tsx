import { useRef, useState } from 'react';
import { afterEach, describe, it, expect } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { PupitreSourcesNoc, VueJoueurSourcesNoc } from './VuesSourcesNoc';
import { ATOUTS, EXEMPLES } from '../../../../outils/noc/sources/regles.mjs';
import { creerEtat, appliquerCommande, terminerEcriture, vuePour, type EtatSources, type VueSourcesMJ, type VueSourcesJoueur } from '../../../../outils/noc/sources/moteur.mjs';
const mj = { role: 'mj' as const }, contexte = { personnages: [{ id: 'ilya', nom: 'Ilya' }] };
const cmd = (e: EtatSources, id: string, charge: unknown) => appliquerCommande(e, { id, charge }, mj, contexte);
function initial() {
    let e = cmd(creerEtat(), 'reflet', { campagneId: 'noc-test', nom: 'L’Aiguille', menace: 2,
        atouts: Object.fromEntries(Object.keys(ATOUTS).map(k => [k, 2])), contacts: [0, 1].map(i => ({ i, nom: `Contact ${i + 1}`, points: 2, perdu: false })) });
    e = cmd(e, 'source', { transactionId: 'tx-initial', source: { ...EXEMPLES[1], controle: true, visible: true, noteLoi: 'SECRET-CUBE' }, dejaInclus: true });
    const r = e.reflet!;
    e = terminerEcriture(e, 'groupe:noc-test', 'tx-initial', true, false, ''); return cmd(e, 'reflet', r);
}
function Banc({ tablette = false, panne = false }: { tablette?: boolean; panne?: boolean }) {
    const [e, changer] = useState(initial), courant = useRef(e);
    const ecrire = (n: EtatSources) => { courant.current = n; changer(n); };
    return <PupitreSourcesNoc vue={vuePour(e, mj, contexte) as VueSourcesMJ} surLePoste={!tablette}
        envoyerCommande={async c => { try { ecrire(appliquerCommande(courant.current, c, mj, contexte)); return { ok: true }; } catch (err) { return { ok: false, erreur: String(err) }; } }}
        confirmer={async annuler => { if (panne) throw new Error('Disque indisponible'); const w = courant.current.ecriture!; ecrire(terminerEcriture(courant.current, 'groupe:noc-test', w.id, !annuler, false, '')); }} />;
}
afterEach(cleanup);
describe('NOC-M2 : vrai pupitre', () => {
    it('les boutons de modification ouvrent le formulaire avec les valeurs sélectionnées', () => {
        render(<Banc />);
        fireEvent.click(screen.getByRole('button', { name: 'Modifier cette Source' }));
        expect(screen.getByLabelText('Nom de la Source').closest('details')?.open).toBe(true);
        expect((screen.getByLabelText('Nom de la Source') as HTMLInputElement).value).toBe('Le Cube');
        fireEvent.click(screen.getByRole('button', { name: 'Ajuster Administration' }));
        expect(screen.getByLabelText('Traque de faction').closest('details')?.open).toBe(true);
    });
    it('prépare Marqué avec la Menace puis confirme ; aucun ajout d’Atout à l’utilisation', async () => {
        render(<Banc />); fireEvent.click(screen.getByRole('button', { name: 'Utiliser cette Source' }));
        await screen.findByRole('article', { name: 'Aperçu des changements' });
        expect(screen.getByText(/Le Cube utilisée ; Marqué : \+3/)).toBeTruthy();
        expect(screen.queryByText('Fichier : 2 →')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Confirmer au poste MJ' }));
        await waitFor(() => expect(screen.queryByRole('article', { name: 'Aperçu des changements' })).toBeNull());
        expect(screen.getByText('Traque 3 · Séquelles 0')).toBeTruthy();
    });
    it('tablette de la Loi prépare mais ne confirme pas la fiche', async () => {
        render(<Banc tablette />); fireEvent.click(screen.getByRole('button', { name: 'Utiliser cette Source' }));
        const confirmer = await screen.findByRole('button', { name: 'Confirmer au poste MJ' }); expect((confirmer as HTMLButtonElement).disabled).toBe(true);
    });
    it('échec disque visible et aperçu conservé pour reprise', async () => {
        render(<Banc panne />); fireEvent.click(screen.getByRole('button', { name: 'Utiliser cette Source' }));
        fireEvent.click(await screen.findByRole('button', { name: 'Confirmer au poste MJ' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Disque indisponible'); expect(screen.getByRole('article', { name: 'Aperçu des changements' })).toBeTruthy();
    });
    it('vue joueur sans formulaires ni note privée, avec ses seules pistes personnelles', () => {
        const { container } = render(<VueJoueurSourcesNoc vue={vuePour(initial(), { role: 'joueur', personnageId: 'ilya' }) as VueSourcesJoueur} />);
        expect(container.querySelectorAll('input,textarea,select,button')).toHaveLength(0); expect(container.textContent).not.toContain('SECRET-CUBE');
        expect(container.querySelectorAll('[data-noc-ornement]')).toHaveLength(4);
    });
});
