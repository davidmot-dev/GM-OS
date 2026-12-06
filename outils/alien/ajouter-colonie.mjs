// Ajoute le module « La colonie » au pilote Alien — registre § 326, 06/12/2026, Claude Code, à la demande
// de David (« continue sur alien » ; spécification documentation/Planning/2026-12-06-alien-la-colonie.md).
// Version 1.12.0 : la liste `modulesDuJeu` reçoit `alien-colonie` ; rien d'autre ne change, fiche comprise.
// Source : l'export de David du 21/11 (1.11.0 réimportée, butins et bestiaire de la table compris).
// Usage : node outils/alien/ajouter-colonie.mjs "Export Dirvers/Alien_driver_gmos_1793655035463.gmos-driver"
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import AdmZip from 'adm-zip';
import { createJiti } from 'jiti';

const source = process.argv[2]; assert.ok(source, 'Indiquer l’export du pilote Alien 1.11.0.');
const jiti = createJiti(import.meta.url);
const { controlerLePilote } = await jiti.import('../../src/modules/forge/rules/controlesDuPilote.ts');
const original = fs.readFileSync(source), archive = new AdmZip(original), state = JSON.parse(archive.readAsText('state.json'));
const p = state.gameDriver, avant = structuredClone(state);
assert.equal(p.corpusId, 'alien'); assert.equal(p.version, '1.11.0', 'Le pilote doit être la 1.11.0.');
const constatsAvant = new Set(controlerLePilote(p, state.sheetTemplate).map(c => JSON.stringify(c)));
p.version = '1.12.0';
p.modulesDuJeu ??= [{ id: 'alien-muthur' }, { id: 'alien-detecteur' }, { id: 'alien-combat-spatial' }];
if (!p.modulesDuJeu.some(m => m.id === 'alien-colonie')) p.modulesDuJeu.push({ id: 'alien-colonie' });
const nouveaux = controlerLePilote(p, state.sheetTemplate).filter(c => !constatsAvant.has(JSON.stringify(c)));
assert.deepEqual(nouveaux, [], 'La Forge trouve un constat nouveau.');

const manifest = JSON.parse(archive.readAsText('manifest.json')); manifest.exportedAt = new Date().toISOString(); manifest.bundleId += '-colonie';
const zip = new AdmZip();
for (const e of archive.getEntries()) if (!['state.json', 'manifest.json'].includes(e.entryName)) zip.addFile(e.entryName, e.getData());
zip.addFile('state.json', Buffer.from(JSON.stringify(state, null, 2))); zip.addFile('manifest.json', Buffer.from(JSON.stringify(manifest, null, 2)));
const sortie = 'Export Dirvers/corriges/Alien-1.12.0.gmos-driver';
fs.mkdirSync('Export Dirvers/corriges', { recursive: true }); zip.writeZip(sortie);
assert.deepEqual(JSON.parse(new AdmZip(sortie).readAsText('state.json')), state);
assert.deepEqual(fs.readFileSync(source), original, 'L’export d’origine a changé.');
assert.deepEqual({ ...state, gameDriver: { ...p, version: '1.11.0', modulesDuJeu: avant.gameDriver.modulesDuJeu } }, avant);
console.log(JSON.stringify({ sortie, version: p.version, modules: p.modulesDuJeu.map(m => m.id), sha256Source: crypto.createHash('sha256').update(original).digest('hex') }, null, 2));
