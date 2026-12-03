import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as hiver from '../../../../outils/pendragon/modules/hiver';
import * as honneur from '../../../../outils/pendragon/modules/honneur';
import * as passions from '../../../../outils/pendragon/modules/passions';
import * as ecurie from '../../../../outils/pendragon/modules/ecurie';
import * as famille from '../../../../outils/pendragon/modules/famille';
import * as cour from '../../../../outils/pendragon/modules/cour';
import type { Reflet } from '../../../../outils/pendragon/modules/commun';
import { VuesPendragon } from './VuesPendragon';
const mj = { role: 'mj' as const }, contexte = { personnages: [{ id: 'alice', nom: 'Dame Aélis' }, { id: 'bob', nom: 'Sire Meirion' }] };
const reflet: Reflet = { campagneId: 'c', personnageId: 'alice', nom: 'Dame Aélis', champs: { skills_sword: 17, experience_sword: true, identity_glory: 1500, identity_honour: 15, passion: 16 }, libelles: { skills_sword: 'Épée', identity_glory: 'Gloire', identity_honour: 'Honneur', passion: 'Amour (famille)' }, regle: { caracteristiques: [], experience: { skills_sword: 'experience_sword', passion: 'experience_passion' }, passions: ['passion', 'identity_honour'], opposes: {}, gloire: 'identity_glory' }, inspiration: null, passions: null, honneur: null };
afterEach(cleanup);
function dossier() {
    let s = hiver.appliquerCommande(hiver.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte);
    s = hiver.appliquerCommande(s, { id: 'ouvrir', charge: { personnageId: 'alice', annee: 510, age: 24, prestige: 0 } }, mj, contexte);
    for (let i = 0; i < 2; i++) s = hiver.appliquerCommande(s, { id: 'valider-etape', charge: { dossierId: s.dossiers[0].id } }, mj, contexte);
    return s;
}
describe('les trois registres de Pendragon', () => {
    it('déclenche une expérience par une commande de domaine et présente les onze étapes', async () => {
        const transmettre = vi.fn(async () => {}), vue = hiver.vuePour(dossier(), mj, contexte);
        render(<VuesPendragon vue={vue} actif="alice" choisir={vi.fn()} transmettre={transmettre} />);
        expect(screen.getAllByRole('listitem')).toHaveLength(11);
        fireEvent.click(screen.getByText('Lancer l’expérience · Épée'));
        expect(transmettre).toHaveBeenCalledWith({ id: 'calculer', charge: { dossierId: vue.dossiers[0].id, operation: { type: 'experience', champ: 'skills_sword' } } });
    });
    it('la vue joueur propose ses choix, sans décision MJ ni chronique privée', async () => {
        const s = hiver.appliquerCommande(dossier(), { id: 'note-mj', charge: { dossierId: 'hiver-2', texte: 'secret-chapelain' } }, mj, contexte);
        const transmettre = vi.fn(async () => {});
        render(<VuesPendragon vue={hiver.vuePour(s, { role: 'joueur', personnageId: 'alice' }, contexte)} actif="alice" choisir={vi.fn()} transmettre={transmettre} />);
        expect(screen.queryByText(/secret-chapelain/)).toBeNull(); expect(screen.queryByText('Lancer l’expérience · Épée')).toBeNull();
        const form = screen.getByRole('form', { name: 'Mes choix pour cet hiver' });
        fireEvent.change(within(form).getByRole('textbox'), { target: { value: 'Je souhaite entraîner Épée.' } }); fireEvent.submit(form);
        expect(transmettre).toHaveBeenCalledWith({ id: 'note', charge: { dossierId: 'hiver-2', texte: 'Je souhaite entraîner Épée.' } });
    });
    it('une intention attend la confirmation du poste, et le bilan désigne les vrais champs', () => {
        const s = dossier(); s.ecriture = { id: 'pdr-9', campagneId: 'c', personnageId: 'alice', avant: { skills_sword: 17 }, apres: { skills_sword: 18 }, motif: 'Hiver 510' };
        const confirmer = vi.fn(async () => {});
        render(<VuesPendragon vue={hiver.vuePour(s, mj, contexte)} actif="alice" choisir={vi.fn()} transmettre={vi.fn()} confirmer={confirmer} surLePoste={false} />);
        expect(screen.getByText('Appliquer à la fiche').closest('button')?.disabled).toBe(true); expect(screen.getByText('18')).not.toBeNull();
        fireEvent.click(screen.getByText('Appliquer à la fiche')); expect(confirmer).not.toHaveBeenCalled();
    });
    it('faveurs et engagements privés ne traversent pas la projection joueur', () => {
        let s = honneur.appliquerCommande(honneur.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte);
        s = honneur.appliquerCommande(s, { id: 'agir', charge: { type: 'fait', personnageId: 'alice', nature: 'secret', points: -2, date: '510', motif: 'secret-chapelain' } }, mj, contexte);
        render(<VuesPendragon vue={honneur.vuePour(s, { role: 'joueur', personnageId: 'bob' }, contexte)} actif="bob" choisir={vi.fn()} transmettre={vi.fn()} />);
        expect(screen.queryByText(/secret-chapelain/)).toBeNull(); expect(screen.queryByText('Consigner un fait d’Honneur')).toBeNull(); expect(screen.queryByText('Appliquer à la fiche')).toBeNull();
    });
    it('M2 : propose le jour de la fiction sans créer de commande de décision automatique', () => {
        const s = passions.appliquerCommande(passions.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte), transmettre = vi.fn(async () => {});
        render(<VuesPendragon vue={passions.vuePour(s, mj, contexte)} actif="alice" choisir={vi.fn()} transmettre={transmettre} />);
        const form = screen.getByRole('form', { name: 'Jour de la fiction' }); fireEvent.change(within(form).getByRole('textbox'), { target: { value: '510, veille de Pentecôte' } }); fireEvent.submit(form);
        expect(transmettre).toHaveBeenCalledWith({ id: 'agir', charge: { personnageId: 'alice', action: { type: 'jour', jour: '510, veille de Pentecôte' } } });
    });
});
describe('les registres M4 à M6', () => {
    it('M4 expose les vrais chevaux et prépare une commande de domaine', () => {
        const s = ecurie.appliquerCommande(ecurie.creerEtat(), { id: 'reflet', charge: { ...reflet, champs: { horses_best_type: 'Coursier' } } }, mj, contexte), transmettre = vi.fn(async () => {});
        render(<VuesPendragon vue={ecurie.vuePour(s, mj, contexte)} actif="alice" choisir={vi.fn()} transmettre={transmettre} />);
        const f = screen.getByRole('form', { name: 'Préparer une décision d’écurie' }); fireEvent.change(within(f).getByLabelText('Cheval'), { target: { value: 'best' } }); fireEvent.change(within(f).getByLabelText('Contexte / décision du MJ'), { target: { value: 'Départ' } }); fireEvent.submit(f);
        expect(transmettre).toHaveBeenCalledWith(expect.objectContaining({ id: 'agir', charge: expect.objectContaining({ personnageId: 'alice', cheval: 'best', operation: 'monter', motif: 'Départ' }) }));
    });
    it('M5 joueur ne peut que proposer dans son dossier', () => {
        const transmettre = vi.fn(async () => {});
        render(<VuesPendragon vue={famille.vuePour(famille.creerEtat(), { role: 'joueur', personnageId: 'alice' }, contexte)} actif="alice" choisir={vi.fn()} transmettre={transmettre} />);
        expect(screen.queryByRole('form', { name: 'Inscrire un membre' })).toBeNull();
        const f = screen.getByRole('form', { name: 'Proposer une précision au MJ' }); fireEvent.change(within(f).getByRole('textbox'), { target: { value: 'Mon oncle se nomme Rhys.' } }); fireEvent.submit(f);
        expect(transmettre).toHaveBeenCalledWith({ id: 'agir', charge: { type: 'proposer', dossierId: 'alice', texte: 'Mon oncle se nomme Rhys.' } });
    });
    it('M6 rend les trois ateliers et masque les commandes sur tablette joueur', () => {
        render(<VuesPendragon vue={cour.vuePour(cour.creerEtat(), { role: 'joueur', personnageId: 'alice' }, contexte)} actif="alice" choisir={vi.fn()} transmettre={vi.fn()} />);
        fireEvent.click(screen.getByText('Festins')); expect(screen.getByText('La table du seigneur')).toBeTruthy(); expect(screen.queryByRole('form')).toBeNull();
        fireEvent.click(screen.getByText('Vie de cour')); expect(screen.getByText('Chronique de cour')).toBeTruthy(); expect(screen.queryByRole('form')).toBeNull();
    });
});
