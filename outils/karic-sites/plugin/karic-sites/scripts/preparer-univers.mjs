import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {prepareCloudflare} from './preparer-univers-cloudflare.mjs';

export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function httpsUrl(value) {
  if (typeof value !== 'string') throw new Error('Une URL HTTPS est attendue.');
  const u = new URL(value);
  if (u.protocol !== 'https:' || u.username || u.password) throw new Error('URL HTTPS sans identifiants requise.');
  return u.href;
}
export function videoId(value) {
  const u = new URL(httpsUrl(value));
  const host = u.hostname.toLowerCase();
  const id = host === 'youtu.be' ? u.pathname.slice(1) : ['youtube.com','www.youtube.com','m.youtube.com'].includes(host) ? u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] : null;
  if (!id || !/^[\w-]{11}$/.test(id)) throw new Error('Lien YouTube non reconnu : vérifier l’ID vidéo.');
  return id;
}
export function validateConfig(c) {
  if(c.hosting?.provider && !['cloudflare','wordpress'].includes(c.hosting.provider))throw new Error('Hébergement attendu : cloudflare ou wordpress.');
  if (c.version !== 1 || !c.game?.name?.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.game?.slug ?? '')) throw new Error('Version, nom et slug de jeu requis.');
  if (!c.game.description?.trim()) throw new Error('La description du jeu est requise.');
  for (const k of ['background','surface','text','accent']) if (!/^#[a-f\d]{6}$/i.test(c.design?.[k] ?? '')) throw new Error('Couleur hexadécimale invalide : '+k);
  for (const k of ['headingFont','bodyFont']) if (!c.design?.[k]?.trim()) throw new Error('Police requise : '+k);
  for (const k of ['resources','campaigns']) if (!Array.isArray(c[k])) throw new Error('Liste requise : '+k);
  if (c.wordpress?.siteUrl) httpsUrl(c.wordpress.siteUrl);
  if (c.hosting?.siteUrl) httpsUrl(c.hosting.siteUrl);
  if (c.media?.videoUrl) videoId(c.media.videoUrl);
  if (c.media?.podcastUrl) {
    const u = new URL(httpsUrl(c.media.podcastUrl));
    const soundcloud=['soundcloud.com','www.soundcloud.com'].includes(u.hostname)&&u.pathname.split('/').filter(Boolean).length>=2;
    const audiomack=u.hostname==='audiomack.com'&&/^\/[^/]+\/song\/[^/]+\/?$/.test(u.pathname);
    if(!soundcloud&&!audiomack)throw new Error('Fournir le permalien SoundCloud ou Audiomack du podcast.');
    if(audiomack&&c.hosting?.provider==='wordpress')throw new Error('Audiomack : utiliser le parcours Cloudflare ou vérifier une intégration WordPress native.');
  }
  for (const r of c.resources) {
    if (!['guide','journal','pdf','reference'].includes(r.type) || !r.label?.trim()) throw new Error('Type ou libellé de ressource invalide.');
    if(typeof r.url==='string'&&r.url.startsWith('/')&&!r.url.startsWith('//')&&!/[\\\s]|(?:^|\/)\.\.?(?:\/|$)|%2e|%2f|%5c/i.test(r.url)){}else httpsUrl(r.url);
  }
  for (const p of c.campaigns) if (!p.name?.trim() || !p.description?.trim()) throw new Error('Chaque campagne doit avoir un nom et une description réels.');
  if (c.player?.enabled && (!c.player.documentation?.length || !c.player.steps?.length || c.player.steps.some(s => typeof s !== 'string' || !s.trim()))) throw new Error('Tablette Player : fournir la documentation et les étapes vérifiées.');
  return c;
}
const block = (name, html, attrs) => `<!-- wp:${name}${attrs ? ' '+JSON.stringify(attrs) : ''} -->\n${html}\n<!-- /wp:${name} -->`;
const heading = (text, level = 2) => block('heading', `<h${level} class="wp-block-heading">${escapeHtml(text)}</h${level}>`, {level});
const paragraph = text => block('paragraph', `<p>${escapeHtml(text)}</p>`);
const resource = r => block('paragraph', `<p><a href="${escapeHtml(httpsUrl(r.url))}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.label)} (nouvel onglet)</a></p>`);

export function prepare(config,output,options={}){
  const c=validateConfig(config);return c.hosting?.provider==='wordpress'?prepareWordpress(c,output):prepareCloudflare(c,output,options);
}
function prepareWordpress(config, output) {
  const c = validateConfig(config), out = path.resolve(output);
  if (fs.existsSync(out) && (!fs.statSync(out).isDirectory() || fs.readdirSync(out).length)) throw new Error('Le dossier de sortie doit être nouveau ou vide.');
  const docs = c.resources.filter(r => r.type !== 'journal'), journals = c.resources.filter(r => r.type === 'journal');
  const pages = [
    {role:'accueil',title:c.game.name,slug:c.game.slug,blocks:[heading(c.game.name,1),paragraph(c.game.description)]},
    {role:'decouvrir',title:'Découvrir '+c.game.name,slug:'decouvrir',blocks:[heading('Découvrir '+c.game.name,1),paragraph(c.game.description)]},
    {role:'regles',title:'Règles et aides de jeu',slug:'regles',blocks:[heading('Règles et aides de jeu',1),...docs.map(resource)]}
  ];
  if (!docs.length) pages[2].blocks.push(paragraph('Les aides de jeu seront ajoutées ici lorsqu’elles seront prêtes.'));
  if (c.media?.videoUrl) {
    const url = `https://www.youtube.com/watch?v=${videoId(c.media.videoUrl)}`;
    pages[1].blocks.push(heading('En vidéo'),block('embed',`<figure class="wp-block-embed is-type-video is-provider-youtube wp-block-embed-youtube"><div class="wp-block-embed__wrapper">\n${escapeHtml(url)}\n</div></figure>`,{url,type:'video',providerNameSlug:'youtube',responsive:true}));
  }
  if (c.media?.podcastUrl) pages[1].blocks.push(heading('À écouter'),block('shortcode',`[soundcloud url="${escapeHtml(c.media.podcastUrl)}" params="color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=false&show_artwork=false" width="100%" height="81" /]`));
  if (journals.length) pages.push({role:'journaux',title:'Journaux de l’univers',slug:'journaux',blocks:[heading('Journaux de l’univers',1),...journals.map(resource)]});
  if (c.player?.enabled) pages.push({role:'tablette-player',title:'Jouer avec la Tablette Player',slug:'tablette-player',blocks:[heading('Jouer avec la Tablette Player',1),...c.player.steps.flatMap((s,i)=>[heading('Étape '+(i+1)),paragraph(s)])]});
  if (c.campaigns.length) pages.push({role:'nos-voyages',title:'Nos voyages',slug:'nos-voyages',blocks:[heading('Nos voyages',1),...c.campaigns.flatMap(p=>[heading(p.name),paragraph(p.description)])]});
  const brief = {...c,status:'preparation-locale',pageIdsConfirmed:false};
  const prompt = `# Maquette : ${c.game.name}\n\n${c.game.description}\n\nCadre : ${c.game.setting || 'À préciser depuis les références.'}\nTon : ${c.game.tone || 'À préciser depuis les références.'}\n\n## Identité\n\nFond ${c.design.background}, surface ${c.design.surface}, texte ${c.design.text}, accent ${c.design.accent}.\nTitres : ${c.design.headingFont}. Corps : ${c.design.bodyFont}. Vérifier la disponibilité gratuite dans WordPress.\nIllustration : ${c.design.illustration || 'À concevoir à partir des références visuelles.'}\n\n## Structure\n\n${pages.map(p=>'- '+p.title+' ('+p.role+')').join('\n')}\n\nPrévoir une navigation centrale évolutive, des blocs WordPress natifs, un H1, des lectures à 1200 px et 390 px.\nLe portail utilise « Des portes vers l’imaginaire ». Ne pas inventer de parties, personnages, témoignages ou nombres.\nAucun ID de page n’est encore attribué : préparer les destinations, puis utiliser les URL confirmées après intégration.\n\n## Médias et références\n\n${c.media?.videoUrl || 'Pas de vidéo fournie.'}\n${c.media?.podcastUrl || 'Pas de podcast fourni.'}\n${c.resources.map(r=>'- '+r.label+' : '+r.url).join('\n')}\n\nLecteur SoundCloud compact de 81 px, sans lecture automatique. Conserver les guides interactifs et journaux fidèles dans un hébergement externe si WordPress filtre leurs scripts.\nInspecter le HTML et les images de Stitch avant intégration ; remplacer les images provisoires par des fichiers durables.\n`;
  const files = {
    'brief.json':JSON.stringify(brief,null,2)+'\n',
    'PROMPT-STITCH.md':prompt,
    'navigation.json':JSON.stringify({status:'plan-a-relier',pages:pages.map(({blocks,...p})=>({...p,wordpressPageId:null,publicUrl:null}))},null,2)+'\n',
    'publication-checklist.md':'# Préparation à relire avant intégration\n\n- [ ] Maquette et illustration conformes au jeu.\n- [ ] IDs et URL WordPress réels enregistrés ; navigation reliée.\n- [ ] Disponibilité des polices et fond vérifiés dans le thème.\n- [ ] Titres des médias et identité du jeu confirmés.\n- [ ] Audio compact, sans lecture automatique.\n- [ ] Guides : interactions et limites vérifiées ; images durables.\n- [ ] Sauvegarde des contenus et des modèles avant remplacement.\n- [ ] Autorisation de publication acquise pour ce périmètre.\n- [ ] Page publique vérifiée sur ordinateur et mobile.\n\nCes fichiers sont des brouillons de contenu. Le style et les liens internes sont à intégrer avec les parcours du plugin.\n'
  };
  for (const p of pages) files['wordpress/'+p.role+'.html'] = p.blocks.join('\n\n')+'\n';
  fs.mkdirSync(path.join(out,'wordpress'),{recursive:true});
  for (const [name,text] of Object.entries(files)) fs.writeFileSync(path.join(out,name),text,'utf8');
  return {output:out,pages:pages.map(p=>p.role),files:Object.keys(files),status:brief.status};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2), configIndex = args.indexOf('--config'), outIndex = args.indexOf('--out');
    if (args.length !== 4 || configIndex < 0 || outIndex < 0 || !args[configIndex+1] || !args[outIndex+1]) throw new Error('Usage : node preparer-univers.mjs --config projet.json --out nouveau-dossier');
    const configPath=path.resolve(args[configIndex+1]);console.log(JSON.stringify(prepare(JSON.parse(fs.readFileSync(configPath,'utf8')),args[outIndex+1],{sourceDir:path.dirname(configPath)}),null,2));
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
