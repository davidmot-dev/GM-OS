import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

/**
 * **Le panneau de l'Oracle** — premier essai du panneau, registre § 327 (06/12/2026) : sous la
 * réponse, « Le livre en parle » ouvre le livre à la page (C1) ; une pastille de source se déplie
 * sur les pages que cite sa fiche (C2, C6), sans changer ses gestes « non relue » et « ⚑ » (C5).
 * Les magasins et le service sont simulés ; seule la réponse du service compte ici.
 */
const FICHE = 'systems/torg/rules/sante-et-blessures.md';
const TORG = { cle: 'jeu', titre: 'Torg Eternity', chemin: '\\\\CLOUDDAVID\\Media\\Torg.pdf', decalage: 2 };

const hoisted = vi.hoisted(() => ({
    generateTextStream: vi.fn(),
}));

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (cle: string, defaut?: unknown) => (typeof defaut === 'string' ? defaut : (defaut as { defaultValue?: string })?.defaultValue ?? cle) }),
}));
vi.mock('../../../store/useSessionStore', () => ({ useSessionStore: () => ({ isAIPanelOpen: true, toggleAIPanel: vi.fn() }) }));
vi.mock('../../../stores/useAIStore', () => ({ useAIStore: () => ({ activeProvider: 'ollama', setProvider: vi.fn() }) }));
vi.mock('../../../stores/useGemStore', () => ({
    useGemStore: () => ({ gems: [{ id: 'sage', name: 'Le Sage', icon: 'BookOpen', description: '', baseInstructions: '' }] }),
}));
vi.mock('../../session/useSessionOSStore', () => {
    const etat = { sessions: [], campaigns: [], activeCampaignId: null };
    return { useSessionOSStore: Object.assign((choix: (e: typeof etat) => unknown) => choix(etat), { getState: () => etat }) };
});
vi.mock('../lacunes/useJournalDesLacunes', () => {
    const etat = { questions: [], oublier: () => {}, noter: () => {} };
    return {
        useJournalDesLacunes: Object.assign((choix: (e: typeof etat) => unknown) => choix(etat), { getState: () => etat }),
        regrouperLesLacunes: () => [],
    };
});
vi.mock('../useFileDAttente', () => ({ useFileDAttente: () => ({ requetes: [], abandonner: vi.fn() }), depuisQuand: () => '' }));
vi.mock('../AIService', () => ({ aiService: { generateTextStream: hoisted.generateTextStream } }));

const { default: AIChatPanel } = await import('./AIChatPanel');

let disque: Record<string, string>;
const readDoc = vi.fn(async (chemin: string) => disque[chemin] ?? null);
const writeDoc = vi.fn(async (chemin: string, contenu: string) => { disque[chemin] = contenu; return true; });
const ouvrir = vi.fn();

beforeEach(() => {
    disque = {
        'systems/torg/livres.json': JSON.stringify([TORG]),
        [FICHE]: '---\nrelu: false\n---\nChoc (p. 117). Voir p. 82, 116-118 ; p. 123, 129.',
    };
    readDoc.mockClear(); writeDoc.mockClear();
    ouvrir.mockReset().mockResolvedValue({ ouvert: true, titre: TORG.titre, pagePdf: 119, alaPage: true });
    (window as unknown as { appBridge: unknown }).appBridge = { ai: { readDoc, writeDoc }, livres: { ouvrir } };
    hoisted.generateTextStream.mockReset().mockImplementation(async (_q, surJeton, _statut, _gem, _options, surSources) => {
        surSources([{ path: FICHE, relu: false, provenance: 'regles' }], undefined, {
            aCherche: true, jugement: false, penchant: 'regles',
            leLivreEnParle: [{ titre: 'Choc', page: 117 }], livreDeLIndex: { racine: 'systems/torg', cle: 'jeu' },
        });
        surJeton('Au-delà du Choc, le héros tombe KO.');
    });
});

async function demander() {
    render(<AIChatPanel />);
    const saisie = screen.getByRole('textbox');
    fireEvent.change(saisie, { target: { value: 'combien de Choc avant le KO ?' } });
    await act(async () => { fireEvent.keyDown(saisie, { key: 'Enter' }); });
    await screen.findByText('Au-delà du Choc, le héros tombe KO.');
}

describe('l’Oracle ouvre le livre à la page (§ 327)', () => {
    it('C1 : « Le livre en parle : Choc p. 117 » ouvre le livre de base à la page 117', async () => {
        await demander();
        await act(async () => { fireEvent.click(await screen.findByRole('button', { name: /Livre, p\. 117$/ })); });
        expect(ouvrir).toHaveBeenCalledWith({ racine: 'systems/torg', cle: 'jeu', page: 117 });
    });

    it('C2, C6 : la pastille ne lit rien avant d’être dépliée, puis montre les pages de la fiche', async () => {
        await demander();
        const pastille = screen.getByRole('button', { name: 'sante-et-blessures.md' });
        expect(pastille.getAttribute('aria-expanded')).toBe('false');
        expect(readDoc).not.toHaveBeenCalledWith(FICHE);
        await act(async () => { fireEvent.click(pastille); });
        expect(pastille.getAttribute('aria-expanded')).toBe('true');
        const rangee = await waitFor(() => {
            const r = document.querySelector(`[data-pages-de-la-fiche="${FICHE}"]`);
            expect(r).not.toBeNull();
            return r as HTMLElement;
        });
        await within(rangee).findByRole('button', { name: /Livre, p\. 129$/ });
        expect([...rangee.querySelectorAll('[data-livre-a-la-page]')].map(b => b.getAttribute('data-livre-a-la-page')))
            .toEqual(['82', '116', '117', '123', '129']);
        await act(async () => { fireEvent.click(within(rangee).getByRole('button', { name: /Livre, p\. 82$/ })); });
        expect(ouvrir).toHaveBeenLastCalledWith({ racine: 'systems/torg', cle: 'jeu', page: 82 });
        await act(async () => { fireEvent.click(pastille); });
        expect(document.querySelector('[data-pages-de-la-fiche]')).toBeNull();
    });

    it('C5 : « non relue » et « ⚑ » gardent leurs gestes, et ne déplient rien', async () => {
        await demander();
        expect(screen.getByRole('button', { name: '⚑' })).toBeTruthy();
        await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'non relue' })); });
        await screen.findByText('relue');
        expect(writeDoc).toHaveBeenCalledWith(FICHE, expect.stringContaining('relu: true'));
        expect(document.querySelector('[data-pages-de-la-fiche]')).toBeNull();
        expect(screen.getByRole('button', { name: 'sante-et-blessures.md' }).getAttribute('aria-expanded')).toBe('false');
    });
});
