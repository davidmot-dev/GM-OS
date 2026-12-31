import { useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import colere from '../../../../../databases/tables/Warhammer/colere_des_dieux.json';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';

/**
 * **T7 — la prière au panneau** (31/12/2026), critères C10 à C13, C35 et C36 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`. Sœur Adelheid est celle de la maquette : Prière 62, 2 Points
 * de Péché. Pages **imprimées** (PDF = imprimée + 2).
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences' }], reserve: { base: 1, max: 1, faces: 100 },
    warhammer: {
        caracteristiques: ['cc', 'soc'], saisie: 'augmentations', competences: { melee: { caracteristique: 'cc' } },
        lignes: { libre_1: { nom: 'libre_1_nom' } }, codes: { Soc: 'soc' }, combat: { corpsACorps: ['melee'] },
        reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' },
        prieres: { peche: 'peche' },
        sorts: [1, 2, 3, 4].map(k => ({ nom: `s${k}`, ni: `s${k}_ni`, portee: `s${k}_portee`, cible: `s${k}_cible`, duree: `s${k}_duree`, effets: `s${k}_effets` })),
    },
};
const DICE = { defaultDice: '1d100', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = { id: 't', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'competences', label: 'Compétences', fields: [{ id: 'melee', label: 'Corps à corps', type: 'number' }, { id: 'libre_1', label: 'Ligne 1', type: 'number', libelleSur: 'libre_1_nom' }] },
    { id: 'noms', label: 'Noms', fields: [{ id: 'libre_1_nom', label: 'Nom 1', type: 'text' }] },
] } as unknown as SheetTemplate;
const ADELHEID = {
    cc: 35, melee: 0, soc: 42, libre_1: 20, libre_1_nom: 'Prière', peche: 2, ch: 1, de: 2, dt: 1, re: 2,
    s1: 'Bénédiction de Guérison', s1_ni: 0, s1_portee: 'Contact', s1_cible: '1', s1_duree: 'Instantanée', s1_effets: '+1 Point de Blessure',
    s2: 'Visage de l’homme noyé', s2_portee: '50 mètres', s2_cible: '1', s2_duree: '(Bonus de Sociabilité) Rounds',
    s3: 'Carreau', s3_ni: 4,
};

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (de: number) => file.push((de - 1) / 100 + 0.001);
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };
const loadTable = vi.fn((_u: string, table: string) => Promise.resolve(table === 'colere_des_dieux' ? colere : null));
beforeEach(() => {
    file.length = 0; consigner.mockClear(); loadTable.mockClear(); localStorage.clear();
    (window as unknown as { appBridge?: unknown }).appBridge = { tables: { loadTable } };
    useSessionOSStore.setState({ activeCampaignId: 'camp', entities: [],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'adelheid', name: 'Adelheid', campaignId: 'camp', sheetData: ADELHEID }] }] } as never);
    useCombatStore.setState({ combatants: [] } as never);
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
});
afterEach(() => {
    cleanup(); hasard.mockRestore(); delete (window as unknown as { appBridge?: unknown }).appBridge;
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true);
});

let fiche: Record<string, unknown>;
const Vivante: React.FC<{ depart: Record<string, unknown>; joueur?: boolean; jet?: DescripteurDeJet }> = ({ depart: d, joueur, jet = JET }) => {
    const [valeurs, setValeurs] = useState(d);
    useEffect(() => { fiche = valeurs; }, [valeurs]);
    return <PanneauDeJet descripteur={jet} dice={DICE} template={FICHE} valeurs={valeurs} personnageId="adelheid" nomDuPersonnage="Adelheid"
        ecrireSurLaFiche={maj => setValeurs(v => ({ ...v, ...maj }))} {...(joueur ? { pourLesJoueurs: true } : {})} />;
};
const monter = (maj: Record<string, unknown> = {}, props: Partial<React.ComponentProps<typeof Vivante>> = {}, champ = 'libre_1') => {
    render(<Vivante depart={{ ...ADELHEID, ...maj }} {...props} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
};
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`)!;
const toucher = (nom: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nom }));
const lancer = (de: number) => { deuxD10(de); fireEvent.click(screen.getByText('Lancer', { exact: true })); };
const obtenu = (axe: string) => document.querySelector(`[data-axe="${axe}"] [data-obtenu]`)!.textContent;
const dits = () => consigner.mock.calls.map(c => c[0] as { titre: string; totalDisplay: string });

describe('choisir sa prière', () => {
    it('la maquette A : la prière, ses valeurs, le risque', () => {
        monter();
        const choix = bloc('choix-de-la-priere');
        expect(within(choix).getAllByRole('option').map(o => o.textContent)).toEqual(['Bénédiction de Guérison', 'Visage de l’homme noyé', '— une autre, hors de la fiche —']);
        expect(choix.textContent).toContain('Portée Contact · Cible 1 · Durée Instantanée · +1 Point de Blessure');
        expect(bloc('risque').textContent).toBe('Colère des dieux si le dé des unités fait 1 ou 2.');
        expect(within(choix).getByRole('button', { name: 'Bénédiction' }).getAttribute('aria-pressed')).toBe('true');
        fireEvent.change(within(choix).getByRole('combobox'), { target: { value: 's2' } });
        expect(within(choix).getByRole('button', { name: 'Miracle' }).getAttribute('aria-pressed')).toBe('true');
    });

    it('le meneur ajoute du Péché (C13), et le journal le dit', () => {
        monter();
        toucher('Péché : plus');
        expect(fiche.peche).toBe(3);
        expect(dits().at(-1)).toMatchObject({ titre: 'Points de Péché', totalDisplay: '2 → 3' });
        expect(bloc('risque').textContent).toContain('1 à 3');
    });

    it('un autre Test, ou un pilote sans le bloc, ne montre rien (C36, C37)', () => {
        monter({}, {}, 'melee');
        expect(bloc('choix-de-la-priere')).toBeNull();
        lancer(12);
        expect(bloc('suites-de-la-priere')).toBeNull();
        cleanup();
        const { prieres: _p, ...ancien } = JET.warhammer!;
        monter({}, { jet: { ...JET, warhammer: ancien } });
        expect(bloc('choix-de-la-priere')).toBeNull();
    });
});

describe('les améliorations (C10)', () => {
    it('62 contre 14 : DR +5, deux améliorations, la même deux fois, la durée fermée', () => {
        monter({ peche: 0 }); lancer(14);
        expect(bloc('suites-de-la-priere').textContent).toContain('la prière est exaucée');
        expect(bloc('ameliorations-warhammer').textContent).toContain('2 améliorations au choix');
        expect(screen.queryByRole('button', { name: 'Durée : une de plus' })).toBeNull();
        toucher('Cibles : une de plus');
        expect(obtenu('cible')).toBe('2');
        toucher('Cibles : une de plus');
        expect(obtenu('cible')).toBe('3');
        expect((screen.getByRole('button', { name: 'Portée : une de plus' }) as HTMLButtonElement).disabled).toBe(true);
        toucher('Cibles : une de moins'); toucher('Portée : une de plus');
        expect(obtenu('portee')).toBe('6 mètres');
        toucher('Noter au journal');
        expect(dits().at(-1)).toMatchObject({ titre: 'Bénédiction de Guérison · améliorations', totalDisplay: 'Portée : Contact → 6 mètres · Cibles : 1 → 2' });
        expect(bloc('colere')).toBeNull();
    });

    it('un Miracle ajoute sa propre valeur', () => {
        monter({ peche: 0 });
        fireEvent.change(within(bloc('choix-de-la-priere')).getByRole('combobox'), { target: { value: 's2' } });
        lancer(45);
        toucher('Portée : une de plus');
        expect(obtenu('portee')).toBe('100 mètres');
        expect(bloc('suites-de-la-priere').textContent).toContain('leur propre bénéfice');
    });

    it('un refus n’offre rien', () => {
        monter({ peche: 0 }); lancer(75);
        expect(bloc('suites-de-la-priere').textContent).toContain('le dieu refuse');
        expect(bloc('ameliorations-warhammer')).toBeNull(); expect(bloc('colere')).toBeNull();
    });
});

describe('la Colère des dieux (C11, C12, C35)', () => {
    it('le parcours de la maquette : 41 réussi, 35 + 20 = 55, puis un Péché de moins sur un geste', async () => {
        monter(); lancer(41);
        expect(bloc('ameliorations-warhammer').textContent).toContain('1 amélioration au choix');
        expect(bloc('colere').textContent).toContain('Le 1 des unités ne dépasse pas les 2 Points de Péché.');
        expect(screen.queryByRole('button', { name: /retirer 1 Péché/ })).toBeNull();
        d100(35); toucher('Tirer la Colère');
        await waitFor(() => expect(bloc('colere').textContent).toContain('Ressentez ma colère'));
        expect(bloc('colere').textContent).toContain('35, lu 55 · Points de Péché 2');
        expect(fiche.peche).toBe(2);
        expect(bloc('colere').textContent).toContain('Points de Péché 2 − 1 = 1');
        toucher(/retirer 1 Péché/);
        expect(fiche.peche).toBe(1);
        expect(dits().at(-1)).toMatchObject({ titre: 'Points de Péché', totalDisplay: '2 → 1 — Colère des dieux' });
        // Une fois subie : plus de second retrait, plus de nouveau tirage, plus de Chance sur ce Test.
        expect(screen.queryByRole('button', { name: /retirer 1 Péché/ })).toBeNull();
        expect((screen.getByRole('button', { name: 'Tirer à nouveau' }) as HTMLButtonElement).disabled).toBe(true);
        expect(screen.queryByRole('button', { name: /\+1 DR/ })).toBeNull();
        expect(bloc('colere').textContent).toContain('il reste 1 Point de Péché');
    });

    it('le Péché réglé après le jet ne change pas la Colère déjà lue', () => {
        monter(); lancer(43);
        expect(bloc('colere')).toBeNull();
        toucher('Péché : plus');
        expect(bloc('colere')).toBeNull();
    });

    it('une Maladresse sans Péché : la Colère, et rien à retirer', async () => {
        monter({ peche: 0 }); lancer(77);
        expect(bloc('colere').textContent).toContain('Maladresse');
        d100(3); toucher('Tirer la Colère');
        await waitFor(() => expect(bloc('colere').textContent).toContain('Visions sacrées'));
        expect(screen.queryByRole('button', { name: /retirer 1 Péché/ })).toBeNull();
    });

    it('la Chance relance un refus : la Colère se rejuge sur le nouveau dé', () => {
        monter(); lancer(72);
        expect(bloc('colere')).not.toBeNull();
        deuxD10(35); toucher(/^Relancer/);
        expect(bloc('suites-de-la-priere').textContent).toContain('la prière est exaucée');
        expect(bloc('colere')).toBeNull();
    });
});

describe('une prière dite sur la tablette : la Colère se tire au poste, sans relancer (C12)', () => {
    it('le bouton du bloc tire sur le Péché de la fiche, et le geste en retire un', async () => {
        monter();
        toucher('Colère des dieux…');
        expect(bloc('colere').textContent).toContain('Pour une prière dite sur la tablette du joueur.');
        d100(35); toucher('Tirer la Colère');
        await waitFor(() => expect(bloc('colere').textContent).toContain('35, lu 55 · Points de Péché 2'));
        expect(fiche.peche).toBe(2);
        toucher(/retirer 1 Péché/);
        expect(fiche.peche).toBe(1);
        expect(dits().map(d => d.titre)).toEqual(['Colère des dieux', 'Points de Péché']);
        expect(bloc('colere').textContent).toContain('il reste 1 Point de Péché');
        expect((screen.getByRole('button', { name: 'Tirer à nouveau' }) as HTMLButtonElement).disabled).toBe(true);
        toucher('Refermer');
        expect(bloc('colere')).toBeNull();
    });
});

describe('sur la tablette (maquette C, Q3)', () => {
    it('le joueur prie et choisit ; le meneur est prévenu, la table ne se tire pas ici', () => {
        const envois: { titre: string; totalDisplay: string }[] = [];
        const ecouter = (e: Event) => envois.push((e as CustomEvent).detail);
        window.addEventListener('fiche:resultat', ecouter);
        monter({}, { joueur: true });
        expect(screen.queryByRole('button', { name: 'Péché : plus' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Colère des dieux…' })).toBeNull();
        expect(bloc('risque').textContent).toContain('Points de Péché : 2.');
        lancer(41);
        expect(bloc('colere').textContent).toContain('vos 2 Points de Péché. Le meneur tire le tableau.');
        expect(within(bloc('colere')).queryByRole('button')).toBeNull();
        expect(envois.at(-1)).toMatchObject({ titre: 'Colère des dieux', totalDisplay: 'Bénédiction de Guérison — par le Péché : au meneur de tirer d100 + 20' });
        toucher('Cibles : une de plus'); toucher('Dire au meneur');
        expect(envois.at(-1)).toMatchObject({ titre: 'Bénédiction de Guérison · améliorations', totalDisplay: 'Cibles : 1 → 2' });
        expect(fiche.peche).toBe(2);
        window.removeEventListener('fiche:resultat', ecouter);
    });
});
