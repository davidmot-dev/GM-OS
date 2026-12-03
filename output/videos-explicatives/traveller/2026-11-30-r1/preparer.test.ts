import fs from 'node:fs';
import path from 'node:path';
import AdmZip from 'adm-zip';
import {it,expect,vi} from 'vitest';
import {nexusService} from '../../../../src/modules/system/archive/NexusService';
import {useSessionOSStore} from '../../../../src/modules/session/useSessionOSStore';
import {construireLaSauvegarde} from '../../../../src/store/SessionService';
import {validateSession} from '../../../../src/types/schemas';
vi.stubGlobal('Uint8Array',Object.getPrototypeOf(Buffer.prototype).constructor);
const r=path.resolve('output/videos-explicatives/traveller/2026-11-30-r1');
const write=(n:string,v:unknown)=>fs.writeFileSync(path.join(r,n),JSON.stringify(v,null,2)+'\n');
it('importe la copie Traveller au pilote 2.3.0 et conserve les six personnages sans altération',()=>{
 const z=new AdmZip(path.join(r,'Traveller-Modules-TOURNAGE.gmos'));
 const initial=JSON.parse(z.readAsText('state.json')),man=JSON.parse(z.readAsText('manifest.json'));
 const original=JSON.parse(new AdmZip('output/campagnes-tests/traveller/01-Traveller-La-Part-des-Absents.gmos').readAsText('state.json'));
 expect(nexusService.validateManifest(man)).toEqual([]);
 expect(initial.players).toEqual(original.players);expect(initial.entities).toEqual(original.entities);
 const media=Object.fromEntries(man.assetMap.map((a:any)=>[a.originalRef,`data:${a.mimeType};base64,${z.readFile(a.relativePath)!.toString('base64')}`]));
 const s=(nexusService as any).remapPaths(initial,media);
 const ancien=useSessionOSStore.getState();
 try{
  useSessionOSStore.setState({campaigns:[],players:[],entities:[],sessions:[],customGameDrivers:[],customSheetTemplates:[],rencontres:[],actes:[],scenes:[]});
  (nexusService as any).injectState(s);
  const st=useSessionOSStore.getState();st.setActiveCampaign(s.campaign.id);st.setSelectedPlayer('p-1');st.setSelectedCharacter('recette-trv-sel-20261127-pj-nora');st.setCurrentView('cockpit');
  expect(st.getActiveDriver().version).toBe('2.3.0');
  const save=validateSession(construireLaSauvegarde());save.global.activeModule='dashboard';
  write('semence-tournage.json',validateSession(save));
  write('acteurs.json',{campagne:s.campaign.id,nora:'recette-trv-sel-20261127-pj-nora',ilan:'recette-trv-sel-20261127-pj-ilan',sana:'recette-trv-sel-20261127-pj-sana'});
  write('verification-preparation.json',{nexus:true,semenceValidee:true,pilote:'2.3.0',medias:man.assetMap.length,personnages:6,personnagesEtPNJConserves:true,modulesInitiaux:initial.modulesDuJeu,limite:'Import en mémoire ; Electron et persistance à vérifier au tournage.'});
 }finally{useSessionOSStore.setState(ancien,true);}
});
