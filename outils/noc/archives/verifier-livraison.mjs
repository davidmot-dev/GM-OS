/** Contrôle des preuves M3 et de l’archive livrée, sans lancer GM-OS ou un serveur. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import AdmZip from 'adm-zip';
import { validerLeManifeste } from '../../modules-du-jeu/contrat.mjs';
const sortie = 'output/modules-noc/archives';
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const sha256 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tests = new Map();
for (const fichier of ['verification-vitest.json', 'verification-manuel.json']) {
    const r = lire(`${sortie}/${fichier}`); assert.equal(r.success, true, fichier);
    for (const s of r.testResults) for (const t of s.assertionResults) tests.set(`${s.name}::${t.fullName}`, t.status);
}
assert.ok([...tests.values()].every(v => v === 'passed'));
const moteur = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'outils/noc/archives/archives.test.mjs'], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
fs.writeFileSync(`${sortie}/verification-moteur.tap`, moteur.stdout + moteur.stderr); assert.equal(moteur.status, 0);
const purs = Number(moteur.stdout.match(/^# pass (\d+)$/m)?.[1]); assert.ok(purs > 0);
assert.equal(Number(moteur.stdout.match(/^# skipped (\d+)$/m)?.[1]), 0);
const manifeste = lire('outils/noc/archives/manifeste.json'); assert.deepEqual(validerLeManifeste(manifeste), []);
const pilote = lire(`${sortie}/verification-pilote.json`); assert.equal(sha256(pilote.cible), pilote.sha256); assert.deepEqual(pilote.constats, []);
const state = f => JSON.parse(new AdmZip(f).readAsText('state.json'));
const avant = state(pilote.source), apres = state(pilote.cible);
assert.deepEqual(apres.sheetTemplate, avant.sheetTemplate);
assert.deepEqual(apres.gameDriver, { ...avant.gameDriver, version: '2.3.0', modulesDuJeu: [...avant.gameDriver.modulesDuJeu, { id: manifeste.id }] });
const construction = lire(`${sortie}/verification-construction.json`);
assert.deepEqual(construction.map(c => [c.nom, c.code]), [['types', 0], ['build', 0]]);
assert.match(fs.readFileSync(`${sortie}/lint.log`, 'utf8'), /0 erreur\(s\)/);
const vues = lire(`${sortie}/verification-vues.json`); assert.deepEqual(vues.erreurs, []);
assert.deepEqual(vues.preuves.map(p => p.largeur), [1440, 1180, 768, 360]);
assert.ok(vues.preuves.every(p => p.registreFermeParDefaut && p.registreRepliable && p.sansDebordement && p.secretsAbsents && p.imageLocaleLue));
const captures = fs.readdirSync(`${sortie}/captures`).filter(f => /^(pupitre|registre|edition|joueur)-\d+\.png$/.test(f)); assert.equal(captures.length, 16);
const paquets = fs.readdirSync('dist/assets').filter(f => /^VuesArchivesNoc-.*\.js$/.test(f)); assert.ok(paquets.length);
assert.ok(paquets.some(f => fs.readFileSync(path.join('dist/assets', f), 'utf8').includes('Archives et cladogrammes')));
assert.ok(fs.readFileSync('dist-electron/main.js', 'utf8').includes('noc-archives-cladogrammes'));
const fichiers = ['outils/noc/archives', 'src/modules/modulesDuJeu/archivesNoc'].flatMap(d => fs.readdirSync(d).filter(f => fs.statSync(`${d}/${f}`).isFile()).map(f => `${d}/${f}`));
fichiers.push('electron/modulesDuJeu/nocArchives.test.ts', 'electron/modulesDuJeu/registre.ts', 'electron/modulesDuJeu/medias.ts', 'electron/modulesDuJeu/service.ts',
    'src/modules/modulesDuJeu/catalogue.ts', 'src/modules/modulesDuJeu/vuesDuRegistre.tsx', 'src/modules/system/archive/nocArchivesDuBundle.test.ts',
    'e2e/capturesDesJeux.spec.ts', 'documentation/User Guides/53-Les-jeux-et-leurs-mecaniques.md', 'documentation/User Guides/54-Jeu-NOC.md');
const rapport = { date: '2026-11-28', module: manifeste.id, version: manifeste.version, pilote: { version: '2.3.0', sha256: pilote.sha256, m1m2Conserves: true },
    commitPrecedent: '837710a5', essaisDistincts: { node: purs, vitest: tests.size, total: purs + tests.size, ignores: 0 }, construction,
    lint: 'Global sans erreur ; 162 avertissements préexistants hors M3. Dernier script de vérification contrôlé séparément.',
    sources: fichiers.sort().map(f => ({ fichier: f, sha256: sha256(f) })),
    captures: captures.map(f => ({ fichier: `captures/${f}`, sha256: sha256(`${sortie}/captures/${f}`) })),
    paquets: paquets.map(f => ({ fichier: `dist/assets/${f}`, sha256: sha256(`dist/assets/${f}`) })),
    limites: ['Import Electron, vraie sauvegarde/redémarrage et vrai Hub non exécutés', 'Captures : fichier local, état et persistance fictifs',
        'Image de recette issue de l’ornement du thème, pas un cladogramme officiel', 'Aucun effet chiffré de cladogramme automatisé', 'Retirer un accès ne peut effacer une image déjà conservée par un joueur'] };
fs.writeFileSync(`${sortie}/verification-livraison.json`, JSON.stringify(rapport, null, 2));
console.log(JSON.stringify({ essais: rapport.essaisDistincts, captures: captures.length, fichiersControles: fichiers.length, paquets, pilote: rapport.pilote }));
