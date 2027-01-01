import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';

/** **La carte et la fin du Round de Warhammer** — T6, 30/12/2026 : critères C17, C18 et C22. */
vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string) => cle, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));
vi.mock('../../session/logic/idbStorage', () => ({
    idbStateStorage: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} },
    onPersistedStateChanged: () => () => {},
}));
vi.mock('../../voice/useVoiceStore', () => ({ useVoiceStore: { subscribe: () => () => {}, getState: () => ({}) } }));

const { default: CombatCard } = await import('./CombatCard');
const { FinDuRoundDeWarhammer } = await import('./FinDuRoundDeWarhammer');
const { useCombatStore } = await import('../useCombatStore');
const { useSessionOSStore } = await import('../../session/useSessionOSStore');

const combat = () => useCombatStore.getState();
const un = (nom: string) => combat().combatants.find(c => c.name === nom)!;
const ouvrir = (jet: Record<string, unknown>) => useSessionOSStore.setState({
    activeCampaignId: 'c-1', campaigns: [{ id: 'c-1', name: 'Essai', system: 'wh' }], players: [], entities: [],
    customGameDrivers: [{ id: 'wh', name: 'Warhammer', dice: { defaultDice: '1d100', logic: 'count-success', engine: 'standard' }, combat: { defaultHealthType: 'hp', statsToTrack: [] }, jet }],
} as never);
const Carte = () => <CombatCard combatant={useCombatStore(s => s.combatants)[0]} isActive={false} />;

beforeEach(() => {
    ouvrir({ warhammer: { caracteristiques: ['cc'] } });
    combat().reset();
    for (const name of ['Garde', 'Salundra', 'Molli']) combat().addCombatant({ name, init: 1, statuses: [], faction: 'enemy', isPlayer: false, hp: 10, hpMax: 10 } as never);
});
afterEach(cleanup);

describe('la carte', () => {
    it('l’Avantage se corrige à la main (C18)', () => {
        render(<Carte />);
        const groupe = within(screen.getByRole('group', { name: 'Avantage de Garde' }));
        expect((groupe.getByRole('button', { name: 'Avantage : moins' }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.click(groupe.getByRole('button', { name: 'Avantage : plus' }));
        fireEvent.click(groupe.getByRole('button', { name: 'Avantage : plus' }));
        expect(un('Garde').warhammer?.avantage).toBe(2);
        expect(document.querySelector('[data-avantage-de-warhammer]')!.textContent).toContain('+ 20 en combat et en psychologie · gagné ce Round');
        fireEvent.click(groupe.getByRole('button', { name: 'Avantage : moins' }));
        expect(un('Garde').warhammer?.avantage).toBe(1);
    });

    it('propose les douze États du livre, cumulables ; un État unique déjà porté disparaît (C22)', () => {
        const { container } = render(<Carte />);
        const ouvrirLeMenu = () => fireEvent.click(screen.getByTitle('combat.card.status_add'));
        ouvrirLeMenu();
        expect(screen.queryByText('combat.status.presets.poison')).toBeNull();
        expect(screen.getByText('combat.status.presets.hidden')).toBeTruthy();
        fireEvent.click(screen.getByText('Exténué'));
        ouvrirLeMenu(); fireEvent.click(within(container.querySelector('article')!).getAllByText('Exténué').at(-1)!);
        ouvrirLeMenu(); fireEvent.click(screen.getByText('À Terre'));
        expect(un('Garde').statuses.map(s => [s.name, s.duration])).toEqual([['Exténué', 0], ['Exténué', 0], ['À Terre', 0]]);
        expect(container.querySelector('[data-malus-des-etats]')!.textContent).toBe('À Terre − 20 (déplacement) · Exténué 2 − 20 — seul le pire compte : Exténué 2');
        ouvrirLeMenu();
        expect(screen.queryAllByRole('button', { name: /À Terre$/ })).toHaveLength(0);
    });

    it('dit avec qui il est Empoigné, et David y met fin pour les deux (T13)', () => {
        combat().empoigner(un('Garde').id, un('Salundra').id);
        render(<Carte />);
        expect(document.querySelector('[data-empoigne]')!.textContent).toContain('Empoigné avec Salundra');
        fireEvent.click(screen.getByRole('button', { name: 'Fin de l’Empoignade' }));
        expect(document.querySelector('[data-empoigne]')).toBeNull();
        expect(un('Salundra').warhammer).toEqual({ avantage: 0 });
    });

    it('« À cheval », avec la Force de la monture ; mettre pied à terre l’oublie, le reste demeure (T14)', () => {
        combat().empoigner(un('Garde').id, un('Salundra').id); combat().reglerLAvantage(un('Garde').id, 2);
        render(<Carte />);
        const selle = screen.getByRole('button', { name: 'À cheval' });
        expect([selle.getAttribute('aria-pressed'), screen.queryByLabelText('Force de la monture')]).toEqual(['false', null]);
        fireEvent.click(selle);
        expect(un('Garde').warhammer).toMatchObject({ avantage: 2, empoigneAvec: un('Salundra').id, monture: {} });
        const saisir = (texte: string) => {
            const champ = screen.getByLabelText('Force de la monture');
            fireEvent.change(champ, { target: { value: texte } }); fireEvent.blur(champ);
            return un('Garde').warhammer?.monture;
        };
        expect([saisir('45'), saisir('0'), saisir('45'), saisir('4.5'), saisir('45'), saisir('')]).toEqual([{ force: 45 }, {}, { force: 45 }, {}, { force: 45 }, {}]);
        saisir('45');
        act(() => { combat().reglerLAvantage(un('Garde').id, 1); combat().finirLEmpoignade(un('Garde').id); });
        expect(un('Garde').warhammer).toMatchObject({ avantage: 1, monture: { force: 45 } });
        fireEvent.click(screen.getByRole('button', { name: 'À cheval' }));
        expect([un('Garde').warhammer?.avantage, 'monture' in un('Garde').warhammer!, screen.queryByLabelText('Force de la monture')]).toEqual([1, false, null]);
    });

    it('un autre jeu garde ses états et n’a pas d’Avantage', () => {
        ouvrir({});
        render(<Carte />);
        fireEvent.click(screen.getByTitle('combat.card.status_add'));
        expect(screen.getByText('combat.status.presets.poison')).toBeTruthy();
        expect(document.querySelector('[data-avantage-de-warhammer]')).toBeNull();
    });
});

describe('la fin du Round (C17)', () => {
    const auRound = (round: number) => useCombatStore.setState({ round });
    beforeEach(() => {
        combat().reglerLAvantage(un('Garde').id, 2);
        auRound(2);
        combat().reglerLAvantage(un('Salundra').id, 1);
        combat().addStatus(un('Molli').id, { name: 'Empoisonné', icon: '', duration: 0 });
        auRound(3);
    });

    it('coche qui n’a rien gagné, laisse David ajouter l’infériorité, et ne revient pas', () => {
        render(<FinDuRoundDeWarhammer />);
        const panneau = screen.getByRole('region', { name: 'Fin du Round 2' });
        const [garde, salundra] = within(panneau).getAllByRole('checkbox') as HTMLInputElement[];
        expect([garde.checked, salundra.checked]).toEqual([true, false]);
        expect(panneau.textContent).toContain('Molli, Empoisonné');
        fireEvent.click(salundra);
        expect([un('Garde').warhammer?.avantage, un('Salundra').warhammer?.avantage]).toEqual([2, 1]);
        fireEvent.click(within(panneau).getByRole('button', { name: 'Appliquer' }));
        expect([un('Garde').warhammer?.avantage, un('Salundra').warhammer?.avantage]).toEqual([1, 0]);
        expect(screen.queryByRole('region')).toBeNull();
    });

    it('« Ignorer » ne retire rien, et ne revient pas non plus', () => {
        render(<FinDuRoundDeWarhammer />);
        fireEvent.click(screen.getByRole('button', { name: 'Ignorer' }));
        expect([un('Garde').warhammer?.avantage, un('Salundra').warhammer?.avantage]).toEqual([2, 1]);
        expect(screen.queryByRole('region')).toBeNull();
    });
});
