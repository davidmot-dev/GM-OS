import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import { JetDuCombattant } from '../../../combat/components/JetDuCombattant';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';
import { useJournalStore } from '../../../journal/useJournalStore';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { GameDriver } from '../../../../types/drivers';

/**
 * **T6 — « Porter le coup » et l'Avantage, du dé à la fiche** (30/12/2026). Critères C10, C11, C14 à C16,
 * C18 et C22 de `2026-12-30-warhammer-jet-et-combat.md`. Le cas de la maquette C : Salundra 23 contre
 * 55, le garde 61 contre 40, épée + BF + 4, bras droit.
 */
const nombre = (id: string, label: string) => ({ id, label, type: 'number' });
const FICHE = { id: 'tpl-wh', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [nombre('ag', 'Agilité'), nombre('cc', 'Capacité de Combat'), nombre('ct', 'Capacité de Tir')] },
    { id: 'competences', label: 'Compétences', fields: [nombre('esquive', 'Esquive'), nombre('melee', 'Corps à corps'), nombre('arc', 'Projectiles')] },
    { id: 'combat', label: 'Combat', fields: [nombre('e', 'Endurance'), nombre('f', 'Force'), nombre('pb', 'Points de Blessure'), nombre('pa_bras', 'PA'), nombre('arme', 'Arme'), nombre('degats', 'Dégâts'), nombre('atouts', 'Atouts'), nombre('arme2', 'Arme 2'), nombre('degats2', 'Dégâts 2'), nombre('atouts2', 'Atouts 2')] },
] } as unknown as SheetTemplate;
const PILOTE = {
    id: 'wh', name: 'Warhammer', templateId: 'tpl-wh', version: '1', dice: { defaultDice: '1d100', logic: 'count-success', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
        reserve: { base: 1, max: 1, faces: 100 },
        warhammer: {
            caracteristiques: ['ag', 'cc', 'ct'], saisie: 'augmentations',
            competences: { esquive: { caracteristique: 'ag' }, melee: { caracteristique: 'cc' }, arc: { caracteristique: 'ct' } },
            combat: { corpsACorps: ['melee'], projectiles: ['arc'], avantage: ['esquive'] },
        },
    },
    combat: {
        defaultHealthType: 'hp', statsToTrack: [{ fieldId: 'pb', label: 'Points de Blessure', isMainHP: true, max: 'pb_max' }],
        blessuresWarhammer: { mecanique: 'warhammer', endurance: 'e', force: 'f', silhouette: 'sil', armures: { brasDroit: 'pa_bras' }, armes: [{ nom: 'arme', degats: 'degats', atouts: 'atouts' }, { nom: 'arme2', degats: 'degats2', atouts: 'atouts2' }] },
    },
} as unknown as GameDriver;
const SALUNDRA = { ag: 30, cc: 45, ct: 40, melee: 10, arc: 10, e: 32, f: 35, pb: 12, pb_max: 12, arme: 'Épée', degats: '+BF +4' };
const GARDE = { ag: 30, cc: 35, ct: 25, melee: 5, e: 35, f: 30, pb: 11, pb_max: 11, pa_bras: 1, arme: 'Hallebarde', degats: '+BF +4' };

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (de: number) => file.push((de - 1) / 100 + 0.001);

const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState(), journal: useJournalStore.getState() };
const combat = () => useCombatStore.getState();
const un = (nom: string) => combat().combatants.find(c => c.name === nom)!;
const avantage = (nom: string) => un(nom).warhammer?.avantage ?? 0;
const pbDuGarde = () => (useSessionOSStore.getState().entities.find(e => e.id === 'pnj')!.sheetData as Record<string, unknown>).pb;
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`);
const bouton = (name: string) => screen.getByRole('button', { name });
const lancer = () => fireEvent.click(screen.getByText('Lancer', { exact: true }));

beforeEach(() => {
    file.length = 0;
    consigner.mockClear();
    useSessionOSStore.setState({
        customGameDrivers: [PILOTE], customSheetTemplates: [FICHE], campaigns: [{ id: 'camp', system: 'wh' }], activeCampaignId: 'camp', scenes: [], sessions: [],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'pj', name: 'Salundra', campaignId: 'camp', hp: 12, maxHp: 12, sheetData: SALUNDRA }] }],
        entities: [{ id: 'pnj', type: 'npc', name: 'Garde', campaignId: 'camp', hp: 11, maxHp: 11, status: 'alive', sheetData: GARDE }],
    } as never);
    useJournalStore.setState({ addEvent: vi.fn() } as never);
    combat().reset();
    combat().addCombatant({ init: 2, statuses: [], faction: 'player', name: 'Salundra', isPlayer: true, sourcePlayerId: 'pj', hp: 12, hpMax: 12 } as never);
    combat().addCombatant({ init: 1, statuses: [], faction: 'enemy', name: 'Garde', isPlayer: false, sourceEntityId: 'pnj', hp: 11, hpMax: 11 } as never);
    // Après les combattants : leur identifiant se tire au hasard, un dé fixe leur donnerait le même.
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
});
afterEach(() => {
    cleanup(); hasard.mockRestore();
    delete (window as { appBridge?: unknown }).appBridge;
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true); useJournalStore.setState(depart.journal, true);
});

const monter = (champ = 'melee', props: Partial<React.ComponentProps<typeof PanneauDeJet>> = {}) => {
    render(<PanneauDeJet descripteur={PILOTE.jet!} dice={PILOTE.dice} template={FICHE} valeurs={SALUNDRA} personnageId="pj" nomDuPersonnage="Salundra" {...props} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: champ } });
};
const viserLeGarde = () => fireEvent.change(screen.getByLabelText(/^(Test opposé à|Cible du tir)$/), { target: { value: `combat:${un('Garde').id}` } });

describe('le coup de la maquette', () => {
    beforeEach(() => { combat().reglerLAvantage(un('Garde').id, 1); });

    it('se compte ligne à ligne, et rien ne s’écrit avant « Porter le coup » (C10, C14)', () => {
        monter(); viserLeGarde();
        // La défense de mêlée du garde est proposée d'office, son Avantage compte : 40 + 10.
        expect(bloc('valeur-adverse')!.textContent).toContain('Garde : 50');
        deuxD10(23); d100(71); lancer();
        expect(bloc('zone-warhammer')!.textContent).toBe('Bras droit');
        expect(bloc('coup-warhammer')!.textContent).toContain('23 se lit 32');
        // 55 : DR +3 ; 71 contre 50 : DR −2 ; DR final 5.
        expect(bloc('calcul-warhammer')!.textContent).toBe('Épée (Bonus de Force 3 + 4)7DR final+ 5Dégâts12Bonus d’Endurance de Garde− 3Armure, bras droit− 1Points de Blessure perdus8');
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 3');
        expect(bloc('avantage-warhammer')!.textContent).toContain('Salundra 0 → 1 · Garde 1 → 0');
        expect([pbDuGarde(), avantage('Salundra'), avantage('Garde')]).toEqual([11, 0, 1]);

        fireEvent.click(bouton('Porter le coup'));
        expect([pbDuGarde(), un('Garde').hp, avantage('Salundra'), avantage('Garde')]).toEqual([3, 3, 1, 0]);
        // Le bilan reste celui du coup, et la défense ne se relance plus.
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 3');
        expect(bloc('avantage-warhammer')!.textContent).toContain('Salundra 0 → 1 · Garde 1 → 0');
        expect(screen.queryByRole('button', { name: 'Relancer sa défense' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Porter le coup' })).toBeNull();
    });

    it('changer la zone change l’armure ; saisir les Dégâts change le compte', () => {
        monter(); viserLeGarde();
        deuxD10(23); d100(71); lancer();
        fireEvent.change(screen.getByLabelText('Changer la zone'), { target: { value: 'corps' } });
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 2');
        fireEvent.change(screen.getByLabelText('Arme'), { target: { value: 'autre' } });
        expect((bouton('Porter le coup') as HTMLButtonElement).disabled).toBe(true);
        fireEvent.change(screen.getByLabelText('Dégâts, Bonus de Force compris'), { target: { value: '0' } });
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 9');
    });

    it('« Ne rien appliquer » n’écrit rien, et se reprend', () => {
        monter(); viserLeGarde();
        deuxD10(23); d100(71); lancer();
        fireEvent.click(bouton('Ne rien appliquer'));
        expect([pbDuGarde(), avantage('Salundra'), avantage('Garde')]).toEqual([11, 0, 1]);
        fireEvent.click(bouton('Revenir au coup'));
        expect(bouton('Porter le coup')).toBeTruthy();
    });

    it('le garde se défend mieux : seul l’Avantage bouge (C16)', () => {
        monter(); viserLeGarde();
        deuxD10(82); d100(12); lancer();
        expect(bloc('calcul-warhammer')).toBeNull();
        fireEvent.click(bouton('Appliquer l’Avantage'));
        expect([pbDuGarde(), avantage('Salundra'), avantage('Garde')]).toEqual([11, 0, 2]);
    });

    it('le dé du joueur se saisit : il n’est pas relancé', () => {
        monter(); viserLeGarde();
        fireEvent.change(screen.getByPlaceholderText('01-00'), { target: { value: '23' } });
        d100(71); lancer();
        expect(bloc('coup-warhammer')!.textContent).toContain('23 se lit 32');
        expect((screen.getAllByPlaceholderText('01-00')[0] as HTMLInputElement).value).toBe('');
    });
});

it('la Chance change le coup tant qu’il n’est pas porté, plus après (T7)', () => {
    const jet = { ...PILOTE.jet!, warhammer: { ...PILOTE.jet!.warhammer!, reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' } } };
    const ecrire = vi.fn();
    monter('melee', { descripteur: jet, valeurs: { ...SALUNDRA, ch: 2 }, ecrireSurLaFiche: ecrire }); viserLeGarde();
    deuxD10(23); d100(71); lancer();
    // 71 contre 40 : DR −3 ; DR final 6, Dégâts 13, − 3 − 1.
    expect(bloc('suite-warhammer')!.textContent).toContain('11 → 2');
    fireEvent.click(bouton('+1 DR (1 Chance)'));
    expect(ecrire).toHaveBeenCalledWith({ ch: 1 });
    expect(bloc('suite-warhammer')!.textContent).toContain('11 → 1');
    fireEvent.click(bouton('Porter le coup'));
    expect(pbDuGarde()).toBe(1);
    expect(bloc('chance-warhammer')).toBeNull();
});

describe('le tir', () => {
    it('est un Test simple : la cible ne se défend pas, et ne perd son Avantage qu’en étant touchée', () => {
        combat().reglerLAvantage(un('Garde').id, 1);
        monter(); viserLeGarde();
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'arc' } });
        expect(bloc('valeur-adverse')!.textContent).toContain('la cible ne se défend pas');
        deuxD10(71); lancer();
        expect(bloc('coup-warhammer')!.textContent).toContain('Attaque manquée');
        expect(screen.queryByRole('button', { name: /Avantage$/ })).toBeNull();
        deuxD10(23); lancer();
        // DR +2 (40 + 10 contre 23 : 5 − 2 = 3) : Dégâts 7 + 3 = 10, − 3 − 1.
        expect(bloc('suite-warhammer')!.textContent).toContain('11 → 5');
        fireEvent.click(bouton('Porter le coup'));
        expect([pbDuGarde(), avantage('Salundra'), avantage('Garde')]).toEqual([5, 1, 0]);
    });
});

describe('les doubles et les tables', () => {
    const tables: string[] = [];
    beforeEach(() => {
        tables.length = 0;
        (window as { appBridge?: unknown }).appBridge = { tables: { loadTable: async (_u: string, t: string) => {
            tables.push(t);
            return { name: t, dice: '1d100', entries: [{ min: 1, max: 40, title: 'Légère', effect: 'Perte : 1' }, { min: 41, max: 100, title: 'Grave', effect: 'Perte : 3' }] };
        } } };
    });

    it('un Critique relance la zone, et tire sur le tableau de cette zone', async () => {
        monter(); viserLeGarde();
        // 44 contre 55 : un double réussi. La zone : 85, jambe gauche ; puis 60 sur la table.
        deuxD10(44); d100(71); d100(85); lancer();
        expect(bloc('zone-warhammer')!.textContent).toBe('Jambe gauche');
        d100(60); fireEvent.click(bouton('Tirer la Blessure critique'));
        await waitFor(() => expect(bloc('tirage-warhammer')!.textContent).toContain('Grave : Perte : 3'));
        expect(tables).toEqual(['critiques_jambe']);
        expect(consigner.mock.calls.at(-1)![0]).toMatchObject({ titre: 'Coup Critique', totalDisplay: '60 · Jambe gauche — Grave — Perte : 3' });
    });

    it('sous 0 : À Terre, et le dé du Critique perd 20 pour un petit dépassement (C11)', async () => {
        useSessionOSStore.getState().updateEntitySheetData('pnj', 'pb', 7);
        monter(); viserLeGarde();
        deuxD10(23); d100(61); lancer();
        // DR 3 contre −2 : 8 points perdus sur 7, un de trop.
        expect(bloc('suite-warhammer')!.textContent).toContain('7 → 0 Points de Blessure — À Terre');
        fireEvent.click(bouton('Porter le coup'));
        expect(un('Garde').statuses.map(s => s.name)).toEqual(['À Terre']);
        d100(50); fireEvent.click(bouton('Tirer la Blessure critique'));
        await waitFor(() => expect(bloc('tirage-warhammer')!.textContent).toContain('50, lu 30 · Bras droit Légère'));
        expect(tables).toEqual(['critiques_bras']);
    });

    it('le garde battu garde son Critique ; une Maladresse tire un Oups !', async () => {
        monter(); viserLeGarde();
        deuxD10(99); d100(33); lancer();
        const titres = [...document.querySelectorAll('[data-tirage-warhammer]')].map(t => t.querySelector('[data-ton]')!.textContent);
        expect(titres).toEqual(['Critique en défense', 'Maladresse']);
        fireEvent.click(bouton('Tirer un Oups !'));
        await waitFor(() => expect(tables).toEqual(['oups']));
    });

    it('sans la table, il le dit et n’invente rien', async () => {
        (window as { appBridge?: unknown }).appBridge = { tables: { loadTable: async () => null } };
        monter(); viserLeGarde();
        deuxD10(44); d100(71); d100(85); lancer();
        const avant = consigner.mock.calls.length;
        fireEvent.click(bouton('Tirer la Blessure critique'));
        await Promise.resolve();
        expect(consigner.mock.calls).toHaveLength(avant);
    });
});

describe('l’Avantage et les États au panneau (C15, C18, C22)', () => {
    const valeur = () => bloc('valeur-warhammer')!.textContent;
    it('l’Avantage du plateau compte au Corps à corps et en Esquive, pas ailleurs ; une saisie tient jusqu’au prochain mouvement', async () => {
        combat().reglerLAvantage(un('Salundra').id, 2);
        monter();
        expect(valeur()).toContain('55 + 20 (Avantage 2) =75');
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'ag' } });
        expect(valeur()).not.toContain('Avantage');
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'esquive' } });
        expect(valeur()).toContain('Avantage 2');
        fireEvent.click(bouton('Avantage : moins'));
        expect(valeur()).toContain('Avantage 1');
        combat().reglerLAvantage(un('Salundra').id, 3);
        await waitFor(() => expect(valeur()).toContain('Avantage 3'));
    });

    it('le pire État compte ; un malus limité attend d’être coché', () => {
        for (const name of ['Exténué', 'À Terre']) combat().addStatus(un('Salundra').id, { name, icon: '', duration: 0 });
        monter();
        expect(valeur()).toContain('55 − 10 (États)');
        fireEvent.click(screen.getByLabelText(/À Terre/));
        expect(valeur()).toContain('55 − 20 (États)');
    });

    it('les États du garde pèsent sur sa défense, et disent ce qu’ils offrent', () => {
        combat().addStatus(un('Garde').id, { name: 'Sonné', icon: '', duration: 0 });
        monter(); viserLeGarde();
        expect(bloc('valeur-adverse')!.textContent).toContain('Garde : 30');
        expect(bloc('etats-adverses')!.textContent).toContain('+1 Avantage au Corps à corps');
    });
});

it('« Attaquer » depuis la carte : la meilleure mêlée, la cible en défense, son dé attend David (Q4)', () => {
    render(<JetDuCombattant combattant={un('Garde')} driver={PILOTE} gabarit={FICHE} valeurs={GARDE} cible={un('Salundra')} auPremierPlan />);
    expect((screen.getAllByRole('combobox')[0] as HTMLSelectElement).value).toBe('melee');
    expect(bloc('valeur-adverse')!.textContent).toContain('Salundra : 55');
    deuxD10(12); lancer();
    expect(bloc('coup-warhammer')).toBeNull();
    fireEvent.click(bouton('Saisir le dé'));
    fireEvent.change(screen.getByLabelText('Dé de Salundra'), { target: { value: '71' } });
    fireEvent.click(bouton('Poser'));
    // Hallebarde 3 + 4, DR 3 − (−2) = 5 : 12, − 3 d'Endurance, sans armure.
    expect(bloc('suite-warhammer')!.textContent).toContain('Salundra : 12 → 3');
    fireEvent.click(bouton('Porter le coup'));
    expect(un('Salundra').hp).toBe(3);
    expect(avantage('Garde')).toBe(1);
});

describe('les Atouts et Défauts d’arme (T8)', () => {
    const avec = (atouts: string, plus: Record<string, unknown> = {}) => ({ valeurs: { ...SALUNDRA, atouts, ...plus } });
    const armer = (atouts: string) => useSessionOSStore.getState().updateEntitySheetData('pnj', 'atouts', atouts);

    it('sans Atout sur la fiche, le panneau ne demande rien', () => {
        monter(); viserLeGarde();
        expect(bloc('arme-warhammer')).toBeNull();
    });

    it('Précise compte avant le jet ; une autre arme choisie, elle s’en va', () => {
        monter('melee', avec('Précise', { arme2: 'Dague', degats2: '+BF +2' }));
        expect(bloc('valeur-warhammer')!.textContent).toContain('55 + 10 (Épée, Précise) =65');
        fireEvent.change(screen.getByLabelText('Arme du Test'), { target: { value: 'Dague' } });
        expect(bloc('valeur-warhammer')!.textContent).toContain('55à ne pas dépasser');
    });

    it('Défensive pare mieux : le garde gagne 1 DR', () => {
        armer('Défensive');
        monter(); viserLeGarde();
        expect(screen.getByLabelText('Son arme')).toBeTruthy();
        // 23 : DR 3 ; 71 contre 40 : DR −3, + 1 par l'arme ; DR final 5.
        deuxD10(23); d100(71); lancer();
        expect(bloc('dr-de-l-arme')!.textContent).toBe('dont +1 par l’arme, Hallebarde');
        expect(bloc('issue-warhammer')!.textContent).toContain('DR final 5');
    });

    it('Dévastatrice, Percutante et Perforante se lisent ligne à ligne, et le compte s’écrit', () => {
        monter('melee', avec('Dévastatrice, Percutante, Perforante, Taille')); viserLeGarde();
        // 28 : DR 3 ; 41 contre 40 : DR 0 ; DR final 3, l'unité 8 le remplace, et s'ajoute.
        deuxD10(28); d100(41); lancer();
        const calcul = bloc('calcul-warhammer')!.textContent!;
        expect(calcul).toContain('Dévastatrice : l’unité du dé, plus haute que le DR 3+ 8');
        expect(calcul).toContain('Percutante : l’unité du dé+ 8Dégâts23');
        expect(calcul).toContain('À appliquer à la main : Taille');
        // 28 se lit 82 : jambe gauche, sans armure.
        fireEvent.change(screen.getByLabelText('Changer la zone'), { target: { value: 'brasDroit' } });
        expect(bloc('calcul-warhammer')!.textContent).toContain('Armure, bras droit (1 PA, Perforante)0Points');
        fireEvent.click(bouton('Porter le coup'));
        expect(pbDuGarde()).toBe(0);
    });

    it('Épuisante attend la Charge', () => {
        monter('melee', avec('Percutante, Épuisante')); viserLeGarde();
        deuxD10(23); d100(71); lancer();
        expect(bloc('calcul-warhammer')!.textContent).not.toContain('Percutante');
        fireEvent.click(screen.getByLabelText(/a Chargé ce Tour/));
        expect(bloc('calcul-warhammer')!.textContent).toContain('Percutante : l’unité du dé+ 3');
    });

    it('Empaleuse choisie après coup fait naître le Critique, sur un nouveau dé de zone', () => {
        monter('melee', avec('', { arme2: 'Lance', degats2: '+BF +4', atouts2: 'Empaleuse' })); viserLeGarde();
        deuxD10(30); d100(71); lancer();
        expect(bloc('tirage-warhammer')).toBeNull();
        d100(85); fireEvent.change(screen.getByLabelText('Arme'), { target: { value: '1' } });
        expect(bloc('zone-warhammer')!.textContent).toBe('Jambe gauche');
        expect(bloc('tirage-warhammer')!.textContent).toContain('Coup Critique');
    });

    it('l’arme corrigée peut faire perdre l’attaque, et se corrige encore', () => {
        monter('melee', avec('', { arme2: 'Fléau', degats2: '+BF +5', atouts2: 'Imprécise' })); viserLeGarde();
        // 23 : DR 3 ; 12 contre 40 : DR 3 ; à égalité, 55 bat 40. Imprécise : 2 contre 3.
        deuxD10(23); d100(12); lancer();
        fireEvent.change(screen.getByLabelText('Arme'), { target: { value: '1' } });
        expect(bloc('issue-warhammer')!.textContent).toContain('Garde l\'emporte');
        expect(consigner.mock.calls.at(-1)![0]).toMatchObject({ titre: 'Test opposé' });
        fireEvent.change(screen.getByLabelText('Arme'), { target: { value: '0' } });
        expect(bloc('issue-warhammer')!.textContent).toContain('Salundra l\'emporte');
    });

    it('à mains nues, l’armure double et le coup peut ne rien retirer', () => {
        useSessionOSStore.getState().updateEntitySheetData('pnj', 'pa_bras', 4);
        monter(); viserLeGarde();
        deuxD10(23); d100(71); lancer();
        fireEvent.change(screen.getByLabelText('Arme'), { target: { value: '1' } });
        // Dégâts 3 + 6 = 9, − 3 − 8.
        expect(bloc('calcul-warhammer')!.textContent).toContain('Armure, bras droit (4 PA, Inoffensive)− 8Points de Blessure perdus0');
        fireEvent.click(bouton('Porter le coup'));
        expect([pbDuGarde(), avantage('Salundra')]).toEqual([11, 1]);
        expect(screen.getByText('Le coup ne blesse pas.')).toBeTruthy();
    });

    it('sans Augmentation, les Atouts sont perdus, et la case le dit', () => {
        monter('melee', avec('Précise', { melee: 0 }));
        expect((screen.getByLabelText(/Aucune Augmentation/) as HTMLInputElement).checked).toBe(true);
        expect(bloc('valeur-warhammer')!.textContent).toContain('45à ne pas dépasser');
        fireEvent.click(screen.getByLabelText(/Aucune Augmentation/));
        expect(bloc('valeur-warhammer')!.textContent).toContain('45 + 10 (Épée, Précise) =55');
    });

    it('la tablette choisit l’arme du personnage, et rien de l’adversaire', () => {
        monter('melee', { ...avec('Précise'), pourLesJoueurs: true });
        expect(bloc('valeur-warhammer')!.textContent).toContain('=65');
        expect(screen.queryByLabelText('Son arme')).toBeNull();
    });
});

it('la tablette ne porte aucun coup', () => {
    monter('melee', { pourLesJoueurs: true });
    deuxD10(23); lancer();
    expect(bloc('coup-warhammer')).toBeNull();
    expect(screen.queryByText('Dé déjà lancé')).toBeNull();
});

describe('la silhouette d’une créature (T12, C33, C34)', () => {
    const enCreature = (silhouette: string) => useSessionOSStore.setState(s => ({ entities: s.entities.map(e => ({ ...e, sheetData: { ...GARDE, sil: silhouette } })) }) as never);
    const zone = () => bloc('zone-warhammer')!.textContent;
    const silhouette = () => screen.getByRole('combobox', { name: /^Silhouette/ }) as HTMLSelectElement;

    it('l’aile droite d’un oiseau : l’armure du bras, son nom partout, le Tableau des bras', async () => {
        const loadTable = vi.fn(() => Promise.resolve(null));
        (window as unknown as { appBridge?: unknown }).appBridge = { tables: { loadTable } };
        enCreature('Oiseau'); monter(); viserLeGarde();
        // 44 contre 55 : un double réussi ; le nouveau dé, 32, est l'aile droite.
        deuxD10(44); d100(71); d100(32); lancer();
        expect([zone(), silhouette().value]).toEqual(['Aile droite', 'oiseau']);
        expect(bloc('calcul-warhammer')!.textContent).toContain('Armure, aile droite− 1');
        d100(5); fireEvent.click(bouton('Tirer la Blessure critique'));
        await waitFor(() => expect(loadTable).toHaveBeenCalledWith('Warhammer', 'critiques_bras'));
        expect(screen.getByRole('img', { name: 'Zone touchée : Aile droite' })).toBeTruthy();
    });

    it('un serpent n’a que deux zones ; David change de silhouette, la zone choisie s’oublie', () => {
        enCreature('serpent'); monter(); viserLeGarde();
        deuxD10(23); d100(71); lancer();
        const zones = () => [...(screen.getByLabelText('Changer la zone') as HTMLSelectElement).options].map(o => o.text);
        expect([zone(), ...zones()]).toEqual(['Corps', 'Tête', 'Corps']);
        fireEvent.change(screen.getByLabelText('Changer la zone'), { target: { value: 'tete' } });
        fireEvent.change(silhouette(), { target: { value: 'araignee' } });
        expect([zone(), ...zones()]).toEqual(['Pattes', 'Tête', 'Pattes', 'Abdomen']);
        fireEvent.click(bouton('Porter le coup'));
        // 13 Dégâts, 3 d'Endurance, aucune armure aux pattes : 10 perdus sur 11 (9 au bras droit).
        expect(pbDuGarde()).toBe(1);
        expect(silhouette().disabled).toBe(true);
        // La fiche, elle, n'a pas changé : le choix ne vaut que pour ce coup (C35).
        expect(useSessionOSStore.getState().entities[0].sheetData).toMatchObject({ sil: 'serpent' });
    });

    it('un mot inconnu se lit humanoïde, et se dit', () => {
        enCreature('dragon'); monter(); viserLeGarde();
        deuxD10(23); d100(71); lancer();
        expect([zone(), silhouette().value]).toEqual(['Bras droit', 'humanoide']);
        expect(document.body.textContent).toContain('La fiche dit « dragon »');
    });

    it('le Critique d’un défenseur touche l’attaquant dans sa propre silhouette', async () => {
        const loadTable = vi.fn(() => Promise.resolve(null));
        (window as unknown as { appBridge?: unknown }).appBridge = { tables: { loadTable } };
        monter('melee', { valeurs: { ...SALUNDRA, sil: 'araignée' } }); viserLeGarde();
        deuxD10(23); d100(33); lancer();
        // 50 se lit tel quel : les pattes, donc le Tableau des jambes.
        d100(50); d100(12); fireEvent.click(bouton('Tirer la Blessure critique'));
        await waitFor(() => expect(loadTable).toHaveBeenCalledWith('Warhammer', 'critiques_jambe'));
    });
});
