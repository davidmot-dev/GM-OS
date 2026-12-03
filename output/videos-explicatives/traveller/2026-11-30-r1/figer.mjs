import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const r=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(r,'../../../..');
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const p=path.join(r,'sources.json'),s=JSON.parse(fs.readFileSync(p,'utf8'));
const nouveaux=['electron/modulesDuJeu/registre.ts','src/modules/modulesDuJeu/vuesDuRegistre.tsx',...fs.readdirSync(path.join(root,'src/modules/modulesDuJeu/vaisseauTraveller')).filter(n=>!n.includes('.test.')).map(n=>'src/modules/modulesDuJeu/vaisseauTraveller/'+n)];
for(const rel of nouveaux){const f=path.join(root,rel);if(fs.existsSync(f)&&!s.fichiers.some(v=>v.fichier===f))s.fichiers.push({fichier:f,sha256:sha(f)});}
const build=['dist/index.html','dist-electron/main.js','dist-electron/preload.mjs',...fs.readdirSync(path.join(root,'dist/assets')).filter(n=>/\.(js|css)$/.test(n)).map(n=>'dist/assets/'+n)];
s.build=build.map(n=>{const f=path.join(root,n);return {fichier:f,sha256:sha(f)};});
s.preparation=['preparer.mjs','ajuster-textes.mjs','preparer.test.ts','figer.mjs','tourner.spec.ts','realisation.mjs','atelier_video.py','scenario.md','couverture.md','semence-tournage.json'].map(n=>({fichier:path.join(r,n),sha256:sha(path.join(r,n))}));
s.statut='Build réussi et sources figées avant la prise normale.';fs.writeFileSync(p,JSON.stringify(s,null,2)+'\n');
console.log(JSON.stringify({sources:s.fichiers.length,build:s.build.length,preparation:s.preparation.length}));
