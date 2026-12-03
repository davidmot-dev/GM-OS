import {test,expect,type Locator} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {lancerGmOs,attendreLHydratation} from '../../../../e2e/lancerGmOs';
import {Realisation} from './realisation.mjs';
const r=path.resolve('output/videos-explicatives/traveller/2026-11-30-r1');
const j=(n:string)=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8'));
test('filmer les cinq ateliers Traveller sur un profil jetable',async()=>{
 test.setTimeout(3600000);
 const plan=j('plan.json'),a=j('acteurs.json'),rapide=process.env.GMOS_TRV_REPETITION==='1';
 const sortie=path.join(r,process.env.GMOS_TRV_PRISE??(rapide?'repetition-r1':'prises-r1'));
 fs.mkdirSync(sortie);
 const sources=j('sources.json');for(const s of [...sources.fichiers,...(sources.build??[]),...(sources.preparation??[])])expect(createHash('sha256').update(fs.readFileSync(s.fichier)).digest('hex')).toBe(s.sha256);
 const g=await lancerGmOs({semence:path.join(r,'semence-tournage.json'),video:{dossier:sortie,largeur:1440,hauteur:1000},preparerLeProfil(p){
  for(const d of ['theme','fiche'])fs.cpSync(path.join('docs/systems/traveller',d),path.join(p,'corpus/systems/traveller',d),{recursive:true});
 }});
 const f=g.fenetre;f.setDefaultTimeout(18000);
 let film:any,avantRechargement:any;const faits:any={exemplePrepare:true,desDuModule:4};
 const p=f.locator('[data-pupitre-vaisseau-traveller]');
 const b=(nom:string,scope:Locator=p)=>scope.getByRole('button',{name:nom,exact:true});
 const label=(nom:string,scope:Locator=p)=>scope.getByLabel(nom,{exact:true});
 const clic=(l:Locator)=>film.cliquer(l),saisir=(l:Locator,v:string)=>film.saisir(l,v),viser=(l:Locator)=>film.viser(l);
 const choix=async(l:Locator,v:string)=>{await viser(l);await l.selectOption(v);await film.attendre(500);};
 const cadrer=async()=>{await p.locator('h2').first().evaluate(e=>e.scrollIntoView({block:'start'}));await film.attendre(700);};
 const onglet=async(nom:string)=>{await clic(p.getByRole('tab',{name:nom,exact:true}));await cadrer();};
 const vue=async()=>f.evaluate(async()=>{const v=await window.appBridge!.modulesDuJeu!.lire();return v.modules.find((m:any)=>m.id==='traveller-vaisseau')!.vue as any;});
 const photo=async(nom:string)=>{await f.screenshot({path:path.join(sortie,nom+'.jpg'),type:'jpeg',quality:90});fs.writeFileSync(path.join(sortie,nom+'.txt'),await f.locator('body').innerText());};
 const checkpoint=()=>{if(film)fs.writeFileSync(path.join(sortie,'prises-checkpoint.json'),JSON.stringify({schemaVersion:2,mode:'texte',planSha256:film.lecture.planSha256,lectureSha256:film.lectureSha256,modeRapide:rapide,calageVerifie:false,decalageMs:null,sequences:film.prises},null,2));};
 const ouvrir=async()=>{
  await expect(f.getByRole('heading',{name:'Modules du jeu',exact:true})).toBeVisible({timeout:30000});
  const article=f.locator('article').filter({has:f.getByRole('heading',{name:'Vaisseau, sauts, commerce, combat, atlas et flottes',exact:true})});
  await clic(b('Ouvrir le pupitre',article));await expect(p).toBeVisible();await cadrer();
 };
 const hex=async(nom:string)=>clic(p.getByRole('button',{name:nom,exact:true}));
 const ficheBord=()=>p.locator('[data-vaisseau-combat="voyageurs"]');
 const armer=()=>p.locator('[data-armement="voyageurs"]').locator('..');
 const actions:Record<string,()=>Promise<string>>={
  reperes:async()=>{
   await clic(f.getByRole('button',{name:'Modules du jeu',exact:true}));await ouvrir();
   for(const nom of ['Le vaisseau','Commerce','Combat','Atlas','Flotte'])await expect(p.getByRole('tab',{name:nom,exact:true})).toBeVisible();
   expect((await vue()).vaisseau).toBeNull();return 'Un module Traveller 5.0.0, cinq onglets ; état initial natif vide.';
  },
  vaisseau:async()=>{
   await choix(label('Vaisseau du livre'),'franc-marchand');await saisir(label('Nom du vaisseau'),'Noctule');await clic(b('Vaisseau du livre'));
   await expect.poll(async()=>(await vue()).vaisseau?.nom).toBe('Noctule');const v=(await vue()).vaisseau;
   expect([v.tonnage,v.saut,v.coque,v.carburant]).toEqual([200,1,80,21]);expect(v.armes).toHaveLength(0);await viser(p.locator('[data-valeurs-du-vaisseau]'));return 'Noctule : 200 t, Saut 1, coque 80, carburant 21, sans arme.';
  },
  postes:async()=>{
   for(const [role,id] of [['Pilote',a.nora],['Astrogateur',a.ilan],['Ingénieur',a.ilan]]){
    await choix(label('Rôle du poste'),role);await choix(label('Occupant du poste'),id);await clic(b('Ajouter un poste'));
   }
   await expect.poll(async()=>(await vue()).vaisseau.postes.length).toBe(3);await viser(p.getByRole('heading',{name:'Postes',exact:true}));return 'Nora Pilote ; Ilan Astrogateur et Ingénieur, trois références aux PJ conservées.';
  },
  atlas:async()=>{
   await onglet('Atlas');
   for(const [h,nom,profil] of [['0101','Sel','A788899-C'],['0102','Relais des Absents','B544548-9']]){
    await hex('Hexagone '+h);await saisir(label('Nom du nouveau monde'),nom);await saisir(label('Profil du nouveau monde'),profil);await clic(b('Noter le monde'));
    await expect.poll(async()=>(await vue()).commerce.mondes.some((m:any)=>m.nom===nom&&m.hex===h)).toBe(true);
   }
   await viser(p.locator('[data-carte-du-sous-secteur]'));return 'Deux mondes fictifs notés aux hexagones 0101 et 0102.';
  },
  proposition:async()=>{
   await hex('Hexagone 0202');await clic(b('Générer un monde ici'));await expect.poll(async()=>(await vue()).atlas.proposition.length).toBe(1);
   await saisir(label('Nom du monde proposé'),'Veille');await clic(b('Garder'));await expect.poll(async()=>(await vue()).commerce.mondes.length).toBe(3);
   expect((await vue()).atlas.proposition).toHaveLength(0);await viser(p.locator('[data-carte-du-sous-secteur]'));return 'Proposition générée puis Veille conservée ; liste de propositions vide.';
  },
  route:async()=>{
   await hex('0101 Sel');await clic(b('Escale ici'));await choix(label('Voie de communication vers'),'0102');await clic(b('Tracer ou effacer'));
   await hex('0102 Relais des Absents');await clic(b('Destination (1 parsec)'));await onglet('Commerce');
   const v=await vue();expect(v.commerce.derive.actuel.nom).toBe('Sel');expect(v.commerce.derive.destination.parsecs).toBe(1);expect(v.atlas.voies).toHaveLength(1);
   await viser(p.getByRole('heading',{name:'Escale et caisse',exact:true}));return 'Sel → Relais, un parsec au commerce, une voie dans l’atlas.';
  },
  caisse:async()=>{
   await saisir(label('Montant du mouvement'),'300000');await saisir(label('Libellé du mouvement'),'Avance de la Traverse de Sel');await clic(b('Mouvement manuel'));
   await expect.poll(async()=>(await vue()).commerce.caisse).toBe(300000);
   await clic(b('Semaine d’amarrage'));await expect.poll(async()=>(await vue()).commerce.semainesAmarrage).toBe(1);
   faits.caisseDepart=(await vue()).commerce.caisse;expect(faits.caisseDepart).toBeLessThan(300000);await viser(p.getByRole('heading',{name:'Caisse du bord',exact:true}));return `Avance 300000 Cr, amarrage débité ; caisse ${faits.caisseDepart}.`;
  },
  passagers:async()=>{
   await saisir(label('Effet du test de commerce'),'2');await saisir(label('Intendant le plus élevé'),'1');await clic(b('Chercher des passagers'));
   expect((await vue()).commerce.offres.passagers.intermediaire.nombre).toBeGreaterThan(0);
   await saisir(label('Passagers intermédiaire à embarquer'),'1');const avant=(await vue()).commerce.caisse;await clic(b('Embarquer'));
   await expect.poll(async()=>(await vue()).commerce.aBord.passagers.length).toBe(1);expect((await vue()).commerce.caisse).toBeGreaterThan(avant);return 'Un passager intermédiaire à bord, passage encaissé, capacité occupée.';
  },
  fret:async()=>{
   await clic(b('Chercher du fret'));const v=await vue(),caisse=v.commerce.caisse;
   await clic(b('Accepter').last());
   await expect.poll(async()=>(await vue()).commerce.aBord.lots.length).toBe(1);expect((await vue()).commerce.caisse).toBe(caisse);faits.fret=(await vue()).commerce.aBord.lots[0];return 'Lot entier accepté ; caisse inchangée avant livraison.';
  },
  fournisseur:async()=>{
   await saisir(label('Effet de la recherche'),'2');await saisir(label('Courtier du Voyageur'),'2');await clic(b('Trouver un fournisseur'));
   const champ=p.getByRole('spinbutton',{name:/^Tonnes de .* à acheter$/}).first();await saisir(champ,'1');const avant=(await vue()).commerce.caisse;
   await clic(champ.locator('xpath=ancestor::tr').getByRole('button',{name:'Acheter',exact:true}));
   await expect.poll(async()=>(await vue()).commerce.aBord.marchandises.length).toBe(1);expect((await vue()).commerce.caisse).toBeLessThan(avant);return 'Une tonne achetée chez le fournisseur ; caisse débitée et origine conservée.';
  },
  'saut-preparer':async()=>{
   await onglet('Le vaisseau');await saisir(label('Parsecs'),'1');await clic(b('Préparer le saut'));
   await expect.poll(async()=>(await vue()).saut?.etape).toBe('astrogation');await viser(p.locator('[data-etape-astrogation]'));return 'Saut 1 préparé, besoin 20 tonnes, étape Astrogation.';
  },
  astrogation:async()=>{
   await saisir(label('Effet de l’Astrogation'),'2');await clic(b('Valider',p.locator('[data-etape-astrogation]')));
   await expect.poll(async()=>(await vue()).saut.etape).toBe('ingenieur');expect((await vue()).saut.mdChaine).toBe(2);await viser(p.locator('[data-etape-ingenieur]'));return 'Astrogation Effet 2, MD de chaîne +2 à l’Ingénieur.';
  },
  ingenieur:async()=>{
   await saisir(label('Effet de l’Ingénieur'),'1');await clic(b('Valider',p.locator('[data-etape-ingenieur]')));
   await expect.poll(async()=>(await vue()).saut.etape).toBe('en-saut');expect((await vue()).vaisseau.carburant).toBe(1);expect((await vue()).saut.heures).toBe(172);
   await viser(p.locator('[data-issue-du-saut]'));return 'Saut réussi, 148 + six dés de 4 = 172 heures, carburant 21 → 1.';
  },
  arrivee:async()=>{
   await clic(b('Sortie de l’Espace-S'));await expect.poll(async()=>(await vue()).saut).toBeNull();await onglet('Atlas');await hex('0102 Relais des Absents');await clic(b('Escale ici'));await onglet('Commerce');
   expect((await vue()).commerce.derive.actuel.nom).toBe('Relais des Absents');await onglet('Atlas');await hex('0202 Veille');await clic(b('Destination (1 parsec)'));await onglet('Commerce');return 'Saut clos ; escale au Relais, prochaine destination Veille : panneau des contrats accessible.';
  },
  livraison:async()=>{
   const avant=(await vue()).commerce.caisse;await clic(b('Livrer à Relais des Absents'));
   await expect.poll(async()=>(await vue()).commerce.aBord.lots.length).toBe(0);expect((await vue()).commerce.aBord.passagers).toHaveLength(0);
   expect((await vue()).commerce.caisse).toBe(avant+faits.fret.tonnes*faits.fret.prixParTonne);return 'Fret payé à la livraison, passager débarqué, contrats libérés.';
  },
  vente:async()=>{
   await saisir(label('Effet de la recherche'),'2');await saisir(label('Courtier du Voyageur'),'2');await clic(b('Trouver un acheteur'));
   const avant=(await vue()).commerce.caisse;await clic(b('Vendre ici'));await expect.poll(async()=>(await vue()).commerce.aBord.marchandises.length).toBe(0);expect((await vue()).commerce.caisse).toBeGreaterThan(avant);return 'Une tonne revendue au Relais ; paiement et retrait de soute vérifiés.';
  },
  ravitailler:async()=>{
   await onglet('Le vaisseau');await saisir(label('Tonnes de carburant'),'20');await clic(b('Ravitailler'));
   await expect.poll(async()=>(await vue()).vaisseau.carburant).toBe(21);expect((await vue()).carburantAchete).toBe(10000);await viser(p.locator('[data-periode]'));return '20 t raffinées, réservoir 21, compte carburant 10000 Cr porté à la période.';
  },
  maintenance:async()=>{
   const v=await vue(),total=v.derive.periode.total;faits.maintenance=total;await viser(p.locator('[data-periode]'));await clic(b('Payée'));
   await expect.poll(async()=>(await vue()).periodes.length).toBe(1);expect((await vue()).commerce.caisse).toBe(v.commerce.caisse-total);expect((await vue()).carburantAchete).toBe(0);await viser(p.locator('[data-periodes-passees]'));return `Période ${total} Cr débitée, historique conservé, compte carburant remis à zéro.`;
  },
  armement:async()=>{
   await onglet('Combat');await choix(label('Monture à ajouter'),'tourelle-simple');await clic(b('Ajouter'));
   await choix(label('Tourelle simple, place 1'),'laser-pulse');await expect.poll(async()=>(await vue()).vaisseau.armes[0]?.armes[0]).toBe('laser-pulse');await viser(p.locator('[data-armement="voyageurs"]'));return 'Une tourelle simple, laser pulsé ; un Point d’emport utilisé sur deux.';
  },
  adversaire:async()=>{
   await saisir(label('Pilote des Voyageurs'),'2');await clic(b('Commencer le combat'));await choix(label('Adversaire du livre'),'corvette-de-patrouille');await saisir(label('Nom de l’adversaire'),'Vigie');await choix(label('Portée de départ'),'courte');await clic(b('Ajouter un adversaire'));
   await expect.poll(async()=>(await vue()).combat.adversaires.length).toBe(1);await viser(p.locator('[data-vaisseau-combat]').last());return 'Vigie, Corvette du livre, à courte portée ; équipage et armement natifs.';
  },
  initiative:async()=>{
   await saisir(label('Total de 2D + Pilote'),'12');await saisir(label('Effet de Tactique'),'1');await saisir(label('Niveau de Pilote'),'2');await clic(b('Lancer l’Initiative'));expect((await vue()).ordre[0].id).toBe('voyageurs');
   await expect.poll(async()=>(await vue()).combat.phase).toBe('manoeuvre');await clic(b('Phase suivante'));await expect.poll(async()=>(await vue()).combat.phase).toBe('attaque');await viser(p.locator('[data-etat-du-combat]'));return 'Initiative des deux camps établie ; manœuvre passée, phase attaque.';
  },
  'tir-pj':async()=>{
   const v=await vue();await viser(p.locator('[data-md-attaque]'));await saisir(label('Effet de l’attaque'),'3');await clic(b('Valider',p.locator('[data-attaque-voyageurs]')));
   await expect.poll(async()=>(await vue()).combat.adversaires[0].coque).toBeLessThan(v.combat.adversaires[0].coque);await viser(p.locator('[data-journal-du-combat]'));faits.tirPJ=(await vue()).journal.at(-1);return 'Effet 3 saisi ; dégâts du laser et blindage appliqués à la coque de Vigie.';
  },
  'tir-adverse':async()=>{
   const v=await vue();await clic(b('Tirer',p.locator('[data-attaque-adversaire]')));await expect.poll(async()=>(await vue()).vaisseau.coque).toBeLessThan(v.vaisseau.coque);
   faits.coqueApresCombat=(await vue()).vaisseau.coque;faits.tirAdverse=(await vue()).journal.at(-1);await viser(p.locator('[data-journal-du-combat]'));await film.attendre(5000);await viser(ficheBord());expect(faits.coqueApresCombat).toBe(70);expect((await vue()).vaisseau.poussee).toBe(0);return `Jet de Vigie et dégâts natifs au journal ; Noctule coque ${faits.coqueApresCombat}/80 et Poussée 0.`;
  },
  'fin-combat':async()=>{
   await clic(b('Phase suivante'));await expect.poll(async()=>(await vue()).combat.phase).toBe('actions');await clic(b('Phase suivante'));await expect.poll(async()=>(await vue()).combat.round).toBe(2);await clic(b('Terminer le combat'));
   await expect.poll(async()=>(await vue()).combat).toBeNull();expect((await vue()).vaisseau.coque).toBe(faits.coqueApresCombat);await viser(ficheBord());return 'Round 2 engagé puis combat clos ; dommages de Noctule conservés.';
  },
  'garde-haute':async()=>{
   await choix(label('Monture à ajouter'),'baie-p');await choix(label('Arme de la monture'),'baie-p-torpilles');await clic(b('Ajouter'));await choix(label('Munition, petite baie'),'t-nucleaire');
   await expect.poll(async()=>(await vue()).vaisseau.armes.length).toBe(2);await expect(p.locator('[data-points-d-emport]')).toContainText('2 / 2');await viser(p.locator('[data-armement="voyageurs"]'));await film.attendre(4000);
   await label('Munition, petite baie').press('Tab');await expect(b('Retirer la petite baie')).toBeFocused();await b('Retirer la petite baie').press('Enter');await film.attendre(1000);await expect.poll(async()=>(await vue()).vaisseau.armes.length).toBe(1);return 'Petite baie nucléaire montrée puis retirée au clavier (Tab, Entrée sur ×) ; la tourelle reste.';
  },
  flotte:async()=>{
   await onglet('Flotte');await choix(label('Portée de départ de la bataille'),'courte');await clic(b('Commencer la bataille'));
   for(const camp of ['a','b']){await choix(label('Fiche de départ, camp '+camp),'corvette-de-patrouille');await clic(b('Ajouter',p.locator(`[data-flotte="${camp}"]`)));}
   await expect.poll(async()=>(await vue()).flotte.unites.length).toBe(2);await viser(p.locator('[data-etat-de-la-bataille]'));return 'Deux corvettes, une par camp, bataille à courte portée et en préparation.';
  },
  'armes-flotte':async()=>{
   for(const camp of ['a','b']){
    const carte=p.locator(`[data-flotte="${camp}"] [data-unite-de-flotte]`);await clic(b('Fiche',carte));
    await choix(label('Système d’armes',carte),'tourelle');await choix(label('Arme de flotte',carte),'faisceau-particules');await clic(b('Ajouter l’arme',carte));
    await expect.poll(async()=>(await vue()).flotte.unites.find((u:any)=>u.camp===camp).armes.some((a:any)=>a.arme==='faisceau-particules')).toBe(true);await clic(b('Fiche',carte));
   }
   return 'Un faisceau de particules ajouté par l’interface à chaque corvette de démonstration.';
  },
  'fiche-flotte':async()=>{
   const carte=p.locator('[data-flotte="a"] [data-unite-de-flotte]');await clic(carte.getByRole('button',{name:/^Faire de .* le vaisseau amiral$/}));await clic(b('Fiche',carte));
   await expect(carte.locator('[data-fiche-de-flotte]')).toBeVisible();await viser(carte.locator('.trv-calcule'));expect((await vue()).flotte.camps.a.amiral).toBe((await vue()).flotte.unites[0].id);await film.attendre(4000);return 'Fiche calculée dépliée pendant la lecture ; corvette alliée désignée vaisseau amiral.';
  },
  'initiative-flotte':async()=>{
   await clic(b('Fiche',p.locator('[data-flotte="a"] [data-unite-de-flotte]')));
   await saisir(label('2D de l’Initiative'),'8');await saisir(label('Effet de Tactique (navale)'),'1');await clic(b('Lancer l’Initiative'));await expect.poll(async()=>(await vue()).flotte.phase).toBe('manoeuvre');await clic(b('Étape suivante'));await expect.poll(async()=>(await vue()).flotte.phase).toBe('attaque');await viser(p.locator('[data-etat-de-la-bataille]'));return 'Initiative 2D 8 + Tactique Effet 1 ; phase attaque du premier round.';
  },
  'tir-flotte':async()=>{
   const v=await vue();await choix(label('Système d’armes engagé'),v.flotte.unites[0].armes.find((a:any)=>a.arme==='faisceau-particules').id);await viser(p.locator('[data-formule-de-tir]'));await clic(p.locator('[data-tir-de-flotte]').getByRole('button',{name:/^Résoudre le tir/}));
   const u=(await vue()).flotte.unites;await choix(label('Unité qui tire'),u[1].id);await choix(label('Système d’armes engagé'),u[1].armes.find((a:any)=>a.arme==='faisceau-particules').id);await viser(p.locator('[data-formule-de-tir]'));await clic(p.locator('[data-tir-de-flotte]').getByRole('button',{name:/^Résoudre le tir/}));
   const apres=await vue();expect(apres.flotte.fiches[u[0].id].coqueRestante).toBeLessThan(v.flotte.fiches[u[0].id].coqueRestante);expect(apres.flotte.fiches[u[1].id].coqueRestante).toBeLessThan(v.flotte.fiches[u[1].id].coqueRestante);await viser(p.locator('[data-journal-de-flotte]'));return 'Un tir standard de chaque camp, formule et dégâts natifs appliqués aux deux coques ajustées.';
  },
  moral:async()=>{
   await clic(b('Étape suivante'));await expect.poll(async()=>(await vue()).flotte.phase).toBe('actions');const m=p.locator('[data-moral-du-round]');
   for(let i=0;i<2;i++)await clic(m.getByRole('button',{name:'Test de Moral',exact:true}).nth(i));await choix(label('Compétence du round, Flotte des Voyageurs'),'2');
   expect((await vue()).flotte.camps.a.moral.competence).toBe(2);await viser(m);return 'Moral des deux flottes tiré ; Compétence alliée +2 choisie manuellement pour le round suivant.';
  },
  'round-flotte':async()=>{
   await clic(b('Étape suivante'));await expect.poll(async()=>(await vue()).flotte.round).toBe(2);await viser(p.locator('[data-etat-de-la-bataille]'));avantRechargement=await vue();faits.caisseFinale=avantRechargement.commerce.caisse;return 'Bataille conservée au round 2, phase manœuvre ; données prêtes pour le contrôle de persistance.';
  },
  persistance:async()=>{
   await f.reload();await attendreLHydratation(g);await film.installer();await ouvrir();
   const v=await vue();for(const cle of ['vaisseau','commerce','saut','periodes','flotte'])expect(v[cle]).toEqual(avantRechargement[cle]);
   await onglet('Le vaisseau');await viser(p.locator('[data-valeurs-du-vaisseau]'));await film.attendre(4000);await onglet('Commerce');await viser(p.getByRole('heading',{name:'Caisse du bord',exact:true}));await film.attendre(4000);await onglet('Flotte');await viser(p.locator('[data-etat-de-la-bataille]'));faits.rechargement=true;return 'Rechargement réel : vaisseau, caisse, cargaison, saut clos, maintenance et bataille round 2 identiques.';
  },
 };
 try{
  await g.application.evaluate(({session})=>session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(d,cb)=>{const u=new URL(d.url);cb({cancel:!(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&['4100','4101'].includes(u.port))});}));
  await attendreLHydratation(g);await expect.poll(()=>f.evaluate(()=>(window as any).useSessionOSStore.getState().activeCampaignId)).toBe(a.campagne);
  const win=await g.application.browserWindow(f);await win.evaluate(w=>{w.unmaximize();w.setContentSize(1440,1000);w.webContents.setZoomFactor(1);w.webContents.setAudioMuted(true);});
  // Exemple annoncé : seule la source de dés du processus jetable est préparée, sans modifier le produit ni ses magasins.
  await g.application.evaluate(()=>{(globalThis as any).__randomFilm= Math.random;Math.random=()=>0.5;});
  const lectureFichier=path.join(r,'textes-r6/lecture.json');film=new Realisation(f,plan,j('textes-r6/lecture.json'),{source:await f.video()!.path(),lectureFichier,modeRapide:rapide});await film.installer();await film.demarrer();
  expect(Object.keys(actions)).toEqual(plan.sequences.map((s:any)=>s.id));
  for(const s of plan.sequences){await film.sequence(s.id,actions[s.id]);checkpoint();await photo(s.id);console.log('[TRV] '+s.id+' vérifié');}
  fs.writeFileSync(path.join(sortie,'prises-non-calees.json'),JSON.stringify(film.terminer(),null,2));
  fs.writeFileSync(path.join(sortie,'verification-gestes.json'),JSON.stringify({faits,tournageFinal:!rapide,limites:['Exemple préparé, dés de module 4 ; aucun test de compétence joué','Vue MJ seulement, tablette et réseau physique non démontrés','Rechargement de fenêtre, pas redémarrage du processus','Deux unités de flotte pour illustrer les règles']},null,2));
  fs.writeFileSync(path.join(sortie,'vue-finale.json'),JSON.stringify(await vue(),null,2));
  if(fs.existsSync(path.join(g.profil,'modules-du-jeu')))fs.cpSync(path.join(g.profil,'modules-du-jeu'),path.join(sortie,'modules-natifs'),{recursive:true});
 }catch(e){checkpoint();await photo('diagnostic').catch(()=>{});throw e;}finally{
  await g.application.evaluate(()=>{if((globalThis as any).__randomFilm){Math.random=(globalThis as any).__randomFilm;delete(globalThis as any).__randomFilm;}}).catch(()=>{});await g.fermer();
 }
});



