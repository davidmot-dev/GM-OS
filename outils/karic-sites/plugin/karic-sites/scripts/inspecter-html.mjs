import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const attr = (tag,name) => tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i'))?.slice(1).find(x => x !== undefined) ?? null;
const summaryUrl = url => url?.startsWith('data:') ? {type:'inline',mime:url.slice(5).split(/[;,]/)[0],characters:url.length} : {type:'reference',url};
export function inspectHtml(file) {
  const abs = path.resolve(file), bytes = fs.readFileSync(abs);
  if (bytes.length > 25*1024*1024) throw new Error('Inspection limitée aux fichiers de 25 Mio.');
  const text = bytes.toString('utf8');
  return {
    file:abs,bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),
    mode:'lecture-statique-sans-execution-ni-reseau',
    title:text.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1].trim() ?? null,
    headings:[...text.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map(m=>({level:Number(m[1]),text:m[2].replace(/<[^>]*>/g,'').trim()})),
    scripts:[...text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(m=>({source:summaryUrl(attr(m[1],'src')),inlineCharacters:m[2].length})),
    links:[...text.matchAll(/<link\b([^>]*)>/gi)].map(m=>({rel:attr(m[1],'rel'),source:summaryUrl(attr(m[1],'href'))})),
    images:[...text.matchAll(/<img\b([^>]*)>/gi)].map(m=>({alt:attr(m[1],'alt'),source:summaryUrl(attr(m[1],'src'))})),
    iframes:[...text.matchAll(/<iframe\b([^>]*)>/gi)].map(m=>({source:summaryUrl(attr(m[1],'src'))})),
    eventHandlers:[...new Set([...text.matchAll(/\b(on[a-z]+)\s*=/gi)].map(m=>m[1].toLowerCase()))],
    cssUrls:[...new Set([...text.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/gi)].map(m=>m[1]))].map(summaryUrl),
    limitations:['Inventaire indicatif par motifs : vérifier les dépendances dynamiques et les interactions dans un navigateur.','Les références externes ne sont ni ouvertes ni validées par cet outil.']
  };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage : node inspecter-html.mjs chemin/guide.html');
    console.log(JSON.stringify(inspectHtml(process.argv[2]),null,2));
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
