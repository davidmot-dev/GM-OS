/** Preuves M4 : ne lance ni application ni serveur et ne consulte aucun profil personnel. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import AdmZip from 'adm-zip';
import { validerLeManifeste } from '../../modules-du-jeu/contrat.mjs';
const sortie = 'output/modules-noc/eveil', lire = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const sha256 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tests = new Map();
for (const f of ['verification-vitest.json', 'verification-manuel.json', 'verification-finale.json']) {
    const r = lire(`${sortie}/${f}`); assert.equal(r.success, true, f);
    for (const s of r.testResults) for (const t of s.assertionResults) tests.set(`${s.name}::${t.fullName}`, t.status);
}
assert.ok([...tests.values()].every(s => s === 'passed'));
const moteur = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'outils/noc/eveil/eveil.test.mjs'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
fs.writeFileSync(`${sortie}/verification-moteur.tap`, moteur.stdout + moteur.stderr); assert.equal(moteur.status, 0);
const purs = Number(moteur.stdout.match(/^# pass (\d+)$/m)?.[1]); assert.ok(purs > 0); assert.match(moteur.stdout, /^# skipped 0$/m);
const manifeste = lire('outils/noc/eveil/manifeste.json'); assert.deepEqual(validerLeManifeste(manifeste), []);
const pilote = lire(`${sortie}/verification-pilote.json`); assert.equal(sha256(pilote.cible), pilote.sha256); assert.deepEqual(pilote.constats, []);
const etat = f => JSON.parse(new AdmZip(f).readAsText('state.json')), avant = etat(pilote.source), apres = etat(pilote.cible);
assert.equal(apres.sheetTemplate.id, avant.sheetTemplate.id); assert.deepEqual(apres.sheetTemplate.sections.slice(0, -1), avant.sheetTemplate.sections);
assert.deepEqual(apres.sheetTemplate.sections.at(-1).fields, [{ id: 'progression', label: 'Progression', type: 'number', defaultValue: '' }]);
assert.deepEqual(apres.gameDriver, { ...avant.gameDriver, version: '2.4.0', modulesDuJeu: [...avant.gameDriver.modulesDuJeu, { id: manifeste.id }] });
const construction = ['types', 'build'].map(n => lire(`${sortie}/verification-${n}.json`)); assert.ok(construction.every(r => r.code === 0));
const octetsLint = fs.readFileSync(`${sortie}/lint.log`);
const lint = octetsLint.toString(octetsLint[0] === 0xff && octetsLint[1] === 0xfe ? 'utf16le' : 'utf8');
const bilanLint = lint.match(/Lint global : (\d+) fichiers, (\d+) erreur\(s\), (\d+) avertissement\(s\)/);
assert.ok(bilanLint); assert.equal(Number(bilanLint[2]), 0);
const vues = lire(`${sortie}/verification-vues.json`); assert.deepEqual(vues.erreurs, []); assert.deepEqual(vues.preuves.map(p => p.largeur), [1440, 1180, 768, 360]);
assert.ok(vues.preuves.every(p => p.sansDebordement && p.cibles44px && p.paiementPuisRealisation && p.revelationsCiblees && p.secretsAbsents));
const captures = fs.readdirSync(`${sortie}/captures`).filter(f => /^(parcours|talents|atelier|joueur)-\d+\.png$/.test(f)); assert.equal(captures.length, 16);
const paquets = fs.readdirSync('dist/assets').filter(f => /^VuesEveilNoc-.*\.js$/.test(f)); assert.ok(paquets.length);
assert.ok(paquets.some(f => { const s = fs.readFileSync(`dist/assets/${f}`, 'utf8'); return s.includes('Éveil et Transcendance') && s.includes('-panneau'); }));
assert.ok(fs.readFileSync('dist-electron/main.js', 'utf8').includes(manifeste.id));
const fichiers = ['outils/noc/eveil', 'src/modules/modulesDuJeu/eveilNoc'].flatMap(d => fs.readdirSync(d).filter(f => fs.statSync(`${d}/${f}`).isFile()).map(f => `${d}/${f}`));
const appui = ['electron/modulesDuJeu/nocEveil.test.ts', 'electron/modulesDuJeu/registre.ts', 'electron/modulesDuJeu/service.ts',
    'src/modules/modulesDuJeu/catalogue.ts', 'src/modules/modulesDuJeu/vuesDuRegistre.tsx', 'src/modules/session/logic/recusEveilNoc.ts',
    'src/modules/session/logic/ficheDeVoyageur.ts', 'src/types/donneesDeFiche.ts', 'src/modules/system/archive/nocEveilDuBundle.test.ts',
    'docs/systems/noc/fiche/correspondance.json', 'e2e/capturesDesJeux.spec.ts', 'documentation/User Guides/53-Les-jeux-et-leurs-mecaniques.md', 'documentation/User Guides/54-Jeu-NOC.md'];
fichiers.push(...appui);
const rapport = { date: '2026-11-29', module: manifeste.id, version: manifeste.version, commitPrecedent: '125421ef',
    pilote: { version: '2.4.0', sha256: pilote.sha256, m1m2m3Conserves: true, identifiantsConserves: true, ajoutFiche: 'Progression reliée, sans solde implicite' },
    essaisDistincts: { node: purs, vitest: tests.size, total: purs + tests.size, ignores: 0 }, construction,
    lint: { erreurs: Number(bilanLint[2]), avertissements: Number(bilanLint[3]), note: 'Avertissements hors M4 ; correction de la clé de reçus M2 manquante au schéma commun.' },
    sources: fichiers.sort().map(f => ({ fichier: f, sha256: sha256(f) })), captures: captures.map(f => ({ fichier: `captures/${f}`, sha256: sha256(`${sortie}/captures/${f}`) })),
    paquets: paquets.map(f => ({ fichier: `dist/assets/${f}`, sha256: sha256(`dist/assets/${f}`) })),
    limites: ['Import Electron, vraie base persistée/redémarrage et vrai réseau Hub non exécutés', 'Captures : fichier local, fiche et persistance en mémoire',
        'Équivalence narrative des effets d’Objets/Agréments à vérifier par la Loi', 'Aucun effet de Talent automatisé dans le jet, combat ou réserves de table', 'Retrait sans effacement des copies déjà conservées par un joueur'] };
fs.writeFileSync(`${sortie}/verification-livraison.json`, JSON.stringify(rapport, null, 2));
const supplement = ['documentation/Planning/2026-08-23-chantiers-gares.md', 'documentation/Planning/2026-10-20-ameliorations-tous-les-pilotes.md',
    'documentation/Planning/2026-11-28-noc-modules-externes.md', 'documentation/Planning/2026-11-28-noc-eveil-et-transcendance.md',
    'documentation/Planning/Archive/2026-11-29-etat-et-reprise-codex-noc-eveil.md', 'documentation/Planning/2026-11-28-noc-eveil/prompt-stitch.md',
    'documentation/Planning/2026-11-28-noc-eveil/atelier-stitch.png', 'Export Dirvers/corriges/NOC-2.4.0.gmos-driver',
    'documentation/User Guides/captures/jeu-noc-eveil-pupitre.png', 'documentation/User Guides/captures/jeu-noc-eveil-joueur.png'];
const dans = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? dans(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const inventaire = [...new Set([...fichiers.filter(f => f !== 'electron/modulesDuJeu/service.ts'), ...supplement, ...dans(sortie), `${sortie}/inventaire-fichiers.json`])].sort();
fs.writeFileSync(`${sortie}/inventaire-fichiers.json`, JSON.stringify({ note: 'Fichiers M4, artefacts compris ; dépendance commune service.ts inchangée exclue.', total: inventaire.length, fichiers: inventaire }, null, 2));
console.log(JSON.stringify({ essais: rapport.essaisDistincts, lint: rapport.lint, sources: fichiers.length, captures: captures.length, pilote: rapport.pilote, inventaire: inventaire.length }));
