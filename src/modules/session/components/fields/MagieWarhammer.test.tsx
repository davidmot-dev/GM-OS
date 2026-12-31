import { useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import mineures from '../../../../../databases/tables/Warhammer/incantations_imparfaites_mineures.json';
import majeures from '../../../../../databases/tables/Warhammer/incantations_imparfaites_majeures.json';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';

/**
 * **T10 — le Sort au panneau** (31/12/2026), critères C14 à C20, C22 à C27, C35 et C36 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`. Konrad Vogt est celui des maquettes : Langue (Magick) 74,
 * Focalisation 58. Pages **imprimées** (PDF = imprimée + 2).
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences' }], reserve: { base: 1, max: 1, faces: 100 },
    warhammer: {
        caracteristiques: ['cc', 'int', 'fm'], saisie: 'augmentations', competences: { melee: { caracteristique: 'cc' }, calme: { caracteristique: 'fm' } },
        lignes: { libre_1: { nom: 'libre_1_nom' }, libre_2: { nom: 'libre_2_nom' } }, codes: { Int: 'int', FM: 'fm' }, combat: { corpsACorps: ['melee'] },
        reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' },
        corruption: { points: 'cor', mutation: 'mut', race: 'race', resistance: 'melee', calme: 'calme' },
        talents: [{ nom: 't1' }], magie: { focalisation: { sort: 'foc_sort', dr: 'foc_dr' } },
        sorts: [1, 2, 3].map(k => ({ nom: `s${k}`, ni: `s${k}_ni`, portee: `s${k}_portee`, cible: `s${k}_cible`, duree: `s${k}_duree`, effets: `s${k}_effets` })),
    },
};
const DICE = { defaultDice: '1d100', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = { id: 't', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'competences', label: 'Compétences', fields: [{ id: 'melee', label: 'Corps à corps', type: 'number' }, { id: 'calme', label: 'Calme', type: 'number' },
        { id: 'libre_1', label: 'Ligne 1', type: 'number', libelleSur: 'libre_1_nom' }, { id: 'libre_2', label: 'Ligne 2', type: 'number', libelleSur: 'libre_2_nom' }] },
    { id: 'noms', label: 'Noms', fields: [{ id: 'libre_1_nom', label: 'Nom 1', type: 'text' }, { id: 'libre_2_nom', label: 'Nom 2', type: 'text' }] },
] } as unknown as SheetTemplate;
const KONRAD = {
    cc: 30, melee: 0, int: 49, fm: 45, calme: 5, libre_1: 25, libre_1_nom: 'Langue (Magick)', libre_2: 13, libre_2_nom: 'Focalisation (Aqshy)', ch: 1, de: 2, dt: 1, re: 2, cor: 0,
    s1: 'Carreau', s1_ni: 4, s1_portee: '45 mètres', s1_cible: '1', s1_duree: 'Instantanée', s1_effets: 'Projectile magique, Dégâts +4',
    s2: 'Grande barrière', s2_ni: 8, s2_portee: '10 mètres', s2_cible: 'Vous', s2_duree: '(Bonus de Force Mentale) Rounds',
};

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (de: number) => file.push((de - 1) / 100 + 0.001);
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };
const TABLES: Record<string, unknown> = { incantations_imparfaites_mineures: mineures, incantations_imparfaites_majeures: majeures };
const loadTable = vi.fn((_u: string, table: string) => Promise.resolve(TABLES[table] ?? null));
const RIVALE = { int: 50, libre_1: 10, libre_1_nom: 'Langue (Magick)', t1: 'Résistance à la Magie', cc: 40, melee: 5 };
beforeEach(() => {
    file.length = 0; consigner.mockClear(); loadTable.mockClear(); localStorage.clear();
    (window as unknown as { appBridge?: unknown }).appBridge = { tables: { loadTable } };
    useSessionOSStore.setState({ activeCampaignId: 'camp', entities: [{ id: 'rivale', name: 'Rivale', type: 'npc', campaignId: 'camp', sheetData: RIVALE }],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'konrad', name: 'Konrad', campaignId: 'camp', sheetData: KONRAD }] }] } as never);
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
    return <PanneauDeJet descripteur={jet} dice={DICE} template={FICHE} valeurs={valeurs} personnageId="konrad" nomDuPersonnage="Konrad"
        // Comme l'éditeur de fiche : il repart de sa dernière lecture, deux écritures du même geste se perdraient.
        ecrireSurLaFiche={maj => setValeurs({ ...valeurs, ...maj })} {...(joueur ? { pourLesJoueurs: true } : {})} />;
};
const INCANTER = 'libre_1', FOCALISER = 'libre_2';
const monter = (maj: Record<string, unknown> = {}, props: Partial<React.ComponentProps<typeof Vivante>> = {}, champ = INCANTER) => {
    render(<Vivante depart={{ ...KONRAD, ...maj }} {...props} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
};
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`)!;
const toucher = (nom: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nom }));
const cocher = (nom: RegExp) => fireEvent.click(screen.getByRole('checkbox', { name: nom }));
const lancer = (de: number, bouton = 'Lancer') => { deuxD10(de); fireEvent.click(screen.getByText(bouton, { exact: true })); };
const suites = () => bloc('suites-du-sort').textContent;
const dits = () => consigner.mock.calls.map(c => c[0] as { titre: string; totalDisplay: string });

describe('choisir son Sort (maquette A)', () => {
    it('le Sort, ses valeurs, les deux gestes, la pénalité', () => {
        monter();
        const choix = bloc('choix-du-sort');
        expect(within(choix).getAllByRole('option').map(o => o.textContent)).toEqual(['Carreau', 'Grande barrière', '— un autre, hors de la fiche —']);
        expect(bloc('faits-du-sort').textContent).toBe('NI 4 · Portée 45 mètres · Cible 1 · Durée Instantanée · Projectile magique, Dégâts +4');
        expect(within(choix).getByRole('button', { name: 'Lancer maintenant, NI 4' }).getAttribute('aria-pressed')).toBe('true');
        expect(choix.textContent).toContain('Composant (4 pistoles)');
        expect(choix.textContent).toContain('Armure 0 PA');
        toucher('Focaliser d’abord, 0 / 4');
        expect((screen.getAllByRole('combobox')[0] as HTMLSelectElement).value).toBe(FOCALISER);
        expect(bloc('focalisation').textContent).toContain('Encore 4 DR');
    });

    it('un Sort sans NI le dit ; un Sort hors de la fiche demande le sien', () => {
        monter({ s1_ni: '' });
        expect(bloc('choix-du-sort').textContent).toContain('Sans NI sur la fiche');
        expect(screen.queryByRole('button', { name: /^Focaliser/ })).toBeNull();
        fireEvent.change(within(bloc('choix-du-sort')).getByRole('combobox'), { target: { value: '' } });
        toucher('NI du Sort : plus');
        expect(bloc('faits-du-sort').textContent).toBe('NI 1');
    });

    it('sans Sort, sur un autre Test, ou sans le bloc du pilote : rien (C36, C37)', () => {
        monter({ s1: '', s2: '' });
        expect(bloc('choix-du-sort')).toBeNull();
        cleanup(); monter({}, {}, 'melee');
        expect(bloc('choix-du-sort')).toBeNull();
        lancer(12); expect(bloc('suites-du-sort')).toBeNull();
        cleanup();
        const { magie: _m, ...ancien } = JET.warhammer!;
        monter({}, { jet: { ...JET, warhammer: ancien } });
        expect(bloc('choix-du-sort')).toBeNull();
    });
});

describe('incanter (C14 à C20)', () => {
    it('74 contre 13 : DR +6, deux de mieux que le NI 4, une amélioration', () => {
        monter(); lancer(13);
        expect(suites()).toContain('Carreau — Sort lancé : 2 DR de mieux que le NI 4');
        expect(bloc('ameliorations-warhammer').textContent).toContain('1 amélioration au choix');
        toucher('Portée : une de plus'); toucher('Noter au journal');
        expect(dits().at(-1)).toMatchObject({ titre: 'Carreau · améliorations', totalDisplay: 'Portée : 45 mètres → 90 mètres' });
        expect(dits().find(d => d.titre === 'Sort')?.totalDisplay).toBe('Carreau — Sort lancé : 2 DR de mieux que le NI 4 · DR +6 · 1 amélioration · 14 Dégâts, bras droit (31)');
        expect(bloc('imparfaite')).toBeNull();
    });

    it('réussi sous le NI : rien ne part ; le grimoire le double', () => {
        monter(); lancer(51);
        expect(suites()).toContain('Rien ne part : il manque 2 DR pour le NI 4');
        cocher(/grimoire/);
        expect(screen.getByRole('button', { name: 'Lancer maintenant, NI 8' })).toBeTruthy();
        lancer(13);
        expect(suites()).toContain('il manque 2 DR pour le NI 8');
    });

    it('la pénalité de tenue se corrige, et retire ses DR au Test (C16)', () => {
        monter(); toucher('Pénalité de DR : plus'); toucher('Pénalité de DR : plus'); toucher('Pénalité de DR : plus');
        lancer(13);
        expect(bloc('dr-de-la-tenue').textContent).toContain('−3 par l’armure et la tenue');
        expect(suites()).toContain('il manque 1 DR pour le NI 4');
        // La Chance ajoute son DR sans rendre la pénalité.
        toucher(/\+1 DR/);
        expect(suites()).toContain('le DR atteint juste le NI 4');
        expect(dits().filter(d => d.titre === 'Sort')).toHaveLength(2);
    });

    it('un double réussi : une Mineure, et un choix qui fait partir le Sort malgré le NI (C17)', async () => {
        monter(); lancer(55);
        expect(suites()).toContain('il manque 2 DR');
        expect(bloc('imparfaite').textContent).toContain('Incantation Imparfaite Mineure');
        toucher(/^Puissance totale/);
        expect(suites()).toContain('Sort lancé par la Puissance totale');
        d100(3); toucher('Tirer le tableau');
        await waitFor(() => expect(loadTable).toHaveBeenCalledWith('Warhammer', 'incantations_imparfaites_mineures'));
        expect(dits().at(-1)).toMatchObject({ titre: 'Incantation Imparfaite Mineure' });
        // Passer à l'autre Test ne change pas un résultat déjà lu.
        toucher(/^Focaliser d’abord/);
        expect(suites()).toContain('Puissance totale');
    });

    it('la Diction instinctive épargne la Mineure, pas le choix', () => {
        monter({ t1: 'Diction instinctive' }); lancer(33);
        expect(bloc('imparfaite')).toBeNull();
        expect(screen.getByRole('group', { name: 'Incantation Critique' })).toBeTruthy();
    });

    it('un composant absorbe la Mineure, se consume, et se décoche pour le Sort suivant (C19)', () => {
        monter(); cocher(/Composant/); lancer(77);
        expect(bloc('imparfaite')).toBeNull();
        expect(suites()).toContain('Composant consumé, 4 pistoles : il a absorbé l’Incantation Imparfaite Mineure (une Maladresse).');
        expect((screen.getByRole('checkbox', { name: /Composant/ }) as HTMLInputElement).checked).toBe(false);
    });

    it('près d’une Influence corruptrice, un 88 fait une Majeure (C18)', () => {
        monter(); cocher(/Influence/); lancer(88);
        expect(bloc('imparfaite').textContent).toContain('Incantation Imparfaite Majeure');
        expect(bloc('imparfaite').textContent).toContain('8 aux unités');
    });
});

describe('focaliser (C22, C23, C26, C27, C35)', () => {
    it('24 puis 37 contre 58 : 3 + 2 = 5 / 8, gardés sur la fiche', () => {
        monter({}, {}, FOCALISER);
        fireEvent.change(within(bloc('choix-du-sort')).getByRole('combobox'), { target: { value: 's2' } });
        lancer(24, 'Focaliser');
        expect(fiche).toMatchObject({ foc_sort: 'Grande barrière', foc_dr: 3 });
        lancer(37, 'Focaliser');
        expect(fiche.foc_dr).toBe(5);
        expect(bloc('total').textContent).toBe('5 / 8');
        expect(bloc('focalisation').textContent).toContain('Encore 3 DR');
        expect(bloc('rounds').textContent).toBe('Round 1 : 24 contre 58, DR +3, total 3Round 2 : 37 contre 58, DR +2, total 5');
        expect(dits().at(-1)).toMatchObject({ titre: 'Sort', totalDisplay: 'Grande barrière — Focalisation 3 → 5 / 8' });
        // La Chance recompte ce Round, elle n'en ajoute pas un.
        toucher(/\+1 DR/);
        expect(fiche).toMatchObject({ foc_dr: 6, ch: 0 });
        expect(bloc('rounds').querySelectorAll('li')).toHaveLength(2);
    });

    it('rouvert, le panneau retrouve le Sort et son total ; aucun adversaire à choisir', () => {
        monter({ foc_sort: 'Grande barrière', foc_dr: 5 }, {}, FOCALISER);
        expect(bloc('total').textContent).toBe('5 / 8');
        expect(bloc('adversaire-warhammer')).toBeNull();
        toucher('Abandonner');
        expect(fiche).toMatchObject({ foc_sort: '', foc_dr: 0 });
        expect(dits().at(-1)?.totalDisplay).toBe('Grande barrière : 5 → 0 — abandonnée');
    });

    it('un raté finissant par 0 : une Majeure ; un double réussi : prêt, et une Mineure', () => {
        monter({ foc_sort: 'Grande barrière', foc_dr: 5 }, {}, FOCALISER); lancer(90, 'Focaliser');
        expect(bloc('imparfaite').textContent).toContain('Majeure');
        expect(fiche.foc_dr).toBe(1);
        lancer(44, 'Focaliser');
        expect(fiche.foc_dr).toBe(8);
        expect(suites()).toContain('prêt, à lancer au prochain Round à NI 0');
        expect(bloc('imparfaite').textContent).toContain('Mineure');
    });

    it('prêt : le Sort part à NI 0, et l’énergie se dépense sur un geste', () => {
        monter({ foc_sort: 'Grande barrière', foc_dr: 8 });
        expect(screen.getByRole('button', { name: 'Lancer le Sort focalisé, NI 0' }).getAttribute('aria-pressed')).toBe('true');
        lancer(72);
        expect(suites()).toContain('Sort lancé : le DR atteint juste le NI 0');
        expect(fiche.foc_dr).toBe(8);
        toucher('Dépenser l’énergie');
        expect(fiche).toMatchObject({ foc_sort: '', foc_dr: 0 });
        expect(suites()).toContain('Énergie focalisée dépensée.');
        expect(screen.queryByRole('button', { name: /\+1 DR/ })).toBeNull();
    });

    it('prêt mais raté : l’énergie se perd, avec une Mineure (C22)', () => {
        monter({ foc_sort: 'Grande barrière', foc_dr: 8 }); lancer(81);
        expect(bloc('imparfaite').textContent).toContain('L’énergie focalisée se libère');
        toucher('Perdre l’énergie');
        expect(fiche.foc_dr).toBe(0);
    });

    it('viser un autre Sort prévient que l’énergie se perdra', () => {
        monter({ foc_sort: 'Grande barrière', foc_dr: 5 }, {}, FOCALISER);
        fireEvent.change(within(bloc('choix-du-sort')).getByRole('combobox'), { target: { value: 's1' } });
        expect(bloc('choix-du-sort').textContent).toContain('Focalisation en cours pour Grande barrière, 5 DR : focaliser Carreau la remplace.');
        lancer(37, 'Focaliser');
        expect(fiche).toMatchObject({ foc_sort: 'Carreau', foc_dr: 2 });
    });
});

describe('au poste : interruption et Contre-sort (C24, C25)', () => {
    const ouvrir = () => { monter({ foc_sort: 'Grande barrière', foc_dr: 5 }, {}, FOCALISER); toucher('Interrompu…'); };
    const carte = () => screen.getByRole('region', { name: 'Focalisation interrompue' });

    it('Calme Difficile raté : une Mineure à tirer, l’énergie perdue sur un geste', async () => {
        ouvrir();
        expect(carte().textContent).toContain('Calme Difficile, 30 à ne pas dépasser');
        d100(61); toucher('Tester le Calme');
        expect(fiche.foc_dr).toBe(5);
        toucher('Perdre l’énergie (5 → 0)');
        expect(fiche).toMatchObject({ foc_sort: '', foc_dr: 0 });
        // La Mineure se tire encore, l'énergie déjà partie.
        d100(3); fireEvent.click(within(carte()).getByRole('button', { name: 'Tirer le tableau' }));
        await waitFor(() => expect(carte().querySelector('[data-tirage-warhammer] [role="status"]')).not.toBeNull());
    });

    it('réussi, il ne perd rien', () => {
        ouvrir(); d100(12); toucher('Tester le Calme');
        expect(carte().textContent).toContain('l’énergie tient, 5 DR gardés');
        expect(screen.queryByRole('button', { name: /^Perdre/ })).toBeNull();
    });

    const viser = (champ: string) => {
        fireEvent.change(screen.getByRole('combobox', { name: /Cible, ou auteur/ }), { target: { value: 'pnj:rivale' } });
        const sien = screen.getByRole('combobox', { name: 'Son Test' });
        expect(within(sien).getAllByRole('option').map(o => o.textContent)).toEqual(['— pas de Contre-sort —', 'Langue (Magick) (60)']);
        fireEvent.change(sien, { target: { value: champ } });
    };

    it('la Résistance à la Magie de la cible se propose : − 2 DR', () => {
        monter(); viser(''); lancer(13);
        expect(suites()).toContain('DR +4 après la Résistance à la Magie.');
        expect(suites()).toContain('le DR atteint juste le NI 4');
    });

    it('un Contre-sort l’emporte : dissipé', () => {
        monter(); viser(INCANTER); deuxD10(31); d100(4); fireEvent.click(screen.getByText('Lancer', { exact: true }));
        expect(suites()).toContain('Sort dissipé par le Contre-sort');
        expect(dits().at(-1)).toMatchObject({ titre: 'Sort', totalDisplay: 'Carreau — Sort dissipé par le Contre-sort · DR +4' });
    });

    it('un Sort de la tablette : les deux tableaux se tirent d’ici', () => {
        monter(); toucher('Incantation Imparfaite…');
        expect(screen.getAllByRole('button', { name: 'Tirer le tableau' })).toHaveLength(2);
    });
});

describe('sur la tablette (maquette C, Q3)', () => {
    it('le joueur focalise ; le meneur est prévenu, rien ne se tire ici', () => {
        const envois: { titre: string; totalDisplay: string }[] = [];
        const ecouter = (e: Event) => envois.push((e as CustomEvent).detail);
        window.addEventListener('fiche:resultat', ecouter);
        monter({ foc_sort: 'Grande barrière', foc_dr: 5 }, { joueur: true }, FOCALISER);
        expect(bloc('focalisation').textContent).toContain('Interrompu ? Le meneur vous demandera un Test de Calme.');
        expect(screen.queryByRole('button', { name: /Interrompu|Incantation Imparfaite/ })).toBeNull();
        expect(screen.queryByRole('group', { name: 'Résistance à la Magie' })).toBeNull();
        lancer(77, 'Focaliser');
        expect(fiche.foc_dr).toBe(3);
        expect(bloc('imparfaite').textContent).toContain('Le meneur tire le tableau.');
        expect(within(bloc('imparfaite')).queryByRole('button')).toBeNull();
        expect(envois.at(-1)).toMatchObject({ titre: 'Sort', totalDisplay: 'Grande barrière — Focalisation 5 → 3 / 8 · Incantation Imparfaite Majeure à tirer' });
        window.removeEventListener('fiche:resultat', ecouter);
    });
});
