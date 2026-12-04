import { render, screen, cleanup, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PupitrePendragon } from './PupitrePendragon';
import * as passions from '../../../../outils/pendragon/modules/passions';
import { creerRefletPendragon } from './raccordPendragon';
const simulation = vi.hoisted(() => ({ reflet: null as unknown }));
vi.mock('./raccordNatifPendragon', () => ({ lireChevalierNatif: () => ({ reflet: simulation.reflet }), terminerCreationNativePendragon: vi.fn(), terminerRaccordNatifPendragon: vi.fn() }));
afterEach(cleanup);
function preparer() {
    const r = creerRefletPendragon('campagne', 'alice', 'Aélis', { identity_glory: 1500 }, { caracteristiques: [], passions: [], experience: {}, opposes: {}, gloire: 'identity_glory' }, [{ id: 'identity_glory', label: 'Gloire' }]);
    simulation.reflet = r;
    const contexte = { personnages: [{ id: 'alice', nom: 'Aélis' }] }, lecteur = { role: 'mj' as const };
    const etat = passions.appliquerCommande(passions.creerEtat(), { id: 'reflet', charge: r }, lecteur, contexte);
    return { r, vue: passions.vuePour(etat, lecteur, contexte) };
}
it('débloque le formulaire quand le reflet validé a les mêmes valeurs dans un autre ordre', () => {
    const { r, vue } = preparer(), envoyer = vi.fn(async () => ({ ok: true as const }));
    expect(vue.reflets[0]).toEqual(r);
    expect(JSON.stringify(vue.reflets[0])).not.toBe(JSON.stringify(r));
    render(<PupitrePendragon vue={vue} envoyerCommande={envoyer} />);
    expect((screen.getByLabelText('Date ou repère de la journée') as HTMLInputElement).disabled).toBe(false);
    expect(screen.queryByText('Enregistrement en cours…')).toBeNull();
    expect(envoyer).not.toHaveBeenCalled();
});
it('demande une relecture et bloque les gestes quand une valeur native a réellement changé', async () => {
    const { r, vue } = preparer(), envoyer = vi.fn(async () => ({ ok: true as const }));
    simulation.reflet = { ...r, champs: { ...r.champs, identity_glory: 1501 } };
    render(<PupitrePendragon vue={vue} envoyerCommande={envoyer} />);
    await waitFor(() => expect(envoyer).toHaveBeenCalledWith({ id: 'reflet', charge: simulation.reflet }));
    expect(screen.getByText('Enregistrement en cours…')).not.toBeNull();
});
