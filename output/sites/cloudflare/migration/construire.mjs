import fs from 'node:fs';
import path from 'node:path';
import {JSDOM,root,sites,out,loadExport,route,read,write,json,escape,walk} from './export.mjs';
import {integrateNavigation,integratePortal,copyExtensionPages} from './extensions-univers.mjs';
import {installerFaviconDansSorties} from './favicon-site.mjs';
import {installerPresentationsDansSorties} from './presentations-site.mjs';
const items=loadExport(),byId=new Map(items.map(p=>[p.id,p])),templates=new Map(items.filter(p=>p.type==='wp_template'&&p.status==='publish').map(p=>[p.slug,p]));
// David, 21/12/2026 : retirer l'ancienne page Contact, sans afficher son adresse.
const retiredPageIds=new Set([4]);
const pages=items.filter(p=>['page','post'].includes(p.type)&&p.status==='publish'&&!p.protected&&!retiredPageIds.has(p.id));
const protectedPages=items.filter(p=>p.type==='page'&&p.protected);
const routes=new Map(items.filter(p=>['page','post'].includes(p.type)).map(p=>[p.id,p.type==='post'?new URL(p.link).pathname:route(p,byId)]));
const css=new Set();let serial=0;const warnings=[];
const mediaMap=fs.existsSync(path.join(root,'medias.json'))?JSON.parse(read(path.join(root,'medias.json'))):{};
const privateImages=fs.existsSync(path.join(root,'images-privees.json'))?JSON.parse(read(path.join(root,'images-privees.json'))):[];
const guideMap=fs.existsSync(path.join(root,'guides.json'))?JSON.parse(read(path.join(root,'guides.json'))):{};
const bannerReplacement=fs.existsSync(path.join(root,'banniere-blade-runner-v2.json'))?JSON.parse(read(path.join(root,'banniere-blade-runner-v2.json'))):null;
const lapdCards=fs.existsSync(path.join(root,'cartes-lapd-integration.json'))?JSON.parse(read(path.join(root,'cartes-lapd-integration.json'))):[];
const duneReplacement=fs.existsSync(path.join(root,'illustration-dune-v2.json'))?JSON.parse(read(path.join(root,'illustration-dune-v2.json'))):null;
const missingMedia=new Set(),missingDetails=[];
function parseBlocks(s){const roots=[],stack=[{parts:roots}];let last=0;const re=/<!--[\s\S]*?-->/g;let m;while((m=re.exec(s))){const text=m[0].slice(4,-3).trim();if(!/^\/?wp:/.test(text))continue;stack.at(-1).parts.push(s.slice(last,m.index));last=re.lastIndex;if(text.startsWith('/wp:')){if(stack.length===1)throw Error('Fermeture de bloc sans ouverture');stack.pop();continue;}const match=text.match(/^wp:([\w/-]+)([\s\S]*)$/);let tail=match[2].trim();const self=tail.endsWith('/');if(self)tail=tail.slice(0,-1).trim();const block={type:match[1].replace(/^core\//,''),attrs:tail?JSON.parse(tail):{},parts:[]};stack.at(-1).parts.push(block);if(!self)stack.push(block);}stack.at(-1).parts.push(s.slice(last));if(stack.length!==1)throw Error('Blocs non fermés');return roots;}
const val=x=>typeof x==='string'?x.replace(/var:preset\|([^|]+)\|([^|]+)/g,'var(--wp--preset--$1--$2)'):x;
function decorate(html,a,t){
 if(!/^\s*</.test(html))return html;const id='k'+(++serial),rules=[],layout=a.layout||{},spacing=a.style?.spacing||{};
 if(layout.type==='constrained'){const w=layout.contentSize||'1120px',wide=layout.wideSize||'1280px';css.add(`.${id}>:where(:not(.alignfull)){max-width:${w};margin-left:auto;margin-right:auto}.${id}>.alignwide{max-width:${wide}}`);}
 if(layout.type==='flex'){rules.push('display:flex','flex-wrap:'+ (layout.flexWrap||'wrap'),'align-items:'+(layout.verticalAlignment==='top'?'flex-start':'center'),'justify-content:'+({right:'flex-end',left:'flex-start','space-between':'space-between',center:'center'}[layout.justifyContent]||'flex-start'));if(layout.orientation==='vertical')rules.push('flex-direction:column','align-items:stretch');}
 if(layout.type==='grid'){rules.push('display:grid',`grid-template-columns:repeat(${layout.columnCount||3},minmax(0,1fr))`);css.add(`@media(max-width:760px){.${id}{grid-template-columns:1fr!important}}`);}
 if(spacing.blockGap!==undefined){const gap=typeof spacing.blockGap==='object'?spacing.blockGap.top:spacing.blockGap;if(layout.type==='flex'||layout.type==='grid'||t==='columns'||t==='buttons')rules.push('gap:'+val(gap));else css.add(`.${id}>*+*{margin-block-start:${val(gap)}}`);}
 if(a.style?.elements?.link?.color?.text)css.add(`.${id}{--link-color:${a.style.elements.link.color.text}}`);
 if(a.backgroundColor)rules.push('background-color:var(--wp--preset--color--'+a.backgroundColor+')');if(a.textColor)rules.push('color:var(--wp--preset--color--'+a.textColor+')');
 if(a.style?.typography?.fontFamily)rules.push('font-family:'+a.style.typography.fontFamily);
 if(rules.length)css.add(`.${id}{${rules.join(';')}}`);
 return html.replace(/<(\w+)([^>]*?)>/,(_,tag,attrs)=>'<'+tag+(attrs.includes('class="')?attrs.replace('class="','class="'+id+' '):attrs+' class="'+id+'"')+'>');
}
const cached=new Map();const blocks=id=>{if(!cached.has(id))cached.set(id,parseBlocks(byId.get(id)?.content||''));return cached.get(id);};
function embed(url,title='Lecteur multimédia'){
 let u;try{u=new URL(url.trim());}catch{return `<a href="${escape(url)}">${escape(url)}</a>`;}
 let src,kind;if(/(^|\.)youtu(be\.com|\.be)$/.test(u.hostname)){const video=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts)\/([^/]+)/)?.[1];if(video&&/^[\w-]{11}$/.test(video)){src='https://www.youtube-nocookie.com/embed/'+video;kind='video';}}
 if(u.hostname==='audiomack.com'){src=u.pathname.startsWith('/embed/')?u.href:'https://audiomack.com/embed/song/'+u.pathname.replace(/^\//,'').replace('/song/','/');kind='audio';}
 if(!src)return `<a href="${escape(u.href)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a>`;
 return `<div class="lecteur lecteur-${kind}"><iframe src="${escape(src)}" title="${escape(title)}" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
}
function render(parts,page,depth=0){if(depth>12)throw Error('Référence de bloc cyclique');return parts.map(b=>{if(typeof b==='string')return b;const a=b.attrs,t=b.type;
 if(t==='site-title')return decorate(`<p class="site-title"><a href="/">les Mondes de Karic</a></p>`,a,t);
 if(t==='post-title')return `<h1>${escape(page.title)}</h1>`;
 if(t==='post-content')return `<div class="wp-block-post-content">${render(page.parts||blocks(page.id),page,depth+1)}</div>`;
 if(t==='post-featured-image'){const img=byId.get(Number(page.meta._thumbnail_id));return img?`<figure class="wp-block-image"><img src="${escape(img.attachmentURL)}" alt="${escape(page.title)}"></figure>`:'';}
 if(t==='block')return render(blocks(Number(a.ref)),page,depth+1);
 if(t==='navigation')return decorate(`<nav class="site-navigation" aria-label="Navigation principale"><button type="button" class="menu-toggle" aria-expanded="false">Menu <span aria-hidden="true">☰</span></button><div class="menu-items">${render(a.ref?blocks(Number(a.ref)):b.parts,page,depth+1)}</div></nav>`,a,t);
 if(t==='navigation-link')return `<a class="menu-link" href="${escape(a.url||routes.get(a.id)||'/')}">${a.label||''}</a>`;
 if(t==='navigation-submenu'){let links=render(b.parts,page,depth+1);if(a.label==='Fantasy'&&!links.includes('/symbaroum/'))links+=`<a class="menu-link" href="${routes.get(624)}">Symbaroum</a>`;return `<details class="menu-group"><summary>${a.label||''}</summary><div class="menu-dropdown">${links}</div></details>`;}
 let html=render(b.parts,page,depth+1);
 if(t==='embed'){const url=a.url||new JSDOM(html).window.document.body.textContent.trim();return decorate(embed(url,a.caption||'Vidéo ou podcast — '+page.title),a,t);}
 if(t==='shortcode')return html.replace(/\[embed[^\]]*\]([\s\S]*?)\[\/embed\]/g,(_,url)=>embed(url,'Podcast — '+page.title));
 return decorate(html,a,t);
 }).join('');}
const urlRoutes=new Map();for(const p of items.filter(x=>['page','post'].includes(x.type))){const u=new URL(p.link);if(!u.search)urlRoutes.set(u.pathname,routes.get(p.id));urlRoutes.set('/?page_id='+p.id,routes.get(p.id));}urlRoutes.set('/jeux-de-role/','/');urlRoutes.set('/','/');
function rewriteLink(value){if(value?.startsWith('#'))return value;try{const u=new URL(value,'https://davidmot.wordpress.com');if(u.hostname==='davidmot.wordpress.com'&&!u.pathname.startsWith('/wp-content/')){const id=Number(u.searchParams.get('page_id')),target=id&&routes.get(id)||urlRoutes.get(u.pathname)||u.pathname;return target+(protectedPages.some(p=>routes.get(p.id)===target)?'':u.hash);}for(const [host,target]of Object.entries(guideMap)){if(u.hostname===host)return target+(u.pathname==='/'?'':u.pathname.replace(/^\//,''))+u.hash;}return value;}catch{return value;}}
function rewriteDocument(doc,page){
 integrateNavigation(doc);if(page.id===27)integratePortal(doc);
 if(page.protected)for(const image of privateImages){
  for(const img of doc.querySelectorAll('img[src]'))if(img.getAttribute('src')===image.originalReference){img.src=image.route;img.width=image.width;img.height=image.height;img.alt=image.alt;img.removeAttribute('srcset');img.removeAttribute('sizes');if(image.secret==='KARIC_MEDIA_ELECTRIC_KEY'&&!img.style.width)img.style.width='492px';}
  for(const a of doc.querySelectorAll('a[href]'))if(a.getAttribute('href')===image.originalReference)a.href=image.route;
 }
 // David, 21/12/2026 : abandonner le logo Blade Runner, sans encart de remplacement.
 for(const img of doc.querySelectorAll('img[src]'))if(img.getAttribute('src').endsWith('/blade-runner-logo.png'))(img.closest('figure')||img).remove();
 for(const link of doc.querySelectorAll('a[href]')){const paragraph=link.closest('p');if(/^https:\/\/wordpress\.com\/?$/.test(link.getAttribute('href'))&&/^Propulsé par WordPress\.com$/.test(paragraph?.textContent.trim()))paragraph.remove();}
 for(const a of doc.querySelectorAll('[href]')){const original=a.getAttribute('href');if(mediaMap[original])a.setAttribute('href',mediaMap[original]);else a.setAttribute('href',rewriteLink(original));if(a.target==='_blank')a.rel='noopener noreferrer';}
 for(const el of doc.querySelectorAll('img,video,source,iframe')){const src=el.getAttribute('src');if(src){if(mediaMap[src]){el.setAttribute('src',mediaMap[src]);el.removeAttribute('srcset');el.removeAttribute('sizes');}else if(src.includes('davidmot.wordpress.com/wp-content')||src.includes('davidmot.files.wordpress.com')){missingMedia.add(src);missingDetails.push({page:page.id,url:src,alt:el.getAttribute('alt')||''});if(el.tagName==='IMG'){el.setAttribute('data-source-originale',src);el.src='/assets/image-a-recuperer.svg';el.removeAttribute('srcset');el.removeAttribute('sizes');if(el.parentElement?.tagName==='A')el.parentElement.href='/assets/image-a-recuperer.svg';}}else if(el.tagName==='IFRAME')el.setAttribute('src',rewriteLink(src));}if(el.tagName==='IMG'){el.loading='lazy';el.decoding='async';if(!el.hasAttribute('alt'))el.alt='';}}
 for(const el of doc.querySelectorAll('[style]')){const style=el.getAttribute('style');el.setAttribute('style',style.replace(/url\(["']?(https?:[^)'"\s]+)["']?\)/g,(all,url)=>mediaMap[url]?`url("${mediaMap[url]}")`:all));}
 for(const a of doc.querySelectorAll('a[href]')){if([...retiredPageIds].some(id=>a.getAttribute('href')?.split('#')[0]===routes.get(id))){a.remove();continue;}if(a.getAttribute('href')===routes.get(page.id))a.setAttribute('aria-current','page');}
 if(bannerReplacement)for(const img of doc.querySelectorAll('img')){if(img.getAttribute('src')===bannerReplacement.publicPath){img.width=bannerReplacement.width;img.height=bannerReplacement.height;}}
 for(const img of doc.querySelectorAll('img')){const card=lapdCards.find(c=>c.publicPath===img.getAttribute('src'));if(card){img.width=card.width;img.height=card.height;img.alt=card.alt;}}
 if(duneReplacement)for(const img of doc.querySelectorAll('img'))if(img.getAttribute('src')===duneReplacement.publicPath){img.width=duneReplacement.width;img.height=duneReplacement.height;img.alt=duneReplacement.alt;}
}
fs.mkdirSync(out,{recursive:true});
for(const id of retiredPageIds){const file=path.join(out,routes.get(id),'index.html');if(!path.resolve(file).startsWith(path.resolve(out)+path.sep))throw Error('Retrait hors dossier public');if(fs.existsSync(file))fs.unlinkSync(file);}
write(path.join(out,'assets/site.css'),read(path.join(root,'site.css')));
const retiredLogo=path.join(out,'assets/logo-a-recuperer.svg');if(fs.existsSync(retiredLogo))fs.unlinkSync(retiredLogo);
write(path.join(out,'assets/image-a-recuperer.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><rect width="1200" height="675" fill="#d9d8d1"/><text x="600" y="338" text-anchor="middle" fill="#4c514b" font-family="Arial,sans-serif" font-size="30">Illustration à récupérer</text></svg>');
const portalProposal=path.join(sites,'symbaroum/portail-publication.html');
if(fs.existsSync(portalProposal))byId.get(27).parts=parseBlocks(read(portalProposal));
else warnings.push('Carte Symbaroum à ajouter au portail');
const summaries=[];
function renderDocument(p){
 const template=templates.get(p.meta._wp_page_template)||templates.get('mondes-de-karic');
 const body=template?render(blocks(template.id),p):`<header><p class="site-title"><a href="/">les Mondes de Karic</a></p></header><main><h1>${escape(p.title)}</h1>${render(blocks(p.id),p)}</main>`;
 const dom=new JSDOM(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(p.title)} — les Mondes de Karic</title><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script></head><body><a class="skip-link" href="#contenu">Aller au contenu</a>${body}</body></html>`);
 const doc=dom.window.document;rewriteDocument(doc,p);const main=doc.querySelector('main')||doc.querySelector('.wp-block-post-content')||doc.body;main.id ||= 'contenu';
 if(!doc.querySelector('h1')){const h=doc.createElement('h1');h.textContent=p.title;main.prepend(h);}
 const firstImg=doc.querySelector('main img,.wp-block-post-content img');if(firstImg){firstImg.loading='eager';firstImg.setAttribute('fetchpriority','high');}
 const result={html:dom.serialize(),summary:{id:p.id,type:p.type,title:p.title,route:routes.get(p.id),template:template?.slug,h1:doc.querySelectorAll('h1').length,images:doc.querySelectorAll('img').length}};dom.window.close();return result;
}
for(const p of pages){const result=renderDocument(p);write(path.join(out,result.summary.route,'index.html'),result.html);summaries.push(result.summary);}
const publicRules=[...css],publicMissingMedia=[...missingMedia],publicMissingDetails=[...missingDetails];
if(process.argv.includes('--preparer-prive')){
 const privateRoot=path.join(root,'serveur-prive'),privateSummaries=[];
 for(const p of protectedPages){
  const before=css.size,result=renderDocument(p),privateRules=[...css].slice(before).join('\n');
  const html=result.html.replace('</head>','<meta name="robots" content="noindex,nofollow,noarchive"><style>'+privateRules+'</style></head>');
  write(path.join(privateRoot,'pages',p.id+'.html'),html);
  const original=new JSDOM(p.content).window.document,rendered=new JSDOM(html).window.document;
  const normalize=s=>s.replace(/\s+/g,' ').trim(),text=normalize(rendered.body.textContent);
  const paragraphs=[...original.querySelectorAll('p')].map(e=>normalize(e.textContent)).filter(t=>t.length>30&&!t.startsWith('Propulsé par'));
  const paragraphsPreserved=paragraphs.every(t=>text.includes(t));original.defaultView.close();rendered.defaultView.close();
  if(!paragraphsPreserved)throw Error('Paragraphe privé non préservé : '+p.id);
  privateSummaries.push({...result.summary,file:'pages/'+p.id+'.html',bytes:Buffer.byteLength(html),paragraphsPreserved});
 }
 json(path.join(privateRoot,'inventaire.json'),{pages:privateSummaries,publicDirectoryContainsBodies:false,missingMedia:[...missingMedia].filter(u=>!publicMissingMedia.includes(u)),missingDetails:missingDetails.slice(publicMissingDetails.length)});
 console.log(JSON.stringify({privatePagesPrepared:privateSummaries.length,privateDirectory:'serveur-prive',passwordValuesWritten:false}));
}
// Aucun corps ni mot de passe de page protégée n’entre dans les fichiers publics.
for(const p of protectedPages){const target=routes.get(p.id);write(path.join(out,target,'index.html'),`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Accès réservé — les Mondes de Karic</title><link rel="stylesheet" href="/assets/site.css"></head><body><main class="reserved"><h1>Un espace réservé à la table de jeu</h1><p>Cette page nécessite un accès privé.</p><p><a href="/">Retour aux Mondes de Karic</a></p></main></body></html>`);}
write(path.join(out,'assets/blocks.css'),publicRules.join('\n'));
write(path.join(out,'assets/site.js'),`document.querySelectorAll('.menu-toggle').forEach(button=>button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));button.closest('nav').classList.toggle('is-open',open);}));document.querySelectorAll('.menu-group').forEach(group=>group.addEventListener('toggle',()=>{if(group.open)document.querySelectorAll('.menu-group').forEach(other=>{if(other!==group)other.open=false;});}));document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.menu-group').forEach(x=>x.open=false);document.querySelectorAll('.is-open').forEach(x=>{x.classList.remove('is-open');x.querySelector('.menu-toggle')?.setAttribute('aria-expanded','false');});}});`);
write(path.join(out,'404.html'),'<!doctype html><html lang="fr"><meta charset="utf-8"><title>Page introuvable</title><h1>Page introuvable</h1><p><a href="/">Retour aux Mondes de Karic</a></p></html>');
write(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
summaries.push(...copyExtensionPages(summaries));
installerFaviconDansSorties();
// David, 22/12/2026 : présentations PowerPoint (lecteur OneDrive) déclarées dans presentations.json, posées après toutes les pages.
installerPresentationsDansSorties();
json(path.join(root,'pages.json'),summaries);
json(path.join(root,'rapport-construction.json'),{pages:summaries.length,protectedPagesExcluded:protectedPages.map(p=>({id:p.id,route:routes.get(p.id)})),unpublishedPagesExcluded:items.filter(p=>p.type==='page'&&p.status!=='publish').map(p=>({id:p.id,status:p.status})),missingMedia:publicMissingMedia,missingDetails:publicMissingDetails,warnings,templatesUsed:[...new Set(summaries.map(p=>p.template))],privateContentsInPublic:false,sourceXMLPublished:false,files:walk(out).length});
console.log(JSON.stringify({pages:summaries.length,protectedPagesExcluded:protectedPages.length,missingMedia:publicMissingMedia.length,files:walk(out).length}));
