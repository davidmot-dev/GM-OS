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

/** TRV-M3 (28/11/2026) — l'onglet « Combat » sur le vrai moteur : préparation, Initiative, attaque, tablette. */
describe('l’onglet Combat', () => {
    const arme = (e: EtatVaisseau) => {
        let x = moteur.appliquerCommande(e, { id: 'monture', charge: { vaisseau: 'voyageurs', monture: 'tourelle-simple' } } as CommandeVaisseau, MJ);
        x = moteur.appliquerCommande(x, { id: 'armer', charge: { vaisseau: 'voyageurs', montureId: x.vaisseau!.armes[0]!.id, place: 0, arme: 'laser-pulse' } } as CommandeVaisseau, MJ);
        return x;
    };
    const ouvrir = () => fireEvent.click(document.querySelector('[data-onglet-combat]')!);

    it('commencer, ajouter la Corvette du livre, lancer l’Initiative', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        ouvrir();
        fireEvent.click(screen.getByText('Commencer le combat'));
        await waitFor(() => expect(document.querySelector('[data-etat-du-combat]')!.textContent).toContain('Préparation'));
        fireEvent.change(screen.getByLabelText('Nom de l’adversaire'), { target: { value: 'Le Charognard' } });
        fireEvent.click(screen.getByText('Ajouter un adversaire'));
        await waitFor(() => expect(document.body.textContent).toContain('Le Charognard — Corvette de patrouille, 400 t'));
        expect(document.querySelector('[data-armement]:not([data-armement="voyageurs"])')!.textContent).toContain('Rampe de missiles');
        expect(document.body.textContent).toContain('Armement (4 montures)');
        fireEvent.change(screen.getByLabelText('Total de 2D + Pilote'), { target: { value: '9' } });
        fireEvent.click(screen.getByText('Lancer l’Initiative'));
        await waitFor(() => expect(document.querySelector('[data-etat-du-combat]')!.textContent).toMatch(/Round 1 — Phase de manœuvre — Ordre : .*Beowulf \(10\)/));
    });

    it('l’attaque des Voyageurs : les MD affichés, l’Effet saisi, le coup au journal', async () => {
        const e = [{ id: 'combat-commencer', charge: {} }, { id: 'adversaire', charge: { modele: 'corvette-de-patrouille', nom: 'Le Charognard', zone: 'longue' } },
            { id: 'initiative', charge: { total: 9 } }, { id: 'phase-suivante', charge: {} }].reduce((x, c) => moteur.appliquerCommande(x, c as CommandeVaisseau, MJ), arme(avec(BEOWULF)));
        render(<Banc depart={e} />);
        expect(document.querySelector('[data-md-attaque]')!.textContent).toContain('portée Longue −2, laser pulsé +2 = MD +0');
        fireEvent.change(screen.getByLabelText('Effet de l’attaque'), { target: { value: '3' } });
        fireEvent.click(screen.getByText('Valider'));
        await waitFor(() => expect(document.querySelector('[data-journal-du-combat]')!.textContent).toContain('Beowulf tire (Laser pulsé) sur Le Charognard'));
    });

    it('la tablette voit le combat, sans bouton', () => {
        const e = [{ id: 'combat-commencer', charge: {} }, { id: 'adversaire', charge: { modele: 'corvette-de-patrouille', nom: 'Le Charognard', zone: 'moyenne' } }]
            .reduce((x, c) => moteur.appliquerCommande(x, c as CommandeVaisseau, MJ), avec(BEOWULF));
        render(<VueEquipageVaisseauTraveller vue={moteur.vuePour(e, { role: 'joueur', personnageId: 'kathya' })} />);
        expect(document.querySelector('[data-combat-equipage]')!.textContent).toContain('Combat — préparation');
        expect(document.querySelector('[data-jauge="Le Charognard"]')!.textContent).toContain('Moyenne160 / 160');
        expect(document.querySelectorAll('button')).toHaveLength(0);
    });
});

/** TRV-M4 (28/11/2026) — l'onglet « Atlas » sur le vrai moteur : noter, proposer et garder, voyager, tablette. */
describe('l’onglet Atlas', () => {
    const DES = [4, 4, 3, 4, 3, 4, 3, 4, 4, 5, 4, 4, 2, 3, 3, 4, 4, 2, 4, 3, 4, 5, 5, 3, 4, 4, 3, 4, 5, 4, 3, 3];
    const ouvrir = () => fireEvent.click(document.querySelector('[data-onglet-atlas]')!);
    const hex = (h: string) => fireEvent.click(document.querySelector(`[data-hex="${h}"]`)!);
    const c = (id: string, charge: Record<string, unknown>) => ({ id, charge }) as CommandeVaisseau;

    it('noter un monde de la campagne dans un hexagone vide', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        ouvrir();
        expect(document.querySelectorAll('[data-hex]')).toHaveLength(80);
        hex('0305');
        fireEvent.change(screen.getByLabelText('Nom du nouveau monde'), { target: { value: 'Jenghe' } });
        fireEvent.change(screen.getByLabelText('Profil du nouveau monde'), { target: { value: 'B544548-9' } });
        fireEvent.click(screen.getByText('Noter le monde'));
        await waitFor(() => expect(document.querySelector('[data-fiche-du-monde="jenghe"]')!.textContent).toContain('choisi par le meneur'));
        expect(document.querySelector('[data-monde-sur-la-carte="0305"]')!.textContent).toContain('Jenghe');
    });

    it('la proposition du livre : la garder et la nommer', async () => {
        render(<Banc depart={avec(BEOWULF, c('generer-monde', { hex: '0305', des: DES }))} />);
        ouvrir();
        hex('0305');
        expect(document.querySelector('[data-proposition="0305"]')!.textContent).toContain('B666788-7  M S  G Ag Ga Ri');
        fireEvent.change(screen.getByLabelText('Nom du monde proposé'), { target: { value: 'Pixie' } });
        fireEvent.click(screen.getByText('Garder'));
        await waitFor(() => expect(document.querySelector('[data-fiche-du-monde="pixie"]')!.textContent).toContain('généré selon le livre'));
        expect(document.querySelector('[data-fiche-du-monde="pixie"]')!.textContent).toContain('Culture : 24 Honorable');
    });

    it('la destination prise sur la carte donne ses parsecs au commerce', async () => {
        render(<Banc depart={avec(BEOWULF, c('noter-monde', { monde: { nom: 'Regina', profil: 'A788899-C', hex: '0104' } }),
            c('noter-monde', { monde: { nom: 'Jenghe', profil: 'B544548-9', hex: '0305' } }), c('escale', { mondeId: 'regina' }))} />);
        ouvrir();
        hex('0305');
        fireEvent.click(screen.getByText('Destination (2 parsecs)'));
        fireEvent.click(document.querySelector('[data-onglet-commerce]')!);
        await waitFor(() => expect(document.querySelector('[data-destination]')!.textContent).toContain('Parsecs 2'));
    });

    it('la tablette voit la carte des mondes connus seulement', () => {
        const e = avec(BEOWULF, c('noter-monde', { monde: { nom: 'Regina', profil: 'A788899-C', hex: '0104', connu: true } }),
            c('noter-monde', { monde: { nom: 'Secret', profil: 'C544548-9', hex: '0707' } }));
        render(<VueEquipageVaisseauTraveller vue={moteur.vuePour(e, { role: 'joueur', personnageId: 'kathya' })} />);
        expect(document.querySelector('[data-atlas-equipage]')!.textContent).toContain('Regina');
        expect(document.querySelector('[data-atlas-equipage]')!.textContent).not.toContain('Secret');
        expect(document.querySelectorAll('button')).toHaveLength(0);
    });
});

/** TRV-M5 (28/11/2026) — Garde Haute : l'armement dans l'onglet Combat, l'onglet « Flotte », la tablette. */
describe('Garde Haute : armement et bataille de flottes', () => {
    const f = (geste: string, charge: Record<string, unknown> = {}) => ({ id: 'flotte', charge: { ...charge, geste } }) as CommandeVaisseau;

    it('une baie de torpilles se monte et se charge depuis l’armement ; les Points d’emport s’affichent', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        fireEvent.click(document.querySelector('[data-onglet-combat]')!);
        fireEvent.change(screen.getByLabelText('Monture à ajouter'), { target: { value: 'baie-p' } });
        fireEvent.change(screen.getByLabelText('Arme de la monture'), { target: { value: 'baie-p-torpilles' } });
        fireEvent.click(screen.getByText('Ajouter'));
        await waitFor(() => expect(document.querySelector('[data-points-d-emport]')!.textContent).toContain('Points d’emport : 1 / 2'));
        fireEvent.change(screen.getByLabelText('Munition, petite baie'), { target: { value: 't-nucleaire' } });
        await waitFor(() => expect(document.querySelector('[data-armement="voyageurs"]')!.textContent).toContain('36'));
        expect((screen.getByLabelText('Munition, petite baie') as HTMLSelectElement).value).toBe('t-nucleaire');
    });

    it('l’onglet Flotte : commencer, ajouter le vaisseau des Voyageurs et la Corvette, déplier la fiche calculée', async () => {
        render(<Banc depart={avec(BEOWULF)} />);
        fireEvent.click(document.querySelector('[data-onglet-flotte]')!);
        fireEvent.click(screen.getByText('Commencer la bataille'));
        await waitFor(() => expect(document.querySelector('[data-etat-de-la-bataille]')!.textContent).toContain('Préparation'));
        fireEvent.change(screen.getByLabelText('Fiche de départ, camp a'), { target: { value: 'voyageurs' } });
        fireEvent.click(document.querySelector('[data-flotte="a"]')!.querySelector('.trv-ligne:last-child button')!);
        await waitFor(() => expect(document.querySelector('[data-flotte="a"]')!.textContent).toContain('Beowulf'));
        fireEvent.click(document.querySelector('[data-flotte="b"]')!.querySelector('.trv-ligne:last-child button')!);
        await waitFor(() => expect(document.querySelector('[data-flotte="b"]')!.textContent).toContain('Corvette de patrouille'));
        const carte = document.querySelector('[data-flotte="b"] [data-unite-de-flotte]')!;
        fireEvent.click([...carte.querySelectorAll('button')].find(b => b.textContent === 'Fiche')!);
        await waitFor(() => expect(carte.querySelector('[data-fiche-de-flotte]')!.textContent).toContain('Coque ajustée46'));
        expect(carte.textContent).toContain('Tourelles — Laser à faisceau');
    });

    it('le tir de flotte affiche sa formule, puis part au journal', async () => {
        const e = avec(BEOWULF, f('commencer', { zone: 'courte' }), f('unite', { camp: 'a', type: 'vaisseau', fiche: { nom: 'Panthère', tonnage: 500_000, coque: 366_666, blindage: 17, nt: 15, poussee: 6 } }),
            f('unite', { camp: 'b', type: 'vaisseau', modele: 'corvette-de-patrouille' }));
        const a = e.flotte!.unites[0]!.id;
        const pret = [f('arme', { unite: a, systeme: 'baie-p', arme: 'faisceau-particules', nombre: 50 }), f('initiative', { des: [3, 3, 3, 3] }), f('phase')]
            .reduce((x, cmd) => moteur.appliquerCommande(x, cmd, MJ), e);
        render(<Banc depart={pret} />);
        fireEvent.click(document.querySelector('[data-onglet-flotte]')!);
        expect(document.querySelector('[data-formule-de-tir]')!.textContent).toContain('(6 − 2) × 10 × 50 = 2');
        fireEvent.click(screen.getByText(/Résoudre le tir/));
        await waitFor(() => expect(document.querySelector('[data-journal-de-flotte]')!.textContent).toContain('Panthère tire (50 × petites baies'));
        expect(document.querySelector('[data-flotte="b"]')!.textContent).toContain('0 / 46');
    });

    it('la tablette voit la bataille, sans le vaisseau amiral adverse ni bouton', () => {
        let e = avec(BEOWULF, f('commencer'), f('unite', { camp: 'a', type: 'vaisseau', voyageurs: true }), f('unite', { camp: 'b', type: 'vaisseau', modele: 'corvette-de-patrouille' }));
        e = moteur.appliquerCommande(e, f('camp', { camp: 'b', amiral: e.flotte!.unites[1]!.id }), MJ);
        render(<VueEquipageVaisseauTraveller vue={moteur.vuePour(e, { role: 'joueur', personnageId: 'kathya' })} />);
        expect(document.querySelector('[data-flotte-equipage]')!.textContent).toContain('Bataille de flottes — préparation — Portée Très longue');
        expect(document.querySelector('[data-flotte-equipage]')!.textContent).not.toContain('★');
        expect(document.querySelectorAll('button')).toHaveLength(0);
    });
});
