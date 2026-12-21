import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {JSDOM,root,out,workspace,read,write} from './export.mjs';
const config=path.join(root,'extensions-univers.json'),definitions=fs.existsSync(config)?JSON.parse(read(config)):[];
export const extensions=definitions.map(d=>{if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug))throw Error('Slug d’extension invalide');const bundle=path.resolve(root,d.bundle);if(!bundle.startsWith(workspace+path.sep))throw Error('Extension hors espace de travail');const m=JSON.parse(read(path.join(bundle,'integration.json')));if(m.provider!=='cloudflare'||m.protectedContentIncluded!==false||m.route!=='/jeux-de-role/'+d.slug+'/'||m.portalCard.url!==m.route||!['Fantasy','Science-fiction','Mystères & horreur','Aventure'].includes(m.navigationEntry.family))throw Error('Manifeste d’extension invalide');return {...d,bundle,manifest:m};});
export function integrateNavigation(doc){for(const ext of extensions){const entry=ext.manifest.navigationEntry;for(const nav of doc.querySelectorAll('nav[aria-label="Navigation principale"]')){const group=[...nav.querySelectorAll('details')].find(g=>g.querySelector('summary')?.textContent.trim()===entry.family);if(!group)throw Error('Famille absente de la navigation');const container=group.querySelector('.menu-dropdown')||group.querySelector('div');if(!container)throw Error('Sous-menu absent');if(![...container.querySelectorAll('a')].some(a=>a.getAttribute('href')===entry.url)){const a=doc.createElement('a');a.className='menu-link';a.href=entry.url;a.textContent=entry.label;container.append(a);}for(const a of [...container.querySelectorAll('a')].sort((a,b)=>a.textContent.localeCompare(b.textContent,'fr')))container.append(a);}}}
export function integratePortal(doc){
 const grid=doc.querySelector('.karic-univers-grid');if(!grid)throw Error('Grille du portail absente');
 // Les classes générées portent aussi les espacements : les conserver avec la structure.
 // Symbaroum est le modèle de présentation demandé par David.
 const model=[...grid.children].find(c=>c.querySelector('h3')?.textContent.trim()==='Symbaroum');
 if(!model)throw Error('Modèle commun de carte absent');
 for(const ext of extensions){const c=ext.manifest.portalCard,palette={surface:'#152034',text:'#EEF1F7',border:'#3c4561',label:'#B8ACED',heading:'#F2CA7F',muted:'#D0D5E1',accent:'#B8ACED',buttonText:'#0A111C',secondary:'#26334d',headingFont:'Manrope,system-ui,sans-serif',...c.palette};
  if([...grid.querySelectorAll('a')].some(a=>a.getAttribute('href')===c.url))continue;
  const card=model.cloneNode(true);
  for(const el of [card,...card.querySelectorAll('*')]){el.removeAttribute('id');el.removeAttribute('aria-current');for(const name of [...el.classList])if(/^wp-image-\d+$/.test(name))el.classList.remove(name);}
  card.classList.add('karic-univers-card');
  card.setAttribute('style','background-color:'+palette.surface+';color:'+palette.text+';padding:0;border:1px solid '+palette.border+';border-radius:4px;overflow:hidden;flex-grow:1;align-self:stretch');
  const figure=card.querySelector('figure'),image=figure.querySelector('img');figure.setAttribute('style','margin:0');
  if(image.parentElement.tagName!=='A'){const link=doc.createElement('a');image.replaceWith(link);link.append(image);}
  image.parentElement.href=c.url;image.src=c.image;image.alt=c.imageAlt||c.title+' — exploration';image.removeAttribute('srcset');image.removeAttribute('sizes');image.loading='lazy';image.width=c.imageWidth||2172;image.height=c.imageHeight||724;
  image.setAttribute('style','display:block;width:100%;height:260px;object-fit:cover');
  if(c.imagePosition)image.setAttribute('style',image.getAttribute('style')+';object-position:'+c.imagePosition);const body=figure.nextElementSibling;body.classList.add('karic-univers-card-content');body.setAttribute('style','background-color:'+palette.surface+';color:'+palette.text+';padding:24px');
  const title=body.querySelector('h3'),label=body.querySelector('p'),description=title.nextElementSibling;
  label.textContent=c.eyebrow||ext.manifest.navigationEntry.family;label.setAttribute('style','color:'+palette.label+';font-size:14px;line-height:1.8');
  title.textContent=c.title;title.setAttribute('style','color:'+palette.heading+';font-family:'+palette.headingFont+';font-size:24px;font-weight:700;line-height:1.2');
  description.textContent=c.description;description.setAttribute('style','color:'+palette.muted+';font-family:Manrope,system-ui,sans-serif;font-size:18px;line-height:1.8');
  const buttons=body.querySelector('.wp-block-buttons'),buttonModel=buttons.firstElementChild.cloneNode(true);buttons.replaceChildren();
  for(const [label,url,bg,color]of [['Découvrir l’univers',c.url,palette.accent,palette.buttonText],['Règles et aides de jeu',c.url+'regles/',palette.secondary,palette.text]]){const button=buttonModel.cloneNode(true),a=button.querySelector('a');a.href=url;a.textContent=label;a.setAttribute('style',`border-radius:4px;color:${color};background-color:${bg};font-size:16px;font-weight:600;line-height:1.4`);buttons.append(button);}
  grid.append(card);
 }
}
export function copyExtensionPages(existingPages){const added=[];for(const ext of extensions){const m=ext.manifest;if(m.publicationReady===false||m.player?.status==='incomplete')throw Error('Extension incomplète non publiable');const publicRoot=path.join(ext.bundle,'public');for(const file of m.files){const allowed=file.path.startsWith(m.route)||file.path.startsWith('/assets/univers/'+ext.slug+'/')||file.path.startsWith('/guides/'+ext.slug+'/');if(!allowed||file.path.includes('..')||file.path.includes('\\'))throw Error('Fichier hors univers');const source=path.resolve(publicRoot,'.'+file.path),dest=path.resolve(out,'.'+file.path);if(!source.startsWith(publicRoot+path.sep)||!dest.startsWith(out+path.sep))throw Error('Chemin hors dossier public');const bytes=fs.readFileSync(source);if(bytes.length!==file.bytes||crypto.createHash('sha256').update(bytes).digest('hex')!==file.sha256)throw Error('Source d’extension modifiée : '+file.path);}
 for(const file of m.files){const source=path.join(publicRoot,file.path);if(!m.pages.some(p=>file.path===p.url+'index.html'))write(path.join(out,file.path),fs.readFileSync(source));}
 for(const p of m.pages){if(!p.url.startsWith(m.route)||existingPages.some(e=>e.route===p.url))throw Error('Collision de page existante');const d=new JSDOM(read(path.join(publicRoot,p.url,'index.html'))).window.document;integrateNavigation(d);if(d.querySelectorAll('h1').length!==1)throw Error('H1 de page invalide');write(path.join(out,p.url,'index.html'),'<!doctype html>\n'+d.documentElement.outerHTML);added.push({id:'cloudflare:'+ext.slug+':'+p.role,type:'page',title:p.title,route:p.url,template:'cloudflare:'+ext.slug,h1:1,images:d.images.length});d.defaultView.close();}}
 return added;}
