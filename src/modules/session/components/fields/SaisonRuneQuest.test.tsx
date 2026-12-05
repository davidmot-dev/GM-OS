import { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { SaisonRuneQuest } from './SaisonRuneQuest';
import { MagieEtProgressionRuneQuest } from './CartesRuneQuest';
import { CLE_ETAT_RUNEQUEST, lireLEtat } from '../../../dice/systemes/progressionDeRuneQuest';
import type { RegleDeRuneQuest } from '../../../dice/systemes/runequest';
import type { SheetTemplate } from '../../../../data/defaultSheetTemplates';

/**
 * **La carte « La saison »** — RuneQuest, registre § 320, lot 1, T4 (05/12/2026), sur le dessin A
 * choisi par David : l'activité et son coût, les coches de la saison, un seul « Lancer la fin de
 * saison », « Confirmer » ligne à ligne, « Saison suivante », « Annuler » (C1 à C13).
 */

const CARS = { for: 'for', con: 'con', tai: 'tai', dex: 'dex', int: 'int', pou: 'pou', cha: 'cha' } as const;
const RQ: RegleDeRuneQuest = {
    derives: { caracteristiques: CARS },
    magie: { pm: 'points_de_magie', pmMax: 'pm_max', pou: 'pou', cultes: [] },
    progression: { runes: ['rune_air'], opposees: [], passions: ['passion1'], categories: { competences: 'mod_manipulation' } },
    saison: { richesse: 'richesse_lunars' },
};
const SANS_LUNARS: RegleDeRuneQuest = { ...RQ, saison: undefined };
const COMPETENCES = ['epee_large', 'esquive', 'marchandage', 'intendance', 'agriculture', 'elevage', 'chant'];
const LIBELLES: Record<string, string> = {
    epee_large: 'Épée large', esquive: 'Esquive', marchandage: 'Marchandage', intendance: 'Intendance',
    agriculture: 'Agriculture', elevage: 'Élevage', chant: 'Chant',
};
const FICHE = {
    id: 'tpl-rq', name: 'RuneQuest', sections: [
        { id: 'competences', label: 'Compétences', fields: COMPETENCES.map(id => ({ id, label: LIBELLES[id], type: 'number' })) },
        { id: 'modificateurs', label: 'Modificateurs', fields: [{ id: 'mod_manipulation', label: 'Manipulation', type: 'number' }] },
        { id: 'runes', label: 'Runes', fields: [{ id: 'rune_air', label: 'Air', type: 'number' }] },
        { id: 'passions', label: 'Passions', fields: [{ id: 'passion1', label: 'Passion 1', type: 'number' }] },
    ],
} as unknown as SheetTemplate;
const VASANA = {
    for: 16, con: 12, tai: 10, dex: 11, int: 15, pou: 15, cha: 19, mod_manipulation: 5, richesse_lunars: 145,
    epee_large: 80, esquive: 35, marchandage: 30, intendance: 25, agriculture: 20, elevage: 15, chant: 10, rune_air: 75, passion1: 70,
};

/** Des dés en file, par nombre de faces. */
const des = (files: Record<number, number[]>) => (faces: number) => files[faces]?.shift() ?? 1;

/** La fiche garde ce que la carte écrit, comme l'éditeur : un geste après l'autre voit la fiche à jour. */
function Harnais({ depart, regle = RQ, de, journal }: { depart: Record<string, unknown>; regle?: RegleDeRuneQuest; de?: (f: number) => number; journal: (l: string) => void }) {
    const [valeurs, setValeurs] = useState(depart);
    return (
        <>
            <pre data-testid="fiche">{JSON.stringify(valeurs)}</pre>
            <SaisonRuneQuest regle={regle} sections={FICHE.sections} valeurs={valeurs} appliquer={m => setValeurs(v => ({ ...v, ...m }))} consigner={journal} de={de} />
        </>
    );
}
const fiche = () => JSON.parse(screen.getByTestId('fiche').textContent!) as Record<string, unknown>;
const etat = () => lireLEtat(fiche());
const monter = (depart: Record<string, unknown> = VASANA, opts: { regle?: RegleDeRuneQuest; de?: (f: number) => number } = {}) => {
    const journal = vi.fn();
    render(<Harnais depart={depart} journal={journal} {...opts} />);
    return journal;
};
const avecEtat = (e: Record<string, unknown>) => ({ ...VASANA, [CLE_ETAT_RUNEQUEST]: { version: 1, malusDesRunes: {}, runesInspirees: [], coches: [], ...e } });
const choisir = (activite: string) => fireEvent.click(screen.getByRole('button', { name: activite }));
const ligne = (cle: string) => document.querySelector(`[data-ligne-saison="${cle}"]`) as HTMLElement;

afterEach(cleanup);

describe('l’activité de la saison (C3, C4, C5, C13)', () => {
    it('entraînement : le coût de la table, payé à « Commencer » sur les lunars de la fiche', () => {
        const journal = monter();
        choisir('Entraînement');
        fireEvent.change(screen.getByLabelText('Aptitude de la saison'), { target: { value: 'esquive' } });
        fireEvent.change(screen.getByLabelText('Catégorie de l’entraînement'), { target: { value: 'professionnelle' } });
        expect((screen.getByLabelText('Coût de l’activité') as HTMLInputElement).value).toBe('60');
        fireEvent.click(screen.getByRole('checkbox', { name: 'Compétence de culte (moitié prix)' }));
        expect((screen.getByLabelText('Coût de l’activité') as HTMLInputElement).value).toBe('30');
        fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
        expect(fiche().richesse_lunars).toBe(115);
        expect(etat().activite).toEqual({ genre: 'entrainement', champ: 'esquive', cout: 30 });
        expect(document.querySelector('[data-activite-en-cours]')!.textContent).toContain('En cours : entraînement — Esquive, 30 L payés');
        expect(journal).toHaveBeenLastCalledWith('Saison — entraînement — Esquive commence ; 30 L payés (145 → 115 L) (p. 416-418).');
    });

    it('sans assez de lunars : refus, la somme manquante, rien d’écrit', () => {
        monter({ ...VASANA, richesse_lunars: 40 });
        choisir('Entraînement');
        fireEvent.change(screen.getByLabelText('Aptitude de la saison'), { target: { value: 'esquive' } });
        fireEvent.change(screen.getByLabelText('Catégorie de l’entraînement'), { target: { value: 'professionnelle' } });
        fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
        expect(screen.getByRole('status').textContent).toBe('Il manque 20 L : 60 L demandés, 40 L sur la fiche.');
        expect(etat().activite).toBeUndefined();
        expect(fiche().richesse_lunars).toBe(40);
    });

    it('un coût mis à 0 (un service) commence sans payer', () => {
        monter({ ...VASANA, richesse_lunars: 0 });
        choisir('Entraînement');
        fireEvent.change(screen.getByLabelText('Aptitude de la saison'), { target: { value: 'esquive' } });
        fireEvent.change(screen.getByLabelText('Coût de l’activité'), { target: { value: '0' } });
        fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
        expect(etat().activite).toEqual({ genre: 'entrainement', champ: 'esquive', cout: 0 });
    });

    it('au-dessus de 75 % : refusé, avec la raison (C5)', () => {
        monter();
        choisir('Recherche');
        fireEvent.change(screen.getByLabelText('Aptitude de la saison'), { target: { value: 'epee_large' } });
        fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
        expect(screen.getByRole('status').textContent).toBe('Épée large est à 80 % : au-dessus de 75 %, elle ne progresse plus que par l\'expérience (p. 416-417).');
        expect(etat().activite).toBeUndefined();
    });

    it('une activité en cours remplace le choix ; « Abandonner » la retire (C3)', () => {
        monter(avecEtat({ activite: { genre: 'pou-temple', cout: 500 } }));
        expect(screen.queryByRole('button', { name: 'Commencer' })).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Abandonner' }));
        expect(etat().activite).toBeUndefined();
        expect(screen.getByRole('group', { name: 'Activité de la saison' })).toBeTruthy();
    });

    it('pilote 2.5.0, sans lunars nommés : l’activité commence, le coût se retire à la main (C13)', () => {
        const journal = monter(VASANA, { regle: SANS_LUNARS });
        expect(document.querySelector('[data-lunars]')!.textContent).toContain('Le pilote ne nomme pas les lunars');
        choisir('POU au temple');
        fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
        expect(etat().activite).toEqual({ genre: 'pou-temple', cout: 500 });
        expect(fiche().richesse_lunars).toBe(145);
        expect(journal.mock.calls.at(-1)![0]).toContain('500 L à retirer à la main');
    });
});

describe('les coches de la saison (C1, C2)', () => {
    it('quatre coches entre les aventures, marquées, puis le refus', () => {
        monter(avecEtat({ coches: ['esquive'] }));
        const coche = (c: string) => {
            fireEvent.change(screen.getByLabelText('Compétence entre les aventures'), { target: { value: c } });
            fireEvent.click(within(document.querySelector('[data-coches-de-la-saison]') as HTMLElement).getByRole('button', { name: 'Cocher' }));
        };
        const options = () => [...(screen.getByLabelText('Compétence entre les aventures') as HTMLSelectElement).options].map(o => o.value);
        expect(options()).not.toContain('esquive');
        expect(options()).not.toContain('rune_air');
        for (const c of ['marchandage', 'intendance', 'agriculture', 'elevage']) coche(c);
        expect(etat().entreLesAventures).toEqual(['marchandage', 'intendance', 'agriculture', 'elevage']);
        expect(document.querySelector('[data-compteur-entre]')!.textContent).toBe('4 / 4');
        expect(document.querySelector('[data-coche-saison="marchandage"]')!.textContent).toContain('entre les aventures');
        expect(document.querySelector('[data-coche-saison="esquive"]')!.textContent).not.toContain('entre les aventures');
        coche('chant');
        expect(screen.getByRole('status').textContent).toBe('Quatre compétences au plus entre les aventures (p. 416).');
    });

    it('absent plus d’une demi-saison : les coches entre les aventures partent, la liste se ferme', () => {
        monter(avecEtat({ coches: ['esquive', 'marchandage'], entreLesAventures: ['marchandage'] }));
        fireEvent.click(screen.getByRole('checkbox', { name: /Absent plus d’une demi-saison/ }));
        expect(etat()).toMatchObject({ absentDemiSaison: true, coches: ['esquive'], entreLesAventures: [] });
        expect((screen.getByLabelText('Compétence entre les aventures') as HTMLSelectElement).disabled).toBe(true);
    });
});

describe('la fin de saison (C6 à C11)', () => {
    it('un test d’expérience comme avant : rien sans « Confirmer », puis la coche s’efface', () => {
        monter(avecEtat({ coches: ['esquive'] }), { de: des({ 100: [71], 6: [4] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (1)' }));
        expect(fiche().esquive).toBe(35);
        expect(ligne('esquive').textContent).toContain('71 + 5 = 76');
        fireEvent.click(within(ligne('esquive')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().esquive).toBe(39);
        expect(etat().coches).toEqual([]);
        expect(ligne('esquive').textContent).toContain('écrit');
    });

    it('le test de gain de POU : (21 − 15) × 5 = 30 %, +1 annoncé, et le renvoi aux attributs (C8)', () => {
        const journal = monter(avecEtat({ testDePou: true }), { de: des({ 100: [12], 3: [1] }) });
        expect(document.querySelector('[data-coche-saison="pou"]')!.textContent).toContain('POU 15 : 30 %');
        fireEvent.click(within(document.querySelector('[data-coche-saison="pou"]') as HTMLElement).getByRole('radio', { name: '+1' }));
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (1)' }));
        fireEvent.click(within(ligne('__pou')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().pou).toBe(16);
        expect(etat().testDePou).toBe(false);
        expect(journal.mock.calls.at(-1)![0]).toBe('Saison — POU : 12 contre 30 % ; 15 → 16 (p. 418) — voir « Attributs calculés ».');
    });

    it('au temple, le test de POU se lance sans coche, et l’activité se clôt avec lui (C9)', () => {
        monter(avecEtat({ activite: { genre: 'pou-temple', cout: 500 } }), { de: des({ 100: [5], 3: [3] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (1)' }));
        fireEvent.click(within(ligne('__pou')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().pou).toBe(17);
        expect(etat().activite).toBeUndefined();
    });

    it('la fin d’un entraînement : 1D6−1, sans test (C6)', () => {
        monter(avecEtat({ activite: { genre: 'entrainement', champ: 'esquive', cout: 60 } }), { de: des({ 6: [4] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (1)' }));
        expect(ligne('__activite').textContent).toContain('sans test');
        expect(ligne('__activite').textContent).toContain('+3 % → 38 %');
        fireEvent.click(within(ligne('__activite')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().esquive).toBe(38);
        expect(etat().activite).toBeUndefined();
    });

    it('une recherche malchanceuse : 1D6−2 = −1 % (Vasana, p. 417, C7)', () => {
        monter(avecEtat({ activite: { genre: 'recherche', champ: 'esquive' } }), { de: des({ 100: [60], 6: [1] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (1)' }));
        expect(ligne('__activite').textContent).toContain('60 + 5 = 65');
        fireEvent.click(within(ligne('__activite')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().esquive).toBe(34);
    });

    it('une caractéristique : rien à la première saison, « Saison suivante », puis l’étude (C10)', () => {
        const journal = monter(avecEtat({ coches: ['esquive'], activite: { genre: 'caracteristique', car: 'dex', champ: 'dex', voie: 'etude', saison: 1, cout: 0 } }),
            { de: des({ 100: [90, 10], 6: [1], 3: [3] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (2)' }));
        expect(ligne('__activite').textContent).toContain('saison 1 / 2 : rien à lancer');
        expect(within(ligne('__activite')).queryByRole('button', { name: 'Confirmer' })).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Saison suivante' }));
        expect(etat()).toMatchObject({ coches: [], activite: { saison: 2 } });
        expect(journal.mock.calls.at(-1)![0]).toBe('Saison suivante : coches effacées (p. 415) ; DEX par l’étude — saison 2 / 2.');
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (1)' }));
        expect(ligne('__activite').textContent).toContain('50 %');
        fireEvent.click(within(ligne('__activite')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().dex).toBe(13);
        expect(etat().activite).toBeUndefined();
    });

    // « Saison suivante » le rouvre : voir l'essai de la caractéristique (C10), qui relance après elle.
    it('un seul lancer par saison : grisé après le lancer, même après « Confirmer » (C11, David le 06/12)', () => {
        const de = vi.fn(des({ 100: [71, 20], 6: [4, 1] }));
        monter(avecEtat({ coches: ['esquive', 'marchandage'] }), { de });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (2)' }));
        const lancer = () => screen.getByRole('button', { name: /^Lancer la fin de saison/ }) as HTMLButtonElement;
        expect(lancer().disabled).toBe(true);
        expect(lancer().title).toContain('Saison suivante');
        fireEvent.click(lancer());
        expect(de).toHaveBeenCalledTimes(4);
        expect(ligne('esquive').textContent).toContain('71 + 5 = 76');
        fireEvent.click(within(ligne('esquive')).getByRole('button', { name: 'Confirmer' }));
        expect(lancer().disabled).toBe(true);
        fireEvent.click(screen.getByRole('button', { name: 'Saison suivante' }));
        expect(document.querySelector('[data-ligne-saison]')).toBeNull();
    });

    it('« Ignorer » n’écrit rien ; « Annuler » rend la fiche d’avant (C11)', () => {
        monter(avecEtat({ coches: ['esquive', 'marchandage'] }), { de: des({ 100: [71, 80], 6: [4, 2] }) });
        fireEvent.click(screen.getByRole('button', { name: 'Lancer la fin de saison (2)' }));
        fireEvent.click(within(ligne('marchandage')).getByRole('button', { name: 'Ignorer' }));
        expect(fiche().marchandage).toBe(30);
        fireEvent.click(within(ligne('esquive')).getByRole('button', { name: 'Confirmer' }));
        expect(fiche().esquive).toBe(39);
        fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
        expect(fiche().esquive).toBe(35);
        expect(etat().coches).toEqual(['esquive', 'marchandage']);
    });
});

describe('la carte voisine (D4)', () => {
    it('« Magie et progression » garde ses coches et renvoie à « La saison »', () => {
        render(<MagieEtProgressionRuneQuest regle={RQ} sections={FICHE.sections} valeurs={avecEtat({ coches: ['esquive'] })} appliquer={vi.fn()} consigner={vi.fn()} />);
        expect(document.querySelector('[data-coche="esquive"]')).not.toBeNull();
        expect(screen.queryByText(/Lancer les tests/)).toBeNull();
        expect(document.querySelector('[data-renvoi-saison]')!.textContent).toBe('La fin de saison se lance dans la carte « La saison » (p. 415-418).');
    });
});
