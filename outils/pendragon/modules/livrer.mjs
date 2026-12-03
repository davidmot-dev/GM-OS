import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
const source = 'Export Dirvers/corriges/Pendragon-2.2.0.gmos-driver', destination = 'Export Dirvers/corriges/Pendragon-2.3.0.gmos-driver';
const original = await fs.readFile(source), archive = new AdmZip(original);
const ancien = JSON.parse(archive.readAsText('state.json')), ancienManifeste = JSON.parse(archive.readAsText('manifest.json'));
const etat = structuredClone(ancien);
etat.gameDriver.version = '2.3.0';
etat.gameDriver.modulesDuJeu = [{ id: 'pendragon-hiver' }, { id: 'pendragon-passions' }, { id: 'pendragon-honneur' }];
const manifeste = { ...ancienManifeste, bundleId: `nexus-drv-${Date.now()}-pdrm123`, exportedAt: new Date().toISOString(), gmosVersion: JSON.parse(await fs.readFile('package.json', 'utf8')).version };
const zip = new AdmZip(); zip.addFile('manifest.json', Buffer.from(JSON.stringify(manifeste, null, 2))); zip.addFile('state.json', Buffer.from(JSON.stringify(etat, null, 2)));
await fs.writeFile(destination, zip.toBuffer());
const relu = JSON.parse(new AdmZip(destination).readAsText('state.json'));
const sansModules = structuredClone(relu.gameDriver); delete sansModules.modulesDuJeu; sansModules.version = ancien.gameDriver.version;
assert.deepEqual(sansModules, ancien.gameDriver); assert.deepEqual(relu.sheetTemplate, ancien.sheetTemplate);
assert.equal(relu.gameDriver.id, ancien.gameDriver.id); assert.equal(relu.gameDriver.templateId, ancien.gameDriver.templateId);
assert.equal(crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex'), crypto.createHash('sha256').update(original).digest('hex'));
const resultat = { source, destination, idPilote: relu.gameDriver.id, idGabarit: relu.sheetTemplate.id, version: relu.gameDriver.version,
    modules: relu.gameDriver.modulesDuJeu, champs: relu.sheetTemplate.sections.flatMap(s => s.fields).length,
    gabaritIdentique: true, seulesModificationsDuPilote: ['version', 'modulesDuJeu'], ancienInchange: true,
    sha256: crypto.createHash('sha256').update(await fs.readFile(destination)).digest('hex') };
await fs.mkdir('output/pendragon-modules', { recursive: true }); await fs.writeFile('output/pendragon-modules/verification-pilote.json', JSON.stringify(resultat, null, 2));
console.log(JSON.stringify(resultat));
