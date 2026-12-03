import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const dossier='output/videos-explicatives/traveller/2026-11-30-r1';
const fd=fs.openSync(dossier+'/build-verifie.log','w');
const resultat=spawnSync(process.env.ComSpec??'C:/Windows/System32/cmd.exe',['/d','/s','/c','npm.cmd run build'],{stdio:['ignore',fd,fd],windowsHide:true});
fs.closeSync(fd);
fs.writeFileSync(dossier+'/verification-build.json',JSON.stringify({commande:'npm.cmd run build',code:resultat.status,erreur:resultat.error?.message??null,log:'build-verifie.log'},null,2)+'\n');
console.log(JSON.stringify({code:resultat.status,erreur:resultat.error?.message??null}));
process.exit(resultat.status??1);
