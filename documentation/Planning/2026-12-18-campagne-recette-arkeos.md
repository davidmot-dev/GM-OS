---
title: "Arkeos — La Boussole des marées, campagne complète de recette"
date: 2026-12-18
type: recette
jeux: [Arkeos Adventures]
modules: [Trame, Session-OS, Donnees-et-sauvegarde, Fiches-de-personnage, Dice-OS, Tablettes]
---
# Arkeos — La Boussole des marées

> **Révision courante :** [recette refaite pour le pilote 2.1.0](2026-12-18-recette-arkeos-210.md),
> 71 cas et 142/142 contrôles automatiques réussis. Le présent document conserve la première
> livraison 2.0.0 et ses constats historiques ; ne pas le prendre pour le guide de la révision.

Demande de David, le 18/12/2026 : « GM-OS Campagnes de test — Arkeos ».
Méthode : plugin invoqué (`plugin://gmos-campagnes-tests@created-by-me-remote`), consignes lues
dans `gmos-campagnes-tests/0.2.0/skills/campagnes-de-test/SKILL.md` et procédure locale
`.claude/skills/campagne-de-recette/SKILL.md`.

## Livraison et import

- [ZIP complet](../../output/campagnes-tests/arkeos/Arkeos-La-Boussole-des-marees-campagne-et-recette.zip),
  **un seul** fichier de campagne `.gmos`, avec copie inchangée de son pilote, annexes et preuves.
- [Pilote de référence 2.0.0](../../Export%20Dirvers/corriges/Arkeos-2.0.0.gmos-driver) :
  ID `custom-1797545500308`, gabarit `tpl-1797545500309`, 27 champs.
  Ne pas reprendre l’export 1.0.0 qui utilisait un faux dé à une face.
  Vérifier la version installée ; le remplacement d’un pilote reste une action explicite du meneur.
- Puis importer [l’unique campagne](../../output/campagnes-tests/arkeos/01-Arkeos-La-Boussole-des-marees.gmos)
  en **Tel quel**. L’import ne met pas à jour le code de l’application.
- [Guide d’import](../../output/campagnes-tests/arkeos/LIRE-MOI.md) ;
  [campagne du meneur](../../output/campagnes-tests/arkeos/CAMPAGNE-DU-MENEUR.md), contenant les secrets.

Campagne originale pulp en 1936, dans un archipel fictif : retrouver une ingénieure et choisir
ensemble le sort d’un dispositif antédiluvien qui répartit les crues. Douze séances prévues,
quatre actes narratifs, 36 scènes préparées, pistes 4/5 permutables, quatre fins et des voies
alternatives à chaque étape. Trois héros nouveaux pour les trois joueurs autorisés par le
relevé du dépôt : Thomas D. `p-1`, Marie C. `p-2`, Lucas R. `p-3`. Aucun ancien PJ ni avatar copié.
Trois profils synthétiques supplémentaires, réservés aux ateliers. Les valeurs sont choisies
pour l’histoire et les contrôles ; aucune création novice réglementaire n’est revendiquée.

## Ateliers et couverture

Trame → **ATELIERS DE RECETTE — hors fiction** → R1 à R9 : mises et marges, Fortune, Baraka,
Touches/soins/limites, Intrigue/Souvenirs/Cliffhanger, Réminiscience/immobilisés, coopération et
poursuite, fiche/tablette, droits/médias/archives. **59 cas humains**, tous **NON TESTÉ**.

[Matrice](../../output/campagnes-tests/arkeos/MATRICE-COUVERTURE.md),
[cahier](../../output/campagnes-tests/arkeos/CAHIER-DE-RECETTE.md),
[CSV vierge](../../output/campagnes-tests/arkeos/resultats.csv),
[états de référence](../../output/campagnes-tests/arkeos/ETATS-DE-REFERENCE.md).

Le pilote n’a aucun module indépendant compatible : ne pas inventer de module Arkeos ou de
pioche de Fortune. Le Danger caché, le partage des mises, les Atouts neutralisés, les effets
différés, les soins et la progression restent à la table. Le panneau natif calcule les mises,
Fortune, marges et Touches, et écrit l’Audace au clic d’encaissement. La fiche HTML reliée et
les réserves du pilote sont utilisées telles quelles. L’état des réserves n’est pas transporté
par cet import Nexus : relever les valeurs, préparer R5 au bandeau (héros 3, meneur 2,
Cliffhanger 1), puis restaurer les seules valeurs de l’atelier. Ce ne sont pas trois valeurs
de départ réglementaires ; le Manuel du Héros ne fixe pas celle du meneur.

La restauration locale doit conserver les témoins de Lise (`notes_aventures`, Réflexion 2)
et S01.1 (`TEMOIN_FICTION`). **Nexus Remplacer réimporte toute la campagne** ; ne pas le
présenter comme une remise à zéro locale. Aucun clonage par défaut.

## Vérifications du 18/12

[Rapport détaillé](../../output/campagnes-tests/arkeos/RAPPORT-DE-VERIFICATION.md),
[provenance et SHA](../../output/campagnes-tests/arkeos/provenance.json),
[anomalies](../../output/campagnes-tests/arkeos/ANOMALIES-CONNUES.md).

- **120 contrôles automatiques, 118 réussis et deux échecs LIM-01 conservés.** Validation native
  du pilote et du manifeste ; création des états de santé par les fonctions métier ; mises,
  Fortune, Amplitude, Réminiscience, réserves, panneau et filtrage joueur.
- Injection Nexus en mémoire : une campagne ajoutée aux sentinelles, anciens PJ et avatars
  conservés, sauvegarde validée. Restauration locale par le store natif puis sérialisation,
  témoins narratifs conservés. Cela ne constitue pas un import ni un rechargement Electron.
- Filtrage GM-05 natif passé : aucune note du meneur, secret de séance ou indice privé fictif
  dans la charge joueur, contenu meneur non muté. Pas un essai du réseau Hub.
- Structure partielle du plugin valide ; liens et SHA des médias cohérents. **42 images**
  décodées hors ligne et examinées sur sept planches : neuf schémas de lieux, 24 aides textuelles,
  six cartouches (pas des portraits illustrés), deux documents d’essai, bannière. Aucun audio.
- Fiche acceptée sans erreur ni avertissement, intégrée au moteur et correspondance présente.
  ESLint ciblé sur les trois fichiers TypeScript d’essai : 0 erreur, 0 avertissement.
- Import/reprise Electron, Hub 360/768/1180, droits d’écriture distants, matériel et partie
  humaine **NON EXÉCUTÉS**. Lot livré **PRÉPARÉ AVEC ANOMALIE**, pas « vérifié dans GM-OS ».

### LIM-01 : la mise indisponible est avertie mais pas bloquée

Le vrai panneau résout et consigne une mise 5 avec Audace 6 et immobilisée 2 (disponible 4),
ainsi qu’une mise 1 à Audace zéro. Deux assertions du test
`outils/campagnes-de-recette/arkeos-limites.test.tsx` restent rouges ; elles ne sont ni ignorées
ni changées pour accepter le défaut. Pour jouer, contrôler manuellement la mise avant Lancer ;
à zéro disponible, ne pas miser. Aucun code applicatif corrigé en passant.

## Reproduire et passer la main

Sources nouvelles dans `outils/campagnes-de-recette/arkeos*.mjs`, `arkeos*.test.ts*`,
`arkeos.setup.ts`, `vitest-arkeos.config.mts` et `emballer-arkeos.mjs`. Commandes complètes dans
le rapport, copie des sources dans `reproduction/` du ZIP. Date fixe du lot :
`2026-12-18T12:00:00.000Z`, GM-OS 6.5.0. L’emballeur refuse des preuves périmées, un autre
échec ou des médias non relus.

Archive de campagne SHA-256 :
`7cf26543017d51d7d6cccb74bf135814058c6511030c7427c5382f76265f69ad`.

Le registre `2026-08-23-chantiers-gares.md` et la synthèse des pilotes étaient **déjà modifiés
par un autre agent** au début de ce travail : ils ne sont pas retouchés, conformément à
`AGENTS.md` (« un seul écrivain par fichier »). L’écrivain de ces documents peut y reporter
ce constat daté, avec les liens ci-dessus :

> Arkeos, 18/12 : campagne de recette La Boussole des marées livrée, un .gmos, 12 séances,
> 9 ateliers et 59 cas humains NON TESTÉ ; 118/120 contrôles passent, deux échecs LIM-01
> (mise supérieure au disponible). Import Electron et Hub non exécutés. Voir la note de recette
> du 18/12 ; traiter LIM-01 séparément avant de déclarer les limites de mise sûres.

Fichiers nouveaux non commités. Aucune commande Git en écriture, aucun service, aucun paquet
installé, aucun fichier `src/` ou `electron/` ni profil personnel modifié par ce chantier.
