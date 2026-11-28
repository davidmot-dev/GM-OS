import { useRef, useState } from 'react';
import { afterEach, describe, it, expect } from 'vitest';
import { cleanup, render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { PupitreArchivesNoc, VueJoueurArchivesNoc } from './VuesArchivesNoc';
import { appliquerCommande, vuePour, type VueArchivesMJ, type VueArchivesJoueur } from '../../../../outils/noc/archives/moteur.mjs';
import { creerRecette, contexte, pieceDeRecette } from '../../../../outils/noc/archives/recette.mjs';
function Banc({ panne = false }: { panne?: boolean }) {
    const [e, changer] = useState(creerRecette), courant = useRef(e), [role, choisir] = useState('mj');
    return <><nav><button onClick={() => choisir('mj')}>La Loi</button><button onClick={() => choisir('ilya')}>Joueur Ilya</button><button onClick={() => choisir('mara')}>Joueur Mara</button></nav>
        {role === 'mj' ? <PupitreArchivesNoc vue={vuePour(e, { role: 'mj' }, contexte) as VueArchivesMJ} envoyerCommande={async c => {
            if (panne) throw new Error('Disque indisponible');
            try { const n = appliquerCommande(courant.current, c, { role: 'mj' }, contexte); courant.current = n; changer(n); return { ok: true }; }
            catch (err) { return { ok: false, erreur: String(err) }; }
        }} /> : <VueJoueurArchivesNoc key={role} vue={vuePour(e, { role: 'joueur', personnageId: role }) as VueArchivesJoueur} />}</>;
}
afterEach(cleanup);
const reveler = async () => { fireEvent.click(screen.getByRole('checkbox', { name: 'Ilya Vorn' })); fireEvent.click(screen.getByRole('button', { name: 'Révéler la version enregistrée v2 à Ilya Vorn' })); await screen.findByRole('checkbox', { name: 'Ilya Vorn · version déjà révélée' }); };
describe('NOC-M3 : document large, registre repliable et révélations', () => {
    it('le registre est fermé par défaut et reste repliable ; le document enregistré est l’aperçu', () => {
        render(<Banc />); expect(screen.queryByRole('heading', { name: 'Registre' })).toBeNull();
        const p = screen.getByRole('article', { name: 'Document Avis de transfert — v2' });
        expect(within(p).getByText(/Le détenu sera transféré/)).toBeTruthy(); expect(p.textContent).not.toContain('SECRET');
        fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le registre (1)' })); expect(screen.getByRole('heading', { name: 'Registre' })).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Fermer le registre (1)' })); expect(screen.queryByRole('heading', { name: 'Registre' })).toBeNull();
    });
    it('révèle la version enregistrée à Ilya et refuse un doublon depuis les mêmes contrôles', async () => {
        render(<Banc />); await reveler();
        expect((screen.getByRole('checkbox', { name: 'Ilya Vorn · version déjà révélée' }) as HTMLInputElement).disabled).toBe(true);
        fireEvent.click(screen.getByRole('button', { name: 'Joueur Ilya' })); expect(screen.getByRole('article', { name: 'Document Avis de transfert — v2' })).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Joueur Mara' })); expect(screen.getByText('Aucune pièce n’est actuellement révélée à votre Héros.')).toBeTruthy();
    });
    it('modifier et enregistrer une nouvelle version ne change pas le document déjà reçu', async () => {
        render(<Banc />); await reveler(); fireEvent.click(screen.getByRole('button', { name: 'Modifier la pièce' }));
        fireEvent.change(screen.getByLabelText('Texte destiné aux joueurs'), { target: { value: 'SECRET-CORRECTION-PRIVEE' } });
        expect((screen.getByRole('button', { name: /Révéler la version enregistrée/ }) as HTMLButtonElement).closest('fieldset')?.disabled).toBe(true);
        fireEvent.click(screen.getByRole('button', { name: 'Enregistrer la pièce en privé' }));
        await screen.findByRole('article', { name: 'Document Avis de transfert — v3' });
        fireEvent.click(screen.getByRole('button', { name: 'Joueur Ilya' })); const p = screen.getByRole('article', { name: 'Document Avis de transfert — v2' });
        expect(p.textContent).not.toContain('SECRET-CORRECTION-PRIVEE'); expect(p.textContent).toContain('Le détenu sera transféré');
    });
    it('retire une version à Ilya en conservant la version précédente et l’historique de la Loi', async () => {
        render(<Banc />); await reveler(); fireEvent.click(screen.getByText('Transmissions du dossier', { exact: true }));
        fireEvent.click(screen.getByRole('button', { name: 'Retirer à Ilya Vorn — Avis de transfert v2' }));
        await waitFor(() => expect(screen.queryByRole('button', { name: 'Retirer à Ilya Vorn — Avis de transfert v2' })).toBeNull());
        fireEvent.click(screen.getByRole('button', { name: 'Joueur Ilya' })); expect(screen.getByRole('article', { name: 'Document Avis de transfert — v1' })).toBeTruthy();
    });
    it('archive puis rouvre sans restaurer les transmissions', async () => {
        render(<Banc />); fireEvent.click(screen.getByRole('button', { name: 'Archiver et retirer les accès' }));
        await screen.findByRole('button', { name: 'Rouvrir le dossier en privé' });
        fireEvent.click(screen.getByRole('button', { name: 'Joueur Ilya' })); expect(screen.getByText('Aucune pièce n’est actuellement révélée à votre Héros.')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'La Loi' })); fireEvent.click(screen.getByRole('button', { name: 'Rouvrir le dossier en privé' }));
        await screen.findByRole('button', { name: 'Archiver et retirer les accès' }); fireEvent.click(screen.getByRole('button', { name: 'Joueur Ilya' })); expect(screen.getByText('Aucune pièce n’est actuellement révélée à votre Héros.')).toBeTruthy();
    });
    it('crée un dossier et sa première pièce avec les vraies commandes', async () => {
        render(<Banc />); fireEvent.click(screen.getByRole('button', { name: 'Nouveau dossier' }));
        fireEvent.change(screen.getByLabelText('Titre du dossier'), { target: { value: 'Registre neuf' } }); fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le dossier en privé' }));
        await screen.findByText('Ce dossier ne contient pas encore de pièce. Utilisez Nouvelle pièce.');
        fireEvent.click(screen.getByRole('button', { name: 'Nouvelle pièce' })); fireEvent.change(screen.getByLabelText('Titre de la pièce'), { target: { value: 'Premier avis' } });
        fireEvent.change(screen.getByLabelText('Texte destiné aux joueurs'), { target: { value: 'Le guichet ouvre au prochain quart.' } }); fireEvent.click(screen.getByRole('button', { name: 'Enregistrer la pièce en privé' }));
        await screen.findByRole('article', { name: 'Document Premier avis — v1' });
    });
    it('une erreur garde la saisie privée et indique le refus', async () => {
        render(<Banc panne />); fireEvent.click(screen.getByRole('button', { name: 'Modifier la pièce' }));
        fireEvent.change(screen.getByLabelText('Texte destiné aux joueurs'), { target: { value: 'Texte à conserver' } }); fireEvent.click(screen.getByRole('button', { name: 'Enregistrer la pièce en privé' }));
        expect((await screen.findByRole('alert')).textContent).toBe('Disque indisponible'); expect((screen.getByLabelText('Texte destiné aux joueurs') as HTMLTextAreaElement).value).toBe('Texte à conserver');
    });
    it('la vue joueur n’a ni éditeur ni notes ni titres cachés, et six ornements NOC', () => {
        const v = vuePour(creerRecette(), { role: 'joueur', personnageId: 'ilya' }) as VueArchivesJoueur;
        const { container } = render(<VueJoueurArchivesNoc vue={v} />); expect(container.textContent).not.toContain('SECRET'); expect(container.querySelectorAll('input,textarea,select')).toHaveLength(0);
        expect(container.querySelectorAll('[data-noc-ornement]')).toHaveLength(6); expect(screen.getByAltText(`Image — ${pieceDeRecette.titre}`)).toBeTruthy();
    });
});
