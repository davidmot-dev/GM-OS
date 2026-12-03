import fs from 'node:fs';
const f='output/videos-explicatives/traveller/2026-11-30-r1/documenter.mjs';
const s=fs.readFileSync(f,'utf8'),avant="syn=syn.replace('## Traveller\\n',",apres='syn=syn.replace(/^## Traveller\\r?\\n/m,';
if(!s.includes(avant))throw Error('Ancre inattendue.');
fs.writeFileSync(f,s.replace(avant,apres));
