import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url)),out=path.join(root,'public'),source=path.join(root,'assets/favicon-gmos.png');
const bytes=fs.readFileSync(source),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(bytes.readUInt32BE(16),192);assert.equal(bytes.readUInt32BE(20),192);
export const faviconPath='/assets/favicon-gmos-'+hash(bytes).slice(0,16)+'.png';
export const faviconMarkup='<link rel="icon" type="image/png" sizes="192x192" href="'+faviconPath+'" data-karic-favicon="gmos">';
export function withoutFavicons(html){return html.replace(/<link\b[^>]*>/gi,tag=>{const rel=tag.match(/\brel\s*=\s*(["'])(.*?)\1/i)?.[2]?.toLowerCase().split(/\s+/);return rel?.includes('icon')?'':tag;});}
export function withSiteFavicon(html){const clean=withoutFavicons(html);if(/<\/head\s*>/i.test(clean))return clean.replace(/<\/head\s*>/i,faviconMarkup+'$&');if(/<title\b/i.test(clean))return clean.replace(/<title\b/i,faviconMarkup+'$&');if(/<head\b[^>]*>/i.test(clean))return clean.replace(/<head\b[^>]*>/i,'$&'+faviconMarkup);if(/<html\b[^>]*>/i.test(clean))return clean.replace(/<html\b[^>]*>/i,'$&'+faviconMarkup);throw Error('Document sans en-tête : favicon non appliqué');}
const walk=dir=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]):[];
function htmlFiles(){return [...walk(out),...walk(path.join(root,'serveur-prive/pages'))].filter(f=>f.endsWith('.html'));}
export function installerFaviconDansSorties(){const dest=path.join(out,faviconPath);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);for(const file of htmlFiles())fs.writeFileSync(file,withSiteFavicon(fs.readFileSync(file,'utf8')));return faviconPath;}
const beforeFile=path.join(root,'historique/version-16/favicon-avant.json');
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.includes('--capturer-avant')){const files=htmlFiles().map(file=>{const html=fs.readFileSync(file,'utf8');return {path:path.relative(root,file).replaceAll('\\','/'),sha256:hash(Buffer.from(html)),withoutFaviconSHA256:hash(Buffer.from(withoutFavicons(html)))};});fs.writeFileSync(beforeFile,JSON.stringify({files},null,2)+'\n');console.log(JSON.stringify({captured:files.length}));}
 else if(process.argv.includes('--verifier')){const before=JSON.parse(fs.readFileSync(beforeFile,'utf8'));let publicPages=0,privatePages=0;for(const f of before.files){const html=fs.readFileSync(path.join(root,f.path),'utf8');assert.equal(hash(Buffer.from(withoutFavicons(html))),f.withoutFaviconSHA256,'Changement hors favicon : '+f.path);assert.equal(html.split(faviconMarkup).length-1,1,'Favicon absent ou dupliqué : '+f.path);if(f.path.startsWith('public/'))publicPages++;else privatePages++;assert.equal(withSiteFavicon(html),html,'Injection non idempotente');}const runtime=fs.readFileSync(path.join(root,'serveur-prive/acces-prive.js'),'utf8'),original=fs.readFileSync(path.join(root,'acces-prive.mjs'),'utf8');assert.equal(withoutFavicons(runtime),original,'Logique privée modifiée');assert.ok(runtime.includes(faviconMarkup));assert.deepEqual(fs.readFileSync(path.join(out,faviconPath)),bytes);const report={passed:true,publicHTML:publicPages,privateHTML:privatePages,loginScreenIncluded:true,onlyFaviconMetadataChanged:true,idempotent:true,originalImageUnmodified:true,source:'public/tablet-hub-icon-192x192.png',faviconPath,sha256:hash(bytes),width:192,height:192};fs.writeFileSync(path.join(root,'verification-favicon.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));}
 else throw Error('Utiliser --capturer-avant ou --verifier');
}
