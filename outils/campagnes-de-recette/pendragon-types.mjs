import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {empreinte} from './archives-de-recette.mjs';
const root='output/campagnes-tests/pendragon/';
const run=spawnSync(process.execPath,['node_modules/typescript/bin/tsc','-b'],{encoding:'utf8'});
fs.writeFileSync(root+'verification-types.txt',(run.stdout||'')+(run.stderr||''));
fs.writeFileSync(root+'verification-types.json',JSON.stringify({commande:'npx tsc -b (même CLI TypeScript locale, lancée par Node)',exitCode:run.status,archiveSha256:empreinte(fs.readFileSync(root+'01-Pendragon-Le-Serment-des-Trois-Gues.gmos'))},null,2));
process.exitCode=run.status??1;
