import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as ecurie from '../../../../outils/pendragon/modules/ecurie';
import * as hiver from '../../../../outils/pendragon/modules/hiver';
import type { Reflet } from '../../../../outils/pendragon/modules/commun';
import { VuesPendragon } from './VuesPendragon';

/** **L'élevage à l'écran** (03/12/2026, § 312) : le pupitre Écurie et la Gloire des robes proposée à l'hiver. */
const mj = { role: 'mj' as const }, contexte = { personnages: [{ id: 'alice', nom: 'Dame Aélis' }] };
const reflet: Reflet = { campagneId: 'c', personnageId: 'alice', nom: 'Dame Aélis',
    champs: { identity_glory: 1500, identity_honour: 15, horses_war_hp: 55, horses_war_size: 40, horses_war_damage: 6, horses_war_constitution: 15,
        destrier_robe: 'Gris', destrier_age: 9, destrier_personnalite: 'Loyal', horses_best_type: 'Coursier', ecurie_best_robe: 'Palomino' },
    libelles: {}, regle: { caracteristiques: [], passions: [], experience: {}, opposes: {}, gloire: 'identity_glory' }, inspiration: null, passions: null, honneur: null };
afterEach(cleanup);

describe('le pupitre Écurie', () => {
    it('la robe, l’âge et l’étape ; la Gloire des robes ; le poulain ; la naissance se transmet', () => {
        let s = ecurie.appliquerCommande(ecurie.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte);
        s = ecurie.appliquerCommande(s, { id: 'elevage', charge: { operation: 'naissance', personnageId: 'alice', nom: 'Étoile', type: 'Coursier', robe: 'Bai',
            parents: [{ source: 'fiche', cheval: 'best' }], motif: 'Printemps 510' } }, mj, contexte, () => 0);
        const transmettre = vi.fn(async () => {});
        const { container } = render(<VuesPendragon vue={ecurie.vuePour(s, mj, contexte)} actif="alice" choisir={vi.fn()} transmettre={transmettre} />);
        expect(container.querySelector('[data-cheval-ecurie="war"] [data-elevage-cheval]')!.textContent).toMatch(/Gris · 9 ans, à son sommet/);
        expect(container.querySelector('[data-gloire-des-robes]')!.textContent).toMatch(/30 par an \(Gris 25, Palomino 5\)/);
        expect(container.querySelector('[data-poulain]')!.textContent).toMatch(/Étoile.*Coursier · Bai · 0 an, trop jeune pour le dressage/);
        const form = screen.getByRole('form', { name: 'Naissance d’un poulain' });
        fireEvent.change(within(form).getByLabelText('Nom du poulain'), { target: { value: 'Brume' } });
        fireEvent.change(within(form).getByLabelText(/Type/), { target: { value: 'Genet' } });
        fireEvent.change(within(form).getByLabelText('Premier parent'), { target: { value: 'fiche:best' } });
        fireEvent.change(within(form).getByLabelText('Second parent'), { target: { value: `poulain:${s.poulains[0]!.id}` } });
        fireEvent.change(within(form).getByLabelText('Contexte / décision du MJ'), { target: { value: 'Été 510' } });
        fireEvent.submit(form);
        expect(transmettre).toHaveBeenCalledWith({ id: 'elevage', charge: { operation: 'naissance', personnageId: 'alice', nom: 'Brume', type: 'Genet', robe: '',
            parents: [{ source: 'fiche', cheval: 'best' }, { source: 'poulain', id: s.poulains[0]!.id }], motif: 'Été 510' } });
    });
});

describe('la Phase d’hiver', () => {
    it('C5 : l’étape « Décompte de Gloire » propose la Gloire des robes, une fois par couleur', () => {
        let s = hiver.appliquerCommande(hiver.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte);
        s = hiver.appliquerCommande(s, { id: 'ouvrir', charge: { personnageId: 'alice', annee: 510, age: 24, prestige: 0 } }, mj, contexte);
        for (let i = 0; i < 8; i++) s = hiver.appliquerCommande(s, { id: 'valider-etape', charge: { dossierId: s.dossiers[0]!.id } }, mj, contexte);
        expect(s.dossiers[0]!.etape).toBe(8);
        render(<VuesPendragon vue={hiver.vuePour(s, mj, contexte)} actif="alice" choisir={vi.fn()} transmettre={vi.fn(async () => {})} />);
        const passive = screen.getByLabelText(/Gloire passive \(dont robes : Gris 25, Palomino 5\)/) as HTMLInputElement;
        expect(passive.value).toBe('30');
    });
});
