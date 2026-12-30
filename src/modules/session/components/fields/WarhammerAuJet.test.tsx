import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { adversairesDeWarhammer } from './adversairesDeWarhammer';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { ChoixDeWarhammer } from '../../../dice/systemes/jetDeWarhammer';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useCombatStore } from '../../../combat/useCombatStore';

/**
 * **T5 — le panneau de jet de Warhammer** (30/12/2026) : les difficultés en boutons, le DR en grand et le
 * Test opposé. Critères C4, C7, C8 et C23 de `2026-12-30-warhammer-jet-et-combat.md`.
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal',
    seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
    reserve: { base: 1, max: 1, faces: 100 },
    warhammer: { caracteristiques: ['ag', 'cc'], saisie: 'augmentations', competences: { athletisme: { caracteristique: 'ag' }, melee: { caracteristique: 'cc' } } },
};
const DICE = { defaultDice: '1d100', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = { id: 'tpl-wh', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [{ id: 'ag', label: 'Agilité', type: 'number' }, { id: 'cc', label: 'Capacité de Combat', type: 'number' }] },
    { id: 'competences', label: 'Compétences', fields: [{ id: 'athletisme', label: 'Athlétisme', type: 'number' }, { id: 'melee', label: 'Corps à corps', type: 'number' }] },
] } as unknown as SheetTemplate;
const SALUNDRA = { ag: 30, cc: 45, athletisme: 4, melee: 10 };

/** Les dés à venir, en ordre : le premier d100 est deux d10, celui de l'adversaire un seul tirage. */
const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (de: number) => file.push((de - 1) / 100 + 0.001);

const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };
beforeEach(() => {
    file.length = 0;
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
    consigner.mockClear();
    useSessionOSStore.setState({
        activeCampaignId: 'camp',
        players: [{ id: 'j', realName: 'J', characters: [
            { id: 'pj-salundra', name: 'Salundra', campaignId: 'camp', sheetData: SALUNDRA },
            { id: 'pj-molli', name: 'Molli', campaignId: 'camp', sheetData: { ag: 36, cc: 28 } },
            { id: 'pj-ailleurs', name: 'Ailleurs', campaignId: 'autre', sheetData: {} },
        ] }],
        entities: [
            { id: 'pnj-garde', type: 'npc', name: 'Garde', campaignId: 'camp', sheetData: { ag: 30, cc: 35, melee: 5 } },
            { id: 'pnj-vide', type: 'npc', name: 'Inconnu', campaignId: 'camp', sheetData: {} },
        ],
    } as never);
    useCombatStore.setState({ combatants: [] } as never);
});
afterEach(() => {
    cleanup(); hasard.mockRestore();
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true);
});

const monter = (props: Partial<React.ComponentProps<typeof PanneauDeJet>> = {}, champ = 'melee') => {
    render(<PanneauDeJet descripteur={JET} dice={DICE} template={FICHE} valeurs={SALUNDRA} personnageId="pj-salundra" nomDuPersonnage="Salundra" {...props} />);
    if (!props.compositionInitiale) fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
};
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`)!;
const difficulte = (nom: string) => within(screen.getByRole('group', { name: 'Difficulté' })).getByRole('button', { name: new RegExp(`^${nom}`) });
const lancer = () => fireEvent.click(screen.getByText('Lancer', { exact: true }));
const dernier = () => consigner.mock.calls.at(-1)![0] as { titre: string; totalDisplay: string };
const contre = (nom: string, test?: string) => {
    fireEvent.change(screen.getByLabelText('Test opposé à'), { target: { value: adversairesDeWarhammer('pj-salundra').find(a => a.nom === nom)!.cle } });
    if (test) fireEvent.change(screen.getByLabelText('Son Test'), { target: { value: test } });
};

describe('préparer', () => {
    it('dit d’où vient le score et combien ne pas dépasser', () => {
        monter({}, 'athletisme');
        expect(bloc('score-warhammer').textContent).toBe('Agilité 30 + 4 Augmentations = 34');
        fireEvent.click(difficulte('Accessible'));
        expect(bloc('valeur-warhammer').textContent).toContain('54à ne pas dépasser');
        expect(difficulte('Accessible').getAttribute('aria-pressed')).toBe('true');
    });

    it('le menu montre le score de la Compétence, jamais « undefined »', () => {
        monter({ valeurs: { ag: 30, cc: 45 } }, 'athletisme');
        expect(screen.getAllByRole('option', { name: 'Athlétisme (30)' }).length).toBeGreaterThan(0);
        expect(document.body.textContent).not.toContain('undefined');
    });

    it('deux difficultés se combinent, un second toucher retire, Intermédiaire efface tout', () => {
        monter({}, 'athletisme');
        fireEvent.click(difficulte('Facile')); fireEvent.click(difficulte('Difficile'));
        expect(bloc('valeur-warhammer').textContent).toContain('54');
        fireEvent.click(difficulte('Difficile'));
        expect(bloc('valeur-warhammer').textContent).toContain('74');
        fireEvent.click(difficulte('Intermédiaire'));
        expect(bloc('valeur-warhammer').textContent).toBe('34à ne pas dépasser');
        expect(difficulte('Intermédiaire').getAttribute('aria-pressed')).toBe('true');
    });

    it('l’Avantage, le Soutien et le réglage libre s’ajoutent', () => {
        monter({}, 'athletisme');
        fireEvent.click(screen.getByRole('button', { name: 'Avantage : plus' }));
        fireEvent.click(screen.getByRole('button', { name: 'Soutien : plus' }));
        fireEvent.click(screen.getByRole('button', { name: 'Autre : moins' }));
        fireEvent.click(screen.getByRole('button', { name: 'Autre : moins' }));
        expect(bloc('valeur-warhammer').textContent).toBe('34 + 10 (Avantage 1) + 10 (Soutien) − 20 (situation) =34à ne pas dépasser');
    });
});

describe('le résultat', () => {
    it.each([
        [21, 'DR +3', 'Succès', '+2 à +3'], [50, 'DR 0', 'Succès Minime', '0 à +1'], [58, 'DR 0', 'Échec Minime', '0 à −1'],
        [3, 'DR +5', 'Succès Impressionnant', '+4 à +5'], [97, 'DR −4', 'Échec Impressionnant', '−4 à −5'],
    ])('%i contre 54 : %s, %s (C4)', (de, dr, ligne, bornes) => {
        monter({}, 'athletisme');
        fireEvent.click(difficulte('Accessible'));
        deuxD10(de); lancer();
        const vu = bloc('resultat-warhammer');
        expect(vu.textContent).toContain(dr);
        expect(vu.querySelector('[aria-current]')!.textContent).toBe(`${ligne}${bornes}`);
        expect(dernier().totalDisplay).toContain(`${ligne}, ${dr} —`);
    });

    it('régler la suite ne change pas le résultat affiché', () => {
        monter({}, 'athletisme');
        deuxD10(21); lancer();
        fireEvent.click(difficulte('Très Facile'));
        expect(bloc('resultat-warhammer').textContent).toContain('contre 34');
    });
});

it('le journal nomme la Compétence, pas « Test »', () => {
    monter({}, 'athletisme');
    deuxD10(21); lancer();
    expect(dernier().titre).toBe('Athlétisme');
});

describe('le Test opposé (C7, C8)', () => {
    it('la liste tait le lanceur et les autres campagnes', () => {
        expect(adversairesDeWarhammer('pj-salundra').map(a => a.nom)).toEqual(['Molli', 'Garde', 'Inconnu']);
    });

    it('un combattant du plateau ne paraît qu’une fois', () => {
        useCombatStore.setState({ combatants: [{ id: 'c1', name: 'Garde', sourceEntityId: 'pnj-garde', isPlayer: false }, { id: 'c2', name: 'Salundra', sourcePlayerId: 'pj-salundra', isPlayer: true }] } as never);
        expect(adversairesDeWarhammer('pj-salundra').map(a => a.cle)).toEqual(['combat:c1', 'pj:pj-molli', 'pnj:pnj-vide']);
        expect(adversairesDeWarhammer('pj-salundra')[0].valeurs).toMatchObject({ cc: 35 });
    });

    it('le garde lance avec Salundra : 23 contre 55, 61 contre 40, DR final 5', () => {
        monter(); contre('Garde', 'melee');
        expect(bloc('valeur-adverse').textContent).toContain('Garde : 40');
        deuxD10(23); d100(61); lancer();
        expect(bloc('issue-warhammer').textContent).toContain("Salundra l'emporte");
        expect(bloc('issue-warhammer').textContent).toContain('DR final 5');
        expect([...document.querySelectorAll('[data-camp-warhammer]')].map(c => c.firstChild!.textContent)).toEqual(['Salundra — Corps à corps', 'Garde — Corps à corps']);
        expect(dernier()).toMatchObject({ titre: 'Test opposé', totalDisplay: "Salundra l'emporte, DR final 5 — Salundra DR +3 contre Garde DR −2" });
    });

    it('gagne même quand les deux Tests échouent', () => {
        monter(); contre('Garde', 'melee');
        deuxD10(71); d100(92); lancer();
        expect(dernier().totalDisplay).toBe("Salundra l'emporte, DR final 3 — Salundra DR −2 contre Garde DR −5");
    });

    it('à DR égal, le score nu départage, sans la difficulté', () => {
        monter(); contre('Garde', 'melee');
        fireEvent.change(screen.getByLabelText('Sa difficulté'), { target: { value: 'facile' } });
        // 55 contre 80 : DR +2 des deux côtés ; 55 l'emporte sur 40, la valeur nue du garde.
        deuxD10(35); d100(65); lancer();
        expect(bloc('issue-warhammer').textContent).toContain('la plus haute valeur départage, 55 contre 40');
        expect(bloc('issue-warhammer').textContent).toContain('DR final 0');
    });

    it('tout est égal : le dit, et relance les deux', () => {
        monter(); contre('Garde');
        fireEvent.change(screen.getByLabelText('Test opposé à'), { target: { value: 'saisi' } });
        fireEvent.change(screen.getByLabelText('Sa valeur, sans modificateur'), { target: { value: '55' } });
        deuxD10(33); d100(37); lancer();
        expect(bloc('issue-warhammer').textContent).toContain('Égalité parfaite');
        deuxD10(12); d100(48);
        fireEvent.click(screen.getByRole('button', { name: 'Relancer les deux' }));
        expect(bloc('issue-warhammer').textContent).toContain('DR final 3');
    });

    it('relancer sa défense, ou saisir son dé', () => {
        monter(); contre('Garde', 'melee');
        deuxD10(23); d100(61); lancer();
        d100(2);
        fireEvent.click(screen.getByRole('button', { name: 'Relancer sa défense' }));
        expect(dernier().totalDisplay).toBe("Garde l'emporte, DR final 1 — Salundra DR +3 contre Garde DR +4");
        fireEvent.click(screen.getByRole('button', { name: 'Saisir le dé' }));
        fireEvent.change(screen.getByLabelText('Dé de Garde'), { target: { value: '0' } });
        fireEvent.click(screen.getByRole('button', { name: 'Poser' }));
        // « 0 » se lit 00, donc 100.
        expect(dernier().totalDisplay).toContain('contre Garde DR −6');
    });

    it('le dé d’un personnage de joueur attend David (Q4)', () => {
        monter(); contre('Molli', 'ag');
        deuxD10(23); lancer();
        expect(bloc('issue-warhammer').textContent).toBe('En attente du dé de Molli');
        expect(consigner).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole('button', { name: 'Saisir le dé' }));
        fireEvent.change(screen.getByLabelText('Dé de Molli'), { target: { value: '14' } });
        fireEvent.click(screen.getByRole('button', { name: 'Poser' }));
        expect(bloc('issue-warhammer').textContent).toContain('DR final 1');
    });

    it('sans valeur, le jet part sans opposition, et c’est dit', () => {
        monter(); contre('Inconnu');
        expect(bloc('valeur-adverse').textContent).toContain('sans opposition');
        deuxD10(23); lancer();
        expect(bloc('opposition-warhammer')).toBeNull();
        expect(bloc('resultat-warhammer')).toBeTruthy();
    });
});

describe('sur la tablette', () => {
    it('rien de l’opposition ne paraît', () => {
        monter({ pourLesJoueurs: true });
        expect(screen.queryByLabelText('Test opposé à')).toBeNull();
    });

    it('la préparation du meneur est reprise, et le DR est celui du poste (C23)', () => {
        const warhammer: ChoixDeWarhammer = { difficultes: ['accessible'], avantage: 1, aides: 0, exceptionnel: 0 };
        const recus: { totalDisplay: string; libelleDuDegre: string }[] = [];
        const noter = (e: Event) => recus.push((e as CustomEvent).detail);
        window.addEventListener('fiche:resultat', noter);
        monter({ pourLesJoueurs: true, compositionInitiale: { champs: { test: 'athletisme' }, warhammer } });
        expect(bloc('valeur-warhammer').textContent).toContain('64');
        deuxD10(21); lancer();
        window.removeEventListener('fiche:resultat', noter);
        cleanup();

        monter({ compositionInitiale: { champs: { test: 'athletisme' }, warhammer } });
        deuxD10(21); lancer();
        expect(recus).toHaveLength(1);
        expect(recus[0].totalDisplay).toBe(`${dernier().totalDisplay} (seuil 64)`);
        expect(recus[0].libelleDuDegre).toBe('Succès Impressionnant');
    });
});
