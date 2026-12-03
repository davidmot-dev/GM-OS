import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {empreinte} from './archives-de-recette.mjs';
const r='output/campagnes-tests/penombre/',p=JSON.parse(fs.readFileSync(r+'provenance.json','utf8'));
assert.equal(empreinte(fs.readFileSync(r+p.campagne.fichier)),p.campagne.sha256);
const run=spawnSync(process.execPath,[path.resolve('node_modules/vitest/vitest.mjs'),'run','--config','outils/campagnes-de-recette/vitest-penombre.config.mts','--maxWorkers=4','--reporter=json','--outputFile='+r+'verification-vitest.json'],{encoding:'utf8'});
fs.writeFileSync(r+'verification-tests.log',(run.stdout??'')+(run.stderr??''));
const report=JSON.parse(fs.readFileSync(r+'verification-vitest.json','utf8'));
fs.writeFileSync(r+'verification-tests-lies.json',JSON.stringify({archiveSha256:p.campagne.sha256,rapportSha256:empreinte(fs.readFileSync(r+'verification-vitest.json')),codeVitest:run.status,total:report.numTotalTests,reussis:report.numPassedTests,echecs:report.numFailedTests,import:'Nexus en mémoire et sauvegarde validée, pas import Electron'},null,2)+'\n');
console.log(JSON.stringify({total:report.numTotalTests,reussis:report.numPassedTests,echecs:report.numFailedTests,erreurs:report.testResults.flatMap(t=>t.assertionResults).filter(a=>a.status==='failed').map(a=>({nom:a.fullName,messages:a.failureMessages.map(m=>m.slice(0,1000))}))}));assert.equal(run.status,0);
