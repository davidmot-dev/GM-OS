# Bureau de l’Administration — NOC-M1

Demande de David du 28/11/2026 : commencer les modules externes NOC, avec rappels de l’identité
visuelle du jeu. Spécification : `documentation/Planning/2026-11-28-noc-modules-externes.md`, § 290.

## État du premier lot

**Livré le 28/11/2026, à essayer par David dans GM-OS.** Les maquettes corrigées sont dans
`documentation/Planning/2026-11-28-noc-modules/noc-identite-0.png` (joueur) et
`noc-identite-1.png` (pupitre). David les retient le 28/11 : « ok c'est très bien ».
Les vrais composants sont dans `src/modules/modulesDuJeu/administrationNoc/`, enregistrés
dans le registre des vues ; les trois SVG du thème NOC sont importés directement.

Le pilote `Export Dirvers/corriges/NOC-2.1.0.gmos-driver` est prêt à réimporter avec **Remplacer**.
Il garde les identifiants et la fiche du pilote 2.0.0 ; seules version et référence du module changent.

## Règles et décisions

- Livre de base français, p. 58 et 289–290, PDF + 2, relues directement et en image le 28/11.
- Huit types de formulaires ; la réquisition de biens distingue objet et fonds.
- Le coût des effets en niveaux de Bureau est distinct de leur nombre : l’absence de
  surveillance coûte deux niveaux, mais ajoute deux heures, pas quatre.
- Chaque unité répétée d’un effet compte comme un effet utilisé dans le calcul des démarches.
  Cette interprétation est détaillée dans la spécification et doit rester visible à la Loi.
- Le dépôt compte la demande dans le quota de l’aventure. L’annulation ne rend pas ce quota.
- Quart : 7 h ; cycle : 49 h ; mois : 686 h. Le registre n’utilise aucune horloge réelle.
- Dépôt → démarches → délivrance. La validité commence lors de la délivrance ; la Loi avance
  explicitement le temps fictionnel et délivre après la fin des démarches.
- Les Séquelles, restitutions et nuisances sont des suites **à traiter manuellement** par la Loi.
  Aucune fiche, réserve, ressource ou inventaire n’est écrit par le moteur.
- Rang/Bureau sont saisis et figés dans le dossier ; le contexte natif fournit seulement les
  identifiants et noms des personnages. Le module ne promet pas de lire ces scores sur la fiche.

## Architecture

`regles.mjs` évalue le formulaire ; `moteur.mjs` valide et commande l’état de campagne.
Le manifeste `noc-administration` n’autorise que la Loi aux commandes. `vuePour` construit
une liste blanche des documents délivrés à chaque bénéficiaire : notes de la Loi, autres
dossiers, brouillons, suites et journal n’entrent pas dans son objet JSON.

Le ServiceDesModules existant porte autorisations, sérialisation, stockage et import/export.
Les essais de service utilisent le vrai hôte **en mémoire**, avec des personnages fictifs ;
ils ne lisent aucun profil de David et ne démarrent aucun réseau.

## Vérifier sans installation ni service

```powershell
node --test outils/noc/administration/administration.test.mjs
node outils/modules-du-jeu/valider.mjs outils/noc/administration/manifeste.json
npx.cmd vitest run electron/modulesDuJeu/nocAdministration.test.ts src/modules/modulesDuJeu/catalogue.test.ts --maxWorkers=4
node outils/noc/administration/capturer.mjs
npx.cmd tsc -b
npx.cmd eslint outils/noc/administration/*.mjs electron/modulesDuJeu/nocAdministration.test.ts electron/modulesDuJeu/registre.ts src/modules/modulesDuJeu/catalogue.ts
node outils/noc/administration/livrer-pilote.mjs
```

Résultats au 28/11 : **109 essais réussis** (14 purs, 90 Vitest ciblés, 5 d’archives), aucun
ignoré ; manifeste conforme, types, lint et build réussis ; pilote sans constat et fiche inchangée.
Huit captures des vrais composants hors ligne, aux quatre largeurs, relues ; parcours de dépôt,
délivrance et consultation ciblée vérifiés dans le moteur réel. Rapport du pilote :
`output/modules-noc/administration/verification-pilote.json`.

## Essais restant à faire

Import Electron, vrai Hub réseau, appareils physiques et essai de David. Les tests d’hôte,
de sauvegarde et de restauration sont en mémoire ; le pont d’archives est simulé. Le banc
`capturer.mjs` fonctionne en fichier local, avec Edge hors ligne et sans aucun serveur.
La notice livrée est `output/modules-noc/administration/LIRE-MOI.md`.
