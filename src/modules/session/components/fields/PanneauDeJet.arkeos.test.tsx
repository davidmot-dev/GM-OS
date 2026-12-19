import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { DiceEngine } from '../../../dice/DiceEngine';
import { useRessourcesDeTableStore } from '../../../table/useRessourcesDeTableStore';
import type { RessourceDeTable } from '../../../table/RessourcesDeTable';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';

/**
 * **Le jet d'Arkeos Adventures au panneau** (2026-12-17) : le jet du pilote 2.0.0, sur les
 * exemples du *Manuel du Héros* (pages imprimées). Le pilote forgé lançait un dé à une face
 * et demandait autant de réussites que le Danger : il échouait toujours.
 */
const JET: DescripteurDeJet = {
    sens: 'superieur-ou-egal',
    seuil: [{ id: 'trait', label: 'Trait', sectionId: 'archetype' }],
    arkeos: { audace: 'audace', immobilises: 'audace_immobilisee', reminiscience: 'reminiscience', intrigue: 'jauge_intrigue_heros' },
};
// La jauge d'Intrigue des héros du pilote 2.1.0 (18/12/2026), où le Souvenir utile prend son point (p. 26, 50).
const RESERVES = [{
    id: 'jauge_intrigue_heros', label: "Jauge d'Intrigue (héros)", proprietaire: 'joueurs', depart: 0, min: 0, max: 12,
    visibleAuxJoueurs: true, manipulableParLesJoueurs: true,
}] as unknown as RessourceDeTable[];
const DICE = { defaultDice: '1d6', logic: 'sum', engine: 'standard' } as unknown as DiceConfig;
const FICHE = {
    id: 'tpl-arkeos', name: 'Arkeos', emoji: '🗿',
    sections: [
        { id: 'archetype', label: 'Archétype', fields: [
            { id: 'trait_action', label: 'Action', type: 'number', defaultValue: 1 },
            { id: 'trait_reflexion', label: 'Réflexion', type: 'number', defaultValue: 1 },
            { id: 'trait_interaction', label: 'Interaction', type: 'number', defaultValue: 0 },
        ] },
        { id: 'jauges', label: 'Jauges', fields: [
            { id: 'audace', label: 'Audace', type: 'number', defaultValue: 12 },
            { id: 'audace_immobilisee', label: 'Audace immobilisée', type: 'number', defaultValue: 0 },
            { id: 'reminiscience', label: 'Réminiscience', type: 'number', defaultValue: 0 },
        ] },
    ],
} as unknown as SheetTemplate;
const VALEURS = { trait_action: 1, trait_reflexion: 1, trait_interaction: 0, audace: 12, audace_immobilisee: 0, reminiscience: 0 };

let de: ReturnType<typeof vi.spyOn>;
const faces = (...f: number[]) => de.mockImplementation(() => f.shift() ?? 1);
beforeEach(() => { de = vi.spyOn(DiceEngine, 'roll'); consigner.mockClear(); });
afterEach(() => { cleanup(); de.mockRestore(); });

const monter = (valeurs: Record<string, unknown> = VALEURS, ecrire = vi.fn()) => {
    const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={valeurs} ecrireSurLaFiche={ecrire} />).container;
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'trait_action' } });
    return { panneau, ecrire };
};
const regler = (label: string, valeur: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: valeur } });
// 18/12/2026, David : « renomme en Miser » — l'étape 3 et son bouton, pour Arkeos seulement.
const lancer = () => fireEvent.click(screen.getByRole('button', { name: /^Miser$/ }));

describe('le jet d’Arkeos au panneau', () => {
    // 19/12/2026, David : « corrige le trait_action » — la ligne « Seuil » nomme le champ par son libellé.
    it('la ligne du seuil dit « (Action) », pas l’identifiant du champ', () => {
        const { panneau } = monter();
        expect(panneau.textContent).toContain('(Action)');
        expect(panneau.textContent).not.toContain('trait_action');
    });

    it('une mise sans risque ne lance aucun dé : 6 + Action 1 + Atout 2 + Ressource 2 = 11 contre 10 (p. 41)', () => {
        const { panneau } = monter();
        regler("Mise d'Audace", '6');
        regler('Danger', '10');
        fireEvent.click(screen.getByLabelText(/Atout/));
        regler('Bonus de Ressource', '2');
        expect(panneau.querySelector('[data-risque-arkeos]')!.textContent).toContain('Sans risque');
        lancer();
        expect(de).not.toHaveBeenCalled();
        expect(screen.getAllByText(/mise 6 \+ 5 = 11 contre Danger 10 : marge \+1/).length).toBeGreaterThan(0);
        const entree = consigner.mock.calls[0][0] as { tagSuccess: boolean };
        expect(entree.tagSuccess).toBe(true);
    });

    it('miser 7 sur 12 fait tirer la Fortune : un d6 à 5, Mauvaise, l’action échoue (p. 40, 46-47)', () => {
        const { panneau } = monter();
        regler("Mise d'Audace", '7');
        regler('Danger', '8');
        expect(panneau.querySelector('[data-risque-arkeos]')!.textContent).toContain('Prise de risque');
        faces(5, 3);
        lancer();
        expect(de).toHaveBeenCalledTimes(2);
        expect(panneau.querySelector('[data-fortune-arkeos]')!.textContent).toContain('Mauvaise');
        expect((consigner.mock.calls[0][0] as { tagSuccess: boolean }).tagSuccess).toBe(false);
    });

    it('un échec de 7 se paie en Touches, écrites sur l’Audace au clic (p. 56, 61-62)', () => {
        const { ecrire } = monter();
        regler("Mise d'Audace", '2');
        regler('Danger', '10');
        lancer();
        // 2 + Action 1 = 3 contre 10 : 7 Touches, plus de la moitié de 12.
        expect(screen.getByText(/blessure grave/)).toBeTruthy();
        fireEvent.click(screen.getByText(/Encaisser : Audace 12 → 5/));
        expect(ecrire).toHaveBeenCalledWith({ audace: 5 });
        expect(screen.getByText('Touches encaissées')).toBeTruthy();
    });

    it('l’Audace immobilisée baisse le seuil de risque : 4 sur 8 disponibles reste sûr, 5 non (p. 45-46)', () => {
        const { panneau } = monter({ ...VALEURS, audace_immobilisee: 4 });
        regler("Mise d'Audace", '4');
        expect(panneau.querySelector('[data-risque-arkeos]')!.textContent).toContain('Sans risque');
        regler("Mise d'Audace", '5');
        expect(panneau.querySelector('[data-risque-arkeos]')!.textContent).toContain('Prise de risque');
    });

    it('l’égalité offre la Baraka ; perdue, l’Audace tombe à zéro (p. 53)', () => {
        const { ecrire } = monter();
        regler("Mise d'Audace", '5');
        regler('Danger', '6');
        lancer();
        fireEvent.click(screen.getByText('Baraka perdue'));
        expect(screen.getByText(/hors-jeu/)).toBeTruthy();
        fireEvent.click(screen.getByText('Audace 12 → 0'));
        expect(ecrire).toHaveBeenCalledWith({ audace: 0 });
    });

    it('l’étape 3 s’appelle « Miser », et son bouton aussi (18/12/2026)', () => {
        monter();
        expect(screen.getByRole('region', { name: /^Miser$/ })).toBeTruthy();
        expect(screen.queryByRole('button', { name: /^Lancer$/ })).toBeNull();
    });

    it('le Souvenir utile prend 1 point à la jauge d’Intrigue des héros en misant, puis se décoche (p. 26, 50)', () => {
        useRessourcesDeTableStore.getState().reinitialiser('c-ark', RESERVES);
        useRessourcesDeTableStore.getState().fixer('c-ark', RESERVES, 'jauge_intrigue_heros', 3);
        const panneau = render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={VALEURS} ecrireSurLaFiche={vi.fn()}
            campaignId="c-ark" ressourcesDeTable={RESERVES} />).container;
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'trait_action' } });
        expect(panneau.querySelector('[data-souvenir-arkeos]')!.textContent).toContain('1 point d’Intrigue sur 3');
        fireEvent.click(screen.getByLabelText(/Souvenir/));
        regler("Mise d'Audace", '4');
        regler('Danger', '6');
        lancer();
        // 4 + Action 1 + Souvenir 2 = 7 contre 6.
        expect(screen.getAllByText(/mise 4 \+ 3 = 7 contre Danger 6/).length).toBeGreaterThan(0);
        expect(useRessourcesDeTableStore.getState().valeur('c-ark', RESERVES, 'jauge_intrigue_heros')).toBe(2);
        expect(screen.getByText(/−1 Jauge d'Intrigue \(héros\) \(Souvenir utile\)/)).toBeTruthy();
        expect((screen.getByLabelText(/Souvenir/) as HTMLInputElement).checked).toBe(false);
    });

    it('jauge d’Intrigue vide : le Souvenir ne se coche pas', () => {
        useRessourcesDeTableStore.getState().reinitialiser('c-vide', RESERVES);
        render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={VALEURS} ecrireSurLaFiche={vi.fn()}
            campaignId="c-vide" ressourcesDeTable={RESERVES} />);
        expect((screen.getByLabelText(/Souvenir/) as HTMLInputElement).disabled).toBe(true);
        expect(screen.getByText(/jauge d’Intrigue vide/)).toBeTruthy();
    });

    it('LIM-01 (recette de Codex, 18/12) : une mise au-delà de l’Audace disponible ne se résout pas (p. 40, 45, 61)', () => {
        monter({ ...VALEURS, audace: 6, audace_immobilisee: 2 });
        regler("Mise d'Audace", '5');
        expect((screen.getByRole('button', { name: /^Miser$/ }) as HTMLButtonElement).disabled).toBe(true);
        lancer();
        expect(consigner).not.toHaveBeenCalled();
        regler("Mise d'Audace", '4');
        expect((screen.getByRole('button', { name: /^Miser$/ }) as HTMLButtonElement).disabled).toBe(false);
    });

    it('LIM-01 : à zéro d’Audace, aucune mise ne se résout', () => {
        monter({ ...VALEURS, audace: 0, audace_immobilisee: 0 });
        regler("Mise d'Audace", '1');
        lancer();
        expect(consigner).not.toHaveBeenCalled();
    });
});
