import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const r=path.dirname(fileURLToPath(import.meta.url)),f=path.join(r,'documenter.mjs');
let s=fs.readFileSync(f,'utf8');
s=s.replaceAll('2026-11-30-etat-et-reprise-video-traveller.md','2026-12-01-etat-et-reprise-video-traveller.md')
 .replaceAll('état et reprise, 30/11/2026','état et reprise, 01/12/2026')
 .replaceAll('livrée le 30/11','livrée le 01/12')
 .replaceAll('livrée** (§ 295','livrée** (§ 295')
 .replaceAll('**30/11 : vidéo','**01/12 : vidéo')
 .replaceAll('modules livrée le 30/11/2026','modules livrée le 01/12/2026')
 .replaceAll('vaisseau — 30/11/2026','vaisseau — 30/11–01/12/2026');
s=s.replace('Pilote **2.3.0**, module natif','Tournage le 30/11, livraison le 01/12/2026. Pilote **2.3.0**, module natif');
fs.writeFileSync(f,s);
