import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import {root,out,walk,json,read,write} from './export.mjs';
const report=JSON.parse(read(path.join(root,'verification.json')));for(const key of ['brokenFiles','missingAnchors','h1Errors','scriptSyntaxErrors','wordpressMediaRequests','protectedBodiesExposed','oversizeFiles','readablePrivateImagesExposed','privateImageAssetErrors'])if(!Array.isArray(report[key])||report[key].length)throw Error('Vérification non concluante : '+key);
const production=process.argv.includes('--production');
write(path.join(out,'_headers'),'/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n'+(production?'':'  X-Robots-Tag: noindex, nofollow\n'));
write(path.join(out,'robots.txt'),production?'User-agent: *\nAllow: /\n':'User-agent: *\nDisallow: /\n');
const manifest={},files=[];for(const file of walk(out)){const relative=path.relative(out,file).replaceAll('\\','/'),bytes=fs.readFileSync(file),sha256=crypto.createHash('sha256').update(bytes).digest('hex');manifest['/'+relative]={hash:sha256.slice(0,32),size:bytes.length};files.push({path:relative,sha256,bytes:bytes.length});}
json(path.join(root,'fichiers-envoi.json'),files);json(path.join(root,'manifest-cloudflare.json'),manifest);console.log(JSON.stringify({manifest,files:files.length,bytes:files.reduce((s,p)=>s+p.bytes,0)}));
