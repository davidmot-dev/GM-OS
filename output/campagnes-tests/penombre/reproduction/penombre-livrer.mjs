import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
import {empreinte} from './archives-de-recette.mjs';

const root=path.resolve('output/campagnes-tests/penombre');
const lire=n=>JSON.parse(fs.readFileSync(path.join(root,n),'utf8'));
const ecrire=(n,v)=>fs.writeFileSync(path.join(root,n),typeof v==='string'?v.trimEnd()+'\n':JSON.stringify(v,null,2)+'\n');
const p=lire('provenance.json'),a=p.campagne,t=lire('verification-tests-lies.json'),m=lire('verification-medias.json'),v=lire('verification-relecture.json');
for(const rapport of [t,m,v,lire('verification-plugin.json'),lire('verification-controles.json')])assert.equal(rapport.archiveSha256,a.sha256);
assert.equal(empreinte(fs.readFileSync(path.join(root,a.fichier))),a.sha256);
assert.equal(t.total,126);assert.equal(t.reussis,126);assert.equal(t.echecs,0);
assert.equal(empreinte(fs.readFileSync(path.join(root,'verification-vitest.json'))),t.rapportSha256);
assert.equal(v.rendusExaminees,true);assert.equal(v.narrationRelue,true);assert.equal(v.planchesExaminees.length,11);
for(const c of m.captures)assert.equal(empreinte(fs.readFileSync(path.join(root,c.fichier))),c.sha256);
for(const s of [...p.sources,...p.sourcesRegles,...p.sourcesTechniques])assert.equal(empreinte(fs.readFileSync(s.fichier)),s.sha256,'Source modifiée depuis les essais : '+s.fichier);
assert.equal(empreinte(fs.readFileSync(p.pilote.source)),p.pilote.sha256);

ecrire('ANOMALIES-CONNUES.md',`# Constats et limites — Pénombre

Les **126 contrôles ciblés réussissent**, zéro échec. Le contrôle natif du pilote 2.0.0 ne renvoie aucun constat. Ces résultats ne certifient pas une partie jouée ni l’absence de bugs.

## Jeu et application

- Réserve collégiale : 10 pour les trois héros Harmonieux au début. Recompter manuellement selon le timbre des seuls héros de fiction ; les profils RECETTE restent hors du groupe. Avant un atelier, relever la valeur réellement disponible et ses réglages. Restaurer cette valeur exacte, pas systématiquement 10.
- Les fonctions de dépense génériques des ressources de table peuvent produire un avertissement plutôt qu’un refus universel. Le panneau Pénombre vérifie le paiement avant le jet. L’essai ciblé ne promet pas ce refus dans toutes les commandes de tous les modules.
- Affrontements : ordre des deux actions, action adverse automatique, défense, riposte, résilience, jetons de dissonance et opéra sont arbitrés manuellement. Aucun jet de dégâts d’arme ni jet d’attaque du meneur inventé. Les adversaires et leurs actions sont originaux, construits selon les règles p. 40–43.
- L’opéra apaise temporairement une dissonance. Il ne guérit pas une peste et ne remplace pas la longue quête d’un changement définitif. Les effets du carillon sont la fiction originale de l’aventure, pas une nouvelle magie automatiquement disponible aux PJ.
- Pouvoirs, potentiel, dépenses de progression, complications et conditions de repos restent manuels. Les héros ont des valeurs choisies ; leur naissance a été contrôlée contre les pages de peuple, sans certification complète de création novice. Le profil DISSONANTE porte une peste synthétique de recette, jamais une conséquence jouée.
- Les PNJ ordinaires ont des zéros techniques sans jauge de combat : ils ne sont pas morts. Seuls Silve, Veyran et Clarel ont une résilience préparée, alignée par les constructeurs natifs.
- La fiche imprimée expose 69 clés ; les jetons actifs restent dans GM-OS. Le gabarit natif a 70 champs. Ne pas inventer une case imprimée pour masquer cette différence.

## Recommencer un essai

Rétablir seulement les champs des profils synthétiques concernés et la réserve commune relevée avant l’essai. Garder les témoins de fiction, le dé d’Alix et les notes. **Nexus Remplacer concerne toute la campagne**, jamais un atelier isolé. Le test de restauration démontre en mémoire réserve 6→4→6, actifs ACTIF 2→1→2 et conservation de témoins après sérialisation ; il ne prouve pas un rechargement de fenêtre Electron.

## Essais restant à faire

Import, sauvegarde et réouverture dans Electron ; fiche HTML en fenêtre réelle ; transport réseau et droits réels ; Hub à 360, 768 et 1180 px et appareils physiques ; matériel, audio, IA/TTS et partie humaine. Le contrôle de secrets est un caviardage pur de marqueurs fictifs, pas un audit global du réseau. Les 67 lignes humaines restent NON TESTÉ, observations et preuves vides.

Aucun module indépendant compatible ou dépendance Table-OS n’est annoncé par ce pilote. Aucun paquet, service ou profil privé ajouté. Les sources applicatives du chantier Pénombre voisin sont seulement lues ; leurs empreintes sont consignées et contrôlées avant emballage.

Archive : ${a.fichier}
SHA-256 : ${a.sha256}
`);

ecrire('RAPPORT-DE-VERIFICATION.md',`# Rapport — Le Dernier Accord de Bellombre

**LOT PRÉPARÉ — recette humaine NON TESTÉE. 126 contrôles ciblés réussis, zéro échec.**

Archive : ${a.fichier}
SHA-256 : ${a.sha256}
Pilote 2.0.0 inchangé : ${p.pilote.sha256}

## Contrôles exécutés

- Manifeste Nexus natif, contrôle structurel partiel par l’utilitaire Python du plugin, liens des personnages, actes, scènes, indices, Atlas et rencontres, 43 médias embarqués avec empreintes. Aucune URL de média externe ou référence personnelle.
- Un pilote et son gabarit exacts, 70 champs, contrôle de Forge sans constat. Six naissances et alignements par les fonctions natives, conservation des jauges de laboratoire et des trois joueurs autorisés.
- Moteur et panneau Pénombre : harmonique et atout, succès par tranche de quatre, D20 de remplacement, coûts cumulés, doublons d’atouts, conscience troublée/épuisée, dépenser/perdre/réactiver, relance et conséquences conservées, magie et plancher, merveille, partition, timbre et peste conservée. Réserve collégiale et garde de paiement testées au niveau natif.
- Correspondance HTML pure aller-retour, 69 clés et jetons actifs conservés par fusion. Aucun essai de fenêtre HTML réelle déduit de cette vérification.
- Import Nexus réel **en mémoire** : une seule campagne ajoutée, anciens PJ, avatars, campagne et ressources fictifs préservés. Construction de sauvegarde acceptée par validateSession.
- Restauration locale par les magasins : réserve réellement notée à 6, dépensée à 4 puis restaurée à 6 ; ACTIF restauré seul, dé D12 d’Alix et TEMOIN_FICTION préservés après sérialisation.
- Caviardage pur de marqueurs fictifs : campagne, séances, Trame et pièce privée filtrées ; source conservée. Les droits et transports effectifs restent à éprouver dans l’application.
- 43 images décodées et rendues par Edge hors ligne. Onze planches examinées par IA ; bannière existante, dix schémas sans échelle, aides textuelles et six cartouches typographiques. Aucun portrait illustré ni son produit pour ce lot.
- Relecture éditoriale IA des douze séances, trois voies de preuve, pistes 4/5 interchangeables, réactions conditionnelles et quatre fins. Les résultats narratifs ne sont pas préjoués.

## Contenu et sources

Une campagne, douze séances prévues, quatre actes narratifs et 36 scènes, un acte de dix ateliers hors fiction ; trois héros et trois profils RECETTE, treize PNJ dont un adversaire de laboratoire, dix lieux, 26 indices et quatre rencontres préparées. **67 cas humains restent NON TESTÉ.**

Le livre enregistré a été consulté sur les pages 50–75 et 102–103, dont les pages 53, 64, 66 et 67 relues en image. Empreinte du livre et relevé conservés ; PDF non joint. Le corpus courant de 19 fiches porte relu:true à la suite du chantier voisin ; ce lot ne prétend pas le relire intégralement. Manuel des jeux, fonctions, HTML et correspondance sont référencés par leurs empreintes.

## Non exécuté

Electron et import/rechargement en fenêtre réelle, réseau, trois tailles de Hub, appareils et droits effectifs, matériel, audio, IA/TTS et partie humaine. Voir ANOMALIES-CONNUES.md et le CSV avant la recette.
`);

let guide=fs.readFileSync(path.join(root,'LIRE-MOI.md'),'utf8').split('\n## Vérification de cette livraison')[0];
guide+='\n## Vérification de cette livraison\n\n126 contrôles ciblés réussis. Import Nexus et restauration en mémoire, sauvegarde construite valide, 43 médias rendus et relus. Les 67 cas du CSV restent NON TESTÉ. Electron, transport réel, tablettes et recette humaine NON EXÉCUTÉS. Lire ANOMALIES-CONNUES.md avant les ateliers.\n';
ecrire('LIRE-MOI.md',guide);
ecrire('REPRODUIRE.md',`# Reproduire le lot

Depuis un dépôt GM-OS aux dépendances déjà installées, remettre les fichiers de reproduction/ sous outils/campagnes-de-recette/. Fournir le pilote 2.0.0, sa bannière, le corpus, les fonctions, la fiche HTML et sa correspondance aux empreintes de provenance.json.

    node outils/campagnes-de-recette/penombre.mjs --regenerer
    node outils/campagnes-de-recette/penombre-executer-tests.mjs
    node outils/campagnes-de-recette/penombre-verifier.mjs

Le relevé penombre-livre-consulte.json conserve la consultation réellement faite le 22/11, avec l’empreinte du PDF ; la génération n’exige pas de recopier le livre ni ne réalise une nouvelle lecture. Pour contrôler les règles à nouveau, utiliser le livre enregistré dans docs/systems/penombre/livres.json.

Toute régénération invalide les rapports dépendants. Relire l’histoire et les 43 rendus, écrire verification-relecture.json avec le SHA courant, rendusExaminees:true, narrationRelue:true et les onze planchesExaminees, puis :

    node outils/campagnes-de-recette/penombre-livrer.mjs

Vitest utilise --maxWorkers=4. Le setup expose le Uint8Array Node à AdmZip sous jsdom ; aucune modification applicative requise. Les magasins et Nexus utilisent des données fictives en mémoire. Edge rend hors ligne, sans service réseau ; l’utilitaire Python joint vérifie partiellement la structure. Le vérificateur recherche l’utilitaire dans le cache du plugin : adapter ce chemin vers la copie jointe si nécessaire, ainsi que les chemins Python/Edge du poste. Les sources natives non jointes appartiennent au dépôt et leurs empreintes doivent correspondre.

L’emballeur refuse les sources modifiées et les rapports non liés au SHA courant. Les entrées du ZIP sont datées ${p.dateFixe} ; le rapport Vitest contient toutefois les durées de chaque nouvelle exécution. La reproductibilité de l’archive de campagne est distincte du ZIP de preuves.
`);

fs.mkdirSync(path.join(root,'fiche'),{recursive:true});
fs.copyFileSync('docs/fiches/Pénombre/Penombre-fiche-standard-interactive.html',path.join(root,'fiche/Penombre-fiche-standard-interactive.html'));
fs.copyFileSync('docs/systems/penombre/fiche/correspondance.json',path.join(root,'fiche/correspondance.json'));
const controles=['penombre.test.ts','penombre.setup.ts','vitest-penombre.config.mts','penombre-executer-tests.mjs','penombre-verifier.mjs','penombre-livrer.mjs'];
for(const n of controles)fs.copyFileSync('outils/campagnes-de-recette/'+n,path.join(root,'reproduction',n));
fs.copyFileSync('C:/Users/david/.codex/plugins/cache/created-by-me-remote/gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/scripts/gmos_bundle.py',path.join(root,'reproduction/gmos_bundle.py'));
p.sourcesControles=controles.map(n=>({fichier:'outils/campagnes-de-recette/'+n,sha256:empreinte(fs.readFileSync('outils/campagnes-de-recette/'+n))}));
p.dependancesFiche={html:'fiche/Penombre-fiche-standard-interactive.html',htmlSha256:empreinte(fs.readFileSync(path.join(root,'fiche/Penombre-fiche-standard-interactive.html'))),correspondanceSha256:empreinte(fs.readFileSync(path.join(root,'fiche/correspondance.json')))};
ecrire('provenance.json',p);
const fichiers=[a.fichier,'Penombre-2.0.0.gmos-driver','LIRE-MOI.md','CAMPAGNE-DU-MENEUR.md','MATRICE-COUVERTURE.md','matrice-couverture.json','CAHIER-DE-RECETTE.md','cas-de-recette.json','resultats.csv','ETATS-DE-REFERENCE.md','RAPPORT-DE-VERIFICATION.md','ANOMALIES-CONNUES.md','provenance.json','REPRODUIRE.md','verification-tests-lies.json','verification-controles.json','verification-vitest.json','verification-plugin.json','verification-medias.json','verification-relecture.json'];
for(const dir of ['reproduction','fiche'])for(const n of fs.readdirSync(path.join(root,dir)))fichiers.push(dir+'/'+n);
for(const n of fs.readdirSync(path.join(root,'captures')).filter(n=>n.endsWith('.jpg')))fichiers.push('captures/'+n);
assert(fichiers.every(n=>!n.toLowerCase().endsWith('.pdf')));
const hashes=Object.fromEntries(fichiers.map(n=>[n,empreinte(fs.readFileSync(path.join(root,n)))]));
ecrire('empreintes.json',hashes);fichiers.push('empreintes.json');
const zip=new AdmZip();for(const n of fichiers)zip.addFile(n,fs.readFileSync(path.join(root,n)));for(const entry of zip.getEntries())entry.header.time=new Date(p.dateFixe);
assert.equal(zip.getEntries().filter(x=>x.entryName.endsWith('.gmos')).length,1);
const nom='Penombre-Le-Dernier-Accord-de-Bellombre-Campagne-de-test.zip';zip.writeZip(path.join(root,nom));
const lu=new AdmZip(path.join(root,nom));for(const[n,h]of Object.entries(hashes))assert.equal(empreinte(lu.readFile(n)),h,n);
assert.equal(empreinte(lu.readFile(a.fichier)),a.sha256);
assert.equal((lu.readAsText('resultats.csv').match(/NON TESTÉ/g)??[]).length,67);
assert.equal(empreinte(lu.readFile('Penombre-2.0.0.gmos-driver')),p.pilote.sha256);
ecrire('verification-emballage.json',{zip:nom,sha256:empreinte(fs.readFileSync(path.join(root,nom))),octets:fs.statSync(path.join(root,nom)).size,fichiers:fichiers.length,empreintesVerifiees:Object.keys(hashes).length,campagnes:1,archive:a,testsAutomatiques:126,reussis:126,echecs:0,recetteHumaine:'NON TESTÉ',electron:'NON EXÉCUTÉ',hub:'NON EXÉCUTÉ'});
console.log(JSON.stringify(lire('verification-emballage.json')));
