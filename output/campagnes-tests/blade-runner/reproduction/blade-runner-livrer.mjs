import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import AdmZip from 'adm-zip';import {empreinte} from './archives-de-recette.mjs';
const r=path.resolve('output/campagnes-tests/blade-runner'),j=n=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8')),e=(n,x)=>fs.writeFileSync(path.join(r,n),typeof x==='string'?x.trimEnd()+'\n':JSON.stringify(x,null,2)+'\n');
const pr=j('provenance.json'),ar=pr.campagne,tests=j('verification-tests-lies.json'),medias=j('verification-medias.json'),revue=j('verification-relecture.json');
for(const x of [tests,medias,revue,j('verification-plugin.json'),j('verification-controles.json')])assert.equal(x.archiveSha256,ar.sha256);assert.equal(empreinte(fs.readFileSync(path.join(r,ar.fichier))),ar.sha256);assert.equal(tests.total,133);assert.equal(tests.reussis,133);assert.equal(tests.echecs,0);assert.equal(revue.rendusExaminees,true);assert.equal(revue.narrationRelue,true);for(const a of medias.captures)assert.equal(empreinte(fs.readFileSync(path.join(r,a.fichier))),a.sha256);
e('ANOMALIES-CONNUES.md',`# Constats et limites — Blade Runner

Les **133 contrôles ciblés réussissent**, aucun échec ; le contrôle natif du pilote2.1.0 ne renvoie aucun constat. Cela ne certifie ni l’absence de bugs ni une partie jouée.

## Tables et horloge

Le pilote ne contient aucune lootTable. Les quatre tables critiques attendues dans Table-OS doivent être vérifiées sur le poste, sans supposer leur installation. Les tables communes ne sont pas des données de cette archive. Le lot n’en crée ni ne remplace aucune. Voir DEPENDANCES-TABLE-OS.md, casTBL-01 ; les tirages de ces tables en Electron restent NON EXÉCUTÉS.

BLESSE porte une plaie **synthétique RECETTE**, avec limiteRound et guérisonsemaine, créée par les fonctions natives. Son effet est un texte d’essai et ne se présente pas comme une entrée du livre ou un tirage joué. Les sauvegardes/stabilisations sont des cas contrôlés, pas des pertes déjà subies par un héros.

Le MJ décide quand un Round ou un Quart se termine. Clock-OS doit donner une date réelle de jeu pour une échéance automatique ; sans elle, suivi manuel. Une séance n’est pas un Quart. Aucune date technique du ZIP ne fixe un événement de fiction.

## Restaurer les seuls essais

Rétablir les champs du profil synthétique concerné. Retirer seulement les blessures RECETTE via Ne plus la suivre ; la fonction native garde les lignes manuelles. Les usages du souvenir clé et de l’objet fétiche sont liés à une séance : aucun bouton générique de reset d’usage promis. Relever la trace ou répéter dans une autre séance de recette explicitement décidée ; ne pas changer la séance narrative juste pour effacer un essai.

Une nouvelle invocation du seul Agent de recette est possible après l’essai. Pas de remplacement de campagne : **Nexus Remplacer réimporte toute la campagne**, pas l’atelier. La restauration démontrée porte sur chinyen et suivi synthétique en mémoire, pas sur tout état applicatif après redémarrage.

## Ce qui reste au meneur

- Les jets passifs et la position réactive ne se forcent pas selon le livre ; le panneau générique ne connaît pas tout le contexte. Les touches critiques de mêlée dépendent de l’opposition et le MJ ouvre la bonne table.
- Promotion, Humanité, chinyen, procédures de référentiel/V-K, Quarts, surmenage et coût de progression se suivent manuellement. Aucun module indépendant compatible n’est inventé. Pas de jauge de Stress Alien ou de magie importée.
- Les armes connues se lisent au catalogue ; un nom absent ou sans dégâts explicites reste à renseigner livre ouvert. Le profil Assassin des corpos n’autorise pas à déduire les dégâts du fusil Ender. La Matraque de l’Agent est, elle, reliée à ses dégâts2.
- Profils avancés aux valeurs choisies, pas créations novices certifiées. Les PNJ transposent des valeurs de profils du livre ; NoéN-9 est adapté avec Nature et deux maxima recalculés. Les champs absents des autres profils restent absents : aucun Sang-froid inventé pour l’Agent.
- Les nouveaux fichiers applicatifs modifiés par un autre agent n’ont pas été retouchés. Les contrôles décrivent leurs empreintes au moment de cette livraison ; un changement ultérieur réclame de nouveaux essais.

## Non exécuté

Import, sauvegarde/rechargement et fiche HTML dans la fenêtre Electron ; installation/tirages Table-OS ; transport réel et droits visibles ; Hub360/768/1180 et appareils physiques ; audio, IA/TTS, matériel et partie humaine. Caviardage pur de marqueurs fictifs vérifié ; pas un audit global de secrets ou de transport. Aucun service réseau lancé et aucun profil privé lu.

Archive : ${ar.fichier}
SHA-256 : ${ar.sha256}
`);
e('RAPPORT-DE-VERIFICATION.md',`# Rapport — Les Cendres d’Aurora

**LOT PRÉPARÉ**, sans import dans la fenêtre Electron ni recette humaine. **133 contrôles ciblés réussis, zéro échec.**

Archive : ${ar.fichier}
SHA-256 : ${ar.sha256}
Pilote2.1.0 inchangé : ${pr.pilote.sha256}

## Exécuté

- Structure Nexus v1 partielle par l’utilitaire du plugin, manifeste natif, unicité de campagne, liens et empreintes des43médias. Le lien Notebook du pilote est conservé comme métadonnée, sans consultation.
-38champs exacts de PJ plus suivi natif ; types/lettres, Santé/Sang-froid calculés et santé alignée par naissanceDansLeJeu puis santeDeLaFicheDuCombattant. Le constructeur générique seul ne suffit pas ici à initialiser les PV d’après la fiche ; l’alignement natif évite une jauge10/10de secours.
- Profils du livre transposés par ficheDePlateau ; Agent Santé5/5sans Sang-froid ; NoéN-9 adapté explicitement. Invocation Livre native, Matraque du catalogue, choix Vigueur+Corps à corps, dégâts et protection lus par leurs fonctions réelles.
- Tests natifs des dés échelonnés, du forçage et du panneau : humain/réplicant, coûts, relance choisie de réussite, soutien, ancrages, Stress. Suivi des critiques, sauvegardes, stabilisation, guérison et secours. Initiative par cartes/surprise/échange. Tests du panneau Attaquer, cible, protection et application unique selon le code courant.
- Plaie synthétique : Round→Quart→stabilisée, soins et échéance ; échec fatal ou permanent sur des copies séparées. Retrait de la seule plaie d’essai avec ligne manuelle témoin conservée.
- Import Nexus réel **en mémoire** : une seule campagne ajoutée, anciens personnages/avatars/campagne fictifs conservés. Sauvegarde construite puis acceptée par validateSession.
- Restauration locale : chinyenHUMAIN2→1→2 par updateCharacter puis sérialisation, TEMOIN_FICTION et EmpathieCdeMara conservés. Correspondance HTML pure aller-retour avec suivi préservé par fusion. Aucune preuve de rechargement de fenêtre déduite de ces essais.
- GM-05 : caviardage pur des marqueurs fictifs de campagne, séance, Trame et indices cachés ; source inchangée. Aucune absence de fuite en transport réel présumée.
-43médias décodés et rendus sous Edge hors ligne ; onze planches examinées par IA. Plans schématiques sans échelle, aides textuelles des pièces et cartouches typographiques ; bannière existante. Une pièce nommée photographie est une aide de lecture, pas une photographie forensique produite. Aucun portrait illustré ou son supplémentaire annoncé.
- Relecture éditoriale IA : douze séances préparées, pistes interchangeables, preuves indépendantes, réactions conditionnelles et quatre fins.60cas humains restent NON TESTÉ.

## Contenu

Une campagne, douze séances prévues, quatre actes narratifs de36scènes et dix ateliers hors fiction. Trois héros et trois profils de recette, treize PNJ dont un Agent de recette, dix lieux,26indices et trois rencontres préparées. La rencontre de laboratoire référence aussi la vraie créature du bestiaire à l’invocation.

Fiche HTML/correspondance inchangées, sources et instructions de reproduction joints. Corpus relu existant, manuel et note de recette Combat-OS§263 consultés ; aucune nouvelle relecture intégrale du PDF. Aucun module indépendant, table de remplacement, paquet ou service ajouté.

## Non exécuté

Electron, import/sauvegarde/rechargement réels, HTML dans Electron, Table-OS installé et tirages réels, réseau, trois tailles de Hub, appareils/droits effectifs, audio, IA/TTS, matériel et partie. Voir ANOMALIES-CONNUES.md et DEPENDANCES-TABLE-OS.md avant la recette humaine.
`);
let guide=fs.readFileSync(path.join(r,'LIRE-MOI.md'),'utf8').split('\n## Vérification de cette livraison')[0];guide+='\n## Vérification de cette livraison\n\n133 contrôles ciblés réussis. Import Nexus en mémoire, sauvegarde construite valide, médias rendus et relus. Electron, tablettes, installation/tirages Table-OS et recette humaine NON EXÉCUTÉS. Les60cas du CSV restent NON TESTÉ. Les quatre dépendances de tables sont à vérifier avant les jets critiques.\n';e('LIRE-MOI.md',guide);
e('REPRODUIRE.md',`# Reproduire le lot

Depuis un dépôt GM-OS compatible avec ses dépendances déjà installées, replacer reproduction/ sous outils/campagnes-de-recette/. Fournir le pilote2.1.0, sa bannière, le corpus, les moteurs, le gabarit HTML et sa correspondance aux empreintes documentées.

    node outils/campagnes-de-recette/blade-runner.mjs --regenerer
    node outils/campagnes-de-recette/blade-runner-executer-tests.mjs
    node outils/campagnes-de-recette/blade-runner-verifier.mjs

Toute régénération invalide les rapports dépendants. Relire histoire et43rendus, consigner verification-relecture.json lié au SHA courant avec rendusExaminees/narrationRelue, puis :

    node outils/campagnes-de-recette/blade-runner-livrer.mjs

Vitest utilise --maxWorkers=4. blade-runner.setup.ts expose le Uint8Array de Node à AdmZip dans jsdom ; aucun changement applicatif nécessaire. Les essais de magasins utilisent des données fictives en mémoire. Edge rend hors ligne, sans service réseau. L’utilitaire Python joint n’effectue qu’un contrôle structurel partiel. Aucune table ni profil privé nécessaire pour la préparation ; les tirages Table-OS sont un niveau d’essai séparé. Date technique fixe : ${pr.dateFixe}.
`);
for(const n of ['ANOMALIES-CONNUES.md','RAPPORT-DE-VERIFICATION.md','LIRE-MOI.md','REPRODUIRE.md','ETATS-DE-REFERENCE.md','CAMPAGNE-DU-MENEUR.md','DEPENDANCES-TABLE-OS.md']){let t=fs.readFileSync(path.join(r,n),'utf8');for(const[a,b]of [['pilote2.1','pilote 2.1'],['Pilote2.1','Pilote 2.1'],['-38champs','- 38 champs'],['-43médias','- 43 médias'],['des43médias','des 43 médias'],['et43rendus','et 43 rendus'],['de36scènes','de 36 scènes'],[',26indices',', 26 indices'],['Les60cas','Les 60 cas'],['.60cas','. 60 cas'],['guérisonsemaine','guérison semaine'],['limiteRound','limite Round'],['NoéN-9','Noé N-9'],['casTBL-01','cas TBL-01'],['chinyenHUMAIN2','chinyen HUMAIN 2'],['ChinyenHUMAIN2','Chinyen HUMAIN 2'],['EmpathieCdeMara','Empathie C de Mara'],['Santé5/5sans','Santé 5/5 sans'],['10/10de','10/10 de'],['acteI','acte I'],['séances4et5','séances 4 et 5'],['unQuart','un Quart'],['troisQuarts','trois Quarts'],['Hub360','Hub 360'],['Combat-OS§263','Combat-OS § 263']])t=t.replaceAll(a,b);e(n,t);}
fs.mkdirSync(path.join(r,'fiche'),{recursive:true});fs.copyFileSync('docs/fiches/Blade Runner/BRN-Fiche-de-personnage-interactive.html',path.join(r,'fiche/BRN-Fiche-de-personnage-interactive.html'));fs.copyFileSync('docs/systems/blade-runner/fiche/correspondance.json',path.join(r,'fiche/correspondance.json'));
const extras=['blade-runner.test.ts','blade-runner.setup.ts','vitest-blade-runner.config.mts','blade-runner-executer-tests.mjs','blade-runner-verifier.mjs','blade-runner-livrer.mjs'];for(const n of extras)fs.copyFileSync(path.join('outils/campagnes-de-recette',n),path.join(r,'reproduction',n));fs.copyFileSync('C:/Users/david/.codex/plugins/cache/created-by-me-remote/gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/scripts/gmos_bundle.py',path.join(r,'reproduction/gmos_bundle.py'));
pr.sourcesControles=extras.map(n=>({fichier:'outils/campagnes-de-recette/'+n,sha256:empreinte(fs.readFileSync('outils/campagnes-de-recette/'+n))}));pr.dependancesFiche={html:'fiche/BRN-Fiche-de-personnage-interactive.html',htmlSha256:empreinte(fs.readFileSync(path.join(r,'fiche/BRN-Fiche-de-personnage-interactive.html'))),correspondanceSha256:empreinte(fs.readFileSync(path.join(r,'fiche/correspondance.json')))};e('provenance.json',pr);
const files=[ar.fichier,'Blade-Runner-2.1.0.gmos-driver','LIRE-MOI.md','CAMPAGNE-DU-MENEUR.md','MATRICE-COUVERTURE.md','matrice-couverture.json','CAHIER-DE-RECETTE.md','cas-de-recette.json','resultats.csv','ETATS-DE-REFERENCE.md','RAPPORT-DE-VERIFICATION.md','ANOMALIES-CONNUES.md','DEPENDANCES-TABLE-OS.md','provenance.json','REPRODUIRE.md','verification-tests-lies.json','verification-controles.json','verification-vitest.json','verification-plugin.json','verification-medias.json','verification-relecture.json'];for(const dir of ['reproduction','fiche'])for(const f of fs.readdirSync(path.join(r,dir)))files.push(dir+'/'+f);for(const f of fs.readdirSync(path.join(r,'captures')).filter(f=>f.endsWith('.jpg')))files.push('captures/'+f);
const hashes=Object.fromEntries(files.map(n=>[n,empreinte(fs.readFileSync(path.join(r,n)))]));e('empreintes.json',hashes);files.push('empreintes.json');const z=new AdmZip();for(const f of files)z.addFile(f,fs.readFileSync(path.join(r,f)));for(const en of z.getEntries())en.header.time=new Date(pr.dateFixe);assert.equal(z.getEntries().filter(e=>e.entryName.endsWith('.gmos')).length,1);
const nom='Blade-Runner-Les-Cendres-d-Aurora-Campagne-de-test.zip';z.writeZip(path.join(r,nom));const relire=new AdmZip(path.join(r,nom));for(const[f,h]of Object.entries(hashes))assert.equal(empreinte(relire.readFile(f)),h,f);assert.equal(empreinte(relire.readFile(ar.fichier)),ar.sha256);assert.equal((relire.readAsText('resultats.csv').match(/NON TESTÉ/g)??[]).length,60);
e('verification-emballage.json',{zip:nom,sha256:empreinte(fs.readFileSync(path.join(r,nom))),octets:fs.statSync(path.join(r,nom)).size,campagnes:1,fichiers:files.length,empreintesVerifiees:Object.keys(hashes).length,archive:ar,testsAutomatiques:tests.total,reussis:tests.reussis,echecs:0,recetteHumaine:'NON TESTÉ',electron:'NON EXÉCUTÉ',hub:'NON EXÉCUTÉ',tables:'Installation et tirages NON EXÉCUTÉS'});console.log(JSON.stringify(j('verification-emballage.json')));
