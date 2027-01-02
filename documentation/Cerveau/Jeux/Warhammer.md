---
title: Warhammer
date: 2026-12-30
tags: [cerveau, jeu]
---

# Warhammer

> Cette page relie les références et les extractions. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

## Les documents du jeu

- [Sous-site Warhammer](../../Planning/2027-01-02-karic-warhammer.md) : bannière originale, quatre pages, guide, Tablette Player complète et présentation OneDrive de 23 diapositives ; livraison, sources et preuves de publication, registre § 392.

- [Vidéo explicative — pilote 2.2.0](../../Planning/2027-01-01-video-explicative-warhammer.md) : MP4 livré de 33 min 13 s, huit chapitres, 40 séquences et 80 cartes sans audio ; décodage et revue en images conformes, lecteur hors ligne. Essayée par David le 01/01/2027.
- [Le Pont des quittances — campagne de recette](../../Planning/2026-12-31-campagne-recette-warhammer.md) : douze séances et des ateliers hors fiction. Deux lots : celui du 31/12 (67 cas, pilote 2.0.0) et sa révision du 01/01/2027 (112 cas, pilote 2.2.0), 101 joués dans l'application, les onze autres par David. [campagneDeRecetteWarhammer.spec.ts](../../../e2e/campagneDeRecetteWarhammer.spec.ts) joue les deux. Piège : régénérer une archive périme toutes ses preuves.
- **Le pilote**, dernier corrigé : [Warhammer-2.2.0.gmos-driver](../../../Export%20Dirvers/corriges/Warhammer-2.2.0.gmos-driver) (essayé par David le 01/01/2027) : il ajoute à la 2.0.0 la Corruption, les prières, la magie et le catalogue des Sorts (§ 389). Construit par `outils/warhammer/finir_warhammer.mjs`, contrôlé par `verifier_pilote.mjs`. Garder la [2.0.0](../../../Export%20Dirvers/corriges/Warhammer-2.0.0.gmos-driver) : le lot de recette du 31/12 s'y attache.
- **Le manuel du meneur** : [54-Jeu-Warhammer](../../User%20Guides/54-Jeu-Warhammer.md). **Le guide des joueurs** : [10-Jeu-Warhammer](../../Player%20Guides/10-Jeu-Warhammer.md).
- **La fiche HTML** : `docs/fiches/Warhammer/`, et sa [correspondance](../../../docs/systems/warhammer/fiche/correspondance.json). La **synthèse** : [améliorations de tous les pilotes](../../Planning/2026-10-20-ameliorations-tous-les-pilotes.md).
- Piège du combat : un PNJ de la Galerie a ses Blessures à deux endroits, sa fiche et sa jauge. La fiche fait foi (`laFicheDuPnjFaitFoi`, `santePrincipale.ts`) : tout ce qui touche la santé passe par `handleApplyImpact`, qui écrit les deux (corrigé le 31/12, registre § 1 bis).
- Pièges de la fiche : le champ d'une Compétence porte ses **Augmentations**, pas son total. Une ligne libre dit sa Caractéristique par son nom (`competencesDeWarhammer.ts`). Dans une formule de santé, écrire `//` pour un Bonus : `/` garde les décimales.
- [Création GM-OS Studio — thème, bannière, identité visuelle et fiche PJ](../../../output/gmos-studio/warhammer/creation-20261231/README.md) : fichiers et aperçus ; [note du 31/12/2026](../../Planning/2026-12-31-etat-et-reprise.md).
- [Références locales](../../../docs/Reference/_Warhammer/) : livre de base, PDF de sommaire, PDF d'index, fiche PJ et images.
- [Sommaire et index en Markdown plat](../../../output/sommaires/warhammer/README.md).
- [Spécification du jet et du combat](../../Planning/2026-12-30-warhammer-jet-et-combat.md) : critères, décisions, tâches.
- [Spécification du second chantier](../../Planning/2026-12-31-warhammer-magie-prieres-corruption.md) : magie, prières, Corruption, combat particulier. Règles de la Corruption : `corruptionDeWarhammer.ts` ; à l'écran, `CorruptionWarhammer.tsx`. Le Sombre Pacte et la Chance passent par la même fonction, `reprisesDuCampWarhammer` (`PanneauDeJet.tsx`). Règles des prières : `prieresDeWarhammer.ts`, table `colere_des_dieux` ; à l'écran, `PriereWarhammer.tsx`, quand le Test est « Prière », et `AmeliorationsWarhammer.tsx`, à reprendre pour les Sorts. Piège : la Colère se juge sur le Péché **au moment du jet**, gardé dans `warhammerDuLancer.priere`. Piège : la Colère tombe aussi sur une prière **réussie**, et un 0 aux unités vaut 10. Règles de la magie (Sort, Focalisation, Contre-sort) : `magieDeWarhammer.ts` ; préparation et issue d'un Sort : `sortAuJetDeWarhammer.ts` ; à l'écran, `MagieWarhammer.tsx`, quand le Test est Langue (Magick) ou Focalisation. Le Sort du jet, avec le total d'avant, est gardé dans `warhammerDuLancer.sort` : la Chance recompte le Round depuis lui. Piège : un malus de DR ne fait pas rater le Test, il fait manquer le NI ; et une ligne de Sort sans NI saisi se lit 0, comme un Sort mineur. Dégâts d'un Projectile magique : `projectileDeWarhammer.ts` les lit dans les Effets, `ProjectileWarhammer.tsx` porte le coup au poste. Piège : le − 20 d'une Blessure critique se mesure au Bonus d'Endurance de la cible, même quand le Sort l'ignore. L'Empoignade : `empoignadeDeWarhammer.ts` et `EmpoignadeWarhammer.tsx`, au poste seulement ; un bonus de situation (`ChoixDeWarhammer.situations`) se combine aux difficultés, sous leur plafond. Piège : l'Avantage et l'État Empêtré ne comptent en Force qu'entre les deux Empoignés. Le combat monté : `combatMonteDeWarhammer.ts`, dont `situationsDuPlateau` rassemble tous les bonus du plateau pour les deux camps ; un nouveau bonus de situation s'y ajoute. Le [catalogue des Sorts et des prières](../../../docs/systems/warhammer/sorts/catalogue.json) se corrige à la main ; `catalogueDeWarhammer.test.ts` en garde le compte, et vérifie que les règles lisent ses portées, ses durées et ses Dégâts. Tout tirage de table : `lireLaLigneDeWarhammer.ts`, au poste seulement. Piège : la carte a son propre « Dé déjà lancé » ; un essai doit viser l'étape « Préparer » ou la carte ; Talents lus par leur nom : `talentsDeWarhammer.ts` ; tables `corruption_physique` et `corruption_mentale`. Piège : un Talent nommé sans niveau vaut 1. Piège : l'Atelier des adversaires tire au sort les menus ; d'où une silhouette en texte. Il mettait aussi 1 dans tout nombre à 0, ce qui donnait des adversaires « Petits » (corrigé le 01/01/2027, registre § 1 bis).
- [Note du 01/01/2027](../../Planning/2027-01-01-etat-et-reprise.md).
- [Note du 30/12/2026](../../Planning/2026-12-30-etat-et-reprise.md).
- Tables du combat dans Table-OS : `databases/tables/Warhammer/`. Règles : `src/modules/dice/systemes/warhammer.ts`, `degatsDeWarhammer.ts`, `tablesDeWarhammer.ts`. Le bloc du pilote : `jetDeWarhammer.ts`, modèle dans la spécification. États : `etatsDeWarhammer.ts`. Le coup : `src/modules/combat/porterUnCoupDeWarhammer.ts` (seule porte qui écrit), `logic/coupsDeWarhammer.ts`, `CoupDeWarhammer.tsx`. Les Atouts et Défauts d'arme : `atoutsDeWarhammer.ts`. Piège : certains changent le **Test** (Précise, Pointue, Imprécise, Défensive), donc l'arme se choisit avant le jet et le Test se juge par `jugerLeCamp`, jamais par `jugerLeTest` seul. Les réserves (Chance, Destin…) : `reservesDeWarhammer.ts` et `ReservesWarhammer.tsx`. À l'écran : `WarhammerAuJet.tsx` et `adversairesDeWarhammer.ts` ([maquettes](../../Planning/visuels/warhammer-jet-2026-12-30/README.md)).

## Dans le registre

- [§ 392 · Sous-site Warhammer — publication — 02/01/2027](../../Planning/2026-08-23-chantiers-gares.md#392--sous-site-warhammer--publication--02012027).

- [§ 390 · Warhammer — vidéo explicative — 01/01/2027](../../Planning/2026-08-23-chantiers-gares.md#390--warhammer--vidéo-explicative--01012027).
- [§ 389 · Warhammer — magie, prières, Corruption et combat particulier, spécifiés — 31/12/2026](../../Planning/2026-08-23-chantiers-gares.md#389--warhammer--magie-prières-corruption-et-combat-particulier-spécifiés--31122026).
- [§ 388 · Warhammer — campagne de recette — 31/12/2026](../../Planning/2026-08-23-chantiers-gares.md#388--warhammer--campagne-de-recette--31122026).
- [§ 387 · Warhammer — thème, bannière, identité et fiche PJ — 31/12/2026](../../Planning/2026-08-23-chantiers-gares.md#387--warhammer--thème-bannière-identité-et-fiche-pj--31122026).
- [§ 386 · Warhammer — le jet, l'opposition et le coup porté, spécifiés — 30/12/2026](../../Planning/2026-08-23-chantiers-gares.md#386--warhammer--le-jet-lopposition-et-le-coup-porté-spécifiés--30122026).
- [§ 383 · Warhammer — sommaire et index du livre de base — 30/12/2026](../../Planning/2026-08-23-chantiers-gares.md#383--warhammer--sommaire-et-index-du-livre-de-base--30122026).

## Lecture des sources

Les numéros du sommaire et de l'index sont transcrits séparément ; leurs différences imprimées ne se corrigent pas par déduction. L'extraction n'a pas établi de décalage ; le registre `docs/systems/warhammer/livres.json` le donne : page PDF = page imprimée + 2, vérifié le 30/12/2026.

**Deux livres de base français sont dans le même dossier du NAS.** Celui de la table est `Livre de base.pdf` (« DR », « Tests spectaculaires »). `Warhammer 4 - Livre de base.pdf` est une autre traduction (« SL », « Oops! »), qui intervertit les jambes dans la table des localisations : ne pas forger dessus.
