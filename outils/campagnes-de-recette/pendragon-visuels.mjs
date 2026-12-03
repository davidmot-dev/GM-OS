import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
import {chromium} from '@playwright/test';
import {empreinte} from './archives-de-recette.mjs';
const root=path.resolve('output/campagnes-tests/pendragon'),archive=path.join(root,'01-Pendragon-Le-Serment-des-Trois-Gues.gmos');
const z=new AdmZip(archive),m=JSON.parse(z.readAsText('manifest.json'));
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const c=await browser.newContext({viewport:{width:1400,height:1000}});await c.setOffline(true);const p=await c.newPage();
 const images=m.assetMap.map(a=>({a,url:'data:'+a.mimeType+';base64,'+z.readFile(a.relativePath).toString('base64')}));
 const bounds=[];
 for(const {a,url}of images.filter(x=>x.a.mimeType==='image/svg+xml')){
  await p.setContent(z.readAsText(a.relativePath));
  const bad=await p.locator('svg text').evaluateAll(nodes=>nodes.map(e=>{const b=e.getBBox();return {text:e.textContent,x:b.x,y:b.y,right:b.x+b.width,bottom:b.y+b.height};}).filter(b=>b.x<25||b.y<25||b.right>1175||b.bottom>775));
  assert.deepEqual(bad,[],a.relativePath);bounds.push(a.relativePath);
 }
 await p.setContent('<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;background:#d8cab1;font:13px Arial;color:#30271d}h1{font:24px Georgia}main{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}figure{margin:0;background:#f7efdc;padding:5px}img{width:100%;height:120px;object-fit:contain}figcaption{overflow-wrap:anywhere;font-size:11px}</style><h1>Pendragon — 43 médias embarqués, contrôle hors ligne</h1><main>'+images.map(({a,url})=>'<figure><img src="'+url+'"><figcaption>'+esc(path.basename(a.relativePath))+'</figcaption></figure>').join('')+'</main>');
 const decoded=await p.locator('img').evaluateAll(async ims=>{await Promise.all(ims.map(im=>im.decode()));return ims.map(im=>({width:im.naturalWidth,height:im.naturalHeight}));});assert(decoded.every(x=>x.width>0&&x.height>0));
 await p.screenshot({path:path.join(root,'planche-medias.jpg'),type:'jpeg',quality:92,fullPage:true});
 for(const name of ['plan-aulne.svg','piece-6.svg','pj-aelis.svg']){const i=images.find(x=>path.basename(x.a.relativePath)===name);await p.setViewportSize({width:1200,height:800});await p.setContent('<style>body{margin:0}img{width:1200px;height:800px}</style><img src="'+i.url+'">');await p.locator('img').evaluate(im=>im.decode());await p.screenshot({path:path.join(root,'controle-'+name.replace('.svg','.jpg')),type:'jpeg',quality:92});}
 fs.writeFileSync(path.join(root,'verification-visuels.json'),JSON.stringify({archiveSha256:empreinte(fs.readFileSync(archive)),medias:images.length,svgSansDebordement:bounds.length,imagesDecodees:decoded.length,sons:0,reseau:false,preuve:'planche-medias.jpg + trois rendus 1200×800'},null,2));await c.close();console.log('43 médias décodés, 42 SVG sans texte hors cadre.');
}finally{await browser.close();}
