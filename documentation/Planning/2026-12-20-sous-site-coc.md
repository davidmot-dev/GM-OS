---
title: "Sous-site COC — maquette, médias et guide autonome"
date: 2026-12-20
type: chantier
jeux: ["Chroniques Oubliées Contemporain"]
modules: []
---

# Sous-site COC

Classement final demandé par David le20/12 : « je voulais dire dans le menu aventure, pardon ». COC est dans **Aventure** avec Arkéos Adventures ; aucun autre jeu déplacé et aucune rubrique Action créée. Le menu central et le registre de génération sont synchronisés.

Demande de David : « COC », vidéo `J41xqe6CoP4`, podcast Audiomack `6b27bd2ac0bd4`, références `docs/Reference/COC/`. L’état de livraison et la suite sont au [registre §365](2026-08-23-chantiers-gares.md#365--sous-site-coc--maquette-et-guide-autonome--20122026).

## Les pages publiées

David a validé : « c’est bon publie », après demande d’accord sur la nouvelle bannière, les captures, la publication WordPress, le guide public et les commit/push de son dépôt séparé uniquement.

- [Sous-site COC](https://davidmot.wordpress.com/jeux-de-role/coc/) : accueil608, Découvrir609, Règles610, Tablette Player611.
- [Guide interactif public](https://karic-coc-guide.olivecondor64.chatgpt.site), déploiement réussi ; commit `b5bcac82e0307b15bfcd2e65e06c4814888da565` dans `output/sites/coc/guide-site/.sites-checkout/`.
- [Rapport de livraison](../../output/sites/coc/livraison.json) et [README](../../output/sites/coc/README.md).

## Les fichiers

- [README de préparation](../../output/sites/coc/README.md), sources et limites.
- [Maquette Stitch corrigée localement](../../output/sites/coc/maquette-stitch-corrigee.html).
- [Quatre pages — aperçu d’accueil](../../output/sites/coc/apercu-accueil.html).
- [Guide autonome préparé](../../output/sites/coc/guide-hebergement/dist/index.html) et [vérifications ciblées](../../output/sites/coc/guide-verification.json).
- [Nouvelle bannière proposée](../../output/sites/coc/assets/banniere-coc-enquete.png), 1860×845, et [prompt](../../output/sites/coc/prompt-banniere.txt).

David a écarté explicitement `docs/systems/coc/COC Band.jpg` : « ne prend pas cette image pour la bannière ». La maquette locale utilise une nouvelle illustration d’enquête près d’un café. La vignette originale Stitch conserve son image de démonstration ; elle ne constitue pas l’aperçu final.

Les textes de tablette suivent le guide joueur du pilote2.3.0. Les copies originales du guide restent intactes ; la préparation corrige le simulateur d20/3d6, des effets de santé et la poursuite, avec dix familles de contrôles ciblés. Cela ne constitue pas une relecture intégrale des résumés avancés du guide.

Le refus automatique initial d’import de l’ancienne bannière est historique. Après l’accord, la nouvelle bannière603et les quatre captures604à607ont été importées, les quatre pages publiées et le guide déployé en accès public. Le menu119et le portail27incluent COC ; les quatorze cartes existantes et les autres liens sont inchangés. Aucun code GM-OS ni pilote modifié, aucun Git d’écriture dans GM-OS.

Les quatre pages et le guide répondent HTTP200 sans connexion. Les scripts du guide et Chart.js sont identiques aux copies préparées ; l’ajout technique Cloudflare est identifié. Le rendu natif WordPress est inspecté sur ordinateur et mobile, avec les deux lecteurs visibles ; leur lecture n’a pas été déclenchée. La tentative de capture mobile8000px renvoie un placeholder et ne valide pas le pied mobile ; le pied est présent dans le HTML public et visible sur ordinateur. Pas d’essai sur tablette physique.
