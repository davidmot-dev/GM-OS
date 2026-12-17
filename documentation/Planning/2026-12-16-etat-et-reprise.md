---
title: "État et reprise — 16/12/2026 (Claude Code)"
date: 2026-12-16
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 16/12/2026 (Claude Code)

## Ce que la session a produit

- **Note du 15/12 complétée** : le correctif « Centre de liaison » (`40c60e69`), les commits
  `e9ae798d` et `f33b2918` (qui étaient encore dits « non commités ») et les deux pushs validés.
- **Le dernier constat ouvert du § 1 bis, traité** : les deux commits du 13/12 partis « sans
  validation » (registre, § 1 bis, entrée du 13/12, suite du 16/12).
  - Ce n'était ni Codex ni un second push : `47dc91a6` et `7d53d05a` sont signés Claude Code. Ils
    ont été commités **pendant** la validation d'un push lancé sur `18bdcf26`, et ce push les a
    emportés.
  - La cause a été reproduite dans un dépôt jetable. Par HTTPS, git confie au transport le **nom**
    de la branche, relu au moment d'envoyer, et pas le commit que le crochet a validé.
  - `scripts/hooks/pre-push` relit maintenant chaque branche après la validation et refuse le
    push si elle a bougé.
  - Nouvel essai `scripts/hooks/pre-push.test.mjs`, qui pousse vers un dépôt nu temporaire :
    `node --test scripts/hooks/pre-push.test.mjs`, 3/3 (rouge avant la correction). Gardes 11/11.
- **Non commité** : `scripts/hooks/pre-push`, `scripts/hooks/pre-push.test.mjs`, le registre, la
  note du 15/12 et celle-ci.

- **Les commits.** Crochet et essai dans `44bfd31a`, documentation dans `68f76542` : les deux sont
  poussés et validés, le distant égale le local.
- **Le personnage de démonstration de Maléfices** (registre § 355, suite du 16/12). David : « pour
  Maléfices mais pas BRP SRD qui est un système de référence ».
  - Clémence Aubertin est ajoutée à `e2e/personnagesDesJeux.ts`.
  - Deux captures dans `Player Guides/captures/` (vue synthétique et Ma fiche), et
    `10-Jeu-Malefices.md` illustré.
  - `00-Index.md` dit comment les refaire : `GMOS_PILOTES_DES_JEUX` sur une copie seule de
    `corriges/Malefices-2.3.0.gmos-driver`.
- **Un défaut trouvé en chemin** (§ 1 bis du 16/12, et synthèse des pilotes, section Maléfices).
  - Sur la tablette, Maléfices offre des Sauvegardes (Avantage, Désavantage) au lieu de son jet.
    La cause : `estUneSauvegarde` ne reconnaît que Pendragon comme un d20 jugé par son jeu.
  - Non corrigé : cela touche `src/`.
  - La page du guide signale l'écart, et l'onglet de test n'est pas photographié.
- **Non commité** : `e2e/personnagesDesJeux.ts`, les deux captures, `10-Jeu-Malefices.md`,
  `00-Index.md`, le registre, la synthèse des pilotes et cette note.

## Par quoi reprendre

**Le jet de Maléfices sur la tablette est corrigé** (David : « GM-OS est fermé, corrige le jet de
Maléfices » ; registre, § 1 bis du 16/12).

- La tablette a le panneau de jet : `reglePropre` est posé pour `jet.malefices`
  (`lectureDuPilote.ts`).
- Le pupitre reste en Sauvegarde (`DiceBoard.tsx`).
- Le menu Tirage est retiré du panneau pour Maléfices (`PanneauDeJet.tsx`).
- « 1 fléau » ne s'écrit plus sous un échec (`malefices.ts`, `grandJeuDeMalefices.ts`).
- Huit essais neufs.
- Les quatre captures de Clémence Aubertin sont prises, et les guides 10 et 54 sont à jour.
- **Non commité.**

Premier geste : l'essai de David sur une vraie tablette, avec un PJ de Maléfices. Il doit voir le
panneau de jet complet, sans Avantage ni Désavantage, et la relance par le Destin.

Le crochet `pre-push` corrigé a déjà servi une fois, sans rien bloquer (`40c60e69..68f76542`) ;
au prochain push, toujours vérifier par `git ls-remote origin refs/heads/production` ce qui est
parti.

## Ce qu'il ne faut pas repayer

- **Un d20 « sous ou égal » est pris pour une Sauvegarde** (`estUneSauvegarde`) tant que son jeu
  ne pose pas `reglePropre`. Un pilote neuf qui juge son d20 lui-même (Pendragon, Maléfices) doit
  y être ajouté, et le pupitre vérifié : sans garde, un pilote en `count-success` y tombe en
  réserve de dés.
- **`fails` compte des « fléaux »** (les 1 d'une réserve), que le panneau affiche. Une règle de jeu
  qui rend un seul d20 met `fails: 0`, même sur un échec.

- **Le fichier `Export Dirvers/Maléfice_driver_gmos_1796818172056` contient Alien.** Le pilote de
  Maléfices est `corriges/Malefices-2.3.0.gmos-driver` : à toujours lire `gameDriver.name` dans le
  `state.json` avant de se fier à un nom de fichier.

- **Le message d'un push ne dit pas ce qui est parti.** `0730ff10..18bdcf26` s'affiche même quand
  GitHub reçoit un commit plus récent. Seul `git ls-remote` fait foi.
- **Ne rien commiter pendant qu'un push valide.** Le crochet le refuse désormais, mais au prix
  d'une validation perdue (dix minutes).
- **`python -I` ignore `PYTHONIOENCODING`.** Pour écrire de l'UTF-8 dans la console, utiliser
  `sys.stdout.reconfigure(encoding='utf-8')`.
- **Dans le Bash de l'agent, un chemin `C:/…` dans `PATH` se coupe au deux-points.** Écrire
  `/c/…`.

## Suite du 16/12 — la recette automatique et le guide des essais

**Ce que la suite a produit** (David : « peux-tu faire les tests UAT avec Playwright et me donner
un guide pour les tests, pour être plus efficace ? » ; registre § 356, ligne 291) :

- `scripts/lancer-la-recette.ps1` : la recette en un geste, treize fichiers e2e, une instance
  jetable, les captures dans `output\recette\<date-heure>\`.
- Deux essais neufs : `e2e/carteProjeteeEtEchos.spec.ts` (287) et
  `e2e/jetDeMaleficesSurLaTablette.spec.ts`.
- `e2e/relaisEntreFenetres.spec.ts` remis à jour : il était périmé depuis la revue du 13/12.
- Le guide : `documentation/Planning/2026-12-16-guide-des-essais.md`.
- **71 essais sur 71 verts.**
- Les commits du matin (`585f90ff`, `0d63b147`) sont poussés : le « non commité » plus haut ne
  vaut plus. **Les fichiers de cette suite ne sont pas commités.**

**Par quoi reprendre** : la partie « à l'œil » du guide, par David, en une séance (poste seul,
projecteur, vraie tablette). Puis reporter ses lignes au registre. Pour les écrans de référence,
relancer `.\scripts\lancer-la-recette.ps1 -Filtre ecrans` une fois le Zenbook en principal.

**Ce qu'il ne faut pas repayer** (détail au § 4 du guide) :

- Un e2e qui attend une valeur **par défaut** ne prouve pas la réception (`#ffffff`).
- Une donnée fabriquée doit avoir la forme du vrai geste : un champ refusé fait rejeter **tout**
  le message entre fenêtres (`lireChamps` rend `null`).
- Une revue qui change un comportement relance les e2e du module, pas seulement Vitest.
- Playwright ne vérifie pas les types des essais, et `tsc -b` ne couvre pas `e2e/`.
- PowerShell 5.1 :
  - `@x` sur une chaîne seule la découpe en lettres ;
  - sous `Stop`, la première ligne qu'un outil Node écrit sur sa sortie d'erreur arrête le
    script (la construction a été coupée en plein milieu ; Vite a fini seul).

### Suite : Cosm de Torg, écrans de référence, recette Vampire

David : « Ajoute l'essai du Cosm de Torg au guide, fais le point 3 et le point 4 » (registre § 356).

- Le Cosm de Torg est dans le guide (partie A, point 5) et dans la recette
  (`e2e/clockSuitLeCosm.spec.ts`, 1/1).
- Écrans de référence, Zenbook principal : 40/40, aucune image à refaire.
- **La recette Vampire est refaite avec le pilote 2.3.0** (David : « Refaire le lot en 2.3.0 »).
  - Le lot du 17/11 venait du pilote 2.0.0 ; il est conservé à part.
  - 121 contrôles sur 121.
  - Les cas du corps sont réécrits ; ils sont NON TESTÉS.
  - La Forge avertit que la fiche 2.3.0 ne dit pas où sont les armes.
  - Lot emballé : `output/campagnes-tests/vampire/Vampire-Le-registre-des-absents-Recette.zip`.
  - Régénéré une seconde fois à la demande de David (« Régénère la campagne de recette Vampire
    avec le pilote 2.3.0 ») : même campagne à l'octet près, 121 sur 121, ZIP `84c92199…`. Le
    document `2026-11-17-campagne-recette-vampire.md` décrit désormais le lot courant.
- Piège : **une recette garde le pilote de sa fabrication.** Un pilote corrigé ensuite laisse le
  lot rouge sans que rien ne le signale, tant que personne ne le relance. Relancer
  `vampire-executer-tests.mjs` (et ses pareils) après chaque nouvelle version d'un pilote.

### Suite : le nettoyage des fichiers de travail

David : « il y a énormément de fichier de travail que tu utilises et consulte pour GM-OS, je
voudrais que tu fasses un nettoyage, tu ne jette rien, tu archives » (registre § 357).

- **Archive hors du dépôt** : `C:\Projet_David\GM-OS-archives\2026-12-16\`. Elle contient
  554 entrées, soit 7 871 fichiers et 2,42 Go. Son `LIRE-MOI.md` et ses deux inventaires donnent
  les chemins d'origine et une empreinte par fichier.
  - `tmp/` passe de 443 entrées à 10, et `scratch/` de 144 à 26.
  - `output/` reste entier : toutes ses entrées sont soit utilisées, soit récentes.
  - `crash.log`, `debug.log` et `e2e-resultats/` sont archivés.
- **Notes du Planning** : les 129 notes « état et reprise » d'avant le 01/12 sont dans
  `Planning/Archive/`. 440 liens sont réécrits, et aucun lien relatif n'est cassé.
- **Défaut constaté** (§ 1 bis) : 24 dossiers aux noms illisibles à la racine. Ils ne contenaient
  que `Microsoft\Spelling\neutral` ; ils sont archivés comme témoins.
- **Par quoi reprendre** : commiter le nettoyage, sur demande de David. Git verra 129 renommages
  et 2 349 fichiers suivis de `tmp/` et `scratch/` partis dans l'archive.
- Piège : **un dossier peut refuser d'être renommé** (« accès refusé ») quand un fichier y est
  ouvert. C'était le cas de `tmp/cartes-tarot-ombres`, qui contient un `venv`. Il s'est déplacé
  élément par élément. Avant de retirer un dossier, compter ce qu'il contient : un dossier
  « vide » peut contenir des sous-dossiers.
- **Second passage** (David : « tu finis le nettoyage »). Ce que le code nomme mais où il ne fait
  qu'écrire part aussi : 21 dossiers de `scratch/`, 5 d'`output/` et `test-results/`. Ce qu'un
  outil lit, ou qu'une note lie, reste en place. Les 16 documents d'avril à septembre que rien ne
  citait vont dans `Planning/Archive/`. L'archive compte 581 entrées, 8 645 fichiers et 2,75 Go.
  Il reste `tmp/` 10 entrées, `scratch/` 5 et `output/` 30.
- Piège : **« nommé par le code » ne veut pas dire « lu par le code ».** La plupart des chemins
  de `scratch/` et d'`output/` sont des sorties qu'un outil recrée. Seuls quelques-uns sont des
  entrées. Les trier ligne par ligne ne suffit pas : une lecture faite plus loin dans le script,
  à travers une variable (`travail`, `TMP`), ne se voit pas sur la ligne du chemin.
