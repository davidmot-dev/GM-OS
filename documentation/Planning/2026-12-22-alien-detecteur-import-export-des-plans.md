---
title: "Alien — importer et exporter les plans du détecteur M314"
date: 2026-12-22
type: chantier
jeux: ["Alien"]
modules: ["Modules-du-jeu"]
---

# Alien — importer et exporter les plans du détecteur M314 — spécification, 22/12/2026

> Demande de David (22/12/2026), après la saisie à la main des 32 zones du Cheiron
> (*Heart of Darkness*, p. 48) : « est-ce qu'il est possible de faire un module d'import ? »
> L'état du chantier se lit au registre, § 373.

Point de départ : le détecteur sait déjà ranger toute une préparation sous un nom (**Préréglages**,
23/10/2026, registre § 163). Il lui manque le chemin entre un fichier et un préréglage. Les plans
se préparent hors de GM-OS : un relevé de plan comme celui du Cheiron
(`output/alien/plans-m314/cheiron.py`) produit déjà les zones, leurs positions en mètres et leurs
passages. MU/TH/UR a un précédent d'export et d'import de fichier (format
`gmos-alien-muthur-configuration`, avec confirmation avant de remplacer).

## Le quoi

### Parcours

1. **Préparer un scénario.** Maman reçoit un fichier de plan (par exemple `cheiron.m314.json`).
   Dans **Cockpit › Modules du jeu › Détecteur de mouvement**, section **Préréglages**, elle
   touche **Importer un préréglage**, puis choisit le fichier. Le pupitre résume ce qu'il a lu :
   le nom, le nombre de zones et de pions, le porteur, le terrain et la batterie. Elle confirme.
   Un préréglage de ce nom apparaît dans la liste. Le plan en cours n'a pas bougé.
2. **Jouer.** Le jour de la séance, Maman rappelle ce préréglage comme n'importe quel autre.
3. **Garder ou transmettre un plan.** Maman choisit un préréglage, puis touche **Exporter ce
   préréglage**. Un fichier `.m314.json` est enregistré. Elle peut le retoucher hors de GM-OS,
   l'importer dans une autre campagne ou le garder de côté.
4. **Fichier refusé.** Un fichier abîmé, trop gros, d'un autre format ou dont le plan est
   incohérent est refusé, avec la raison. Rien n'est créé et rien ne change.

### Critères d'acceptation

- C1 · Un fichier valide crée **un nouveau préréglage** qui contient tout : réglages d'ambiance,
  effets CRT et parasites, plan, pions, porteur, terrain, batterie, cap et ouverture. Le plan en
  cours, le scan et les accès des PJ ne changent pas — essai.
- C2 · Rappeler le préréglage importé donne le même état que si le plan avait été saisi à la
  main puis enregistré : Tour 1, aucun pas dépensé, aucun scan — essai.
- C3 · Exporter un préréglage puis réimporter le fichier redonne un préréglage au contenu
  identique (aller-retour) — essai.
- C4 · Le fichier importé passe par **les mêmes contrôles** que la saisie : passages
  réciproques, 80 zones et 80 pions au plus, identifiants et noms valides, porteur parmi les
  pions, humain à deux zones par Tour. Il est refusé en entier à la première faute, avec un
  message qui la nomme — essai.
- C5 · Refus aussi pour un fichier qui n'est pas du JSON, dont le format ou la version est
  inconnu, ou qui dépasse 1 Mio — essai.
- C6 · Un nom déjà pris parmi les préréglages (sans tenir compte de la casse) n'écrase rien :
  le pupitre propose de renommer avant de confirmer. La limite de 32 préréglages est tenue —
  essai.
- C7 · **Le joueur qui oriente le M314** n'est jamais exporté ni importé : il désigne un
  personnage d'une campagne précise. Le préréglage importé revient à « Meneur seul » — essai.
- C8 · Aucune tablette ne reçoit le fichier, le préréglage importé ni son plan : la vue joueur
  reste filtrée comme aujourd'hui — essai.
- C9 · Le préréglage importé survit au redémarrage, à la sauvegarde automatique et à l'export de
  campagne `.gmos`, comme les autres préréglages — essai, puis **à l'écran par David**.
- C10 · Le relevé du Cheiron, exporté au nouveau format, s'importe sans erreur et donne ses 32
  zones — essai, puis **à l'écran par David**.

### Hors champ

- Lire une image ou un PDF de plan : le relevé se fait toujours hors de GM-OS.
- Importer directement dans le plan en cours : décidé par David, l'import passe toujours par un
  préréglage.
- Import et export pour MU/TH/UR (il a déjà le sien), le combat spatial ou la colonie.
- Un éditeur graphique de plan.

### Ce que David garde

- Les préréglages importés vivent où vivent les autres : fichier privé des modules, sauvegardes
  automatiques, exports de campagne. Aucune donnée nouvelle à protéger.
- Le format de fichier est **versionné** (`version: 1`) pour qu'un plan exporté aujourd'hui
  reste lisible par une version future du module.

## Décisions

- 22/12 — David, contenu du fichier : **« Préréglage complet »** → le fichier porte tout le
  préréglage, réglages d'ambiance compris, et pas seulement les zones.
- 22/12 — David, destination : **« Nouveau préréglage »** → l'import ne touche jamais le plan en
  cours ; le rappel reste le geste existant, avec sa confirmation.
- 22/12 — David : **« Oui, import et export »** → même format dans les deux sens.
- 22/12 — Proposition : le joueur qui oriente est retiré à l'export comme à l'import (C7).
  Seul choix possible tant qu'un identifiant de personnage ne vaut que dans une campagne.
- 22/12 — David : **« pas de Stitch, GM-OS est fermé, vas-y »** → pas de prompt Stitch (deux
  boutons et un résumé dans une section existante) ; feu vert pour la réalisation.
- 22/12 — À la réalisation : le relevé du Cheiron est livré **non raccordé** (`actif: false`),
  puisqu'il n'a pas encore de pions ; Maman coche « Raccorder » après avoir placé les siens.
- 22/12 — **Essai de David** : « j'ai réimporté Cheiron, mais je ne le vois pas », puis « j'ai
  l'impression que Cheiron a été remplacé par le préréglage précédent ». L'import marchait (rejoué
  dans un GM-OS jetable). Mais **Remplacer par la préparation actuelle**, placé avant le rappel et
  sans confirmation, avait écrasé le Cheiron par le plan affiché. Le schéma du Cheiron était en
  outre illisible : les noms s'empilaient. David : **« oui fais les deux »** → l'écrasement se
  confirme dans le panneau commun des trois modules, et un plan serré (médiane des plus courtes
  distances sous 15 m) se dessine en numéros avec une légende. Essais :
  `detecteur.vues.test.tsx` (2 neufs), 626 essais des modules verts, `tsc -b`, lint, e2e des
  préréglages et rappel du vrai Cheiron dans Electron (capture
  `jeu-alien-detecteur-plan-serre.jpg`).
- 22/12 — À la réalisation : la section du pupitre vit dans `echange-vues.mjs`, et ses essais dans
  un fichier neuf (`detecteurEchange.vues.test.tsx`) plutôt que dans `detecteur.vues.test.tsx`.

## Le comment

### Le format du fichier

```json
{
  "format": "gmos-alien-detecteur-prereglage",
  "version": 1,
  "nom": "Cheiron",
  "reglages": { "intensity": 25, "volume": 25, "contacts": 3, "proximity": 45, "noise": 10 },
  "config": { "crt": true, "glitches": true },
  "discret": { "actif": true, "terrain": "interieur", "energie": 5, "porteurId": "…",
               "cap": 0, "ouverture": 360, "zones": [ … ], "pions": [ … ] }
}
```

Le fichier ne porte pas ce qui s'est joué. L'import fixe `tour: 1`, `dernierScan: null`, les
`depense` à 0 et `joueurPorteurId: ''`, comme `preparationDiscrete()` le fait déjà à
l'enregistrement d'un préréglage. Les zones et les pions gardent exactement la forme validée par
`validerDiscret()` (`discret.mjs`).

### Fichiers et réutilisation

- `outils/alien/modules/detecteur/fichier.mjs` (nouveau) : `versFichier(prereglage)` et
  `depuisFichier(texte)`, purs. Ils lisent et écrivent le format, retirent ou fixent les champs
  joués, et contrôlent la taille, le format et la version. La validation du plan reste
  `validerContenu()` / `validerDiscret()` : aucune règle dupliquée.
- `outils/alien/modules/detecteur/moteur.mjs` : une commande `importer-prereglage`, charge
  `{ prereglageId, nom, contenu }`. Elle ajoute l'entrée par `enregistrerPrereglage()` (contrôles,
  limite de 32, nom unique) **sans toucher** à `tracker`, `config` ni `discret`. Comme pour les
  autres préréglages, `revision` augmente.
- `outils/alien/modules/detecteur/manifeste.json` : déclarer `importer-prereglage` (rôle `mj`).
  Le module passe en 0.6.0. `versionDonnees` reste 5 : l'état ne change pas de forme. On reste
  à 20 commandes, loin du plafond de 64.
- `outils/alien/modules/detecteur/vues.mjs` : dans le pupitre, sous les préréglages, une petite
  section **Échanger un préréglage**, propre au détecteur. Elle contient le choix du fichier, le
  résumé et la confirmation, le champ du nom en cas de doublon, et **Exporter ce préréglage**
  par `Blob` et lien `download`, comme `muthur/atelier.mjs`. Le composant commun
  `prereglages-vues.mjs` n'est **pas** modifié : MU/TH/UR et le combat spatial ne bougent pas.
- `output/alien/plans-m314/cheiron.py` : écrire aussi `cheiron.m314.json` au nouveau format
  (hors dépôt).

### Données : qui lit, qui écrit

- Un seul écrivain de l'état du module : son moteur, appelé par l'hôte des modules
  (`electron/modulesDuJeu/registre.ts`) sur une commande du MJ. L'import passe par une commande
  comme les autres, il ne s'écrit pas à côté.
- Le fichier est lu dans le pupitre (`FileReader`), puis converti par `depuisFichier()`. Le
  moteur refait tous les contrôles : un pupitre trafiqué ne peut pas passer outre.
- Lecteurs des préréglages : le pupitre du MJ seulement. `vuePour()` les retire déjà de la vue
  joueur (C8).

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : commande réservée au rôle `mj` par le manifeste ; le Hub ne l'a pas.
- [x] Chemin de données : aucun accès disque côté Electron ; rien à l'évaluation d'un module.
- [x] Tablettes : rien n'est diffusé ; vue joueur inchangée.
- [x] Les deux ports : sans objet.
- [x] Textes : écrits en dur dans le module, comme le reste du pupitre du détecteur (pas d'i18n
  dans `outils/alien/modules`).
- [x] Échap et surcouches : pas de surcouche nouvelle. Le choix de fichier est le dialogue du
  système.
- [x] Tablette, contexte non sûr : le module est déjà chargé dans le Hub. `crypto.randomUUID()`
  n'est appelé que dans le pupitre du MJ, comme les préréglages actuels.
- [x] Vérifié en T5 : le lien `download` passe par le téléchargement d'Electron (`will-download`) ;
  sans chemin imposé, Electron ouvre le dialogue d'enregistrement de Windows.

### Écran

Pas d'écran neuf : deux boutons et un résumé dans une section existante (décision du 22/12).

### Essais

- `npx vitest run --maxWorkers=4 src/modules/modulesDuJeu/detecteur.vues.test.tsx
  src/modules/modulesDuJeu/alienA8.vues.test.tsx` et un nouveau
  `src/modules/modulesDuJeu/detecteurFichier.test.ts`.
- `node --test outils/alien/modules/detecteur/verification.mjs`, `npx tsc -b`.
- e2e `e2e/prereglagesAlien.spec.ts` complété : import, rappel, export, dans le vrai client
  Electron. Puis les gardes de la suite complète avant le push.

## Tâches

- [x] T1 · `fichier.mjs` : `versFichier` / `depuisFichier` / `diagnostiquerPlan`, format, version,
      taille, champs joués retirés — couvre C3, C5, C7 · `detecteurFichier.test.ts` : 25 essais verts
- [x] T2 · Commande `importer-prereglage` dans le moteur, le manifeste et les types, module 0.6.0 —
      couvre C1, C2, C4, C6, C8 · mêmes essais, plus `node --test …/verification.mjs` (4 verts) ·
      GM-OS fermé selon David le 22/12
- [x] T3 · Section **Échanger un préréglage** (`echange-vues.mjs`) branchée dans le pupitre —
      couvre C1, C4, C5, C6 · `detecteurEchange.vues.test.tsx` : 4 essais verts
- [x] T4 · `cheiron.py` écrit `cheiron.m314.json` ; importé puis rappelé avec le vrai moteur :
      32 zones, 35 passages — couvre C10 (hors dépôt, `output/`)
- [x] T5 · e2e `prereglagesAlien.spec.ts` après `npm run build` : export par téléchargement
      Electron, import renommé, plan en cours intact, préréglage retrouvé au redémarrage —
      couvre C9 · 1 essai vert (20 s)
- [x] T6 · Manuel `54-Jeu-Alien.md`, capture `jeu-alien-detecteur-echange.jpg`, README du module,
      synthèse des pilotes (A15), registre § 373. Le guide des joueurs ne change pas : la tablette
      ne voit rien de nouveau. **Reste à essayer par David** : C9 et C10 à l'écran

Vérifications d'ensemble du 22/12 : `npx vitest run --maxWorkers=4 src/modules/modulesDuJeu
electron/modulesDuJeu` (66 fichiers, 624 essais verts), `npx tsc -b` sans erreur, `eslint` sans
avertissement sur les fichiers touchés. La suite complète tournera à la validation du push.

## Analyse

- 22/12 — relecture croisée :
  1. Chaque critère C1 à C10 est couvert par une tâche et un essai. C9 et C10 sont aussi
     « à l'écran par David ».
  2. Aucune tâche sans critère. T6 est la documentation exigée par `AGENTS.md`.
  3. Pas de contradiction avec les décisions : le plan en cours n'est jamais touché, le
     composant commun des préréglages n'est pas modifié, aucune donnée nouvelle n'est créée.
  4. Aucun [À TRANCHER] de périmètre. Reste un détail : le prompt Stitch.
  5. `git status` : `outils/alien/modules/detecteur/` n'a aucune modification en cours. La page
     `Cerveau/Jeux/Alien.md` porte une ligne ajoutée pour la migration des sites (§ 368) ; on
     ajoute une seule ligne à côté, sans toucher à la sienne.
