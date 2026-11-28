import { useRef, useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { PupitreAdministrationNoc, VueDocumentsAdministration } from './VuesAdministrationNoc';
import { creerEtat, appliquerCommande, vuePour } from '../../../../outils/noc/administration/moteur.mjs';
import type { EtatAdministration, VueAdministrationMJ, VueDocumentsJoueur } from '../../../../outils/noc/administration/moteur.mjs';
import type { Formulaire } from '../../../../outils/noc/administration/regles.mjs';

const contexte = { personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'mara', nom: 'Mara Kest' }, { id: 'kaspar', nom: 'Kaspar Sell' }] };
const f: Formulaire = { id: 'av-42', reference: 'AV-0042', type: 'acces', demandeur: { id: 'ilya', nom: 'Ilya Vorn', rang: 2, bureau: 3 },
    beneficiaires: contexte.personnages, objet: 'Archives confidentielles', motif: 'Vérifier les registres', noteLoi: 'SECRET-ARCHIVISTE',
    parametres: { zone: 2 }, effets: [{ id: 'surveillance', quantite: 1 }, { id: 'beneficiaire', quantite: 1 }] };
const mj = { role: 'mj' as const };
const cmd = (e: EtatAdministration, id: string, charge: unknown) => appliquerCommande(e, { id, charge }, mj, contexte);
const brouillon = () => cmd(creerEtat(), 'brouillon', { formulaire: f });
function Banc({ initial = brouillon() }: { initial?: EtatAdministration }) {
    const [etat, ecrire] = useState(initial);
    const courant = useRef(initial);
    return <PupitreAdministrationNoc vue={vuePour(etat, mj, contexte) as VueAdministrationMJ} envoyerCommande={async commande => {
        try { const suivant = appliquerCommande(courant.current, commande, mj, contexte); courant.current = suivant; ecrire(suivant); return { ok: true }; }
        catch (e) { return { ok: false, erreur: String(e) }; }
    }} />;
}
afterEach(cleanup);

describe('NOC-M1 : parcours réel des vues de la Loi et du joueur', () => {
    it('dépose, attend le temps fictionnel, délivre puis fige le document sans perdre le motif', async () => {
        render(<Banc />);
        expect(screen.getByRole('heading', { name: 'Bureau de l’Administration' })).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Commencer les démarches' }));
        await screen.findByText('Démarches terminées à l’heure 7. Heure actuelle : 0.');
        expect(screen.getByLabelText('Motif').matches(':disabled')).toBe(true);
        expect((screen.getByRole('button', { name: 'Délivrer le formulaire' }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.click(screen.getByText('Temps et aventure'));
        fireEvent.change(screen.getByLabelText('Nouvelle heure'), { target: { value: '7' } });
        fireEvent.click(screen.getByRole('button', { name: 'Avancer le temps' }));
        await waitFor(() => expect((screen.getByRole('button', { name: 'Délivrer le formulaire' }) as HTMLButtonElement).disabled).toBe(false));
        fireEvent.click(screen.getByRole('button', { name: 'Délivrer le formulaire' }));
        const papier = screen.getByRole('article', { name: 'Document AV-0042' });
        await within(papier).findByText('Délivré');
        expect(within(papier).getByText('Vérifier les registres')).toBeTruthy();
        expect(within(papier).getByText('Délivré à l’heure 7 ; expire à l’heure 56.')).toBeTruthy();
        expect(within(papier).queryByText('SECRET-ARCHIVISTE')).toBeNull();
    });
    it('un budget dépassé et un quota dépassé bloquent le dépôt sans confirmation', () => {
        const e = brouillon(); e.dossiers[0].formulaire.demandeur.bureau = 1;
        render(<Banc initial={e} />);
        expect(screen.getByText('Les effets dépassent le budget de Bureau.')).toBeTruthy();
        expect((screen.getByRole('button', { name: 'Commencer les démarches' }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.change(screen.getByLabelText('Bureau'), { target: { value: '3' } });
        fireEvent.change(screen.getByLabelText('Rang'), { target: { value: '0' } });
        expect(screen.getByLabelText('Confirmer le dépassement : une séquelle de Traque à appliquer par la Loi.')).toBeTruthy();
        expect((screen.getByRole('button', { name: 'Commencer les démarches' }) as HTMLButtonElement).disabled).toBe(true);
    });
    it('les erreurs de connexion restent visibles et le brouillon saisi est conservé', async () => {
        render(<PupitreAdministrationNoc vue={vuePour(brouillon(), mj, contexte) as VueAdministrationMJ}
            envoyerCommande={async () => { throw new Error('Réseau perdu'); }} />);
        fireEvent.change(screen.getByLabelText('Motif'), { target: { value: 'Inspection urgente' } });
        fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le brouillon' }));
        await screen.findByRole('alert');
        expect((screen.getByLabelText('Motif') as HTMLTextAreaElement).value).toBe('Inspection urgente');
    });
    it('la vue joueur reste en consultation, avec les vrais ornements NOC et aucune note de la Loi', () => {
        let e = cmd(brouillon(), 'deposer', { id: f.id }); e = cmd(e, 'avancer', { heure: 7 }); e = cmd(e, 'delivrer', { id: f.id });
        const { container } = render(<VueDocumentsAdministration vue={vuePour(e, { role: 'joueur', personnageId: 'mara' }) as VueDocumentsJoueur} />);
        expect(screen.getByRole('heading', { name: 'Mes documents' })).toBeTruthy();
        expect(container.querySelectorAll('[data-noc-ornement]')).toHaveLength(6);
        expect(container.querySelectorAll('input,select,textarea')).toHaveLength(0);
        expect(container.textContent).not.toContain('SECRET-ARCHIVISTE');
        expect(screen.queryByText('Note de la Loi — privée')).toBeNull();
    });
    it('un personnage sans document reçoit une vue vide explicite', () => {
        render(<VueDocumentsAdministration vue={{ role: 'joueur', heure: 0, dossiers: [] }} />);
        expect(screen.getByText('Aucun document délivré à votre personnage.')).toBeTruthy();
    });
});
