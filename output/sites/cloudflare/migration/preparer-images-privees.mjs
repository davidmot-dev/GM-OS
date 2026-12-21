import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {root,out,read,write,json} from './export.mjs';
// PNG originaux hors assets. Seules leurs copies chiffrées rejoignent public/.
const definitions=[
 {id:'electric',file:'electric-dreams-v2.png',old:'blade-runner-electric.png',groups:['electric-dreams'],secret:'KARIC_MEDIA_ELECTRIC_KEY',alt:'Une promenade sous la pluie et les néons de Los Angeles, pour Electric Dreams.'},
 {id:'fiery',file:'fiery-angels-v2.png',old:'blade-runner-fiery.png',groups:['fiery-angels'],secret:'KARIC_MEDIA_FIERY_KEY',alt:'Un quartier industriel de Los Angeles sous la pluie et les lueurs orangées, pour Anges de Feu.'},
 {id:'sentinel',file:'independent-sentinel-v2.png',old:'blade-runner-sentinel.jpg',groups:['electric-dreams'],secret:'KARIC_MEDIA_SENTINEL_KEY',alt:'Nouvelle une fictive de The Independent Sentinel consacrée à la génération Nexus-9.'},
 {id:'alien',file:'alien-signing-off-v2.png',old:'alien-signing-off-fond-etoile.png',groups:['chariot-des-dieux','destructeur-des-mondes'],secret:'KARIC_MEDIA_ALIEN_KEY',alt:''}
];
const suppliedSentinel=process.argv.includes('--sentinel-fourni'),suppliedBanners=process.argv.includes('--bandeaux-fournis'),supplied=suppliedSentinel||suppliedBanners,oldRecords=supplied?JSON.parse(read(path.join(root,'images-privees.json'))):[];
if(!supplied&&!process.argv.includes('--initialiser'))throw Error('Initialisation explicite des seules clés d’images requise');
if(!supplied&&fs.existsSync(path.join(root,'images-privees.json')))throw Error('Images déjà configurées : ne pas réinitialiser leurs clés pour une mise à jour ordinaire');
if(suppliedSentinel){const provided=JSON.parse(read(path.join(root,'sentinel-fourni.json'))),d=definitions.find(d=>d.id==='sentinel');d.file=path.basename(provided.file);d.provided=provided;d.alt='Article original de The Independent Sentinel : lancement des réplicants Nexus-9.';}
if(suppliedBanners)for(const provided of JSON.parse(read(path.join(root,'bandeaux-fournis.json')))){const d=definitions.find(d=>d.id===provided.id);if(!d||d.secret!==provided.secret)throw Error('Bandeau de partie inconnu');d.file=path.basename(provided.file);d.provided=provided;d.alt=provided.alt;}
function jpegSize(bytes){let pos=2;if(bytes.readUInt16BE(0)!==0xffd8)throw Error('JPEG attendu');while(pos+9<bytes.length){if(bytes[pos]!==255){pos++;continue;}const marker=bytes[pos+1];if(marker===255){pos++;continue;}if(marker===0xda||marker===0xd9)break;if([0x01,0xd8,...Array.from({length:8},(_,n)=>0xd0+n)].includes(marker)){pos+=2;continue;}const length=bytes.readUInt16BE(pos+2);if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return {width:bytes.readUInt16BE(pos+7),height:bytes.readUInt16BE(pos+5)};if(length<2)throw Error('Segment JPEG invalide');pos+=length+2;}throw Error('Dimensions JPEG introuvables');}
const records=[...oldRecords],secretBindings=[];
for(const d of definitions.filter(d=>!supplied||d.provided)){const source=path.join(root,'serveur-prive/images-originaux',d.file),bytes=fs.readFileSync(source),isPNG=bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a',dimensions=isPNG?{width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)}:jpegSize(bytes);
 const sha256=crypto.createHash('sha256').update(bytes).digest('hex'),id=d.id+'-'+sha256.slice(0,16),aad='karic-private-image-v1|'+id,key=crypto.randomBytes(32),iv=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',key,iv);cipher.setAAD(Buffer.from(aad));const ciphertext=Buffer.concat([iv,cipher.update(bytes),cipher.final(),cipher.getAuthTag()]);const cipherSHA256=crypto.createHash('sha256').update(ciphertext).digest('hex'),assetPath='/assets/chiffres/'+cipherSHA256.slice(0,24)+'.bin';write(path.join(out,assetPath),ciphertext);
 const check=crypto.createDecipheriv('aes-256-gcm',key,iv);check.setAAD(Buffer.from(aad));check.setAuthTag(ciphertext.subarray(-16));if(!Buffer.concat([check.update(ciphertext.subarray(12,-16)),check.final()]).equals(bytes))throw Error('Copie chiffrée non conforme');
 if(d.provided&&sha256!==d.provided.sha256)throw Error('Original fourni modifié');
 const record={id,source:'serveur-prive/images-originaux/'+d.file,originalReference:'https://davidmot.wordpress.com/wp-content/uploads/2026/12/'+d.old,groups:d.groups,secret:d.secret,route:'/__karic-private/images/'+id+(isPNG?'.png':'.jpg'),assetPath,aad,bytes:bytes.length,sha256,cipherSHA256,...dimensions,mime:isPNG?'image/png':'image/jpeg',alt:d.alt,generatedReplacement:!d.provided,providedByUser:!!d.provided};
 const existing=records.findIndex(r=>r.secret===d.secret);if(existing<0)records.push(record);else records[existing]=record;secretBindings.push({type:'secret_text',name:d.secret,text:key.toString('base64url')});
}
json(path.join(root,'images-privees.json'),records);
for(const previous of oldRecords)if(!records.some(r=>r.assetPath===previous.assetPath)){const retired=path.resolve(out,'.'+previous.assetPath),allowed=path.resolve(out,'assets/chiffres')+path.sep;if(!retired.startsWith(allowed)||crypto.createHash('sha256').update(fs.readFileSync(retired)).digest('hex')!==previous.cipherSHA256)throw Error('Retrait hors emplacement chiffré attendu');fs.unlinkSync(retired);}
// Consommé uniquement en mémoire par l’orchestrateur, pas d’affichage des clés.
process.stdout.write(JSON.stringify({records,secretBindings}));
