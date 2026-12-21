import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
export const {JSDOM}=require('jsdom');
export const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1'));
export const workspace=path.resolve(root,'../../../..');
export const sites=path.join(workspace,'output/sites');
export const source=path.join(sites,'export-wordpress-20261220');
export const out=path.join(root,'public');
export const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');
export const write=(p,s)=>{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s);};
export const json=(p,v)=>write(p,JSON.stringify(v,null,2)+'\n');
export const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function loadExport(){
 const d=new JSDOM(read(path.join(source,'lesmondesdekaric.WordPress.2026-12-20.xml')),{contentType:'text/xml'}).window.document;
 const wp='http://wordpress.org/export/1.2/';const ct='http://purl.org/rss/1.0/modules/content/';
 const val=(n,t,ns=wp)=>n.getElementsByTagNameNS(ns,t)[0]?.textContent||'';
 return [...d.querySelectorAll('item')].map(n=>({id:Number(val(n,'post_id')),title:n.querySelector('title')?.textContent||'',type:val(n,'post_type'),status:val(n,'status'),slug:val(n,'post_name'),parent:Number(val(n,'post_parent')),link:n.querySelector('link')?.textContent||'',guid:n.querySelector('guid')?.textContent||'',content:val(n,'encoded',ct),protected:!!val(n,'post_password'),attachmentURL:val(n,'attachment_url'),meta:Object.fromEntries([...n.getElementsByTagNameNS(wp,'postmeta')].map(m=>[val(m,'meta_key'),val(m,'meta_value')]))}));
}
export function route(p,byId){if(p.id===27)return '/';const parts=[p.slug];let parent=byId.get(p.parent);const seen=new Set([p.id]);while(parent){if(seen.has(parent.id))throw Error('Cycle de pages');seen.add(parent.id);parts.unshift(parent.slug);parent=byId.get(parent.parent);}return '/'+parts.join('/')+'/';}
export function walk(dir,skip=new Set()){if(!fs.existsSync(dir))return [];return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>skip.has(e.name)?[]:e.isDirectory()?walk(path.join(dir,e.name),skip):e.isFile()?[path.join(dir,e.name)]:[]);}
