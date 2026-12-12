// Les portées des pilotes — chantier « L'échelle des cartes et les portées des pilotes », T21
// (documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md, registre § 349).
//
// Chaque pilote reçoit sa façon de compter (`tactical.mesure`) et des bandes lues dans la fiche
// « distances et portées » de son corpus, relue contre le livre (docs/systems/<jeu>/rules/
// distances-et-portees.md, page citée en fin de fiche). Seul le bloc `tactical` change, avec la
// version ; l'identifiant du pilote et sa fiche ne bougent pas.
//
// Deux décisions de David du 12/12 :
//  - les armes rangées en champs numérotés s'écrivent par un motif : « arme{n} » et
//    « arme{n}_portee » (Delta Green, Degenesis, Traveller, RuneQuest) ;
//  - quand le livre ne donne pas un modificateur à ajouter au jet (une difficulté, une compétence
//    divisée, un niveau requis, un Désavantage), le modificateur vaut 0 et le libellé dit la règle.
//
// Une bande absente d'un jeu « distance » retomberait sur la valeur par défaut d'Alien, en cases
// (`GridEngine.getRangeInfo`) : ces jeux déclarent les cinq bandes. Une bande sans largeur (son
// seuil égal à celui d'avant) n'est jamais atteinte et ne dessine pas de cercle ; l'extrême
// ramasse tout ce qui est au-delà de la longue.
//
// Part de la dernière version livrée de chaque pilote (export du 21/11 au 09/12, ou pilote
// corrigé déjà réimporté) ; écrit dans Export Dirvers/corriges/. Lancer depuis la racine :
//   node outils/portees/finir_les_portees.mjs
// La consigne de réimport est dans Export Dirvers/corriges/LISEZ-MOI-portees.md.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
import { createJiti } from 'jiti';

const jiti = createJiti(import.meta.url);
const { controlerLePilote } = await jiti.import('../../src/modules/forge/rules/controlesDuPilote.ts');

const b = (label, maxUnits, modifier = 0, facteur = {}) => ({ label, maxUnits, modifier, ...facteur });
const x = (multipleDeLaPortee) => ({ multipleDeLaPortee });
const rang = (rangDansLaPortee) => ({ rangDansLaPortee });

/** Les jeux, leur pilote de départ, la version attendue et le bloc qui remplace l'ancien. */
const JEUX = [
    // ── Zones : la distance se compte en zones, le meneur choisit la bande ──
    {
        jeu: 'Alien', base: 'Maléfice_driver_gmos_1796818172056.gmos-driver', version: '1.12.0', sortie: 'Alien',
        livre: 'livre de base, Catégories de portée (corpus alien/rules/distances-et-portees.md)',
        tactical: (t) => ({
            mesure: 'zones', uniteDeDistance: 'zones', useTacticalAI: t.useTacticalAI ?? true,
            ranges: {
                contact: b('Au contact : juste à côté', 1, -3),
                courte: b('Courte : à quelques mètres, dans la même zone', 2, 0),
                moyenne: b('Moyenne : jusqu’à vingt-cinq mètres, zone adjacente', 3, -1),
                longue: b('Longue : jusqu’à cent mètres, soit quatre zones', 4, -2),
                extreme: b('Extrême : jusqu’à un kilomètre', 5, -3),
            },
        }),
    },
    {
        jeu: 'Blade Runner', base: 'corriges/Blade-Runner-2.2.0.gmos-driver', version: '2.2.0', sortie: 'Blade-Runner',
        livre: 'p. 64–69 (Catégories de portées) ; hors des portées de l’arme : désavantage, pas un nombre',
        tactical: (t) => ({
            mesure: 'zones', uniteDeDistance: 'zones', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Au contact : juste à côté', 1),
                courte: b('Courte : quelques mètres plus loin, dans la même zone', 2),
                moyenne: b('Moyenne : vingt-cinq mètres au plus, zone adjacente', 3),
                longue: b('Longue', 4),
                extreme: b('Extrême', 5),
            },
        }),
    },
    {
        jeu: 'Star Trek', base: 'Star Trek_driver_gmos_1794393318614.gmos-driver', version: '2.0.0', sortie: 'Star-Trek',
        livre: 'section « Distances et portée » ; les portées changent la Difficulté, pas le jet',
        tactical: (t) => ({
            mesure: 'zones', uniteDeDistance: 'zones', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Au contact (+1 à la Difficulté des tâches hors corps à corps)', 1),
                courte: b('Courte : distance de zéro zone', 2),
                moyenne: b('Moyenne : une zone (perception : +1 à la Difficulté)', 3),
                longue: b('Longue : deux zones (perception : +2)', 4),
                extreme: b('Extrême : trois zones ou plus (perception : +3)', 5),
            },
        }),
    },
    {
        jeu: 'Dune', base: 'Dune_driver_gmos_1794393367137.gmos-driver', version: '2.0.0', sortie: 'Dune',
        livre: 'p. 171–176 (zones de conflit) ; le livre ne distingue que la zone actuelle et l’adjacente',
        tactical: () => ({
            mesure: 'zones', uniteDeDistance: 'zones', useTacticalAI: false,
            ranges: {
                contact: b('Au contact', 1),
                courte: b('Même zone', 2),
                moyenne: b('Zone adjacente (tir : +1 à la Difficulté)', 3),
            },
        }),
    },

    // ── Abstraite : des bandes nommées, sans longueur ──
    {
        jeu: 'Pénombre', base: 'corriges/Penombre_driver_gmos_2.2.0.gmos-driver', version: '2.2.0', sortie: 'Penombre',
        livre: 'p. 30 (distance d’un effet magique) ; les bonus sont ceux de la magie',
        tactical: (t) => ({
            mesure: 'abstraite', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Proche : à portée de main (magie +0)', 1),
                courte: b('Lointain : vue, voix, ouïe, odorat (magie +2)', 2),
                moyenne: b('Hors champ : au-delà des sens (magie +5)', 3),
            },
        }),
    },
    {
        jeu: 'Symbaroum', base: 'Symbaroum_driver_gmos_1794393302585.gmos-driver', version: '2.0.0', sortie: 'Symbaroum',
        livre: 'p. 161–168 (armes de jet et de trait, mouvement à l’échelle) ; aucune portée chiffrée',
        tactical: () => ({
            mesure: 'abstraite', useTacticalAI: false,
            ranges: {
                contact: b('Corps à corps (cases adjacentes)', 1),
                courte: b('Courte distance (armes de jet)', 2),
                longue: b('Grande distance (armes de trait : arc, fronde, arbalète)', 3),
            },
        }),
    },

    // ── Distance fixe : des seuils en mètres, la carte convertit grâce à son échelle ──
    {
        jeu: 'COC', base: 'COC_driver_gmos_1793367242142.gmos-driver', version: '2.2.0', sortie: 'COC',
        livre: 'p. 86–88 (portée et distances) ; le bonus ou le malus dépend de la portée de l’arme',
        tactical: (t) => ({
            mesure: 'distance', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? true,
            ranges: {
                contact: b('Au contact (0 m, cases voisines)', 2),
                courte: b('Courte (1 à 50 m ; ±2 ou ±5 selon la portée de l’arme)', 50),
                moyenne: b('Moyenne (51 à 100 m ; ±2 ou ±5 selon la portée de l’arme)', 100),
                longue: b('Longue (101 à 200 m ; ±2 ou ±5 selon la portée de l’arme)', 200),
                extreme: b('Très longue (201 à 400 m ; ±2 ou ±5 selon la portée de l’arme)', 400),
            },
        }),
    },
    {
        jeu: 'Pendragon', base: 'corriges/Pendragon-2.4.0.gmos-driver', version: '2.4.0', sortie: 'Pendragon',
        livre: 'p. 147–153 (distances de mêlée, portées des armes de jet)',
        tactical: (t) => ({
            mesure: 'distance', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Mêlée (au-delà de deux mètres, les combattants sont désengagés)', 2),
                courte: b('Courte (jusqu’à 30 m)', 30, 0),
                moyenne: b('Moyenne (31 à 100 m)', 100, -5),
                longue: b('Longue (101 à 200 m)', 200, -10),
                extreme: b('Au-delà de 200 m : hors de portée des armes de jet', 200, 0),
            },
        }),
    },
    {
        jeu: 'Shadowrun Anarchy', base: 'SR_Anarchy_driver_gmos_1793483272825.gmos-driver', version: '2.2.0', sortie: 'Shadowrun-Anarchy',
        livre: 'section « Portées »',
        tactical: (t) => ({
            mesure: 'distance', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? true,
            ranges: {
                contact: b('Contact (jusqu’à 2 m)', 2),
                courte: b('Portée courte (3 à 15 m)', 15),
                moyenne: b('Portée moyenne (16 à 60 m)', 60),
                longue: b('Portée longue (plus de 60 m)', 60),
                extreme: b('Portée longue (plus de 60 m)', 60),
            },
        }),
    },
    {
        jeu: 'NOC', base: 'corriges/NOC-2.5.0.gmos-driver', version: '2.5.0', sortie: 'NOC',
        livre: 'p. 250 (Situations de combat) ; la table donne un niveau requis, pas un modificateur',
        tactical: (t) => ({
            mesure: 'distance', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Bout portant (2 m ou moins) : niveau requis −1', 2),
                courte: b('Courte portée (5 m) : niveau requis 0', 5),
                moyenne: b('Corps-à-corps ou moyenne portée (10 m) : niveau requis 1', 10),
                longue: b('Longue portée (20 m) : niveau requis 2', 20),
                extreme: b('Au-delà de 20 m : le livre ne chiffre pas (arme « Longue portée » : distances doublées)', 20),
            },
        }),
    },
    {
        jeu: 'Cthulhu Hack', base: 'corriges/Cthulhu-Hack-1.4.0.gmos-driver', version: '1.4.0', sortie: 'Cthulhu-Hack',
        livre: 'section « Distances » (v1v3) ; les portées donnent un Désavantage, pas un nombre',
        tactical: (t) => ({
            mesure: 'distance', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Au contact (jusqu’à 1,5 m ; tir : Désavantage)', 1.5),
                courte: b('Proche (1,5 à 20 m ; mêlée : se déplacer, avec Désavantage)', 20),
                moyenne: b('Loin (20 à 40 m)', 40),
                longue: b('Distant (40 m et plus)', 40),
                extreme: b('Distant (40 m et plus)', 40),
            },
        }),
    },

    // ── Relative à l'arme : les seuils viennent de la portée écrite sur l'arme ──
    {
        jeu: 'BRP', base: 'BRP_SRB_driver_gmos_1795273081945.gmos-driver', version: '1.0.0', sortie: 'BRP-SRD',
        livre: 'Missile Weapons, Point-blank Range ; les portées changent la difficulté du test',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Bout portant (DEX / 3 mètres au plus) : test Facile', 3),
                courte: b('Jusqu’à la portée de base : test Moyen', 0, 0, x(1)),
                moyenne: b('Jusqu’au double de la portée de base : test Difficile', 0, 0, x(2)),
                longue: b('Jusqu’à quatre fois la portée de base : 1/5 de la compétence', 0, 0, x(4)),
                extreme: b('Au-delà de ×4 : le livre ne fixe pas de limite (petites armes lancées : rien au-delà du double)', 0),
            },
        }),
    },
    {
        jeu: 'Delta Green', base: 'corriges/Delta-Green-2.2.0.gmos-driver', version: '2.2.0', sortie: 'Delta-Green',
        livre: 'section « Modificateurs de combat »',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            armes: { noms: 'arme{n}', portees: 'arme{n}_portee' },
            ranges: {
                contact: b('Bout portant (3 m ou moins) : +20 %', 3, 20),
                courte: b('Jusqu’à la portée de base : aucun modificateur', 0, 0, x(1)),
                moyenne: b('De la portée de base à son double : −20 %', 0, -20, x(2)),
                longue: b('Du double au quintuple de la portée de base : −40 %', 0, -40, x(5)),
                extreme: b('Au-delà du quintuple : le livre ne donne rien, l’Officier traitant tranche', 0),
            },
        }),
    },
    {
        jeu: 'Nephilim', base: 'corriges/Nephilim-2.1.0.gmos-driver', version: '2.1.0', sortie: 'Nephilim',
        livre: 'p. 131–133 (tir)',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Contact ou allonge de l’arme (arme à feu à bout portant : +6 aux dommages)', 2),
                courte: b('Jusqu’à la portée de l’arme : aucun modificateur', 0, 0, x(1)),
                moyenne: b('Jusqu’au double de la portée : −4', 0, -4, x(2)),
            },
        }),
    },
    {
        jeu: 'Torg Eternity', base: 'Torg_driver_gmos_1792659632793.gmos-driver', version: '2.0.0', sortie: 'Torg-Eternity',
        livre: 'p. 116 (malus de portée)',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? true,
            ranges: {
                contact: b('Au corps à corps', 1),
                courte: b('Portée Courte : aucun malus', 0, 0, rang(1)),
                moyenne: b('Portée Moyenne : −2', 0, -2, rang(2)),
                longue: b('Portée Longue : −4', 0, -4, rang(3)),
                extreme: b('Portée Extrême (jusqu’au double de la Longue, au jugé du MJ) : −8', 0, -8),
            },
        }),
    },
    {
        jeu: 'Degenesis', base: 'Degenesis_driver_gmos_1794393425002.gmos-driver', version: '2.3.0', sortie: 'Degenesis',
        livre: 'Katharsys (portées à distance)',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            armes: { noms: 'arme{n}', portees: 'arme{n}_portee' },
            ranges: {
                contact: b('Corps à corps (allonge de l’arme)', 2),
                courte: b('Portée normale (jusqu’à la première valeur) : aucun malus', 0, 0, rang(1)),
                moyenne: b('Portée longue (jusqu’à la seconde valeur) : −4 dés', 0, -4, rang(2)),
                extreme: b('Portée extrême (au-delà de la portée longue) : −8 dés', 0, -8),
            },
        }),
    },
    {
        jeu: 'Traveller', base: 'corriges/Traveller-2.3.0.gmos-driver', version: '2.3.0', sortie: 'Traveller',
        livre: 'p. 71–74 (portées des armes) ; les zones de rencontre ne servent pas au tir',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            armes: { noms: 'arme_{n}', portees: 'arme_{n}_portee' },
            ranges: {
                contact: b('Corps à corps (moins de 2 m)', 2),
                courte: b('Courte portée (moins d’un quart de la portée) : MD +1', 0, 1, x(0.25)),
                moyenne: b('Jusqu’à la portée de l’arme : MD 0', 0, 0, x(1)),
                longue: b('Longue portée (une à deux fois la portée) : MD −2', 0, -2, x(2)),
                extreme: b('Portée extrême (deux à quatre fois ; au-delà de 100 m sans viseur en combat) : MD −4', 0, -4, x(4)),
            },
        }),
    },
    {
        jeu: 'RuneQuest', base: 'corriges/RQ_driver_gmos_finir.gmos-driver', version: '2.7.0', sortie: 'RuneQuest',
        livre: 'p. 159 (portée des projectiles) ; les portées divisent la compétence',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            armes: { noms: 'tir{n}_nom', portees: 'tir{n}_portee' },
            ranges: {
                contact: b('Côte à côte (corps à corps)', 2),
                courte: b('Portée effective : compétence entière', 0, 0, x(1)),
                moyenne: b('Portée moyenne (1,5 fois l’effective) : compétence ÷ 2', 0, 0, x(1.5)),
                longue: b('Portée longue (2 fois l’effective) : compétence ÷ 4', 0, 0, x(2)),
            },
        }),
    },
    {
        jeu: 'Crimes', base: 'Crime_driver_gmos_1794393223784.gmos-driver', version: '1.0.0', sortie: 'Crimes',
        livre: 'p. 389 (tir) ; le malus est une réussite retirée, pas un nombre ajouté au jet',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Au contact', 2),
                courte: b('Jusqu’à la portée utile de l’arme : sans pénalité', 0, 0, x(1)),
                moyenne: b('Jusqu’à la portée maximale (double de la portée utile) : −1 réussite', 0, 0, x(2)),
            },
        }),
    },
    {
        jeu: 'Maléfices', base: 'corriges/Malefices_driver_gmos_finir.gmos-driver', version: '2.2.0', sortie: 'Malefices',
        livre: 'p. 227, 230 (combat à distance) ; une portée s’écrit « 5/30 » (pistolet), « 50/200 » (fusil de guerre)',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Contact (mains nues, armes blanches)', 2),
                courte: b('Courte +1 — pistolet 0-5 m, arme de jet 0-3 m, arc 0-10 m, fusil de chasse 0-30 m, de guerre 0-50 m', 0, 1, rang(1)),
                moyenne: b('Moyenne 0 — pistolet 6-30 m, arme de jet 4-15 m, arc 11-30 m, fusil de chasse 31-120 m, de guerre 51-200 m', 0, 0, rang(2)),
                extreme: b('Longue −1 — au-delà de la portée moyenne de l’arme', 0, -1),
            },
        }),
    },
    {
        jeu: 'Rêve de Dragon', base: 'corriges/Reve-de-Dragon-2.1.0.gmos-driver', version: '2.1.0', sortie: 'Reve-de-Dragon',
        livre: 'Livre des Voyageurs 2.3.1, p. 121–122 ; une portée s’écrit « 15/30/70 » (arbalète)',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Au toucher', 2),
                courte: b('Tranche courte : 0', 0, 0, rang(1)),
                moyenne: b('Tranche moyenne : −3', 0, -3, rang(2)),
                extreme: b('Tranche extrême : −5', 0, -5, rang(3)),
            },
        }),
    },
    {
        jeu: 'Barbarians of Lemuria', base: 'Barbarian_driver_gmos_1794393394372.gmos-driver', version: '2.0.0', sortie: 'Barbarians-of-Lemuria',
        livre: 'p. 49 (armes à distance) ; chaque facteur de portée de l’arme au-delà du premier ajoute un malus',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('Bout portant (jusqu’au facteur de portée de l’arme) : +1', 0, 1, x(1)),
                courte: b('Courte (deux facteurs) : 0', 0, 0, x(2)),
                moyenne: b('Moyenne (trois facteurs) : −1', 0, -1, x(3)),
                longue: b('Longue (quatre facteurs) : −2', 0, -2, x(4)),
                extreme: b('Très longue (×5) : −4 ; extrême (×6) : −6 ; maximale (×7) : −8', 0, -4),
            },
        }),
    },
    {
        jeu: 'Argyropée', base: 'Argyropee_driver_gmos_1794177046603.gmos-driver', version: '2.1.0', sortie: 'Argyropee',
        livre: 'livre 2, p. 89–98 (armement) ; au-delà de sa portée efficace, chaque arme a son propre malus',
        tactical: (t) => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: t.useTacticalAI ?? false,
            ranges: {
                contact: b('3 m ou moins : Combat rapproché ou Rixe', 3),
                courte: b('Jusqu’à la portée efficace de l’arme : sans malus', 0, 0, x(1)),
                extreme: b('Au-delà de la portée efficace : malus propre à l’arme (de −1 par mètre à −1 par 100 m)', 0),
            },
        }),
    },
    {
        jeu: 'Vampire', base: 'Vampire_driver_gmos_1794902541894.gmos-driver', version: '2.2.0', sortie: 'Vampire',
        livre: 'p. 298–299 (tir)',
        tactical: () => ({
            mesure: 'arme', uniteDeDistance: 'mètres', useTacticalAI: false,
            ranges: {
                contact: b('Corps à corps (tirer sur une cible hors de la mêlée : −2 dés)', 2),
                courte: b('Jusqu’à la portée effective de l’arme', 0, 0, x(1)),
                extreme: b('Au-delà de la portée effective : −2 dés', 0, -2),
            },
        }),
    },
];

/** x.y.z → x.(y+1).0 */
const versionSuivante = (v) => { const [maj, min] = v.split('.').map(Number); return `${maj}.${min + 1}.0`; };

const racine = 'Export Dirvers';
const rapport = [];
let enErreur = 0;
for (const { jeu, base, version, sortie, livre, tactical } of JEUX) {
    const chemin = `${racine}/${base}`;
    const original = fs.readFileSync(chemin);
    const archive = new AdmZip(original);
    const state = JSON.parse(archive.readAsText('state.json'));
    const p = state.gameDriver;
    assert.equal(p.version, version, `${jeu} : le pilote de départ doit être la ${version}, c'est la ${p.version}.`);
    const avant = structuredClone(state);

    const constatsAvant = new Set(controlerLePilote(p, state.sheetTemplate).map((c) => JSON.stringify(c)));
    p.tactical = tactical(p.tactical ?? {});
    p.version = versionSuivante(version);
    const constats = controlerLePilote(p, state.sheetTemplate);
    const nouveaux = constats.filter((c) => !constatsAvant.has(JSON.stringify(c)));
    const surLesPortees = constats.filter((c) => c.ou.startsWith('tactical'));
    const erreurs = constats.filter((c) => c.gravite === 'erreur');
    // Seul constat permis sur les portées : la fiche n'a pas de champ des armes (le meneur tape la portée).
    const inattendus = surLesPortees.filter((c) => c.ou !== 'tactical.armes' || c.gravite !== 'avertissement');
    // Une erreur que le pilote portait déjà, hors des portées, se signale sans arrêter le lot
    // (BRP : sa logique de dé) ; une erreur nouvelle l'arrête.
    if (inattendus.length || nouveaux.some((c) => c.gravite === 'erreur')) enErreur += 1;

    const manifest = JSON.parse(archive.readAsText('manifest.json'));
    manifest.exportedAt = new Date().toISOString();
    manifest.bundleId = `${manifest.bundleId}-portees`;
    const zip = new AdmZip();
    for (const e of archive.getEntries()) if (!['state.json', 'manifest.json'].includes(e.entryName)) zip.addFile(e.entryName, e.getData());
    zip.addFile('state.json', Buffer.from(JSON.stringify(state, null, 2)));
    zip.addFile('manifest.json', Buffer.from(JSON.stringify(manifest, null, 2)));
    const fichier = `${racine}/corriges/${sortie}-${p.version}.gmos-driver`;
    zip.writeZip(fichier);

    // Rien d'autre n'a changé : ni le pilote de départ, ni le reste du pilote.
    assert.deepEqual(fs.readFileSync(chemin), original, `${jeu} : le pilote de départ a changé.`);
    assert.deepEqual(JSON.parse(new AdmZip(fichier).readAsText('state.json')), state);
    const remis = { ...p, version: avant.gameDriver.version, tactical: avant.gameDriver.tactical };
    if (!Object.hasOwn(avant.gameDriver, 'tactical')) delete remis.tactical;
    assert.deepEqual({ ...state, gameDriver: remis }, avant);

    rapport.push({
        jeu, depart: base, version: p.version, fichier, mesure: p.tactical.mesure, livre,
        armes: p.tactical.armes ? `${p.tactical.armes.noms} / ${p.tactical.armes.portees}` : null,
        constatsSurLesPortees: surLesPortees.map((c) => `${c.gravite} ${c.ou}`),
        erreursDejaLa: erreurs.map((c) => `${c.ou} : ${c.message}`),
        constatsNouveaux: nouveaux.length,
    });
}
console.log(JSON.stringify(rapport, null, 2));
if (enErreur) { console.error(`${enErreur} pilote(s) avec un constat inattendu.`); process.exit(1); }
