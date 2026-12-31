import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('docs/systems/warhammer/theme');
fs.mkdirSync(path.join(root,'icones'),{recursive:true});
const shapes={
 combat:'M5 3l15 15-3 3L2 6zM17 3l4 4-5 5M3 19l4-4M2 22l3-1',
 des:'M4 4h16v16H4zM8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1',
 forge:'M3 5h14v6H3zM8 11v10h4V11M18 5l3 2-3 3',
 pj:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M3 21v-3c0-6 18-6 18 0v3',
 pnj:'M4 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M14 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M1 21v-4c0-5 11-5 11 0v4M13 14c6-3 10 0 10 3v4',
 sante:'M8 3h8v5h5v8h-5v5H8v-5H3V8h5z',
 initiative:'M12 2v3M5 4l2 3M19 4l-2 3M4 15a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 10v5l4 2',
 journal:'M4 3h14v18H4zM7 3v18M10 7h5M10 11h5M10 15h4',
 nexus:'M3 4h7l2 2 2-2h7v16h-7l-2 2-2-2H3zM12 6v16',
 carte:'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17M16 5v17',
 lieu:'M5 10l7-7 7 7v11H5zM10 21v-7h4v7M2 10h20',
 butin:'M3 9h18v12H3zM3 9l2-6h14l2 6M10 9v5h4V9',
 indice:'M3 12c5-8 13-8 18 0-5 8-13 8-18 0zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 oracle:'M6 4h12v5l-4 3 4 3v5H6v-5l4-3-4-3zM4 2h16M4 22h16',
 horloge:'M4 3h16M4 21h16M6 3v4l6 5-6 5v4M18 3v4l-6 5 6 5v4',
};
const manifest={};
for(const[name,d]of Object.entries(shapes)){
 const file=`icones/${name}.svg`;manifest[name]=file;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 fs.writeFileSync(path.join(root,file),svg+'\n');
}
fs.writeFileSync(path.join(root,'icones.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`${Object.keys(manifest).length} icônes originales`);
