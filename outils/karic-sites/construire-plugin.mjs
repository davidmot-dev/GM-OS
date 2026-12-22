import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import AdmZip from 'adm-zip';
import YAML from 'yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here,'../..'), source = path.join(here,'plugin/karic-sites');
const output = path.join(root,'output/plugins');
const json = file => JSON.parse(fs.readFileSync(file,'utf8'));
const saveJson = (file,value) => fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n','utf8');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const manifest = json(path.join(source,'plugin.json'));
const info = manifest.extensions['com.openai'].interface;
const skills = {
  'creer-un-univers':['Créer un univers','Organiser un sous-site JDR','Crée le sous-site de ce jeu à partir de mes références et du portail existant.'],
  'dessiner-avec-stitch':['Dessiner avec Stitch','Maquettes et identité du jeu','Propose une maquette Stitch HTML/CSS pour Cloudflare, cohérente avec cet univers.'],
  'integrer-les-medias':['Intégrer les médias','Vidéo, podcast et illustrations','Intègre la vidéo et le podcast Audiomack ou SoundCloud sur deux colonnes responsives.'],
  'publier-cloudflare':['Publier sur Cloudflare','Sous-sites et accès privés','Construis et publie ce sous-site sur le Worker Cloudflare existant, en préservant les accès privés.'],
  'publier-wordpress':['Publier dans WordPress','Blocs, modèles et navigation','Intègre cette maquette dans WordPress, avec sauvegardes et navigation réelle.'],
  'heberger-guides-et-journaux':['Héberger guides et journaux','HTML interactif fidèle','Intègre ces guides et journaux fidèles au site Cloudflare avec leur audience actuelle.'],
  'presenter-tablette-player':['Présenter la Tablette Player','Expliquer l’interface de ce jeu','Prépare le parcours Tablette Player de ce jeu à partir de la documentation réelle.'],
  'verifier-et-maintenir':['Vérifier et maintenir','Liens, affichage et évolutions','Vérifie les liens, les lecteurs, les illustrations et l’affichage mobile de ce site JDR.']
};
fs.mkdirSync(path.join(source,'.codex-plugin'),{recursive:true});
saveJson(path.join(source,'.codex-plugin/plugin.json'),{
  name:manifest.name,version:manifest.version,description:manifest.description,
  author:manifest.author,keywords:manifest.keywords,interface:info,skills:'./skills',apps:'./.app.json'
});
for (const [name,[display_name,short_description,default_prompt]] of Object.entries(skills)) {
  const dir = path.join(source,'skills',name,'agents');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'openai.yaml'),YAML.stringify({interface:{display_name,short_description,default_prompt},policy:{allow_implicit_invocation:true}}),'utf8');
}
const files = [];
function walk(dir,relative = '') {
  for (const entry of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))) {
    assert.ok(!entry.isSymbolicLink(),'Lien symbolique interdit : '+entry.name);
    assert.ok(!['node_modules','.git','__pycache__','.env'].includes(entry.name),'Fichier interdit : '+entry.name);
    const rel = path.posix.join(relative,entry.name), abs = path.join(dir,entry.name);
    if (entry.isDirectory()) walk(abs,rel);
    else {
      const bytes = fs.readFileSync(abs);
      assert.ok(bytes.length < 1024*1024,'Fichier inattendu trop volumineux : '+rel);
      files.push({path:rel,bytes});
    }
  }
}
walk(source);
assert.equal(manifest.$schema,'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert.equal(manifest.name,'karic-sites');
assert.match(manifest.version,/^\d+\.\d+\.\d+$/);
for (const key of ['skills','apps','interface','mcpServers']) assert.ok(!(key in manifest),'Champ portable interdit : '+key);
assert.ok(info.displayName.length <= 30 && info.shortDescription.length <= 30);
assert.equal(info.category,'Creativity');
assert.ok(info.defaultPrompt.length <= 3 && info.defaultPrompt.every(x=>typeof x === 'string' && x.length <= 128));
assert.equal(manifest.extensions['com.openai'].apps,'./.app.json');
assert.deepEqual(json(path.join(source,'.app.json')),{apps:{wordpress:{id:'asdk_app_6a2b62fd753c8191bcff02ac79b54c6b'}}});
const previousFile=path.join(output,'karic-sites-0.1.0-source-distante.json');
if(fs.existsSync(previousFile)){const previous=json(previousFile).contents,oldManifest=JSON.parse(previous['plugin.json']);assert.deepEqual(info.defaultPrompt,oldManifest.extensions['com.openai'].interface.defaultPrompt,'Invites du plugin modifiées');assert.equal(manifest.name,oldManifest.name);assert.deepEqual(manifest.author,oldManifest.author,'Auteur actuel à préserver');assert.deepEqual(json(path.join(source,'.app.json')),JSON.parse(previous['.app.json']));for(const field of ['displayName','shortDescription','developerName','category','capabilities','logo','composerIcon','brandColor'])assert.deepEqual(info[field],oldManifest.extensions['com.openai'].interface[field],'Présentation à préserver : '+field);}
for (const icon of [info.logo,info.composerIcon]) assert.ok(files.some(f=>f.path === icon.replace(/^\.\//,'')));
const skillNames = [];
for (const file of files) {
  const text = file.bytes.toString('utf8');
  if (file.path.endsWith('.json')) JSON.parse(text);
  if (file.path.endsWith('.yaml')) {
    const y = YAML.parse(text);
    assert.equal(y.policy.allow_implicit_invocation,true);
    assert.ok(y.interface.display_name && y.interface.default_prompt);
  }
  if (file.path.endsWith('/SKILL.md')) {
    const fm = text.match(/^---\r?\n([\s\S]+?)\r?\n---/);
    assert.ok(fm,'En-tête absent : '+file.path);
    const metadata = YAML.parse(fm[1]);
    assert.equal(metadata.name,path.posix.basename(path.posix.dirname(file.path)));
    assert.ok(metadata.description?.length > 20);
    skillNames.push(metadata.name);
  }
  if (file.path.endsWith('.md')) for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(?:https?:|#)/.test(match[1])) continue;
    const dest = path.resolve(source,path.posix.dirname(file.path),decodeURIComponent(match[1].split('#')[0]));
    assert.ok(dest.startsWith(source+path.sep),'Lien hors package : '+match[1]);
    assert.ok(fs.existsSync(dest),'Référence absente : '+file.path+' → '+match[1]);
  }
}
assert.deepEqual(skillNames.sort(),Object.keys(skills).sort());
for (const name of ['preparer-univers','preparer-univers-cloudflare','tablette-player','inspecter-html','verifier-liens']) assert.ok(files.some(f=>f.path === 'scripts/'+name+'.mjs'));
assert.equal(files.filter(f=>f.path.startsWith('templates/') && f.path.endsWith('.json')).length,4);
const zip = new AdmZip();
for (const file of files) {
  zip.addFile(manifest.name+'/'+file.path,file.bytes);
  zip.getEntry(manifest.name+'/'+file.path).header.time = new Date('2026-12-13T12:00:00Z');
}
fs.mkdirSync(output,{recursive:true});
const archive = path.join(output,`${manifest.name}-${manifest.version}.zip`);
zip.writeZip(archive);
const reread = new AdmZip(archive);
assert.equal(reread.getEntries().length,files.length);
for (const file of files) assert.equal(sha(reread.readFile(manifest.name+'/'+file.path)),sha(file.bytes));
const compat = JSON.parse(reread.readAsText('karic-sites/.codex-plugin/plugin.json'));
assert.equal(compat.name,manifest.name); assert.equal(compat.version,manifest.version); assert.deepEqual(compat.interface,info);
const report = {name:manifest.name,version:manifest.version,archive,sha256:sha(fs.readFileSync(archive)),bytes:fs.statSync(archive).size,skills:skillNames,files:files.map(f=>({path:f.path,sha256:sha(f.bytes)})),archiveVerified:true};
saveJson(path.join(output,`karic-sites-${manifest.version}-verification.json`),report);
console.log(JSON.stringify({...report,files:files.length},null,2));
