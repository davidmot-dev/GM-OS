// Essai des présentations PowerPoint dans un vrai navigateur (Chromium de Playwright, déjà présent
// dans GM-OS : aucun paquet installé, aucun serveur démarré). David, 22/12/2026.
// Par défaut sur l’aperçu local (fichiers du disque) ; --url=https://… pour un aperçu Cloudflare ou la production.
// Vérifie, sur ordinateur (1280 px) et sur mobile (iPhone 13 émulé, 390 px) : chargement du lecteur,
// diapositive suivante puis précédente, plein écran du cadre, lien vers un nouvel onglet, absence de
// débordement horizontal ; prend une capture du bloc à chaque largeur.
// ⚠️ L’émulation mobile reste Chromium : elle ne dit rien du refus de Safari sur iPhone pour le plein écran.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {presentations} from './presentations-site.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const {chromium,devices}=await import(pathToFileURL(path.resolve(root,'../../../../node_modules/playwright/index.mjs')).href);
const base=process.argv.find(a=>a.startsWith('--url='))?.slice(6).replace(/\/$/,'');
const cible=base?new URL(base).hostname:'apercu-local';
const adresse=page=>base?base+page:pathToFileURL(path.join(root,'apercu-local',page,'index.html')).href;
const captures=path.join(root,'controles-visuels/presentations');fs.mkdirSync(captures,{recursive:true});
const profils=[{nom:'ordinateur',options:{viewport:{width:1280,height:900}}},{nom:'mobile',options:{...devices['iPhone 13']}}];
const statut=f=>f.evaluate(()=>(document.body.innerText.match(/DIAPOSITIVE\s+(\d+)\s+SUR\s+(\d+)/i)||[]).slice(1).map(Number));
const attendre=async(f,n)=>{for(let i=0;i<40;i++){const s=await statut(f);if(s[0]===n)return s;await new Promise(r=>setTimeout(r,250));}return statut(f);};
const navigateur=await chromium.launch();const rapport={date:new Date().toISOString(),cible,navigateur:'Chromium '+navigateur.version(),resultats:[]};
try{
 for(const p of presentations)for(const profil of profils){
  const ctx=await navigateur.newContext({...profil.options,locale:'fr-FR'}),page=await ctx.newPage(),erreurs=[],erreursMicrosoft=[],erreursAudiomack=[];
  // Erreurs internes aux lecteurs consignées séparément. Les piles Audiomack/CMP ont été
  // comparées à la production 17 : mêmes erreurs avant l'ajout du PowerPoint (diagnostic conservé).
  // Une pile qui cite aussi notre origine reste une erreur de la page, donc bloquante.
  page.on('pageerror',e=>{
   const pile=e.stack||'',sources=pile.split('\n').slice(1).join('\n');
   const notreOrigine=base?new URL(base).origin:'file:';
   const audiomack=!sources.includes(notreOrigine)&&/https:\/\/[^\s]*(?:\/audiomack[-.]|cmp\.inmobi\.com)/i.test(sources);
   const cible=/officeapps\.live\.com|onecdn\.static\.microsoft|onedrive\.live\.com|microsoft/i.test(pile)?erreursMicrosoft:audiomack?erreursAudiomack:erreurs;
   cible.push(e.message.split('\n')[0]);
  });
  const r={id:p.id,profil:profil.nom,largeur:profil.options.viewport.width};
  const reponse=await page.goto(adresse(p.page),{waitUntil:'load'});r.statutHTTP=reponse?.status()??null;
  const bloc=page.locator(`[data-karic-presentation="${p.id}"]`);await bloc.scrollIntoViewIfNeeded();
  let cadre=null;for(let i=0;i<80&&!cadre;i++){cadre=page.frames().find(f=>f.url().includes('PowerPointFrame.aspx'));if(!cadre)await page.waitForTimeout(250);}
  r.lecteurCharge=!!cadre;
  if(cadre){
   r.diapositiveInitiale=await attendre(cadre,1);
   await cadre.click('[id="ButtonFastFwd-Small14"]');r.apresSuivante=await attendre(cadre,2);
   await page.waitForTimeout(800);await bloc.screenshot({path:path.join(captures,`${p.id}-${profil.nom}-${cible}.png`)});
   await cadre.click('[id="ButtonFastBack-Small14"]');r.apresPrecedente=await attendre(cadre,1);
   r.barreDuLecteurVisible=await cadre.evaluate(()=>{const b=document.getElementById('ButtonFastFwd-Small14')?.getBoundingClientRect();return !!b&&b.bottom<=innerHeight+1&&b.top>=0;});
  }
  const g=await page.evaluate(id=>{const b=document.querySelector(`[data-karic-presentation="${id}"]`),i=b.querySelector('iframe').getBoundingClientRect();return {iframe:{largeur:Math.round(i.width),hauteur:Math.round(i.height)},debordementHorizontal:document.documentElement.scrollWidth>innerWidth+1};},p.id);
  Object.assign(r,g);
  const lien=page.locator(`[data-karic-presentation="${p.id}"] .karic-presentation-plein-ecran a`);
  r.lienNouvelOnglet=(await lien.getAttribute('target'))==='_blank'&&(await lien.getAttribute('href'))===new URL(p.lecteur).href;
  const bouton=page.locator(`[data-karic-presentation="${p.id}"] .karic-presentation-bouton`);r.boutonPleinEcranVisible=await bouton.isVisible();
  if(r.boutonPleinEcranVisible){await bouton.click();await page.waitForTimeout(1500);
   r.pleinEcran=await page.evaluate(id=>document.fullscreenElement===document.querySelector(`[data-karic-presentation="${id}"] .karic-presentation-cadre`),p.id);
   if(r.pleinEcran){await page.screenshot({path:path.join(captures,`${p.id}-${profil.nom}-plein-ecran-${cible}.png`)});await page.evaluate(()=>document.exitFullscreen());await page.waitForTimeout(500);r.sortiePleinEcran=await page.evaluate(()=>!document.fullscreenElement);}}
  r.erreursDeLaPage=erreurs;r.erreursInternesDuLecteurMicrosoft=erreursMicrosoft;r.erreursInternesAudiomack=erreursAudiomack;
  r.reussi=r.lecteurCharge&&r.diapositiveInitiale?.[0]===1&&r.apresSuivante?.[0]===2&&r.apresPrecedente?.[0]===1&&r.barreDuLecteurVisible&&!r.debordementHorizontal&&r.lienNouvelOnglet&&(!r.boutonPleinEcranVisible||(r.pleinEcran&&r.sortiePleinEcran))&&!erreurs.length&&(r.statutHTTP===null||r.statutHTTP===0||r.statutHTTP===200);
  rapport.resultats.push(r);await ctx.close();
 }
}finally{await navigateur.close();}
rapport.reussi=rapport.resultats.length>0&&rapport.resultats.every(r=>r.reussi);
fs.writeFileSync(path.join(root,`verification-presentations-navigateur-${cible}.json`),JSON.stringify(rapport,null,2)+'\n');
console.log(JSON.stringify(rapport,null,1));if(!rapport.reussi)process.exitCode=1;
