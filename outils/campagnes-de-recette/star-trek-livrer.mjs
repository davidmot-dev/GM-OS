import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import AdmZip from 'adm-zip';import {empreinte} from './archives-de-recette.mjs';
const r=path.resolve('output/campagnes-tests/star-trek'),j=n=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8')),e=(n,x)=>fs.writeFileSync(path.join(r,n),typeof x==='string'?x.trimEnd()+'\n':JSON.stringify(x,null,2)+'\n');
const pr=j('provenance.json'),ar=pr.campagne,tests=j('verification-tests-lies.json'),medias=j('verification-medias.json'),revue=j('verification-relecture.json');
for(const x of [tests,medias,revue,j('verification-plugin.json'),j('verification-controles.json')])assert.equal(x.archiveSha256,ar.sha256);assert.equal(empreinte(fs.readFileSync(path.join(r,ar.fichier))),ar.sha256);assert.equal(tests.total,145);assert.equal(tests.reussis,145);assert.equal(tests.echecs,0);assert.equal(revue.rendusExaminees,true);assert.equal(revue.narrationRelue,true);for(const a of medias.captures)assert.equal(empreinte(fs.readFileSync(path.join(r,a.fichier))),a.sha256);
e('ANOMALIES-CONNUES.md',`# Constats et limites — Star Trek Adventures 2e

Les **145 contrôles ciblés réussissent, aucun échec**. Le contrôleur natif du pilote ne renvoie aucun constat. Cela ne certifie pas une application sans bugs ni une partie jouée.

## Préparation des réserves après import

Le format de campagne courant ne transporte pas les valeurs du magasin de réserves de table. Le départ du pilote seul est Impulsion0/Menace2. Le MJ doit préparer **Impulsion0/Menace6 pour les trois héros présents**. Six fiches PJ existent avec les profils de recette ; Nouveau scénario peut donc annoncer12Menace. Lire la confirmation et ajuster au nombre réellement présent, ou annuler pendant un atelier. Ne jamais annoncer les valeurs6 ou12 comme déjà importées.

## Limites des gestes et restauration

- Début de séance, Fin de scène, Nouveau scénario et Nouvelle scène des vaisseaux sont des gestes collectifs. Ils ne rétablissent pas le seul atelier. Nexus Remplacer réimporte toute la campagne.
- Les champs scalaires de recette se restaurent manuellement. Les blessures nommées RECETTE passent par les gestes natifs de soin ; ne pas importer les objets internes. L’historique des reçus n’a pas de reset local générique promis.
- Les coches d’une tâche n’ont pas de remise à zéro dans le formulaire courant. Recréer seulement une tâcheRECETTE identique et relever son nouvelID si l’on répète depuis0 ; conserver les tâches narratives. Une commande locale de moteur rétablissant ses données est testée en mémoire, pas présentée comme un bouton disponible.
- Les demandes LCARS résolues restent dans l’historique. Retirer seulement la publication d’essai, cacher la cible, rétablir les postes et fermer les accès. Ne pas archiver toutes les demandes ou importer toute une préparation pour effacer un essai.
- Réparer les seules brèches de la CibleRECETTE et rétablir son énergie/Boucliers. Si un état exact n’est pas rétablissable à l’écran, consigner cette limite ou recréer cette seule cible ; aucune réinitialisation du module entier.

## Ce que le MJ continue d’arbitrer

LCARS transmet des intentions et des rapports : aucun jet, tir, soin ou déplacement automatique. Les tâches se lancent au panneau ; les impacts et dégâts se reportent dans Opérations après leur résolution. Les coûts indiqués par le module ne prélèvent pas automatiquement les réserves globales. L’aide à énergie redirigée ne garantit pas un changement de la réserve d’énergie du module ; complications doublées et certaines relances d’aide restent manuelles.

Les noms de talents, traits et idéaux n’exécutent pas leurs effets. Profils aux valeurs choisies : budgets et plafonds partiels contrôlés, pas parcours de vie complet certifié. Les dossiers narratifs de PNJ possèdent des champs techniques génériques qui ne sont pas des PV ou dégâts de Star Trek ; Accord n’a pas de corps chiffré à combattre. Définir un véritable rang/profil si une situation jouée le demande. Les vaisseaux sont originaux, sans certification d’un modèle officiel.

Le corpus n’est pas intégralement marqué relu. Les statuts exacts sont joints dans provenance.json ; les références sont complétées par le manuel et les moteurs natifs. Aucune nouvelle relecture intégrale du PDF revendiquée.

## Non exécuté

Import/sauvegarde/rechargement dans Electron, fiche HTML dans Electron, transport réel des jets et modules, droits visibles en interface, Hub360/768/1180, appareils physiques, audio/voix, IA/TTS et partie humaine. Le service des modules a tourné **en mémoire avec stockage fictif**, sans service réseau. Caviardage et projections sont contrôlés dans ce périmètre, pas un audit global de confidentialité ou de transport.

Archive : ${ar.fichier}
SHA-256 : ${ar.sha256}
`);
e('RAPPORT-DE-VERIFICATION.md',`# Rapport — Les Voix de Nacre

**LOT PRÉPARÉ**, sans import dans la fenêtre Electron ni recette humaine. **145 contrôles ciblés réussis, zéro échec.**

Archive : ${ar.fichier}
SHA-256 : ${ar.sha256}
Pilote inchangé2.0.0 : ${pr.pilote.sha256}

## Contrôles exécutés

- Structure Nexus v1 partielle par l’utilitaire du plugin ; manifeste natif, unicité de campagne, liens/IDs, 43 médias embarqués et leurs empreintes. Le lien Notebook du pilote reste une métadonnée non consultée.
-36champs exacts plus suivi créé par lireStarTrek, types et naissance par naissanceDansLeJeu. Santé modèle blessures, Stress initial0/maxForme. Budgets partiels56/16 et plafonds des héros.
- Fonctions pures et tests natifs du panneau : tâches, spécialisation, complications, assistance, Détermination, Stress, blessures/soins, Réputation, réserves et paiements. Tests natifs de LCARS et des opérations, ainsi que de la vue de tablette des opérations.
- Import Nexus réel **en mémoire** : une campagne ajoutée, anciens PJ/avatars/campagne fictifs conservés ; sauvegarde construite puis acceptée par validateSession. Les instances de modules suivent un autre raccord : importées séparément par le vrai ServiceDesModules en mémoire, autres campagnes de modules conservées, accès fermés après restauration et préparation conservée.
- LCARS : états construits par ses commandes natives, sept postes répartis, vues sans rapports préparés ni cibles cachées ; demande privée, partage volontaire, retrait de publication et cible remise à son état, avec historique conservé.
- Opérations : trois vaisseaux créés par commandes, dérivées, attaque synthétique franchissant moitié/quart/zéro, deux brèches et secousse ; vaisseau narratif intact. Impacts d’une seule tâche de recette puis restauration moteur de cette tâche avec objets narratifs conservés ; journal conservé. Cette restauration de données n’est pas un bouton de formulaire.
- Restauration scalaire : DéterminationJET1→0→1 par updateCharacter, puis sérialisation ; TEMOIN_FICTION et Présence11d’Élia préservés. Pas un rechargement Electron.
- Correspondance HTML pure aller-retour, suivi interne conservé par fusion. Caviardage des marqueurs fictifs MJ/indices cachés, projections LCARS et Opérations et refus de commandes joueur ; GM-05 vérifié dans ce périmètre seulement.
-43médias décodés et rendus par Edge hors ligne ; onze planches examinées par IA. Documents et plans sans échelle, cartouches typographiques, bannière existante. Aucun portrait illustré ou son supplémentaire annoncé.
- Relecture éditoriale IA de la continuité, des pistes alternatives, des deux ordres observatoire/Jardins et des quatre fins.67cas humains laissés NON TESTÉ.

## Contenu

Une campagne, douze séances prévues, quatre actes narratifs de36scènes et dix ateliers hors fiction. Trois héros nouveaux et trois profils de recette, douze PNJ/dossiers, dix lieux,26indices et trois rencontres préparées. LCARS0.5.0/données2 :14cibles,4officiers préparés, aucun échange déjà joué. Opérations1.0.0/données1 :3vaisseaux,5tâches et2défis, sans effort déjà coché. Aucun module Alien, table Table-OS ou paquet ajouté.

Fiche HTML/correspondance inchangées et sources de reproduction jointes. Statuts de relecture du corpus explicités ; aucune nouvelle relecture intégrale du livre. **Réserves de table à préparer séparément après import**, voir LIRE-MOI.md.

## Contrôles non exécutés

Fenêtre Electron, sauvegarde/rechargement réel, HTML embarqué, réseau/tablettes physiques, trois tailles de Hub, droits effectifs à l’écran, audio, voix, IA/TTS, matériel et partie. Les résultats humains ne sont pas préremplis. Aucune absence générale de bug ou fuite n’est certifiée.
`);
let guide=fs.readFileSync(path.join(r,'LIRE-MOI.md'),'utf8').split('\n## Vérification de cette livraison')[0];guide+='\n## Vérification de cette livraison\n\n145 contrôles ciblés réussis. Nexus et service des modules essayés en mémoire, sauvegarde construite validée, médias rendus et relus ; Electron, réseau/tablettes et recette humaine NON EXÉCUTÉS. Les67cas restent NON TESTÉ. Lire ANOMALIES-CONNUES.md pour les limites des réserves, du suivi et de la restauration locale.\n';e('LIRE-MOI.md',guide);
e('REPRODUIRE.md',`# Reproduire le lot

Depuis un dépôt GM-OS compatible, avec ses dépendances déjà installées : remettre les fichiers reproduction/ sous outils/campagnes-de-recette/. Fournir pilote, bannière, corpus, moteurs des modules, HTML/correspondance et fonctions natives aux empreintes documentées.

    node outils/campagnes-de-recette/star-trek.mjs --regenerer
    node outils/campagnes-de-recette/star-trek-executer-tests.mjs
    node outils/campagnes-de-recette/star-trek-verifier.mjs

Toute régénération invalide les rapports liés aux anciennes empreintes. Relire l’histoire et les43rendus ; écrire verification-relecture.json lié au SHA courant avec rendusExaminees/narrationRelue, puis :

    node outils/campagnes-de-recette/star-trek-livrer.mjs

Vitest utilise --maxWorkers=4. Le fichier star-trek.setup.ts donne à AdmZip le Uint8Array de Node dans jsdom ; aucune modification applicative nécessaire. Les modules sont commandés et validés en mémoire, pas importés dans un profil privé. Rendus Edge hors ligne ; aucun paquet ou service réseau à installer/lancer. L’utilitaire Python joint n’effectue qu’un contrôle structurel partiel. Date technique fixe : ${pr.dateFixe}, distincte de la chronologie de fiction.
`);
for(const n of ['ANOMALIES-CONNUES.md','RAPPORT-DE-VERIFICATION.md','LIRE-MOI.md','REPRODUIRE.md','ETATS-DE-REFERENCE.md','CAMPAGNE-DU-MENEUR.md']){let t=fs.readFileSync(path.join(r,n),'utf8');for(const[a,b]of [['pilote2','pilote 2'],['inchangé2','inchangé 2'],['-36champs','- 36 champs'],['-43médias','- 43 médias'],['de36scènes','de 36 scènes'],[',26indices',', 26 indices'],['Les67cas','Les 67 cas'],['.67cas','. 67 cas'],['LCARS0.5','LCARS 0.5'],['Opérations1.0','Opérations 1.0'],[':14cibles,4officiers',': 14 cibles, 4 officiers'],[':3vaisseaux,5tâches et2défis',': 3 vaisseaux, 5 tâches et 2 défis'],['les43rendus','les 43 rendus'],['acteI','acte I'],['Présence11d','Présence 11 d'],['DéterminationJET1','Détermination JET 1'],['Impulsion0','Impulsion 0'],['Menace6','Menace 6'],['Menace2','Menace 2'],['12Menace','12 Menace'],['6donc12','6 donc 12'],['de8cases','de 8 cases'],['défiRECETTE6','défi RECETTE 6'],['ses champs génériquesHP10','ses champs génériques HP 10'],['séances4et5','séances 4 et 5'],['à0','à 0'],['depuis0','depuis 0'],['nouvelID','nouvel ID'],['tâcheRECETTE','tâche RECETTE'],['CibleRECETTE','Cible RECETTE'],['Hub360','Hub 360']])t=t.replaceAll(a,b);e(n,t);}
fs.mkdirSync(path.join(r,'fiche'),{recursive:true});fs.copyFileSync('docs/fiches/Star Trek/star_trek_adventures_2e_dossier_personnel_interactif_recale_v2.html',path.join(r,'fiche/star-trek-dossier-personnel-interactif.html'));fs.copyFileSync('docs/systems/star-trek/fiche/correspondance.json',path.join(r,'fiche/correspondance.json'));
const extras=['star-trek.test.ts','star-trek.setup.ts','vitest-star-trek.config.mts','star-trek-executer-tests.mjs','star-trek-verifier.mjs','star-trek-livrer.mjs'];for(const n of extras)fs.copyFileSync(path.join('outils/campagnes-de-recette',n),path.join(r,'reproduction',n));fs.copyFileSync('C:/Users/david/.codex/plugins/cache/created-by-me-remote/gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/scripts/gmos_bundle.py',path.join(r,'reproduction/gmos_bundle.py'));
pr.sourcesControles=extras.map(n=>({fichier:'outils/campagnes-de-recette/'+n,sha256:empreinte(fs.readFileSync('outils/campagnes-de-recette/'+n))}));pr.dependancesFiche={html:'fiche/star-trek-dossier-personnel-interactif.html',htmlSha256:empreinte(fs.readFileSync(path.join(r,'fiche/star-trek-dossier-personnel-interactif.html'))),correspondanceSha256:empreinte(fs.readFileSync(path.join(r,'fiche/correspondance.json')))};e('provenance.json',pr);
const files=[ar.fichier,'Star-Trek-2.0.0.gmos-driver','LIRE-MOI.md','CAMPAGNE-DU-MENEUR.md','MATRICE-COUVERTURE.md','matrice-couverture.json','CAHIER-DE-RECETTE.md','cas-de-recette.json','resultats.csv','ETATS-DE-REFERENCE.md','RAPPORT-DE-VERIFICATION.md','ANOMALIES-CONNUES.md','provenance.json','REPRODUIRE.md','verification-tests-lies.json','verification-controles.json','verification-vitest.json','verification-plugin.json','verification-medias.json','verification-relecture.json'];for(const dir of ['reproduction','fiche'])for(const f of fs.readdirSync(path.join(r,dir)))files.push(dir+'/'+f);for(const f of fs.readdirSync(path.join(r,'captures')).filter(f=>f.endsWith('.jpg')))files.push('captures/'+f);
const hashes=Object.fromEntries(files.map(n=>[n,empreinte(fs.readFileSync(path.join(r,n)))]));e('empreintes.json',hashes);files.push('empreintes.json');const z=new AdmZip();for(const f of files)z.addFile(f,fs.readFileSync(path.join(r,f)));for(const en of z.getEntries())en.header.time=new Date(pr.dateFixe);assert.equal(z.getEntries().filter(e=>e.entryName.endsWith('.gmos')).length,1);
const nom='Star-Trek-Les-Voix-de-Nacre-Campagne-de-test.zip';z.writeZip(path.join(r,nom));const relire=new AdmZip(path.join(r,nom));for(const[f,h]of Object.entries(hashes))assert.equal(empreinte(relire.readFile(f)),h,f);assert.equal(empreinte(relire.readFile(ar.fichier)),ar.sha256);assert.equal((relire.readAsText('resultats.csv').match(/NON TESTÉ/g)??[]).length,67);
e('verification-emballage.json',{zip:nom,sha256:empreinte(fs.readFileSync(path.join(r,nom))),octets:fs.statSync(path.join(r,nom)).size,campagnes:1,fichiers:files.length,empreintesVerifiees:Object.keys(hashes).length,archive:ar,testsAutomatiques:tests.total,reussis:tests.reussis,echecs:0,recetteHumaine:'NON TESTÉ',electron:'NON EXÉCUTÉ',hub:'NON EXÉCUTÉ'});console.log(JSON.stringify(j('verification-emballage.json')));
