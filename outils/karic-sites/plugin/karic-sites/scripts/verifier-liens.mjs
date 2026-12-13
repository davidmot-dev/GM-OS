import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {httpsUrl} from './preparer-univers.mjs';

export function validateManifest(manifest) {
  if (!Array.isArray(manifest.entries) || !manifest.entries.length) throw new Error('Un manifeste entries non vide est requis.');
  for (const e of manifest.entries) {
    httpsUrl(e.url);
    if (e.expectedType != null && typeof e.expectedType !== 'string') throw new Error('expectedType doit être une chaîne MIME.');
  }
  return manifest;
}
export async function checkLinks(manifest) {
  validateManifest(manifest);
  const results = [];
  for (const e of manifest.entries) {
    let response;
    try {
      response = await fetch(e.url,{redirect:'follow',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'KaricSites-LinkCheck/0.1'}});
      const contentType = response.headers.get('content-type') ?? '';
      const typeMatches = !e.expectedType || contentType.toLowerCase().startsWith(e.expectedType.toLowerCase());
      results.push({url:e.url,status:response.status,finalUrl:response.url,redirected:response.redirected,contentType,typeMatches,httpOk:response.ok,ok:response.ok && typeMatches});
    } catch (error) { results.push({url:e.url,ok:false,error:error.message}); }
    finally { await response?.body?.cancel().catch(()=>{}); }
  }
  return {checkedAt:new Date().toISOString(),results,ok:results.every(r=>r.ok),scope:'HTTP et type MIME uniquement : lecture audio/vidéo, contenu et interactions restent à vérifier.'};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (![1,3].includes(args.length) || (args.length === 3 && args[1] !== '--out')) throw new Error('Usage : node verifier-liens.mjs manifeste.json [--out rapport.json]');
    if (args[2] && fs.existsSync(args[2])) throw new Error('Le rapport de sortie existe déjà.');
    const report = await checkLinks(JSON.parse(fs.readFileSync(args[0],'utf8')));
    const json = JSON.stringify(report,null,2)+'\n';
    if (args[2]) fs.writeFileSync(args[2],json,{encoding:'utf8',flag:'wx'});
    console.log(json);
    if (!report.ok) process.exitCode = 1;
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
