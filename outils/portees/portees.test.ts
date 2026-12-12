import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { porteeEntre } from '../../src/modules/map/echelle/porteeEntre';
import { armesDeLaFiche, champsDesArmes } from '../../src/modules/map/echelle/porteeDeLArme';
import type { GameDriver } from '../../src/types/drivers';
import type { EchelleDeCarte } from '../../src/modules/map/echelle/echelle';

/*
 * **Les pilotes de T21, passés par `porteeEntre`** — chantier « L'échelle des cartes et les portées
 * des pilotes » (documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md). Un cas du
 * livre par façon de compter, sur une carte de combat où 1 case = 1,5 m. Les pilotes sont ceux
 * qu'écrit `finir_les_portees.mjs` dans `Export Dirvers/corriges/` ; absents, l'essai échoue.
 *   npx vitest run --maxWorkers=4 --config outils/portees/vitest.config.mts
 */
const dossier = 'Export Dirvers/corriges';
if (!fs.existsSync(dossier)) throw new Error(`Dossier absent : ${dossier} — relancer finir_les_portees.mjs.`);

describe('les portées des pilotes (T21)', () => {
    // adm-zip ne lit rien sous jsdom (les tableaux d'octets n'y sont pas ceux de Node) : un Node à part lit l'archive.
    const pilote = (fichier: string) => JSON.parse(execFileSync(process.execPath, ['-e',
        "process.stdout.write(new (require('adm-zip'))(process.argv[1]).readAsText('state.json'))", `${dossier}/${fichier}`],
    { maxBuffer: 64 * 1024 * 1024 }).toString('utf8')).gameDriver as GameDriver;
    // Une carte de combat : 1 case = 1,5 m, 50 px la case.
    const echelle: EchelleDeCarte = {
        caseEnPixels: 50, decalage: { x: 0, y: 0 }, valeurDUneCase: 1.5, unite: 'm',
        provenance: { taille: 'calee', valeur: 'calee' }, acceptee: true,
    };
    const a = { x: 0, y: 0 };
    const aMetres = (m: number) => ({ x: (m / 1.5) * 50, y: 0 });
    const mesurer = (driver: GameDriver, metres: number, arme?: { nom: string; portee: string }) => porteeEntre(a, aMetres(metres), { echelle, gridSize: 50, tactical: driver.tactical, arme });
    const verifier = (nom: string, fait: () => void) => it(nom, fait);

    verifier('COC : deux pions à 60 m → Moyenne (C12)', () => {
        const r = mesurer(pilote('COC-2.3.0.gmos-driver'), 60);
        assert.equal(r.bande.category, 'Moyenne');
        assert.equal(r.distance.valeur, 60);
    });
    verifier('COC : pions voisins (1,5 m) → au contact', () => {
        assert.equal(mesurer(pilote('COC-2.3.0.gmos-driver'), 1.5).bande.category, 'Contact');
    });
    verifier('Pendragon : 150 m → Longue −10 ; 250 m → hors de portée des armes de jet', () => {
        const p = pilote('Pendragon-2.5.0.gmos-driver');
        assert.deepEqual([mesurer(p, 150).bande.category, mesurer(p, 150).bande.modifier], ['Longue', -10]);
        assert.match(mesurer(p, 250).bande.label, /hors de portée/);
    });
    verifier('Cthulhu Hack : 30 m → Loin ; 55 m → Distant', () => {
        const p = pilote('Cthulhu-Hack-1.5.0.gmos-driver');
        assert.match(mesurer(p, 30).bande.label, /^Loin/);
        assert.match(mesurer(p, 55).bande.label, /^Distant/);
    });
    verifier('Alien (zones) : aucune bande calculée, les cinq à choisir', () => {
        const r = mesurer(pilote('Alien-1.13.0.gmos-driver'), 30);
        assert.equal(r.bande, null);
        assert.equal(r.raison, 'zones');
        assert.equal(r.aChoisir.length, 5);
    });
    verifier('Traveller : arme de 50 m, cible à 80 m → longue portée, MD −2 ; à 10 m → courte, MD +1 ; à 250 m → hors de portée', () => {
        const p = pilote('Traveller-2.4.0.gmos-driver');
        const arme = { nom: 'Fusil', portee: '50 m' };
        assert.deepEqual([mesurer(p, 80, arme).bande.category, mesurer(p, 80, arme).bande.modifier], ['Longue', -2]);
        assert.deepEqual([mesurer(p, 10, arme).bande.category, mesurer(p, 10, arme).bande.modifier], ['Courte', 1]);
        assert.equal(mesurer(p, 250, arme).raison, 'hors-de-portee');
    });
    verifier('Traveller : les armes de la fiche se lisent par le motif', () => {
        const p = pilote('Traveller-2.4.0.gmos-driver');
        const fiche = { arme_1: 'Pistolet', arme_1_portee: '10 m', arme_2: 'Fusil', arme_2_portee: '50 m' };
        assert.deepEqual(armesDeLaFiche(fiche, champsDesArmes(p)), [{ nom: 'Pistolet', portee: '10 m' }, { nom: 'Fusil', portee: '50 m' }]);
    });
    verifier('RuneQuest : arc de 90 m, cible à 120 m → portée moyenne (compétence ÷ 2) ; à 200 m → hors de portée', () => {
        const p = pilote('RuneQuest-2.8.0.gmos-driver');
        const arme = { nom: 'Arc composite', portee: '90 m' };
        assert.match(mesurer(p, 120, arme).bande.label, /÷ 2/);
        assert.equal(mesurer(p, 200, arme).raison, 'hors-de-portee');
        assert.deepEqual(armesDeLaFiche({ tir1_nom: 'Arc', tir1_portee: '90 m', tir1: 45 }, champsDesArmes(p)), [{ nom: 'Arc', portee: '90 m' }]);
    });
    verifier('Torg : « 3-10/25/40 », cible à 30 m → Longue −4 ; à 60 m → Extrême −8', () => {
        const p = pilote('Torg-Eternity-2.1.0.gmos-driver');
        const arme = { nom: 'Pistolet', portee: '3-10/25/40' };
        assert.deepEqual([mesurer(p, 30, arme).bande.category, mesurer(p, 30, arme).bande.modifier], ['Longue', -4]);
        assert.deepEqual([mesurer(p, 60, arme).bande.category, mesurer(p, 60, arme).bande.modifier], ['Extrême', -8]);
    });
    verifier('Delta Green : portée de base 15 m, cible à 40 m → du double au quintuple, −40 %', () => {
        const p = pilote('Delta-Green-2.3.0.gmos-driver');
        const r = mesurer(p, 40, { nom: 'Glock 17', portee: '15 m' });
        assert.equal(r.bande.modifier, -40);
    });
    verifier('Nephilim : pistolet de 100 m, cible à 250 m → tir impossible (hors de portée)', () => {
        assert.equal(mesurer(pilote('Nephilim-2.2.0.gmos-driver'), 250, { nom: '9 mm', portee: '100 m' }).raison, 'hors-de-portee');
    });
    verifier('Rêve de Dragon : arbalète « 15/30/70 », cible à 50 m → tranche extrême −5 ; à 80 m → hors de portée', () => {
        const p = pilote('Reve-de-Dragon-2.2.0.gmos-driver');
        const arme = { nom: 'Arbalète', portee: '15/30/70' };
        assert.equal(mesurer(p, 50, arme).bande.modifier, -5);
        assert.equal(mesurer(p, 80, arme).raison, 'hors-de-portee');
    });
    verifier('Maléfices : pistolet « 5/30 », cible à 40 m → Longue −1', () => {
        const r = mesurer(pilote('Malefices-2.3.0.gmos-driver'), 40, { nom: 'Pistolet', portee: '5/30' });
        assert.equal(r.bande.modifier, -1);
    });
    verifier('Barbarians : arc (22 m), cible à 70 m → Longue (quatre facteurs) −2', () => {
        const r = mesurer(pilote('Barbarians-of-Lemuria-2.1.0.gmos-driver'), 70, { nom: 'Arc', portee: '22 m' });
        assert.equal(r.bande.modifier, -2);
    });
    verifier('Degenesis : « 20/40 », cible à 30 m → portée longue −4 dés', () => {
        const p = pilote('Degenesis-2.4.0.gmos-driver');
        assert.equal(mesurer(p, 30, { nom: 'Fusil', portee: '20/40' }).bande.modifier, -4);
        assert.deepEqual(armesDeLaFiche({ arme1: 'Fusil', arme1_portee: '20/40', arme1_degats: '2D' }, champsDesArmes(p)), [{ nom: 'Fusil', portee: '20/40' }]);
    });
    verifier('Vampire : arme de 20 m, cible à 35 m → au-delà de la portée effective, −2 dés', () => {
        assert.equal(mesurer(pilote('Vampire-2.3.0.gmos-driver'), 35, { nom: 'Pistolet', portee: '20 m' }).bande.modifier, -2);
    });
    verifier('Crimes : revolver de 25 m, cible à 40 m → −1 réussite (modificateur 0) ; à 60 m → hors de portée', () => {
        const p = pilote('Crimes-1.1.0.gmos-driver');
        const arme = { nom: 'Revolver', portee: '25 m' };
        assert.match(mesurer(p, 40, arme).bande.label, /−1 réussite/);
        assert.equal(mesurer(p, 60, arme).raison, 'hors-de-portee');
    });
});
