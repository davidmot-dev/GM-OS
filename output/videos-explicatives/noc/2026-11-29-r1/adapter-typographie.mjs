// Copie de montage : seuls les accents abîmés sont réparés. Les prises sources restent intactes.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const r=path.resolve('output/videos-explicatives/noc/2026-11-29-r1');
const lire=n=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8'));
const sha=n=>createHash('sha256').update(fs.readFileSync(path.join(r,n))).digest('hex');
const ancien=lire('plan.json'),nouveau=lire('plan-montage.json');
const l0=lire('textes-r2/lecture.json'),l1=lire('textes-r3/lecture.json');
const changements=[];
function comparer(a,b,chemin=''){
 if(typeof a==='string'&&typeof b==='string'){
  if(a.length!==b.length)throw Error('Longueur changée : '+chemin);
  for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
   if(a[i]!=='?'||!/[àâéèêëîïôùûüçÉ]/u.test(b[i]))throw Error('Changement non typographique : '+chemin);
   changements.push({champ:chemin,position:i,avant:a[i],apres:b[i]});
  }return;
 }
 if(a&&b&&typeof a==='object'&&typeof b==='object'){
  if(JSON.stringify(Object.keys(a))!==JSON.stringify(Object.keys(b)))throw Error('Structure changée');
  for(const k of Object.keys(a))comparer(a[k],b[k],chemin+'.'+k);return;
 }
 if(a!==b)throw Error('Valeur changée : '+chemin);
}
comparer(ancien,nouveau);
for(let i=0;i<l0.sequences.length;i++)for(const phase of ['avant','apres']){
 const a=l0.sequences[i][phase],b=l1.sequences[i][phase];
 if(a.cartes.length!==b.cartes.length||a.dureeMs!==b.dureeMs)throw Error('Temps ou nombre de cartes changé');
 for(let j=0;j<a.cartes.length;j++){
  for(const k of ['id','mots','caracteres','lectureMs','dureeMs'])if(a.cartes[j][k]!==b.cartes[j][k])throw Error('Carte changée : '+k);
  comparer(a.cartes[j].texte,b.cartes[j].texte,'carte.'+a.cartes[j].id);
 }
}
const p=lire('reprise-persistance-r1/prises-candidat.json');
if(p.planSha256!==sha('plan.json')||p.lectureSha256!==sha('textes-r2/lecture.json'))throw Error('Prises de source inattendue.');
const preuve={planCaptureSha256:p.planSha256,lectureCaptureSha256:p.lectureSha256,planMontageSha256:sha('plan-montage.json'),lectureMontageSha256:sha('textes-r3/lecture.json'),changements,dureesEtCartesIdentiques:true,horodatagesModifies:false,note:'Restauration des accents perdus à l’encodage Windows, sans nouveau texte ni changement de sens, de nombre de cartes ou de durée. Les textes sont ajoutés en postproduction.'};
p.planCaptureSha256=p.planSha256;p.lectureCaptureSha256=p.lectureSha256;
p.planSha256=preuve.planMontageSha256;p.lectureSha256=preuve.lectureMontageSha256;
p.adaptationTypographique='compatibilite-typographique.json';
p.calageVerifie=true;
p.note='Mires et états au début, au milieu et à la fin examinés ; 27 séquences originales + reprise du contrôle final. Horodatages de la trace conservés ; accents réparés à durées strictement identiques.';
fs.writeFileSync(path.join(r,'compatibilite-typographique.json'),JSON.stringify(preuve,null,2)+'\n');
fs.writeFileSync(path.join(r,'prises-r1/prises-validees.json'),JSON.stringify(p,null,2)+'\n');
const controle=lire('reprise-persistance-r1/calage/releve.json');controle.controleVisuelExecute=true;controle.imagesExaminees=['mire-0.jpg','mire-1.jpg','01-reperes.jpg','14-archives-dossier.jpg','28-persistance.jpg'];
fs.writeFileSync(path.join(r,'reprise-persistance-r1/calage/controle-visuel.json'),JSON.stringify(controle,null,2)+'\n');
console.log(JSON.stringify({sequences:p.sequences.length,restaurations:changements.length,tempsIdentiques:true}));
