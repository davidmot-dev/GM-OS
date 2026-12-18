import fs from 'node:fs';
import AdmZip from 'adm-zip';
for(const p of ['Export Dirvers/Arkeos_driver_gmos_1797547835451.gmos-driver','Export Dirvers/corriges/Arkeos-2.0.0.gmos-driver']){
 const s=JSON.parse(new AdmZip(p).readAsText('state.json'));const d=s.gameDriver,t=s.sheetTemplate;
 console.log(JSON.stringify({source:p,id:d.id,version:d.version,corpus:d.corpusId,jet:d.jet,combat:d.combat,reserves:d.ressourcesDeTable,keys:Object.keys(d),template:{id:t.id,sections:t.sections.map(sc=>({name:sc.title,fields:sc.fields.map(f=>({id:f.id,type:f.type,defaultValue:f.defaultValue}))}))}},null,2));
}
