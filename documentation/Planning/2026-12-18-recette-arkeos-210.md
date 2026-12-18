---
title: "Arkeos 2.1.0 — nouvelle recette de La Boussole des marées"
date: 2026-12-18
type: recette
jeux: [Arkeos Adventures]
modules: [Trame, Session-OS, Donnees-et-sauvegarde, Fiches-de-personnage, Dice-OS, Combat-OS, Tablettes]
---
# Arkeos 2.1.0 — recette refaite

David : « refait la recette d'arkéos ». Reprise sur le pilote 2.1.0 et le code des commits
`30947e59` et `54a7477e`, sans modification de l’application ni des données personnelles.
Le [lot précédent](2026-12-18-campagne-recette-arkeos.md), son ZIP et ses preuves 2.0.0 restent
dans le dossier parent ; ils ne sont pas corrigés rétroactivement.

## Livrer et importer

- [ZIP 2.1.0](../../output/campagnes-tests/arkeos/v2.1.0/Arkeos-La-Boussole-des-marees-recette-2.1.0.zip)
  : une seule campagne `.gmos`, pilote inchangé joint, cahier et preuves.
- [Pilote de référence](../../Export%20Dirvers/corriges/Arkeos-2.1.0.gmos-driver) : vérifier
  version **2.1.0**, ID `custom-1797545500308`, gabarit `tpl-1797545500309`, 27 champs.
- [Guide](../../output/campagnes-tests/arkeos/v2.1.0/LIRE-MOI.md) ;
  [campagne](../../output/campagnes-tests/arkeos/v2.1.0/01-Arkeos-La-Boussole-des-marees.gmos).
  Les identifiants sont conservés : examiner les conflits dans l’aperçu Nexus si la première
  campagne a déjà été importée. Aucun remplacement n’a été réalisé dans GM-OS.

La même intrigue originale conserve ses douze séances prévues, 36 scènes narratives et quatre
fins ; trois héros et trois profils de contrôle pour les seuls noms/IDs de joueurs autorisés.
La Trame comporte maintenant **dix ateliers hors fiction**, accessibles directement, et
**71 cas humains NON TESTÉ**. R10 couvre « Affronter ». Le cahier ne demande plus un second
retrait manuel d’Intrigue après un Souvenir.

## Vérifications exécutées

**142 contrôles sur 142 réussis, aucun échec ni test ignoré.**

- Les deux assertions de **LIM-01** sont conservées et passent : mise 5 sur 4 disponibles et
  mise 1 à zéro Audace refusées. Seul leur sélecteur a suivi « Lancer » → « Miser ».
- « Affronter » : Touches retirées une fois au Danger ou à l’Audace ; Baraka ; cible ; Souvenir.
  Nouveau contrôle avec le héros réel de l’archive lié à sa fiche : Audace 12 lue malgré un
  pion obsolète à 0, Danger 8 → 7 et préremplissage suivant à 7, coup non réappliqué.
- Les six Archétypes du vrai gabarit posent exactement leurs trois Traits.
- Le dernier point de Souvenir est payé au panneau ; case décochée, puis indisponible à zéro.
- Injection Nexus en mémoire : une campagne ajoutée aux sentinelles, anciens PJ et avatars
  conservés, sauvegarde validée. Remise locale des seuls essais via le store natif puis
  sérialisation, témoins narratifs inchangés. Filtrage natif GM-05 passé, sans mutation du MJ.
- Structure partielle du plugin valide, manifeste natif accepté, liens et médias résolus.
  Fiche HTML acceptée 0/0, intégrée au moteur, correspondance présente.
- 42 images décodées par Chromium hors ligne, aucune requête HTTP ni erreur JS ; sept
  planches relues. ESLint sur les quatre fichiers TypeScript d’essai : 0 erreur/0 avertissement.
- ZIP relu, une seule campagne, copie du pilote et empreintes des fichiers vérifiées.

[Rapport](../../output/campagnes-tests/arkeos/v2.1.0/RAPPORT-DE-VERIFICATION.md),
[provenance](../../output/campagnes-tests/arkeos/v2.1.0/provenance.json),
[cahier](../../output/campagnes-tests/arkeos/v2.1.0/CAHIER-DE-RECETTE.md),
[états de référence](../../output/campagnes-tests/arkeos/v2.1.0/ETATS-DE-REFERENCE.md),
[constats](../../output/campagnes-tests/arkeos/v2.1.0/ANOMALIES-CONNUES.md).

SHA-256 de la campagne :
`04f20412ead04f465260e8c0da14b37ac99c1abb1e3397015b82fae65c0cc690`.

## Portée et reprise

Lot **PRÉPARÉ**, pas une validation humaine de partie. Import/rechargement Electron, réseau Hub
360/768/1180, droits d’écriture distants et matériel restent NON EXÉCUTÉS. Les 71 cas humains
restent NON TESTÉ. Aucun service lancé, aucun paquet installé, aucun profil personnel ouvert.

Les réserves se préparent au bandeau : leur état n’est pas transporté par cette archive.
Rétablir seulement les champs et objets d’essai ; pour R10, rétablir Danger 8 et profil CALIBRE
Audace 12/Traits 0, puis les valeurs de réserves préalablement notées. **Nexus Remplacer
réimporte toute la campagne**, jamais seulement l’atelier.

Reproduction : `arkeos.mjs --regenerer`, configuration `vitest-arkeos.config.mts` avec
`--maxWorkers=4`, `arkeos-verifier.mjs`, relecture des planches, `emballer-arkeos.mjs`.
Commandes et sources copiées dans le ZIP. Les sorties courantes sont sous
`output/campagnes-tests/arkeos/v2.1.0/` ; le lot parent est historique.

Le registre § 362 tient le suivi. L’essai de David reste distinct des preuves automatiques.
Fichiers non commités ; aucune commande Git d’écriture ni modification dans `src/` ou `electron/`.
