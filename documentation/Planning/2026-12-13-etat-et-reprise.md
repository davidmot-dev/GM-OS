---
title: "État et reprise — 13/12/2026 (soir)"
date: 2026-12-13
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 13/12/2026 (soir)

> Claude Code. Sujets du soir : les deux constats Blade Runner du 07/11, la relecture des corpus
> 2d20 et SRD YZE (registre § 339, ligne 274), la ligne 279 du registre. Tout est commité et sur
> `production` (`18bdcf26`, `47dc91a6`, `7d53d05a`).

## Ce que la session a produit

- **Les deux constats Blade Runner du 07/11 étaient déjà corrigés** (`18bdcf26`, § 1 bis). La clé
  `_gmos_blade_runner` est réservée depuis le 15/11 (`CLES_RESERVEES_DE_LA_FICHE`). `hpQuiSuitLaFiche`
  existe depuis le 24/11 (`af8a3eb4`). Rejoué avec le pilote Blade Runner 2.1.0 : Santé 8 → 7 donne
  hp 7/8 ; Sang-froid 5 → 4 laisse hp inchangé.
- **Corpus 2d20 relu 19 sur 19, SRD YZE 17 sur 17** (`47dc91a6`, § 339). Sources : les SRD de
  `\\CLOUDDAVID\Media\Jeux de Rôle\04. Générique`. Toutes les fiches sont corrigées, sauf une fiche
  YZE conforme. Les corrections les plus lourdes :
  - la remise à zéro des jauges des tâches et conséquences étendues, inventée ;
  - l'échelle de couvert « de un à quatre dés », inventée ;
  - la jauge de Fatigue bornée ;
  - la création de personnage 2d20 ;
  - les cinq coûts de la poussée du YZE.
- **Registres des livres créés** : `docs/systems/2d20/livres.json` (huit chapitres, clé `jeu`) et
  `docs/systems/srd-yze/livres.json`. PDF = imprimée pour les deux.
- **Compte des fiches non relues** : plus aucune fiche `relu: false` dans `docs/systems/`, hors deux
  brouillons (`argyropee/drafts`, `noc/drafts`) et les archives `rules-v1/`.
- **Ligne 279 du registre close** (`7d53d05a`) : Maléfices 2.2.0 avait été essayée le 09/12.

## Par quoi reprendre

Il n'y a aucun chantier que l'agent puisse avancer seul. Les essais de David attendus sont aux
lignes 288 à 284 (§ 353 T6, § 352 T5, § 351 T9, § 350 T10, § 349), 282 et 267. Au § 1 bis, deux
constats restent ouverts :

1. **Le push sans validation du 13/12** : `47dc91a6` et `7d53d05a` sont arrivés sur GitHub
   4 s après le push de Claude, qui ne portait que `18bdcf26`. Auteur non identifié ; Codex
   tournait. David vérifie de son côté.
2. **Les captures de référence périmées**, laissées de côté par David le 13/12.

Le code d'un `pre` multiplié deux fois est corrigé depuis (voir « Suite du 13/12 » ci-dessous).

## Ce qu'il ne faut pas repayer

- **La validation du push lit l'arbre de travail, pas le commit.** Le premier push de `18bdcf26`
  a échoué à cause de fiches relues mais non commitées : les notes de relecture faisaient
  déborder deux groupes de la borne de la Forge (2d20 21 310, YZE 21 216 pour 21 024).
  - Remède : `npx vitest run src/modules/forge/rules/corpusDerivable.test.ts --maxWorkers=4`
    **avant** de pousser dès qu'un corpus est touché. Raccourcir en retirant les doublons entre
    « Résolution des jets » et « Degrés de réussite », pas en relevant la borne.
  - Ne pas couper la sortie du push par `| tail -5` : la cause de l'échec disparaît. Écrire la
    sortie complète dans un fichier.
- **Lire le SRD 2d20 avec `pdftotext`** : pypdf colle les mots et double le texte. Chaque chapitre
  est paginé à part ; dans les notes, citer « Ch3 p. 12 ».
- **Les fiches YZE citent une édition française absente du NAS**
  (`yearzeroengine-srd-v1.0-fr.pdf`). La relecture s'est faite sur la v1.0 anglaise.
- **Compter les constats ouverts du § 1 bis** demande de chercher les entrées datées
  (`**JJ/MM/AAAA —`) sans ✅. Une recherche sur les puces ou les tableaux les manque.

## Suite du 13/12 — le code d'un `pre` multiplié deux fois

- **Corrigé et poussé** (`f053e449`, validation complète réussie). Demande de David : « Corrige le
  code d'un pre multiplié deux fois », GM-OS fermé.
  - Le défaut : la règle du curseur « Chiffres et code » se calcule en `1em` du parent. Un `code`
    dans un `pre` valait donc la taille × curseur².
  - Le correctif : dans la couche `base` de `src/index.css`,
    `:is(.font-mono, code, kbd, samp, pre) :is(…) { font-size: 1em }`. Un texte en chasse fixe
    imbriqué dans un autre reprend la taille de son parent.
  - L'essai ajouté : `electron/paliersDeLaChasseFixe.test.ts`.
  - Vérifié : `npx tsc -b`, puis `npx vite build` (la règle est dans `@layer base` de la CSS
    construite).
  - Le constat est marqué ✅ au § 1 bis.
- **Les pushes `8c38c461` et `f053e449` sont partis par le push de Claude**, chacun après la
  validation complète. L'envoi sans validation de `47dc91a6` et `7d53d05a` reste à éclaircir
  (§ 1 bis).
- **Piège** : une règle de taille en `em` posée sur une liste d'éléments se multiplie dès que
  deux d'entre eux s'imbriquent. La couche `utilities` passe devant `base` quelle que soit la
  spécificité du sélecteur.

## Suite du 13/12 — captures de référence et commit du reste

- **Registre, trois entrées mises à jour** : la grille projetée livrée au § 352 (T1 à T4, T5 à
  l'écran, ligne 287) ; le constat `.font-mono` livré au § 353 (T1 à T5, T6 à l'écran,
  ligne 288) ; la ligne 190 (la colonie est livrée et approuvée au § 326).
- **Captures de référence régénérées** (David : « j'ai modifié l'écran principal pour que tu
  puisse refaire les captures de références »), commit `f6a875c4`.
  - Le Zenbook était en écran principal. La comparaison donnait 20 écarts sur 40, chacun sur
    1 à 3 % des pixels.
  - Chaque image de différence a été relue : toutes les différences viennent de changements
    livrés.
  - Après `--update-snapshots` (18 images réécrites), le contrôle passe à **40 sur 40**.
  - C'est noté au § 1 bis et à la tâche T4 de `2026-12-13-taille-des-chiffres-font-mono.md`.
- **Le reste des fichiers est commité** (David : « s'il reste des choses à commiter, même qui
  ne sont pas de toi, fais-le et pousse une dernière fois ») :
  - `3cdea213` : tables et maquettes Pendragon, note de la vidéo Maléfices ;
  - `b8ae884f` : sources des plugins `gmos-videos` et `karic-sites` ;
  - `cac1827c` : fiches de Blacksat et d'« À la claire fontaine » ;
  - `9e27ef8b` : `docs/Reference`, dont les PDF de `_Pendragon` et `_Pénombre` sont retirés
    du dépôt.
  - Le push `f6a875c4..9e27ef8b` est passé, validation complète réussie.
  - Volontairement **hors des commits** : `Export Dirvers/` (consigne), les PDF, vidéos et
    sons de `docs/Reference/` (environ 250 Mo, « jamais de PDF dans le dépôt ») et `tmp/`. Ils
    restent sur le disque.
- **Par quoi reprendre** : les essais de David à l'écran, lignes 288 à 284, 282 et 267 du
  registre. Ensuite, les trois constats notés au § 1 bis ce soir :
  - le libellé « Centre de liaison » coupé en trois lignes ;
  - la capture d'Effets Sonores qui dépend de la machine ;
  - la position de la barre latérale, qui change d'un passage à l'autre.
- **Piège** : les captures de référence exigent le Zenbook en écran principal, mis à 200 %.
  Sinon, les 40 tests échouent tous sur la taille (1 440 × 900 au lieu de 1 441 × 901). Relire
  les images de différence *avant* de lancer `--update-snapshots` : cette commande accepte
  tout, y compris une régression.
