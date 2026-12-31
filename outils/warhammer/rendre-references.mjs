import fs from 'node:fs';
import path from 'node:path';
import { PDFParse } from 'pdf-parse';
const root=path.resolve('output/gmos-studio/warhammer/creation-20261231');
fs.mkdirSync(root,{recursive:true});
for(const name of ['Livre de base_Fiche PJ','Livre de base_Extract']) {
 const parser=new PDFParse({data:fs.readFileSync(path.resolve('docs/Reference/_Warhammer',name+'.pdf'))});
 try {
  const result=await parser.getScreenshot({desiredWidth:1785,imageDataUrl:false});
  for(const p of result.pages)fs.writeFileSync(path.join(root,name+'-'+p.pageNumber+'.png'),p.data);
  fs.writeFileSync(path.join(root,name+'-texte.json'),JSON.stringify(await parser.getText(),null,2));
  console.log(JSON.stringify({name,pages:result.pages.length}));
 } finally {await parser.destroy();}
}
