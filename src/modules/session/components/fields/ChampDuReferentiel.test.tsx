import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useEffect, useState } from 'react';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';

/**
 * **Les Vécus reliés à leur liste** — Nephilim, 2026-10-17 : la fiche propose
 * les noms, ⓘ ouvre ce que le corpus en dit, et le jet rappelle le Vécu retenu.
 */
vi.mock('../../logic/banniereDuPilote', () => ({ racineDuPilote: async () => 'systems/nephilim' }));
vi.mock('../../../journal/consignerLeJet', () => ({ consignerLeJet: () => {} }));

const INDEX = {
    referentiel: 'Vécus passés',
    entrees: [
        { nom: 'Héros', fichier: '00-atlantide.md', details: { 'Ka-élément': 'Feu', Époque: "La Chute de l'Atlantide" } },
        { nom: 'Mercenaire', fichier: '07-mesopotamie.md', details: { 'Ka-élément': 'Eau' } },
        { nom: 'Mercenaire', fichier: '10-carthage.md', details: { 'Ka-élément': 'Feu' } },
    ],
};
const FICHIERS: Record<string, string> = {
    'gmos://media/docs/systems/nephilim/vecus/index.json': JSON.stringify(INDEX),
    'gmos://media/docs/systems/nephilim/vecus/00-atlantide.md': '## Héros — Ka-Feu\n\nVous avez été un héros fondateur.\n',
    'gmos://media/docs/systems/nephilim/vecus/07-mesopotamie.md': '## Mercenaire — Ka-Eau\n\nSoldat de fortune perse.\n',
    'gmos://media/docs/systems/nephilim/vecus/10-carthage.md': '## Mercenaire — Ka-Feu\n\nSoldat de fortune punique.\n',
};

const { default: ChampDuReferentiel } = await import('./ChampDuReferentiel');
const { default: PanneauDeJet } = await import('./PanneauDeJet');

const PILOTE = { id: 'neph', name: 'Nephilim', corpusId: 'nephilim' };
const CHAMP = { id: 'pastlives_0_name', label: 'Vécu passé 1', type: 'text' as const, defaultValue: '', referentiel: 'vecus/index.json' };

beforeEach(() => {
    // L'écran du meneur : dans Electron, le corpus se lit par `gmos://media/docs`.
    (window as { appBridge?: unknown }).appBridge = {};
    vi.stubGlobal('fetch', vi.fn(async (adresse: string) => (adresse in FICHIERS
        ? { ok: true, text: async () => FICHIERS[adresse] }
        : { ok: false, text: async () => '' })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); delete (window as { appBridge?: unknown }).appBridge; });

describe('un nom de Vécu relié à la liste', () => {
    it('la saisie propose les noms de la liste', async () => {
        const { container } = render(<ChampDuReferentiel field={CHAMP} value="" onChange={vi.fn()} pilote={PILOTE} />);
        await vi.waitFor(() => expect(container.querySelectorAll('datalist option')).toHaveLength(2));
        expect([...container.querySelectorAll('datalist option')].map(o => o.getAttribute('value'))).toEqual(['Héros', 'Mercenaire']);
    });

    it('un nom de la liste ouvre ses détails et sa description', async () => {
        render(<ChampDuReferentiel field={CHAMP} value="héros" onChange={vi.fn()} pilote={PILOTE} />);
        fireEvent.click(await screen.findByLabelText(/Ce que dit le corpus de « héros »/));
        const panneau = screen.getByText("Ka-élément : Feu · Époque : La Chute de l'Atlantide").closest('[data-description-du-referentiel]') as HTMLElement;
        expect(await within(panneau).findByText('Vous avez été un héros fondateur.')).toBeTruthy();
    });

    it('un nom porté par deux époques les montre toutes deux', async () => {
        render(<ChampDuReferentiel field={CHAMP} value="Mercenaire" onChange={vi.fn()} pilote={PILOTE} />);
        fireEvent.click(await screen.findByLabelText(/Ce que dit le corpus/));
        expect(screen.getByText(/2 entrées portent ce nom/)).toBeTruthy();
        expect(await screen.findByText('Soldat de fortune perse.')).toBeTruthy();
        expect(await screen.findByText('Soldat de fortune punique.')).toBeTruthy();
    });

    it('un nom inventé reste permis, sans bouton', async () => {
        const { container } = render(<ChampDuReferentiel field={CHAMP} value="Templier" onChange={vi.fn()} pilote={PILOTE} />);
        await vi.waitFor(() => expect(container.querySelectorAll('datalist option').length).toBeGreaterThan(0));
        expect(screen.queryByLabelText(/Ce que dit le corpus/)).toBeNull();
    });
});

describe('les Vécus des époques incarnées', () => {
    /* Son propre index : la lecture est gardée par adresse, d'un essai à l'autre. */
    const SELON = { ...CHAMP, referentiel: 'vecus-incarnes/index.json', referentielSelon: { detail: 'Époque', champs: ['incarnations_0_era', 'incarnations_1_era'], libelle: 'incarnations' } };
    const INDEX_EPOQUES = { referentiel: 'Vécus passés', entrees: [
        { nom: 'Héros', fichier: '00-atlantide.md', details: { Époque: "La Chute de l'Atlantide" } },
        { nom: 'Mercenaire', fichier: '10-carthage.md', details: { Époque: "L'empire de Carthage" } },
    ] };
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn(async (adresse: string) => (adresse.endsWith('index.json')
            ? { ok: true, text: async () => JSON.stringify(INDEX_EPOQUES) }
            : { ok: true, text: async () => '## Héros — Ka-Feu\n\nUn héros.\n' })));
    });

    it('la saisie ne propose que les Vécus des époques incarnées, et le dit', async () => {
        const { container } = render(<ChampDuReferentiel field={SELON} value="" onChange={vi.fn()} pilote={PILOTE}
            valeurs={{ incarnations_0_era: 'La Chute de l’Atlantide', incarnations_1_era: '' }} />);
        await vi.waitFor(() => expect([...container.querySelectorAll('datalist option')].map(o => o.getAttribute('value'))).toEqual(['Héros']));
        expect(screen.getByText('1 vécus passés proposés — incarnations : La Chute de l’Atlantide.')).toBeTruthy();
    });

    it('un Vécu hors des incarnations le signale dans ⓘ', async () => {
        render(<ChampDuReferentiel field={SELON} value="Héros" onChange={vi.fn()} pilote={PILOTE}
            valeurs={{ incarnations_0_era: "L'empire de Carthage" }} />);
        fireEvent.click(await screen.findByLabelText(/Ce que dit le corpus/));
        expect(screen.getByText("Époque « La Chute de l'Atlantide » : absente des incarnations de la fiche.")).toBeTruthy();
    });

    /* Le lien visible entre une époque et ses Vécus (2026-10-18). */
    const INCARNATIONS = [
        { id: 'incarnations_0_era', label: 'Incarnation 1 — dates et lieux', type: 'text' as const, defaultValue: '', referentiel: 'vecus/epoques.json' },
        { id: 'incarnations_1_era', label: 'Incarnation 2 — dates et lieux', type: 'text' as const, defaultValue: '', referentiel: 'vecus/epoques.json' },
    ];
    const CHAMPS_DE_LA_FICHE = [
        ...INCARNATIONS, SELON,
        { id: 'pastlives_0_degree', label: 'Degré du vécu passé 1', type: 'number' as const, defaultValue: 0, libelleSur: 'pastlives_0_name' },
        { ...SELON, id: 'pastlives_1_name', label: 'Vécu passé 2' },
    ];

    it('un Vécu porte l’incarnation dont il vient', async () => {
        render(<ChampDuReferentiel field={SELON} value="Héros" onChange={vi.fn()} pilote={PILOTE} champsDeLaFiche={CHAMPS_DE_LA_FICHE}
            valeurs={{ incarnations_0_era: "L'empire de Carthage", incarnations_1_era: 'La Chute de l’Atlantide' }} />);
        const etiquette = await screen.findByText(/↳ Incarnation 2/);
        expect(etiquette.textContent).toBe('↳ Incarnation 2 — La Chute de l’Atlantide');
    });

    it('un Vécu dont l’époque n’est pas incarnée le dit sous le champ', async () => {
        const { container } = render(<ChampDuReferentiel field={SELON} value="Héros" onChange={vi.fn()} pilote={PILOTE} champsDeLaFiche={CHAMPS_DE_LA_FICHE}
            valeurs={{ incarnations_0_era: "L'empire de Carthage" }} />);
        await vi.waitFor(() => expect(container.querySelector('[data-origine-du-vecu]')?.textContent)
            .toBe("Époque « La Chute de l'Atlantide » : absente des incarnations."));
    });

    it('une incarnation montre les Vécus de la fiche qui en viennent, et eux seuls', async () => {
        render(<ChampDuReferentiel field={INCARNATIONS[0]} value="L'empire de Carthage" onChange={vi.fn()} pilote={PILOTE} champsDeLaFiche={CHAMPS_DE_LA_FICHE}
            valeurs={{ incarnations_0_era: "L'empire de Carthage", pastlives_0_name: 'Héros', pastlives_0_degree: 4, pastlives_1_name: 'Mercenaire' }} />);
        const ligne = (await screen.findByText(/Vécus de cette incarnation/)).closest('[data-vecus-de-l-incarnation]') as HTMLElement;
        expect(ligne.textContent).toBe('Vécus de cette incarnation : Mercenaire');
    });

    it('le Vécu d’une incarnation porte son degré', async () => {
        render(<ChampDuReferentiel field={INCARNATIONS[1]} value="La Chute de l'Atlantide" onChange={vi.fn()} pilote={PILOTE} champsDeLaFiche={CHAMPS_DE_LA_FICHE}
            valeurs={{ pastlives_0_name: 'Héros', pastlives_0_degree: 4 }} />);
        expect(await screen.findByText(/Vécus de cette incarnation :/)).toBeTruthy();
        expect(screen.getByText('Héros (4)')).toBeTruthy();
    });

    it('une incarnation sans Vécu le dit', async () => {
        render(<ChampDuReferentiel field={INCARNATIONS[0]} value="L'empire de Carthage" onChange={vi.fn()} pilote={PILOTE} champsDeLaFiche={CHAMPS_DE_LA_FICHE}
            valeurs={{ pastlives_0_name: 'Héros' }} />);
        expect(await screen.findByText('Aucun Vécu de la fiche ne vient encore de cette époque.')).toBeTruthy();
    });
});

/** Warhammer, 01/01/2027 (C38) : le Sort choisi remplit sa ligne ; une saisie à la main attend un geste. */
describe('un nom qui remplit sa ligne', () => {
    const texte = (id: string) => ({ id, label: id, type: 'text' as const, defaultValue: '' });
    const SORT = { ...texte('sort_1'), referentiel: 'sorts/essai.json', referentielRemplit: { sort_1_ni: 'NI', sort_1_portee: 'Portée', sort_1_effets: 'description' } };
    const CHAMPS = [SORT, { id: 'sort_1_ni', label: 'NI', type: 'number' as const, defaultValue: 0 }, texte('sort_1_portee'), texte('sort_1_effets')];
    const CATALOGUE = { referentiel: 'Sorts et prières', entrees: [
        { nom: 'Purification', details: { Liste: 'Domaine du Feu', NI: 10, Portée: 'Force Mentale', Page: 248 }, description: 'Tout s’embrase.' },
        { nom: 'Purification de l’eau', details: { Liste: 'Sort mineur', NI: 0, Portée: '1 mètre', Page: 241 }, description: 'L’eau devient pure.' },
        { nom: 'Enchevêtrement', details: { Liste: 'Sort d’Arcane', NI: 3, Portée: 'Force Mentale', Page: 243 }, description: 'Des lianes.' },
        { nom: 'Enchevêtrement', details: { Liste: 'Miracle de Taal', Portée: 'Sociabilité', Page: 227 }, description: 'Des ronces.' },
    ] };
    beforeEach(() => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, text: async () => JSON.stringify(CATALOGUE) }))));
    /* Une vraie fiche : ce qui s'écrit revient à l'écran. */
    const poser = async (depart: Record<string, unknown> = {}) => {
        const lue = { fiche: { ...depart } as Record<string, unknown> };
        const Fiche = () => {
            const [fiche, setFiche] = useState(depart);
            useEffect(() => { lue.fiche = fiche; });
            return <ChampDuReferentiel field={SORT} value={String(fiche.sort_1 ?? '')} pilote={PILOTE} valeurs={fiche} champsDeLaFiche={CHAMPS}
                onChange={v => setFiche(f => ({ ...f, sort_1: v }))} remplir={posees => setFiche(f => ({ ...f, ...posees }))} />;
        };
        const { container } = render(<Fiche />);
        await vi.waitFor(() => expect(container.querySelectorAll('datalist option')).toHaveLength(3));
        const taper = (nom: string) => fireEvent.change(container.querySelector('input')!, { target: { value: nom } });
        return { lue, taper, container };
    };
    const boutons = () => screen.queryAllByRole('button', { name: /Remplir la ligne/ }).map(b => b.textContent?.trim());

    it('une ligne vide se remplit, et le nom qu’on prolonge la remplace', async () => {
        const { lue, taper } = await poser();
        taper('Purification');
        expect(lue.fiche).toEqual({ sort_1: 'Purification', sort_1_ni: 10, sort_1_portee: 'Force Mentale', sort_1_effets: 'Tout s’embrase.' });
        taper("purification de l'eau");
        expect(lue.fiche).toMatchObject({ sort_1_ni: 0, sort_1_portee: '1 mètre', sort_1_effets: 'L’eau devient pure.' });
        expect(boutons()).toEqual([]);
    });

    it('une saisie faite à la main reste, et un bouton propose l’entrée', async () => {
        const { lue, taper } = await poser({ sort_1_effets: 'Ma version' });
        taper('Purification');
        expect(lue.fiche).toEqual({ sort_1: 'Purification', sort_1_effets: 'Ma version' });
        expect(boutons()).toEqual(['Remplir la ligne — Domaine du Feu, NI 10']);
        fireEvent.click(screen.getByRole('button', { name: /Remplir la ligne/ }));
        expect(lue.fiche).toMatchObject({ sort_1_ni: 10, sort_1_effets: 'Tout s’embrase.' });
        expect(boutons()).toEqual([]);
    });

    it('deux entrées du même nom : un bouton pour chacune, rien ne s’écrit seul', async () => {
        const { lue, taper, container } = await poser();
        taper('Enchevêtrement');
        expect(lue.fiche).toEqual({ sort_1: 'Enchevêtrement' });
        expect(boutons()).toEqual(['Remplir la ligne — Sort d’Arcane, NI 3', 'Remplir la ligne — Miracle de Taal']);
        expect([...container.querySelectorAll('datalist option')].map(o => o.getAttribute('label'))[2]).toBe('Sort d’Arcane, NI 3 ou Miracle de Taal');
        fireEvent.click(screen.getByRole('button', { name: /Miracle de Taal/ }));
        expect(lue.fiche).toMatchObject({ sort_1_ni: 0, sort_1_portee: 'Sociabilité', sort_1_effets: 'Des ronces.' });
    });

    it('un nom inventé n’écrit que lui', async () => {
        const { lue, taper } = await poser();
        taper('Éclair de Konrad');
        expect(lue.fiche).toEqual({ sort_1: 'Éclair de Konrad' });
        expect(boutons()).toEqual([]);
    });
});

describe('le Vécu retenu au jet', () => {
    it('la ligne d’aide dit ses détails et le début de sa description', async () => {
        const { useSessionOSStore } = await import('../../useSessionOSStore');
        useSessionOSStore.setState({ customGameDrivers: [{ ...PILOTE, templateId: 'tpl-neph' }], campaigns: [] } as never);
        const fiche = {
            id: 'tpl-neph', name: 'Nephilim', emoji: '✨',
            sections: [{ id: 'les_vecus', label: 'Vécus', fields: [
                CHAMP,
                { id: 'pastlives_0_degree', label: 'Degré du vécu passé 1', type: 'number', defaultValue: 0, libelleSur: 'pastlives_0_name' },
            ] }],
        };
        const jet = { sens: 'sous-ou-egal' as const, cible: { mecanique: 'nephilim' as const, caracteristique: { id: 'vecu', label: 'Vécu', sectionId: 'les_vecus' } }, reserve: { base: 1, max: 1, faces: 100 } };
        render(<PanneauDeJet descripteur={jet} dice={{ defaultDice: '1d100', logic: 'd100-low', engine: 'standard' }} template={fiche as never}
            valeurs={{ pastlives_0_name: 'Héros', pastlives_0_degree: 4 }} />);
        fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'pastlives_0_degree' } });
        const ligne = await screen.findByText(/Ka-élément : Feu/);
        expect(ligne.closest('[data-ligne-du-referentiel]')).toBeTruthy();
        expect(await screen.findByText('Vous avez été un héros fondateur.')).toBeTruthy();
    });
});

/**
 * **Sur la tablette** — 2026-10-18 : pas de `gmos://`, le corpus se lit par le
 * serveur des fiches, qui sert les `.json` et jamais les `.md`. La description
 * vient alors de l'index. (Un chemin à lui : les lectures se gardent par adresse.)
 */
describe('sur la tablette', () => {
    it('la liste se lit par le serveur des fiches, et ⓘ montre la description de l’index', async () => {
        delete (window as { appBridge?: unknown }).appBridge;
        const { origineDesFiches } = await import('../../../fiches/pontDeLaFiche');
        const lues: string[] = [];
        const index = { referentiel: 'Vécus passés', entrees: [
            { nom: 'Aède', fichier: '10-troie.md', details: { 'Ka-élément': 'Air' }, description: 'Vous vous êtes incarné sous les traits d’un aède.' },
        ] };
        vi.stubGlobal('fetch', vi.fn(async (adresse: string) => {
            lues.push(adresse);
            return adresse === `${origineDesFiches()}/systems/nephilim/tablette/index.json`
                ? { ok: true, text: async () => JSON.stringify(index) }
                : { ok: false, text: async () => '' };
        }));
        const champ = { ...CHAMP, referentiel: 'tablette/index.json' };
        const { container } = render(<ChampDuReferentiel field={champ} value="Aède" onChange={vi.fn()} pilote={PILOTE} />);
        await vi.waitFor(() => expect(container.querySelectorAll('datalist option')).toHaveLength(1));
        fireEvent.click(screen.getByRole('button', { name: /Ce que dit le corpus/ }));
        expect(await screen.findByText('Vous vous êtes incarné sous les traits d’un aède.')).toBeTruthy();
        expect(lues.every(a => a.startsWith('http://') && !a.endsWith('.md'))).toBe(true);
    });
});
