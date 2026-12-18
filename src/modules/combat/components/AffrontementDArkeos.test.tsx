// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { AffrontementDArkeos } from './AffrontementDArkeos';
import { affrontementPossible, attaqueSurLaCarte, jeuDuCombat, jetDuCombattantPossible, ripostePossible } from '../logic/jetDuCombattant';
import { useCombatStore } from '../useCombatStore';
import { useRessourcesDeTableStore } from '../../table/useRessourcesDeTableStore';
import { DiceEngine } from '../../dice/DiceEngine';
import type { Combatant } from '../types';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';
import type { RessourceDeTable } from '../../table/RessourcesDeTable';

/**
 * **« Affronter » un adversaire d'Arkeos** (18/12/2026). Le Meneur ne lance rien : la jauge de
 * l'adversaire tient son Danger (p. 37) ; le héros visé mise contre lui. Vainqueur, ses Touches ôtent
 * au Danger ; vaincu, il les encaisse sur son Audace (p. 55-56). Le jet du pilote 2.1.0.
 */
const RESERVES = [{
    id: 'jauge_intrigue_heros', label: "Jauge d'Intrigue (héros)", proprietaire: 'joueurs', depart: 0, min: 0, max: 12,
}] as unknown as RessourceDeTable[];
const PILOTE = {
    id: 'arkeos', templateId: 'tpl-arkeos',
    jet: {
        sens: 'superieur-ou-egal', seuil: [{ id: 'trait', label: 'Trait', sectionId: 'archetype', motif: '^trait_' }],
        arkeos: { audace: 'audace', immobilises: 'audace_immobilisee', reminiscience: 'reminiscience', intrigue: 'jauge_intrigue_heros' },
    },
    combat: { defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'audace', label: 'Audace', isMainHP: true }] },
    ressourcesDeTable: RESERVES,
} as unknown as GameDriver;
const nombre = (id: string, label: string, defaultValue: number) => ({ id, label, type: 'number', defaultValue });
const FICHE = { id: 'tpl-arkeos', name: 'Arkeos', sections: [
    { id: 'archetype', label: 'Archétype et Traits', fields: [nombre('trait_action', 'Action', 1), nombre('trait_reflexion', 'Réflexion', 1), nombre('trait_interaction', 'Interaction', 0)] },
    { id: 'jauges', label: 'Jauges', fields: [nombre('audace', 'Audace', 12), nombre('audace_immobilisee', 'Audace immobilisée', 0)] },
] } as unknown as SheetTemplate;
const LUCIE = { trait_action: 2, trait_reflexion: 0, trait_interaction: 0, audace: 12, audace_immobilisee: 0 };

let de: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    useCombatStore.getState().reset();
    de = vi.spyOn(DiceEngine, 'roll');
});
afterEach(() => { cleanup(); de.mockRestore(); });

const poser = (dangerDuSbire = 10) => {
    useCombatStore.getState().addCombatant({ name: 'Lucie', init: 0, hp: 12, hpMax: 12, isPlayer: true, faction: 'player', statuses: [], sheetData: LUCIE } as never);
    useCombatStore.getState().addCombatant({ name: 'Sbire', init: 0, hp: dangerDuSbire, hpMax: dangerDuSbire, isPlayer: false, faction: 'enemy', statuses: [], sheetData: {} } as never);
    const [lucie, sbire] = useCombatStore.getState().combatants;
    return { lucie: lucie as Combatant, sbire: { ...sbire, targetId: lucie.id } as Combatant };
};
const apres = (nom: string) => useCombatStore.getState().combatants.find(c => c.name === nom)!;
const regler = (label: string, valeur: string) => fireEvent.change(screen.getByLabelText(label), { target: { value: valeur } });

describe('« Affronter » un adversaire d’Arkeos', () => {
    it('la table : Arkeos affronte, le Meneur ne lance pas ; jamais sur la carte d’un héros', () => {
        const { lucie, sbire } = poser();
        expect(jeuDuCombat(PILOTE)).toMatchObject({ jeu: 'Arkeos', geste: 'affrontement', degats: 'porte-du-jeu' });
        expect(affrontementPossible(sbire, PILOTE)).toBe(true);
        expect(attaqueSurLaCarte(sbire, PILOTE, FICHE)).toBe(true);
        expect(jetDuCombattantPossible(sbire, PILOTE, FICHE)).toBe(false);
        expect(ripostePossible(sbire, PILOTE)).toBe(false);
        expect(affrontementPossible(lucie, PILOTE)).toBe(false);
    });

    it('le Danger vient de la jauge du sbire ; 6 + Action 2 + Atout 2 = 10 contre 8 : 2 Touches ôtées à son Danger (p. 41, 56)', () => {
        const { lucie, sbire } = poser(8);
        render(<AffrontementDArkeos combattant={sbire} cible={lucie} driver={PILOTE} gabarit={FICHE} />);
        expect((screen.getByLabelText('Danger') as HTMLInputElement).value).toBe('8');
        regler("Mise d'Audace", '6');
        fireEvent.click(screen.getByLabelText(/Atout/));
        fireEvent.click(screen.getByText('Miser pour Lucie'));
        expect(de).not.toHaveBeenCalled();
        expect(document.querySelector('[data-resultat-affrontement-arkeos]')!.textContent).toContain('mise 6 + 4 = 10 contre Danger 8 : marge +2');
        fireEvent.click(screen.getByText('Infliger 2 Touches : Danger de Sbire 8 → 6'));
        expect(apres('Sbire').hp).toBe(6);
        expect(document.querySelector('[data-touches-infligees]')!.textContent).toContain('Danger de Sbire : 6');
        // La mise suivante part du Danger restant.
        expect((screen.getByLabelText('Danger') as HTMLInputElement).value).toBe('6');
        expect(apres('Lucie').hp).toBe(12);
    });

    it('vaincue (2 + 2 = 4 contre 10), Lucie encaisse 6 Touches sur son Audace, une seule fois (p. 56, 61)', () => {
        const { lucie, sbire } = poser(10);
        render(<AffrontementDArkeos combattant={sbire} cible={lucie} driver={PILOTE} gabarit={FICHE} />);
        regler("Mise d'Audace", '2');
        fireEvent.click(screen.getByText('Miser pour Lucie'));
        expect(screen.queryByText(/^Infliger/)).toBeNull();
        fireEvent.click(screen.getByText(/Encaisser : Audace 12 → 6/));
        expect(apres('Lucie').hp).toBe(6);
        expect(screen.getByText('Touches encaissées')).toBeTruthy();
        expect(apres('Sbire').hp).toBe(10);
    });

    it('égalité et Baraka gagnée : le Danger tombe à zéro (p. 53)', () => {
        const { lucie, sbire } = poser(6);
        render(<AffrontementDArkeos combattant={sbire} cible={lucie} driver={PILOTE} gabarit={FICHE} />);
        regler("Mise d'Audace", '4');
        fireEvent.click(screen.getByText('Miser pour Lucie'));
        fireEvent.click(screen.getByText('Baraka gagnée'));
        fireEvent.click(screen.getByText('Danger de Sbire : 6 → 0'));
        expect(apres('Sbire').hp).toBe(0);
        expect(document.querySelector('[data-touches-infligees]')!.textContent).toContain('vaincu');
    });

    it('le Souvenir utile prend son point à la jauge d’Intrigue des héros (p. 50)', () => {
        useRessourcesDeTableStore.getState().reinitialiser('c-ark', RESERVES);
        useRessourcesDeTableStore.getState().fixer('c-ark', RESERVES, 'jauge_intrigue_heros', 2);
        const { lucie, sbire } = poser(8);
        render(<AffrontementDArkeos combattant={sbire} cible={lucie} driver={PILOTE} gabarit={FICHE} campaignId="c-ark" />);
        regler("Mise d'Audace", '4');
        fireEvent.click(screen.getByLabelText(/Souvenir/));
        fireEvent.click(screen.getByText('Miser pour Lucie'));
        expect(document.querySelector('[data-resultat-affrontement-arkeos]')!.textContent).toContain('mise 4 + 4 = 8 contre Danger 8');
        expect(useRessourcesDeTableStore.getState().valeur('c-ark', RESERVES, 'jauge_intrigue_heros')).toBe(1);
        expect(document.querySelector('[data-souvenir-retire]')).toBeTruthy();
    });

    it('sans cible, la carte le dit', () => {
        const { sbire } = poser();
        render(<AffrontementDArkeos combattant={{ ...sbire, targetId: undefined } as Combatant} cible={null} driver={PILOTE} gabarit={FICHE} />);
        expect(document.querySelector('[data-sans-cible]')).toBeTruthy();
    });
});
