---
title: "Vampire V5 — Le registre des absents — 17/11/2026, régénéré le 16/12/2026"
date: 2026-11-17
type: recette
jeux: ["Vampire La Mascarade V5"]
modules: []
---
# Vampire V5 — Le registre des absents — 17/11/2026, régénéré le 16/12/2026

Demande de David : **GM-OS Campagnes de test pour Vampire**. Registre § 260, ligne 196.
Méthode du plugin `gmos-campagnes-tests` 0.2.0 et procédure locale `campagne-de-recette`.

Le 16/12/2026, la campagne a été **régénérée avec le pilote 2.3.0**. David a choisi « Refaire le
lot en 2.3.0 », puis « Régénère la campagne de recette Vampire avec le pilote 2.3.0 » (registre
§ 356). Ce document décrit le lot courant. Le lot du 17/11 est résumé en fin de page.

**Lot préparé : 121 contrôles sur 121. L'import réel et la recette humaine ne sont pas exécutés.**

## Livraison

- [Lot ZIP complet](../../output/campagnes-tests/vampire/Vampire-Le-registre-des-absents-Recette.zip), 3 038 104 octets, une seule campagne.
- [Campagne à importer](../../output/campagnes-tests/vampire/01-Vampire-Le-registre-des-absents.gmos).
- [Lire-moi et ordre d'import](../../output/campagnes-tests/vampire/LIRE-MOI.md).
- Documents du lot :
  - [Guide du meneur](../../output/campagnes-tests/vampire/CAMPAGNE-DU-MENEUR.md)
  - [Cahier des 53 cas](../../output/campagnes-tests/vampire/CAHIER-DE-RECETTE.md)
  - [États de référence](../../output/campagnes-tests/vampire/ETATS-DE-REFERENCE.md)
  - [Rapport](../../output/campagnes-tests/vampire/RAPPORT-DE-VERIFICATION.md)
  - [Anomalies connues](../../output/campagnes-tests/vampire/ANOMALIES-CONNUES.md)
- Pilote : [Vampire-2.3.0.gmos-driver](../../Export%20Dirvers/corriges/Vampire-2.3.0.gmos-driver), aussi fourni à part dans le ZIP. Il garde les identifiants `custom-1794902116143` / `tpl-1794902116144`. S'il est déjà importé, rien à refaire. Le lot ne remplace pas lui-même un ancien pilote.

La chronique originale se déroule à Valombre. On y efface des identités administratives pour
transformer la protection en dette. Elle compte douze séances prévues, quatre actes de fiction et
trente-six scènes. Les indices passent par plusieurs voies ; il y a des réactions adverses, des
conséquences et trois familles de fins. Le Registre est un système de fichiers et de faveurs
fictif ; il n'ajoute aucun pouvoir magique aux règles.

Trois nouveaux PJ rejoignent les joueurs existants, Thomas D. (`p-1`), Marie C. (`p-2`) et Lucas
R. (`p-3`) : Nadir Bellamy, Alma Delcourt et Sacha Morel. Trois autres profils `[RECETTE]` sont
réservés aux essais. Les valeurs sont des profils avancés de préparation, pas des créations
novices certifiées : les pouvoirs et la prédation restent à finaliser au livre. Il y a dix PNJ de
fiction et un opposant de recette. Aucun ancien personnage ni avatar personnel n'est recopié.
Chaque personnage porte les 157 champs du pilote 2.3.0.

Un cinquième acte, **ATELIERS DE RECETTE — hors fiction**, ouvre six ateliers : jets, Volonté,
Sang, corps, morale et liaisons. Les 53 cas sont tous **NON TESTÉ** dans le CSV de départ. Pour
recommencer un essai, on restaure les seuls champs du profil de recette, selon les états fournis.
**Nexus Remplacer agit sur toute la campagne**, pas sur un atelier.

Les 33 médias embarqués sont :

- douze plans schématiques sans échelle ;
- douze documents ;
- six cartouches typographiques de PJ, qui ne sont pas des portraits illustrés ;
- la bannière du pilote ;
- deux signaux WAV synthétiques de quatre secondes.

Aucun module Vampire spécialisé n'est compatible, et aucun module fictif n'a été créé.

## Ce que le pilote 2.3.0 change à la recette

- **Santé en points.** CORPS naît avec Santé 6 sur 6 (Vigueur + 3) ; l'anomalie VAM-A01 du
  17/11 est corrigée depuis le pilote 2.1.0.
- **Dégâts case par case.** Le champ `sante_degats` (X pour aggravé, / pour superficiel) est lié
  aux dix cases `damage.health.*` de la fiche HTML par la correspondance.
- **Régénération** proposée à l'étape « Préparer » (livre p. 216-219).
- Le cahier réécrit COR-01 à COR-05, COR-09, FIC-01 et IMP-01 pour ce modèle. **Ces cas sont NON
  TESTÉS.**
- **Avertissement de la Forge**, consigné dans `ANOMALIES-CONNUES.md` : le pilote ne dit pas où
  sont les armes ni leur portée (`tactical.armes`). La portée se tape donc à chaque tir.

## Vérifications

**121 contrôles automatisés, 121 réussis, aucun échec.** Tout échec bloque l'emballage. Le code
applicatif n'a pas été modifié dans ce chantier.

Contrôles exécutés sur l'archive livrée :

- manifeste natif, puis empreintes et références de tous les médias ;
- liens, types et bornes des 157 champs ;
- fonctions réelles de jets, de relances, d'Exaltation et de Compulsions ;
- correspondance HTML, dégâts case par case compris ;
- caviardage ;
- injection Nexus en mémoire, qui conserve les anciens PJ et les avatars sentinelles ;
- restauration locale sérialisée, qui ne change ni le héros ni la note de scène témoin ;
- contrôle par l'utilitaire portable du plugin, accepté (validation structurelle partielle).

Les 31 images et les deux WAV se décodent hors ligne. Les rendus ont été relus ; personne n'a
écouté les sons.

**Non exécutés** : import Electron, sauvegarde et rechargement réels, Hub en réseau aux trois
tailles, réception des jets et droits réels, matériel, IA et TTS. Aucun service n'a été lancé et
aucune donnée privée n'a été lue. Ces contrôles en mémoire ne valident pas la persistance réelle.
Le Remords, la frénésie, la prédation, les liens et la progression restent arbitrés à la table.

## Reproduction et empreintes

Depuis la racine du dépôt, sans installer de paquet ni lancer GM-OS :

```powershell
node outils/campagnes-de-recette/vampire.mjs
node outils/campagnes-de-recette/vampire-executer-tests.mjs
node outils/campagnes-de-recette/vampire-verifier.mjs
node outils/campagnes-de-recette/vampire-verifier.mjs --emballer
```

L'emballage exige une relecture consignée (`verification-relecture.json`) pour la même empreinte
d'archive. La génération est reproductible : relancée le 16/12, elle a redonné la même campagne à
l'octet près. Seul le ZIP change d'empreinte, parce qu'il embarque le rapport Vitest du jour. Les
sources, la configuration et le vérificateur portable sont aussi dans le dossier `reproduction/`
du ZIP. Le test de conformité ne fait pas partie de la suite générale du produit : il a sa
configuration dédiée.

- Campagne SHA-256 : `79750dc882d61da980a9d181e3bd85c86ceec77c2e1bfb852109abf46406268a`.
- Pilote SHA-256 : `7f3eb6e5d02eb84b545ae265154c796cd8fd21d2a703904261703c7673e0e3f3`.
- ZIP SHA-256 : `84c9219981576556dec7194d0c965eeb7d0fad851908803d5cab456424483aa4`.

Les sources de reproduction sont sous `outils/campagnes-de-recette/vampire*`. Rien n'a changé dans
`src/` ni dans `electron/`.

## Le lot du 17/11 (pilote 2.0.0), conservé

Ce lot est conservé dans `output/campagnes-tests/vampire-2026-11-17-pilote-2.0.0/`.

- Il comptait 105 contrôles : 104 réussites et un échec de conformité, VAM-A01, conservé exprès.
- VAM-A01 : avec `defaultHealthType=boxes` et sans `casesDeSante`, la naissance créait cinq cases
  génériques au lieu des six exigées par Vigueur 3.
- Le suivi des dégâts superficiels et aggravés (`/` et `X`) restait manuel.
- Ses 137 champs correspondent au pilote 2.0.0.
- Empreintes :
  - campagne `a674890257e6e86789ebffca640ac7fa2b3908dce7a3c1131a8e26d6dcc2db85` ;
  - pilote `623e7dec0b94aac576005d568247af462379a13bb802dedf4397b7861f42fc0b` ;
  - ZIP `61e3ddb9d3ee8b9e5f801eea1fac105b0e874a288e47f6c88f7330ed18b19efc`.
