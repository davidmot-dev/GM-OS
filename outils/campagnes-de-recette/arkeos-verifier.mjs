import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import AdmZip from 'adm-zip';
import {chromium} from 'playwright';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {empreinte} from './archives-de-recette.mjs';
const root=path.resolve('output/campagnes-tests/arkeos/v2.1.0'),j=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8')),p=j('provenance.json');
const write=(n,v)=>fs.writeFileSync(path.join(root,n),typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');
const sha=empreinte(fs.readFileSync(path.join(root,p.campagne.fichier)));assert.equal(sha,p.campagne.sha256);
for(const s of [...p.sources,...p.sourcesRegles,...p.sourcesTechniques])assert.equal(empreinte(fs.readFileSync(s.fichier)),s.sha256,'Source modifiée depuis génération : '+s.fichier);
const tests=j('verification-vitest.json'),assertions=tests.testResults.flatMap(f=>f.assertionResults),echecs=assertions.filter(t=>t.status==='failed');
assert.equal(tests.numTotalTests,assertions.length);assert.deepEqual(echecs,[],'Aucune anomalie ne doit être ignorée dans cette révision.');assert.equal(tests.numPassedTests,tests.numTotalTests);assert.equal(tests.numPendingTests,0);
const python='C:/Users/david/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe',outil='C:/Users/david/.codex/plugins/cache/created-by-me-remote/gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/scripts/gmos_bundle.py';
const structure=JSON.parse(execFileSync(python,['-I','-X','utf8','-B',outil,'verify',path.join(root,p.campagne.fichier)],{encoding:'utf8'}));assert.equal(structure.valid,true);write('verification-plugin.json',{archiveSha256:sha,outil:'gmos_bundle.py verify — contrôle structurel partiel',resultat:structure});
const captures=path.join(root,'captures');fs.mkdirSync(captures,{recursive:true});const z=new AdmZip(path.join(root,p.campagne.fichier)),m=JSON.parse(z.readAsText('manifest.json'));
const browser=await chromium.launch({headless:true}),fichiers=[],erreurs=[],requêtes=[];
try{const ctx=await browser.newContext({viewport:{width:1200,height:800}});await ctx.setOffline(true);const page=await ctx.newPage();page.on('pageerror',e=>erreurs.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requêtes.push(r.url());});for(const a of m.assetMap){const b=z.readFile(a.relativePath);assert.equal(empreinte(b),a.checksum);assert.equal(b.length,a.sizeBytes);assert(a.mimeType.startsWith('image/'));await page.setContent('<html><body style="margin:0;width:1200px;height:800px;background:#f2eadc;display:grid;place-items:center"><img style="max-width:1200px;max-height:800px"></body></html>');await page.locator('img').evaluate(async(el,uri)=>{el.src=uri;await el.decode();},`data:${a.mimeType};base64,${b.toString('base64')}`);assert(await page.locator('img').evaluate(el=>el.naturalWidth>0&&el.naturalHeight>0));const fichier=String(fichiers.length+1).padStart(2,'0')+'-'+path.basename(a.relativePath)+'.jpg';await page.screenshot({path:path.join(captures,fichier),type:'jpeg',quality:85});fichiers.push(fichier);}assert.deepEqual(erreurs,[]);assert.deepEqual(requêtes,[]);await ctx.close();}finally{await browser.close();}
const planches=[];
for(let i=0;i<fichiers.length;i+=6){const c=createCanvas(1200,580),g=c.getContext('2d');g.fillStyle='#eee3ce';g.fillRect(0,0,1200,580);g.fillStyle='#292438';g.font='12px Arial';for(let k=0;k<6&&i+k<fichiers.length;k++){const im=await loadImage(path.join(captures,fichiers[i+k])),x=(k%3)*400,y=Math.floor(k/3)*290;g.drawImage(im,x,y+22,400,267);g.fillText(fichiers[i+k],x+5,y+15);}const n=`planche-${i/6+1}.jpg`;fs.writeFileSync(path.join(captures,n),c.toBuffer('image/jpeg',90));planches.push('captures/'+n);}
const fiche=JSON.parse(execFileSync('node',['scripts/fiche-valider.mjs','Arkeos','--json'],{encoding:'utf8'}));assert(fiche.every(r=>r.accepte));write('verification-fiche.json',fiche);
write('verification-medias.json',{archiveSha256:sha,imagesDecodees:fichiers.length,imagesRelues:false,planches,reseau:'Aucune requête HTTP ; Chromium hors ligne',erreurs,requêtes,audio:'Aucun média sonore fourni'});
write('verification-controles.json',{archiveSha256:sha,total:tests.numTotalTests,reussis:tests.numPassedTests,echecs:tests.numFailedTests,echecsConnus:echecs.map(t=>({nom:t.fullName,message:t.failureMessages.join('\n')})),import:'Injection native Nexus en mémoire ; conservation et validation de sauvegarde éprouvées, pas import Electron',remiseLocale:'Test du store natif puis sérialisation ; pas rechargement Electron',electron:'NON EXÉCUTÉ',hub:'NON EXÉCUTÉ',materiel:'NON EXÉCUTÉ',humain:'NON TESTÉ'});
console.log(JSON.stringify({total:tests.numTotalTests,reussis:tests.numPassedTests,echecsConnus:echecs.length,images:fichiers.length,planches,archiveSha256:sha,structure:structure.valid}));
