import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {test,expect,type Locator} from '@playwright/test';
import {lancerGmOs,attendreLHydratation} from '../../../../e2e/lancerGmOs';
import {Realisation} from './realisation.mjs';

const r=path.resolve('output/videos-explicatives/noc/2026-11-29-r1');
const j=(n:string)=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8'));
test('filmer les quatre modules NOC dans une instance Electron isolée',async()=>{
 if(process.env.GMOS_NOC_TOURNAGE_AUTORISE!=='OUI')throw Error('Autorisation de David requise pour l’instance et ses ports locaux 4100/4101.');
 test.setTimeout(3600000);
 const plan=j('plan-montage.json'),a=j('acteurs.json'),rapide=process.env.GMOS_NOC_REPETITION==='1';
 const sortie=path.join(r,process.env.GMOS_NOC_PRISE??(rapide?'repetition-reproduction-r1':'prises-reproduction-r1'));
 fs.mkdirSync(sortie);
 const lectureFichier=path.join(r,'textes-r3/lecture.json');
 const sources=j('sources.json');
 for(const s of [...sources.fichiers,...(sources.preparation??[]),...(sources.correctif??[]),...(sources.build??[])])expect(createHash('sha256').update(fs.readFileSync(s.fichier)).digest('hex')).toBe(s.sha256);
 const g=await lancerGmOs({semence:path.join(r,'semence-tournage.json'),video:{dossier:sortie,largeur:1440,hauteur:1000},preparerLeProfil(p){
  for(const dossier of ['theme','fiche'])fs.cpSync(path.join('docs/systems/noc',dossier),path.join(p,'corpus/systems/noc',dossier),{recursive:true});
 }});
 const f=g.fenetre;f.setDefaultTimeout(18000);
 let film:any;const faits:Record<string,unknown>={mode:rapide?'répétition rapide, non livrable':'prise normale'};
 const b=(nom:string)=>f.getByRole('button',{name:nom,exact:true});
 const clic=(l:Locator)=>film.cliquer(l),saisir=(l:Locator,v:string)=>film.saisir(l,v),viser=(l:Locator)=>film.viser(l);
 const choix=async(l:Locator,v:string)=>{await viser(l);await l.selectOption(v);await film.attendre(450);};
 const cocher=async(l:Locator)=>{if(!await l.isChecked()){await clic(l);await expect(l).toBeChecked();}};
 const modules=()=>f.evaluate(()=>window.appBridge!.modulesDuJeu!.lire());
 const vue=async(id:string)=>(await modules()).modules.find((m:any)=>m.id===id)!.vue as any;
 const bureau=()=>vue('noc-administration'),sourcesNoc=()=>vue('noc-sources-factions'),archives=()=>vue('noc-archives-cladogrammes'),eveil=()=>vue('noc-eveil-transcendance');
 const heros=async()=>f.evaluate(id=>(window as any).useSessionOSStore.getState().players.flatMap((p:any)=>p.characters).find((c:any)=>c.id===id),a.soren);
 const cabale=async()=>f.evaluate(id=>(window as any).useSessionOSStore.getState().campaigns.find((c:any)=>c.id===id).groupe.sheetData,a.campagne);
 const panneau=(id:string)=>f.locator(({bureau:'[data-noc-mj]',sources:'[data-noc-sources-mj]',archives:'[data-noc-archives-mj]',eveil:'[data-noc-eveil-mj]'} as any)[id]);
 const noms:Record<string,string>={bureau:'Bureau de l’Administration',sources:'Sources et factions de la Cabale',archives:'Archives et cladogrammes',eveil:'Éveil et Transcendance'};
 const ouvrir=async(id:string)=>{
  const article=f.locator('article').filter({has:f.getByRole('heading',{name:noms[id],exact:true})});
  const bouton=article.getByRole('button',{name:'Ouvrir le pupitre',exact:true});if(await bouton.count())await clic(bouton);
  await expect(panneau(id)).toBeVisible();await viser(panneau(id).getByRole('heading',{name:noms[id],exact:true}));
 };
 const photo=async(nom:string)=>{await f.screenshot({path:path.join(sortie,nom+'.jpg'),type:'jpeg',quality:88});fs.writeFileSync(path.join(sortie,nom+'.txt'),await f.locator('body').innerText());};
 const confirmerSources=async()=>{await clic(panneau('sources').getByRole('button',{name:'Confirmer au poste MJ',exact:true}));await expect.poll(async()=>(await sourcesNoc()).ecriture).toBeNull();};
 const actions:Record<string,()=>Promise<string>>={
  reperes:async()=>{
   await clic(b('Modules du jeu'));
   await expect.poll(async()=>(await modules()).modules.length).toBe(4);
   for(const nom of Object.values(noms))await expect(f.getByRole('heading',{name:nom,exact:true})).toBeVisible();
   for(const nom of Object.values(noms)){
    const article=f.locator('article').filter({has:f.getByRole('heading',{name:nom,exact:true})});
    await cocher(article.getByLabel('Soren Vale',{exact:true}));
   }
   expect((await modules()).modules.every((m:any)=>m.acces.includes(a.soren))).toBe(true);
   return 'Quatre modules NOC, pilote 2.4.0, accès Soren ouverts pendant la séance ; aucune réception Hub prétendue.';
  },
  'bureau-preparer':async()=>{
   await ouvrir('bureau');const p=panneau('bureau');
   await clic(p.getByRole('button',{name:'Nouveau formulaire',exact:true}));
   await saisir(p.getByLabel('Référence',{exact:true}),'NT-0009');
   await choix(p.getByLabel(/^Demandeur/),a.daria);
   await saisir(p.getByLabel('Rang',{exact:true}),'1');await saisir(p.getByLabel('Bureau',{exact:true}),'3');
   await saisir(p.getByLabel('Objet, secteur ou sujet',{exact:true}),'Archives du greffe du Bloc Vesper');
   await saisir(p.getByLabel('Motif',{exact:true}),'Comparer les visas du neuvième convoi.');
   await saisir(p.getByLabel('Note de la Loi',{exact:true}),'Note privée : vérifier la copie du visa.');
   expect(await p.getByLabel('Rang',{exact:true}).inputValue()).toBe('1');
   expect(await p.getByLabel('Bureau',{exact:true}).inputValue()).toBe('3');
   await viser(p.getByLabel('Objet, secteur ou sujet',{exact:true}));return 'Autorisation NT-0009, demandeuse Daria, bénéficiaire Soren ; Rang 1 et Bureau 3 saisis.';
  },
  'bureau-effets':async()=>{
   const p=panneau('bureau');await saisir(p.getByLabel('Cycle supplémentaire',{exact:true}),'1');
   await saisir(p.getByLabel('Circulation sans surveillance',{exact:true}),'1');
   await expect(p).toContainText('98');await viser(p.locator('.noc-calcul'));
   return 'Deux effets saisis : coût trois, délai sept heures, validité 98 heures dans le calcul visible.';
  },
  'bureau-deposer':async()=>{
   const p=panneau('bureau');await clic(p.getByRole('button',{name:'Commencer les démarches',exact:true}));
   await expect.poll(async()=>(await bureau()).dossiers[0]?.statut).toBe('demarches');
   const d=(await bureau()).dossiers[0];expect(d.pretA).toBe(7);expect(d.calcul.cout).toBe(3);expect(d.calcul.validite).toBe(98);
   await expect(p.getByRole('button',{name:'Délivrer le formulaire',exact:true})).toBeDisabled();
   await viser(p.getByText('Démarches terminées à l’heure 7. Heure actuelle : 0.',{exact:true}));
   return 'Demande figée, coût 3, délai 7 et délivrance désactivée avant heure 7.';
  },
  'bureau-avancer':async()=>{
   const p=panneau('bureau');await clic(p.getByText('Temps et aventure',{exact:true}));await saisir(p.getByLabel('Nouvelle heure',{exact:true}),'7');
   await clic(p.getByRole('button',{name:'Avancer le temps',exact:true}));await expect.poll(async()=>(await bureau()).heure).toBe(7);
   await expect(p.getByRole('button',{name:'Délivrer le formulaire',exact:true})).toBeEnabled();return 'Heure fictionnelle 7, délivrance autorisée.';
  },
  'bureau-delivrer':async()=>{
   const p=panneau('bureau');await clic(p.getByRole('button',{name:'Délivrer le formulaire',exact:true}));
   await expect.poll(async()=>(await bureau()).dossiers[0].statut).toBe('delivre');
   const d=(await bureau()).dossiers[0];expect([d.delivreA,d.expireA]).toEqual([7,105]);
   const document=p.getByRole('article',{name:'Document NT-0009',exact:true});await expect(document).toContainText('Délivré à l’heure 7 ; expire à l’heure 105.');await viser(document);
   return 'Document délivré à 7, expiration 105, calcul et texte du document comparés.';
  },
  'bureau-expirer':async()=>{
   const p=panneau('bureau');await saisir(p.getByLabel('Nouvelle heure',{exact:true}),'105');await clic(p.getByRole('button',{name:'Avancer le temps',exact:true}));
   await expect.poll(async()=>(await bureau()).dossiers[0].statutAffiche).toBe('expire');
   const document=p.getByRole('article',{name:'Document NT-0009',exact:true});await expect(document).toContainText('Expiré');await viser(document);
   faits.bureau={heure:105,delivreA:7,expireA:105,statut:'expire'};return 'À heure 105, document Expiré conservé au registre.';
  },
  'sources-rattacher':async()=>{
   await ouvrir('sources');const p=panneau('sources');await expect.poll(async()=>(await sourcesNoc()).reflet?.nom).toBe('Les Veilleurs du Palier');
   await clic(p.getByText('Rattacher ou modifier une Source',{exact:true}));await choix(p.getByLabel(/^Exemple sourcé/),'cube');
   await cocher(p.getByLabel('Gain déjà compris dans la fiche',{exact:true}));await clic(p.getByRole('button',{name:'Préparer le rattachement',exact:true}));
   await expect(p.getByRole('article',{name:'Aperçu des changements',exact:true})).toBeVisible();
   expect((await cabale())['assets.erudition.files']).toBe(2);return 'Rattachement du Cube préparé avec gain déjà inclus ; Fichier vaut encore 2.';
  },
  'sources-confirmer':async()=>{
   await confirmerSources();expect((await cabale())['assets.erudition.files']).toBe(2);
   await expect.poll(async()=>(await sourcesNoc()).sources.length).toBe(1);await viser(panneau('sources').getByRole('heading',{name:'Le Cube',exact:true}));
   return 'Le Cube rattaché, Fichier 2 conservé sans nouveau gain.';
  },
  'sources-utiliser':async()=>{
   await clic(panneau('sources').getByRole('button',{name:'Utiliser cette Source',exact:true}));
   const apercu=panneau('sources').getByRole('article',{name:'Aperçu des changements',exact:true});await expect(apercu).toBeVisible();
   const v=await sourcesNoc();expect(v.reflet.menace).toBe(2);expect(v.ecriture.apres.factions.find((x:any)=>x.id==='administration').cabale.traque).toBe(3);
   await viser(apercu);return 'Menace 2, Marqué prépare Administration 0 vers 3 (1 + 2).';
  },
  'sources-appliquer':async()=>{
   await confirmerSources();expect((await sourcesNoc()).factions.find((x:any)=>x.id==='administration').cabale.traque).toBe(3);
   expect((await cabale())['assets.erudition.files']).toBe(2);
   await viser(panneau('sources').getByRole('button',{name:'Ajuster Administration',exact:true}));return 'Administration Traque 3, Fichier 2 inchangé.';
  },
  'sources-faveur':async()=>{
   const p=panneau('sources');await choix(p.getByLabel(/^Faction de Nora Kelm/),'administration');
   await cocher(p.getByLabel('Nora Kelm · 2/2 Faveurs',{exact:true}));await clic(p.getByRole('button',{name:'Petite Faveur · 1 point',exact:true}));
   const v=await sourcesNoc();expect(v.ecriture.patch['network.contacts.0.favours']).toBe(1);
   expect(v.ecriture.apres.factions.find((x:any)=>x.id==='administration').cabale.traque).toBe(1);
   await viser(p.getByRole('article',{name:'Aperçu des changements',exact:true}));return 'Aperçu Nora Faveurs 2 vers 1 et Administration Traque 3 vers 1.';
  },
  'sources-payer':async()=>{
   await confirmerSources();expect((await cabale())['network.contacts.0.favours']).toBe(1);
   expect((await sourcesNoc()).factions.find((x:any)=>x.id==='administration').cabale.traque).toBe(1);
   await viser(panneau('sources').getByLabel('Nora Kelm · 1/2 Faveurs',{exact:true}));
   faits.sources={fichier:2,menace:2,traqueApresUtilisation:3,traqueApresFaveur:1,nora:1};return 'Faveur payée sur fiche de Cabale, Nora 1/2 et Traque Administration 1.';
  },
  'archives-dossier':async()=>{
   await ouvrir('archives');const p=panneau('archives');await clic(p.getByRole('button',{name:'Nouveau dossier',exact:true}));
   await saisir(p.getByLabel('Titre du dossier',{exact:true}),'Le neuvième timbre');await saisir(p.getByLabel('Cote du dossier',{exact:true}),'NT-IX');
   await saisir(p.getByLabel('Classement privé',{exact:true}),'Copies à recouper');await saisir(p.getByLabel('Note de la Loi — dossier privé',{exact:true}),'Note privée : garder la destination secrète avant révélation.');
   await clic(p.getByRole('button',{name:'Enregistrer le dossier en privé',exact:true}));
   await expect.poll(async()=>(await archives()).dossiers.length).toBe(1);return 'Dossier NT-IX enregistré en privé.';
  },
  'archives-piece':async()=>{
   const p=panneau('archives');await clic(p.getByRole('button',{name:'Nouvelle pièce',exact:true}));
   await saisir(p.getByLabel('Titre de la pièce',{exact:true}),'Le circuit du neuvième convoi');await choix(p.getByLabel('Type de pièce',{exact:true}),'cladogramme');
   await saisir(p.getByLabel('Référence de la pièce',{exact:true}),'Copie de travail NT-IX');
   await saisir(p.getByLabel('Texte destiné aux joueurs',{exact:true}),'Le greffe transmet les visas au triage. Le neuvième convoi rejoint la chambre IX.');
   await viser(p.getByLabel('Image de la pièce',{exact:true}));await p.getByLabel('Image de la pièce',{exact:true}).setInputFiles(path.join(r,'medias/chaine-des-visas.png'));
   await saisir(p.getByLabel('Légende publique',{exact:true}),'Cladogramme fictif des liens du convoi.');
   await clic(p.getByRole('button',{name:'Enregistrer la pièce en privé',exact:true}));
   await expect.poll(async()=>(await archives()).dossiers[0].pieces.length).toBe(1);
   expect((await archives()).dossiers[0].pieces[0].version).toBe(1);await expect(p.locator('img')).toBeVisible();await viser(p.locator('img'));
   return 'Cladogramme v1 et image enregistrés dans le vrai module.';
  },
  'archives-reveler':async()=>{
   const p=panneau('archives');await cocher(p.getByLabel('Soren Vale',{exact:true}));await clic(p.getByRole('button',{name:'Révéler la version enregistrée v1 à Soren Vale',exact:true}));
   await expect.poll(async()=>(await archives()).publications.length).toBe(1);expect((await archives()).publications[0].actifs).toEqual([a.soren]);
   return 'Publication v1 enregistrée pour Soren seulement ; accès réseau distinct non démontré.';
  },
  'archives-corriger':async()=>{
   const p=panneau('archives');await clic(p.getByRole('button',{name:'Modifier la pièce',exact:true}));
   await saisir(p.getByLabel('Texte destiné aux joueurs',{exact:true}),'Correction : le neuvième convoi passe par la vanne est avant la chambre IX.');
   await clic(p.getByRole('button',{name:'Enregistrer la pièce en privé',exact:true}));
   await expect.poll(async()=>(await archives()).dossiers[0].pieces[0].version).toBe(2);
   const v=await archives();expect(v.publications[0].pieceVersion).toBe(1);expect(v.publications[0].texte).toContain('Le greffe transmet');
   return 'Pièce v2 corrigée ; la publication v1 conserve son texte précédent.';
  },
  'archives-transmettre':async()=>{
   const p=panneau('archives');await cocher(p.getByLabel('Soren Vale',{exact:true}));await clic(p.getByRole('button',{name:'Révéler la version enregistrée v2 à Soren Vale',exact:true}));
   await expect.poll(async()=>(await archives()).publications.length).toBe(2);expect((await archives()).publications[1].pieceVersion).toBe(2);
   return 'Publication distincte v2 pour Soren ; deux transmissions conservées.';
  },
  'archives-retirer':async()=>{
   const p=panneau('archives');await clic(p.getByText('Transmissions du dossier',{exact:true}));await clic(p.getByRole('button',{name:'Retirer à Soren Vale — Le circuit du neuvième convoi v1',exact:true}));
   await expect.poll(async()=>(await archives()).publications[0].actifs).toEqual([]);
   expect((await archives()).publications[1].actifs).toEqual([a.soren]);faits.archives={version:2,ancienneRetiree:true,nouvelleActive:true};
   return 'Accès v1 retiré à Soren ; v2 reste active et historique conservé.';
  },
  'eveil-dossier':async()=>{
   await ouvrir('eveil');const p=panneau('eveil');await choix(p.getByLabel(/^Héros/),a.soren);
   await saisir(p.getByLabel('Illumination antérieure attestée par la Loi',{exact:true}),'Exemple préparé : Soren a gagné un point de Progression en apercevant le ciel derrière la vanne.');
   await saisir(p.getByLabel('Notes de la Loi — dossier privé',{exact:true}),'Note privée : souvenir à explorer lors du prochain intermède.');
   await clic(p.getByRole('button',{name:'Enregistrer le dossier privé',exact:true}));
   await expect.poll(async()=>(await eveil()).heros.length).toBe(1);return 'Illumination historique de Soren enregistrée ; Progression actuelle reste 4.';
  },
  'eveil-jalon':async()=>{
   const p=panneau('eveil');await saisir(p.getByLabel('Titre du jalon',{exact:true}),'Le ciel derrière la vanne');
   await saisir(p.getByLabel('Révélation à préparer',{exact:true}),'Un reflet bleu demeure dans le souvenir de Soren.');
   await clic(p.getByRole('button',{name:'Enregistrer le jalon en privé',exact:true}));await clic(p.getByRole('button',{name:'Transmettre « Le ciel derrière la vanne »',exact:true}));
   await expect.poll(async()=>(await eveil()).heros[0].publications.length).toBe(1);return 'Jalon et copie transmise au seul dossier de Soren enregistrés.';
  },
  'eveil-talents':async()=>{
   const p=panneau('eveil');await clic(p.getByRole('tab',{name:'Talents 6–7',exact:true}));await saisir(p.getByLabel('Rechercher un Talent',{exact:true}),'Artisanat');
   await expect(p.getByRole('heading',{name:'Artisanat · Technique',exact:true})).toBeVisible();return 'Référence Artisanat et effet Merveille visibles, sans appliquer automatiquement un effet.';
  },
  'eveil-projet':async()=>{
   const p=panneau('eveil');await clic(p.getByRole('tab',{name:'Merveilles et Prodiges',exact:true}));
   await saisir(p.getByLabel('Titre de la création',{exact:true}),'Le palan silencieux');await choix(p.getByLabel(/^Type de création/),'prodige');
   await saisir(p.getByLabel('Effet précis et distinction validés par la Loi',{exact:true}),'Palan portatif à lévitation');
   await saisir(p.getByLabel('Description publique',{exact:true}),'Le palan soulève silencieusement les charges des conduites.');
   await saisir(p.getByLabel('Intermède prévu',{exact:true}),'Retour au refuge après le neuvième convoi');
   await clic(p.getByRole('button',{name:'Enregistrer le projet en privé',exact:true}));
   await expect.poll(async()=>(await eveil()).heros[0].projets.length).toBe(1);expect((await heros()).sheetData.progression).toBe(4);
   return 'Prodige Lévitation en brouillon privé ; aucune dépense, Progression 4.';
  },
  'eveil-relire':async()=>{
   const p=panneau('eveil');await clic(p.getByRole('button',{name:'Relire la fiche du Héros',exact:true}));
   await expect(p.getByText('4 → 2',{exact:true})).toBeVisible();expect((await eveil()).reflet.ingenierie).toBe(6);await viser(p.getByText('4 → 2',{exact:true}));
   return 'Reflet natif : Ingénierie 6, Progression 4 vers 2, illumination attestée.';
  },
  'eveil-payer':async()=>{
   const p=panneau('eveil');await clic(p.getByRole('button',{name:'Confirmer la dépense de 2 Progression',exact:true}));
   await expect(p.getByText('Financé — à réaliser au prochain intermède',{exact:true})).toBeVisible();
   const c=await heros();expect(c.sheetData.progression).toBe(2);expect(c.sheetData.__nocRecusEveil1).toHaveLength(1);
   await expect(p.getByRole('button',{name:'Transmettre la création au Héros',exact:true})).toHaveCount(0);
   await viser(p.getByText('Financé — à réaliser au prochain intermède',{exact:true}));return 'Progression native 4 vers 2 avec reçu, projet financé mais non réalisé ni transmis.';
  },
  'eveil-realiser':async()=>{
   const p=panneau('eveil');await clic(p.getByRole('button',{name:'Marquer réalisé à l’intermède',exact:true}));
   await expect(p.getByText('Création réalisée',{exact:true})).toBeVisible();expect((await heros()).sheetData.progression).toBe(2);
   await viser(p.getByText('Création réalisée',{exact:true}));return 'Prodige réalisé à l’intermède sans second débit ; Progression reste 2.';
  },
  'eveil-transmettre':async()=>{
   const p=panneau('eveil');await clic(p.getByRole('button',{name:'Transmettre la création au Héros',exact:true}));
   await expect.poll(async()=>(await eveil()).heros[0].publications.length).toBe(2);
   expect((await eveil()).heros[0].publications[1].active).toBe(true);faits.eveil={progression:2,recus:1,projet:'realise',publications:2};
   return 'Création transmise au dossier Soren ; ajout de fonction présenté mais non exécuté.';
  },
  persistance:async()=>{
   await f.reload();await attendreLHydratation(g);await film.installer();
   await expect.poll(async()=>(await modules()).modules.length).toBe(4);
   await expect(f.getByRole('heading',{name:'Modules du jeu',exact:true})).toBeVisible({timeout:30000});
   await ouvrir('bureau');await expect(panneau('bureau').getByRole('article',{name:'Document NT-0009',exact:true})).toContainText('Expiré');
   expect((await bureau()).heure).toBe(105);
   await ouvrir('sources');await expect(panneau('sources').getByLabel('Nora Kelm · 1/2 Faveurs',{exact:true})).toBeVisible();
   expect((await cabale())['network.contacts.0.favours']).toBe(1);
   await ouvrir('archives');expect((await archives()).publications[0].actifs).toEqual([]);expect((await archives()).publications[1].actifs).toEqual([a.soren]);
   await ouvrir('eveil');await clic(panneau('eveil').getByRole('tab',{name:'Merveilles et Prodiges',exact:true}));
   await expect(panneau('eveil').getByText('Création réalisée',{exact:true})).toBeVisible();
   expect((await heros()).sheetData.progression).toBe(2);expect((await heros()).sheetData.__nocRecusEveil1).toHaveLength(1);
   faits.rechargement=true;return 'Rechargement réel : Bureau expiré, Nora 1, archives v1 retirée/v2 active, projet réalisé et Progression 2 avec un seul reçu.';
  },
 };
 try{
  await g.application.evaluate(({session})=>session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(d,cb)=>{const u=new URL(d.url);cb({cancel:!(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&['4100','4101'].includes(u.port))});}));
  const win=await g.application.browserWindow(f);await win.evaluate(w=>{w.unmaximize();w.setContentSize(1440,1000);w.webContents.setAudioMuted(true);});
  await attendreLHydratation(g);
  await expect.poll(()=>f.evaluate(()=>(window as any).useSessionOSStore.getState().activeCampaignId)).toBe(a.campagne);
  // Préparation autorisée hors prise, par la fonction native du moteur. Pas d'écriture au magasin pendant les gestes filmés.
  await f.evaluate(id=>{const w=window as any,s=w.useSessionOSStore.getState(),p=s.getActiveDriver();w.useRessourcesDeTableStore.getState().fixer(id,p.ressourcesDeTable,'Menace',2,'Exemple préparé de tournage NOC');},a.campagne);
  expect((await heros()).sheetData.progression).toBe(4);
  film=new Realisation(f,plan,j('textes-r3/lecture.json'),{source:await f.video()!.path(),lectureFichier,modeRapide:rapide});
  await film.installer();await film.demarrer();
  expect(Object.keys(actions)).toEqual(plan.sequences.map((s:any)=>s.id));
  if(rapide&&process.env.GMOS_NOC_REPERAGE_PARTIEL==='1'){
   const executes:string[]=[],nonExecutes:string[]=[];
   for(const s of plan.sequences){
    if(s.chapitre==='sources'||s.id==='persistance'){nonExecutes.push(s.id);continue;}
    await actions[s.id]();await photo(s.id);executes.push(s.id);
   }
   fs.writeFileSync(path.join(sortie,'verification-partielle.json'),JSON.stringify({executes,nonExecutes,faits,tournageFinal:false,note:'Repérage partiel sans manifeste de prises : module Sources bloqué par la casse de l’identifiant Menace.'},null,2)+'\n');
   return;
  }
  for(const s of plan.sequences){
   await film.sequence(s.id,actions[s.id]);await photo(s.id);
   fs.writeFileSync(path.join(sortie,'prises-checkpoint.json'),JSON.stringify({schemaVersion:2,mode:'texte',planSha256:film.lecture.planSha256,lectureSha256:film.lectureSha256,modeRapide:rapide,calageVerifie:false,decalageMs:null,sequences:film.prises},null,2)+'\n');
   console.log('[NOC] '+s.id+' vérifié');
  }
  fs.writeFileSync(path.join(sortie,'prises-non-calees.json'),JSON.stringify(film.terminer(),null,2)+'\n');
  fs.writeFileSync(path.join(sortie,'verification-gestes.json'),JSON.stringify({faits,limites:['Vue joueur et Hub non filmés','Appareils physiques non utilisés','Rechargement de fenêtre seulement, pas redémarrage du processus'],tournageFinal:!rapide},null,2)+'\n');
 }catch(e){await photo('diagnostic').catch(()=>{});throw e;}finally{await g.fermer();}
});
