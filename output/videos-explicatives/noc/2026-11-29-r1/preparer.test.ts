import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import AdmZip from 'adm-zip';
import {it,expect,vi} from 'vitest';
import {nexusService} from '../../../../src/modules/system/archive/NexusService';
import {useSessionOSStore} from '../../../../src/modules/session/useSessionOSStore';
import {construireLaSauvegarde} from '../../../../src/store/SessionService';
import {validateSession} from '../../../../src/types/schemas';

vi.stubGlobal('Uint8Array',Object.getPrototypeOf(Buffer.prototype).constructor);
const r=path.resolve('output/videos-explicatives/noc/2026-11-29-r1');
const e=(n:string,v:unknown)=>fs.writeFileSync(path.join(r,n),JSON.stringify(v,null,2)+'\n');
it('importe la copie de recette NOC avec le pilote courant et conserve santé, équipements et médias',()=>{
 const z=new AdmZip(path.join(r,'NOC-Modules-TOURNAGE.gmos'));
 const initial=JSON.parse(z.readAsText('state.json')),man=JSON.parse(z.readAsText('manifest.json'));
 expect(nexusService.validateManifest(man)).toEqual([]);
 const original=JSON.parse(new AdmZip('output/campagnes-tests/noc/01-Le-neuvieme-timbre.gmos').readAsText('state.json'));
 const pilote=JSON.parse(new AdmZip('Export Dirvers/corriges/NOC-2.4.0.gmos-driver').readAsText('state.json'));
 expect(initial.requiredDriverData[0]).toEqual(pilote.gameDriver);
 expect(initial.requiredTemplateData[0]).toEqual(pilote.sheetTemplate);
 for(const a of man.assetMap)expect(createHash('sha256').update(z.readFile(a.relativePath)!).digest('hex')).toBe(a.checksum);
 const media=Object.fromEntries(man.assetMap.map((a:any)=>[a.originalRef,`data:${a.mimeType};base64,${z.readFile(a.relativePath)!.toString('base64')}`]));
 const s=(nexusService as any).remapPaths(initial,media);
 const pcs=s.players.flatMap((p:any)=>p.characters);
 for(const pj of initial.players.flatMap((p:any)=>p.characters)){
  const avant=original.players.flatMap((p:any)=>p.characters).find((p:any)=>p.id===pj.id);
  expect(pj.healthSystem).toEqual(avant.healthSystem);expect(pj.inventoryItems).toEqual(avant.inventoryItems);
  for(const cle of ['blessures','trauma','traque','noirceur','espoir','vecu','singularite','faveur'])expect(pj.sheetData[cle]).toEqual(avant.sheetData[cle]);
 }
 expect(s.entities).toHaveLength(original.entities.length);expect(s.campaign.groupe).toEqual(original.campaign.groupe);
 const ancien=useSessionOSStore.getState();
 try{
  useSessionOSStore.setState({campaigns:[],players:[],entities:[],sessions:[],customGameDrivers:[],customSheetTemplates:[],rencontres:[],actes:[],scenes:[]});
  (nexusService as any).injectState(s);
  const st=useSessionOSStore.getState();
  st.setActiveCampaign(s.campaign.id);st.setSelectedPlayer('p-1');st.setSelectedCharacter(pcs[0].id);st.setCurrentView('cockpit');
  expect(st.getActiveDriver().version).toBe('2.4.0');
  const save=validateSession(construireLaSauvegarde());save.global.activeModule='dashboard';
  e('semence-tournage.json',validateSession(save));
  e('acteurs.json',{campagne:s.campaign.id,soren:pcs.find((p:any)=>p.name==='Soren Vale').id,daria:pcs.find((p:any)=>p.name==='Daria Orlov').id,joueur:'p-1',noms:pcs.map((p:any)=>({id:p.id,nom:p.name})),modules:pilote.gameDriver.modulesDuJeu});
  e('verification-preparation.json',{nexus:true,semenceValidee:true,pilote:'2.4.0',medias:man.assetMap.length,santeEtEquipementsConserves:true,pnj:initial.entities.length,personnages:pcs.length,cabaleConservee:true,limite:'Import en mémoire ; Electron, réseau, persistance sur disque et film non exécutés.'});
 }finally{useSessionOSStore.setState(ancien,true);}
});
