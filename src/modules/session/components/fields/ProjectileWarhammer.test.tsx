import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import critiquesDuBras from '../../../../../databases/tables/Warhammer/critiques_bras.json';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useJournalStore } from '../../../journal/useJournalStore';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { GameDriver } from '../../../../types/drivers';

/**
 * **T11 — le Projectile magique, du dé à la fiche** (31/12/2026), critères C21 et C35 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`. Konrad : Langue (Magick) 74, Force Mentale 45 ; Carreau, NI 4,
 * Dégâts +4. Le garde : Endurance 35, 1 PA au bras droit. Pages **imprimées** (PDF = imprimée + 2).
 */
const nombre = (id: string, label: string, plus = {}) => ({ id, label, type: 'number', ...plus });
const FICHE = { id: 'tpl-wh', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [nombre('cc', 'Capacité de Combat'), nombre('ag', 'Agilité')] },
    { id: 'competences', label: 'Compétences', fields: [nombre('esquive', 'Esquive'), nombre('melee', 'Corps à corps (Base)'),
        nombre('libre_1', 'Ligne 1', { libelleSur: 'libre_1_nom' }), nombre('libre_2', 'Ligne 2', { libelleSur: 'libre_2_nom' })] },
    { id: 'noms', label: 'Noms', fields: [{ id: 'libre_1_nom', label: 'Nom 1', type: 'text' }, { id: 'libre_2_nom', label: 'Nom 2', type: 'text' }] },
] } as unknown as SheetTemplate;
const PILOTE = {
    id: 'wh', name: 'Warhammer', templateId: 'tpl-wh', version: '1', dice: { defaultDice: '1d100', logic: 'count-success', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }], reserve: { base: 1, max: 1, faces: 100 },
        warhammer: {
            caracteristiques: ['cc', 'ag', 'int', 'fm'], saisie: 'augmentations', competences: { esquive: { caracteristique: 'ag' }, melee: { caracteristique: 'cc' } },
            lignes: { libre_1: { nom: 'libre_1_nom' }, libre_2: { nom: 'libre_2_nom' } }, codes: { CC: 'cc', Ag: 'ag', Int: 'int', FM: 'fm' },
            combat: { corpsACorps: ['melee'], avantage: ['esquive'] }, reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' },
            sorts: [{ nom: 's1', ni: 's1_ni', portee: 's1_portee', effets: 's1_effets' }], magie: { focalisation: { sort: 'foc_sort', dr: 'foc_dr' } },
        },
    },
    combat: {
        defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true, max: 'pb_max' }],
        blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f', silhouette: 'sil', armures: { brasDroit: 'pa_bras' } },
    },
} as unknown as GameDriver;
const KONRAD = {
    cc: 30, ag: 30, int: 49, fm: 45, e: 30, melee: 0, libre_1: 25, libre_1_nom: 'Langue (Magick)', ch: 1, de: 2, dt: 1, re: 2, pb: 12, pb_max: 12,
    s1: 'Carreau', s1_ni: 4, s1_portee: '45 mètres', s1_effets: 'Projectile magique, Dégâts +4',
};
const GARDE = { cc: 35, ag: 30, melee: 5, esquive: 0, e: 35, f: 30, pb: 11, pb_max: 11, pa_bras: 1 };

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (de: number) => file.push((de - 1) / 100 + 0.001);
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState(), journal: useJournalStore.getState() };
const loadTable = vi.fn((_u: string, table: string) => Promise.resolve(table === 'critiques_bras' ? critiquesDuBras : null));
const combat = () => useCombatStore.getState();
const un = (nom: string) => combat().combatants.find(c => c.name === nom)!;
const avantage = (nom: string) => un(nom).warhammer?.avantage ?? 0;
const pb = (id: string) => (useSessionOSStore.getState().entities.find(e => e.id === id)!.sheetData as Record<string, unknown>).pb;
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`);
const toucher = (nom: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nom }));
const choisir = (nom: string | RegExp, value: string) => fireEvent.change(screen.getByRole('combobox', { name: nom }), { target: { value } });
const cle = (nom: string) => `combat:${un(nom).id}`;
const dits = () => consigner.mock.calls.map(c => c[0] as { titre: string; totalDisplay: string });

beforeEach(() => {
    file.length = 0; consigner.mockClear();
    (window as unknown as { appBridge?: unknown }).appBridge = { tables: { loadTable } };
    const pnj = (id: string, name: string) => ({ id, type: 'npc', name, campaignId: 'camp', hp: 11, maxHp: 11, status: 'alive', sheetData: GARDE });
    useSessionOSStore.setState({
        customGameDrivers: [PILOTE], customSheetTemplates: [FICHE], campaigns: [{ id: 'camp', system: 'wh' }], activeCampaignId: 'camp', scenes: [], sessions: [],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'pj', name: 'Konrad', campaignId: 'camp', hp: 12, maxHp: 12, sheetData: KONRAD }] }],
        entities: [pnj('g', 'Garde'), pnj('s', 'Sergent')],
    } as never);
    useJournalStore.setState({ addEvent: vi.fn() } as never);
    combat().reset();
    combat().addCombatant({ init: 3, statuses: [], faction: 'player', name: 'Konrad', isPlayer: true, sourcePlayerId: 'pj', hp: 12, hpMax: 12 } as never);
    combat().addCombatant({ init: 2, statuses: [], faction: 'enemy', name: 'Garde', isPlayer: false, sourceEntityId: 'g', hp: 11, hpMax: 11 } as never);
    combat().addCombatant({ init: 1, statuses: [], faction: 'enemy', name: 'Sergent', isPlayer: false, sourceEntityId: 's', hp: 11, hpMax: 11 } as never);
    // Après les combattants : leur identifiant se tire au hasard, un dé fixe leur donnerait le même.
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
});
afterEach(() => {
    cleanup(); hasard.mockRestore(); delete (window as unknown as { appBridge?: unknown }).appBridge;
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true); useJournalStore.setState(depart.journal, true);
});

const monter = (maj: Record<string, unknown> = {}, joueur = false) => {
    render(<PanneauDeJet descripteur={PILOTE.jet!} dice={PILOTE.dice} template={FICHE} valeurs={{ ...KONRAD, ...maj }} personnageId="pj" nomDuPersonnage="Konrad"
        ecrireSurLaFiche={() => {}} {...(joueur ? { pourLesJoueurs: true } : {})} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'libre_1' } });
};
const viserAvant = (nom: string) => choisir(/Cible, ou auteur/, cle(nom));
const lancer = (de: number) => { deuxD10(de); fireEvent.click(screen.getByText('Lancer', { exact: true })); };

describe('le Projectile magique (C21)', () => {
    it('13 se lit 31, bras droit : 4 + 4 + 6 = 14, moins 3 et 1 ; rien ne s’écrit avant « Porter le coup »', () => {
        combat().reglerLAvantage(un('Garde').id, 1);
        monter(); viserAvant('Garde'); lancer(13);
        expect(bloc('zone-warhammer')!.textContent).toBe('Bras droit');
        expect(bloc('projectile-warhammer')!.textContent).toContain('13 se lit 31');
        expect(bloc('calcul-warhammer')!.textContent).toBe('Carreau4Bonus de Force Mentale de Konrad+ 4DR du Sort+ 6Dégâts14Bonus d’Endurance de Garde− 3Armure, bras droit− 1Points de Blessure perdus10');
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 1');
        expect(bloc('avantage-warhammer')!.textContent).toContain('Konrad 0 → 1 · Garde 1 → 0');
        expect([pb('g'), avantage('Konrad'), avantage('Garde')]).toEqual([11, 0, 1]);
        expect(screen.getByRole('button', { name: /\+1 DR/ })).toBeTruthy();

        toucher('Porter le coup');
        expect([pb('g'), un('Garde').hp, avantage('Konrad'), avantage('Garde')]).toEqual([1, 1, 1, 0]);
        // Le bilan reste celui du coup, et le Test ne bouge plus.
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 1');
        expect(screen.queryByRole('button', { name: /\+1 DR/ })).toBeNull();
    });

    it('une explosion touche une autre cible, sans second Avantage pour le même Sort', () => {
        monter(); viserAvant('Garde'); lancer(13);
        toucher('Porter le coup'); toucher('Toucher une autre cible');
        expect(bloc('projectile-warhammer')!.textContent).toContain('14 Dégâts avant l’Endurance et l’armure');
        choisir('Cible du Sort', cle('Sergent')); toucher('Porter le coup');
        expect([pb('g'), pb('s'), avantage('Konrad')]).toEqual([1, 1, 1]);
        expect(bloc('avantage-warhammer')).toBeNull();
    });

    it('la cible se choisit après le jet ; zone, PA et Endurance se corrigent', () => {
        monter(); lancer(13);
        expect(screen.queryByRole('button', { name: 'Porter le coup' })).toBeNull();
        choisir('Cible du Sort', cle('Garde'));
        toucher('PA ignorés : plus');
        expect(bloc('calcul-warhammer')!.textContent).toContain('Armure, bras droit (1 PA, dont 1 sans effet)0');
        fireEvent.click(screen.getByRole('checkbox', { name: /Endurance/ }));
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 0');
        choisir('Changer la zone', 'corps');
        expect(bloc('zone-warhammer')!.textContent).toBe('Corps');
    });

    it('« ignore les PA » se propose ; sans nombre, David saisit les Dégâts', () => {
        monter({ s1_effets: 'Projectile magique, Dégâts égaux au Bonus de Force Mentale, ignore les PA' }); viserAvant('Garde'); lancer(13);
        expect((screen.getByRole('button', { name: 'Porter le coup' }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.change(screen.getByRole('spinbutton', { name: 'Dégâts du Sort' }), { target: { value: '0' } });
        expect(bloc('calcul-warhammer')!.textContent).toContain('Dégâts10Bonus d’Endurance de Garde− 3Armure, bras droit (1 PA, dont 1 sans effet)0Points de Blessure perdus7');
    });

    it('un Sort qui ne part pas n’a pas de Dégâts ; un Sort sans Dégâts les offre sur un geste', () => {
        monter(); lancer(51);
        expect(bloc('projectile-warhammer')).toBeNull();
        cleanup();
        monter({ s1_effets: 'Assourdit la cible' }); viserAvant('Garde'); lancer(13);
        expect(bloc('projectile-warhammer')).toBeNull();
        toucher('Ce Sort inflige des Dégâts…');
        expect(bloc('projectile-warhammer')).not.toBeNull();
    });

    it('l’Incantation Critique inflige aussi une Blessure critique, à la zone du Sort (p. 234)', async () => {
        monter({ s1_ni: 2 }); viserAvant('Garde'); lancer(33);
        expect(bloc('projectile-warhammer')!.textContent).not.toContain('Blessure critique');
        toucher(/^Blessure critique/);
        d100(5); toucher('Tirer la Blessure critique');
        await waitFor(() => expect(loadTable).toHaveBeenCalledWith('Warhammer', 'critiques_bras'));
        await waitFor(() => expect(dits().at(-1)).toMatchObject({ titre: 'Incantation Critique' }));
        // Le coup porté, l'effet choisi ne change plus.
        toucher('Porter le coup');
        expect((screen.getByRole('button', { name: /^Puissance totale/ }) as HTMLButtonElement).disabled).toBe(true);
    });
});

it('un Sort suit la silhouette de sa cible, et la quitte avec elle (T12)', () => {
    useSessionOSStore.setState(s => ({ entities: s.entities.map(e => (e.id === 'g' ? { ...e, sheetData: { ...GARDE, sil: 'quadrupède' } } : e)) }) as never);
    monter(); viserAvant('Garde'); lancer(13);
    expect(bloc('zone-warhammer')!.textContent).toBe('Patte avant droite');
    choisir(/^Silhouette/, 'serpent');
    expect(bloc('zone-warhammer')!.textContent).toBe('Corps');
    choisir('Cible du Sort', cle('Sergent'));
    expect(bloc('zone-warhammer')!.textContent).toBe('Bras droit');
});

describe('un Sort de contact (p. 236)', () => {
    const CONTACT = { s1_portee: 'Contact', libre_2: 12, libre_2_nom: 'Corps à corps (Bagarre)' };
    const contact = () => bloc('contact-du-sort')!;

    it('la Bagarre donne la zone, l’Incantation garde le DR', () => {
        monter(CONTACT); viserAvant('Garde'); lancer(13);
        expect(within(contact()).getByRole('combobox', { name: /Test de Konrad/ })).toHaveProperty('value', 'libre_2');
        expect(within(contact()).getByRole('combobox', { name: /Défense de Garde/ })).toHaveProperty('value', 'melee');
        expect(screen.queryByRole('button', { name: 'Porter le coup' })).toBeNull();
        d100(8); d100(71); toucher('Toucher la cible');
        // 08 se lit 80 : jambe gauche ; le DR reste celui de Langue (Magick).
        expect(bloc('zone-warhammer')!.textContent).toBe('Jambe gauche');
        expect(bloc('calcul-warhammer')!.textContent).toContain('DR du Sort+ 6Dégâts14');
        toucher('Porter le coup');
        expect([pb('g'), avantage('Konrad')]).toEqual([0, 1]);
    });

    it('le contact manqué : aucun Dégât, et l’Avantage passe à la cible', () => {
        combat().reglerLAvantage(un('Konrad').id, 1);
        monter(CONTACT); viserAvant('Garde'); lancer(13);
        d100(95); d100(12); toucher('Toucher la cible');
        expect(bloc('projectile-warhammer')!.textContent).toContain('le Sort n’inflige aucun Dégât');
        expect(bloc('calcul-warhammer')).toBeNull();
        toucher('Appliquer l’Avantage');
        expect([pb('g'), avantage('Konrad'), avantage('Garde')]).toEqual([11, 0, 1]);
    });

    it('sans ligne Bagarre, la Capacité de Combat ; déjà touché sans dé, la zone se choisit', () => {
        monter({ s1_portee: 'Toucher' }); viserAvant('Garde'); lancer(13);
        expect(within(contact()).getByRole('combobox', { name: /Test de Konrad/ })).toHaveProperty('value', 'cc');
        toucher('Déjà touché');
        expect(bloc('zone-warhammer')!.textContent).toBe('Zone à choisir');
        expect((screen.getByRole('button', { name: 'Porter le coup' }) as HTMLButtonElement).disabled).toBe(true);
        choisir('Changer la zone', 'brasDroit');
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 1');
    });
});

it('sur la tablette : les Dégâts et la zone, jamais la cible ni « Porter le coup »', () => {
    monter({}, true); lancer(13);
    expect(bloc('projectile-du-joueur')!.textContent).toContain('14 Dégâts, bras droit (31), avant l’Endurance et l’armure de la cible');
    expect(bloc('projectile-warhammer')).toBeNull();
    expect(document.body.textContent).not.toContain('Garde');
});
