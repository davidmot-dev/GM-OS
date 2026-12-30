import { useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { adversairesDeWarhammer } from './adversairesDeWarhammer';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';

/** T7 (30/12/2026) : la Chance sous le Test et la carte des réserves, au poste et sur la tablette (C19, C21). */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences' }], reserve: { base: 1, max: 1, faces: 100 },
    warhammer: {
        caracteristiques: ['cc'], saisie: 'augmentations', competences: { melee: { caracteristique: 'cc' } }, combat: { corpsACorps: ['melee'] },
        reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' },
    },
};
const DICE = { defaultDice: '1d100', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = { id: 't', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [{ id: 'cc', label: 'Capacité de Combat', type: 'number' }] },
    { id: 'competences', label: 'Compétences', fields: [{ id: 'melee', label: 'Corps à corps', type: 'number' }] },
] } as unknown as SheetTemplate;
const SALUNDRA = { cc: 45, melee: 10, ch: 2, de: 3, dt: 1, re: 2 };

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (de: number) => file.push((de - 1) / 100 + 0.001);
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };
beforeEach(() => {
    file.length = 0; consigner.mockClear();
    useSessionOSStore.setState({
        activeCampaignId: 'camp', entities: [{ id: 'garde', type: 'npc', name: 'Garde', campaignId: 'camp', sheetData: { cc: 35, melee: 5 } }],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'molli', name: 'Molli', campaignId: 'camp', sheetData: { cc: 40, melee: 0, ch: 1, de: 1 } }] }],
    } as never);
    useCombatStore.setState({ combatants: [] } as never);
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
});
afterEach(() => { cleanup(); hasard.mockRestore(); useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true); });

let fiche: Record<string, unknown>;
const Vivante: React.FC<{ depart: Record<string, unknown>; joueur?: boolean; jet?: DescripteurDeJet; demandeId?: string }> = ({ depart: d, joueur, jet = JET, demandeId }) => {
    const [valeurs, setValeurs] = useState(d);
    useEffect(() => { fiche = valeurs; }, [valeurs]);
    return <PanneauDeJet descripteur={jet} dice={DICE} template={FICHE} valeurs={valeurs} personnageId="salundra" nomDuPersonnage="Salundra"
        ecrireSurLaFiche={maj => setValeurs(v => ({ ...v, ...maj }))} {...(joueur ? { pourLesJoueurs: true } : {})} {...(demandeId ? { demandeId } : {})} />;
};
const monter = (props: Partial<React.ComponentProps<typeof Vivante>> = {}) => {
    render(<Vivante depart={SALUNDRA} {...props} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'melee' } });
};
const contre = (nom: string) => {
    fireEvent.change(screen.getByLabelText('Test opposé à'), { target: { value: adversairesDeWarhammer('salundra').find(a => a.nom === nom)!.cle } });
};
const lancer = () => fireEvent.click(screen.getByText('Lancer', { exact: true }));
const toucher = (nom: string, ou: HTMLElement = document.body) => fireEvent.click(within(ou).getByRole('button', { name: nom }));
const offre = (nom: string) => screen.queryByRole('button', { name: nom });
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`)!;
const camps = () => [...document.querySelectorAll<HTMLElement>('[data-camp-warhammer]')];
const dits = () => consigner.mock.calls.map(c => c[0] as { titre: string; totalDisplay: string; libelleDuDegre?: string });

describe('la Chance sous un Test simple (C19)', () => {
    it('relance un échec, une seule fois, et paie un point', () => {
        monter(); deuxD10(71); lancer();
        deuxD10(82); toucher('Relancer (1 Chance)');
        expect(bloc('resultat-warhammer').textContent).toContain('82');
        expect(fiche.ch).toBe(1);
        expect(dits().at(-1)).toMatchObject({ titre: 'Corps à corps · relance (1 Chance)', totalDisplay: 'Échec, DR −3 — 82 contre 55', libelleDuDegre: 'Échec' });
        // Encore raté : plus de relance, mais la Chance peut encore ajouter un DR.
        expect(offre('Relancer (1 Chance)')).toBeNull();
        toucher('+1 DR (1 Chance)');
        expect(fiche.ch).toBe(0);
        expect(bloc('resultat-warhammer').textContent).toContain('DR −2');
        expect(bloc('dr-de-chance').textContent).toBe('dont +1 par la Chance');
        expect(offre('+1 DR (1 Chance)')).toBeNull();
    });

    it('un Test réussi ne se relance pas ; un nouveau Test repart sans rien', () => {
        monter(); deuxD10(23); lancer();
        expect(offre('Relancer (1 Chance)')).toBeNull();
        toucher('+1 DR (1 Chance)');
        expect(dits().at(-1)!.totalDisplay).toBe('Succès Impressionnant, DR +4 (Chance +1) — 23 contre 55');
        deuxD10(71); lancer();
        expect(bloc('dr-de-chance')).toBeNull();
        expect(offre('Relancer (1 Chance)')).not.toBeNull();
    });

    it('rien sans Chance, ni quand le pilote ne déclare pas de réserves', () => {
        monter({ depart: { ...SALUNDRA, ch: 0 } }); deuxD10(71); lancer();
        expect(bloc('chance-warhammer')).toBeNull();
        cleanup();
        monter({ jet: { ...JET, warhammer: { ...JET.warhammer!, reserves: undefined } } }); deuxD10(71); lancer();
        expect(bloc('chance-warhammer')).toBeNull(); expect(bloc('reserves-warhammer')).toBeNull();
    });

    it('au poste, le dé saisi peut porter des DR déjà payés sur la tablette', () => {
        monter();
        expect(screen.queryByRole('group', { name: 'DR de Chance' })).toBeNull();
        fireEvent.change(screen.getByPlaceholderText('01-00'), { target: { value: '23' } });
        toucher('DR de Chance : plus'); lancer();
        expect(dits()[0].totalDisplay).toBe('Succès Impressionnant, DR +4 (Chance +1) — 23 contre 55');
        expect(fiche.ch).toBe(2);
        deuxD10(23); lancer();
        expect(dits()[1].totalDisplay).toBe('Succès, DR +3 — 23 contre 55');
    });
});

describe('la Chance dans un Test opposé', () => {
    it('seul le dé du lanceur repart, et l’issue se redit', () => {
        monter(); contre('Garde');
        fireEvent.change(screen.getByLabelText('Son Test'), { target: { value: 'melee' } });
        deuxD10(71); d100(35); lancer();
        expect(bloc('issue-warhammer').textContent).toContain("Garde l'emporte");
        // Le garde n'a pas de Chance.
        expect(within(camps()[1]).queryByRole('button', { name: '+1 DR (1 Chance)' })).toBeNull();
        deuxD10(23); toucher('Relancer (1 Chance)', camps()[0]);
        expect(camps()[1].textContent).toContain('35');
        expect(dits().at(-1)).toMatchObject({ titre: 'Test opposé', totalDisplay: "Salundra l'emporte, DR final 2 — Salundra DR +3 contre Garde DR +1" });
    });

    it('le défenseur joueur dépense la sienne, sur sa fiche', () => {
        monter(); contre('Molli');
        fireEvent.change(screen.getByLabelText('Son Test'), { target: { value: 'melee' } });
        deuxD10(23); lancer();
        d100(77); toucher('Lancer sa défense');
        d100(2); toucher('Relancer (1 Chance)', camps()[1]);
        expect(useSessionOSStore.getState().players[0].characters[0].sheetData).toMatchObject({ ch: 0 });
        expect(fiche.ch).toBe(2);
        expect(dits().at(-1)).toMatchObject({ titre: 'Molli · relance (1 Chance)', totalDisplay: "Molli l'emporte, DR final 1 — Salundra DR +3 contre Molli DR +4" });
    });

    it('le dé saisi du défenseur porte ses DR déjà payés, sans rien reprendre', () => {
        monter(); contre('Molli');
        fireEvent.change(screen.getByLabelText('Son Test'), { target: { value: 'melee' } });
        deuxD10(23); lancer();
        toucher('Saisir le dé');
        fireEvent.change(screen.getByLabelText('Dé de Molli'), { target: { value: '11' } });
        toucher('Ses DR de Chance : plus'); toucher('Poser');
        expect(dits().at(-1)!.totalDisplay).toContain('contre Molli DR +4');
        expect(useSessionOSStore.getState().players[0].characters[0].sheetData).toMatchObject({ ch: 1 });
    });
});

describe('la carte des réserves (C21)', () => {
    const carte = () => bloc('reserves-warhammer');
    const reserve = (nom: string) => within(carte()).getByRole('group', { name: nom });
    const points = (nom: string) => reserve(nom).querySelector('[data-points]')!.textContent;

    it('montre les quatre réserves ; la Détermination se dépense d’un geste', () => {
        monter();
        expect(['Chance', 'Destin', 'Détermination', 'Résilience'].map(points)).toEqual(['2 / 3', '3', '1 / 2', '2']);
        toucher('Tenir bon', carte());
        expect(fiche).toMatchObject({ dt: 0, re: 2 });
        expect(dits().at(-1)).toMatchObject({ titre: 'Tenir bon', totalDisplay: expect.stringContaining('Détermination 1 → 0') });
        expect(within(carte()).getByRole('button', { name: 'Tenir bon' })).toHaveProperty('disabled', true);
    });

    it('le Destin demande confirmation, et rien d’autre ne change que les points', () => {
        monter({ depart: { ...SALUNDRA, ch: 3 } });
        toucher('Meurs un autre jour', carte());
        expect(fiche.de).toBe(3);
        toucher('Annuler', carte()); expect(fiche.de).toBe(3);
        toucher('Meurs un autre jour', carte()); toucher('Le perdre', carte());
        expect(fiche).toEqual({ ...SALUNDRA, de: 2, ch: 2 });
        expect(dits().at(-1)!.totalDisplay).toContain('Chance 3 → 2, Destin 3 → 2');
    });

    it('la Motivation rend un point, au meneur seulement', () => {
        monter(); toucher('Motivation suivie : +1', carte());
        expect(fiche.dt).toBe(2);
        expect(within(carte()).getByRole('button', { name: 'Motivation suivie : +1' })).toHaveProperty('disabled', true);
        cleanup();
        monter({ joueur: true });
        expect(within(carte()).queryByRole('button', { name: 'Motivation suivie : +1' })).toBeNull();
    });

    it('une fiche sans aucun point n’a pas de carte', () => {
        monter({ depart: { cc: 45, melee: 10 } });
        expect(carte()).toBeNull();
    });
});

it('sur la tablette : une dépense part au meneur sans répondre au Test demandé, la relance si', () => {
    const recus: { titre: string; demandeId?: string; libelleDuDegre?: string }[] = [];
    const noter = (e: Event) => recus.push((e as CustomEvent).detail);
    window.addEventListener('fiche:resultat', noter);
    monter({ joueur: true, demandeId: 'd1' });
    toucher('Tenir bon');
    deuxD10(71); lancer();
    deuxD10(23); toucher('Relancer (1 Chance)');
    window.removeEventListener('fiche:resultat', noter);
    expect(recus.map(r => [r.titre, r.demandeId, r.libelleDuDegre])).toEqual([
        ['Tenir bon', undefined, undefined], ['Corps à corps', 'd1', 'Échec'], ['Corps à corps · relance (1 Chance)', 'd1', 'Succès'],
    ]);
    expect(consigner).not.toHaveBeenCalled();
});
