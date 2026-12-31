import { useEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const consigner = vi.fn();
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: (...a: unknown[]) => consigner(...a) }));

import PanneauDeJet from './PanneauDeJet';
import physique from '../../../../../databases/tables/Warhammer/corruption_physique.json';
import mentale from '../../../../../databases/tables/Warhammer/corruption_mentale.json';
import { adversairesDeWarhammer } from './adversairesDeWarhammer';
import type { DescripteurDeJet } from '../../../dice/DescripteurDeJet';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';
import type { DiceConfig } from '../../../../types/drivers';
import { useCombatStore } from '../../../combat/useCombatStore';
import { useSessionOSStore } from '../../useSessionOSStore';

/**
 * **T4 — la carte Corruption et le Sombre Pacte** (31/12/2026), critères C2, C5 à C9, C35 et C36 de
 * `2026-12-31-warhammer-magie-prieres-corruption.md`. Greta est celle des maquettes : Résistance 40, Calme 47,
 * 7 points pour un seuil de 7 (4 + 3).
 */
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal', seuil: [{ id: 'test', label: 'Test', sectionId: 'competences' }], reserve: { base: 1, max: 1, faces: 100 },
    warhammer: {
        caracteristiques: ['cc', 'e', 'fm'], saisie: 'augmentations',
        competences: { melee: { caracteristique: 'cc' }, resistance: { caracteristique: 'e' }, calme: { caracteristique: 'fm' } }, combat: { corpsACorps: ['melee'] },
        reserves: { chance: 'ch', destin: 'de', determination: 'dt', resilience: 're' },
        codes: { E: 'e', FM: 'fm' }, talents: [{ nom: 'talent_1', niveau: 'talent_1_niveau' }],
        corruption: { points: 'corr', mutation: 'mutation', race: 'race', resistance: 'resistance', calme: 'calme' },
    },
};
const DICE = { defaultDice: '1d100', logic: 'count-success', engine: 'standard' } as unknown as DiceConfig;
const FICHE = { id: 't', name: 'Warhammer', emoji: '🐀', sections: [
    { id: 'competences', label: 'Compétences', fields: [{ id: 'melee', label: 'Corps à corps', type: 'number' }] },
] } as unknown as SheetTemplate;
const GRETA = { cc: 45, melee: 10, e: 35, resistance: 5, fm: 42, calme: 5, race: 'Humaine', corr: 7, mutation: '', ch: 0, de: 2, dt: 1, re: 2 };

const file: number[] = [];
let hasard: ReturnType<typeof vi.spyOn>;
const deuxD10 = (de: number) => file.push(Math.floor((de % 100) / 10) / 10 + 0.001, (de % 10) / 10 + 0.001);
const d100 = (...des: number[]) => des.forEach(de => file.push((de - 1) / 100 + 0.001));
const depart = { session: useSessionOSStore.getState(), combat: useCombatStore.getState() };
const loadTable = vi.fn((_u: string, table: string) => Promise.resolve(({ corruption_physique: physique, corruption_mentale: mentale } as Record<string, unknown>)[table] ?? null));
beforeEach(() => {
    file.length = 0; consigner.mockClear(); loadTable.mockClear(); localStorage.clear();
    (window as unknown as { appBridge?: unknown }).appBridge = { tables: { loadTable } };
    useSessionOSStore.setState({
        activeCampaignId: 'camp', entities: [{ id: 'garde', type: 'npc', name: 'Garde', campaignId: 'camp', sheetData: { ...GRETA, cc: 35 } }],
        players: [{ id: 'j', realName: 'J', characters: [{ id: 'greta', name: 'Greta', campaignId: 'camp', sheetData: GRETA },
            { id: 'molli', name: 'Molli', campaignId: 'camp', sheetData: { ...GRETA, corr: 2 } }] }],
    } as never);
    useCombatStore.setState({ combatants: [] } as never);
    hasard = vi.spyOn(Math, 'random').mockImplementation(() => file.shift() ?? 0.5);
});
afterEach(() => {
    cleanup(); hasard.mockRestore(); delete (window as unknown as { appBridge?: unknown }).appBridge;
    useSessionOSStore.setState(depart.session, true); useCombatStore.setState(depart.combat, true);
});

let fiche: Record<string, unknown>;
const Vivante: React.FC<{ depart: Record<string, unknown>; joueur?: boolean; jet?: DescripteurDeJet; qui?: string; demandeId?: string }> = ({ depart: d, joueur, jet = JET, qui = 'greta', demandeId }) => {
    const [valeurs, setValeurs] = useState(d);
    useEffect(() => { fiche = valeurs; }, [valeurs]);
    return <PanneauDeJet descripteur={jet} dice={DICE} template={FICHE} valeurs={valeurs} personnageId={qui} nomDuPersonnage="Greta Holz"
        ecrireSurLaFiche={maj => setValeurs(v => ({ ...v, ...maj }))} {...(joueur ? { pourLesJoueurs: true } : {})} {...(demandeId ? { demandeId } : {})} />;
};
const monter = (maj: Record<string, unknown> = {}, props: Partial<React.ComponentProps<typeof Vivante>> = {}) => {
    render(<Vivante depart={{ ...GRETA, ...maj }} {...props} />);
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'melee' } });
};
const bloc = (attribut: string) => document.querySelector<HTMLElement>(`[data-${attribut}]`)!;
const carte = () => bloc('corruption-warhammer');
const texte = (attribut: string) => bloc(attribut).textContent;
const bouton = (nom: string | RegExp, ou: HTMLElement = carte()) => within(ou).queryByRole('button', { name: nom });
const toucher = (nom: string | RegExp, ou?: HTMLElement) => fireEvent.click(bouton(nom, ou)!);
const lancer = () => fireEvent.click(screen.getByText('Lancer', { exact: true }));
const faites = () => [...carte().querySelectorAll('[data-etapes-faites] li')].map(l => l.textContent);
const dits = () => consigner.mock.calls.map(c => c[0] as { titre: string; totalDisplay: string });

describe('l’exposition (C2, C35)', () => {
    it('la maquette A, du premier dé à l’inscription', async () => {
        monter();
        expect(texte('corruption-warhammer')).toContain('Bonus de Force Mentale 4 + Bonus d’Endurance 3');
        expect(texte('corruption-warhammer')).toContain('Au seuil : le prochain point demandera un Test');
        expect(bouton('Résistance 40')).not.toBeNull(); expect(bouton('Calme 47')).not.toBeNull();

        toucher(/^Modérée/); d100(38); toucher('Lancer le Test');
        expect(texte('points-gagnes')).toBe('1 point de Corruption : 7 → 8');
        expect(fiche.corr).toBe(7);
        toucher('Inscrire 1 point');
        expect(fiche.corr).toBe(8);
        expect(faites()).toEqual(['✓1 Exposition Modérée, Résistance — 38 contre 40, DR +1 : 1 point, 7 → 8']);

        d100(72); toucher('Lancer le Test');
        expect(texte('etape-ouverte')).toContain('DR −3, Échec');
        toucher('Passer à la mutation');
        expect(faites()[1]).toBe('✕2 Au-dessus du seuil : Résistance — 72 contre 40, DR −3 : échec');

        d100(34, 33); toucher('Tirer la mutation');
        await waitFor(() => expect(bloc('mutation-tiree')).not.toBeNull());
        const { title } = physique.entries.find(e => e.min <= 33 && 33 <= e.max)!;
        expect(texte('mutation-tiree')).toContain(title);
        expect(texte('etape-ouverte')).toContain('Humaine : 01-50, le corps');
        expect(texte('perte')).toBe('Points de Corruption 8 − 4 = 4');
        // Tirer ne change rien : la fiche attend le geste.
        expect(fiche).toMatchObject({ corr: 8, mutation: '' });
        toucher('Inscrire sur la fiche');
        expect(fiche).toEqual({ ...GRETA, corr: 4, mutation: `Corps · ${title}` });
        expect(texte('compte-des-mutations')).toBe('Corps 1 / 3 · Esprit 0 / 4');
        expect(faites()).toHaveLength(3);
        expect(dits().map(d => d.titre)).toEqual(['Exposition Modérée', 'Corruption', 'Contenir la Corruption', 'Mutation', 'Mutation inscrite']);
    });

    it('au Calme, avec le dé du joueur et son DR déjà payé : rien à inscrire', () => {
        monter({ ch: 1 });
        toucher(/^Modérée/); toucher('Calme 47');
        fireEvent.change(within(carte()).getByPlaceholderText('01-00'), { target: { value: '31' } });
        toucher('DR de Chance : plus'); toucher('Lancer le Test');
        expect(texte('etape-ouverte')).toContain('Calme, contre 47 : DR +2');
        expect(texte('points-gagnes')).toBe('Aucun Point de Corruption.');
        toucher('Continuer');
        expect(fiche).toEqual({ ...GRETA, ch: 1 });
        expect(bloc('etape-ouverte')).toBeNull();
    });

    it('la Chance change le compte avant l’inscription, une relance par Test', () => {
        monter({ ch: 2 });
        toucher(/^Modérée/); d100(71); toucher('Lancer le Test');
        expect(texte('points-gagnes')).toContain('7 → 9');
        d100(38); toucher('Relancer (1 Chance)');
        expect(texte('points-gagnes')).toContain('7 → 8');
        toucher('+1 DR (1 Chance)');
        expect(texte('points-gagnes')).toBe('Aucun Point de Corruption.');
        expect(fiche).toMatchObject({ ch: 0, corr: 7 });
    });

    it('« Ne rien inscrire » laisse la fiche, et n’appelle aucun autre Test', () => {
        monter(); d100(71); toucher('Lancer le Test'); toucher('Ne rien inscrire');
        expect(fiche).toEqual(GRETA); expect(bloc('etape-ouverte')).toBeNull();
        expect(faites()[0]).toContain('rien d’inscrit');
    });

    it('sous le seuil, le point s’inscrit et tout s’arrête là ; contenue, la Corruption reste', () => {
        monter({ corr: 6 }); d100(71); toucher('Lancer le Test'); toucher('Inscrire 1 point');
        expect(fiche.corr).toBe(7); expect(bloc('etape-ouverte')).toBeNull();
        d100(71); toucher('Lancer le Test'); toucher('Inscrire 1 point');
        d100(12); toucher('Lancer le Test'); toucher('Continuer');
        expect(faites()[1]).toContain('contenue, pour cette fois');
        expect(fiche).toEqual({ ...GRETA, corr: 8 });
    });

    it('un Sombre Pacte sur le Test d’exposition compte comme un gain', () => {
        monter(); d100(71); toucher('Lancer le Test');
        d100(12); toucher('Accepter le pacte');
        expect(fiche.corr).toBe(8);
        toucher('Continuer');
        expect(texte('etape-ouverte')).toContain('Au-dessus du seuil');
    });

    it('pris sur le Test de Résistance, il en demande un autre', () => {
        monter({ corr: 8 }); toucher('Contenir la Corruption…'); d100(90); toucher('Lancer le Test');
        d100(12); toucher('Accepter le pacte'); toucher('Continuer');
        expect(fiche.corr).toBe(9); expect(faites()).toHaveLength(1);
        d100(12); toucher('Lancer le Test'); toucher('Continuer');
        expect(bloc('etape-ouverte')).toBeNull(); expect(fiche).toEqual({ ...GRETA, corr: 9 });
    });

    it('un État qui vaut pour tous les Tests pèse aussi ici', () => {
        useCombatStore.setState({ combatants: [{ id: 'c', name: 'Greta', isPlayer: true, sourcePlayerId: 'greta', statuses: [{ name: 'Exténué', icon: '🔋', duration: 0 }] }] } as never);
        monter();
        expect(bouton('Résistance 30')).not.toBeNull();
        expect(texte('corruption-warhammer')).toContain('États : −10');
    });
});

describe('la mutation', () => {
    const jusquALaMutation = (maj: Record<string, unknown> = {}) => {
        monter({ corr: 8, ...maj }); toucher('Contenir la Corruption…'); d100(90); toucher('Lancer le Test');
    };

    it('« Je te renie ! » dès l’échec : 1 Résilience, les points restent (C7)', () => {
        jusquALaMutation();
        toucher('Je te renie ! (1 Résilience)'); expect(fiche.re).toBe(2);
        toucher('Annuler'); toucher('Je te renie ! (1 Résilience)'); toucher('Le perdre');
        expect(fiche).toEqual({ ...GRETA, corr: 8, re: 1 });
        expect(bloc('etape-ouverte')).toBeNull();
        expect(faites().at(-1)).toContain('les 8 points restent');
    });

    it('elle se propose encore après avoir vu la mutation, et pas sans Résilience', async () => {
        jusquALaMutation(); toucher('Passer à la mutation'); d100(34, 33); toucher('Tirer la mutation');
        await waitFor(() => expect(bloc('mutation-tiree')).not.toBeNull());
        toucher('Je te renie ! (1 Résilience)'); toucher('Le perdre');
        expect(fiche).toEqual({ ...GRETA, corr: 8, re: 1 });
        cleanup(); jusquALaMutation({ re: 0 });
        expect(bloc('je-te-renie')).toBeNull();
    });

    it('un Elfe mute toujours de l’esprit, sans premier dé ; la prose du joueur reste', async () => {
        jusquALaMutation({ race: 'Haut Elfe', mutation: 'Une marque au poignet.' });
        toucher('Passer à la mutation'); d100(1); toucher('Tirer la mutation');
        await waitFor(() => expect(bloc('mutation-tiree')).not.toBeNull());
        expect(loadTable).toHaveBeenCalledWith('Warhammer', 'corruption_mentale');
        expect(texte('etape-ouverte')).toContain('Haut Elfe : toujours l’esprit');
        toucher('Inscrire sur la fiche');
        expect(fiche.mutation).toBe(`Une marque au poignet.\nEsprit · ${mentale.entries[0].title}`);
    });

    it('une race illisible attend le choix de David (C4)', async () => {
        jusquALaMutation({ race: 'Ogre' }); toucher('Passer à la mutation');
        expect(bouton('Tirer la mutation')).toHaveProperty('disabled', true);
        toucher('Nain'); d100(6, 33); toucher('Tirer la mutation');
        await waitFor(() => expect(bloc('mutation-tiree')).not.toBeNull());
        expect(texte('etape-ouverte')).toContain('Nain : 06-00, l’esprit');
    });

    it('sans la table, David écrit le titre lu dans le livre', async () => {
        loadTable.mockResolvedValue(null as never);
        jusquALaMutation(); toucher('Passer à la mutation'); d100(34, 33); toucher('Tirer la mutation');
        const champ = await within(carte()).findByLabelText('Mutation lue dans le livre');
        expect(bouton('Inscrire sur la fiche')).toHaveProperty('disabled', true);
        fireEvent.change(champ, { target: { value: 'Écailles' } }); toucher('Inscrire sur la fiche');
        expect(fiche).toMatchObject({ corr: 4, mutation: 'Corps · Écailles' });
    });

    it('une de trop : l’âme est perdue, et la fiche ne bouge pas (C6)', () => {
        const mutation = ['Émacié', 'Œil énorme', 'Écailles'].map(m => `Corps · ${m}`).join('\n');
        monter({ mutation }); expect(bloc('ame-perdue')).toBeNull(); cleanup();
        monter({ mutation: `${mutation}\nCorps · Corpulent` });
        expect(texte('ame-perdue')).toContain('du corps (4) que le Bonus d’Endurance (3)');
        expect(fiche.corr).toBe(7);
    });
});

it('Sombres murmures et l’Absolution retirent des points, sur un geste (C9)', () => {
    monter(); toucher('Sombres murmures : −1');
    expect(fiche.corr).toBe(6); expect(dits().at(-1)).toMatchObject({ titre: 'Corruption', totalDisplay: '7 → 6 — Sombres murmures' });
    toucher('Absolution…'); expect(fiche.corr).toBe(6);
    toucher('Points retirés : plus'); toucher('Absoudre');
    expect(fiche).toEqual({ ...GRETA, corr: 4 });
    cleanup(); monter({ corr: 0 });
    expect(bouton('Sombres murmures : −1')).toHaveProperty('disabled', true);
});

it('Âme pure relève le seuil (p. 132)', () => {
    monter({ talent_1: 'Âme pure', talent_1_niveau: 2 });
    expect(texte('corruption-warhammer')).toContain('Seuil 9');
    expect(texte('corruption-warhammer')).toContain('+ Âme pure 2');
});

describe('le Sombre Pacte sous un Test raté (C8)', () => {
    it('relance même après la Chance, autant de fois que le joueur le veut', () => {
        monter({ ch: 1, corr: 5 }); deuxD10(71); lancer();
        deuxD10(82); toucher('Relancer (1 Chance)', bloc('resultat-warhammer'));
        deuxD10(93); toucher('Accepter le pacte', bloc('resultat-warhammer'));
        expect(fiche).toMatchObject({ corr: 6, ch: 0 });
        expect(dits().slice(-2)).toMatchObject([{ titre: 'Corps à corps · relance (Sombre Pacte)' }, { titre: 'Sombre Pacte', totalDisplay: 'Corruption 5 → 6' }]);
        deuxD10(23); toucher('Accepter le pacte', bloc('resultat-warhammer'));
        expect(fiche.corr).toBe(7);
        // Réussi : plus rien à racheter.
        expect(bloc('sombre-pacte')).toBeNull();
    });

    it('n’use pas la relance de la Chance, et se passe des réserves', () => {
        monter({ ch: 1 }); deuxD10(71); lancer();
        deuxD10(82); toucher('Accepter le pacte', bloc('resultat-warhammer'));
        expect(bouton('Relancer (1 Chance)', bloc('resultat-warhammer'))).not.toBeNull();
        cleanup();
        monter({}, { jet: { ...JET, warhammer: { ...JET.warhammer!, reserves: undefined } } }); deuxD10(71); lancer();
        deuxD10(23); toucher('Accepter le pacte', bloc('resultat-warhammer'));
        expect(fiche.corr).toBe(8);
    });

    it('sur la tablette : la relance répond au Test demandé, le pacte se dit au meneur', () => {
        const recus: { titre: string; demandeId?: string; totalDisplay: string }[] = [];
        const noter = (e: Event) => recus.push((e as CustomEvent).detail);
        window.addEventListener('fiche:resultat', noter);
        monter({}, { joueur: true, demandeId: 'd1' }); deuxD10(71); lancer();
        expect(texte('sombre-pacte')).toContain('Vous seul en décidez.');
        expect(texte('sombre-pacte')).toContain('À 8, vous dépassez votre seuil');
        deuxD10(23); toucher('Accepter le pacte', bloc('sombre-pacte'));
        window.removeEventListener('fiche:resultat', noter);
        expect(recus.map(r => [r.titre, r.demandeId])).toEqual([
            ['Corps à corps', 'd1'], ['Corps à corps · relance (Sombre Pacte)', 'd1'], ['Sombre Pacte', undefined]]);
        expect(recus[2].totalDisplay).toBe('Corruption 7 → 8, au-dessus du seuil 7 : Test de Résistance');
        expect(fiche.corr).toBe(8);
    });

    it('un défenseur joueur peut le prendre, un garde non', () => {
        const opposer = (nom: string) => {
            fireEvent.change(screen.getByLabelText('Test opposé à'), { target: { value: adversairesDeWarhammer('greta').find(a => a.nom === nom)!.cle } });
            fireEvent.change(screen.getByLabelText('Son Test'), { target: { value: 'melee' } });
        };
        const second = () => document.querySelectorAll<HTMLElement>('[data-camp-warhammer]')[1];
        monter(); opposer('Garde'); deuxD10(23); d100(90); lancer();
        expect(bouton('Accepter le pacte', second())).toBeNull();
        cleanup();
        monter(); opposer('Molli'); deuxD10(23); lancer();
        d100(90); toucher('Lancer sa défense', second()); d100(12); toucher('Accepter le pacte', second());
        expect(useSessionOSStore.getState().players[0].characters[1].sheetData).toMatchObject({ corr: 3 });
        expect(fiche.corr).toBe(7);
    });
});

describe('qui voit la carte (C36, C37)', () => {
    it('le joueur lit la sienne, sans un bouton ; à zéro, rien', () => {
        monter({ mutation: 'Corps · Bouche supplémentaire' }, { joueur: true });
        const joueur = bloc('corruption-du-joueur');
        expect(within(joueur).queryAllByRole('button')).toHaveLength(0);
        expect(joueur.textContent).toContain('Corps · Bouche supplémentaire');
        expect(joueur.textContent).toContain('Corps 1 / 3 · Esprit 0 / 4');
        expect(carte()).toBeNull();
        cleanup(); monter({ corr: 0 }, { joueur: true });
        expect(bloc('corruption-du-joueur')).toBeNull();
    });

    it('un adversaire n’a ni carte ni pacte, un pilote 2.0.0 non plus', () => {
        monter({}, { qui: 'garde' }); deuxD10(71); lancer();
        expect(carte()).toBeNull(); expect(bloc('sombre-pacte')).toBeNull();
        cleanup();
        monter({}, { jet: { ...JET, warhammer: { ...JET.warhammer!, corruption: undefined } } }); deuxD10(71); lancer();
        expect(carte()).toBeNull(); expect(bloc('sombre-pacte')).toBeNull();
    });
});
