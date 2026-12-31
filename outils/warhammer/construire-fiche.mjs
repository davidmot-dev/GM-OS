import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const root=process.cwd(),out=path.resolve('output/gmos-studio/warhammer/creation-20261231'),dest=path.resolve('docs/fiches/Warhammer');
fs.mkdirSync(dest,{recursive:true});
const id='warhammer-v4-fr',width=595.276,height=841.89,scale=1785/width;
const pages=[1,2].map(n=>({id:`page-${n}`,label:n===1?'Personnage, compétences et talents':'Équipement, blessures et magie',width,height,backgroundData:'data:image/webp;base64,'+fs.readFileSync(path.join(out,`fiche-pj-fond-${n}.webp`)).toString('base64'),fields:[]}));
const F=(p,key,label,type,x,y,w,h,extra={})=>pages[p-1].fields.push({key,label,type,x:x/scale,y:y/scale,w:w/scale,h:h/scale,className:`wh-field wh-${type}`,...extra});
const T=(p,k,l,x,y,w,h=35)=>F(p,k,l,'text',x,y,w,h);
const N=(p,k,l,x,y,w,h=35)=>F(p,k,l,'number',x,y,w,h);
const A=(p,k,l,x,y,w,h)=>F(p,k,l,'textarea',x,y,w,h);
// Coordonnées relevées sur les deux rendus de 1785 px ; le manifeste les ramène au PDF natif.
for(const [k,l,x,y,w]of[
 ['name','Nom',204,399,675],['race','Race',972,399,298],['class','Classe',1380,399,260],
 ['career','Carrière',260,442,619],['career_level','Niveau de Carrière',1140,442,500],
 ['career_path','Schéma de Carrière',440,486,830],['status','Statut',1390,486,250],
 ['age','Âge',202,530,310],['height','Taille',621,530,256],['hair','Cheveux',1036,530,235],['eyes','Yeux',1369,530,270]
])T(1,`identity.${k}`,l,x,y,w);
const attributes=[['weapon_skill','CC'],['ballistic_skill','CT'],['strength','Force'],['toughness','Endurance'],['initiative','Initiative'],['agility','Agilité'],['dexterity','Dextérité'],['intelligence','Intelligence'],['willpower','Force Mentale'],['fellowship','Sociabilité']];
const ax=[261,316,372,428,483,539,594,650,706,761,816];
for(const [i,[k,l]]of attributes.entries())for(const [part,y]of[['initial',706],['advances',766],['current',825]])N(1,`attributes.${k}.${part}`,`${l} — ${part==='initial'?'initiale':part==='advances'?'augmentations':'courante'}`,ax[i]+3,y,ax[i+1]-ax[i]-6,52);
for(const [k,l,x,y,w]of[
 ['fate','Destin',958,662,47],['fortune','Chance',958,706,47],['resilience','Résilience',1041,706,102],['resolve','Détermination',1152,706,117],
])N(1,`tracks.${k}`,l,x,y,w,34);
T(1,'profile.motivation','Motivation',1281,706,92,34);
for(const [k,l,x]of[['current','Actuelle',1408],['spent','Dépensée',1497],['total','Totale',1608]])N(1,`experience.${k}`,`Expérience — ${l}`,x,706,k==='spent'?106:k==='total'?59:80,34);
for(const [k,l,x,w]of[['movement','Mouvement',1038,92],['walk','Marche',1295,92],['run','Course',1552,96]])N(1,`movement.${k}`,l,x,842,w,35);
const basic=[
 ['art','Art'],['athletics','Athlétisme'],['cool','Calme'],['charm','Charme'],['ride','Chevaucher'],['leadership','Commandement'],['drive','Conduite d’attelage'],['melee_basic','Corps à corps (base)'],['melee','Corps à corps'],['stealth','Discrétion'],['entertain','Divertissement'],['animal_training','Emprise animaux'],['climb','Escalade'],
 ['dodge','Esquive'],['intimidate','Intimidation'],['intuition','Intuition'],['haggle','Marchandage'],['outdoor_orientation','Orientation'],['gamble','Pari'],['perception','Perception'],['gossip','Ragot'],['row','Ramer'],['endurance','Résistance'],['consume_alcohol','Résistance à l’alcool'],['bribery','Subornation'],['outdoor_survival','Survie en extérieur']
];
for(const [i,[k,l]]of basic.entries()){
 const side=i<13?0:1,y=1021+(i%13)*43.05;
 const xs=side?[933,1009,1062]:[406,482,535],ws=side?[67,44,67]:[67,43,67];
 for(const [j,part]of['attribute','advances','total'].entries())N(1,`skills.${k}.${part}`,`${l} — ${['valeur de caractéristique','augmentations','total'][j]}`,xs[j],y,ws[j],37);
}
T(1,'skills.art.speciality','Art — spécialité',184,1021,141,37);
T(1,'skills.melee.speciality','Corps à corps — spécialité',287,1021+8*43.05,39,37);
for(let i=0;i<13;i++){
 const y=1021+i*43.05,p=`skills.advanced.${i}`;
 T(1,p+'.name',`Compétence groupée ou avancée ${i+1} — nom`,1187,y,194,37);
 T(1,p+'.attribute',`Compétence groupée ou avancée ${i+1} — caractéristique`,1389,y,139,37);
 N(1,p+'.advances',`Compétence groupée ou avancée ${i+1} — augmentations`,1536,y,43,37);
 N(1,p+'.total',`Compétence groupée ou avancée ${i+1} — total`,1587,y,69,37);
}
for(let i=0;i<12;i++){
 const y=1753+i*43.2,p=`talents.${i}`;
 T(1,p+'.name',`Talent ${i+1} — nom`,132,y,231,39);
 N(1,p+'.taken',`Talent ${i+1} — nombre de prises`,373,y,88,39);
 T(1,p+'.description',`Talent ${i+1} — description`,473,y,370,39);
}
A(1,'ambitions.short_term','Ambition personnelle à court terme',1005,1675,649,90);
A(1,'ambitions.long_term','Ambition personnelle à long terme',1005,1780,649,115);
T(1,'group.name','Nom du groupe',1070,1970,585,38);
A(1,'group.short_term','Ambition du groupe à court terme',1005,2020,650,90);
A(1,'group.long_term','Ambition du groupe à long terme',1005,2120,650,90);
T(1,'group.members','Membres du groupe',1034,2221,620,48);
// Verso : toutes les localisations restent celles de la fiche fournie.
for(let i=0;i<5;i++){
 const y=371+i*42,p=`armour.${i}`;
 for(const [j,[part,l,x,w]]of [['name','nom',141,278],['location','localisation',429,177],['encumbrance','encombrement',616,51],['ap','PA',677,83],['qualities','atouts et défauts',770,367]].entries())(j===2||j===3?N:T)(2,p+'.'+part,`Armure ${i+1} — ${l}`,x,y,w,36);
}
for(const [k,l,x,y,w,h]of[
 ['head','Tête',1219,363,50,51],['left_arm','Bras gauche',1557,438,49,49],['right_arm','Bras droit',1219,536,50,51],['body','Corps',1557,620,49,49],['right_leg','Jambe droite',1219,726,50,49],['left_leg','Jambe gauche',1557,828,49,49],['shield','Bouclier',1225,885,38,34]
])N(2,`protection.${k}`,`Points d’armure — ${l}`,x,y,w,h);
for(let i=0;i<14;i++){
 const y=724+i*45.9,p=`possessions.${i}`;
 T(2,p+'.name',`Possession ${i+1} — nom`,142,y,404,41);
 N(2,p+'.encumbrance',`Possession ${i+1} — encombrement`,558,y,58,41);
}
A(2,'profile.psychology','Psychologie',662,674,476,124);
A(2,'profile.corruption_mutation','Corruption et mutation',662,901,476,132);
for(const [k,l,y]of[['brass','Sous de cuivre',1104],['silver','Pistoles d’argent',1195],['gold','Couronnes d’or',1290]])N(2,`wealth.${k}`,l,747,y,125,83);
for(const [i,[k,l]]of[['weapons','Armes'],['armour','Armure'],['possessions','Possessions'],['maximum','Maximum'],['total','Total']].entries())N(2,`encumbrance.${k}`,`Encombrement — ${l}`,1048,1103+i*54.8,91,47);
for(const [i,[k,l]]of[['strength_bonus','BF'],['double_toughness_bonus','BE × 2'],['willpower_bonus','BFM'],['hardy','Dur à cuire'],['current','Blessures']].entries())N(2,`wounds.${k}`,l,1316,1103+i*54.8,50,47);
A(2,'wounds.notes','Notes de blessures',1378,1104,278,266);
for(let i=0;i<7;i++){
 const y=1510+i*42,p=`weapons.${i}`;
 for(const [part,l,x,w,type]of[['name','nom',141,414,'text'],['group','groupe',566,107,'text'],['encumbrance','encombrement',684,84,'number'],['range','portée ou allonge',780,149,'text'],['damage','dégâts',940,169,'text'],['qualities','atouts et défauts',1121,532,'text']])F(2,p+'.'+part,`Arme ${i+1} — ${l}`,type,x,y,w,36);
}
for(let i=0;i<8;i++){
 const y=1937+i*42,p=`spells.${i}`;
 for(const [part,l,x,w,type]of[['name','nom',141,307,'text'],['cn','NI',459,107,'number'],['range','portée',577,124,'text'],['target','cible',712,119,'text'],['duration','durée',842,121,'text'],['effects','effets',974,i===7?447:672,'text']])F(2,p+'.'+part,`Sort ou prière ${i+1} — ${l}`,type,x,y,w,36);
}
N(2,'tracks.sin','Péché',1507,2231,140,35);
const fields=pages.flatMap(p=>p.fields),keys=new Set(fields.map(f=>f.key));assert.equal(keys.size,fields.length);
for(const p of pages)for(const f of p.fields){assert(f.x>=0&&f.y>=0&&f.x+f.w<=width&&f.y+f.h<=height,JSON.stringify(f));}
const style=fs.readFileSync('outils/warhammer/fiche/interface.css','utf8');
const customCss=fs.readFileSync('outils/warhammer/fiche/champs.css','utf8');
const runtime=fs.readFileSync('outils/warhammer/fiche/runtime.js','utf8');
const template={id,name:'Warhammer V4 — fiche de personnage française',system:'Warhammer',accent:'#384f59',schemaVersion:2,customCss,pages};
const manifest={format:'character-sheet-studio-html',formatVersion:1,template};
const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Warhammer V4 — fiche PJ interactive</title><style>${style}\n${customCss}</style></head><body>
<header class="toolbar"><strong>WARHAMMER V4</strong><nav aria-label="Pages"><button id="prev" aria-label="Page précédente">←</button><select id="page" aria-label="Page"></select><button id="next" aria-label="Page suivante">→</button></nav><div class="zoom-controls"><button id="minus" aria-label="Réduire le zoom">−</button><input id="zoom" type="number" min="20" max="400" value="100" aria-label="Zoom en pourcentage"><span>%</span><button id="plus" aria-label="Augmenter le zoom">+</button><button id="fit">Ajuster</button></div><button id="zones" aria-pressed="false">Zones</button><button id="export">Exporter JSON</button><button id="import">Importer JSON</button><button id="reset">Réinitialiser</button><button id="print">Imprimer</button></header>
<main id="viewport"><div id="pages"></div></main><footer><span id="status" role="status" aria-live="polite">Chargement…</span><button id="help">Aide</button></footer><input id="file" type="file" accept="application/json,.json" hidden><input id="portrait-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
<dialog id="help-dialog"><h2>Remplir la fiche de Warhammer</h2><p>Les deux pages reproduisent le PDF fourni. « Zones » révèle les champs transparents. Les valeurs courantes, totaux de compétences, mouvement et blessures se saisissent manuellement : aucun calcul de règle n’est ajouté. Les deux colonnes de compétences de base conservent leur caractéristique imprimée ; la valeur peut être saisie à sa droite. Les tableaux laissés libres proposent des lignes de saisie ; leurs noms restent éditables.</p><p>Zoom 20–400 %, Ctrl+molette, Ctrl++, Ctrl+− et Ctrl+0. Sauvegarde locale ; exporter un JSON pour garder une copie. Importer remplace les données après confirmation si la fiche est remplie. Réinitialiser demande confirmation. Imprimer produit les deux pages A4. Le PDF ne porte ni portrait ni piste imprimée de cases : aucun n’a été ajouté.</p><button id="close-help">Fermer</button></dialog>
<script type="application/json" id="character-sheet-template">${JSON.stringify(manifest)}</script><script>${runtime}</script></body></html>`;
const target=path.join(dest,'warhammer-v4-fiche-pj-interactive.html');fs.writeFileSync(target,html);
fs.writeFileSync(path.join(out,'manifeste-fiche.json'),JSON.stringify(manifest,null,2));
fs.writeFileSync(path.join(out,'cles-du-modele.json'),JSON.stringify({templateId:id,pages:2,zones:fields.length,keys:[...keys],addedKeys:[...keys],removedKeys:[],previousVersion:false,backgroundBytes:pages.map(p=>Buffer.from(p.backgroundData.split(',')[1],'base64').length),sourceSha256:createHash('sha256').update(fs.readFileSync('docs/Reference/_Warhammer/Livre de base_Fiche PJ.pdf')).digest('hex')},null,2));
console.log(JSON.stringify({target,pages:2,fields:fields.length,bytes:Buffer.byteLength(html)}));
