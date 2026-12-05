import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useSessionOSStore } from '../useSessionOSStore';
import { useJournalStore } from '../../journal/useJournalStore';
import TempsSacreRuneQuest, { VueDuTempsSacre } from './TempsSacreRuneQuest';
import { lireLeTempsSacre, type TempsSacreDeLaCampagne } from '../logic/tempsSacreDeLaCampagne';
import type { GameDriver } from '../../../types/drivers';
import type { Campaign } from '../../../types/campaign.types';
import type { RegleDeRuneQuest } from '../../dice/systemes/runequest';

/**
 * **La vue du Temps sacré** — RuneQuest, registre § 320, lot 2, T10 (05/12/2026), dessin B choisi par
 * David : l'ouverture de l'année, les phases 1 à 4 dans l'ordre, « Lancer », les dés corrigeables,
 * « Confirmer » qui seul écrit la fiche, « Annuler », la reprise après un redémarrage (C15 à C22).
 * La vue est essayée branchée sur le vrai magasin : ce que « Confirmer » écrit est relu dans la fiche.
 */

const CARS = { for: 'for', con: 'con', tai: 'tai', dex: 'dex', int: 'int', pou: 'pou', cha: 'cha' } as const;
const RQ: RegleDeRuneQuest = {
    derives: { caracteristiques: CARS },
    magie: { pm: 'points_de_magie', pmMax: 'pm_max', pou: 'pou', cultes: [{ nom: 'culte', rang: 'culte_rang', pr: 'points_de_rune', prMax: 'pr_max', veneration: 'veneration' }] },
    progression: { runes: [], opposees: [], passions: [], categories: { competences: 'mod_manipulation' } },
    saison: { richesse: 'richesse_lunars', occupation: 'occupation', niveauDeVie: 'niveau_de_vie', rancon: 'rancon', age: 'age' },
};
const PILOTE = { id: 'rq', name: 'RuneQuest', templateId: 'tpl-rq', combat: {}, jet: { runequest: RQ } } as unknown as GameDriver;
const GABARIT = {
    id: 'tpl-rq', name: 'RuneQuest', sections: [
        { id: 'competences', label: 'Compétences', fields: [
            { id: 'agriculture', label: 'Agriculture', type: 'number' }, { id: 'intendance', label: 'Intendance', type: 'number' },
            { id: 'bataille', label: 'Bataille', type: 'number' },
        ] },
        { id: 'modificateurs', label: 'Modificateurs', fields: [{ id: 'mod_manipulation', label: 'Manipulation', type: 'number' }] },
    ],
};
const VASANA = {
    pou: 15, con: 12, points_de_magie: 9, pm_max: 15, culte: 'Orlanth', culte_rang: 'Initiée', points_de_rune: 1, pr_max: 4, veneration: 60,
    richesse_lunars: 145, occupation: 'Fermière', niveau_de_vie: 'Libre', rancon: 500, agriculture: 40, intendance: 25, bataille: 30,
    age: 39, for: 14, dex: 12, tai: 13, cha: 12,
};
const HARMAST = { ...VASANA, culte: 'Issaries', culte_rang: 'Laïc', points_de_rune: 0, pr_max: 0, occupation: 'Guerrier', richesse_lunars: 20, age: '' };

const campagne = (extra: Partial<Campaign> = {}): Campaign => ({ id: 'c-1', name: 'Le Pavis', system: 'rq', activeLocationIds: [], ...extra } as Campaign);
const perso = (id: string, name: string, sheetData: Record<string, unknown>) => ({ id, name, portraitUrl: '', campaignId: 'c-1', templateId: 'tpl-rq', sheetData });

/** Des dés en file, par nombre de faces. */
const des = (files: Record<number, number[]>) => vi.fn((faces: number) => files[faces]?.shift() ?? 1);
let de = des({});
vi.mock('../../dice/DiceEngine', () => ({ DiceEngine: { roll: (f: number) => de(f) } }));

const initial = useSessionOSStore.getState();
beforeEach(() => {
    de = des({});
    useSessionOSStore.setState({
        activeCampaignId: 'c-1', customGameDrivers: [PILOTE], campaigns: [campagne()], currentView: 'temps-sacre',
        customSheetTemplates: [GABARIT] as never,
        players: [
            { id: 'j1', realName: 'Léa', avatarUrl: '', isOnline: true, characters: [perso('vasana', 'Vasana', VASANA)] },
            { id: 'j2', realName: 'Tom', avatarUrl: '', isOnline: true, characters: [perso('harmast', 'Harmast', HARMAST)] },
        ] as never,
    });
});
afterEach(() => {
    cleanup();
    useSessionOSStore.setState(initial, true);
});

const etat = (): TempsSacreDeLaCampagne => lireLeTempsSacre(useSessionOSStore.getState().campaigns[0].tempsSacreRuneQuest);
const fiche = (id: string) => useSessionOSStore.getState().players.flatMap(p => p.characters).find(c => c.id === id)!.sheetData as Record<string, unknown>;
const bouton = (nom: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nom }));
const ligne = (cle: string) => document.querySelector(`[data-ligne-temps-sacre="${cle}"]`) as HTMLElement;
const ouvrirLAnnee = () => {
    render(<TempsSacreRuneQuest />);
    fireEvent.change(screen.getByLabelText('Augures de l\'année'), { target: { value: 'mauvais' } });
    bouton('Ouvrir l\'an 1625');
};
const finirLaVeneration = () => {
    bouton('Ignorer — Vasana');
    bouton('Ignorer — Harmast');
    bouton('Phase suivante : Quête héroïque');
};

describe('l’ouverture de l’année (C15, C19)', () => {
    it('une ligne par personnage de la campagne ; la première année, les augures se choisissent', () => {
        ouvrirLAnnee();
        expect(screen.getByText('Temps sacré de l\'an 1625')).toBeTruthy();
        expect(etat()).toMatchObject({ augures: 'mauvais', enCours: { annee: 1625, phase: 'veneration', aventuriers: ['vasana', 'harmast'] } });
        expect(ligne('vasana')).toBeTruthy();
        expect(ligne('harmast')).toBeTruthy();
        expect(document.querySelector('[data-phase="veneration"]')!.getAttribute('data-statut')).toBe('en-cours');
    });
    it('un personnage décoché ne fait pas l’année ; les augures peuvent se tirer', () => {
        de = des({ 100: [95] });
        render(<TempsSacreRuneQuest />);
        bouton('Tirer les augures');
        fireEvent.click(screen.getByRole('checkbox', { name: 'Harmast' }));
        bouton('Ouvrir l\'an 1625');
        expect(etat()).toMatchObject({ augures: 'benediction', enCours: { aventuriers: ['vasana'] } });
    });
    it('un jeu sans saison le dit', () => {
        useSessionOSStore.setState({ customGameDrivers: [{ ...PILOTE, jet: { runequest: { ...RQ, saison: undefined } } } as unknown as GameDriver] });
        render(<TempsSacreRuneQuest />);
        expect(screen.getByText(/n'a pas de Temps sacré/)).toBeTruthy();
    });
});

describe('la Vénération (C17, C22)', () => {
    it('« Lancer » n’écrit rien sur la fiche ; « Confirmer » écrit PM, PR et POU, au bilan et pas ailleurs', () => {
        ouvrirLAnnee();
        de = des({ 100: [30, 20], 3: [3] });
        bouton('Lancer — Vasana');
        expect(fiche('vasana')).toEqual(VASANA);
        expect(within(ligne('vasana')).getByText(/Vénération 30 \/ 60 %/)).toBeTruthy();
        bouton('Confirmer — Vasana');
        expect(fiche('vasana')).toMatchObject({ points_de_magie: 7, points_de_rune: 4, pou: 17 });
        expect(etat().enCours!.lignes.vasana.statut).toBe('confirme');
        expect(etat().enCours!.bilan[0]).toMatch(/^Vasana : Vénération 30 \/ 60 %/);
    });
    it('un dé corrigé avant « Confirmer » change ce qui s’écrit (D7)', () => {
        ouvrirLAnnee();
        de = des({ 100: [30, 99], 6: [2, 3] });
        bouton('Lancer — Vasana');
        fireEvent.change(screen.getByLabelText('Vasana — dé 1 (D100)'), { target: { value: '90' } });
        expect(within(ligne('vasana')).getByText(/Vénération ratée : 2D6 = 2 \+ 3 = 5/)).toBeTruthy();
        bouton('Confirmer — Vasana');
        expect(fiche('vasana')).toMatchObject({ points_de_magie: 7, points_de_rune: 4 });
        expect(fiche('vasana').pou).toBe(15);
    });
    it('« Annuler le dernier geste » rend la fiche et la ligne', () => {
        ouvrirLAnnee();
        de = des({ 100: [30, 99] });
        bouton('Lancer — Vasana');
        bouton('Confirmer — Vasana');
        bouton('Annuler le dernier geste');
        expect(fiche('vasana')).toMatchObject({ points_de_magie: 9, points_de_rune: 1 });
        expect(etat().enCours!.lignes.vasana.statut).toBe('a-faire');
        expect(etat().enCours!.bilan).toEqual([]);
    });
    it('« Lancer pour tous » lance chaque ligne sans résultat', () => {
        ouvrirLAnnee();
        de = des({ 100: [30, 99, 40] });
        bouton('Lancer pour tous (2)');
        expect(etat().enCours!.lignes.vasana.resultat).toBeTruthy();
        expect(etat().enCours!.lignes.harmast.ligne).toMatch(/^Harmast : Vénération 40/);
    });
});

describe('les phases dans l’ordre, et la reprise (C16)', () => {
    it('la phase suivante attend que chaque ligne soit faite ; la phase quittée garde son résumé', () => {
        ouvrirLAnnee();
        const suivante = screen.getByRole('button', { name: 'Phase suivante : Quête héroïque' }) as HTMLButtonElement;
        expect(suivante.disabled).toBe(true);
        expect(screen.getByText('2 lignes à confirmer')).toBeTruthy();
        finirLaVeneration();
        expect(etat().enCours!.phase).toBe('quete');
        expect(document.querySelector('[data-phase="veneration"]')!.textContent).toContain('2 ignorées');
    });
    it('après un redémarrage, l’écran rouvre la phase en cours avec ses résultats', () => {
        ouvrirLAnnee();
        de = des({ 100: [30, 99] });
        bouton('Lancer — Vasana');
        cleanup();
        render(<TempsSacreRuneQuest />);
        expect(within(ligne('vasana')).getByText(/Vénération 30 \/ 60 %/)).toBeTruthy();
        expect((screen.getByLabelText('Vasana — dé 1 (D100)') as HTMLInputElement).value).toBe('30');
    });
});

describe('la quête héroïque et les récoltes (C18, C19)', () => {
    it('le modificateur de la quête, les augures et les raids se cumulent ; un D100 donne le bilan', () => {
        ouvrirLAnnee();
        finirLaVeneration();
        fireEvent.change(screen.getByLabelText('Modificateur de la quête héroïque'), { target: { value: '15' } });
        fireEvent.change(screen.getByLabelText('Note de la quête héroïque'), { target: { value: 'Le Lightbringer' } });
        bouton('Confirmer');
        bouton('Phase suivante : Récoltes');
        expect(document.querySelector('[data-phase="quete"]')!.textContent).toContain('Modificateur +15 — Le Lightbringer');
        fireEvent.click(screen.getByRole('checkbox', { name: /Raid conséquent/ }));
        const mods = document.querySelector('[data-modificateurs-recoltes]')!.textContent!;
        expect(mods).toContain('Augures : mauvais présages : −10');
        expect(mods).toContain('Quête héroïque : +15');
        expect(mods).toContain('Total : −15');
        de = des({ 100: [50] });
        bouton('Lancer les récoltes');
        expect(ligne('region').textContent).toContain('Récoltes : 50 − 15 = 35 : mauvaises, revenus −30 %');
        fireEvent.change(screen.getByLabelText('Dé des récoltes (D100)'), { target: { value: '70' } });
        bouton('Confirmer');
        expect(etat().enCours).toMatchObject({ recolte: 'bonnes', revenusDesRecoltes: 0, raids: ['consequent'] });
    });
});

describe('les revenus (C20, C21, Q8)', () => {
    const jusquAuxRevenus = (recoltes: number) => {
        ouvrirLAnnee();
        finirLaVeneration();
        bouton('Pas de quête');
        bouton('Phase suivante : Récoltes');
        de = des({ 100: [recoltes] });
        bouton('Lancer les récoltes');
        bouton('Confirmer');
        bouton('Phase suivante : Revenus');
    };
    it('l’occupation de la fiche, un test par carucate, la dîme du fermier ; les lunars s’écrivent et la saisie est retenue', () => {
        jusquAuxRevenus(30);
        expect((screen.getByLabelText('Occupation — Vasana') as HTMLSelectElement).value).toBe('fermier');
        expect((screen.getByLabelText('Occupation — Harmast') as HTMLSelectElement).value).toBe('guerrier');
        fireEvent.change(screen.getByLabelText('Carucates — Vasana'), { target: { value: '2' } });
        de = des({ 100: [5, 50, 99] });
        bouton('Lancer — Vasana');
        expect(fiche('vasana').richesse_lunars).toBe(145);
        expect(ligne('vasana').textContent).toContain('Agriculture 05 / 10 %');
        bouton('Confirmer — Vasana');
        // revenu 80 + 40 = 120 ; dîme 20 % = 24 ; libre 60 : reste 36.
        expect(fiche('vasana')).toMatchObject({ richesse_lunars: 181, niveau_de_vie: 'Libre', rancon: 500 });
        expect(etat().retenus.vasana).toMatchObject({ occupation: 'fermier', competence: 'Agriculture', carucates: 2, niveauDeVie: 'libre' });
    });
    it('un guerrier au service d’un maître ne paie pas son niveau de vie, et les récoltes ne le touchent pas', () => {
        jusquAuxRevenus(5);
        fireEvent.click(screen.getByRole('checkbox', { name: 'Au service d\'un maître — Harmast' }));
        de = des({ 100: [25, 99] });
        bouton('Lancer — Harmast');
        expect(ligne('harmast').textContent).toContain('Bataille 25 / 30 %');
        bouton('Confirmer — Harmast');
        expect(fiche('harmast').richesse_lunars).toBe(80);
    });
    it('changer la saisie après « Lancer » refait le calcul sur les mêmes dés', () => {
        jusquAuxRevenus(50);
        de = des({ 100: [20, 99] });
        bouton('Lancer — Harmast');
        fireEvent.change(screen.getByLabelText('Niveau de vie — Harmast'), { target: { value: 'pauvre' } });
        expect(ligne('harmast').textContent).toContain('Bataille 20 / 30 %');
        expect(ligne('harmast').textContent).toContain('pauvre 15 L');
    });
});

describe('le journal (Q7)', () => {
    it('une ligne confirmée va au journal quand une séance enregistre', () => {
        const addEvent = vi.spyOn(useJournalStore.getState(), 'addEvent').mockImplementation(() => undefined as never);
        ouvrirLAnnee();
        de = des({ 100: [30, 99] });
        bouton('Lancer — Vasana');
        bouton('Confirmer — Vasana');
        expect(addEvent).toHaveBeenCalledWith(expect.objectContaining({ title: 'Jet : Temps sacré — Vasana' }));
        addEvent.mockRestore();
    });
});

describe('la vue seule', () => {
    it('sans personnage, l’année ne s’ouvre pas', () => {
        render(<VueDuTempsSacre etat={lireLeTempsSacre(undefined)} regle={RQ} aventuriers={[]} ecrireLEtat={vi.fn()} ecrireLaFiche={vi.fn()} consigner={vi.fn()} retour={vi.fn()} />);
        expect(screen.getByText('Aucun personnage dans cette campagne.')).toBeTruthy();
        expect((screen.getByRole('button', { name: /Ouvrir l'an/ }) as HTMLButtonElement).disabled).toBe(true);
    });
});

describe('l’entrée au cockpit (C15)', () => {
    it('« Temps sacré » paraît sur la carte de la campagne quand le pilote déclare la saison, et ouvre la vue', async () => {
        const { default: CampaignCockpit } = await import('./CampaignCockpit');
        useSessionOSStore.setState({ currentView: 'cockpit' });
        render(<CampaignCockpit />);
        fireEvent.click(screen.getByRole('button', { name: /Temps sacré/ }));
        expect(useSessionOSStore.getState().currentView).toBe('temps-sacre');
    });
    it('et seulement alors', async () => {
        const { default: CampaignCockpit } = await import('./CampaignCockpit');
        useSessionOSStore.setState({ currentView: 'cockpit', customGameDrivers: [{ ...PILOTE, jet: { runequest: { ...RQ, saison: undefined } } } as unknown as GameDriver] });
        render(<CampaignCockpit />);
        expect(screen.queryByRole('button', { name: /Temps sacré/ })).toBeNull();
    });
});

describe('le vieillissement, la famille, les augures et la clôture (C23 à C27, T11)', () => {
    /** Ignore tout jusqu'à la phase voulue. */
    const jusquA = (phase: string) => {
        ouvrirLAnnee();
        const ordre = ['Quête héroïque', 'Récoltes', 'Revenus', 'Vieillissement', 'Famille', 'Augures'];
        for (const suivante of ordre) {
            for (const b of screen.queryAllByRole('button', { name: /^Ignorer/ })) fireEvent.click(b);
            if (screen.queryByRole('button', { name: 'Pas de quête' })) bouton('Pas de quête');
            bouton(`Phase suivante : ${suivante}`);
            if (suivante === phase) return;
        }
    };
    it('vieillissement : un an de plus ; à 40 ans, les dés de la p. 425 ; l’âge s’écrit à « Confirmer »', () => {
        jusquA('Vieillissement');
        de = des({ 6: [2, 2], 10: [5, 7, 1, 1] });
        bouton('Lancer — Vasana');
        expect(fiche('vasana').age).toBe(39);
        bouton('Confirmer — Vasana');
        expect(fiche('vasana')).toMatchObject({ age: 40, for: 13, con: 11 });
    });
    it('le noble choisit sa compétence, Éloquence ou Intendance, pour chaque carucate (p. 423)', () => {
        jusquA('Revenus');
        fireEvent.change(screen.getByLabelText('Occupation — Vasana'), { target: { value: 'noble' } });
        fireEvent.change(screen.getByLabelText('Compétence — Vasana'), { target: { value: 'Intendance' } });
        // « En général au moins 5 » (p. 423) : proposé, corrigé ici à 3.
        expect((screen.getByLabelText('Carucates — Vasana') as HTMLInputElement).value).toBe('5');
        fireEvent.change(screen.getByLabelText('Carucates — Vasana'), { target: { value: '3' } });
        de = des({ 100: [10, 90, 90, 50] });
        bouton('Lancer — Vasana');
        expect(ligne('vasana').textContent).toContain('Intendance 10 / 25 %');
        expect(ligne('vasana').textContent).toMatch(/Intendance 90 \/ 25 %.*Intendance 90 \/ 25 %/);
    });
    it('sans âge sur la fiche, il se saisit', () => {
        jusquA('Vieillissement');
        fireEvent.change(screen.getByLabelText('Âge — Harmast'), { target: { value: '25' } });
        bouton('Lancer — Harmast');
        expect(ligne('harmast').textContent).toContain('Âge 25 → 26');
        bouton('Confirmer — Harmast');
        expect(fiche('harmast').age).toBe(26);
    });
    it('famille : rien sur la fiche ; l’enfant né est retenu sur la campagne (D5)', () => {
        jusquA('Famille');
        fireEvent.change(screen.getByLabelText('Mariage — Vasana'), { target: { value: 'cha' } });
        de = des({ 100: [40, 60, 80, 1, 1, 70, 70], 6: [3, 4] });
        bouton('Lancer — Vasana');
        expect(ligne('vasana').textContent).toContain('Mariage : CHA×5 60 %, 40');
        bouton('Confirmer — Vasana');
        expect(fiche('vasana')).toEqual(VASANA);
        expect(etat().retenus.vasana.enfants).toEqual([1625]);
    });
    it('augures choisis ou tirés, bilan relisible, « Clore l’année » : l’an prochain les reprend', () => {
        jusquA('Augures');
        expect((screen.getByRole('button', { name: "Clore l'année 1625" }) as HTMLButtonElement).disabled).toBe(true);
        de = des({ 100: [95] });
        bouton('Tirer les augures');
        expect(document.querySelector('[data-de-des-augures]')!.textContent).toContain('95');
        fireEvent.change(screen.getByLabelText("Augures de l'an prochain"), { target: { value: 'bons' } });
        bouton('Confirmer');
        expect(document.querySelector('[data-bilan-de-l-annee]')!.textContent).toContain("Augures de l'an prochain : bons (récoltes +10)");
        bouton("Clore l'année 1625");
        expect(etat()).toMatchObject({ annee: 1626, augures: 'bons', enCours: undefined });
        expect(etat().bilans).toHaveLength(1);
        expect(screen.getByRole('button', { name: "Ouvrir l'an 1626" })).toBeTruthy();
        expect(screen.getByText('Augures : Bons')).toBeTruthy();
        bouton('Bilans des années passées (1)');
        expect(document.querySelector('[data-bilan="1625"]')).toBeTruthy();
    });
    it('les données retenues sont proposées l’année suivante ; l’absence repart de zéro (C27)', () => {
        useSessionOSStore.setState({ campaigns: [campagne({ tempsSacreRuneQuest: {
            version: 1, annee: 1626, augures: 'ordinaires', retenus: { harmast: { occupation: 'guerrier', competence: 'Bataille', auService: true, niveauDeVie: 'pauvre' } },
            bilans: [], enCours: { annee: 1626, phase: 'revenus', aventuriers: ['harmast'], lignes: { harmast: { statut: 'a-faire' } }, resumes: {}, bilan: [] },
        } as TempsSacreDeLaCampagne })] });
        render(<TempsSacreRuneQuest />);
        expect((screen.getByRole('checkbox', { name: "Au service d'un maître — Harmast" }) as HTMLInputElement).checked).toBe(true);
        expect((screen.getByLabelText('Niveau de vie — Harmast') as HTMLSelectElement).value).toBe('pauvre');
        expect((screen.getByLabelText('Absence (semaines) — Harmast') as HTMLInputElement).value).toBe('0');
    });
});
