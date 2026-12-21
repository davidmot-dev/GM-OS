import path from 'node:path';
import {root,read,write,json} from './export.mjs';
import {createPrivateWorker} from './acces-prive.mjs';
const pages=JSON.parse(read(path.join(root,'serveur-prive/private-pages.js')).replace(/^export default /,'').replace(/;\s*$/,''));
const worker=createPrivateWorker(pages),env={KARIC_SESSION_SECRET:'exemple-local-sans-secret-reel-000000000000',KARIC_LOGIN_LIMITER:{limit:async()=>({success:true})}};
for(const p of pages)env[p.secret]='exemple-local';
const summaries=[];for(const p of pages){const response=await worker.fetch(new Request('https://karic.example'+p.route),env),html=await response.text();if(!html.includes('type="password"'))throw Error('Écran de connexion attendu');const file='apercus-prives/connexion-'+p.id+'.html';write(path.join(root,file),html);summaries.push({id:p.id,file,privateBodyIncluded:false,realPasswordIncluded:false});}
json(path.join(root,'apercus-prives/manifest.json'),summaries);console.log(JSON.stringify({screens:summaries.length,noPrivateContent:true,noRealPasswords:true,main:'apercus-prives/connexion-41.html'}));
