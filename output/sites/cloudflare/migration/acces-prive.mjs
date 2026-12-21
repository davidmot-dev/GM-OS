const encoder=new TextEncoder(),DAY=86400;
const securityHeaders={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Cloudflare-CDN-Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Vary':'Cookie'};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
const digest=async value=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)));
async function hmacKey(secret){return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);}
async function samePassword(a,b){const x=await digest(a),y=await digest(b);let difference=0;for(let i=0;i<x.length;i++)difference|=x.charCodeAt(i)^y.charCodeAt(i);return difference===0;}
function normalizedPath(raw){let decoded;try{decoded=decodeURIComponent(raw);}catch{return null;}if(decoded.includes('%')||decoded.includes('\\')||decoded.includes('\0'))return null;return new URL(decoded,'https://karic.invalid').pathname.replace(/\/+/g,'/');}
const canonical=route=>route.replace(/\/$/,'');
const cookieName=group=>'__Host-karic_prive_'+group.replaceAll('-','_');
const sessionPayload=async(page,password,expiry)=>'karic-private-v1|'+page.group+'|'+expiry+'|'+await digest(password);
function configured(page,env){return typeof env[page.secret]==='string'&&!!env[page.secret]&&typeof env.KARIC_SESSION_SECRET==='string'&&env.KARIC_SESSION_SECRET.length>=32&&!!env.KARIC_LOGIN_LIMITER;}
async function authorizedSession(request,page,env){
 if(!configured(page,env))return false;
 const name=cookieName(page.group),tokens=(request.headers.get('Cookie')||'').split(';').map(c=>c.trim()).filter(c=>c.startsWith(name+'='));
 if(tokens.length!==1)return false;const match=tokens[0].slice(name.length+1).match(/^(\d{10})\.([0-9a-f]{64})$/);if(!match)return false;
 const remaining=Number(match[1])-Math.floor(Date.now()/1000);if(remaining<=0||remaining>DAY)return false;
 const signature=Uint8Array.from(match[2].match(/../g),h=>parseInt(h,16));
 return crypto.subtle.verify('HMAC',await hmacKey(env.KARIC_SESSION_SECRET),signature,encoder.encode(await sessionPayload(page,env[page.secret],match[1])));
}
async function privateImage(request,env,image,pages){
 const respond=(body,status,extra={})=>new Response(request.method==='HEAD'?null:body,{status,headers:{...securityHeaders,...extra}});
 if(!['GET','HEAD'].includes(request.method))return respond('Méthode refusée',405,{Allow:'GET, HEAD'});
 const members=image.groups.map(group=>pages.find(p=>p.group===group)).filter(Boolean);
 if(!members.length||!members.every(p=>configured(p,env)))return respond('Accès momentanément indisponible',503);
 let allowed=false;for(const page of members)if(await authorizedSession(request,page,env)){allowed=true;break;}
 if(!allowed)return respond('Accès réservé à cette partie',403);
 if(typeof env[image.secret]!=='string')return respond('Illustration momentanément indisponible',503);
 const headers={'Content-Type':image.mime,'Content-Length':String(image.bytes)};
 if(request.method==='HEAD')return respond(null,200,headers);
 try{
  const asset=await env.ASSETS.fetch(new Request(new URL(image.assetPath,request.url)));if(!asset.ok)throw Error('Asset absent');
  const encrypted=new Uint8Array(await asset.arrayBuffer());if(encrypted.length!==image.bytes+28)throw Error('Asset incomplet');
  const keyBytes=Uint8Array.from(atob(env[image.secret].replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',keyBytes,{name:'AES-GCM'},false,['decrypt']);
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:encrypted.slice(0,12),additionalData:encoder.encode(image.aad),tagLength:128},key,encrypted.slice(12));
  return respond(bytes,200,headers);
 }catch{return respond('Illustration momentanément indisponible',503);}
}
async function smallBody(request){const reader=request.body?.getReader();if(!reader)return '';let size=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return null;}chunks.push(value);}const all=new Uint8Array(size);let offset=0;for(const chunk of chunks){all.set(chunk,offset);offset+=chunk.length;}return new TextDecoder().decode(all);}
function gate(page,error=''){
 return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>Accès réservé — '+esc(page.title)+'</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101521;color:#f4f1ea;font:18px/1.65 system-ui,sans-serif}main{box-sizing:border-box;width:min(100%,720px);padding:clamp(24px,6vw,56px)}h1{font-size:clamp(28px,5vw,44px);line-height:1.2;color:#d99b52}p{margin:1em 0}label{display:block;margin:20px 0 8px}input{box-sizing:border-box;width:100%;padding:14px;background:#171e2e;border:1px solid #89d1e3;color:#f4f1ea;font:inherit;border-radius:4px}button{margin-top:16px;background:#d99b52;border:0;border-radius:4px;color:#101521;padding:14px 22px;font:600 17px system-ui;cursor:pointer}a{color:#89d1e3}a:focus-visible,input:focus-visible,button:focus-visible{outline:3px solid #fff;outline-offset:3px}.meta{color:#89d1e3;letter-spacing:.08em;font-size:14px}</style></head><body><main><p class="meta">LES MONDES DE KARIC · ACCÈS RÉSERVÉ</p><h1>'+esc(page.title)+'</h1><p>Ce dossier révèle les événements de la partie. Saisissez son mot de passe pour le consulter.</p>'+(error?'<p role="alert">'+esc(error)+'</p>':'')+'<form method="post" action="'+esc(page.route)+'"><label for="password">Mot de passe de la partie</label><input id="password" name="password" type="password" maxlength="256" autocomplete="current-password" required><button type="submit">Ouvrir le dossier</button></form><p>L’accès reste ouvert pendant 24 heures pour cette partie sur cet appareil.</p><p><a href="'+esc(page.returnURL)+'">Retour à Nos parties</a></p></main></body></html>';
}
export function createPrivateWorker(pages,images=[]){
 return {async fetch(request,env){
  const url=new URL(request.url),path=normalizedPath(url.pathname);if(path===null)return new Response('Adresse invalide',{status:400,headers:securityHeaders});
  const image=images.find(i=>i.route===path);if(image)return privateImage(request,env,image,pages);
  const page=pages.find(p=>[p.route,canonical(p.route),p.route+'index.html'].includes(path));
  if(!page){if(path.startsWith('/serveur-prive/')||path.startsWith('/__karic-private/'))return new Response('Document introuvable',{status:404,headers:securityHeaders});return env.ASSETS.fetch(request);}
  const respond=(html,status=200,extra={})=>new Response(request.method==='HEAD'?'':html,{status,headers:{...securityHeaders,...extra}});
  if(!['GET','HEAD','POST'].includes(request.method))return respond('Méthode refusée',405,{Allow:'GET, HEAD, POST'});
  if(path!==page.route&&request.method!=='POST')return respond('',308,{Location:page.route+url.search});
  const password=env[page.secret];if(!configured(page,env))return respond(gate(page,'L’accès est momentanément indisponible.'),503);
  const name=cookieName(page.group),clearCookie=name+'=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';
  const payload=async expiry=>sessionPayload(page,password,expiry);
  if(request.method==='POST'){
   if(request.headers.get('Origin')!==url.origin)return respond('Origine refusée',403);
   if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/x-www-form-urlencoded'))return respond('Format refusé',415);
   if(Number(request.headers.get('Content-Length')||0)>4096)return respond('Requête trop grande',413);
   const body=await smallBody(request);if(body===null)return respond('Requête trop grande',413);const form=new URLSearchParams(body);
   if(form.get('action')==='logout')return respond('',303,{Location:page.route,'Set-Cookie':clearCookie});
   const ip=request.headers.get('CF-Connecting-IP')||'unknown';let limit;try{limit=await env.KARIC_LOGIN_LIMITER.limit({key:page.group+'|'+ip});}catch{return respond(gate(page,'Veuillez réessayer plus tard.'),503);}
   if(!limit.success)return respond(gate(page,'Trop de tentatives. Patientez une minute avant de réessayer.'),429,{'Retry-After':'60'});
   const supplied=form.get('password')||'';if(supplied.length>256||!await samePassword(supplied,password))return respond(gate(page,'Mot de passe incorrect.'),403);
   const expiry=Math.floor(Date.now()/1000)+DAY,signature=hex(await crypto.subtle.sign('HMAC',await hmacKey(env.KARIC_SESSION_SECRET),encoder.encode(await payload(expiry))));
   return respond('',303,{Location:page.route,'Set-Cookie':name+'='+expiry+'.'+signature+'; Path=/; Max-Age='+DAY+'; HttpOnly; Secure; SameSite=Lax'});
  }
  if(!await authorizedSession(request,page,env))return respond(gate(page));
  const logout='<form data-karic-logout method="post" action="'+esc(page.route)+'" style="padding:24px;text-align:center"><input type="hidden" name="action" value="logout"><button type="submit" style="font:inherit;padding:10px 18px;cursor:pointer">Fermer l’accès à cette partie</button></form>';
  return respond(page.html.replace('</body>',logout+'</body>'));
 }};
}
