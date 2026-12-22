import path from 'node:path';
import fs from 'node:fs';
import {root,out,read,write,json} from './export.mjs';
import {withSiteFavicon} from './favicon-site.mjs';
const definitions=[
 {id:41,group:'electric-dreams',secret:'KARIC_ELECTRIC_PASSWORD',returnURL:'/jeux-de-role/blade-runner/nos-parties/'},
 {id:44,group:'electric-dreams',secret:'KARIC_ELECTRIC_PASSWORD',returnURL:'/jeux-de-role/blade-runner/nos-parties/'},
 {id:42,group:'fiery-angels',secret:'KARIC_FIERY_PASSWORD',returnURL:'/jeux-de-role/blade-runner/nos-parties/'},
 {id:410,group:'chariot-des-dieux',secret:'KARIC_CHARIOT_PASSWORD',returnURL:'/jeux-de-role/alien/nos-parties/'},
 {id:411,group:'destructeur-des-mondes',secret:'KARIC_DESTRUCTEUR_PASSWORD',returnURL:'/jeux-de-role/alien/nos-parties/'}
];
const folder=path.join(root,'serveur-prive'),inventory=JSON.parse(read(path.join(folder,'inventaire.json'))),pages=definitions.map(d=>{const p=inventory.pages.find(p=>p.id===d.id);if(!p?.paragraphsPreserved)throw Error('Page privée non préparée');return {...d,title:p.title,route:p.route,html:read(path.join(folder,p.file))};});
write(path.join(folder,'private-pages.js'),'export default '+JSON.stringify(pages)+';\n');
const images=fs.existsSync(path.join(root,'images-privees.json'))?JSON.parse(read(path.join(root,'images-privees.json'))):[];
for(const image of images){if(!image.groups.every(group=>pages.some(p=>p.group===group)))throw Error('Groupe d’image inconnu');if(!fs.existsSync(path.join(out,image.assetPath)))throw Error('Copie chiffrée absente');}
write(path.join(folder,'private-images.js'),'export default '+JSON.stringify(images)+';\n');
write(path.join(folder,'acces-prive.js'),withSiteFavicon(read(path.join(root,'acces-prive.mjs'))));
write(path.join(folder,'worker.js'),"import {createPrivateWorker} from './acces-prive.js';import pages from './private-pages.js';import images from './private-images.js';export default createPrivateWorker(pages,images);\n");
json(path.join(folder,'configuration.json'),{pages:definitions.map(d=>({id:d.id,group:d.group,secretName:d.secret})),images:images.map(i=>({id:i.id,route:i.route,secretName:i.secret})),sessionDurationHours:24,passwordValuesWritten:false,bodiesInPublicAssets:false,readableImagesInPublicAssets:false,rateLimit:{limit:5,period:60},workerFirst:['/jeux-de-role/blade-runner/electric-dreams*','/jeux-de-role/blade-runner/fiery-angels*','/jeux-de-role/alien/nos-parties/le-chariot-des-dieux*','/jeux-de-role/alien/nos-parties/le-destructeur-des-mondes*','/__karic-private/*']});
console.log(JSON.stringify({privatePages:pages.length,scenarioGroups:4,privateImages:images.length,passwordValuesWritten:false,privateModulesDirectory:'serveur-prive'}));
