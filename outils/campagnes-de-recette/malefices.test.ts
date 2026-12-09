import fs from 'node:fs';
import {createHash} from 'node:crypto';
import AdmZip from 'adm-zip';
import {describe,it,expect,afterEach} from 'vitest';
import {nexusService} from '../../src/modules/system/archive/NexusService';
import {useSessionOSStore} from '../../src/modules/session/useSessionOSStore';
import {caviarderPourLesJoueurs} from '../../src/modules/remote/logic/caviardageDesJoueurs';
import {lireLaCorrespondance,versLaFiche,versGmOs} from '../../src/modules/fiches/correspondanceDeFiche';
import {controlerLePilote} from '../../src/modules/forge/rules/controlesDuPilote';
import {construireLaSauvegarde} from '../../src/store/SessionService';
import {validateSession} from '../../src/types/schemas';
import {naissanceDansLeJeu} from '../../src/modules/session/logic/jeuDuPersonnage';
import {santeDeLaFicheDuCombattant} from '../../src/modules/combat/logic/SanteDuCombattant';
import {resolveInitiativeFormula} from '../../src/modules/combat/logic/CombatRules';
import {departager} from '../../src/modules/combat/logic/departageDInitiative';
import {ficheDePlateau} from '../../src/modules/bestiaire/bestiaire';
import {sectionsDuJoueur} from '../../src/data/defaultSheetTemplates';
import * as jet from '../../src/modules/dice/systemes/malefices';
import * as gj from '../../src/modules/dice/systemes/grandJeuDeMalefices';

const root='output/campagnes-tests/malefices/',name='01-Malefices-La-Treizieme-Minute.gmos';
const archive=new AdmZip(root+name),s=JSON.parse(archive.readAsText('state.json')),manifest=JSON.parse(archive.readAsText('manifest.json'));
const d=s.requiredDriverData[0],t=s.requiredTemplateData[0],regle=d.jet.malefices,pcs=s.players.flatMap(p=>p.characters);
const calibre=pcs.find(p=>p.name==='[RECETTE] CALIBRE'),blesse=pcs.find(p=>p.name==='[RECETTE] BLESSE'),occulte=pcs.find(p=>p.name==='[RECETTE] OCCULTE');
const hash=b=>createHash('sha256').update(b).digest('hex'),initial=useSessionOSStore.getState();
afterEach(()=>useSessionOSStore.setState(initial,true));
const conf=(numero,endroit=true,degre=1,score=12,caracteristique='spiritualite')=>gj.jugerConfrontation({caracteristique,score,degre,ajustement:0},numero,endroit,gj.lamesDuDestin(regle,occulte.sheetData));
const acte=(patch={})=>gj.calculerLActe({nature:'blanche',seuilDePratique:12,fluide:6,mpmb:2,mpmn:-1,participants:[7,12],bonus:0,conditionsReunies:true,...patch});

describe('Maléfices — La Treizième Minute, archive finale',()=>{
 it('pilote corrigé 2.2.0, vrai gabarit et manifeste acceptés',()=>{
  expect(d.id).toBe('custom-1796818154429');expect(d.version).toBe('2.2.0');expect(t.id).toBe('tpl-1796818154429');
  expect(t.sections.flatMap(sc=>sc.fields)).toHaveLength(35);expect(controlerLePilote(d,t)).toEqual([]);expect(nexusService.validateManifest(manifest)).toEqual([]);
  const original=JSON.parse(new AdmZip('Export Dirvers/corriges/Malefices_driver_gmos_finir.gmos-driver').readAsText('state.json'));expect(d).toEqual(original.gameDriver);expect(t).toEqual(original.sheetTemplate);
 });
 it('une campagne et 44 médias embarqués, toutes les empreintes exactes',()=>{
  const pr=JSON.parse(fs.readFileSync(root+'provenance.json','utf8'));expect(hash(fs.readFileSync(root+name))).toBe(pr.campagne.sha256);
  expect(fs.readdirSync(root).filter(n=>n.endsWith('.gmos'))).toEqual([name]);expect(manifest.assetMap).toHaveLength(44);
  const refs=new Set(manifest.assetMap.map(a=>a.originalRef));for(const a of manifest.assetMap){const b=archive.readFile(a.relativePath)!;expect(b.length).toBe(a.sizeBytes);expect(hash(b)).toBe(a.checksum);}
  for(const p of nexusService.collectAssetPaths(s))expect(refs.has(p),p).toBe(true);
  expect(nexusService.scanForRemoteUrls(s)).toEqual([]);expect(JSON.stringify(s)).not.toMatch(/APPDATA|C:\\Users\\|Security_Backup_GMOS|CLOUDDAVID/);
 });
 it('douze séances prévues, 36 scènes jouables et dix ateliers séparés',()=>{
  expect(s.sessions).toHaveLength(12);expect(s.scenes).toHaveLength(46);expect(s.actes).toHaveLength(5);
  const lab=s.actes.find(a=>a.titre==='ATELIERS DE RECETTE — hors fiction');expect(s.scenes.filter(sc=>sc.acteId===lab.id)).toHaveLength(10);
  for(const ses of s.sessions){expect(ses.status).toBe('planned');expect(ses.scenesPrevuesIds).toHaveLength(3);for(const n of ['Ouverture :','Informations et voies alternatives :','Réactions :','Issues :','Transition :'])expect(ses.gmSecrets).toContain(n);}
  for(const sc of s.scenes){const hors=sc.acteId===lab.id;expect(sc.personnagesIds.every(id=>pcs.find(p=>p.id===id).name.startsWith('[RECETTE]')===hors)).toBe(true);expect(sc.passages).toEqual([]);if(hors)expect(sc.enchainements).toEqual([]);else expect(sc.enchainements.some(e=>e.vers.includes('-atelier-'))).toBe(false);}
  for(const n of [4,5])expect(s.scenes.find(sc=>sc.titre.startsWith(`S0${n}.3`)).enchainements.some(e=>e.vers.endsWith('-06-1'))).toBe(true);
 });
 it('tous les liens et identifiants sont propres à cette campagne',()=>{
  const ids=list=>new Set(list.map(x=>x.id)),all=[s.campaign,...pcs,...s.entities,...s.actes,...s.scenes,...s.sessions,...s.atlasMaps,...s.clues,...s.wikiEntries,...s.rencontres];expect(ids(all).size).toBe(all.length);
  for(const x of all.slice(1))expect(x.campaignId).toBe(s.campaign.id);
  const acts=ids(s.actes),maps=ids(s.atlasMaps),scenes=ids(s.scenes),chars=ids(pcs),entities=ids(s.entities),clues=ids(s.clues);
  for(const sc of s.scenes){expect(acts.has(sc.acteId)).toBe(true);expect(maps.has(sc.lieuId)).toBe(true);for(const x of sc.personnagesIds)expect(chars.has(x)).toBe(true);for(const x of sc.entiteIds)expect(entities.has(x)).toBe(true);for(const x of sc.indiceIds)expect(clues.has(x)).toBe(true);for(const x of sc.enchainements)expect(scenes.has(x.vers)).toBe(true);}
  for(const r of s.rencontres){expect(scenes.has(r.sceneId)).toBe(true);for(const l of r.lignes)expect(entities.has(l.entiteId)).toBe(true);}
 });
 it('trois joueurs autorisés, chacun avec un héros et un seul profil synthétique',()=>{
  expect(s.players.map(p=>[p.id,p.realName])).toEqual([['p-1','Thomas D.'],['p-2','Marie C.'],['p-3','Lucas R.']]);
  for(const p of s.players){expect(p.avatarUrl).toBe('');expect(p.characters).toHaveLength(2);expect(p.characters[0].name).not.toMatch(/^\[RECETTE\]/);expect(p.characters[1].name).toMatch(/^\[RECETTE\]/);}
 });
 it.each(pcs.map(p=>[p.name,p]))('santé native et champs du vrai gabarit : %s',(_nom,p)=>{
  const v=p.sheetData,g={...t,sections:t.sections.map(sc=>({...sc,fields:sc.fields.map(f=>({...f,defaultValue:v[f.id]}))}))};
  const b=naissanceDansLeJeu(d,g),a=santeDeLaFicheDuCombattant(d,v,b.healthSystem)!;
  expect(p.hp).toBe(v.constitution_score);expect(p.maxHp).toBe(v.constitution_depart);expect(p.healthSystem).toEqual(a.healthSystem);
  expect(Object.keys(v).sort()).toEqual(t.sections.flatMap(sc=>sc.fields).map(f=>f.id).sort());
  for(const f of t.sections.flatMap(sc=>sc.fields))expect(typeof v[f.id]).toBe(f.type==='number'?'number':'string');
 });
 it('71 cas référencés, aucune recette humaine prévalidée',()=>{
  const cs=JSON.parse(fs.readFileSync(root+'cas-de-recette.json','utf8')),m=JSON.parse(fs.readFileSync(root+'matrice-couverture.json','utf8'));expect(cs).toHaveLength(71);expect(new Set(cs.map(c=>c.id)).size).toBe(71);
  expect((fs.readFileSync(root+'resultats.csv','utf8').match(/NON TESTÉ/g)??[])).toHaveLength(71);
  for(const c of cs){expect(c.archive).toBe(name);expect(s.scenes.some(x=>x.id===c.repere.sceneId)).toBe(true);expect(pcs.some(p=>p.id===c.repere.personnageId)).toBe(true);expect(c.source.length).toBeGreaterThan(30);}
  for(const row of m){expect(row.source.length).toBeGreaterThan(0);for(const id of row.casIds)expect(cs.some(c=>c.id===id)).toBe(true);}
 });
 it('aucun module, réserve de groupe ou monnaie d’un autre jeu',()=>{
  const p=JSON.parse(fs.readFileSync(root+'provenance.json','utf8'));expect(p.modules.modules).toEqual([]);expect(s.modulesDuJeu).toEqual({});expect(s.reservesDeTable).toEqual({});
  expect(s.lootPool.every(x=>x.type==='other')).toBe(true);expect(s.lootReserve[0].name).toContain('[RECETTE]');
 });
 it('JET : seuils 12 et 5, critique, particulière et échec',()=>{
  const l=jet.lamesDeLaFiche(regle,calibre.sheetData);expect(l).toEqual({chance:false,mort:false});
  expect([1,4,5,12,13,20].map(face=>jet.jugerMalefices(face,12,l).issue)).toEqual(['critique','particuliere','reussite','reussite','echec','echec-critique']);expect(jet.seuilDeReussiteParticuliere(5)).toBeNull();
 });
 it('LAM : noms en tête de case, Chance/Mort et annulation',()=>{
  expect(jet.lamesDeLaFiche(regle,{...calibre.sheetData,lame_destin_1:'La Lune — hantée par la mort'}).mort).toBe(false);
  expect(jet.jugerMalefices(20,12,{chance:true,mort:false}).issue).toBe('echec');expect(jet.jugerMalefices(1,12,{chance:false,mort:true}).issue).toBe('particuliere');expect(jet.jugerMalefices(1,12,{chance:true,mort:true}).issue).toBe('critique');
 });
 it('DES : une seule relance et refus sans point',()=>{
  const j=jet.jugerMalefices(17,12,{chance:false,mort:false});expect(jet.relancePossible(j,1)).toBe(true);expect(jet.relancePossible(j,0)).toBe(false);
  const apres=jet.relancerMalefices(j,()=>3);expect(apres.malefices.issue).toBe('particuliere');expect(jet.relancePossible(apres.malefices,1)).toBe(false);
 });
 it('SAN/COM : blessure 6/15, base 14, valeur effective 11 et contact 12',()=>{
  expect(jet.aptitudesPhysiquesEffectives(14,6)).toBe(11);expect(jet.aptitudesPhysiquesEffectives(14,8)).toBe(13);expect(jet.aptitudesPhysiquesEffectives(14,9)).toBe(14);expect(jet.aptitudesPhysiquesEffectives(4,1)).toBe(0);
  expect(jet.capaciteDeContact(regle,blesse.sheetData)).toBe(12);expect(jet.modificateurDefensif(14)).toBe(-2);expect(jet.jugerMalefices(3,11,{chance:false,mort:false},'defense').issue).toBe('reussite');
 });
 it('INI : la vraie formule divise et le d20 départage les égalités',()=>{
  const c={id:'a',sheetData:blesse.sheetData};const val=resolveInitiativeFormula({formula:d.combat.initiativeFormula,combatant:c,resolver:nom=>blesse.sheetData[nom]});expect(val).toBe(12);
  const faces=[9,9,12,4];const r=departager([{id:'a',init:12},{id:'b',init:12}],()=>[],()=>faces.shift()!);expect(r[0].departage).not.toEqual(r[1].departage);
 });
 it('CAT : neuf armes, dommages et vrai profil du bestiaire',()=>{
  expect(d.catalogue.objets).toHaveLength(9);const p=d.catalogue.objets.find(o=>o.id==='pistolet_moyen');expect(p.valeurs).toMatchObject({degats_normale:4,degats_particuliere:6,degats_critique:'mort'});
  const c=d.bestiaire.creatures.find(c=>c.id==='ambroise_roumeyran'),v=ficheDePlateau(d.bestiaire,c);expect(v).toMatchObject({constitution_depart:11,constitution_score:11,habilete:15,aptitudes_physiques:9,lame_destin_1:'La Mort'});
 });
 it('CNF-01 : Lune Noire, échec et perte de deux points',()=>{
  const c=conf(18,true,2);expect(c).toMatchObject({valeur:18,seuil:10,reussie:false,variation:-2});expect(gj.majDeLaConfrontation(regle,occulte.sheetData,c)).toEqual({spiritualite:10});
 });
 it('CNF-02 : Grand Livre inversé 3, gain public et gain secret',()=>{
  const c=conf(20,false);expect(c).toMatchObject({valeur:3,reussie:true,variation:1,effet:{secret:true}});expect(gj.majDeLaConfrontation(regle,occulte.sheetData,c)).toEqual({spiritualite:13,fluide:7});
  const publicJet=gj.resultatDeConfrontation(c);expect(JSON.stringify(publicJet)).not.toMatch(/Fluide|secret|mpmb/);
 });
 it('CNF : Alchimiste 4, critique conventionnel, hébété et cumul Archange',()=>{
  expect(conf(19,false,2).valeur).toBe(4);expect(conf(1,true,2)).toMatchObject({critique:true,variation:2});expect(conf(18,true,0,10,'rationalite')).toMatchObject({variation:0,hebete:true});
  expect(gj.majDeLaConfrontation(regle,occulte.sheetData,conf(2))).toEqual({spiritualite:14});
 });
 it.each([0,3,4,18,19,22])('EQU : borne ou alerte à %s',n=>{
  expect(gj.palierDEquilibre(n)).toBe([0,22].includes(n)?'perdu':[3,19].includes(n)?'altere':null);
 });
 it('ART : total 12, conditions obligatoires, magie noire et neutralité',()=>{
  expect(acte()).toMatchObject({total:12,reussi:true,degre:2,caracteristique:'spiritualite',bonusDesParticipants:4});expect(acte({conditionsReunies:false}).reussi).toBe(false);expect(acte({bonus:-1}).reussi).toBe(false);
  expect(acte({nature:'noire',seuilDePratique:10})).toMatchObject({total:9,reussi:false,caracteristique:'rationalite'});expect(acte({nature:'neutre',seuilDePratique:10})).toMatchObject({total:10,reussi:true});expect(acte({nature:'neutre'}).caracteristique).toBeUndefined();
 });
 it('EFF : arcanes, effets malgré échec, et jet de Fluide strict',()=>{
  expect(gj.effetSecondaire(20,'blanche',true).fluide).toBe(1);expect(gj.effetSecondaire(15,'blanche',false).effetDeLActe).toBe(true);expect(gj.effetSecondaire(7,'blanche',false).fluide).toBe(1);expect(gj.effetSecondaire(1,'blanche',true).fluide).toBe(0);expect(gj.effetSecondaire(3,'blanche',true).fluide).toBe(0);
  expect(gj.jetDeFluide(6,6)).toBe(0);expect(gj.jetDeFluide(7,6)).toBe(1);expect([9,12,14,16,18].map(gj.degreDeLActe)).toEqual([1,2,3,4,5]);
 });
 it('FIC : aller-retour des 49 clés HTML sans écraser les secrets',()=>{
  const table=lireLaCorrespondance(fs.readFileSync('docs/systems/malefices/fiche/correspondance.json','utf8'))!;
  const donnees=versLaFiche({sheetData:calibre.sheetData,narratif:{playerNotes:calibre.playerNotes}},table);expect(Object.keys(donnees)).toHaveLength(49);
  expect(donnees['abilities.physical_by_constitution.8']).toBe(13);expect(donnees['abilities.physical_by_constitution.1']).toBe(6);
  const retour=versGmOs(donnees,table);expect({...calibre.sheetData,...retour.sheetData}).toEqual(calibre.sheetData);expect(retour.sheetData.fluide).toBeUndefined();expect(retour.sheetData.lame_secrete).toBeUndefined();
 });
 it('PRV : les sections réservées ne sont pas affichées au joueur',()=>{
  const visibles=sectionsDuJoueur(t.sections);expect(visibles.some(sc=>sc.id==='fiche_meneur_secret')).toBe(false);expect(t.sections.find(sc=>sc.id==='fiche_meneur_secret').reserveeAuMJ).toBe(true);
 });
 it('GM-05 : notes des séances, actes et indices privés filtrés sans mutation',()=>{
  const charge={session:{campaigns:[s.campaign],sessions:s.sessions,clues:s.clues},lectureDuMeneur:{actes:s.actes,scenes:s.scenes}};const avant=JSON.stringify(charge);
  for(const lecteur of [null,calibre.id]){const apres=caviarderPourLesJoueurs(charge,lecteur);expect(JSON.stringify(apres)).not.toContain('SECRET_MJ_MAL_MINUTE');expect(JSON.stringify(apres)).not.toContain('FICTIF_MAL_PIECE_PRIVEE');expect(apres.session.clues).toEqual([]);}
  expect(JSON.stringify(charge)).toBe(avant);
 });
 // Assertion de sécurité intentionnelle : conserver son échec si la charge fuit.
 it('PRV-02 — la charge joueur ne reçoit pas les cinq champs secrets de Maléfices',()=>{
  // La synchronisation complète porte les gabarits sous `customSheetTemplates` (useNexusSynchronizer), PRV-02 corrigé le 09/12.
  const charge={session:{players:s.players,customGameDrivers:[d],customSheetTemplates:[t]}};
  const apres=caviarderPourLesJoueurs(charge,occulte.id);
  const fiche=apres.session.players.flatMap(p=>p.characters).find(p=>p.id===occulte.id).sheetData;
  const restants=['fluide','modificateur_magie_blanche','modificateur_magie_noire','lame_secrete','notes'].filter(k=>Object.hasOwn(fiche,k));
  expect(restants,'Champs secrets encore présents dans la charge joueur').toEqual([]);
 });
 it('ARC : injection Nexus en mémoire préserve anciens PJ et avatars',()=>{
  const old={...s.campaign,id:'sentinelle-malefices',name:'Campagne fictive antérieure'},players=s.players.map((p,i)=>({...p,avatarUrl:'avatar-fictif-'+i,characters:[{...p.characters[0],id:'ancien-pj-fictif-'+i,campaignId:old.id}]}));
  useSessionOSStore.setState({...initial,campaigns:[old],players,entities:[],sessions:[],actes:[],scenes:[],atlasMaps:[],wikiEntries:[],clues:[],timelineEvents:[]});
  (nexusService as unknown as {injectState:(s:unknown)=>void}).injectState(s);
  const f=useSessionOSStore.getState();expect(f.campaigns).toHaveLength(2);for(const[i,p]of f.players.entries()){expect(p.avatarUrl).toBe('avatar-fictif-'+i);expect(p.characters).toHaveLength(3);}
  expect(()=>validateSession(construireLaSauvegarde())).not.toThrow();
 });
 it('ARC : restauration locale du profil seulement et témoins conservés après sérialisation',()=>{
  const c=structuredClone(s);useSessionOSStore.setState({...initial,campaigns:[c.campaign],players:c.players,scenes:c.scenes});
  const update=useSessionOSStore.getState().updateCharacter;update('p-1',calibre.id,{sheetData:{...calibre.sheetData,points_destin:0}});expect(useSessionOSStore.getState().players[0].characters[1].sheetData.points_destin).toBe(0);
  update('p-1',calibre.id,{sheetData:{...calibre.sheetData}});const sauve=JSON.parse(JSON.stringify({players:useSessionOSStore.getState().players,scenes:useSessionOSStore.getState().scenes}));
  expect(sauve.players[0].characters[1].sheetData.points_destin).toBe(1);expect(sauve.players[0].characters[0].sheetData.culture_generale).toBe(11);expect(sauve.players[0].characters[0].playerNotes).toContain('TEMOIN_PJ_PRINCIPAL');expect(sauve.scenes[0].notesDuMeneur).toContain('TEMOIN_FICTION');
 });
});
