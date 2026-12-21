import path from 'node:path';
import fs from 'node:fs';
import {JSDOM,root,out,read,write,json} from './export.mjs';
export function retirerRetourWordPress(html){
 const dom=new JSDOM(html,{includeNodeLocations:true}),d=dom.window.document;
 const links=[...d.querySelectorAll('a[href]')].filter(a=>/retour au site blade runner/i.test(a.textContent)&&/^https?:\/\/davidmot\.wordpress\.com\/jeux-de-role\/blade-runner\/?$/.test(a.getAttribute('href')));
 const ranges=links.map(a=>{const nav=a.closest('nav'),node=nav&&nav.querySelectorAll('a').length===1&&nav.textContent.trim()===a.textContent.trim()?nav:a;return dom.nodeLocation(node);}).sort((a,b)=>b.startOffset-a.startOffset);
 for(const r of ranges)html=html.slice(0,r.startOffset)+html.slice(r.endOffset);
 dom.window.close();return {html,removed:links.length};
}
if(process.argv.includes('--appliquer')){
 const file=path.join(out,'guides/blade-runner/index.html'),before=read(file),result=retirerRetourWordPress(before);
 const backup=path.join(root,'historique/guides/blade-runner-avant-retrait-retour.html');if(!fs.existsSync(backup))write(backup,before);
 write(file,result.html);json(path.join(root,'retrait-retour-guide-blade-runner.json'),{removed:result.removed,source:'guides/blade-runner/index.html',otherBytesPreserved:true,requestedByDavid:true});console.log(JSON.stringify({removed:result.removed,otherBytesPreserved:true}));
}
