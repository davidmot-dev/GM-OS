import { describe, it, expect, afterEach } from 'vitest';
import { useRef, useState } from 'react';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { PupitreVaisseauTraveller, VueEquipageVaisseauTraveller } from './VuesVaisseauTraveller';
import * as moteur from '../../../../outils/traveller/vaisseau/moteur.mjs';
import type { CommandeVaisseau, EtatVaisseau } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';

/** TRV-M1 (27/11/2026) — C1 à C7 à l'écran : le pupitre du meneur et la vue de l'équipage, sur le vrai moteur. */
afterEach(cleanup);
const MJ = { role: 'mj' as const };
const PERSONNAGES = { personnages: [{ id: 'kathya', nom: 'Kathya' }, { id: 'erik', nom: 'Erik' }] };

function Banc({ depart }: { depart: EtatVaisseau }) {
    const [etat, setEtat] = useState(depart);
    const courant = useRef(depart);
    const envoyer = async (c: CommandeDeModule): Promise<ResultatDeModule> => {
        try { courant.current = moteur.appliquerCommande(courant.current, c as CommandeVaisseau, MJ); setEtat(courant.current); return { ok: true } as ResultatDeModule; }
        catch (e) { return { ok: false, erreur: (e as Error).message } as ResultatDeModule; }
    };
    return <PupitreVaisseauTraveller vue={moteur.vuePour(etat, MJ, PERSONNAGES)} envoyerCommande={envoyer} />;
}
const avec = (...cs: CommandeVaisseau[]) => cs.reduce<EtatVaisseau>((e, c) => moteur.appliquerCommande(e, c, MJ), moteur.creerEtat());
const BEOWULF: CommandeVaisseau = { id: 'choisir-vaisseau', charge: { modele: 'franc-marchand', nom: 'Beowulf' } };

describe('le pupitre du meneur', () => {
    it('sans vaisseau : choisir le Franc-Marchand du livre', async () => {
        render(<Banc depart={moteur.creerEtat()} />);
        fireEvent.change(screen.getByLabelText('Vaisseau du livre'), { target: { value: 'franc-marchand' } });
        fireEvent.change(screen.getByLabelText('Nom du vaisseau'), { target: { value: 'Beowulf' } });
        fireEvent.click(screen.getByText('Vaisseau du livre', { selector: 'button' }));
        await waitFor(() => expect(document.querySelector('[data-nom-du-vaisseau]')!.textContent).toBe('Beowulf'));
        expect(document.body.textContent).toContain('Franc-Marchand, Type A — 200 t — p. 190');
        expect(document.querySelector('[data-valeurs-du-vaisseau]')!.textContent).toContain('21/21 t');
    });

    it('un poste confié à Kathya, puis le saut : Astrogation, Ingénieur, sortie de l’Espace-S', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        fireEvent.change(screen.getByLabelText('Occupant du poste'), { target: { value: 'kathya' } });
        fireEvent.click(screen.getByText('Ajouter un poste'));
        await waitFor(() => expect(document.querySelector('[data-postes]')!.textContent).toContain('Kathya'));
        fireEvent.click(screen.getByText('Préparer le saut'));
        await waitFor(() => expect(document.querySelector('[data-etape-astrogation]')!.textContent).toContain('MD −1'));
        fireEvent.change(screen.getByLabelText('Effet de l’Astrogation'), { target: { value: '2' } });
        fireEvent.click(screen.getAllByText('Valider')[0]!);
        await waitFor(() => expect(document.querySelector('[data-etape-ingenieur]')!.textContent).toContain('MD +2'));
        fireEvent.change(screen.getByLabelText('Effet de l’Ingénieur'), { target: { value: '1' } });
        fireEvent.click(screen.getByText('Valider'));
        await waitFor(() => expect(document.querySelector('[data-issue-du-saut]')!.textContent).toMatch(/Saut réussi : \d+ heures/));
        fireEvent.click(screen.getByText('Sortie de l’Espace-S'));
        await waitFor(() => expect(screen.getByText('Préparer le saut')).toBeTruthy());
        expect(document.querySelector('[data-valeurs-du-vaisseau]')!.textContent).toContain('1/21 t');
    });

    it('un refus du moteur s’affiche (saut trop long)', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        fireEvent.change(screen.getByLabelText('Parsecs'), { target: { value: '2' } });
        fireEvent.click(screen.getByText('Préparer le saut'));
        await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('ne va pas au-delà de 1 parsec'));
    });

    it('la période de maintenance : le total du livre, puis « Payée »', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        expect(document.querySelector('[data-periode]')!.textContent).toMatch(/Total206.529 Cr/);
        fireEvent.click(screen.getByText('Payée'));
        await waitFor(() => expect(document.querySelector('[data-periodes-passees]')!.textContent).toContain('payée'));
    });
});

describe('la vue de l’équipage', () => {
    it('lecture seule : jauges, postes, saut en cours, dernière période', () => {
        const e = avec(BEOWULF, { id: 'poste', charge: { poste: { role: 'Pilote', nom: 'Kathya', personnageId: 'kathya' } } },
            { id: 'preparer-saut', charge: { parsecs: 1 } }, { id: 'effet-astrogation', charge: { effet: 0 } },
            { id: 'effet-ingenieur', charge: { effet: 0, des: [1, 2, 3, 4, 5, 6] } }, { id: 'periode', charge: { statut: 'payee' } });
        render(<VueEquipageVaisseauTraveller vue={moteur.vuePour(e, { role: 'joueur', personnageId: 'kathya' })} />);
        expect(document.querySelector('[data-saut-en-cours]')!.textContent).toContain('169 heures');
        expect(document.querySelector('[data-jauge="Carburant"]')!.textContent).toContain('1 / 21 t');
        expect(document.body.textContent).toContain('Kathya');
        expect(document.querySelector('[data-derniere-periode]')!.textContent).toContain('Période 1 payée');
        expect(document.querySelectorAll('button')).toHaveLength(0);
    });
});

/** TRV-M2 (28/11/2026) — l'onglet « Commerce » sur le vrai moteur : escale, caisse, passagers, spéculation, tablette. */
describe('l’onglet Commerce', () => {
    const tous = (d: number) => Array.from({ length: 200 }, () => d);
    const ouvrir = () => fireEvent.click(document.querySelector('[data-onglet-commerce]')!);

    it('noter l’escale et la destination par leur profil, puis une semaine d’amarrage débitée', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        ouvrir();
        fireEvent.change(screen.getByLabelText('Nom du monde (escale)'), { target: { value: 'Regina' } });
        fireEvent.change(screen.getByLabelText('Profil (escale)'), { target: { value: 'A788899-C' } });
        fireEvent.click(screen.getByText('Noter'));
        await waitFor(() => expect(document.querySelector('[data-monde-actuel]')!.textContent).toContain('Astroport A · Population 8 · NT 12 · Loi 9'));
        expect(document.querySelector('[data-monde-actuel]')!.textContent).toMatch(/HtRi/);
        fireEvent.change(screen.getByLabelText('Parsecs jusqu’à la destination'), { target: { value: '2' } });
        fireEvent.change(screen.getByLabelText('Nom du monde (destination)'), { target: { value: 'Jenghe' } });
        fireEvent.change(screen.getByLabelText('Profil (destination)'), { target: { value: 'B544548-9' } });
        fireEvent.click(screen.getAllByText('Noter')[1]!);
        await waitFor(() => expect(document.querySelector('[data-destination]')!.textContent).toContain('Parsecs 2'));
        fireEvent.click(screen.getByText('Semaine d’amarrage'));
        await waitFor(() => expect(document.querySelector('[data-mouvements]')!.textContent).toContain('Amarrage, Regina, semaine 1'));
        expect(document.querySelector('[data-barre-du-commerce]')!.textContent).toMatch(/Caisse du bord : [−-]\d/);
    });

    it('embarquer les passagers trouvés : la caisse encaisse, l’équipage les voit à bord', async () => {
        const des = [3, 3, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
        render(<Banc depart={avec(BEOWULF, { id: 'escale', charge: { monde: { nom: 'Regina', profil: 'A788899-C' } } } as CommandeVaisseau,
            { id: 'destination', charge: { parsecs: 2, monde: { nom: 'Jenghe', profil: 'B544548-9' } } } as CommandeVaisseau,
            { id: 'chercher-passagers', charge: { effet: 2, intendant: 1, des } } as CommandeVaisseau)} />);
        ouvrir();
        expect(document.querySelector('[data-offre-passagers]')!.textContent).toContain('Supérieure+4314');
        fireEvent.change(screen.getByLabelText('Passagers supérieure à embarquer'), { target: { value: '3' } });
        fireEvent.change(screen.getByLabelText('Passagers inférieure à embarquer'), { target: { value: '4' } });
        fireEvent.click(screen.getByText('Embarquer'));
        await waitFor(() => expect(document.querySelector('[data-a-bord]')!.textContent).toContain('3 × supérieure → Jenghe'));
        expect(document.querySelector('[data-caisse]')!.textContent).toMatch(/47.200 Cr/);
    });

    it('acheter chez un fournisseur de Rocher : la marchandise passe en soute', async () => {
        render(<Banc depart={avec(BEOWULF, { id: 'escale', charge: { monde: { nom: 'Rocher', profil: 'A000000-C' } } } as CommandeVaisseau,
            { id: 'chercher-fournisseur', charge: { type: 'courtier', effet: 1, courtier: 1, des: tous(3) } } as CommandeVaisseau)} />);
        ouvrir();
        expect(document.querySelector('[data-fournisseur]')!.textContent).toContain('Minéraux communs60 t80 %800');
        fireEvent.change(screen.getByLabelText('Tonnes de Minéraux communs à acheter'), { target: { value: '20' } });
        fireEvent.click(screen.getAllByText('Acheter')[5]!);
        await waitFor(() => expect(document.querySelector('[data-en-soute]')!.textContent).toContain('Minéraux communs20 t'));
        expect(document.querySelector('[data-caisse]')!.textContent).toMatch(/[−-]16.000 Cr/);
    });

    it('la tablette voit la caisse et la soute, sans bouton', () => {
        const e = avec(BEOWULF, { id: 'escale', charge: { monde: { nom: 'Rocher', profil: 'A000000-C' } } } as CommandeVaisseau,
            { id: 'chercher-fournisseur', charge: { type: 'courtier', effet: 1, courtier: 1, des: tous(3) } } as CommandeVaisseau,
            { id: 'acheter', charge: { d66: 16, tonnes: 20 } } as CommandeVaisseau);
        render(<VueEquipageVaisseauTraveller vue={moteur.vuePour(e, { role: 'joueur', personnageId: 'kathya' })} />);
        expect(document.querySelector('[data-caisse-equipage]')!.textContent).toMatch(/[−-]16.000 Cr/);
        expect(document.querySelector('[data-jauge="Soute"]')!.textContent).toContain('20 / 80 t');
        expect(document.querySelector('[data-commerce-equipage]')!.textContent).toContain('Minéraux communs, 20 t');
        expect(document.querySelectorAll('button')).toHaveLength(0);
    });
});
