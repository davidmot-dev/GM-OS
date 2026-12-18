---
title: "État et reprise — 17/12/2026"
date: 2026-12-17
type: note-du-jour
jeux: ["Arkeos Adventures"]
modules: []
---
# État et reprise — 17/12/2026

## Le cerveau Obsidian, étape 1

David : « je voudrais me servir d'Obsidian comme cerveau pour GM-OS, pour les développements »,
puis, après l'arborescence proposée sur papier : « non c'est bien, commence » (registre § 358).

- **Le coffre s'ouvre sur la racine du dépôt.** Les réglages sont dans `.obsidian/` :
  - liens Markdown relatifs, mis à jour quand on renomme ;
  - nouvelles notes dans `documentation/Cerveau/Notes-de-David/` ;
  - modèles dans `documentation/Cerveau/Modeles/` ;
  - masqués : `node_modules`, `dist`, `output`, `tmp`, `scratch`, `Export Dirvers`, `sessions`,
    `docs/` (corpus de l'Oracle) et quelques autres ;
  - Obsidian Sync désactivé pour ce coffre.
- **`.gitignore`** : les réglages communs du coffre voyagent avec le dépôt, mais pas
  `workspace.json`. Les anciens coffres de `Planning/` et de `User Guides/` restent locaux.
- **La porte d'entrée** est `documentation/Cerveau/00-Accueil.md` : le travail en cours, les
  modules (vers leurs guides, en attendant leurs pages), les 23 jeux (manuel et guide des joueurs),
  puis des emplacements réservés aux leçons et aux décisions.
- **Le dossier de David** (`Notes-de-David/`, avec un `LIRE-MOI.md`), où les agents n'écrivent
  pas. Cinq modèles : Idée, Retour de séance, Journal de David, Page de module, Page de jeu.
- **Les renvois** : `AGENTS.md` (le cerveau et l'interdit d'écrire chez David),
  `documentation/README.md` (le cerveau, et le lien « note du jour » qui visait le 15/09) et le
  skill `clore-la-session` (tenir le lien « Note du jour » du cerveau).

## Vérifié

- `vault_lint.py` sur `documentation/` :
  - les mêmes 25 liens cassés qu'avant, aucun dans le cerveau ;
  - les mêmes 10 doublons ;
  - 20 dossiers sans accueil, contre 18 : `Cerveau/Modeles` et `Cerveau/Notes-de-David/Journal` ;
  - les cinq modèles comptent parmi les notes que rien ne cite, ce qui est normal pour un modèle.
- Liens relatifs de tout le dépôt : 3 469, dont les mêmes 23 cassés qu'avant.
- `git check-ignore` : `app.json` versionné, `workspace.json` ignoré.

## Par quoi reprendre

1. **David** :
   - fermer dans Obsidian les coffres `documentation/Planning` et `documentation/User Guides` ;
   - ouvrir `C:\Projet_David\GM-OS-v5` comme coffre (« Ouvrir un dossier comme coffre ») ;
   - dire si le démarrage est lent : `node_modules` compte environ 81 000 fichiers qu'Obsidian
     parcourt même masqués.
2. **Ensuite**, archiver les deux anciens réglages (`documentation/Planning/.obsidian`,
   `documentation/User Guides/.obsidian`), une fois leurs fenêtres fermées.
3. **Étape 2** : une page d'accueil par dossier (18 en manquent), les 25 liens cassés, les 10
   noms en double, et les notes que rien ne cite.

## Ce qu'il ne faut pas repayer

- **Ne pas retirer le dossier `.obsidian` d'un coffre ouvert** : Obsidian le recrée aussitôt en
  écrivant `workspace.json`. Ces deux coffres étaient notés « ouverts » le 17/12.
- **Un lien vers un dossier ne s'ouvre pas dans Obsidian** (il marche sur GitHub). Il faut viser
  une page.
- **Le script `vault_lint.py --vault-init` ne masque ni `node_modules` ni `dist`.** Et notre
  `.gitignore` ignorait tout `.obsidian/` : il faut ré-inclure `/.obsidian/` avant d'y laisser
  passer `app.json` et les autres réglages.

## Suite : ouverture du coffre et étape 2

David : « c'est fait ». Le coffre `GM-OS-v5` est ouvert, les deux anciens sont fermés, et
leurs réglages sont archivés (`C:\Projet_David\GM-OS-archives\2026-12-17\`).

- **Pages d'accueil** : `Planning/INDEX.md`, `Planning/Archive/INDEX.md`, `Walkthroughs/INDEX.md`,
  `Architecture/INDEX.md`, `Migration/INDEX.md` et `Technical Docs/analysis/INDEX.md`. Elles sont
  reliées depuis l'accueil du cerveau et le README.
- **Liens** : 18 réparés dans la documentation, plus 4 dans le README racine. Il en reste 7, dont
  la cible a disparu (registre § 358).
- **Doublons** : six copies identiques archivées ; l'exemplaire de `Walkthroughs/` reste.
- **Contrôle** (`vault_lint.py documentation`) : 7 liens cassés au lieu de 25, 4 doublons au lieu
  de 10, 5 dossiers sans accueil au lieu de 18, 5 notes que rien ne cite au lieu de 275.
- **Par quoi reprendre** : l'étape 3, une page par module et par jeu, puis les leçons.
- Piège : **un titre qui contient des crochets** (« [TERMINÉ] ») casse le lien d'un index généré.
  Il faut les remplacer par des parenthèses dans le texte du lien.
- Piège : **les dossiers qui commencent par un point** (`.agents/`, `.claude/`) sont invisibles
  dans Obsidian. Un lien vers eux marche sur GitHub et dans VS Code, mais pas dans le coffre.

## Suite : l'étape 3, les pages du cerveau

David : « fait l'étape 3 », puis « tu prends toutes les notes, tu partages le cerveau avec codex.
commit et pousse l'étape 3 ». `AGENTS.md` et la passation (§ 1, point 6) y renvoient Codex.

- **Modules** : 25 pages dans `documentation/Cerveau/Modules/`, avec un `INDEX.md` par famille.
  Chacune donne ses guides, son code, sa documentation technique, ses dossiers de chantier, ses
  essais e2e, les titres des sections du registre qui en parlent et ses pièges.
- **Jeux** : 23 pages dans `documentation/Cerveau/Jeux/`. Chacune donne son dernier pilote de
  `corriges/`, son manuel 54, son guide des joueurs 10, son corpus et `livres.json`, sa recette,
  ses dossiers, ses essais et ses sections du registre, puis ses pièges.
- **Leçons** : 10 pages par thème dans `documentation/Cerveau/Lecons/`, soit 76 leçons sorties de
  la mémoire de Claude, chacune avec sa source.
- **Décisions** : `documentation/Cerveau/Decisions/INDEX.md`, datées et sourcées.
- **L'accueil** mène à tout cela.
- **Vérifié** :
  - le générateur refuse tout lien ou chemin de code absent, et n'en a trouvé aucun ;
  - `vault_lint.py documentation` donne les mêmes chiffres qu'à l'étape 2, et aucune erreur dans
    `Cerveau/` ;
  - sur tout le dépôt, 5 187 liens relatifs, dont 13 cassés, tous anciens.
- **Par quoi reprendre** : que David parcoure le cerveau dans Obsidian (vue graphique, une page de
  module, une page de jeu) et dise ce qui manque ; puis le commit, s'il le demande.
- Piège : **sous Git Bash, `sed -i` retire les CRLF d'un fichier**, même quand il ne remplace
  rien. Il l'a fait sur le registre. Remède : modifier les fichiers CRLF (registre, README de la
  documentation, guide des essais) par Python, avec `newline=""`, et recompter les `\r` après.
- Piège : **les listes générées vieillissent.** Les sections, dossiers et essais d'une page ont
  été trouvés par nom le 17/12, et ne se mettent pas à jour seuls.

## Suite : l'étape 4, les en-têtes et les tableaux

David a choisi l'option C : « les en-têtes décrivent, le registre seul dit l'état ». Rien n'est
commité.

- `scripts/cerveau/en-tetes-des-notes.mjs` a posé un en-tête (`title`, `date`, `type`, `jeux`,
  `modules`) sur les 459 notes de `Planning/` et `Planning/Archive/`. Lancé sans argument, il
  vérifie.
- `documentation/Cerveau/Tableaux/` : trois bases (par jeu, par module, par type). Chaque page de
  jeu et de module a son tableau.
- La règle est écrite dans `clore-la-session`, la passation (§ 7), `AGENTS.md` et les décisions.
- **Vérifié** : 0 note sans en-tête, 459 en-têtes valides en YAML, aucune ligne de note retirée,
  fins de ligne gardées, aucun lien cassé nouveau.
- **Par quoi reprendre** : que David ouvre `Cerveau/Tableaux/Notes-par-jeu.base` et une page de jeu
  dans Obsidian, et dise si les tableaux s'affichent et si les étiquettes sont justes.
- Piège : **un mot du titre n'est pas un sujet.** « lu dans NotebookLM », « modules Foundry » ou
  « après-midi » taguaient à tort Oracle, Modules du jeu ou Audio. Ces règles ne regardent plus que
  le nom du fichier : relire un échantillon avant d'écrire en masse.
- Piège : **la documentation des Bases ne décrit aucune clé de tri.** Je n'en ai pas inventé ; un
  clic sur une colonne trie, et Obsidian enregistre lui-même son choix dans le fichier.

## Suite : commit de l'étape 4, push en attente

- **Commit `b7cfe240`**, en local seulement. Le push a été refusé par la validation :
  `src/modules/forge/rules/corpusDerivable.test.ts` lit les corpus présents sur le disque. Le
  corpus **Arkeos** (`docs/systems/arkeos/`) est nouveau, non versionné et était en cours d'écriture
  le 17/12 ; il n'est ni de Claude, ni dans ce commit. Son groupe « Dés et composition du jet » fait
  21 736 caractères, pour un plafond de 21 024.
- David : « on attend la fin d'arkeos ». Je n'ai ni forcé le push, ni déplacé Arkeos.
- **Par quoi reprendre** : une fois Arkeos fini ou corrigé, relancer
  `npx vitest run --maxWorkers=4 src/modules/forge/rules/corpusDerivable.test.ts`, puis pousser
  `b7cfe240` et les mises à jour de cette note et du registre.
- **Essai de David dans Obsidian** : la base par jeu s'affiche (une vue par jeu, au menu en haut à
  gauche) ; les étiquettes vues sont justes. Mais 14 notes Alien seulement sur 33 : Obsidian, ouvert
  pendant la réécriture, n'a pas tout réindexé. « Recharger l'application sans enregistrer » devrait
  rattraper.
- Piège : **un corpus en cours d'écriture sur le disque bloque tous les pushs**, même s'il n'est pas
  versionné, parce que les essais de la Forge lisent `docs/systems/` tel qu'il est.
- **Le push, à 22 h 34** : Arkeos échouait toujours (21 736 caractères). David a choisi l'option 3,
  « mettre Arkeos de côté le temps du push ». Ses 24 fichiers ont été relevés avec leurs empreintes
  SHA-256, puis déplacés dans `C:\Projet_David\GM-OS-archives\2026-12-17\arkeos-pendant-le-push\`,
  et sont remis à leur place après le push. Arkeos n'est **pas corrigé** : son groupe « Dés et
  composition du jet » dépasse encore le plafond, et bloquera le prochain push tant qu'il sera sur
  le disque dans cet état.

## Suite : le corpus d'Arkeos relu (`/relire-un-corpus Arkeos`)

- **20 fiches sur 20** relues contre le *Manuel du Héros* (PDF = imprimée + 1), **sept corrigées**,
  treize conformes, toutes `relu: true` (registre § 359). Les erreurs : le dé de Fortune recopié
  d'une coquille du livre (« 2-4 » pour Neutre, p. 46), la table d10 dite absente (elle est p. 47),
  les échelles Danger et Difficulté interverties, des mises dites « secrètes », l'abri lu comme une
  taille, l'Automatique chromé pris pour une protection, les conditions de soins prises pour des
  complications.
- **Le blocage des pushs est levé** : le groupe « Dés et composition du jet » est passé de 21 736 à
  environ 20 030 caractères, sous le plafond de 21 024. 62 fichiers d'essai de la Forge verts.
- **Par quoi reprendre** : demander à David s'il faut versionner `docs/systems/arkeos/`. Aujourd'hui
  il n'est pas suivi par git, et le corpus ne survit que sur ce disque.
- Piège : **le livre peut avoir tort.** La table du d6 imprime « 2-4 » ; le carnet l'a recopiée
  fidèlement. Une plage qui chevauche sa voisine se signale, elle ne se recopie pas.
- Piège : chaque page du PDF porte en filigrane le nom et l'adresse de l'acheteur. Les extraits de
  travail (`scratch/arkeos-audit/`, hors git) ont été effacés après la relecture ; aucune fiche ne
  la contient.

## Suite : Arkeos Adventures fini (`/finir-un-pilote Arkéos`)

- **Produit** (registre § 360, non commité) : le jet `jet.arkeos` (`systemes/arkeos.ts`,
  `ArkeosAuJet.tsx`, branché dans `PanneauDeJet.tsx`), deux gardes dans `controlesDuPilote.ts`, le
  pilote 2.0.0 `Export Dirvers/corriges/Arkeos-2.0.0.gmos-driver` (`outils/arkeos/finir_arkeos.py`),
  la fiche HTML au moteur 35 (`outils/arkeos/integrer_au_moteur.mjs`) et sa correspondance 45/45,
  le manuel 53/54, le guide des joueurs, la synthèse, `Cerveau/Jeux/Arkeos.md`.
- **Par quoi reprendre** : l'essai de David. Réimporter `Arkeos-2.0.0.gmos-driver` avec
  « Remplacer », puis : une mise de 6 contre un Danger de 10 avec Atout et Ressource 2 (« Ouf ! De
  justesse », aucun dé) ; une mise de 7 sur 12 (la Fortune se tire) ; la fiche HTML d'un héros
  (Traits, Souvenirs ligne par ligne). Captures du jeu et de la tablette faites le 18/12 (§ 360) ;
  suite annoncée par David : Combat-OS, l'Archétype qui remplit les Traits, le point d'Intrigue du
  Souvenir.
- Piège : **un pilote forgé peut inventer un dé** pour un jeu qui n'en lance pas. Un dé à une face
  passait tous les contrôles ; `controlerLePilote` le refuse désormais (`jet.reserve.faces`).
- Piège : **sans réserve, `preparerLeJet` avertit « rien à lancer »** et le panneau grise « Lancer ».
  Un jeu sans dé doit être exempté là (`descripteur.arkeos`), comme les dés échelonnés.
- Piège : **une case nombre de moins de 25 px** sur une fiche HTML doit masquer les flèches du champ
  (garde de `electron/correspondanceDesFiches.test.ts`) ; la règle s'ajoute au `customCss` de la
  fiche copiée et du moteur, pas à la livraison d'origine.
