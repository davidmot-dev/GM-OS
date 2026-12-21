import path from 'node:path';
import crypto from 'node:crypto';
import {JSDOM,root,source,read} from './export.mjs';
const xml=new JSDOM(read(path.join(source,'lesmondesdekaric.WordPress.2026-12-20.xml')),{contentType:'text/xml'}).window.document,ns='http://wordpress.org/export/1.2/';
const value=(n,key)=>n.getElementsByTagNameNS(ns,key)[0]?.textContent||'',passwords=new Map([...xml.querySelectorAll('item')].map(n=>[Number(value(n,'post_id')),value(n,'post_password')]));
if(passwords.get(41)!==passwords.get(44))throw Error('Les mots de passe Electric Dreams et résumé diffèrent : décision nécessaire');
const definitions=[[41,'KARIC_ELECTRIC_PASSWORD'],[42,'KARIC_FIERY_PASSWORD'],[410,'KARIC_CHARIOT_PASSWORD'],[411,'KARIC_DESTRUCTEUR_PASSWORD']];
export const secretBindings=definitions.map(([id,name])=>{const text=passwords.get(id);if(!text)throw Error('Mot de passe absent pour '+id);return {type:'secret_text',name,text};});
secretBindings.push({type:'secret_text',name:'KARIC_SESSION_SECRET',text:crypto.randomBytes(48).toString('base64url')});
xml.defaultView.close();
if(process.argv.includes('--transporter')){
 const modules=['worker.js','acces-prive.js','private-pages.js','private-images.js'].map(name=>({name,code:read(path.join(root,'serveur-prive',name))}));
 // Sortie consommée en mémoire par l’orchestrateur, jamais affichée ou écrite dans un rapport.
 const bindings=process.argv.includes('--initialiser-secrets')?secretBindings:secretBindings.map(({name})=>({name,type:'inherit'}));
 for(const image of JSON.parse(read(path.join(root,'images-privees.json'))))bindings.push({name:image.secret,type:'inherit'});
 process.stdout.write(JSON.stringify({modules,secretBindings:bindings}));
}
