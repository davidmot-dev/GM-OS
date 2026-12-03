import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const r=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(r,'../../../..');
const lire=n=>JSON.parse(fs.readFileSync(path.join(r,n),'utf8'));
const rapport=lire('livraison/RAPPORT.json'),hashes=lire('livraison/EMPREINTES.json');
if(rapport.controleVisuel==='À compléter après examen des planches du MP4 final.')throw Error('Contrôle visuel encore attendu.');
const video=hashes.find(h=>h.fichier.endsWith('.mp4'));
const duree=`${Math.floor(rapport.dureeSecondes/60)} min ${Math.round(rapport.dureeSecondes%60).toString().padStart(2,'0')} s`;
const lien='../../output/videos-explicatives/traveller/2026-11-30-r1/livraison/';
const note=`# Vidéo Traveller — état et reprise, 01/12/2026

**Livré :** [MP4 de ${duree}](${lien}Traveller-Les-cinq-ateliers.mp4), [notice, chapitres et campagnes](${lien}LIRE-MOI.md).
Tournage le 30/11, livraison le 01/12/2026. Pilote **2.3.0**, module natif **5.0.0**, livre v2.2 et Garde Haute : cinq ateliers dans un même pupitre.
${rapport.sequences} séquences, ${rapport.cartes} cartes françaises, sept chapitres, H.264 sans audio ni accélération.
Taille ${video.octets} octets ; SHA-256 : \`${video.sha256}\`.

David demande « GM-OS Vidéos explicatives — des modules du jeu Traveller ». Le même dispositif de tournage
isolé, déjà autorisé pour NOC dans cette session (« ok vas-y »), est réutilisé : profil, sauvegardes,
corpus, coffre et ports 4100/4101 jetables, appareils coupés et réseau externe bloqué.
Aucun git d’écriture, paquet installé, envoi externe ou changement du produit pour cette vidéo.
La correction NOC et les travaux étrangers sont conservés.

## Ce que montre le film

- Noctule, Franc-Marchand de démonstration ; Nora Pilote, Ilan Astrogateur et Ingénieur.
- Atlas : Sel, Relais des Absents, Veille générée puis gardée, route et voie ; les mondes sont fictifs.
- Commerce : avance 300 000 Cr, amarrage 4 000, passage 6 500, fret 4 t à 1 000 Cr/t,
  achat 13 000 puis vente 23 000 ; chaîne de saut de 172 h consommant 20 t ; ravitaillement
  de 10 000 Cr porté à la période de 219 529 Cr ; caisse finale **96 971 Cr**.
- Combat : tourelle laser pulsé, Vigie ; Initiative Noctule 14 contre Vigie 13 ; attaque infligeant
  6 dégâts après évitement/blindage, réponse adverse de 10 dégâts ; coque **70/80**, Propulseur-M 2
  et Poussée 0 conservés après clôture ; petite baie montrée puis retirée au clavier.
- Garde Haute : deux corvettes adaptées avec un faisceau de particules, fiche calculée, amiral,
  Initiative, tir de chaque camp, Moral tiré et Compétence alliée **+2 choisie par le meneur**,
  bataille laissée au round 2. Deux unités illustrent le calcul, sans prétendre une grande bataille.
- Rechargement réel : vaisseau, commerce, saut, périodes et bataille retrouvés à l’identique.

La campagne de recette historique 2.0.0 est intacte. Sa copie reçoit le pilote/gabarit 2.3.0
par Nexus en mémoire et la semence native validée. Les six personnages, santé, consommations,
équipements, PNJ et 49 médias sont conservés. Une archive de départ et une archive de fin sont
livrées ; la seconde reprend le stockage privé natif, comparé à la vue filmée et validé au moteur.
Son import/export par interface n’a pas été filmé.

**Exemples préparés annoncés :** dés du module à quatre dans le seul processus principal jetable,
fonction aléatoire restaurée dans finally ; effets de compétences saisis, aucun jet de compétence joué.
Pendant les séquences : vrais clics, saisies, choix et touches, aucune écriture directe au magasin.

## Vérifications et limites

**93 tests des modules existants réussis**, import de préparation et archive finale contrôlés séparément ;
build tsc -b/Vite **code 0**, journal build-verifie.log. La première redirection PowerShell a rapporté
un code 1 à cause du flux de l’avertissement Browserslist, malgré les bundles générés ; la reprise
avec capture native a confirmé le code 0, sans installation ni changement applicatif.
Répétition complète r6 réussie ; prise normale complète, checkpoint après chaque séquence.
Mire mesurée et contrôles début/milieu/fin ; décodage intégral, flux et chapitres vérifiés.
${rapport.controleVisuel}

${rapport.limites.map(l=>'- '+l).join('\n')}

Les limites de destination et de ligne de baie sont consignées, sans correction du produit.
Aucun essai supplémentaire de David n’est déduit du film. Pour reprendre : REPRODUIRE.md,
sources.json, plan.json, textes-r6, prises-r1 et montage-r1. Bruts et répétitions conservés.
Changements de documentation et artefacts non commités. Registre § 295/ligne 231 et synthèse
(vue d’ensemble et section Traveller) mis à jour avec cette livraison.
`;
const docs=path.join(r,'documentation-a-copier');fs.mkdirSync(docs,{recursive:true});
fs.writeFileSync(path.join(docs,'2026-12-01-etat-et-reprise-video-traveller.md'),note);
const registre='documentation/Planning/2026-08-23-chantiers-gares.md',synthese='documentation/Planning/2026-10-20-ameliorations-tous-les-pilotes.md';
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const avant=[registre,synthese].map(f=>({fichier:path.join(root,f),sha256:sha(path.join(root,f))}));
let reg=fs.readFileSync(path.join(root,registre),'utf8');
if(reg.includes('### 295 ·')||reg.includes('| 231 |'))throw Error('Numéro de registre occupé : relire avant de préparer la documentation.');
const section=`### 295 · Traveller — vidéo des cinq ateliers du vaisseau — 30/11–01/12/2026

David demande la vidéo des modules Traveller. **Livré :** [MP4 de ${duree}](${lien}Traveller-Les-cinq-ateliers.mp4),
[notice et campagnes](${lien}LIRE-MOI.md), [état de reprise](2026-12-01-etat-et-reprise-video-traveller.md).
Pilote 2.3.0, module 5.0.0 ; ${rapport.sequences} séquences/${rapport.cartes} cartes, sept chapitres français sans voix.
Vaisseau/postes, atlas/route, commerce/saut/maintenance, échange complet de combat spatial,
petite baie, fiches et tirs de flotte, Moral manuel et round 2 ; rechargement réel contrôlé.
Copie de recette : six personnages, PNJ et 49 médias conservés ; archives de départ et de fin livrées.
Dés préparés à quatre et effets saisis annoncés. 93 tests existants, préparation, archive finale et
build réussis. Film sans accélération, calage et décodage intégral contrôlés, cartes/résultats du MP4
final examinés. Visionnage humain continu, vraie tablette/Hub physique, redémarrage du processus
et export/import final par interface non exécutés. Limites observées : contrats masqués sans
prochaine destination après arrivée ; ligne de torpilles débordante, retrait réel au clavier.
Aucun changement applicatif ou nouveau pilote, aucun essai de David déduit ; non commité.

`;
reg=reg.replace("## La vue d'un coup d'œil",section+"## La vue d'un coup d'œil");
const ligne=`| 231 | **Traveller — vidéo des cinq ateliers** | § 295 ; livrée le 01/12, ${duree}, ${rapport.sequences} séquences/${rapport.cartes} cartes, pilote 2.3.0/module 5.0.0 ; 93 tests et build réussis | Regarder le MP4 ; reprendre la campagne de fin au round 2 | Visionnage humain continu et vraie tablette distincts, non exécutés |\n`;
reg=reg.replace('| 230 | **NOC — vidéo',ligne+'| 230 | **NOC — vidéo');
fs.writeFileSync(path.join(docs,path.basename(registre)),reg);
let syn=fs.readFileSync(path.join(root,synthese),'utf8');
const lignes=syn.split('\n'),index=lignes.findIndex(l=>l.startsWith('| [Traveller]'));
if(index<0)throw Error('Ligne Traveller introuvable.');
lignes[index]=lignes[index].replace(/\|\s*$/,' **01/12 : vidéo des cinq ateliers livrée** (§ 295, '+duree+', '+rapport.sequences+' séquences/'+rapport.cartes+' cartes) ; contrôles Electron et rechargement réalisés, vraie tablette et visionnage humain continu à faire |');
syn=lignes.join('\n');
syn=syn.replace(/^## Traveller\r?\n/m,'## Traveller\n\n**Vidéo des modules livrée le 01/12/2026, § 295 :** [MP4 '+duree+']('+lien+'Traveller-Les-cinq-ateliers.mp4), [notice et deux campagnes]('+lien+'LIRE-MOI.md). Pilote **2.3.0**, module **5.0.0**, livre v2.2 et Garde Haute : cinq ateliers, '+rapport.sequences+' séquences/'+rapport.cartes+' cartes, sept chapitres sans voix. 93 tests des modules, préparation/archives, build et parcours Electron avec rechargement contrôlés ; aucun changement du produit ni nouveau pilote. Dés préparés annoncés. Vraie tablette/Hub physique, visionnage humain continu et import/export final par interface non exécutés. Limites observées : choisir la prochaine destination après arrivée pour afficher les contrats ; retrait de baie au clavier dans ce cadrage. Les essais de David ci-dessous restent ceux déjà datés.\n');
fs.writeFileSync(path.join(docs,path.basename(synthese)),syn);
fs.writeFileSync(path.join(docs,'empreintes-avant.json'),JSON.stringify(avant,null,2)+'\n');
console.log(JSON.stringify({dossier:docs,duree,sha256:video.sha256}));
