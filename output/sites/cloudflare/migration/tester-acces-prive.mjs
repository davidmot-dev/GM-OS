import assert from 'node:assert/strict';
import {createPrivateWorker} from './acces-prive.mjs';
import path from 'node:path';
import {root,read,json} from './export.mjs';
const pages=JSON.parse(read(path.join(root,'serveur-prive/private-pages.js')).replace(/^export default /,'').replace(/;\s*$/,''));
const env={ASSETS:{fetch:async r=>new Response(new URL(r.url).pathname==='/'?'accueil public':'introuvable',{status:new URL(r.url).pathname==='/'?200:404})},KARIC_LOGIN_LIMITER:{limit:async()=>({success:true})},KARIC_SESSION_SECRET:crypto.randomUUID()+crypto.randomUUID()};
for(const p of pages)env[p.secret]='essai-'+p.group+'-'+crypto.randomUUID();
const worker=createPrivateWorker(pages),origin='https://karic.example',results=[];
const cookies=new Map();
const post=(p,values,headers={})=>worker.fetch(new Request(origin+p.route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded',...headers},body:new URLSearchParams(values)}),env);
for(const p of pages){
 for(const route of [p.route,p.route.replace(/\/$/,''),p.route+'index.html']){let r=await worker.fetch(new Request(origin+route),env);if(r.status===308)r=await worker.fetch(new Request(origin+r.headers.get('Location')),env);assert.equal(r.status,200);assert.ok((await r.text()).includes('type="password"'));assert.match(r.headers.get('Cache-Control'),/no-store/);}
 assert.equal((await post(p,{password:'incorrect'})).status,403);
 assert.equal((await post(p,{password:env[p.secret]},{Origin:'https://autre.example'})).status,403);
 const login=await post(p,{password:env[p.secret]});assert.equal(login.status,303);const set=login.headers.get('Set-Cookie');for(const flag of ['HttpOnly','Secure','SameSite=Lax','Path=/','Max-Age=86400'])assert.ok(set.includes(flag));const cookie=set.split(';')[0];
 cookies.set(p.group,cookie);
 const r=await worker.fetch(new Request(origin+p.route,{headers:{Cookie:cookie}}),env),html=await r.text();assert.equal(html.replace(/<form data-karic-logout[\s\S]*?<\/form>/,''),p.html);assert.match(r.headers.get('Cache-Control'),/no-store/);
 for(const other of pages.filter(x=>x.group!==p.group)){const body=await (await worker.fetch(new Request(origin+other.route,{headers:{Cookie:cookie}}),env)).text();assert.ok(body.includes('type="password"'));}
 const otherSameGroup=pages.find(x=>x.group===p.group&&x.id!==p.id);if(otherSameGroup){const body=await (await worker.fetch(new Request(origin+otherSameGroup.route,{headers:{Cookie:cookie}}),env)).text();assert.ok(body.includes('data-karic-logout'));}
 const badCookie=cookie.slice(0,-1)+(cookie.endsWith('0')?'1':'0');assert.ok((await (await worker.fetch(new Request(origin+p.route,{headers:{Cookie:badCookie}}),env)).text()).includes('type="password"'));
 const realNow=Date.now;try{Date.now=()=>realNow()+86401000;assert.ok((await (await worker.fetch(new Request(origin+p.route,{headers:{Cookie:cookie}}),env)).text()).includes('type="password"'));}finally{Date.now=realNow;}
 const rotated={...env,[p.secret]:'nouveau-mot-de-passe'};assert.ok((await (await worker.fetch(new Request(origin+p.route,{headers:{Cookie:cookie}}),rotated)).text()).includes('type="password"'));
 const logout=await post(p,{action:'logout'},{Cookie:cookie});assert.match(logout.headers.get('Set-Cookie'),/Max-Age=0/);
 assert.equal((await worker.fetch(new Request(origin+p.route),{...env,KARIC_SESSION_SECRET:undefined})).status,503);
 assert.equal((await worker.fetch(new Request(origin+p.route,{method:'PUT'}),env)).status,405);
 assert.equal((await worker.fetch(new Request(origin+p.route,{method:'HEAD',headers:{Cookie:cookie}}),env)).headers.get('Cache-Control'),'private, no-store, max-age=0');
 assert.equal((await post(p,{password:'x'.repeat(5000)})).status,413);
 results.push({id:p.id,unauthenticatedGate:true,passwordLogin:true,cookieFlags:true,bodyPreserved:true,scenarioIsolation:true,invalidCookieRejected:true,passwordRotation:true,logout:true,missingConfigurationFailsClosed:true});
}
const p=pages[0],limited={...env,KARIC_LOGIN_LIMITER:{limit:async()=>({success:false})}};assert.equal((await worker.fetch(new Request(origin+p.route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:'password=incorrect'}),limited)).status,429);
for(const route of ['/serveur-prive/pages/41.html','/serveur-prive/private-pages.js','/__karic-private/source','/__karic-private/images/absente.png','/private-pages.js','/private-images.js','/worker.js','/acces-prive.js'])assert.equal((await worker.fetch(new Request(origin+route),env)).status,404);
assert.equal(await (await worker.fetch(new Request(origin+'/'),env)).text(),'accueil public');
// Vérification fonctionnelle d’un média chiffré avec clé et pixels de test indépendants.
const images=JSON.parse(read(path.join(root,'images-privees.json'))),mediaResults=[];
for(const descriptor of images){
 const bytes=Uint8Array.from([137,80,78,71,13,10,26,10,1,2,3,4]),keyBytes=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await crypto.subtle.importKey('raw',keyBytes,{name:'AES-GCM'},false,['encrypt']),body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(descriptor.aad)},key,bytes)),encrypted=new Uint8Array(iv.length+body.length);encrypted.set(iv);encrypted.set(body,iv.length);
 const image={...descriptor,bytes:bytes.length},mediaEnv={...env,[image.secret]:Buffer.from(keyBytes).toString('base64url'),ASSETS:{fetch:async()=>new Response(encrypted)}},mediaWorker=createPrivateWorker(pages,[image]);
 const get=(cookie,overrides={},method='GET')=>mediaWorker.fetch(new Request(origin+image.route,{method,headers:cookie?{Cookie:cookie}:{}}),{...mediaEnv,...overrides});
 assert.equal((await get()).status,403);
 for(const [group,cookie]of cookies){const r=await get(cookie);assert.match(r.headers.get('Cache-Control'),/no-store/);assert.match(r.headers.get('X-Robots-Tag'),/noindex/);if(image.groups.includes(group)){assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),image.mime);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),bytes);const head=await get(cookie,{},'HEAD');assert.equal(head.status,200);assert.equal(await head.text(),'');assert.equal(head.headers.get('Content-Length'),String(bytes.length));}else assert.equal(r.status,403);}
 const cookie=cookies.get(image.groups[0]);assert.equal((await get(cookie,{[image.secret]:undefined})).status,503);assert.equal((await get(cookie,{},'POST')).status,405);assert.equal((await get(cookie,{ASSETS:{fetch:async()=>new Response('absent',{status:404})}})).status,503);
 const placements=pages.filter(p=>p.html.includes(image.route)).map(p=>p.id);assert.ok(placements.length);for(const page of pages.filter(p=>p.html.includes(image.route)))assert.ok(image.groups.includes(page.group));
 assert.ok(!pages.some(p=>p.html.includes(image.originalReference)));mediaResults.push({id:image.id,placements,anonymousDenied:true,scenarioIsolation:true,originalBytesReturned:true,cacheDisabled:true,missingKeyFailsClosed:true});
}
json(path.join(root,'verification-acces-prive-local.json'),{passed:true,pages:results,images:mediaResults,rateLimiter:true,sourceRoutesUnavailable:true,publicHomepageUnchanged:true,passwordValuesRecorded:false});console.log(JSON.stringify({passed:true,privatePages:results.length,scenarioGroups:4,privateImages:mediaResults.length,rateLimiter:true,sourceRoutesUnavailable:true,passwordValuesRecorded:false}));
