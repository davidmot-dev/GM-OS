import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import AdmZip from 'adm-zip';import {empreinte} from './archives-de-recette.mjs';
const r=path.resolve('output/campagnes-tests/barbarians-of-lemuria'),j=n=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8')),e=(n,x)=>fs.writeFileSync(path.join(r,n),typeof x==='string'?x.trimEnd()+'\n':JSON.stringify(x,null,2)+'\n');
const pr=j('provenance.json'),ar=pr.campagne,tests=j('verification-tests-lies.json'),medias=j('verification-medias.json'),revue=j('verification-relecture.json');
for(const x of [tests,medias,revue,j('verification-plugin.json'),j('verification-controles.json')])assert.equal(x.archiveSha256,ar.sha256);
assert.equal(empreinte(fs.readFileSync(path.join(r,ar.fichier))),ar.sha256);assert.equal(tests.total,67);assert.equal(tests.reussis,66);assert.equal(tests.echecs,1);assert.equal(tests.codeVitest,1);assert.ok(tests.echecsConnus[0].nom.includes('BOL-A01'));assert.equal(revue.rendusExaminees,true);assert.equal(revue.narrationRelue,true);
for(const a of medias.captures)assert.equal(empreinte(fs.readFileSync(path.join(r,a.fichier))),a.sha256);
e('ANOMALIES-CONNUES.md',`# Constats et limites — Barbarians of Lemuria

## BOL-A01 — avertissement natif sur la santé du bestiaire

**Un échec de conformité est conservé : 67 contrôles, 66 réussis, 1 échec.** Le test ne transforme pas cet avertissement en succès attendu. Vitest sort avec le code1 ; le lanceur de livraison vérifie précisément cet échec connu et refuse tout autre résultat inattendu.

Pilote2.0.0 courant, export Barbarian_driver_gmos_1794393394372.gmos-driver. La fonction native controlerLePilote signale sous bestiaire.colonnes : « Aucune colonne du bestiaire ne remplit la santé principale “vitalite” ni les champs de “vitalite_max” : une créature invoquée au combat entrerait avec la santé par défaut, pas celle du livre. »

Reproduction automatisée : outils/campagnes-de-recette/bol.test.ts, test BOL-A01. Reproduction humaine BES-01 : ajouter l’ursavus depuis le bestiaire au combat et comparer sa Vitalité au10 du profil ; cet essai Electron reste NON EXÉCUTÉ. Le constat prouvé ici est l’avertissement du contrôleur ; aucune capture d’une invocation défectueuse n’est revendiquée.

Les PNJ et la créature **déjà préparés dans la campagne** passent par naissanceDansLeJeu avec leur maximum choisi : leur santé initiale est vérifiée. Une invocation nouvelle depuis le bestiaire est un autre parcours. Le MJ devra en contrôler la santé et la corriger explicitement si nécessaire. Aucun pilote corrigé n’est fabriqué ni remplacé par ce lot.

## Limites de l’automatisation

- Les noms de carrières, armes, traits, sorts et artéfacts ne déclenchent pas d’effets. Les dégâts et la protection s’arbitrent et se reportent ; les valeurs fixes de PNJ d’un autre système ne s’appliquent pas ici.
- Les jets de réaction donnent l’ordre du livre ; Combat-OS classe au départ par Esprit+Initiative. Le MJ ajuste selon les résultats. Le MJ lance les attaques de PNJ, tandis que leurs réactions n’exigent pas de jet.
- Le panneau paie ses gestes d’Héroïsme. Les autres usages d’Héroïsme, états mourant/inconscient/mort, perte par round et récupération demandent des gestes manuels. Le magasin conserve une Vitalité négative ; cela ne prouve pas toute sa présentation ou synchronisation à l’écran.
- Foi, alchimie, progression, vilenie et coûts de sort restent manuels. La réserve numérique de Pouvoir ne sépare pas les dépenses par cercle et leurs rythmes de récupération. Pas de verrou automatique d’un sort trop cher promis.
- Profils originaux aux valeurs choisies, contrôles partiels de budgets des héros. Traits régionaux, langues et équipement restent à définir pour une création novice certifiée. Ursavus repris du corpus relu p.124 ; son attaque+2 incorpore les modificateurs.
- Restaurer seulement les champs du profil synthétique et les réglages d’essai. Aucun import JSON ou reset de campagne partiel. Nexus Remplacer réimporte toute la campagne.

## Non exécuté

Fenêtre Electron, import/sauvegarde/rechargement réels, HTML dans Electron, Hub360/768/1180, transport réseau, appareils physiques, droits visibles, IA/TTS et partie humaine. Caviardage pur vérifié sur marqueurs fictifs ; pas un audit global de secrets ou du transport. Aucun service GM-OS lancé.

Archive : ${ar.fichier}
SHA-256 : ${ar.sha256}
`);
e('RAPPORT-DE-VERIFICATION.md',`# Rapport — Les Tambours du Soleil Creux

**LOT PRÉPARÉ**, pas de recette humaine ou d’import par la fenêtre Electron. **67 contrôles ciblés : 66 réussis, 1 échec BOL-A01 conservé.** Voir ANOMALIES-CONNUES.md.

Archive : ${ar.fichier}
SHA-256 : ${ar.sha256}
Pilote Mythic français2.0.0 inchangé : ${pr.pilote.sha256}

## Contrôles exécutés

- Utilitaire du plugin : contrôle structurel Nexus v1 partiel réussi.
- Manifeste et unique campagne, 43 médias et leurs empreintes, liens croisés, champs/types, santé par le vrai constructeur, budgets partiels des héros, composition des jets et vecteurs, bonus/malus, doubles et conversions. Tests natifs du panneau : dépenses, relance, refus sans Héroïsme et gestes proposés selon le résultat.
- Contrôleur du pilote : aucune erreur bloquante de schéma ; avertissement bestiaire/santé conservé comme un test de conformité en échec. Le rapport Vitest original est joint.
- Import Nexus réel **en mémoire** sur profils fictifs : une campagne ajoutée, anciens PJ, avatars et campagne témoins conservés. Sauvegarde construite puis acceptée par validateSession.
- Restauration locale : Héroïsme de JET5→4→5 par updateCharacter puis sérialisation, TEMOIN_FICTION et Vigueur3 de Kharos préservés. Vitalité−2 de CORPS conservée dans le magasin puis restaurée. Ce n’est pas un rechargement Electron.
- Correspondance HTML pure aller-retour ; champs absents de l’imprimé préservés par fusion. 44 champs liés sur45clés HTML, portrait non relié.
- Caviardage pur des marqueurs fictifs de campagne, PNJ, séance et Trame, ainsi que des indices cachés. GM-05 est revérifié dans ce périmètre ; aucune réparation ou absence de fuite réseau présumée.
- 43 médias décodés et rendus par Edge hors ligne ; onze planches examinées par IA. Bannière existante du jeu, plans schématiques sans échelle, aides et cartouches typographiques. Aucun portrait illustré ou son ajouté annoncé.
- Relecture éditoriale IA de l’histoire continue, bifurcation arène/observatoire, réactions et quatre fins. 56 résultats humains restent NON TESTÉ.

## Contenu et dépendances

Une seule campagne : douze séances prévues, quatre actes narratifs et36scènes, huit ateliers hors fiction, trois héros et trois profils de recette, quinze PNJ dont trois piétailles de recette, dix lieux,26indices et quatre rencontres préparées.

Pilote courant : mêmes règles et gabarit que le corrigé d’octobre ; catalogue et bestiaire ajoutés dans l’export plus récent. Fiche HTML/correspondance inchangées fournies. Corpus relu existant et manuel consultés, aucune nouvelle relecture intégrale du PDF revendiquée. Aucun module externe compatible, table Table-OS ou paquet supplémentaire inventé.

## Non exécuté

Import, sauvegarde/rechargement et fiche HTML dans Electron, réseau, trois tailles de Hub, appareils et droits effectifs, invocation BES-01, IA/TTS, matériel et partie. Le ZIP ne remplace aucun pilote ou personnage chez David. L’état PRÉPARÉ et l’échec connu ne sont pas une certification sans bugs.
`);
let guide=fs.readFileSync(path.join(r,'LIRE-MOI.md'),'utf8').split('\n## Vérification de cette livraison')[0];
guide+='\n## Vérification de cette livraison\n\n67 contrôles : 66 réussis, 1 échec BOL-A01 conservé. Le contrôleur avertit que les colonnes du bestiaire ne renseignent pas la santé lors d’une invocation au combat. Les PNJ préparés ont leur santé initialisée ; vérifier celle de toute nouvelle invocation. Voir ANOMALIES-CONNUES.md.\n\nImport Nexus en mémoire vérifié ; fenêtre Electron, tablettes et recette humaine NON EXÉCUTÉES. Les56cas du CSV restent NON TESTÉ. Les sources, la fiche HTML et la correspondance sont jointes pour reprise manuelle ; aucun moteur d’une ancienne application n’est mis à jour automatiquement.\n';e('LIRE-MOI.md',guide);
e('REPRODUIRE.md',`# Reproduire le lot

Depuis un dépôt GM-OS compatible avec ses dépendances déjà installées, replacer les fichiers de reproduction sous outils/campagnes-de-recette/. Conserver pilote, corpus, bannière, HTML/correspondance et fonctions natives aux empreintes documentées.

    node outils/campagnes-de-recette/bol.mjs --regenerer
    node outils/campagnes-de-recette/bol-executer-tests.mjs
    node outils/campagnes-de-recette/bol-verifier.mjs

Vitest doit produire66réussites et1échec BOL-A01 ; le lanceur vérifie cet échec exact, sans le marquer PASSÉ. Un autre échec ou sa disparition demande une investigation et une nouvelle livraison documentée.

Toute régénération invalide les rapports liés à l’empreinte. Relire l’histoire et les43rendus, écrire verification-relecture.json sur le SHA courant (rendusExaminees/narrationRelue), puis :

    node outils/campagnes-de-recette/bol-livrer.mjs

Les rendus utilisent Edge hors ligne ; aucun service GM-OS ni installation nécessaire. L’utilitaire Python joint vérifie la structure partiellement. Date technique fixe : ${pr.dateFixe}. La date ne constitue pas un calendrier de fiction. Les tests en mémoire utilisent des profils fictifs ; aucun profil privé requis.
`);
// Espaces de lecture, uniquement dans les documents de livraison ; aucune mutation de l’archive.
for(const n of ['ANOMALIES-CONNUES.md','RAPPORT-DE-VERIFICATION.md','LIRE-MOI.md','REPRODUIRE.md']){let t=fs.readFileSync(path.join(r,n),'utf8');for(const[a,b]of [['code1','code 1'],['Pilote2','Pilote 2'],['français2','français 2'],['au10','au 10'],['p.124','p. 124'],['Hub360','Hub 360'],['JET5','JET 5'],['Vigueur3','Vigueur 3'],['sur45','sur 45'],['et36scènes','et 36 scènes'],[',26indices',', 26 indices'],['Les56cas','Les 56 cas'],['produire66réussites et1échec','produire 66 réussites et 1 échec'],['les43rendus','les 43 rendus']])t=t.replaceAll(a,b);e(n,t);}
fs.mkdirSync(path.join(r,'fiche'),{recursive:true});fs.copyFileSync('docs/fiches/Barbarian of Lemuria/barbarian-of-lemuria-fiche-interactive.html',path.join(r,'fiche/barbarian-of-lemuria-fiche-interactive.html'));fs.copyFileSync('docs/systems/barbarian/fiche/correspondance.json',path.join(r,'fiche/correspondance.json'));
const extras=['bol.test.ts','vitest-bol.config.mts','bol-executer-tests.mjs','bol-verifier.mjs','bol-livrer.mjs'];for(const n of extras)fs.copyFileSync(path.join('outils/campagnes-de-recette',n),path.join(r,'reproduction',n));
fs.copyFileSync('C:/Users/david/.codex/plugins/cache/created-by-me-remote/gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/scripts/gmos_bundle.py',path.join(r,'reproduction/gmos_bundle.py'));
pr.sourcesControles=extras.map(n=>({fichier:'outils/campagnes-de-recette/'+n,sha256:empreinte(fs.readFileSync('outils/campagnes-de-recette/'+n))}));pr.dependancesFiche={html:'fiche/barbarian-of-lemuria-fiche-interactive.html',htmlSha256:empreinte(fs.readFileSync(path.join(r,'fiche/barbarian-of-lemuria-fiche-interactive.html'))),correspondanceSha256:empreinte(fs.readFileSync(path.join(r,'fiche/correspondance.json')))};e('provenance.json',pr);
const files=[ar.fichier,'BOL-2.0.0.gmos-driver','LIRE-MOI.md','CAMPAGNE-DU-MENEUR.md','MATRICE-COUVERTURE.md','matrice-couverture.json','CAHIER-DE-RECETTE.md','cas-de-recette.json','resultats.csv','ETATS-DE-REFERENCE.md','RAPPORT-DE-VERIFICATION.md','ANOMALIES-CONNUES.md','provenance.json','REPRODUIRE.md','verification-tests-lies.json','verification-controles.json','verification-vitest.json','verification-plugin.json','verification-medias.json','verification-relecture.json'];
for(const dir of ['reproduction','fiche'])for(const f of fs.readdirSync(path.join(r,dir)))files.push(dir+'/'+f);for(const f of fs.readdirSync(path.join(r,'captures')).filter(f=>f.endsWith('.jpg')))files.push('captures/'+f);
const hashes=Object.fromEntries(files.map(n=>[n,empreinte(fs.readFileSync(path.join(r,n)))]));e('empreintes.json',hashes);files.push('empreintes.json');const z=new AdmZip();for(const f of files)z.addFile(f,fs.readFileSync(path.join(r,f)));for(const en of z.getEntries())en.header.time=new Date(pr.dateFixe);assert.equal(z.getEntries().filter(e=>e.entryName.endsWith('.gmos')).length,1);
const nom='BOL-Les-Tambours-du-Soleil-Creux-Campagne-de-test.zip';z.writeZip(path.join(r,nom));const relire=new AdmZip(path.join(r,nom));for(const[f,h]of Object.entries(hashes))assert.equal(empreinte(relire.readFile(f)),h,f);assert.equal(empreinte(relire.readFile(ar.fichier)),ar.sha256);assert.equal((relire.readAsText('resultats.csv').match(/NON TESTÉ/g)??[]).length,56);
e('verification-emballage.json',{zip:nom,sha256:empreinte(fs.readFileSync(path.join(r,nom))),octets:fs.statSync(path.join(r,nom)).size,campagnes:1,fichiers:files.length,empreintesVerifiees:Object.keys(hashes).length,archive:ar,testsAutomatiques:tests.total,reussis:tests.reussis,echecs:tests.echecs,anomalie:'BOL-A01',recetteHumaine:'NON TESTÉ',electron:'NON EXÉCUTÉ',hub:'NON EXÉCUTÉ'});console.log(JSON.stringify(j('verification-emballage.json')));
