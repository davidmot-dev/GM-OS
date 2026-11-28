import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PupitreEveilNoc, VueJoueurEveilNoc } from './VuesEveilNoc';
import { appliquerCommande, terminerEcriture, vuePour, type VueEveilMJ } from '../../../../outils/noc/eveil/moteur.mjs';
import { contexteRecette, etatRecette, ficheRecette } from '../../../../outils/noc/eveil/recette.mjs';
import { refletEveil } from '../../session/logic/recusEveilNoc';
function Banc({ panne = false, poste = true }: { panne?: boolean; poste?: boolean }) {
    const [e, montrer] = useState(etatRecette), actuel = useRef(e);
    return <PupitreEveilNoc vue={vuePour(e, { role: 'mj' }, contexteRecette) as VueEveilMJ} surLePoste={poste}
        lireReflet={id => refletEveil('c', id, ficheRecette)}
        envoyerCommande={async c => { try { const n = appliquerCommande(actuel.current, c, { role: 'mj' }, contexteRecette); actuel.current = n; montrer(n); return { ok: true }; } catch (erreur) { return { ok: false, erreur: String(erreur) }; } }}
        terminer={async (_c, id, annuler) => { if (panne && !annuler) throw new Error('Sauvegarde refusée'); const n = terminerEcriture(actuel.current, 'ilya', id, !annuler, false, 'Banc de composant'); actuel.current = n; montrer(n); }} />;
}
describe('NOC-M4 : composants réels', () => {
    it('registre fermé par défaut, parcours privé et trois onglets', () => {
        render(<Banc />); expect(screen.getByRole('button', { name: 'Registre des Héros' }).getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('navigation', { name: 'Registre des Héros' })).toBeNull(); expect(screen.getAllByRole('tab')).toHaveLength(3);
        fireEvent.click(screen.getByRole('button', { name: 'Registre des Héros' })); expect(screen.getByRole('navigation', { name: 'Registre des Héros' })).toBeTruthy();
        fireEvent.keyDown(screen.getByRole('tab', { name: 'Parcours d’Éveil' }), { key: 'ArrowRight' });
        expect(screen.getByRole('tab', { name: 'Talents 6–7' }).getAttribute('aria-selected')).toBe('true'); expect(screen.getByRole('tabpanel', { name: 'Talents 6–7' })).toBeTruthy();
    });
    it('sauver un jalon ne le révèle pas ; transmission explicite et retrait', async () => {
        render(<Banc />); fireEvent.change(screen.getByLabelText('Titre du jalon'), { target: { value: 'Le retour' } }); fireEvent.change(screen.getByLabelText('Révélation à préparer'), { target: { value: 'Le souvenir reste.' } });
        fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le jalon en privé' }));
        await screen.findByRole('button', { name: 'Transmettre « Le retour »' }); expect(screen.getByText('Copies transmises (0) et historique privé')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Transmettre « Le retour »' })); await screen.findByText('Copies transmises (1) et historique privé');
        fireEvent.click(screen.getByText('Copies transmises (1) et historique privé')); fireEvent.click(screen.getByRole('button', { name: 'Retirer « Le retour »' })); await waitFor(() => expect(screen.queryByRole('button', { name: 'Retirer « Le retour »' })).toBeNull());
    });
    it('aperçu après lecture, paiement puis réalisation et transmission distincts', async () => {
        render(<Banc />); fireEvent.click(screen.getByRole('tab', { name: 'Merveilles et Prodiges' }));
        expect((screen.getByRole('button', { name: 'Confirmer la dépense de 2 Progression' }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.click(screen.getByRole('button', { name: 'Relire la fiche du Héros' })); await screen.findByText('4 → 2');
        fireEvent.click(screen.getByRole('button', { name: 'Confirmer la dépense de 2 Progression' })); await screen.findByText('Financé — à réaliser au prochain intermède');
        expect(screen.queryByRole('button', { name: 'Transmettre la création au Héros' })).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Marquer réalisé à l’intermède' })); await screen.findByText('Création réalisée');
        fireEvent.click(screen.getByRole('button', { name: 'Transmettre la création au Héros' })); await screen.findByText('Copies transmises (1) et historique privé');
    });
    it('panne native conserve l’intention et permet l’annulation sans paiement', async () => {
        render(<Banc panne />); fireEvent.click(screen.getByRole('tab', { name: 'Merveilles et Prodiges' })); fireEvent.click(screen.getByRole('button', { name: 'Relire la fiche du Héros' })); await screen.findByText('4 → 2');
        fireEvent.click(screen.getByRole('button', { name: 'Confirmer la dépense de 2 Progression' })); await screen.findByText('Sauvegarde refusée');
        expect(screen.getByRole('heading', { name: 'Confirmation en attente' })).toBeTruthy(); fireEvent.click(screen.getByRole('button', { name: 'Annuler si aucun reçu' }));
        await waitFor(() => expect(screen.queryByRole('heading', { name: 'Confirmation en attente' })).toBeNull());
        expect(screen.getByText('Brouillon privé')).toBeTruthy();
    });
    it('sur la tablette MJ, réserve et débit restent au poste', () => {
        render(<Banc poste={false} />); fireEvent.click(screen.getByRole('tab', { name: 'Merveilles et Prodiges' })); expect((screen.getByRole('button', { name: 'Relire la fiche du Héros' }) as HTMLButtonElement).disabled).toBe(true);
        expect(screen.getByText('La lecture et la dépense de Progression se font sur le poste MJ.')).toBeTruthy();
    });
    it('catalogue filtrable : coût d’Espoir distinct des créations à Progression', () => {
        render(<Banc />); fireEvent.click(screen.getByRole('tab', { name: 'Talents 6–7' })); fireEvent.change(screen.getByLabelText('Rechercher un Talent'), { target: { value: 'Apaisement' } });
        expect(screen.getByRole('heading', { name: 'Apaisement · Vie' })).toBeTruthy(); expect(screen.getByText('Dépenser 1 Espoir pour guérir une Séquelle de Trauma.')).toBeTruthy();
        expect(screen.queryByRole('heading', { name: 'Bureau · Érudition' })).toBeNull();
    });
    it('vue joueur en lecture seule, sans commandes ni notes privées', () => {
        render(<VueJoueurEveilNoc vue={{ role: 'joueur', documents: [{ id: 'p', genre: 'jalon', titre: 'Le Cri', texte: 'Texte transmis', reference: 'Révélation de la Loi', version: 1 }] }} />);
        expect(screen.getByText('Texte transmis')).toBeTruthy(); expect(screen.queryAllByRole('button')).toHaveLength(0); expect(screen.queryByText(/SECRET/)).toBeNull();
    });
    it('les erreurs du service sont affichées sans effacer la saisie', async () => {
        const envoyer = vi.fn(async () => ({ ok: false as const, erreur: 'Dossier changé' })); render(<PupitreEveilNoc vue={vuePour(etatRecette(), { role: 'mj' }, contexteRecette) as VueEveilMJ} envoyerCommande={envoyer} />);
        fireEvent.change(screen.getByLabelText('Notes de la Loi — dossier privé'), { target: { value: 'Texte à conserver' } }); fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le dossier privé' }));
        await screen.findByRole('alert'); expect((screen.getByLabelText('Notes de la Loi — dossier privé') as HTMLTextAreaElement).value).toBe('Texte à conserver');
    });
    it('transmettre un jalon conserve les notes non enregistrées et refuse leur ancienne version', async () => {
        render(<Banc />); const notes = screen.getByLabelText('Notes de la Loi — dossier privé') as HTMLTextAreaElement;
        fireEvent.change(notes, { target: { value: 'Brouillon à préserver' } }); fireEvent.click(screen.getByRole('button', { name: 'Transmettre « Un appel dans le silence »' }));
        await screen.findByText('Copies transmises (1) et historique privé'); expect(notes.value).toBe('Brouillon à préserver');
        fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le dossier privé' })); await screen.findByRole('alert'); expect(notes.value).toBe('Brouillon à préserver');
        fireEvent.click(screen.getByRole('button', { name: 'Recharger le dossier enregistré' })); expect((screen.getByLabelText('Notes de la Loi — dossier privé') as HTMLTextAreaElement).value).toContain('SECRET-DOSSIER');
    });
});
