---
title: "Maléfices — La Treizième Minute, campagne de recette"
date: 2026-12-09
type: recette
jeux: ["Maléfices"]
modules: []
---
# Maléfices — La Treizième Minute, campagne de recette

Demande de David, le 09/12/2026 : « GM-OS Campagnes de test — Maléfice ». Réalisation Codex, avec le plugin GM-OS Campagnes de test et la checklist locale campagne-de-recette. Aucun code applicatif, profil personnel ou fichier d’un autre chantier modifié ; aucun service lancé, aucun paquet installé, aucun commit.

## Livraison et import

- [Pack complet](../../output/campagnes-tests/malefices/Malefices-La-Treizieme-Minute-campagne-et-recette.zip).
- [Unique campagne](../../output/campagnes-tests/malefices/01-Malefices-La-Treizieme-Minute.gmos) : une enquête originale dans le Paris de 1900, douze séances prévues, quatre actes narratifs et 36 scènes ; dix ateliers hors fiction dans un cinquième acte, quatre fins alternatives. Le document complet du meneur, le cahier de 71 cas, la matrice, le CSV vierge et les états de référence sont dans le pack.
- Pilote utilisé : `Export Dirvers/corriges/Malefices_driver_gmos_finir.gmos-driver`, ID `custom-1796818154429`, version **2.2.0**, gabarit `tpl-1796818154429`, 35 champs. Copie inchangée jointe. L’export nominal `Maléfice_driver_gmos_1796818172056.gmos-driver` contient Alien et a été écarté ; ne pas se fier à son nom.
- Joueurs existants issus du relevé autorisé : Thomas D. `p-1`, Marie C. `p-2`, Lucas R. `p-3`. Trois nouveaux héros : Émile Vasseur, Jeanne Lenoir, Adrien Valette ; trois profils `[RECETTE]` aux valeurs choisies. Anciens PJ et avatars non copiés. Ne pas présenter ces profils comme des créations novices entièrement vérifiées.
- Import en **Tel quel**, après vérification explicite de la version du pilote ; aucune mise à jour silencieuse du pilote annoncée. Aucun module externe compatible ni table Table-OS à installer. L’application récente apporte les panneaux 2.2.0, les images du Grand Jeu et la fiche HTML reliée.

## Anomalie PRV-02 — à reprendre avant la validation des droits joueur

> **Corrigé le 09/12 par Claude Code** (registre § 345) : `caviarderPourLesJoueurs` retire les champs des sections `reserveeAuMJ`, gabarit par gabarit ; l'assertion passe, sur une charge qui nomme ses gabarits `customSheetTemplates`, comme la vraie synchronisation. **Essayé à la table par David le 09/12** : une tablette sur un personnage de Maléfices ne reçoit plus le Fluide. Le texte ci-dessous décrit l'état d'avant.

**Le filtre natif laisse passer les cinq champs secrets de Maléfices dans `sheetData`.** La section `reserveeAuMJ` est retirée de l’affichage par `sectionsDuJoueur`, mais `caviarderPourLesJoueurs` conserve `fluide`, `modificateur_magie_blanche`, `modificateur_magie_noire`, `lame_secrete` et `notes`. L’assertion qui attend leur absence échoue et reste en échec dans les rapports ; elle n’est ni ignorée, ni inversée, ni marquée comme succès attendu.

Preuve et reproduction : [test du lot](../../outils/campagnes-de-recette/malefices.test.ts), cas « PRV-02 — la charge joueur ne reçoit pas les cinq champs secrets de Maléfices ». La charge utilise uniquement les profils synthétiques de cette campagne. Ce constat porte sur la fonction native de filtrage ; aucune tablette physique ni capture réseau d’une application en cours n’a été essayée. Réserver la préparation au côté meneur tant que la confidentialité n’a pas été corrigée puis retestée. Les cas humains PRV-01 et PRV-02 restent NON TESTÉ.

Le filtrage historique GM-05 (`gmSecrets` des séances, notes de trame et indices non révélés) passe les essais ciblés. Il ne faut pas le confondre avec ce nouvel écart sur les valeurs de fiche.

**Avant une correction dans `src/` ou `electron/`, demander à David « GM-OS tourne-t-il ? » et attendre** ; l’invocation du plugin autorisait ici la fabrication de campagne, pas un correctif applicatif en passant.

## Vérifications faites

- **116 assertions : 115 passent, une échoue (PRV-02).** Les tests appellent le vrai pilote, la santé/naissance natives, les calculs du jet, l’affrontement, la confrontation et le Grand Art, le vrai bestiaire et la correspondance de 49 clés HTML.
- Injection Nexus native en mémoire : une campagne ajoutée aux sentinelles fictives, anciens PJ et avatars conservés ; construction et validation de la sauvegarde. Ce n’est pas un import Electron.
- Remise locale d’un profil après dépense de Destin, puis sérialisation/relecture : Culture générale 11 et note `TEMOIN_PJ_PRINCIPAL` d’Émile ainsi que `TEMOIN_FICTION` de S01.1 conservés. Aucun Nexus Remplacer comme reset partiel.
- `gmos_bundle.py verify` : structure Nexus v1 partielle valide, 44 médias, six personnages, trois joueurs. Toutes les empreintes des médias vérifiées.
- 42 images décodées et rendues, onze planches relues ; deux WAV synthétiques de quatre secondes décodés, **pas écoutés** ; 23 JPEG du paquet de l’application décodés. Les cartes ne sont pas déclarées installées dans Deck-OS par la campagne.
- Relecture de l’intrigue, des indices multiples, réactions, transitions, quatre fins et rôles des factions. Les plans sont des schémas sans échelle et les cartouches des aides typographiques, pas des portraits. Les informations privées retirées des descriptions publiques du dispensaire restent dans les notes du meneur.
- Import Electron, trois Hub, sorties physiques, services et recette humaine : **NON EXÉCUTÉS**. Les 71 cas humains restent NON TESTÉ.

L’archive contrôlée a pour SHA-256 `9b4bab97fd64eeec303afe7848487ff7cbb238e70bc535cebb40bcd5dcf72356`. L’emballeur relit cette empreinte dans tous les rapports et refuse les autres échecs ou sources modifiées. La bannière Paris 1900 reste native en 2172 × 543 px, l’accord d’agrandissement antérieur n’ayant pas été donné.

## Reproduire

Depuis la racine du dépôt, avec les dépendances existantes :

```text
node outils/campagnes-de-recette/malefices.mjs --regenerer
npx.cmd vitest run --config outils/campagnes-de-recette/vitest-malefices.config.mts --maxWorkers=4 --reporter=json --outputFile=output/campagnes-tests/malefices/verification-vitest.json
node outils/campagnes-de-recette/malefices-verifier.mjs
```

Le code de sortie Vitest demeure 1 tant que PRV-02 subsiste. Relire les planches et attester la revue dans `verification-medias.json` avant `node outils/campagnes-de-recette/emballer-malefices.mjs`. La régénération invalide les rapports dépendants. Les recettes et tests sont copiés sous `reproduction/` dans le pack ; les deux HTML et leur correspondance sont joints pour reprise, sans annoncer leur installation automatique au moteur.

## Registre et synthèse : report à coordonner

Le registre `2026-08-23-chantiers-gares.md` et la synthèse `2026-10-20-ameliorations-tous-les-pilotes.md` étaient déjà modifiés par l’autre chantier lors de cette livraison. La règle « un seul écrivain par fichier » a été respectée : ils n’ont pas été retouchés ici. Y reporter le lien vers cette note, la campagne livrée et l’écart PRV-02 à la prochaine consolidation, en distinguant préparation, contrôle en mémoire, recette applicative et essai de David. Ne pas cocher la confidentialité ni les 71 cas humains comme validés.

Huit nouveaux fichiers de recette et cette note, non commités. Les autres modifications visibles dans le dépôt ne sont pas celles de cette campagne.
