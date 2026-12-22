// Présentations PowerPoint affichées par le lecteur Microsoft intégré (OneDrive).
// David, 22/12/2026 : « Je souhaite afficher des présentations PowerPoint dans certaines pages du
// site. J’ai choisi le lecteur Microsoft intégré via OneDrive. » Chaque présentation est déclarée
// dans presentations.json et posée ici APRÈS la reconstruction (construire.mjs l’appelle après le
// favicon) : une nouvelle génération des pages ne la supprime donc pas.
// Le bloc est inséré dans le texte du document, entre deux commentaires repères, sans réécrire le
// reste de la page : le contrôle --verifier prouve que la page, bloc retiré, reste octet pour octet
// celle de la version de référence.
// ⛔ Seules les pages publiques sont prises en charge : le lien OneDrive d’intégration est anonyme,
// une présentation d’une partie privée demande d’abord l’accord de David (prompt du 22/12/2026).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {JSDOM,root,out,read,write,json,walk,escape} from './export.mjs';

const config=path.join(root,'presentations.json');
export const presentations=fs.existsSync(config)?JSON.parse(read(config)):[];
// Les deux adresses que donne PowerPoint pour le web pour un compte OneDrive personnel.
const hotesDuLecteur=new Set(['1drv.ms','onedrive.live.com']);
// Hauteur de la barre de commandes du lecteur (flèches, numéro, plein écran), sous la diapositive.
export const hauteurDeLaBarre=24;
const debut=id=>`<!--karic-presentation:${id}-->`,fin=id=>`<!--/karic-presentation:${id}-->`;

export function verifierDeclaration(p){
 assert.match(p.id||'',/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Identifiant de présentation invalide');
 assert.equal(p.public,true,'Présentation non publique : une partie privée demande l’accord de David avant tout partage');
 assert.match(p.page||'',/^\/(?:[a-z0-9-]+\/)+$/,'Page de présentation invalide : '+p.id);
 const u=new URL(p.lecteur);
 assert.equal(u.protocol,'https:','Lecteur sans HTTPS : '+p.id);
 assert.ok(hotesDuLecteur.has(u.hostname),'Lecteur hors OneDrive : '+p.id);
 const ratio=Number(u.searchParams.get('wdAr')||16/9);
 assert.ok(ratio>0.5&&ratio<3,'Format de diapositive invalide : '+p.id);
 for(const k of ['surface','bordure','accent','texte'])assert.match(p.palette?.[k]||'',/^#[0-9a-f]{6}$/i,'Couleur '+k+' invalide : '+p.id);
 assert.ok(p.titreAccessible?.trim(),'Titre accessible absent : '+p.id);
 assert.ok(p.placement?.avantLeBlocQuiCommencePar?.trim(),'Repère de placement absent : '+p.id);
 return {url:u.href,ratio};
}

export function blocDePresentation(p){
 const {url,ratio}=verifierDeclaration(p),c=p.palette;
 const titre=p.titreVisible?`<p class="karic-presentation-titre">${escape(p.titreVisible)}</p>`:'';
 return debut(p.id)
  +`<div class="karic-presentation" data-karic-presentation="${escape(p.id)}" style="--presentation-surface:${c.surface};--presentation-bordure:${c.bordure};--presentation-accent:${c.accent};--presentation-texte:${c.texte};--presentation-hauteur:${(100/ratio).toFixed(4)}%;margin-top:48px;margin-bottom:48px">`
  +titre
  +`<div class="karic-presentation-cadre"><iframe src="${escape(url)}" title="${escape(p.titreAccessible)}" loading="lazy" allow="fullscreen" allowfullscreen="" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
  // Le lecteur n’a pas de plein écran à lui (son bouton ouvre une nouvelle fenêtre, constaté le
  // 22/12/2026) : le bouton met le cadre en plein écran, et n’apparaît que si le navigateur le
  // permet. Safari sur iPhone ne le permet pas : le lien ouvre alors le lecteur seul, en grand.
  +`<p class="karic-presentation-plein-ecran"><button type="button" class="karic-presentation-bouton" hidden="">Plein écran</button><a href="${escape(url)}" target="_blank" rel="noopener noreferrer">Ouvrir dans un nouvel onglet</a></p>`
  +`<script>(()=>{const b=document.currentScript.closest('.karic-presentation'),c=b.querySelector('.karic-presentation-cadre'),k=b.querySelector('.karic-presentation-bouton'),r=c.requestFullscreen||c.webkitRequestFullscreen;if(!r||!(document.fullscreenEnabled||document.webkitFullscreenEnabled))return;k.hidden=false;k.addEventListener('click',()=>{const x=r.call(c);if(x&&x.catch)x.catch(()=>{});});})();</script>`
  +'</div>'+fin(p.id);
}

export function sansPresentations(html){return html.replace(/<!--karic-presentation:([a-z0-9-]+)-->[\s\S]*?<!--\/karic-presentation:\1-->/g,'');}

function fichierDeLaPage(p){
 const file=path.resolve(out,'.'+p.page,'index.html');
 assert.ok(file.startsWith(out+path.sep),'Page hors dossier public : '+p.id);
 assert.ok(fs.existsSync(file),'Page absente de la sortie publique : '+p.page);
 return file;
}

// Le repère est le premier élément d’un bloc (« Voir et écouter ») : le lecteur se pose juste avant ce bloc.
function blocRepere(html,p){
 const dom=new JSDOM(html),d=dom.window.document;
 try{
  assert.ok(!d.querySelector('main.reserved'),'Page réservée : '+p.page);
  const texte=p.placement.avantLeBlocQuiCommencePar.trim();
  const reperes=[...d.querySelectorAll('main p,main h2,main h3')].filter(e=>e.textContent.trim()===texte&&e.parentElement.firstElementChild===e);
  assert.equal(reperes.length,1,'Repère « '+texte+' » introuvable ou ambigu : '+p.id);
  const bloc=reperes[0].parentElement.outerHTML;
  assert.equal(html.split(bloc).length-1,1,'Bloc repère non unique dans le texte : '+p.id);
  return bloc;
 }finally{dom.window.close();}
}

export function avecPresentation(html,p){
 const propre=html.replace(new RegExp(debut(p.id)+'[\\s\\S]*?'+fin(p.id).replace('/','\\/'),'g'),'');
 const bloc=blocRepere(propre,p);
 return propre.replace(bloc,()=>blocDePresentation(p)+bloc);
}

export function installerPresentationsDansSorties(){
 const ids=new Set();
 for(const p of presentations){assert.ok(!ids.has(p.id),'Présentation déclarée deux fois : '+p.id);ids.add(p.id);const file=fichierDeLaPage(p);write(file,avecPresentation(read(file),p));}
 return [...ids];
}

// Contrôle : chaque présentation est présente une fois, avant son repère, idempotente ; comparée à la
// version de référence, seules ses pages et la feuille de style changent, et la page, bloc retiré, est identique.
function verifier(){
 const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 const report={passed:false,date:new Date().toISOString().slice(0,10),presentations:[]};
 for(const p of presentations){
  const {url,ratio}=verifierDeclaration(p),file=fichierDeLaPage(p),html=read(file);
  assert.equal(html.split(debut(p.id)).length-1,1,'Présentation absente ou dupliquée : '+p.id);
  assert.equal(avecPresentation(html,p),html,'Injection non idempotente : '+p.id);
  const dom=new JSDOM(html),d=dom.window.document,bloc=d.querySelector(`[data-karic-presentation="${p.id}"]`),iframe=bloc.querySelector('iframe'),lien=bloc.querySelector('.karic-presentation-plein-ecran a');
  assert.equal(iframe.getAttribute('src'),url);assert.ok(iframe.hasAttribute('allowfullscreen'));assert.equal(lien.getAttribute('href'),url);assert.equal(lien.getAttribute('target'),'_blank');
  assert.ok(bloc.querySelector('button.karic-presentation-bouton[hidden]'),'Bouton plein écran absent : '+p.id);assert.equal(bloc.querySelectorAll('script').length,1);
  assert.equal(bloc.nextElementSibling?.firstElementChild?.textContent.trim(),p.placement.avantLeBlocQuiCommencePar.trim(),'Présentation mal placée : '+p.id);
  report.presentations.push({id:p.id,page:p.page,fichier:p.fichier,lecteurHote:new URL(url).hostname,ratio,titreVisible:p.titreVisible||null,iframeTitle:iframe.title,allowfullscreen:true,lienPleinEcran:true,placeAvant:p.placement.avantLeBlocQuiCommencePar,public:true});
  dom.window.close();
 }
 const referenceFile=path.join(root,'historique/version-17/fichiers-envoi.json');
 if(fs.existsSync(referenceFile)){
  const reference=new Map(JSON.parse(read(referenceFile)).map(f=>[f.path,f.sha256]));
  const locaux=new Map(walk(out).map(f=>[path.relative(out,f).replaceAll('\\','/'),f]));
  const pagesAvecPresentation=new Set(presentations.map(p=>path.relative(out,fichierDeLaPage(p)).replaceAll('\\','/')));
  // robots.txt et _headers dépendent du mode de preparer-envoi.mjs (aperçu ou production), pas de ce module.
  const variables=new Set(['robots.txt','_headers']);
  const changes=[],inattendus=[],absents=[...reference.keys()].filter(k=>!locaux.has(k)),ajoutes=[...locaux.keys()].filter(k=>!reference.has(k));
  for(const [rel,file] of locaux){if(!reference.has(rel))continue;const bytes=fs.readFileSync(file);if(sha(bytes)===reference.get(rel))continue;changes.push(rel);
   if(pagesAvecPresentation.has(rel)){if(sha(Buffer.from(sansPresentations(bytes.toString('utf8'))))!==reference.get(rel))inattendus.push(rel+' (hors bloc)');}
   else if(rel==='assets/site.css'){const avant=fs.readFileSync(path.join(root,'historique/version-17/sources/site.css'),'utf8');if(sha(Buffer.from(avant))!==reference.get(rel)||!bytes.toString('utf8').startsWith(avant))inattendus.push(rel+' (règles existantes modifiées)');}
   else if(!variables.has(rel))inattendus.push(rel);}
  report.comparaisonVersion17={reference:'historique/version-17/fichiers-envoi.json',fichiersReference:reference.size,fichiersLocaux:locaux.size,changes,absents,ajoutes,inattendus,pagesIdentiquesHorsBloc:[...pagesAvecPresentation].every(p=>!inattendus.includes(p+' (hors bloc)')),feuilleDeStyleSeulementCompletee:!inattendus.some(x=>x.startsWith('assets/site.css'))};
  assert.deepEqual(inattendus,[],'Changements hors présentation');assert.deepEqual(absents,[],'Fichiers disparus');assert.deepEqual(ajoutes,[],'Fichiers ajoutés');
 }
 report.passed=true;json(path.join(root,'verification-presentations.json'),report);console.log(JSON.stringify(report));
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--installer'))console.log(JSON.stringify({installees:installerPresentationsDansSorties()}));
 else if(process.argv.includes('--verifier'))verifier();
 else throw Error('Utiliser --installer ou --verifier');
}
