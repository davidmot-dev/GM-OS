import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const r=path.dirname(fileURLToPath(import.meta.url));
const script=path.join(r,'tourner.spec.ts');
let ts=fs.readFileSync(script,'utf8').replaceAll('textes-r2/lecture.json','textes-r3/lecture.json');
ts=ts.replace("return 'Saut clos ; escale au Relais confirmée dans l’atlas et le commerce.';","await onglet('Atlas');await hex('0202 Veille');await clic(b('Destination (1 parsec)'));await onglet('Commerce');return 'Saut clos ; escale au Relais, prochaine destination Veille : panneau des contrats accessible.';");
fs.writeFileSync(script,ts);
for(const n of ['plan.json','scenario.md','preparer.mjs']){
 const f=path.join(r,n);fs.writeFileSync(f,fs.readFileSync(f,'utf8').replaceAll('laser à impulsion','laser pulsé'));
}
const f=path.join(r,'plan.json'),plan=JSON.parse(fs.readFileSync(f,'utf8'));
const s=plan.sequences.find(s=>s.id==='arrivee');
s.geste='Sortir du saut, noter le Relais comme escale et Veille comme prochaine destination.';
s.apres='Au Relais, choisissez aussi la prochaine destination. Le panneau des contrats ne s’affiche actuellement que si un trajet est défini.';s.attendu=s.apres;
fs.writeFileSync(f,JSON.stringify(plan,null,2)+'\n');
if(!plan.sequences.some(s=>s.id==='armes-flotte')){
 const modele=plan.sequences.find(s=>s.id==='fiche-flotte');
 plan.sequences.splice(plan.sequences.indexOf(modele),0,{...modele,id:'armes-flotte',intention:'Adapter une fiche de démonstration',avant:'Ces corvettes de démonstration reçoivent chacune un faisceau de particules. Modifiez la fiche de chaque camp avant la bataille.',geste:'Ajouter un faisceau de particules aux deux fiches de flotte.',apres:'Les deux camps disposent du même armement ajouté. Les fiches restent des exemples ; le module ne vérifie pas leur construction navale.',attendu:'Une arme de particules ajoutée dans chaque camp.'});
 fs.writeFileSync(f,JSON.stringify(plan,null,2)+'\n');
}
fs.appendFileSync(path.join(r,'couverture.md'),'\nLimite observée à la répétition : le panneau À bord est masqué sans destination après l’arrivée. Le film définit Veille comme prochaine destination pour rendre Livrer accessible ; aucun changement du produit.\n');
const modifier=(id,champs)=>Object.assign(plan.sequences.find(s=>s.id===id),champs);
modifier('reperes',{avant:'Traveller, livre v2.2 et Garde Haute. Pilote 2.3.0, module 5.0.0. Voici les cinq ateliers sur une campagne de test.'});
modifier('initiative',{avant:'Saisissez 2D plus Pilote : douze dans cet exemple. Le module ajoute la Poussée ; l’adversaire est tiré.'});
modifier('tir-pj',{apres:'Effet trois moins évitement un : deux. Les dés donnent huit ; ajoutez deux, retirez quatre de blindage : six dégâts à la Vigie.'});
modifier('tir-adverse',{apres:'La Noctule perd dix points de coque. Les critiques touchent aussi son Propulseur-M : sa Poussée tombe à zéro.'});
modifier('garde-haute',{geste:'Ajouter une petite baie, choisir les torpilles nucléaires puis Tab et Entrée sur × pour la retirer.'});
for(const s of plan.sequences)s.attendu=s.apres;
fs.writeFileSync(f,JSON.stringify(plan,null,2)+'\n');
fs.writeFileSync(path.join(r,'scenario.md'),'# Traveller — Les ateliers de la Noctule\n\nPilote 2.3.0, module 5.0.0, livre v2.2 et Garde Haute. Copie de recette : personnages, santé, équipements et médias conservés ; mondes et configurations fictifs annoncés. Dés du module préparés à quatre dans le processus jetable, effets de compétences saisis : aucun jet de compétence joué.\n\n'+plan.sequences.map((s,i)=>`## ${i+1}. ${s.intention}\n\nAvant : ${s.avant}\n\nGeste : ${s.geste}\n\nAprès, attendu avant tournage : ${s.apres}`).join('\n\n')+'\n');
