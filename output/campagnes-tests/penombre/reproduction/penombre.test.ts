import fs from 'node:fs';
import {Buffer} from 'node:buffer';
import {createHash} from 'node:crypto';
import AdmZip from 'adm-zip';
import {describe,it,expect,vi,afterEach} from 'vitest';
import {nexusService} from '../../src/modules/system/archive/NexusService';
import {preparerLeJet} from '../../src/modules/dice/DescripteurDeJet';
import * as pn from '../../src/modules/dice/systemes/penombre';
import * as rt from '../../src/modules/table/RessourcesDeTable';
import {useRessourcesDeTableStore} from '../../src/modules/table/useRessourcesDeTableStore';
import {useSessionOSStore} from '../../src/modules/session/useSessionOSStore';
import {caviarderPourLesJoueurs} from '../../src/modules/remote/logic/caviardageDesJoueurs';
import {lireLaCorrespondance,versLaFiche,versGmOs} from '../../src/modules/fiches/correspondanceDeFiche';
import {controlerLePilote} from '../../src/modules/forge/rules/controlesDuPilote';
import {construireLaSauvegarde} from '../../src/store/SessionService';
import {validateSession} from '../../src/types/schemas';
import {naissanceDansLeJeu} from '../../src/modules/session/logic/jeuDuPersonnage';
import {santeDeLaFicheDuCombattant} from '../../src/modules/combat/logic/SanteDuCombattant';
vi.stubGlobal('Uint8Array',Object.getPrototypeOf(Buffer.prototype).constructor);
const root='output/campagnes-tests/penombre/',name='01-Penombre-Le-Dernier-Accord-de-Bellombre.gmos';
const z=new AdmZip(root+name),s=JSON.parse(z.readAsText('state.json')),manifest=JSON.parse(z.readAsText('manifest.json'));
const d=s.requiredDriverData[0],t=s.requiredTemplateData[0],regle=d.jet.penombre,pcs=s.players.flatMap(p=>p.characters);
const actif=pcs.find(p=>p.name==='[RECETTE] ACTIF'),troublee=pcs.find(p=>p.name==='[RECETTE] TROUBLEE'),dissonante=pcs.find(p=>p.name==='[RECETTE] DISSONANTE');
const hash=b=>createHash('sha256').update(b).digest('hex');
const initial=useSessionOSStore.getState(),initialR=useRessourcesDeTableStore.getState();
afterEach(()=>{useSessionOSStore.setState(initial,true);useRessourcesDeTableStore.setState(initialR,true);});
const reserve=(v=actif.sheetData,choix={},harmonique='ame',atout='atout1_niveau')=>preparerLeJet(d.jet,v,{champs:{harmonique,atout},difficulte:0,desSupplementaires:0,penombre:choix},t.sections).penombre!;

describe('Pénombre — lot Bellombre final',()=>{
 it('pilote, manifeste et vrais champs sans erreur de Forge',()=>{
  expect(nexusService.validateManifest(manifest)).toEqual([]);expect(d.id).toBe('custom-1795348625583');expect(d.version).toBe('2.0.0');expect(t.id).toBe('tpl-1795348625583');
  expect(t.sections.flatMap(x=>x.fields)).toHaveLength(70);expect(controlerLePilote(d,t)).toEqual([]);expect(s.modulesDuJeu).toEqual({});
  const original=JSON.parse(new AdmZip('Export Dirvers/corriges/Penombre_driver_gmos_2.0.0.gmos-driver').readAsText('state.json'));expect(d).toEqual(original.gameDriver);expect(t).toEqual(original.sheetTemplate);
 });
 it('une campagne, médias complets, SHA et aucune référence personnelle ou réseau',()=>{
  const p=JSON.parse(fs.readFileSync(root+'provenance.json','utf8'));expect(hash(fs.readFileSync(root+name))).toBe(p.campagne.sha256);
  expect(fs.readdirSync(root).filter(n=>n.endsWith('.gmos'))).toEqual([name]);expect(manifest.assetMap).toHaveLength(43);
  const refs=new Set(manifest.assetMap.map(a=>a.originalRef));for(const a of manifest.assetMap){const b=z.readFile(a.relativePath)!;expect(b.length).toBe(a.sizeBytes);expect(hash(b)).toBe(a.checksum);}
  for(const f of nexusService.collectAssetPaths(s))expect(refs.has(f),f).toBe(true);
  expect(nexusService.scanForRemoteUrls(s)).toEqual([]);expect(JSON.stringify(s)).not.toMatch(/APPDATA|C:\\Users\\|Security_Backup_GMOS|livre-temp/);
 });
 it('IDs et liens de la Trame, Atlas et rencontres résolus',()=>{
  const ids=list=>new Set(list.map(x=>x.id));const scenes=ids(s.scenes),acts=ids(s.actes),maps=ids(s.atlasMaps),chars=ids(pcs),entities=ids(s.entities),clues=ids(s.clues);
  const all=[s.campaign,...s.scenes,...s.actes,...s.atlasMaps,...pcs,...s.entities,...s.clues,...s.sessions,...s.rencontres,...s.wikiEntries];expect(ids(all).size).toBe(all.length);
  for(const x of all.slice(1))expect(x.campaignId).toBe(s.campaign.id);
  for(const sc of s.scenes){expect(acts.has(sc.acteId)).toBe(true);expect(maps.has(sc.lieuId)).toBe(true);for(const p of sc.personnagesIds)expect(chars.has(p)).toBe(true);for(const p of sc.entiteIds)expect(entities.has(p)).toBe(true);for(const p of sc.indiceIds)expect(clues.has(p)).toBe(true);for(const e of sc.enchainements)expect(scenes.has(e.vers)).toBe(true);}
  for(const c of s.clues)expect(maps.has(c.locationId)).toBe(true);for(const r of s.rencontres){expect(scenes.has(r.sceneId)).toBe(true);for(const l of r.lignes){expect(l.genre).toBe('entite');expect(entities.has(l.entiteId)).toBe(true);}}
 });
 it('douze séances jouables prévues, dix ateliers indépendants et pistes 4/5 réversibles',()=>{
  expect(s.sessions).toHaveLength(12);expect(s.scenes).toHaveLength(46);expect(s.actes).toHaveLength(5);
  const a=s.actes.find(x=>x.titre==='ATELIERS DE RECETTE — hors fiction');expect(s.scenes.filter(x=>x.acteId===a.id)).toHaveLength(10);
  for(const ses of s.sessions){expect(ses.status).toBe('planned');expect(ses.scenesPrevuesIds).toHaveLength(3);for(const label of ['Informations et voies alternatives','Réactions :','Issues :','Transition :'])expect(ses.gmSecrets).toContain(label);}
  for(const sc of s.scenes){const lab=sc.acteId===a.id;expect(sc.personnagesIds.every(id=>pcs.find(p=>p.id===id).name.startsWith('[RECETTE]')===lab)).toBe(true);expect(sc.passages).toEqual([]);if(lab)expect(sc.enchainements).toEqual([]);else expect(sc.enchainements.some(e=>e.vers.includes('-atelier-'))).toBe(false);}
  for(const n of [4,5])expect(s.scenes.find(x=>x.titre.startsWith(`S0${n}.3`)).enchainements.some(e=>e.vers.endsWith('-06-1'))).toBe(true);
  expect(fs.readFileSync(root+'CAMPAGNE-DU-MENEUR.md','utf8')).toContain('Les copies au-delà du pont');
 });
 it('rattachement aux seuls joueurs autorisés sans ancien PJ ou avatar',()=>{
  expect(s.players.map(p=>[p.id,p.realName])).toEqual([['p-1','Thomas D.'],['p-2','Marie C.'],['p-3','Lucas R.']]);
  for(const p of s.players){expect(p.avatarUrl).toBe('');expect(p.characters).toHaveLength(2);expect(p.characters[1].name).toMatch(/^\[RECETTE\]/);}
 });
 it.each(pcs.map(p=>[p.name,p]))('naissance et alignement natifs de %s',(nom,p)=>{
  const v=p.sheetData,g={...t,sections:t.sections.map(sc=>({...sc,fields:sc.fields.map(f=>({...f,defaultValue:v[f.id]}))}))};
  const birth=naissanceDansLeJeu(d,g),a=santeDeLaFicheDuCombattant(d,v,birth.healthSystem)!;
  expect(a.hp).toBe(v.conscience);expect(a.hpMax).toBe(v.conscience_max);expect(p.hp).toBe(a.hp);expect(p.healthSystem).toEqual(a.healthSystem);expect(pn.lireLaConscience(regle,v)).toEqual({restants:v.conscience,actifs:v.jetons_actifs,max:v.conscience_max});expect(nom).toBe(v.nom);
 });
 it('budgets des héros, répartition des dés et pouvoirs sourcés',()=>{
  for(const pc of pcs.filter(p=>!p.name.startsWith('[RECETTE]'))){const v=pc.sheetData;expect(pn.HARMONIQUES.map(k=>pn.facesDuDeHarmonique(v[k])).sort((a,b)=>a-b)).toEqual([4,6,8,10,12]);expect(Array.from({length:9},(_,i)=>v[`atout${i+1}_niveau`]).reduce((a,b)=>a+b,0)).toBe(10);expect(v.magie1_niveau+v.magie2_niveau).toBe(3);expect(v.conscience).toBe(7);expect(v.timbre).toBe('Harmonieux');expect(v.pouvoir1_type).toMatch(/Naissance — livre p. (64|66|67)/);}
 });
 it('la composition native du vrai pilote rend D8 + 2D6, pas NaN',()=>{
  const r=reserve();expect(r.des.map(d=>d.faces)).toEqual([8,6,6]);expect(r.cout).toBe(0);expect(r.avertissements).toEqual([]);
  const faces=[7,4,5],j=pn.lancerPenombre(r,()=>faces.shift()!);expect(j.total).toBe(3);expect(j.penombre.reussite).toBe(true);expect(Number.isFinite(j.total)).toBe(true);
 });
 it('D20 remplace le dé, coûts cumulés et atouts dédoublonnés',()=>{
  const r=reserve({...actif.sheetData,jetons_actifs:4},{merveilles:true,atoutsEnPlus:['atout1_niveau','atout2_niveau','atout2_niveau']});expect(r.des.map(d=>d.faces)).toEqual([20,6,6,6]);expect(r.cout).toBe(2);
 });
 it('troublée gratuite, épuisée et dépenses insuffisantes réellement averties',()=>{
  expect(reserve(troublee.sheetData).avertissements).toEqual([]);expect(reserve(troublee.sheetData,{merveilles:true}).avertissements.join()).toMatch(/Troublée/);
  expect(reserve({...troublee.sheetData,conscience:0}).avertissements.join()).toMatch(/Épuisée/);
  expect(reserve(actif.sheetData,{merveilles:true,collegiale:true,atoutsEnPlus:['atout2_niveau']}).avertissements.join()).toMatch(/3 jetons/);
 });
 it('états dépenses/pertes et réactivation respectent les trois valeurs',()=>{
  const c=pn.lireLaConscience(regle,actif.sheetData)!;expect(pn.depenserDesJetons(c,1)).toEqual({restants:4,actifs:1,max:7});expect(pn.perdreDesJetons(c,1)).toEqual({restants:3,actifs:2,max:7});expect(pn.perdreDesJetons(c,3)).toEqual({restants:1,actifs:1,max:7});expect(pn.reactiverUnJeton(c)).toEqual({restants:4,actifs:3,max:7});expect(pn.depenserDesJetons(c,3)).toBeNull();
 });
 it('fausse note conservée après relance et pas de critique de D6 d’atout',()=>{
  const r=reserve(),faces=[1,6,6],j=pn.lancerPenombre(r,()=>faces.shift()!);expect(j.penombre.consequences).toMatchObject({fausseNote:true,envolee:false});expect(j.penombre.reussite).toBe(true);
  const suite=pn.relancerPenombre(j,[0],()=>8);expect(suite.penombre.consequences).toMatchObject({fausseNote:true,envolee:true});expect(suite.penombre.des.slice(1).map(d=>d.val)).toEqual([6,6]);
 });
 it('magie de niveau 3, lointaine et avantageuse : difficulté 4 et coût 4',()=>{
  const r=reserve({...actif.sheetData,jetons_actifs:4},{merveilles:true,avantages:1,magie:{niveau:3,maitrise:1,cible:'mortel',distance:'lointain',prerequis:'action',principal:true}});expect(r.difficulte).toBe(4);expect(r.cout).toBe(4);expect(r.avertissements).toEqual([]);
 });
 it('plancher magique, difficulté ordinaire nulle et absence de plafond ajouté au dé',()=>{
  expect(reserve(actif.sheetData,{difficulte:1,avantages:2}).difficulte).toBe(0);
  expect(pn.difficulteDeLEffet({niveau:3,maitrise:3,cible:'mortel',distance:'proche',prerequis:'rituel',principal:true},2)).toBe(3);
  expect(pn.facesDuDeHarmonique('D20')).toBeNull();
 });
 it('merveille : cinq succès, gain de conscience sans effacer une peste par erreur',()=>{
  const r=reserve({...actif.sheetData,conscience:7,jetons_actifs:7},{merveilles:true},'ame','');const j=pn.lancerPenombre(r,()=>20);expect(j.total).toBe(5);expect(j.penombre.consequences.merveille).toBe(true);
  const e=pn.appliquerLaMerveille({cle:true,notes:[true,true,true,false],timbre:'harmonieux',conscience:{restants:7,actifs:5,max:7}},false);
  expect(e.partitionComplete).toBe(true);expect(e.apres).toMatchObject({cle:false,notes:[false,false,false,false],conscience:{restants:8,actifs:6,max:8}});
  const change=pn.appliquerLaMerveille({cle:true,notes:[false,false,false,false],timbre:'dissonant',conscience:pn.lireLaConscience(regle,dissonante.sheetData)!},false);expect(change.apres.timbre).toBe('harmonieux');expect(dissonante.sheetData.peste).toBe('[RECETTE] Peste synthétique');
 });
 it('dissonante refuse les jetons collégiaux, réserve native sans monnaie étrangère',()=>{
  expect(reserve(dissonante.sheetData,{merveilles:true,payeur:'collegiale'}).avertissements.join()).toMatch(/Dissonante/);
  expect(rt.etatInitial(d.ressourcesDeTable)).toEqual({reserve_collegiale:10});expect(s.reservesDeTable).toEqual({reserve_collegiale:10});
  const n=rt.depenser(d.ressourcesDeTable,{reserve_collegiale:0},'reserve_collegiale',1);expect(n.etat).toEqual({reserve_collegiale:0});expect(n.avertissements.length).toBeGreaterThan(0);expect(rt.manipulableParUnJoueur(d.ressourcesDeTable[0])).toBe(true);
 });
 it('résilience des seuls adversaires, aucune fausse fiche de bestiaire',()=>{
  const adversaires=s.entities.filter(e=>e.maxHp>0);expect(adversaires).toHaveLength(3);expect(adversaires.map(e=>e.maxHp)).toEqual([15,10,15]);
  for(const e of adversaires){expect(e.hp).toBe(e.healthSystem.data.current);expect(e.maxHp).toBe(e.healthSystem.data.max);expect(e.templateId).toBeUndefined();expect(e.roleplayingNotes).toContain('manu');}
  expect(s.rencontres).toHaveLength(4);expect(d.bestiaire).toBeUndefined();
 });
 it('aller-retour HTML des 69 clés et maintien des actifs sans case imprimée',()=>{
  const table=lireLaCorrespondance(fs.readFileSync('docs/systems/penombre/fiche/correspondance.json','utf8'))!;const donnees=versLaFiche(actif,table),retour=versGmOs(donnees,table),v={...actif.sheetData,...retour.sheetData};
  expect(Object.keys(donnees)).toHaveLength(69);expect(donnees['timbre.state']).toBe('harmonious');expect(donnees['harmonics.soul']).toBe('D8');expect(v).toEqual(actif.sheetData);expect(v.jetons_actifs).toBe(2);
 });
 it('GM-05 : secrets, scènes, PNJ et pièce privée filtrés sans mutation',()=>{
  const charge={session:{campaigns:[s.campaign],players:s.players,entities:s.entities,atlasMaps:s.atlasMaps,sessions:s.sessions,clues:s.clues},lectureDuMeneur:{actes:s.actes,scenes:s.scenes}};const before=JSON.stringify(charge);
  for(const lecteur of [null,actif.id,pcs[0].id]){const c=caviarderPourLesJoueurs(charge,lecteur);expect(JSON.stringify(c)).not.toContain('SECRET_MJ_PEN_BELLOMBRE');expect(JSON.stringify(c)).not.toContain('FICTIF_PEN_PIECE_PRIVEE');expect(c.session.clues).toEqual([]);}expect(JSON.stringify(charge)).toBe(before);
 });
 it('Nexus en mémoire conserve sentinelles et importe la réserve propre à cette campagne',()=>{
  const old={...s.campaign,id:'sentinelle-penombre',name:'Campagne fictive antérieure'},players=s.players.map((p,i)=>({...p,avatarUrl:'avatar-fictif-'+i,characters:[{...p.characters[0],id:'ancien-pj-fictif-'+i,campaignId:old.id}]}));
  useSessionOSStore.setState({...initial,campaigns:[old],players,entities:[],sessions:[],actes:[],scenes:[],atlasMaps:[],wikiEntries:[],clues:[],timelineEvents:[]});useRessourcesDeTableStore.setState({reserves:{[old.id]:{reserve_collegiale:3}}});
  (nexusService as unknown as {injectState:(s:unknown)=>void}).injectState(s);
  const f=useSessionOSStore.getState();expect(f.campaigns).toHaveLength(2);for(const[i,p]of f.players.entries()){expect(p.avatarUrl).toBe('avatar-fictif-'+i);expect(p.characters).toHaveLength(3);}
  expect(useRessourcesDeTableStore.getState().reserves[old.id]).toEqual({reserve_collegiale:3});expect(useRessourcesDeTableStore.getState().reserves[s.campaign.id]).toEqual({reserve_collegiale:10});expect(()=>validateSession(construireLaSauvegarde())).not.toThrow();
 });
 it('remise locale et réserve réelle à 6 restaurées, témoins narratifs conservés',()=>{
  const c=structuredClone(s);useSessionOSStore.setState({...initial,campaigns:[c.campaign],players:c.players,scenes:c.scenes});useRessourcesDeTableStore.setState({reserves:{[c.campaign.id]:{reserve_collegiale:6}}});
  const update=useSessionOSStore.getState().updateCharacter;update('p-1',actif.id,{sheetData:{...actif.sheetData,jetons_actifs:1}});
  const store=useRessourcesDeTableStore.getState();store.depenser(c.campaign.id,d.ressourcesDeTable,'reserve_collegiale',2);expect(useRessourcesDeTableStore.getState().reserves[c.campaign.id].reserve_collegiale).toBe(4);
  update('p-1',actif.id,{sheetData:{...actif.sheetData}});store.fixer(c.campaign.id,d.ressourcesDeTable,'reserve_collegiale',6);
  const saved=JSON.parse(JSON.stringify({players:useSessionOSStore.getState().players,scenes:useSessionOSStore.getState().scenes,reserves:useRessourcesDeTableStore.getState().reserves}));
  expect(saved.players[0].characters[1].sheetData.jetons_actifs).toBe(2);expect(saved.players[0].characters[0].sheetData.etincelle).toBe('D12');expect(saved.scenes[0].notesDuMeneur).toContain('TEMOIN_FICTION');expect(saved.reserves[c.campaign.id].reserve_collegiale).toBe(6);
 });
 it('67 cas humains vierges et couverture sourcée, repères existants',()=>{
  const cs=JSON.parse(fs.readFileSync(root+'cas-de-recette.json','utf8')),matrix=JSON.parse(fs.readFileSync(root+'matrice-couverture.json','utf8'));expect(cs).toHaveLength(67);expect(new Set(cs.map(c=>c.id)).size).toBe(67);expect((fs.readFileSync(root+'resultats.csv','utf8').match(/NON TESTÉ/g)??[])).toHaveLength(67);
  for(const c of cs){expect(c.archive).toBe(name);expect(s.scenes.some(x=>x.id===c.repere.sceneId)).toBe(true);expect(pcs.some(x=>x.id===c.repere.personnageId)).toBe(true);expect(c.source).toContain('livre p.');}
  for(const row of matrix){expect(row.source.length).toBeGreaterThan(0);for(const id of row.casIds)expect(cs.some(c=>c.id===id)).toBe(true);}
 });
});
