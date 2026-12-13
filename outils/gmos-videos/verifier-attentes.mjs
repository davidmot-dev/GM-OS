import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {Realisation} from './plugin/gmos-videos/skills/video-explicative/scripts/realisation.mjs';
const dossier=path.resolve(process.argv[2]);
const plan=JSON.parse(fs.readFileSync(path.join(dossier,'plan.json'),'utf8'));
const lectureFichier=path.join(dossier,'textes/lecture.json');
const lecture=JSON.parse(fs.readFileSync(lectureFichier,'utf8'));
// Horloge de test pilotée par des promesses : aucun navigateur ni temps de film simulé.
const attentes=[];const flush=()=>new Promise(resolve=>setImmediate(resolve));
const page={waitForTimeout:ms=>new Promise(resolve=>attentes.push({ms,resolve}))};
const film=new Realisation(page,plan,lecture,{source:'fixture-sans-gmos.webm',lectureFichier});
film.origine=performance.now();let gestes=0;let pauses=0;
for(const [i,s] of plan.sequences.entries()){
  const avant=gestes;const t=film.sequence(s.id,async()=>{gestes++;return 'Geste de test, aucun résultat GM-OS revendiqué.';});
  for(const c of lecture.sequences[i].avant.cartes){
    await flush();assert.equal(gestes,avant,'Le geste doit attendre toutes les cartes avant.');
    const a=attentes.shift();assert.equal(a.ms,c.dureeMs);a.resolve();pauses++;
  }
  await flush();assert.equal(gestes,avant);let a=attentes.shift();assert.equal(a.ms,plan.rythme.avantGesteMs);a.resolve();pauses++;
  await flush();assert.equal(gestes,avant+1,'Le geste commence seulement après lecture et pause.');
  a=attentes.shift();assert.equal(a.ms,plan.rythme.stabilisationResultatMs);a.resolve();pauses++;
  for(const c of lecture.sequences[i].apres.cartes){
    await flush();a=attentes.shift();assert.equal(a.ms,c.dureeMs);a.resolve();pauses++;
  }
  await flush();a=attentes.shift();assert.equal(a.ms,plan.rythme.apresResultatMs);a.resolve();pauses++;
  await t;
}
const prises=film.terminer();assert.equal(prises.mode,'texte');assert.equal(prises.modeRapide,false);
assert.equal(prises.calageVerifie,false,'Le helper ne certifie pas un calage visuel.');assert.equal(gestes,5);assert.equal(attentes.length,0);
const preuve={type:'TEST DU HELPER — aucun tournage GM-OS',gestes,attentesControlees:pauses,gesteApresToutesLesCartes:true,calageNonCertifieAutomatiquement:true};
fs.writeFileSync(path.join(dossier,'verification-attentes.json'),JSON.stringify(preuve,null,2)+'\n');
console.log(JSON.stringify(preuve));
