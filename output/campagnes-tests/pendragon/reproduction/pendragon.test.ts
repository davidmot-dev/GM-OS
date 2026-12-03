import fs from 'node:fs';
import {createHash} from 'node:crypto';
import AdmZip from 'adm-zip';
import {describe,it,expect,afterEach} from 'vitest';
import {nexusService} from '../../src/modules/system/archive/NexusService';
import {useSessionOSStore} from '../../src/modules/session/useSessionOSStore';
import {controlerLePilote} from '../../src/modules/forge/rules/controlesDuPilote';
import {preparerLeJet} from '../../src/modules/dice/DescripteurDeJet';
import * as p from '../../src/modules/dice/systemes/pendragon';
import * as tour from '../../src/modules/combat/logic/tourDePendragon';
import * as soins from '../../src/modules/combat/logic/soinsDePendragon';
import {blessureDePendragon,blessuresDePendragonSelonLeJeu} from '../../src/modules/combat/logic/blessuresDePendragon';
import {caviarderPourLesJoueurs} from '../../src/modules/remote/logic/caviardageDesJoueurs';
import {lireLaCorrespondance,versLaFiche,versGmOs} from '../../src/modules/fiches/correspondanceDeFiche';
import {construireLaSauvegarde} from '../../src/store/SessionService';
import {validateSession} from '../../src/types/schemas';
const root='output/campagnes-tests/pendragon/',name='01-Pendragon-Le-Serment-des-Trois-Gues.gmos';
const z=new AdmZip(root+name),s=JSON.parse(z.readAsText('state.json')),m=JSON.parse(z.readAsText('manifest.json'));
const d=s.requiredDriverData[0],t=s.requiredTemplateData[0],pcs=s.players.flatMap(x=>x.characters),main=s.players.map(x=>x.characters[0]),labs=s.players.map(x=>x.characters[1]);
const [jets,blesse,limites]=labs,regle=d.jet.pendragon,b=d.combat.blessuresPendragon;
const hash=b=>createHash('sha256').update(b).digest('hex'),initial=useSessionOSStore.getState();
afterEach(()=>useSessionOSStore.setState(initial,true));
const prep=(champ,mod=0)=>preparerLeJet(d.jet,jets.sheetData,{champs:{attribut:champ},difficulte:1,desSupplementaires:0,modificateurDuSeuil:mod},t.sections);
describe('Pendragon — campagne des Trois Gués',()=>{
 it('utilise le pilote exact, un manifeste natif accepté et 452 champs',()=>{
  expect(nexusService.validateManifest(m)).toEqual([]);expect(d.version).toBe('2.2.0');expect(d.id).toBe('custom-1796169134795');expect(t.id).toBe('tpl-1796169134795');expect(t.sections.flatMap(x=>x.fields)).toHaveLength(452);expect(controlerLePilote(d,t)).toEqual([]);
  const a=JSON.parse(new AdmZip('Export Dirvers/corriges/Pendragon-2.2.0.gmos-driver').readAsText('state.json'));expect(d).toEqual(a.gameDriver);expect(t).toEqual(a.sheetTemplate);expect(s.modulesDuJeu).toEqual({});expect(s.reservesDeTable).toEqual({});
 });
 it('porte un seul .gmos avec tous les médias et les mêmes SHA que les sources',()=>{
  const provenance=JSON.parse(fs.readFileSync(root+'provenance.json','utf8'));expect(hash(fs.readFileSync(root+name))).toBe(provenance.campagne.sha256);expect(fs.readdirSync(root).filter(n=>n.endsWith('.gmos'))).toEqual([name]);expect(m.assetMap).toHaveLength(43);
  for(const a of m.assetMap){const bytes=z.readFile(a.relativePath)!;expect(hash(bytes)).toBe(a.checksum);expect(bytes.length).toBe(a.sizeBytes);}
  const refs=new Set(m.assetMap.map(a=>a.originalRef));for(const r of nexusService.collectAssetPaths(s))expect(refs.has(r),r).toBe(true);expect(nexusService.scanForRemoteUrls(s)).toEqual([]);expect(JSON.stringify(s)).not.toMatch(/APPDATA|C:\\Users\\|Security_Backup_GMOS/);
  for(const a of [...provenance.sources,...provenance.sourcesRegles,...provenance.sourcesTechniques])expect(hash(fs.readFileSync(a.fichier)),a.fichier).toBe(a.sha256);
 });
 it('résout tous les liens d’actes, scènes, personnages, lieux, indices et rencontres',()=>{
  const ids=list=>new Set(list.map(x=>x.id));const sc=ids(s.scenes),ac=ids(s.actes),maps=ids(s.atlasMaps),cs=ids(pcs),es=ids(s.entities),cl=ids(s.clues);
  const all=[s.campaign,...s.scenes,...s.actes,...s.atlasMaps,...pcs,...s.entities,...s.clues,...s.sessions,...s.rencontres,...s.wikiEntries,...s.lootPool];expect(ids(all).size).toBe(all.length);for(const x of all.slice(1))expect(x.campaignId).toBe(s.campaign.id);
  for(const x of s.scenes){expect(ac.has(x.acteId)).toBe(true);expect(maps.has(x.lieuId)).toBe(true);for(const y of x.personnagesIds)expect(cs.has(y)).toBe(true);for(const y of x.entiteIds)expect(es.has(y)).toBe(true);for(const y of x.indiceIds)expect(cl.has(y)).toBe(true);for(const e of x.enchainements)expect(sc.has(e.vers)).toBe(true);}
  for(const x of s.sessions){expect(ac.has(x.acteId)).toBe(true);for(const y of x.scenesPrevuesIds)expect(sc.has(y)).toBe(true);}for(const x of s.clues)expect(maps.has(x.locationId)).toBe(true);for(const r of s.rencontres){expect(sc.has(r.sceneId)).toBe(true);for(const l of r.lignes)expect(es.has(l.entiteId)).toBe(true);}
 });
 it('sépare douze séances prévues et huit ateliers sans lien narratif obligatoire',()=>{
  expect(s.sessions).toHaveLength(12);expect(s.scenes).toHaveLength(44);expect(s.actes).toHaveLength(5);const lab=s.actes.find(x=>x.titre==='ATELIERS DE RECETTE — hors fiction');expect(s.scenes.filter(x=>x.acteId===lab.id)).toHaveLength(8);
  for(const se of s.sessions){expect(se.status).toBe('planned');expect(se.scenesPrevuesIds).toHaveLength(3);for(const phrase of ['Ouverture :','Informations et voies alternatives :','Réactions :','Issues :','Transition :'])expect(se.gmSecrets).toContain(phrase);expect(se.checklist[0].isCompleted).toBe(false);}
  for(const scene of s.scenes){const atelier=scene.acteId===lab.id;expect(scene.personnagesIds.every(id=>pcs.find(p=>p.id===id).name.startsWith('[RECETTE]')===atelier)).toBe(true);if(atelier)expect(scene.enchainements).toEqual([]);else expect(scene.enchainements.every(e=>!e.vers.includes('-atelier-'))).toBe(true);}
  for(const n of [4,5])expect(s.scenes.find(x=>x.titre.startsWith(`S0${n}.3`)).enchainements).toHaveLength(2);expect(fs.readFileSync(root+'CAMPAGNE-DU-MENEUR.md','utf8')).toContain('La paix qui répare');
 });
 it('conserve les joueurs autorisés, crée des PJ distincts et n’importe aucun avatar',()=>{
  expect(s.players.map(p=>[p.id,p.realName])).toEqual([['p-1','Thomas D.'],['p-2','Marie C.'],['p-3','Lucas R.']]);for(const x of s.players){expect(x.characters).toHaveLength(2);expect(x.avatarUrl).toBe('');expect(x.characters[1].name).toMatch(/^\[RECETTE\]/);}
 });
 it('initialise PV, dérivées, paires et inventaires sans revendiquer des novices',()=>{
  for(const c of pcs){const v=c.sheetData;expect(v.combat_max_hp).toBe(v.attributes_size+v.attributes_constitution);expect(v.combat_major_wound).toBe(v.attributes_constitution);expect(v.combat_weapon_damage).toBe(Math.round((v.attributes_strength+v.attributes_size)/6));expect(v.combat_healing_rate).toBe(Math.round(v.attributes_constitution/5));expect(v.combat_movement).toBe(Math.round((v.attributes_strength+v.attributes_dexterity)/2+5));expect(c.hp).toBe(v.combat_current_hp);expect(c.healthSystem.data.current).toBe(c.hp);expect(c.healthSystem.data.max).toBe(c.maxHp);for(const [a,op]of Object.entries(regle.opposes))expect(v[a]+v[op]).toBe(20);}
  expect(blesse.hp).toBe(13);expect(blesse.sheetData.wounds_0_value).toBe(13);expect(limites.hp).toBe(19);for(const c of main)expect(c.inventoryItems).toHaveLength(3);expect(s.lootPool.map(x=>x.quantity)).toEqual([6,2]);
 });
 it('résout les seuils des vrais profils, sans critique sur 1 et sans croix de caractéristique',()=>{
  expect(prep('skills_sword_value').seuil).toBe(17);expect(p.jugerPendragon(1,17).issue).toBe('succes');expect(p.jugerPendragon(17,17).issue).toBe('critique');expect(prep('skills_awareness_value',5).seuil).toBe(15);
  expect(p.jugerPendragon(17,prep('skills_sword_value',6).seuil)).toMatchObject({resultat:20,issue:'critique'});expect(p.jugerPendragon(18,prep('skills_dancing_value',-10).seuil).issue).toBe('echec-critique');expect(p.jugerPendragon(16,16,{caracteristique:true}).croixDExperience).toBe(false);
 });
 it('contrôle opposition fixe, égalité critique et règle optionnelle',()=>{
  const a=p.jugerPendragon(10,17),c=p.jugerPendragon(12,15);expect(p.opposerPendragon(a,c)).toBe('succes-partiel');expect(p.contreUneValeurFixe(p.jugerPendragon(16,16),16)).toBe('victoire');expect(p.opposerPendragon(p.jugerPendragon(17,23),p.jugerPendragon(20,25))).toBe('egalite');expect(p.reduireLesBonusOpposes(23,25)).toEqual([20,22]);
 });
 it('coche les bonnes expériences et demande le second trait après échec',()=>{
  expect(p.caseDExperience('critique','skills_sword_value',regle).auto?.champ).toBe('experience_skills_sword');expect(p.caseDExperience('echec-critique','traits_valorous',regle).auto?.champ).toBe('experience_traits_cowardly');expect(p.caseDExperience('succes','passions_fervor_0_value',regle).auto?.champ).toBe('experience_passions_fervor_0');
  expect(p.traitOpposeATester({issue:'echec'},'traits_merciful',regle)).toMatchObject({oppose:'traits_cruel'});expect(p.issueDuSecondTest('succes','traits_merciful','traits_cruel')).toMatchObject({agit:'oppose',coche:'traits_cruel'});expect(p.valeurDuTestDeGloire(jets.sheetData.identity_glory)).toBe(4);
 });
 it('règle la table 7.1, l’outrance, la défense et le désarmement',()=>{
  const a=p.jugerPendragon(10,17),ad=p.jugerPendragon(12,14),crit=p.jugerPendragon(17,17);expect(tour.resoudreLeTour(a,ad).coups).toEqual([expect.objectContaining({frappeur:'adversaire',bouclierOuParade:true})]);
  expect(tour.resoudreLeTour(crit,p.jugerPendragon(14,14)).coups.map(c=>c.desEnPlus)).toEqual([0,0]);expect(p.modificateursDesActions('outrance','attaquer').adversaire).toBe(5);expect(p.actionsEffectives('outrance','defendre')).toMatchObject({personnage:'attaquer',adversaire:'attaquer'});
  expect(tour.resoudreLeTour(crit,a,undefined,{personnage:'outrance',adversaire:'attaquer'}).coups[0]).toMatchObject({desEnPlus:6,bouclierOuParade:false});expect(tour.resoudreLeTour(crit,a,undefined,{personnage:'defendre',adversaire:'attaquer'}).coups).toEqual([]);expect(tour.resoudreLeTour(crit,a,undefined,{personnage:'desarmer',adversaire:'attaquer'}).coups).toEqual([]);
 });
 it('calcule les dégâts de la fiche, protections et Chute avant armure',()=>{
  expect(tour.attaquesDePendragon(jets.sheetData)[0].degats.des).toBe(5);const calc=(sum,bouclier=6)=>tour.calculerLeCoup({degats:{des:5,fixe:0},critique:false,lances:[sum],tai:14,armure:5,bouclier});expect(calc(18).net).toBe(7);expect(calc(18,0).net).toBe(13);expect(calc(15).chute).toBe('test-dex');expect(calc(29).chute).toBe('a-terre');
 });
 it('distingue majeure, mortelle, seuil strict et huitième plaie sans écrasement',()=>{
  const v=jets.sheetData;const majeur=blessureDePendragon(b,v,12,{de:()=>2})!;expect(majeur).toMatchObject({genre:'majeure',pvApres:14,inconscient:true,caseDeLaBlessure:'wounds_0_value'});expect(blessureDePendragon(b,v,26)).toMatchObject({genre:'mortelle',pvApres:0,mortImminente:true});
  expect(blessureDePendragon(b,{...v,combat_current_hp:8},1)?.inconscient).toBe(false);expect(blessureDePendragon(b,{...v,combat_current_hp:7},1)?.inconscient).toBe(true);
  const snapshot=JSON.stringify(limites.sheetData),plein=blessuresDePendragonSelonLeJeu(b,limites.sheetData,{value:1},()=>6);expect(plein.fiche).not.toHaveProperty('wounds_0_value');expect(plein.texte).toMatch(/pleines|occup|manu|ligne|sept|7/i);expect(JSON.stringify(limites.sheetData)).toBe(snapshot);expect(blessureDePendragon(b,v,3,{sansBlessure:true})).toMatchObject({genre:null,caseDeLaBlessure:null});
 });
 it('applique les soins de référence et l’ordre détérioration puis guérison',()=>{
  expect(soins.premiersSoins({issue:'succes'},2,13,()=>1).rendus).toBe(2);expect(soins.premiersSoins({issue:'echec'},2,13,()=>1).rendus).toBe(0);expect(soins.semaineDePendragon({affaibli:true,chirurgie:{issue:'echec'},guerison:2,pv:13,total:26,d6:()=>4})).toMatchObject({deterioration:4,gain:2,pvApres:11,gueri:false});
 });
 it('fait l’aller-retour des 452 champs dans la correspondance courante',()=>{
  const table=lireLaCorrespondance(fs.readFileSync('docs/systems/pendragon/fiche/correspondance.json','utf8'))!;for(const c of pcs){const html=versLaFiche(c,table),retour=versGmOs(html,table);expect(Object.keys(html)).toHaveLength(452);expect({...c.sheetData,...retour.sheetData}).toEqual(c.sheetData);}
 });
 it('GM-05 masque les secrets fictifs, les ateliers et les pièces privées sans mutation',()=>{
  const charge={session:{campaigns:[s.campaign],players:s.players,entities:s.entities,atlasMaps:s.atlasMaps,sessions:s.sessions,clues:s.clues},lectureDuMeneur:{actes:s.actes,scenes:s.scenes}},avant=JSON.stringify(charge);
  for(const lecteur of [null,...main.map(p=>p.id)]){const cens=caviarderPourLesJoueurs(charge,lecteur);expect(JSON.stringify(cens)).not.toContain('SECRET_MJ_PDR_TROIS_GUES');expect(JSON.stringify(cens)).not.toContain('FICTIF_PDR_PIECE_PRIVEE');expect(cens.session.clues).toEqual([]);}expect(JSON.stringify(charge)).toBe(avant);
 });
 it('importe par Nexus en mémoire en conservant anciens PJ et avatars puis valide la sauvegarde',()=>{
  const old={...s.campaign,id:'sentinelle-pendragon',name:'Ancienne campagne fictive'},players=s.players.map((p,i)=>({...p,avatarUrl:'avatar-fictif-'+i,characters:[{...p.characters[0],id:'ancien-pj-fictif-'+i,campaignId:old.id}]}));
  useSessionOSStore.setState({...initial,campaigns:[old],players,entities:[],sessions:[],actes:[],scenes:[],atlasMaps:[],wikiEntries:[],clues:[],timelineEvents:[],lootPool:[],lootReserve:[]});(nexusService as unknown as {injectState:(s:unknown)=>void}).injectState(s);
  const f=useSessionOSStore.getState();expect(f.campaigns).toHaveLength(2);expect(f.players).toHaveLength(3);for(const[i,x]of f.players.entries()){expect(x.avatarUrl).toBe('avatar-fictif-'+i);expect(x.characters).toHaveLength(3);}expect(()=>validateSession(construireLaSauvegarde())).not.toThrow();
 });
 it('restaure localement un essai en conservant les témoins narratifs après sérialisation',()=>{
  const c=structuredClone(s);useSessionOSStore.setState({...initial,campaigns:[c.campaign],players:c.players,scenes:c.scenes});const update=useSessionOSStore.getState().updateCharacter;update('p-1',jets.id,{sheetData:{...jets.sheetData,skills_sword_value:3}});expect(useSessionOSStore.getState().players[0].characters[1].sheetData.skills_sword_value).toBe(3);update('p-1',jets.id,{sheetData:{...jets.sheetData}});
  const snapshot=JSON.parse(JSON.stringify({players:useSessionOSStore.getState().players,scenes:useSessionOSStore.getState().scenes}));expect(snapshot.players[0].characters[1].sheetData.skills_sword_value).toBe(17);expect(snapshot.players[0].characters[0].sheetData.identity_glory).toBe(2300);expect(snapshot.scenes[0].notesDuMeneur).toContain('TEMOIN_FICTION');
 });
 it('lie 47 cas vierges à la matrice et à leurs profils exacts',()=>{
  const cases=JSON.parse(fs.readFileSync(root+'cas-de-recette.json','utf8')),matrice=JSON.parse(fs.readFileSync(root+'matrice-couverture.json','utf8'));expect(cases).toHaveLength(47);expect(new Set(cases.map(c=>c.id)).size).toBe(47);expect((fs.readFileSync(root+'resultats.csv','utf8').match(/NON TESTÉ/g)??[])).toHaveLength(47);
  for(const c of cases){expect(c.archive).toBe(name);expect(s.scenes.find(x=>x.id===c.repere.sceneId).personnagesIds).toContain(c.repere.personnageId);expect(c.source.length).toBeGreaterThan(30);}for(const row of matrice){expect(row.source.length).toBeGreaterThan(0);for(const id of row.casIds)expect(cases.some(c=>c.id===id)).toBe(true);}
 });
});
