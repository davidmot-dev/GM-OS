// Vérification du lot final ; aucun service ni profil GM-OS ouvert.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import AdmZip from 'adm-zip';
import {chromium} from 'playwright';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {empreinte} from './archives-de-recette.mjs';

const root=path.resolve('output/campagnes-tests/malefices'),j=nom=>JSON.parse(fs.readFileSync(path.join(root,nom),'utf8'));
const write=(nom,v)=>fs.writeFileSync(path.join(root,nom),typeof v==='string'?v:JSON.stringify(v,null,2)+'\n');
const provenance=j('provenance.json'),archive=provenance.campagne;
assert.equal(empreinte(fs.readFileSync(path.join(root,archive.fichier))),archive.sha256);
assert.equal(empreinte(fs.readFileSync(provenance.pilote.source)),provenance.pilote.sha256,'Le pilote source a changé depuis la génération.');
const tests=j('verification-vitest.json'),assertions=tests.testResults.flatMap(f=>f.assertionResults),echecs=assertions.filter(t=>t.status==='failed');
assert.equal(tests.numTotalTests,assertions.length,'Rapport incomplet.');
assert(echecs.length===1&&echecs[0].fullName.includes('PRV-02 — la charge joueur'),'Échec nouveau ou anomalie PRV-02 modifiée : relire avant livraison.');
assert.equal(tests.numPassedTests,tests.numTotalTests-1);
const python='C:/Users/david/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe';
const outil='C:/Users/david/.codex/plugins/cache/created-by-me-remote/gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/scripts/gmos_bundle.py';
const verification=execFileSync(python,['-I','-X','utf8','-B',outil,'verify',path.join(root,archive.fichier)],{encoding:'utf8'});
write('verification-plugin.json',{archiveSha256:archive.sha256,outil:'gmos_bundle.py verify, contrôle structurel partiel',sortie:verification});

const captures=path.join(root,'captures');fs.mkdirSync(captures,{recursive:true});
const z=new AdmZip(path.join(root,archive.fichier)),manifest=JSON.parse(z.readAsText('manifest.json'));
const browser=await chromium.launch({headless:true});let images=0,sons=0,cartes=0;
try{
 const ctx=await browser.newContext({viewport:{width:1200,height:800}});await ctx.setOffline(true);const page=await ctx.newPage();
 const erreurs=[];page.on('pageerror',e=>erreurs.push(e.message));
 for(const a of manifest.assetMap){
  const b=z.readFile(a.relativePath);assert.equal(empreinte(b),a.checksum);assert.equal(b.length,a.sizeBytes);
  if(a.mimeType.startsWith('image/')){
   await page.setContent('<html><body style="margin:0;width:1200px;height:800px;background:#eee5cf;display:grid;place-items:center"><img style="max-width:1200px;max-height:800px"></body></html>');
   await page.locator('img').evaluate(async(el,uri)=>{el.src=uri;await el.decode();},`data:${a.mimeType};base64,${b.toString('base64')}`);
   assert(await page.locator('img').evaluate(el=>el.naturalWidth>0&&el.naturalHeight>0));
   await page.screenshot({path:path.join(captures,`${String(++images).padStart(2,'0')}-${path.basename(a.relativePath)}.jpg`),type:'jpeg',quality:90});
  }else if(a.mimeType==='audio/wav'){
   const audio=await page.evaluate(async base64=>{const octets=Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),ctx=new OfflineAudioContext(1,22050,22050),audio=await ctx.decodeAudioData(octets.buffer);const canal=audio.getChannelData(0);let pic=0;for(const x of canal)pic=Math.max(pic,Math.abs(x));return {duree:audio.duration,canaux:audio.numberOfChannels,pic};},b.toString('base64'));
   assert.equal(audio.canaux,1);assert.equal(audio.duree,4);assert(audio.pic>0&&audio.pic<1);sons++;
  }
 }
 // Les images du Grand Jeu sont une dépendance de l’application, pas un paquet Deck-OS inventé.
 for(const nom of [...Array.from({length:22},(_,i)=>`${i}.jpg`),'back.jpg']){
  const b=fs.readFileSync(path.join('public/assets/decks/malefice/grand-jeu-de-la-connaissance',nom));
  await page.setContent('<img>');await page.locator('img').evaluate(async(el,uri)=>{el.src=uri;await el.decode();},'data:image/jpeg;base64,'+b.toString('base64'));cartes++;
 }
 assert.deepEqual(erreurs,[]);await ctx.close();
}finally{await browser.close();}
const fichiers=fs.readdirSync(captures).filter(n=>n.endsWith('.jpg')&&!n.startsWith('planche-')).sort();
for(let i=0;i<fichiers.length;i+=4){
 const c=createCanvas(1200,850),g=c.getContext('2d');g.fillStyle='#eee5cf';g.fillRect(0,0,1200,850);g.fillStyle='#322722';g.font='14px Arial';
 for(let k=0;k<4&&i+k<fichiers.length;k++){const im=await loadImage(path.join(captures,fichiers[i+k])),x=(k%2)*600,y=Math.floor(k/2)*425;g.drawImage(im,x,y+25,600,400);g.fillText(fichiers[i+k],x+10,y+17);}
 fs.writeFileSync(path.join(captures,`planche-${String(i/4+1).padStart(2,'0')}.jpg`),c.toBuffer('image/jpeg'));
}
const rapportsFiches=execFileSync('node',['scripts/fiche-valider.mjs','Malefices','--json'],{encoding:'utf8'});assert(JSON.parse(rapportsFiches).every(r=>r.accepte));write('verification-fiches.json',JSON.parse(rapportsFiches));
write('verification-medias.json',{archiveSha256:archive.sha256,imagesDecodees:images,sonsDecodes:sons,cartesDeLApplicationDecodees:cartes,audioEcoute:false,imagesRelues:false,navigateur:'Chromium jetable hors ligne',captures:fichiers.map(fichier=>({fichier:'captures/'+fichier,sha256:empreinte(fs.readFileSync(path.join(captures,fichier)))}))});
write('verification-controles.json',{archiveSha256:archive.sha256,total:tests.numTotalTests,reussis:tests.numPassedTests,echecs:tests.numFailedTests,echecsConnus:echecs.map(t=>({nom:t.fullName,message:t.failureMessages.join('\n')})),import:'Injection native Nexus en mémoire et validation de sauvegarde ; pas import Electron',electron:'NON EXÉCUTÉ',hub:'NON EXÉCUTÉ',materiel:'NON EXÉCUTÉ',recetteHumaine:'NON TESTÉ'});
console.log(JSON.stringify({archiveSha256:archive.sha256,total:tests.numTotalTests,reussis:tests.numPassedTests,echecsConnus:echecs.length,images,sons,cartes}));
