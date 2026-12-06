// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import * as colonie from '../../../../outils/alien/modules/colonie/moteur.mjs';
import type { CommandeColonie, EtatColonie } from '../../../../outils/alien/modules/colonie/moteur.mjs';

// La fiche du titulaire est lue dans le magasin de campagne : ici, une réserve fixée par l'essai.
const lecture = vi.hoisted(() => ({ reponse: null as null | { base: number; detail: string } | { erreur: string } }));
vi.mock('./ficheDuTitulaire', () => ({ reserveProposee: (_p: string, t: { pj: boolean } | null) => (t?.pj ? lecture.reponse : null) }));
const { PupitreColonie, VueColonieJoueur } = await import('./VuesColonie');

/** **La colonie d'ALIEN à l'écran** — registre § 326, T6 (06/12/2026) : pupitre du meneur, tablette. */
afterEach(() => { cleanup(); vi.restoreAllMocks(); lecture.reponse = null; });
const mj = { role: 'mj' as const }, alice = { role: 'joueur' as const, personnageId: 'alice' };
const personnages = [{ id: 'alice', nom: 'Alice' }, { id: 'bob', nom: 'Bob' }];

function hote(depart: EtatColonie, lecteur: typeof mj | typeof alice, Vue: typeof PupitreColonie) {
    let etat = depart;
    const commandes: string[] = [];
    const props = () => ({
        vue: colonie.vuePour(etat, lecteur, { personnages }),
        envoyerCommande: async (c: { id: string; charge: unknown }) => {
            try { etat = colonie.appliquerCommande(etat, c as CommandeColonie, lecteur); commandes.push(c.id); rendu.rerender(<Vue {...props()} />); return { ok: true as const }; }
            catch (e) { return { ok: false as const, erreur: (e as Error).message }; }
        },
    });
    const rendu = render(<Vue {...props()} />);
    return { rendu, etat: () => etat, commandes };
}
const cliquer = async (el: HTMLElement) => { await act(async () => { fireEvent.click(el); }); };
const soumettre = async (el: HTMLElement) => { await act(async () => { fireEvent.submit(el); }); };
const changer = async (el: HTMLElement, value: string) => { await act(async () => { fireEvent.change(el, { target: { value } }); }); };
const d6 = (v: number) => (v - 0.5) / 6;
function des(...valeurs: number[]) {
    const file = [...valeurs];
    vi.spyOn(Math, 'random').mockImplementation(() => { const r = file.shift(); if (r === undefined) throw new Error('Plus de dés.'); return r; });
}
/** Une colonie fondée par le moteur : 4 partout, Moral 3 (mission « Siège »), Alice Superviseure, Bob Marshal. */
function fondee(initiatives: string[] = []): EtatColonie {
    const c = (e: EtatColonie, id: string, charge: unknown) => colonie.appliquerCommande(e, { id, charge } as CommandeColonie, mj);
    let e = c(colonie.creerEtat(), 'fondation', { geste: 'ouvrir' });
    e = c(e, 'fondation', { geste: 'champs', nom: 'Hadley', planete: 'LV-426', missionId: 'siege' });
    for (const attribut of ['economie', 'potentiel', 'productivite', 'maintenance', 'science', 'moral']) e = c(e, 'fondation', { geste: 'd3', attribut, valeur: 4 });
    const postes = { superviseur: { id: 'alice', nom: 'Alice', pj: true }, directeur: null, marshal: { id: 'pnj-1', nom: 'Hicks', pj: false },
        prospecteur: null, delegue: null, ingenieur: null, scientifique: null };
    return c(e, 'fonder', { initiatives, postes });
}

describe('fonder la colonie (C1, C2, C14)', () => {
    it('les cinq étapes : nom, mission, D3+1, initiatives dans le quota, équipe', async () => {
        const h = hote(colonie.creerEtat(), mj, PupitreColonie);
        const { getByRole, getByLabelText, getByText, queryByText } = h.rendu;
        await cliquer(getByRole('button', { name: 'Fonder une colonie' }));
        const nom = getByRole('form', { name: 'Nom et planète' });
        fireEvent.change(within(nom).getByLabelText('Nom de la colonie'), { target: { value: 'Tessera-4' } });
        fireEvent.change(within(nom).getByLabelText('Potentiel de la région'), { target: { value: '2' } });
        await soumettre(nom);
        expect(h.etat().brouillon).toMatchObject({ nom: 'Tessera-4', potentielRegion: 2 });
        await changer(getByLabelText('Mission principale'), 'mines-et-raffinage');
        expect(h.etat().brouillon!.missionId).toBe('mines-et-raffinage');
        await cliquer(getByRole('button', { name: '3 Attributs' }));
        for (const a of ['Économie', 'Potentiel', 'Productivité', 'Maintenance', 'Science', 'Moral']) await changer(getByLabelText(`D3+1 : ${a}`), '3');
        // Mines et raffinage : Éco +1, Potentiel −1, Productivité +2, Moral −1 ; région +2 au Potentiel.
        expect(getByText(/^Total 21 — Inceptor \(6-30\)/)).toBeTruthy();
        await cliquer(getByRole('button', { name: /initiatives de départ/ }));
        await cliquer(getByLabelText(/Faible imposition/));
        await cliquer(getByLabelText(/Libre entreprise/));
        expect(getByText(/1 politique\(s\) à la fois/)).toBeTruthy();
        await cliquer(getByLabelText(/Libre entreprise/));
        expect(queryByText(/1 politique\(s\) à la fois/)).toBeNull();
        await cliquer(getByRole('button', { name: /5 Équipe/ }));
        await changer(getByLabelText('Titulaire : Superviseur colonial'), 'alice');
        await changer(getByLabelText('Titulaire : Marshal civil'), '__pnj');
        const pnj = getByLabelText('Nom du PNJ : Marshal civil');
        fireEvent.change(pnj, { target: { value: 'Reyes' } }); fireEvent.blur(pnj);
        await cliquer(getByRole('button', { name: 'Fonder la colonie' }));
        expect(h.etat().colonie).toMatchObject({ nom: 'Tessera-4', cycle: 1, initiatives: [{ initiativeId: 'faible-imposition' }] });
        expect(h.etat().colonie!.postes.superviseur).toEqual({ id: 'alice', nom: 'Alice', pj: true });
        expect(h.etat().colonie!.postes.marshal).toMatchObject({ nom: 'Reyes', pj: false });
        expect(getByRole('heading', { name: 'La colonie — Tessera-4' })).toBeTruthy();
    });
});

describe('la fiche et la fin de Cycle (C6 à C9, C12)', () => {
    it('« Lancer » un attribut ; une fin de Cycle entière, la réserve lue sur la fiche', async () => {
        const h = hote(fondee(), mj, PupitreColonie);
        const { getByRole, getByText } = h.rendu;
        des(d6(6), d6(1), d6(6), d6(2));
        await cliquer(getByRole('button', { name: 'Lancer Économie' }));
        expect(getByText(/2 succès/)).toBeTruthy();

        await cliquer(getByRole('button', { name: 'Commencer la fin du Cycle 1' }));
        des(d6(4), d6(2));
        await cliquer(getByRole('button', { name: 'Tirer 1 D66 d’incident' }));
        expect(getByText(/42 gardé/)).toBeTruthy();
        await cliquer(getByRole('button', { name: 'Confirmer la phase 1' }));
        // Le Marshal est un PNJ : réserve à la main. Alice : lue sur sa fiche.
        lecture.reponse = { base: 7, detail: 'Empathie 5 + COMMANDEMENT 2' };
        await cliquer(getByRole('button', { name: 'Confirmer la phase 2' }));
        expect(getByRole('alert').textContent).toMatch(/Tous les postes occupés/);
    });

    it('les tests d’officier : réserve proposée, aide, dés en ligne ; pas de « Forcer » sans l’I.A.', async () => {
        lecture.reponse = { base: 7, detail: 'Empathie 5 + COMMANDEMENT 2' };
        let e = fondee(['faible-imposition']);
        e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'commencer' } }, mj);
        des(d6(4), d6(2)); e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'incidents' } }, mj);
        e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'confirmer' } }, mj);
        const h = hote(e, mj, PupitreColonie);
        const { getByRole, getByText, queryByRole } = h.rendu;
        const superviseur = getByRole('form', { name: 'Test : Superviseur colonial' });
        expect((within(superviseur).getByLabelText(/Réserve/) as HTMLInputElement).value).toBe('7');
        expect(getByText('Lu sur la fiche : Empathie 5 + COMMANDEMENT 2')).toBeTruthy();
        fireEvent.change(within(superviseur).getByLabelText('Aide'), { target: { value: '1' } });
        des(d6(6), d6(1), d6(2), d6(3), d6(4), d6(5), d6(1), d6(2), d6(6)); // 8 dés, un 6.
        await soumettre(superviseur);
        expect(h.etat().colonie!.finDeCycle!.commandement.superviseur).toMatchObject({ base: 7, aide: 1, succes: 1, detail: 'Empathie 5 + COMMANDEMENT 2' });
        expect(getByText(/Empathie 5 \+ COMMANDEMENT 2 \+ aide 1 = 8 dés/)).toBeTruthy();
        const marshal = getByRole('form', { name: 'Test : Marshal civil' });
        expect((within(marshal).getByLabelText(/Réserve/) as HTMLInputElement).value).toBe('');
        fireEvent.change(within(marshal).getByLabelText(/Réserve/), { target: { value: '2' } });
        des(d6(6), d6(6));
        await soumettre(marshal);
        expect(getByText(/2 succès : \+1 Moral/)).toBeTruthy();
        expect(queryByRole('button', { name: /Forcer/ })).toBeNull();
        expect(getByText(/Poste vacant : pas de test, Économie inchangé/)).toBeTruthy();
        await cliquer(getByRole('button', { name: 'Confirmer la phase 2' }));
        expect(getByText(/Confirmer la phase 3/)).toBeTruthy();
        await cliquer(getByRole('button', { name: 'Confirmer la phase 3' }));
        await cliquer(getByLabelText_(h, /Collectivisme/));
        expect(getByText(/1 en cours, 0 place/)).toBeTruthy();
        await cliquer(getByLabelText_(h, /Collectivisme/));
        await cliquer(getByRole('button', { name: 'Clore le Cycle 1' }));
        expect(h.etat().colonie).toMatchObject({ cycle: 2, finDeCycle: null });
        expect(getByRole('region', { name: 'Cycles passés' }).textContent).toMatch(/Cycle 1 — Inceptor/);
    });

    it('« Forcer » : avec les Améliorations de l’I.A., une seule fois par Cycle', async () => {
        let e = fondee(['ameliorations-de-l-ia']);
        e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'commencer' } }, mj);
        des(d6(4), d6(2)); e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'incidents' } }, mj);
        e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'confirmer' } }, mj);
        des(d6(6), d6(1)); e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'tester', poste: 'superviseur', base: 2 } }, mj);
        des(d6(1)); e = colonie.appliquerCommande(e, { id: 'cycle', charge: { geste: 'tester', poste: 'marshal', base: 1 } }, mj);
        const h = hote(e, mj, PupitreColonie);
        const { getAllByRole, queryAllByRole } = h.rendu;
        expect(getAllByRole('button', { name: 'Forcer (I.A., une fois)' })).toHaveLength(2);
        des(d6(6)); // Marshal : le 1 relancé donne 6, un succès : plus de −1 au Moral.
        await cliquer(getAllByRole('button', { name: 'Forcer (I.A., une fois)' })[1]);
        expect(h.etat().colonie!.finDeCycle!.commandement.marshal).toMatchObject({ force: true, des: [6], desAvantForce: [1] });
        expect(queryAllByRole('button', { name: 'Forcer (I.A., une fois)' })).toHaveLength(0);
    });
});

function getByLabelText_(h: ReturnType<typeof hote>, texte: RegExp) { return h.rendu.getByLabelText(texte); }

describe('la tablette (C11)', () => {
    it('lit la fiche, sans aucun bouton', () => {
        const h = hote(fondee(['faible-imposition']), alice, VueColonieJoueur);
        const { getByRole, getByText, queryAllByRole } = h.rendu;
        expect(getByRole('heading', { name: 'La colonie — Hadley' })).toBeTruthy();
        expect(getByText('Lecture seule — la meneuse tient la colonie')).toBeTruthy();
        expect(getByText(/Faible imposition — encore 2 Cycles/)).toBeTruthy();
        expect(h.rendu.getAllByText('vacant', { selector: 'span' })).toHaveLength(5);
        expect(queryAllByRole('button')).toHaveLength(0);
    });
    it('avant la fondation, la tablette attend', () => {
        const h = hote(colonie.creerEtat(), alice, VueColonieJoueur);
        expect(h.rendu.getByText(/pas encore fondé de colonie/)).toBeTruthy();
    });
});
