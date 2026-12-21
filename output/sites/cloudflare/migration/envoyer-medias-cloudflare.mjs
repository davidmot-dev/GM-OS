import fs from 'node:fs/promises';import path from 'node:path';import readline from 'node:readline';import crypto from 'node:crypto';
import {root,out} from './export.mjs';
// Le jeton d'envoi limité à ce manifeste arrive seulement sur stdin, jamais dans un fichier.
if(process.stdin.isTTY)process.stdin.setRawMode(true);
process.stdin.resume();
const reader=readline.createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false});
console.log('READY: silent stdin');
const line=await new Promise(resolve=>reader.once('line',resolve));reader.close();process.stdin.pause();
const {jwt}=JSON.parse(line);
const accountId='b60dbf48cc0f31d56b239255cb018e5a';
const buckets=JSON.parse(await fs.readFile(path.join(root,'lots-cloudflare.json'),'utf8'));
if(accountId!=='b60dbf48cc0f31d56b239255cb018e5a')throw Error('Compte inattendu');
const files=JSON.parse(await fs.readFile(path.join(root,'fichiers-envoi.json'),'utf8'));
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'application/javascript',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',pdf:'application/pdf',ttf:'font/ttf',woff:'font/woff',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
let completionJWT=buckets.length?null:jwt;const uploaded=[];
for(let index=0;index<buckets.length;index++){
 const bucket=buckets[index],form=new FormData();let bytes=0;
 for(const hash of bucket){const record=files.find(f=>f.sha256.slice(0,32)===hash);if(!record)throw Error('Empreinte absente du manifeste');const target=path.resolve(out,record.path);if(!target.startsWith(out+path.sep))throw Error('Chemin hors dossier public');const buffer=await fs.readFile(target);if(crypto.createHash('sha256').update(buffer).digest('hex')!==record.sha256)throw Error('Fichier modifié depuis vérification');bytes+=buffer.length;form.append(hash,new Blob([buffer.toString('base64')],{type:mime[path.extname(target).slice(1)]||'application/octet-stream'}),hash);}
 const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+accountId+'/workers/assets/upload?base64=true',{method:'POST',headers:{Authorization:'Bearer '+jwt},body:form,signal:AbortSignal.timeout(55000)});
 const text=await response.text();let result;try{result=JSON.parse(text);}catch{throw Error('Envoi HTTP '+response.status+' ('+response.headers.get('server')+') : '+text.slice(0,200));}if(!response.ok||!result.success)throw Error('HTTP '+response.status+' '+JSON.stringify(result.errors));if(result.result?.jwt)completionJWT=result.result.jwt;uploaded.push({lot:index+1,files:bucket.length,bytes,status:response.status});
}
if(!completionJWT)throw Error('Jeton de fin d’envoi absent');
// Réponse récupérée par l’orchestrateur sans affichage du jeton.
console.log(JSON.stringify({uploaded,completionJWT}));
