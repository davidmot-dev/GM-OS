/** NOC-M4 : conserver M1/M2/M3 et ajouter Éveil avec la réserve native de Progression. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { registerHooks } from 'node:module';
import AdmZip from 'adm-zip';
import '../../campagnes-de-recette/charger-typescript.mjs';

// Les manifestes du catalogue sont importés par Vite sans attribut ; le contrôle Node les lit comme des modules.
registerHooks({ load(url, contexte, suivant) {
    return url.endsWith('.json') ? { format: 'module', source: `export default ${fs.readFileSync(new URL(url), 'utf8')};`, shortCircuit: true }
        : suivant(url, contexte);
} });

const source = path.resolve(process.argv[2] ?? 'Export Dirvers/corriges/NOC-2.3.0.gmos-driver');
const cible = path.resolve('Export Dirvers/corriges/NOC-2.4.0.gmos-driver');
assert.notEqual(source, cible);
const archive = new AdmZip(source), original = JSON.parse(archive.readAsText('state.json'));
assert.equal(original.gameDriver.corpusId, 'noc');
assert.equal(original.gameDriver.version, '2.3.0', 'Partir de la livraison NOC 2.3.0.');
assert.ok(original.gameDriver.modulesDuJeu.some(m => m.id === 'noc-administration'));
assert.ok(original.gameDriver.modulesDuJeu.some(m => m.id === 'noc-sources-factions'));
const etat = structuredClone(original);
assert.ok(original.gameDriver.modulesDuJeu.some(m => m.id === 'noc-archives-cladogrammes'));
assert.ok(!etat.sheetTemplate.sections.flatMap(s => s.fields).some(f => f.id === 'progression'));
etat.sheetTemplate.sections.push({ id: 'noc-progression-m4', title: 'Développement', fields: [{ id: 'progression', label: 'Progression', type: 'number', defaultValue: '' }] });
etat.gameDriver.version = '2.4.0';
const modules = etat.gameDriver.modulesDuJeu ?? [];
etat.gameDriver.modulesDuJeu = [...modules.filter(m => m.id !== 'noc-eveil-transcendance'), { id: 'noc-eveil-transcendance' }];
const { controlerLePilote } = await import('../../../src/modules/forge/rules/controlesDuPilote.ts');
const constats = controlerLePilote(etat.gameDriver, etat.sheetTemplate);
assert.equal(constats.filter(c => c.gravite === 'erreur').length, 0, JSON.stringify(constats));
const manifeste = JSON.parse(archive.readAsText('manifest.json'));
Object.assign(manifeste, { bundleId: 'nexus-drv-noc-2.4.0-20261129', exportedAt: '2026-11-29T00:00:00.000Z', driverName: etat.gameDriver.name });
const resultat = new AdmZip();
for (const e of archive.getEntries()) resultat.addFile(e.entryName, e.entryName === 'state.json' ? Buffer.from(JSON.stringify(etat, null, 2))
    : e.entryName === 'manifest.json' ? Buffer.from(JSON.stringify(manifeste, null, 2)) : e.getData());
fs.mkdirSync(path.dirname(cible), { recursive: true }); resultat.writeZip(cible);
const relu = JSON.parse(new AdmZip(cible).readAsText('state.json'));
assert.deepEqual(relu.sheetTemplate, etat.sheetTemplate);
assert.equal(relu.sheetTemplate.id, original.sheetTemplate.id);
assert.deepEqual(relu.sheetTemplate.sections.slice(0, -1), original.sheetTemplate.sections);
assert.deepEqual(relu.gameDriver, { ...original.gameDriver, version: '2.4.0', modulesDuJeu: etat.gameDriver.modulesDuJeu });
for (const e of archive.getEntries().filter(e => !['state.json', 'manifest.json'].includes(e.entryName))) assert.deepEqual(new AdmZip(cible).readFile(e.entryName), e.getData());
const sha256 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const rapport = { source, sourceSha256: sha256(source), cible, sha256: sha256(cible), id: relu.gameDriver.id,
    ficheId: relu.sheetTemplate.id, version: relu.gameDriver.version, constats, ficheIdentifiantConserve: true, ajoutFiche: 'progression sans solde implicite',
    seulesModificationsDuPilote: ['version', 'modulesDuJeu'], modules: relu.gameDriver.modulesDuJeu };
fs.mkdirSync('output/modules-noc/eveil', { recursive: true });
fs.writeFileSync('output/modules-noc/eveil/verification-pilote.json', JSON.stringify(rapport, null, 2));
console.log(JSON.stringify(rapport, null, 2));
