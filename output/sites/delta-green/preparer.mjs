import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {JSDOM} from '../cloudflare/migration/export.mjs';
import {prepare} from '../../../outils/karic-sites/plugin/karic-sites/scripts/preparer-univers.mjs';
const require=createRequire(import.meta.url),{marked}=require('marked'),root=path.dirname(fileURLToPath(import.meta.url)),migration=path.resolve(root,'../cloudflare/migration');
const at=process.argv.indexOf('--out'),out=path.resolve(root,at<0?'publication':process.argv[at+1]||'');
if(at>=0&&!process.argv[at+1])throw Error('Dossier --out requis');
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Utiliser un dossier de préparation neuf');
const read=p=>fs.readFileSync(p,'utf8'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
const config=JSON.parse(read(path.join(root,'projet-univers.json'))),portal=new JSDOM(read(path.join(migration,'public/index.html'))).window.document;
config.navigation.groups=[...portal.querySelectorAll('header .menu-group')].map(g=>({label:g.querySelector('summary').textContent.trim(),links:[...g.querySelectorAll('a')].map(a=>({label:a.textContent.trim(),url:a.getAttribute('href')}))}));
const manualFile=path.resolve('documentation/Player Guides/10-Jeu-Delta-Green.md'),manualSource=read(manualFile),manual=new JSDOM(marked.parse(manualSource)).window.document;
for(const table of manual.querySelectorAll('table'))if(table.querySelector('img'))table.remove();
for(const img of [...manual.images])img.remove();
for(const a of manual.querySelectorAll('a')){const href=a.getAttribute('href');if(href.includes('01-La-tablette-du-joueur.md'))a.href='#manuel-tablette-common';else if(href.includes('54-Jeu-Delta-Green.md'))a.href='/jeux-de-role/delta-green/regles/';else if(!href.startsWith('#')&&!href.startsWith('https://'))a.replaceWith(a.textContent);}
for(const h of manual.querySelectorAll('h1,h2,h3')){const next=manual.createElement('h'+Math.min(5,Number(h.tagName.slice(1))+2));next.textContent=h.textContent;h.replaceWith(next);}
if(manual.body.lastElementChild?.textContent.startsWith('Page écrite le'))manual.body.lastElementChild.remove();
write(path.join(root,'assets/manuels/delta-green.html'),manual.body.innerHTML);manual.defaultView.close();
const sharedDoc=new JSDOM(read(path.join(migration,'public/jeux-de-role/symbaroum/tablette-player/index.html'))).window.document,shared=sharedDoc.querySelector('#manuel-tablette-commun');
if(!shared)throw Error('Manuel commun du portail absent');
write(path.join(root,'assets/manuels/commun.html'),[...shared.childNodes].filter(n=>n.nodeName!=='SUMMARY').map(n=>n.outerHTML||n.textContent).join(''));sharedDoc.defaultView.close();
write(path.join(root,'projet-univers.json'),JSON.stringify(config,null,2)+'\n');
prepare(config,out,{sourceDir:root});
const manifest=JSON.parse(read(path.join(out,'integration.json'))),route=manifest.route;
if(!manifest.publicationReady||manifest.player.status!=='complete')throw Error('Tablette Player non terminée');
const pillars='<section><h2>Ce que l’enquête laisse derrière elle</h2><div class="pillars"><article class="card"><h3>Enquêter sous couverture</h3><p>Recouper les faits, suivre une piste et comprendre ce qui échappe aux explications ordinaires, tout en préservant le secret.</p></article><article class="card"><h3>Affronter l’Inconcevable</h3><p>La force ne résout pas tout. Le danger touche le corps, l’esprit et les choix que l’Agent devra continuer à porter.</p></article><article class="card"><h3>Garder ses Attaches</h3><p>Les relations qui relient l’Agent à une vie ordinaire comptent. Les protéger fait partie des enjeux de la mission.</p></article></div></section>';
const resources='<section class="resources-grid"><article class="card"><h2>Le manuel de terrain</h2><p>Tests d100, jauges, Attaches, létalité et confrontation à l’Inconcevable : retrouvez les repères et simulateurs dans le guide fourni.</p><a class="primary" href="/guides/delta-green/">Ouvrir le guide interactif</a></article><article class="card"><h2>Votre Agent sur tablette</h2><p>Fiche, préparation du test, SAN et suites du jet : le parcours illustré, le manuel du jeu et les gestes communs.</p><a class="secondary" href="'+route+'tablette-player/">Découvrir la Tablette Player</a></article></section>';
for(const p of manifest.pages){const file=path.join(out,'public',p.url,'index.html'),dom=new JSDOM(read(file)),d=dom.window.document,h1=d.querySelector('h1');
 const fonts=d.createElement('link');fonts.rel='stylesheet';fonts.href='/assets/fonts.css';d.head.prepend(fonts);
 const label=d.createElement('p');label.className='section-label';label.textContent='HORREUR CONTEMPORAINE · ENQUÊTE CLANDESTINE';h1.before(label);
 for(const a of d.querySelectorAll('.game-nav a'))if(a.getAttribute('href')===p.url)a.setAttribute('aria-current','page');
 if(p.role==='accueil'){d.querySelector('.media-grid').insertAdjacentHTML('beforebegin',pillars+'<h2>Voir et écouter</h2>');d.querySelector('main').insertAdjacentHTML('beforeend',resources);}
 if(p.role==='decouvrir'){h1.insertAdjacentHTML('afterend','<p class="intro">Une enquête clandestine se joue aussi dans ce qu’elle coûte aux Agents. Vidéo et podcast proposent deux portes d’entrée dans cet univers.</p>');d.querySelector('main').insertAdjacentHTML('beforeend',pillars+resources);}
 if(p.role==='regles'){let node=h1.nextSibling;while(node){const next=node.nextSibling;node.remove();node=next;}d.querySelector('main').insertAdjacentHTML('beforeend','<p class="intro">Les repères pour préparer un Agent et retrouver les outils pendant une opération.</p><section><h2>Le test d100</h2><p>Une compétence, une caractéristique multipliée par cinq ou la SAN donnent les chances du test. Le résultat distingue réussite critique, réussite, échec et échec critique.</p></section><section><h2>Corps, esprit et liens humains</h2><p>Points de vie, Volonté, Santé Mentale, Seuil de rupture et Attaches accompagnent les conséquences d’une opération. Leur évolution compte autant que le succès immédiat de l’enquête.</p></section>'+resources);}
 if(p.role==='tablette-player')h1.insertAdjacentHTML('afterend','<p>Fiche, tests et suites du jet : un parcours illustré avec un personnage de démonstration, d’après les manuels de la tablette.</p>');
 for(const img of d.querySelectorAll('img.hero')){img.width=2172;img.height=724;img.decoding='async';}
 write(file,dom.serialize());dom.window.close();
}
fs.appendFileSync(path.join(out,'public/assets/univers/delta-green/theme.css'),read(path.join(root,'theme-complement.css')));
const guideFolders=['docs/Reference/Delta Green','docs/Reference/Delta Green+'].filter(p=>fs.existsSync(p)),guides=guideFolders.flatMap(dir=>fs.readdirSync(dir).filter(n=>n.startsWith('Guide_Interactif_')&&n.endsWith('Delta_Green.html')).map(n=>path.resolve(dir,n)));
if(guides.length!==1)throw Error('Retrouver une source unique du guide Delta Green');
const guide=fs.readFileSync(guides[0]);write(path.join(out,'public/guides/delta-green/index.html'),guide);
manifest.guide={path:'/guides/delta-green/index.html',source:guides[0],sha256:sha(guide),unchanged:true,externalDependencies:['Chart.js 4.5.1 sur jsDelivr','Polices Google']};
Object.assign(manifest.portalCard,{eyebrow:'Horreur contemporaine · Enquête clandestine',description:'Des enquêtes sous couverture, l’Inconcevable et le prix humain du secret.',imageWidth:2172,imageHeight:724,imagePosition:'30% center',palette:{surface:'#F1F1E8',text:'#202C25',muted:'#526057',label:'#526057',heading:'#284E40',accent:'#284E40',buttonText:'#F1F1E8',secondary:'#E1E5DA',border:'#AAB6AA',headingFont:'Georgia,serif'}});
manifest.stitch={projectId:'10468911622039531465',originalIllustrationIsProvisional:true};
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
manifest.files=walk(path.join(out,'public')).map(file=>{const bytes=fs.readFileSync(file);return {path:'/'+path.relative(path.join(out,'public'),file).replaceAll('\\','/'),bytes:bytes.length,sha256:sha(bytes)};});
write(path.join(out,'integration.json'),JSON.stringify(manifest,null,2)+'\n');
write(path.join(root,'provenance-tablette.json'),JSON.stringify({manualSource:manualFile,manualSHA256:sha(Buffer.from(manualSource)),commonSource:'documentation/Player Guides/01-La-tablette-du-joueur.md',screenshots:manifest.player.screenshots,originalImagesUnmodified:true,demoCharacter:'Agent Daryl',physicalTabletTested:false,applicationStarted:false},null,2)+'\n');
console.log(JSON.stringify({prepared:true,output:out,pages:manifest.pages.length,files:manifest.files.length,playerComplete:manifest.player.status,guideSHA256:manifest.guide.sha256}));portal.defaultView.close();
