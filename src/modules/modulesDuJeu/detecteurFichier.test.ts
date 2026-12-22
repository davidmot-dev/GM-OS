/**
 * Import et export des préréglages du M314 par fichier — 22/12/2026, demande de David.
 * Spécification : documentation/Planning/2026-12-22-alien-detecteur-import-export-des-plans.md (C1 à C8).
 */
import { describe, expect, it } from 'vitest';
import * as moteur from '../../../outils/alien/modules/detecteur/moteur.mjs';
import { depuisFichier, nomDeFichier, resumeDuFichier, versFichier, FORMAT_DU_FICHIER } from '../../../outils/alien/modules/detecteur/fichier.mjs';

const mj = { role: 'mj' as const };
const agir = (etat: moteur.EtatDetecteur, commande: moteur.CommandeDetecteur) => moteur.appliquerCommande(etat, commande, mj);
const exemple = () => moteur.creerEtat().prereglages[0];
const sansIdNiNom = ({ id: _i, nom: _n, ...contenu }: moteur.EtatDetecteur['prereglages'][number]) => contenu;
/** Le fichier tel qu'on le retouche à la main, pour fabriquer les fautes. */
interface FichierBrut {
    format: string; version: number; nom: string; reglages: Record<string, number>; config?: Record<string, boolean>;
    discret: { porteurId: string; tour?: number; zones: { id: string; nom: string; x: number; y: number; liens: string[] }[]; pions: { limite: number; zoneId: string }[] };
}
const fichierDe = (modifier: (f: FichierBrut) => void = () => {}) => { const f = JSON.parse(versFichier(exemple())) as FichierBrut; modifier(f); return JSON.stringify(f); };
const importer = (etat: moteur.EtatDetecteur, texte: string, nom?: string, prereglageId = 'prereglage-importe') => {
    const lu = depuisFichier(texte);
    return agir(etat, { id: 'importer-prereglage', charge: { prereglageId, nom: nom ?? lu.nom, contenu: lu.contenu } });
};

describe('fichier d’un préréglage du M314', () => {
    it('C3 : l’aller-retour redonne le même préréglage', () => {
        const texte = versFichier(exemple());
        expect(JSON.parse(texte)).toMatchObject({ format: FORMAT_DU_FICHIER, version: 1, nom: 'Exemple — relais à sept salles' });
        const etat = importer(moteur.creerEtat(), texte, 'Relais bis');
        const importe = etat.prereglages.find(p => p.id === 'prereglage-importe')!;
        expect(importe.nom).toBe('Relais bis');
        expect(sansIdNiNom(importe)).toEqual(sansIdNiNom(exemple()));
        expect(versFichier(importe)).toBe(texte.replace('"nom": "Exemple — relais à sept salles"', '"nom": "Relais bis"'));
    });

    it('C7 : ni Tour, ni scan, ni pas dépensés, ni joueur qui oriente ne voyagent', () => {
        const pr = structuredClone(exemple());
        Object.assign(pr.discret!, { tour: 7, joueurPorteurId: 'alice' });
        pr.discret!.pions[0].depense = 2;
        const texte = versFichier(pr);
        expect(texte).not.toMatch(/alice|"tour"|dernierScan|depense|joueurPorteurId/);
        const { contenu } = depuisFichier(texte);
        expect(contenu.discret).toMatchObject({ tour: 1, dernierScan: null, joueurPorteurId: '' });
        expect(contenu.discret.pions.every(p => p.depense === 0)).toBe(true);
    });

    it('résume le fichier et propose un nom de fichier sans accent', () => {
        expect(resumeDuFichier(depuisFichier(versFichier(exemple()))))
            .toBe('Exemple — relais à sept salles · 8 zones · 6 pions · porteur : Rye (PJ, porteur) · intérieur · batterie 5 · raccordé');
        expect(nomDeFichier('Cheiron — pont A')).toBe('cheiron-pont-a.m314.json');
        expect(nomDeFichier('???')).toBe('prereglage.m314.json');
    });

    it('refuse l’export d’un préréglage ancien sans plan', () => {
        expect(() => versFichier({ id: 'vieux', nom: 'Vieux', reglages: exemple().reglages })).toThrow(/ancien/);
    });

    it.each([
        ['pas du JSON', () => '{ pas du json', /JSON lisible/],
        ['un autre format', () => fichierDe(f => { f.format = 'gmos-alien-muthur-configuration'; }), /pas un préréglage du détecteur/],
        ['une version future', () => fichierDe(f => { f.version = 2; }), /Version de fichier inconnue \(2\)/],
        ['plus de 1 Mio', () => fichierDe(f => { f.nom = 'x'.repeat(1024 * 1024); }), /1 Mio/],
        ['un champ manquant', () => fichierDe(f => { delete f.config; }), /champ manquant « config »/],
        ['un champ inconnu', () => fichierDe(f => { f.discret.tour = 3; }), /Plan : champ inconnu « tour »/],
        ['un passage à sens unique', () => fichierDe(f => { f.discret.zones[0].liens.push('hangar'); }), /« Sas principal » mène à « Hangar », mais pas l'inverse/],
        ['un passage vers une zone inconnue', () => fichierDe(f => { f.discret.zones[0].liens.push('pont-b'); }), /zone inconnue \(« pont-b »\)/],
        ['deux zones de même identifiant', () => fichierDe(f => { f.discret.zones[1].id = 'sas'; }), /déjà pris par une autre zone/],
        ['plus de 80 zones', () => fichierDe(f => { f.discret.zones = Array.from({ length: 81 }, (_, i) => ({ id: `z${i}`, nom: `Z${i}`, x: i, y: 0, liens: [] })); }), /81 pour 80/],
        ['un porteur absent', () => fichierDe(f => { f.discret.porteurId = 'personne'; }), /porteur du M314 \(« personne »\) n'est pas parmi les pions/],
        ['un humain à trois zones', () => fichierDe(f => { f.discret.pions[1].limite = 3; }), /« Davis \(PJ\) » : un humain parcourt deux zones/],
        ['un pion dans une zone inconnue', () => fichierDe(f => { f.discret.pions[2].zoneId = 'soute'; }), /zone de départ inconnue/],
        ['un réglage hors bornes', () => fichierDe(f => { f.reglages.contacts = 12; }), /« contacts » : nombre de 0 à 9/],
    ])('C4, C5 : refuse %s en nommant la faute', (_cas, texte, message) => {
        expect(() => depuisFichier(texte())).toThrow(message);
    });

    it('accepte un fichier précédé d’une marque d’ordre des octets', () => {
        expect(depuisFichier('\uFEFF' + versFichier(exemple())).nom).toBe('Exemple — relais à sept salles');
    });
});

describe('commande importer-prereglage', () => {
    it('C1 : crée un nouveau préréglage sans toucher au plan en cours ni au scan', () => {
        let etat = agir(moteur.creerEtat(), { id: 'rappeler-prereglage', charge: { prereglageId: 'exemple-relais' } });
        etat = agir(etat, { id: 'scanner-discret', charge: { tour: 1 } });
        const avant = structuredClone(etat);
        const apres = importer(etat, versFichier(exemple()), 'Relais importé');
        expect(apres.revision).toBe(avant.revision + 1);
        expect({ ...apres, revision: 0, prereglages: [] }).toEqual({ ...avant, revision: 0, prereglages: [] });
        expect(apres.prereglages.map(p => p.nom)).toEqual(['Exemple — relais à sept salles', 'Relais importé']);
    });

    it('C2 : rappeler le préréglage importé donne le même état que l’original', () => {
        const etat = importer(moteur.creerEtat(), versFichier(exemple()), 'Copie');
        const original = agir(etat, { id: 'rappeler-prereglage', charge: { prereglageId: 'exemple-relais' } });
        const copie = agir(etat, { id: 'rappeler-prereglage', charge: { prereglageId: 'prereglage-importe' } });
        expect({ ...copie, revision: 0 }).toEqual({ ...original, revision: 0 });
        expect(copie.discret).toMatchObject({ tour: 1, dernierScan: null });
    });

    it('C6 : un nom déjà pris, même avec une autre casse, n’écrase rien ; la limite de 32 tient', () => {
        const etat = moteur.creerEtat();
        expect(() => importer(etat, versFichier(exemple()))).toThrow(/nom de préréglage est déjà pris/);
        expect(() => importer(etat, versFichier(exemple()), 'EXEMPLE — RELAIS À SEPT SALLES')).toThrow(/déjà pris/);
        expect(() => importer(etat, versFichier(exemple()), 'Autre', 'exemple-relais')).toThrow(/Identifiant de préréglage déjà pris/);
        let plein = etat;
        for (let i = 1; i < 32; i++) plein = importer(plein, versFichier(exemple()), `Copie ${i}`, `copie-${i}`);
        expect(plein.prereglages).toHaveLength(32);
        expect(() => importer(plein, versFichier(exemple()), 'De trop', 'de-trop')).toThrow(/Limite de 32/);
    });

    it('C4 : le moteur refait les contrôles, même si le pupitre est contourné', () => {
        const { contenu } = depuisFichier(versFichier(exemple()));
        const charge = (c: unknown) => ({ id: 'importer-prereglage' as const, charge: { prereglageId: 'pirate', nom: 'Pirate', contenu: c as typeof contenu } });
        const joue = structuredClone(contenu); joue.discret.tour = 4;
        expect(() => agir(moteur.creerEtat(), charge(joue))).toThrow(/repart au Tour 1/);
        const oriente = structuredClone(contenu); oriente.discret.joueurPorteurId = 'alice';
        expect(() => agir(moteur.creerEtat(), charge(oriente))).toThrow(/joueur qui oriente/);
        const bancal = structuredClone(contenu); bancal.discret.zones[0].liens.push('hangar');
        expect(() => agir(moteur.creerEtat(), charge(bancal))).toThrow();
        expect(() => moteur.appliquerCommande(moteur.creerEtat(), charge(contenu), { role: 'joueur', personnageId: 'alice' })).toThrow(/réservée au meneur/);
    });

    it('C8 : la vue d’un joueur ne reçoit ni le préréglage importé ni son plan', () => {
        const etat = importer(moteur.creerEtat(), versFichier(exemple()), 'Plan secret du Cheiron');
        const vue = JSON.stringify(moteur.vuePour(etat, { role: 'joueur', personnageId: 'alice' }));
        expect(vue).not.toMatch(/Plan secret du Cheiron|Laboratoire|prereglages/);
    });

    it('le manifeste déclare la commande pour le seul meneur', async () => {
        const { manifeste } = await import('../../../outils/alien/modules/detecteur/index.mjs');
        expect(manifeste.version).toBe('0.6.0');
        expect(manifeste.commandes.find(c => c.id === 'importer-prereglage')).toEqual({ id: 'importer-prereglage', roles: ['mj'] });
    });
});
