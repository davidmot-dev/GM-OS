import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
import YAML from 'yaml';
const ici=path.dirname(fileURLToPath(import.meta.url)),racine=path.resolve(ici,'../..');
const source=path.join(ici,'plugin/gmos-videos'),out=path.join(racine,'output/plugins');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),fichiers=[];
function parcourir(d,p=''){
  for(const e of fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
    assert.ok(!e.isSymbolicLink(),'Lien symbolique interdit');
    const rel=path.posix.join(p,e.name),abs=path.join(d,e.name);
    assert.ok(!['node_modules','.git','__pycache__'].includes(e.name));
    if(e.isDirectory())parcourir(abs,rel);else fichiers.push({chemin:rel,contenu:fs.readFileSync(abs)});
  }
}
parcourir(source);
const manifest=JSON.parse(fs.readFileSync(path.join(source,'plugin.json'),'utf8')),inf=manifest.extensions['com.openai'].interface;
assert.equal(manifest.$schema,'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert.equal(manifest.name,'gmos-videos');assert.match(manifest.version,/^\d+\.\d+\.\d+$/);
assert.ok(inf.shortDescription.length<=30);assert.ok(inf.displayName.length<=30);
assert.ok(Array.isArray(inf.capabilities));assert.equal(inf.category,'Education & Research');
for(const field of ['logo','composerIcon'])assert.ok(fs.existsSync(path.join(source,inf[field])));
assert.ok(inf.defaultPrompt.every(s=>typeof s==='string'&&s.length<=128));
const skills=[];
for(const f of fichiers){
  if(f.chemin.endsWith('.json'))JSON.parse(f.contenu.toString('utf8'));
  if(f.chemin.endsWith('.yaml')){const y=YAML.parse(f.contenu.toString('utf8'));assert.equal(typeof y.policy.allow_implicit_invocation,'boolean');assert.ok(y.interface.display_name&&y.interface.short_description);}
  if(f.chemin.endsWith('/SKILL.md')){
    const t=f.contenu.toString('utf8'),m=t.match(/^---\r?\n([\s\S]+?)\r?\n---/);assert.ok(m);
    const fm=YAML.parse(m[1]);assert.equal(fm.name,path.posix.basename(path.posix.dirname(f.chemin)));assert.ok(fm.description);skills.push(fm.name);
  }
  if(f.chemin.endsWith('.md'))for(const m of f.contenu.toString('utf8').matchAll(/\]\(([^)]+)\)/g)){
    if(/^(?:https?:|#)/.test(m[1]))continue;
    const target=path.resolve(source,path.posix.dirname(f.chemin),m[1]);
    assert.ok(target.startsWith(source+path.sep));assert.ok(fs.existsSync(target),'Référence absente : '+m[1]);
  }
}
assert.deepEqual(skills,['video-explicative']);
const zip=new AdmZip();for(const f of fichiers){zip.addFile('gmos-videos/'+f.chemin,f.contenu);zip.getEntry('gmos-videos/'+f.chemin).header.time=new Date('2026-11-18T12:00:00Z');}
fs.mkdirSync(out,{recursive:true});const archive=path.join(out,`gmos-videos-${manifest.version}.zip`);zip.writeZip(archive);
const relu=new AdmZip(archive);assert.equal(relu.getEntries().filter(e=>e.entryName==='gmos-videos/plugin.json').length,1);
const compat=JSON.parse(relu.readAsText('gmos-videos/.codex-plugin/plugin.json'));
assert.equal(compat.name,manifest.name);assert.equal(compat.version,manifest.version);assert.deepEqual(compat.interface,inf);
for(const f of fichiers)assert.equal(sha(relu.readFile('gmos-videos/'+f.chemin)),sha(f.contenu));
const rapport={version:manifest.version,archive,sha256:sha(fs.readFileSync(archive)),octets:fs.statSync(archive).size,skills,serveur:false,
  sousTitreCaracteres:inf.shortDescription.length,fichiers:fichiers.map(f=>({chemin:f.chemin,sha256:sha(f.contenu)})),inspectionArchive:true};
fs.writeFileSync(path.join(out,`gmos-videos-${manifest.version}-verification.json`),JSON.stringify(rapport,null,2)+'\n');
console.log(JSON.stringify({...rapport,fichiers:fichiers.length},null,2));
