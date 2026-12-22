// @vitest-environment jsdom
/** La section « Échanger un préréglage » du pupitre du M314 — 22/12/2026 (C1, C4, C5, C6 à l'écran). */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { useState } from 'react';
import * as moteur from '../../../outils/alien/modules/detecteur/moteur.mjs';
import { EchangeDePrereglages } from '../../../outils/alien/modules/detecteur/echange-vues.mjs';
import { versFichier } from '../../../outils/alien/modules/detecteur/fichier.mjs';

let etat: moteur.EtatDetecteur;
const telechargements: { nom: string; texte: Promise<string> }[] = [];
function Banc() {
    const [, rafraichir] = useState(0);
    const envoyer = async (id: string, charge: unknown) => {
        try { etat = moteur.appliquerCommande(etat, { id, charge } as moteur.CommandeDetecteur, { role: 'mj' }); rafraichir(n => n + 1); return true; }
        catch { return false; }
    };
    return <EchangeDePrereglages prereglages={moteur.vuePour(etat, { role: 'mj' }).prereglages!} envoyer={envoyer} occupe={false} />;
}
const deposer = async (vue: ReturnType<typeof render>, texte: string, nom = 'plan.m314.json') => {
    const fichier = new File([texte], nom, { type: 'application/json' });
    await act(async () => fireEvent.change(vue.getByLabelText('Fichier du préréglage à importer'), { target: { files: [fichier] } }));
};
beforeEach(() => {
    etat = moteur.creerEtat(); telechargements.length = 0;
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn((b: Blob) => { telechargements.push({ nom: '', texte: b.text() }); return 'blob:essai'; }), revokeObjectURL: vi.fn() }));
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { telechargements[telechargements.length - 1].nom = this.download; });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('exporte le préréglage choisi en fichier .m314.json', async () => {
    const vue = render(<Banc />);
    fireEvent.click(vue.getByRole('button', { name: 'Exporter ce préréglage' }));
    expect(telechargements[0].nom).toBe('exemple-relais-a-sept-salles.m314.json');
    expect(await telechargements[0].texte).toBe(versFichier(etat.prereglages[0]));
    expect(vue.getByRole('status').textContent).toContain('exporté');
});

it('importe un fichier après résumé et renommage, sans toucher au plan en cours', async () => {
    const vue = render(<Banc />), planAvant = structuredClone(etat.discret);
    await deposer(vue, versFichier(etat.prereglages[0]));
    await waitFor(() => expect(vue.getByRole('group', { name: 'Confirmer l’import' })).toBeTruthy());
    expect(vue.getByText(/8 zones · 6 pions · porteur : Rye/)).toBeTruthy();
    expect(vue.getByRole('alert').textContent).toContain('déjà pris');
    const confirmer = vue.getByRole('button', { name: 'Confirmer l’import' }) as HTMLButtonElement;
    expect(confirmer.disabled).toBe(true);
    fireEvent.change(vue.getByLabelText('Nom du nouveau préréglage'), { target: { value: 'Cheiron' } });
    expect(confirmer.disabled).toBe(false);
    await act(async () => fireEvent.click(confirmer));
    expect(etat.prereglages.map(p => p.nom)).toEqual(['Exemple — relais à sept salles', 'Cheiron']);
    expect(etat.discret).toEqual(planAvant);
    expect(vue.getByRole('status').textContent).toContain('« Cheiron » importé');
    expect(vue.queryByRole('group', { name: 'Confirmer l’import' })).toBeNull();
});

it('refuse un fichier incohérent en nommant la faute, et rien ne change', async () => {
    const vue = render(<Banc />), avant = structuredClone(etat);
    const f = JSON.parse(versFichier(etat.prereglages[0])); f.discret.zones[0].liens.push('hangar');
    await deposer(vue, JSON.stringify(f));
    await waitFor(() => expect(vue.getByRole('alert').textContent).toContain('Import refusé.'));
    expect(vue.getByRole('alert').textContent).toContain('« Sas principal » mène à « Hangar », mais pas l\'inverse');
    expect(vue.queryByRole('group', { name: 'Confirmer l’import' })).toBeNull();
    expect(etat).toEqual(avant);
});

it('annuler oublie le fichier lu', async () => {
    const vue = render(<Banc />);
    await deposer(vue, versFichier(etat.prereglages[0]));
    await waitFor(() => expect(vue.getByRole('group', { name: 'Confirmer l’import' })).toBeTruthy());
    fireEvent.click(vue.getByRole('button', { name: 'Annuler' }));
    expect(vue.queryByRole('group', { name: 'Confirmer l’import' })).toBeNull();
    expect(etat.prereglages).toHaveLength(1);
});
