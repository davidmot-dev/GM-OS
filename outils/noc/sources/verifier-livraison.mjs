/** Contrôle reproductible des preuves, de l’archive et de la construction livrées. Aucun serveur. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import AdmZip from 'adm-zip';
import { ATOUTS } from './regles.mjs';
import { validerLeManifeste } from '../../modules-du-jeu/contrat.mjs';
const sortie = 'output/modules-noc/sources';
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const sha256 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tests = new Map();
for (const nom of ['verification-vitest.json', 'verification-noc.json', 'verification-archives-et-recus.json', 'verification-vues-unitaires.json', 'verification-recus-finale.json']) {
    const r = lire(`${sortie}/${nom}`); assert.equal(r.success, true, nom);
    for (const s of r.testResults) for (const t of s.assertionResults) tests.set(`${s.name}::${t.fullName}`, t.status);
}
assert.ok([...tests.values()].every(v => v === 'passed'));
const node = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'outils/noc/sources/sources.test.mjs'], { encoding: 'utf8' });
fs.writeFileSync(`${sortie}/verification-moteur.tap`, node.stdout + node.stderr); assert.equal(node.status, 0);
const nombreNode = Number(node.stdout.match(/^# pass (\d+)$/m)?.[1]); assert.ok(nombreNode > 0);
assert.equal(Number(node.stdout.match(/^# skipped (\d+)$/m)?.[1]), 0);
const manifeste = lire('outils/noc/sources/manifeste.json'); assert.deepEqual(validerLeManifeste(manifeste), []);
const champs = lire('docs/systems/noc/fiche/correspondance-groupe.json').champs.filter(c => c.gmos.startsWith('assets.')).map(c => c.gmos);
assert.deepEqual(Object.keys(ATOUTS).sort(), champs.sort());
const pilote = lire(`${sortie}/verification-pilote.json`); assert.equal(sha256(pilote.cible), pilote.sha256); assert.deepEqual(pilote.constats, []);
const state = f => JSON.parse(new AdmZip(f).readAsText('state.json'));
const avant = state(pilote.source), apres = state(pilote.cible);
assert.deepEqual(apres.sheetTemplate, avant.sheetTemplate);
assert.deepEqual(apres.gameDriver, { ...avant.gameDriver, version: '2.2.0', modulesDuJeu: [...avant.gameDriver.modulesDuJeu, { id: manifeste.id }] });
const construction = lire(`${sortie}/verification-construction.json`);
assert.deepEqual(construction.map(c => [c.nom, c.code]), [['types', 0], ['build', 0]]);
assert.match(fs.readFileSync(`${sortie}/lint.log`, 'utf8'), /0 erreur\(s\)/);
const vues = lire(`${sortie}/verification-vues.json`); assert.equal(vues.preuves.length, 4); assert.deepEqual(vues.erreurs, []);
const captures = fs.readdirSync(`${sortie}/captures`).filter(f => /^(sources|faveur|joueur)-\d+\.png$/.test(f)); assert.equal(captures.length, 12);
const paquets = fs.readdirSync('dist/assets').filter(f => /(?:PupitreSourcesNatif|VuesSourcesNoc)-.*\.js$/.test(f)); assert.ok(paquets.length);
assert.ok(paquets.some(f => fs.readFileSync(path.join('dist/assets', f), 'utf8').includes('Confirmer au poste MJ')));
assert.ok(fs.readFileSync('dist-electron/main.js', 'utf8').includes('noc-sources-factions'));
const repertoires = ['outils/noc/sources', 'src/modules/modulesDuJeu/sourcesNoc'];
const fichiers = repertoires.flatMap(d => fs.readdirSync(d).filter(f => fs.statSync(`${d}/${f}`).isFile()).map(f => `${d}/${f}`));
fichiers.push('electron/modulesDuJeu/nocSources.test.ts', 'electron/modulesDuJeu/registre.ts', 'src/modules/modulesDuJeu/catalogue.ts', 'src/modules/modulesDuJeu/vuesDuRegistre.tsx',
    'src/modules/session/logic/recusDesSourcesNoc.ts', 'src/modules/session/logic/recusDesSourcesNoc.test.ts', 'src/modules/session/logic/groupeDeLaCampagne.ts', 'src/modules/session/store/campaignSlice.ts',
    'src/modules/table/faveursDeCabale.ts', 'src/modules/table/FaveursDeLaCabale.tsx', 'src/modules/table/reservesDuGroupe.ts', 'src/modules/table/reservesDuGroupe.test.ts', 'e2e/capturesDesJeux.spec.ts',
    'documentation/User Guides/53-Les-jeux-et-leurs-mecaniques.md', 'documentation/User Guides/54-Jeu-NOC.md');
const rapport = { date: '2026-11-28', module: manifeste.id, version: '1.0.0', pilote: { version: '2.2.0', sha256: pilote.sha256 },
    essaisDistincts: { node: nombreNode, vitest: tests.size, total: nombreNode + tests.size, ignores: 0 }, construction,
    lint: 'Global : zéro erreur ; avertissements préexistants hors M2. Dernières retouches contrôlées par ESLint ciblé.',
    captures: captures.map(f => ({ fichier: `captures/${f}`, sha256: sha256(`${sortie}/captures/${f}`) })),
    paquets: paquets.map(f => ({ fichier: `dist/assets/${f}`, sha256: sha256(`dist/assets/${f}`) })),
    sources: fichiers.sort().map(f => ({ fichier: f, sha256: sha256(f) })),
    limites: ['Import Electron et vrai Hub non exécutés', 'Persistance réelle IndexedDB à essayer par David', 'Capture : fichier local Edge hors ligne, fiche/persistance fictives', 'Quatre exemples, pas le catalogue complet de Sources', 'Revers spéciaux et Séquelles de seuil manuels'] };
fs.writeFileSync(`${sortie}/verification-livraison.json`, JSON.stringify(rapport, null, 2));
console.log(JSON.stringify({ essais: rapport.essaisDistincts, captures: captures.length, paquets, fichiersControles: fichiers.length, pilote: rapport.pilote }));
