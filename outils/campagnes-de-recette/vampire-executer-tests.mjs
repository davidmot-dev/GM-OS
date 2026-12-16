// Lie le rapport aux octets réellement testés. Depuis le lot 2.3.0 (16/12/2026), aucun échec
// n'est toléré : VAM-A01, l'anomalie du lot 2.0.0, est corrigé et son assertion doit réussir.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {empreinte} from './archives-de-recette.mjs';
const dir=path.resolve('output/campagnes-tests/vampire');
const pr=JSON.parse(fs.readFileSync(path.join(dir,'provenance.json'),'utf8'));
const archive=path.join(dir,pr.campagne.fichier),before=empreinte(fs.readFileSync(archive));
assert.equal(before,pr.campagne.sha256);
const report=path.join(dir,'verification-vitest.json');
const run=spawnSync(process.execPath,['node_modules/vitest/vitest.mjs','run','--config','outils/campagnes-de-recette/vitest-vampire.config.mts','--maxWorkers=4','--reporter=json',`--outputFile=${report}`],{encoding:'utf8'});
if(run.stdout)process.stdout.write(run.stdout);if(run.stderr)process.stderr.write(run.stderr);
assert.ok(fs.existsSync(report),'Rapport de test absent');
const r=JSON.parse(fs.readFileSync(report,'utf8'));
const failed=r.testResults.flatMap(s=>s.assertionResults??[]).filter(t=>t.status==='failed');
assert.deepEqual(failed.map(t=>t.fullName),[],'Tout échec bloque la livraison');
assert.equal(r.numFailedTests,0);assert.equal(r.numPendingTests,0);assert.equal(run.status,0,'La suite doit réussir');
assert.equal(empreinte(fs.readFileSync(archive)),before,'Archive modifiée pendant les essais');
const sources=['outils/campagnes-de-recette/vampire.test.ts','outils/campagnes-de-recette/vitest-vampire.config.mts'];
const binding={archive:pr.campagne,rapportSha256:empreinte(fs.readFileSync(report)),sources:sources.map(fichier=>({fichier,sha256:empreinte(fs.readFileSync(fichier))})),
 controles:r.numTotalTests,reussis:r.numPassedTests,echecs:r.numFailedTests,conformiteAutomatique:true,conformiteGlobale:false,anomalies:[],anomaliesCorrigees:[{id:'VAM-A01',lot:'2026-11-17, pilote 2.0.0',corrigePar:'pilote 2.1.0'}],importElectron:false,hubReseau:false};
fs.writeFileSync(path.join(dir,'verification-tests-liaison.json'),JSON.stringify(binding,null,2)+'\n');
console.log(`${r.numPassedTests} contrôles réussis sur ${r.numTotalTests}, aucun échec. Le lot reste PRÉPARÉ : import Electron et recette humaine non exécutés.`);
