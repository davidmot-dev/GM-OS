import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const required=['connexion','fiche','actions','meneur','quitter'];

// Prépare du contenu relu ; n’exécute aucun fichier source et ne lance pas GM-OS.
export function preparePlayer(player,{sourceDir,assets,put,allowIncompletePlayer=false}){
 if(!player?.enabled)return null;
 const sections=player.sections||[],manuals=player.manuals||[],shots=player.screenshots||[];
 const missing=required.filter(id=>!sections.some(s=>s.id===id&&s.title?.trim()&&Array.isArray(s.paragraphs)&&s.paragraphs.some(p=>typeof p==='string'&&p.trim())));
 for(const role of ['game','common'])if(!manuals.some(m=>m.role===role&&m.complete===true&&m.file&&m.title?.trim()))missing.push('manuel-'+role);
 if(shots.length<2||shots.some(s=>!s.file||!s.alt?.trim()||!s.caption?.trim()||s.demonstration!==true||s.publicUseApproved!==true))missing.push('captures-de-demonstration-autorisees');
 if(missing.length){
  if(!allowIncompletePlayer)throw Error('Tablette Player incomplète : '+missing.join(', ')+'. Fournir sections, manuels complets et captures ; quelques étapes ne suffisent pas.');
  return {html:(player.steps||[]).map((s,i)=>'<section><h2>Étape '+(i+1)+'</h2><p>'+esc(s)+'</p></section>').join(''),evidence:{status:'incomplete',missing,publicationAllowed:false}};
 }
 const ids=new Set();for(const section of sections){if(!/^[a-z][a-z0-9-]*$/.test(section.id)||ids.has(section.id))throw Error('Identifiant de section tablette invalide ou dupliqué');ids.add(section.id);if(!section.title?.trim()||!Array.isArray(section.paragraphs)||section.paragraphs.some(p=>typeof p!=='string'||!p.trim()))throw Error('Section tablette sans contenu relu');}
 const images=shots.map(s=>{const bytes=fs.readFileSync(path.resolve(sourceDir,s.file)),signature=bytes.subarray(0,12),ext=signature.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':signature.subarray(0,3).toString('hex')==='ffd8ff'?'jpg':signature.subarray(0,4).toString()==='RIFF'&&signature.subarray(8,12).toString()==='WEBP'?'webp':null;if(!ext||bytes.length>25*1024*1024)throw Error('Capture tablette PNG/JPEG/WebP requise, au plus 25 Mio');const hash=sha(bytes),url=assets+'tablette-'+hash.slice(0,16)+'.'+ext;return {...s,bytes,url,sha256:hash};});
 const seen=new Set(),guides=manuals.map(m=>{if(!['game','common'].includes(m.role)||seen.has(m.role))throw Error('Rôle de manuel tablette invalide ou dupliqué');seen.add(m.role);const bytes=fs.readFileSync(path.resolve(sourceDir,m.file)),html=bytes.toString('utf8');if(!html.trim()||/<\/?(?:html|head|body|script|iframe|form|input|object|embed|style|link|h1|h2)\b/i.test(html)||/\son[a-z]+\s*=|(?:javascript|data):/i.test(html))throw Error('Manuel tablette : fragment HTML relu sans code actif, titres à partir de h3');return {...m,html,sha256:sha(bytes)};});
 // Les validations précèdent les écritures, même dans la Map du générateur.
 const copied=new Set();for(const image of images)if(!copied.has(image.url)){put(image.url,image.bytes);copied.add(image.url);}
 const html='<p class="intro">Votre personnage et les outils de ce jeu sur la Tablette Player GM-OS.</p>'+sections.map(s=>'<section id="tablette-'+esc(s.id)+'"><h2>'+esc(s.title)+'</h2>'+s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</section>').join('')+'<section><h2>Le parcours en images</h2><div class="player-gallery">'+images.map(s=>'<figure><a href="'+s.url+'"><img src="'+s.url+'" alt="'+esc(s.alt)+'" loading="lazy"></a><figcaption>'+esc(s.caption)+' <a href="'+s.url+'">Voir en grand</a></figcaption></figure>').join('')+'</div></section>'+guides.map(m=>'<section><h2>'+esc(m.title)+'</h2><details class="player-manual" id="manuel-tablette-'+m.role+'"><summary>Lire '+esc(m.title)+'</summary><div>'+m.html+'</div></details></section>').join('');
 return {html,evidence:{status:'complete',publicationAllowed:true,sections:sections.map(s=>s.id),documentation:player.documentation,manuals:guides.map(({role,title,sha256})=>({role,title,sha256})),screenshots:images.map(({url,sha256,alt,caption})=>({url,sha256,alt,caption,demonstration:true,publicUseApproved:true})),originalImagesUnmodified:true}};
}
