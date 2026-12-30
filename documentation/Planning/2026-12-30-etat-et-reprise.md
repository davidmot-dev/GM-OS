---
title: "État et reprise — 30/12/2026"
date: 2026-12-30
type: note-du-jour
jeux: ["Warhammer", "Kult", "Shaan"]
modules: []
---

# État et reprise — 30/12/2026

## Production de la session

David demande à GM-OS Studio de construire les index et tables des matières depuis `docs/Reference/_Warhammer`.
Le [registre §383](2026-08-23-chantiers-gares.md#383--warhammer--sommaire-et-index-du-livre-de-base--30122026) consigne la livraison : **384 entrées de sommaire**, dont 12 titres de chapitres sans page, et **1 267 entrées d'index**.

[Livraison et méthode](../../output/sommaires/warhammer/README.md), deux Markdown UTF-8 plats et rapport JSON.
Sources : les trois pages du PDF TOC et les six pages du PDF Index, inspectées visuellement dans l'ordre des colonnes ; 33 colonnes contrôlées, titres coupés réunis, numéros et différences des sources conservés. Chaque ligne source est comptabilisée. Les empreintes des quatre PDF restent identiques.

## Reprendre

La demande d'extraction est traitée. Les fichiers de sortie restent dans `output/`, exclu de Git ; ils ne sont pas intégrés à un pilote ou à l'Oracle. La préparation d'un pilote Warhammer n'a pas été demandée. Aucun changement dans `src/`, `electron/`, les références, les exports ou les données personnelles ; aucun paquet, service ou Git d'écriture.

La [note précédente](2026-12-28-etat-et-reprise.md) et le registre conservent les autres chantiers. La modification préexistante de `2026-12-05-clock-os-instruments-par-pilote.md` n'appartient pas à cette session.

## Points à conserver

Le sommaire et l'index comportent des différences imprimées : ne pas les harmoniser. Les numéros sont ceux du livre, sans calcul de décalage PDF. Python est disponible via `C:/Users/david/AppData/Local/Python/pythoncore-3.14-64/python.exe` ; l'alias WindowsApps échoue dans le bac à sable. `pypdf` et le rendu Node `pdf-parse` étaient déjà installés.

## Suite — Kult : Divinité Perdue

Même demande de David pour `docs/Reference/_Kult`, atelier sommaire de GM-OS Studio : [registre §384](2026-08-23-chantiers-gares.md#384--kult--sommaire-et-index-de-divinité-perdue--30122026), [livraison](../../output/sommaires/kult/README.md). **202 entrées de sommaire** (199 paginées, trois titres de livres sans page) et **625 entrées d'index**, deux Markdown UTF-8 plats. Huit pages vues, vingt colonnes contrôlées, premières et dernières entrées relevées ; toutes les lignes sources comptabilisées. Numéros éloignés de leurs titres réassociés visuellement, listes de pages coupées réunies, espaces parasites et titre GAÏA rétablis d'après les images. Graphie imprimée « mis influents » conservée. Empreintes des cinq PDF inchangées. Préparation et rendus dans `output/gmos-studio/kult/sommaires-index/`, fichiers dans `output/sommaires/kult/`, hors Git. Pages du cerveau créées pour relier ces préparations ; aucune intégration d'un pilote ou de son corpus demandée ou effectuée.

## Suite — Shaan Renaissance : Manuel d’itinérance

David demande les index et tables des matières depuis `docs/Reference/_Shaan` : [registre §385](2026-08-23-chantiers-gares.md#385--shaan--sommaire-et-index-du-manuel-ditinérance--30122026), [livraison](../../output/sommaires/shaan/README.md). **216 entrées de sommaire** et **98 entrées d’index**, en Markdown UTF-8 plat. Le PDF nommé TOC contient deux pages de sommaire et quatre pages de glossaire : l’index reprend les termes et renvois de ce glossaire, sans ses définitions. Six pages vues, dix-huit colonnes contrôlées ; couche OCR réordonnée par coordonnées, seize bandeaux de chapitres et leurs pages repris sur l’image, page 242 du bandeau Les Acquis rétablie, erreurs OCR corrigées selon les images. Différences entre sommaire et glossaire conservées. Empreintes des cinq PDF inchangées. Fichiers dans `output/sommaires/shaan/`, préparation et rendus dans `output/gmos-studio/shaan/sommaires-index/`, hors Git. Aucune intégration d’un pilote ou du corpus ; aucun paquet, service ou Git d’écriture.

## Suite — Warhammer : la spécification du jet et du combat (Claude Code)

David : *« oui, écris la spécification et déplace l'errata »*. [Registre § 386](2026-08-23-chantiers-gares.md#386--warhammer--le-jet-lopposition-et-le-coup-porté-spécifiés--30122026), [spécification](2026-12-30-warhammer-jet-et-combat.md), décisions prises (*« tes conseils partout »*). L'errata est rattaché au livre de base dans `livres.json`.

Le même jour : corpus reforgé par David depuis `Livre de base.pdf`, contrôlé, douze fiches corrigées (T0) ; T1 codé, `src/modules/dice/systemes/warhammer.ts` ; la Forge ne coupe plus un sujet à son trait d'union (`src/modules/forge/rules/inventaire.ts`).

T2 codé ensuite dans le même fichier (`opposerLesTests`). Quatre fiches d'autres jeux renommées, au nom coupé par l'ancien défaut.

T3 ensuite : `src/modules/dice/systemes/degatsDeWarhammer.ts` (localisation, dégâts, Critique, Maladresse).

T3 bis : les cinq tables du combat dans `databases/tables/Warhammer/`, et `tablesDeWarhammer.ts`.

T4 : le bloc `jet.warhammer` (`src/modules/dice/systemes/jetDeWarhammer.ts`), ses contrôles dans la Forge, branché au panneau, à la tablette et au pupitre.

Maquettes de T5 faites : [relecture](visuels/warhammer-jet-2026-12-30/README.md).

T5 : le panneau (`WarhammerAuJet.tsx`) et le Test opposé, d'après les maquettes A et C ; e2e sur une vraie tablette, `e2e/jetDeWarhammerSurLaTablette.spec.ts`.

T6 : le coup (`CoupDeWarhammer.tsx`, `porterUnCoupDeWarhammer.ts`), l'Avantage, les États et la fin du Round. En même temps, la bannière « Nouveau message » ne couvre plus le résultat d'un jet demandé, sur toutes les tablettes (`useNotificationDeMessage.ts`).

T7 : la Chance sous le Test et la carte des réserves (`ReservesWarhammer.tsx`, `reservesDeWarhammer.ts`) ; « Début de séance » remonte la Chance.

T8, fait le 31/12 : les Atouts et Défauts d'arme (`atoutsDeWarhammer.ts`, `CoupDeWarhammer.tsx`). L'arme se choisit avant le jet, et se corrige sous le résultat.

**Par quoi reprendre** : T9, quand David aura forgé le pilote. Premier geste : passer son export à `controlerLePilote` et comparer ses champs aux blocs de la spécification (T4, T6, T7, T8). La fiche doit porter une case d'Atouts par arme.

Les tablettes ne reçoivent plus les points de vie ni la fiche des adversaires, dans tous les jeux (`sansLaFicheAdverse`, registre § 1 bis).

**À trancher par David** : les PNJ cachés aux joueurs partent encore vers les tablettes avec leur nom et leur description, sans être affichés (même entrée du registre).

**À ne pas repayer** : un nouveau jeu qui nomme ses résultats doit passer par `resultatVenuDeLaTablette.ts`, qui jette tout libellé inconnu sans rien dire. Et le titre d'un jet au journal est le nom de sa **composante** : un jeu qui n'en a qu'une, « Test », doit prendre le nom du champ (`nomAuSeuil`).

Sur la tablette, `redire` joint la demande du meneur à tout ce qu'il envoie : une dépense de réserve répondait au Test demandé et le fermait. Ce qui n'est pas un jet passe `horsDuJet`.

Dans un essai, un faux `Math.random` fixe, posé avant `addCombatant`, donne le même identifiant à deux combattants : le poser après.

Encore : deux PDF du même livre, aux noms presque égaux. Comparer le `sources:` de la première fiche forgée au `chemin` de `livres.json` avant de forger la suite. Le « é » du dossier du NAS est en deux caractères (`e` + U+0301) : un chemin retapé au clavier échoue, le copier depuis `livres.json`.
