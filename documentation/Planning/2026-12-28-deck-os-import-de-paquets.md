---
title: "Deck-OS — importer un paquet depuis un PDF ou des images"
date: 2026-12-28
type: chantier
jeux: []
modules: ["Deck-OS"]
---

# Deck-OS — importer un paquet depuis un PDF ou des images — spécification, 28/12/2026

> Demande de David (28/12/2026) : « est-ce que le mécanisme d'import de deck de carte qu'on a utilisé
> pour Pioche-MJ peut être repris de Deck-OS ? », puis « je veux pouvoir continuer à créer des deck
> avec l'ancienne méthode, je voudrais que les 2 cohabite », puis « jusqu'aux joueurs, tu peux écrire
> la spécification ».
>
> État : livré, T1 à T11 faites le 28/12 ; clos, essayé par David le 29/12 — registre § 381.

Deux mots pour toute la suite : un paquet **manuel** est créé comme aujourd'hui, en indiquant un
dossier d'images ; un paquet **importé** est fabriqué par GM-OS à partir d'un PDF ou d'images.

## Le quoi

### Parcours

1. **En séance.** David charge un paquet importé, tire, projette, donne une carte à un joueur. Le
   joueur la voit sur sa tablette, la joue ou la propose à un autre. Rien ne distingue ce paquet d'un
   paquet manuel, sauf que David peut lire à son poste le texte de la carte tirée.
2. **Importer.** Dans la bibliothèque des paquets, à côté de « Nouveau paquet », David clique
   « Importer un PDF ou des images ». Il choisit un PDF (une carte par page) ou plusieurs images. Les
   pages se lisent avec une progression, qu'il peut annuler. Une planche de vignettes s'affiche : il
   touche le dos, écarte les pages inutiles, marque les débuts de catégorie s'il en veut, choisit le
   nom et le jeu, puis enregistre. Le paquet apparaît dans la liste, fermé aux joueurs.
3. **Importer avec des catégories.** Il marque « Lieux » à la page 2 et « Objets » à la page 31.
   L'enregistrement crée deux paquets, « Nom · Lieux » et « Nom · Objets », avec le même dos.
4. **Créer à la main.** « Nouveau paquet » ouvre le formulaire d'aujourd'hui, inchangé.
5. **Modifier ou supprimer un paquet importé.** Il change le nom, le jeu, la défausse ou l'ouverture
   aux joueurs. Le dossier, le motif et le nombre de cartes ne se modifient pas. Supprimer demande une
   confirmation, qui annonce que les images partent aussi.
6. **Exporter le pilote.** L'archive emporte les paquets importés du jeu, images comprises. Importée
   sur un autre poste, elle les rend jouables.

### Critères d'acceptation

**Import**

- C1 · Un PDF de *n* pages donne *n* cartes, moins les pages écartées et la page du dos, dans l'ordre
  du document. — essai
- C2 · Plusieurs images JPG, PNG ou WebP donnent une carte chacune, dans l'ordre du choix. — essai
- C3 · Le dos vient d'une page, d'un fichier à part, ou, sans choix, d'un dos neutre fabriqué par
  GM-OS. Aucun paquet importé n'a de dos manquant. — essai
- C4 · Avec *k* noms de catégories, l'import crée *k* paquets de même dos. Les cartes placées avant la
  première catégorie forment un paquet au nom de l'import ; il n'est pas créé s'il est vide. — essai
- C5 · Annuler, quitter l'écran ou échouer en cours d'écriture ne laisse ni paquet dans la liste ni
  image orpheline ; un message dit l'échec. — essai
- C6 · Un PDF réel de 200 pages s'importe sans figer GM-OS. — à l'écran par David

**Cohabitation**

- C7 · Un paquet manuel existant s'affiche, se tire, se modifie et se supprime comme avant ; GM-OS
  n'efface jamais un fichier de son dossier. — essai
- C8 · Un paquet importé porte la marque « Importé » dans la liste ; ses champs de dossier, motif,
  extension, numérotation et nombre de cartes ne sont pas modifiables. — essai
- C9 · Modifier un paquet importé en cours de partie ne vide ni les mains, ni la pioche, ni la
  défausse. — essai

**Jusqu'aux joueurs**

- C10 · Une carte d'un paquet importé s'affiche au poste du meneur, à la projection et sur une
  tablette du réseau. — essai de bout en bout, puis à l'écran par David sur une vraie tablette
- C11 · Un paquet importé est fermé aux joueurs tant que David ne l'ouvre pas. Pioche, main, don,
  réserve et carte scellée suivent les règles existantes. — essai
- C12 · Le texte d'une carte se lit au poste du meneur, une fois la carte tirée. Il n'apparaît dans
  aucun message envoyé aux tablettes, ni à la projection, et le serveur ne le livre pas si on demande
  son adresse. — essai

**Conservation**

- C13 · Un paquet importé, ses images et son texte sont là après un redémarrage. — essai de bout en
  bout
- C14 · Les images et les textes sont copiés dans le dossier de sauvegarde de GM-OS dès l'import. Si le
  dossier d'origine disparaît, GM-OS les remet en place au démarrage suivant. — essai
- C15 · Supprimer un paquet importé demande confirmation et efface ses images, sauf si un autre paquet
  s'en sert encore. La copie de sauvegarde reste. — essai

**Export du pilote**

- C16 · L'archive `.gmos-driver` contient les images des paquets importés du jeu. Le bilan annonce le
  nombre de paquets et leur poids. — essai
- C17 · Importée sur un profil vierge, l'archive rend ces paquets jouables. Un paquet déjà présent
  n'est pas remplacé, et une copie de pilote (« cloner ») garde ses images. — essai
- C18 · Une archive d'avant ce chantier s'importe comme avant. — essai

### Hors champ

- Tirer par catégorie à l'intérieur d'un même paquet.
- Un verso différent pour chaque carte : la méthode manuelle le permet déjà (`versoPattern`).
- Ajouter ou retirer des cartes à un paquet déjà importé. On le supprime et on le réimporte.
- Plusieurs cartes par page : une page donne une carte.
- La recherche dans le texte, et la reconnaissance de texte dans une image.
- Importer depuis une tablette, ou lire directement un export de Pioche MJ.
- Convertir un paquet manuel en paquet importé.

### Ce que David garde

| Donnée | Redémarrage | Sauvegarde automatique | Export du pilote | Export de campagne |
| --- | --- | --- | --- | --- |
| Fiche du paquet (nom, jeu, nombre…) | oui | oui, avec la session | oui | non, comme aujourd'hui |
| Images | oui | oui, copie à part | oui | non |
| Texte des cartes | oui | oui, avec les images | non (voir Décisions) | non |

## Décisions

- 28/12 — David : « je veux pouvoir continuer à créer des deck avec l'ancienne méthode, je voudrais que
  les 2 cohabite » → la création manuelle ne change pas ; l'import s'ajoute.
- 28/12 — David : « jusqu'aux joueurs » → mains, tablettes et projection dès la première livraison.
- 28/12 — Catégories, David choisit **« Un paquet par catégorie »** → aucun changement au tirage.
- 28/12 — Texte, David choisit **« Le garder pour toi »** → visible au poste du meneur seulement,
  jamais envoyé aux tablettes.
- 28/12 — Export du pilote, David choisit **« Les exporter avec images »**, prévenu que l'archive sera
  plus lourde et que des cartes achetées partiraient avec.
- 28/12 — Dessin, David : « je prend A aves ces deux ajouts » → outils à gauche, pages qui ne bougent pas ;
  en plus, l'aperçu du dos et le nombre de cartes sur chaque ruban.
- Rappel du 30/08 : les paquets sont fermés aux joueurs par défaut ; le paquet détient la vérité.
- Le code de Pioche MJ est **copié**, pas partagé : David a voulu cette application indépendante.

Détails proposés, à confirmer par David sans bloquer le plan :

- **Le texte ne part pas dans l'archive du pilote** (accepté par David le 28/12), parce que David le garde pour lui. Le bilan le
  dit. Conséquence : un paquet reçu sur un autre poste n'a pas de texte.
- **Le format** (poker ou tarot, portrait ou paysage) est déduit de la première carte, et reste
  modifiable.

## Le comment

### Ce que le code impose

Lu le 28/12/2026 :

- Deck-OS **calcule** l'adresse de chaque image, `dossier/motif + extension`
  (`DeckInterpreter.getCardImageUrl`). Un import qui respecte cette convention n'a rien à changer aux
  tirages, aux mains ni aux dons.
- `useNexusSynchronizer` envoie aux tablettes les fiches de **tous** les paquets, fermés compris, avec
  leur `cardMetadata`. **Le texte ne doit donc jamais entrer dans la fiche du paquet.**
- `drawCard` et `toggleProjection` projettent `cardMetadata.description` (champ `lore`) : même
  conclusion.
- Deux écrans écrivent l'adresse en dur, `<img src={`/${…}`}>` : `DeckLibrary.tsx` (le dos dans la
  liste) et `GestesDesAtoutsTorg.tsx`. Ils ne marcheraient pas avec des images hors de `public/`.
- `updateDeck` ne remet le paquet à zéro, mains comprises, que si ses cartes changent vraiment (corrigé
  le 28/12). C9 doit le garder pour un paquet importé.
- Supprimer passe par `useDeckLibrary.handleDelete`, qui demande confirmation (depuis le 28/12) : C15
  complète ce message.
- L'import d'une archive range toutes ses images dans la médiathèque (identifiants `m-`) : les images
  de paquets demandent leur propre chemin.

### Rangement

```
userData/paquets-importes/<dossierId>/card_1.webp … card_n.webp, back.webp, textes.json
userData/backups/paquets-importes/<dossierId>/…      la copie
```

- `dossierId` est un identifiant propre au dossier, **distinct de l'id du paquet** : cloner un pilote
  change l'id du paquet, pas ses images.
- Fiche du paquet : `folderPath: 'paquets-importes/<dossierId>'`, `extension: '.webp'`,
  `filenamePattern: 'card_{n}'`, et un champ neuf facultatif `importe?: { dossierId, le }`. **Son
  absence veut dire « manuel »** : aucune migration.
- `folderPath` est une adresse **symbolique**. Le chemin réel contient le nom de session Windows et
  change d'un poste à l'autre : il ne doit ni s'enregistrer, ni partir vers les tablettes.

### Fichiers et réutilisation

| Fichier | Ce qui change |
| --- | --- |
| `src/modules/session/import/` (neuf) | `pdf.ts`, `images.ts`, `rendu.ts`, `construireLesPaquets.ts`, repris de `src/import/` et de `src/logique/construireDeck.ts` de Pioche MJ |
| `src/modules/session/components/ImporterUnPaquet.tsx` (neuf) | L'écran d'import et sa planche, à l'habillage de GM-OS |
| `electron/paquetsImportes.ts` (neuf) | Chemins, écriture, lecture du texte, effacement, copie de sauvegarde et remise en place |
| `electron/main.ts`, `electron/preload.ts` | Les canaux `paquets:*` ; le protocole `gmos://` résout `paquets-importes/…` |
| `electron/SyncServer.ts` | `/media/paquets-importes/…` résolu vers `userData`, par la même fonction |
| `src/hooks/useMediaUrl.ts` | `paquets-importes/…` devient `gmos://media/…` sur le PC, `http://<PC>:<mediaPort>/media/…` sur une tablette |
| `src/types/deck.types.ts` | Le champ `importe` |
| `useDeckLibrary.ts`, `DeckLibrary.tsx` | Bouton, marque, champs verrouillés, confirmation, image du dos par `ResolvedImage` |
| `GestesDesAtoutsTorg.tsx` | Image par `ResolvedImage` |
| `DeckPlayer.tsx`, `useDeckPlayer.ts` | Le texte de la carte tirée, au poste du meneur |
| `src/services/purge/detenteursDuPilote.ts` | Purger un pilote passe par le même effacement d'images |
| `NexusService.ts`, `nexus.types.ts`, `electron/nexus_bridge.ts` | Images dans l'archive du pilote, à l'aller et au retour |

- **PDF** : GM-OS a `pdfjs-dist` 5.4.296, déjà utilisé par `src/components/media/apercuDesMedias.ts` ;
  Pioche MJ est en 6.5. Reprendre le chargement de GM-OS. **Aucun paquet à installer.**
- **Écriture** : dans un dossier provisoire, une image par appel, puis renommage du dossier entier. La
  fiche du paquet ne s'ajoute qu'après. Avec plusieurs catégories, tout réussit ou rien ne reste.
- **Archive du pilote** : le processus principal copie les dossiers dans le zip et les en extrait
  lui-même. Les images ne passent ni par le base64 ni par la médiathèque.

### Données : qui lit, qui écrit

| Donnée | Écrit | Lit |
| --- | --- | --- |
| `decks`, `deckStates` (`useSessionOSStore`) | `deckSlice` au poste du meneur ; la purge ; l'import d'archive | bibliothèque, lecteur, Combat-OS, projection, tablettes (par diffusion) |
| Images de `paquets-importes/` | `electron/paquetsImportes.ts` seul | protocole `gmos://`, SyncServer, export du pilote |
| `textes.json` | le même | le poste du meneur, par son canal |

L'import d'archive et la purge passent par `paquetsImportes.ts` au lieu d'écrire à côté : un seul
écrivain de fichiers.

### Risques GM-OS

- [x] **Fenêtres multiples** : l'import vit au poste du meneur. Les canaux qui écrivent, et celui qui lit
  le texte, refusent un appel venu du hub ou du projecteur.
- [x] **Chemin de données** : `app.getPath('userData')` dans des fonctions, jamais à l'évaluation du
  module.
- [x] **Tablette rechargée par Vite** : rien n'est gardé en mémoire sur la tablette.
- [x] **Les deux ports** : les images viennent toujours de `mediaPort` (`portDeSynchronisation()`).
- [x] **Tablette en contexte non sûr** : les identifiants se créent au poste du meneur.
- [x] **Traductions** : clés neuves dans `src/locales/fr` et `en`, gardées par `clesEmployees` et
  `deuxLangues`.
- [x] **Échap** : l'écran et la saisie d'une catégorie passent par le registre des surcouches.
- [x] **Accès aux fichiers** : `dossierId` est contrôlé (format strict, aucun `..`). `MediaAccess`
  autorise déjà `userData`, et le serveur ne livre que des types image, son et vidéo : `textes.json`
  est donc refusé aujourd'hui. **Un essai doit garder cette règle** (C12).
- [x] **Perte de données** : on n'efface qu'un dossier de `paquets-importes/` que plus aucune fiche ne
  cite. La copie de sauvegarde ne s'efface jamais seule.
- [x] **Cartes achetées et git** : `userData` est hors du dépôt. En revanche `Export Dirvers/` est suivi
  par git : une archive de pilote qui y est déposée y mettrait les images. L'export l'annonce.

### Écran : prompt Stitch

À lancer à la tâche T5, avec des captures Playwright de la bibliothèque et du formulaire actuels.
David choisit le dessin avant tout code d'interface.

> Écran de bureau d'une application de meneur de jeu, thème sombre, accent cyan et or, titres en
> capitales, densité moyenne, 1440 × 900. Titre : « Deck-OS // Importer un paquet », bouton retour vers
> la bibliothèque. Trois étapes visibles : Choisir, Lire, Trier. Montrer l'étape Trier : en haut, nom du
> paquet et jeu ; à gauche, trois outils exclusifs, « Dos », « Écarter », « Début de catégorie », et un
> bouton « Dos depuis un fichier » ; au centre, une grille défilante de vignettes de cartes numérotées,
> avec un dos marqué, deux pages écartées estompées et un ruban de catégorie qui court d'une carte à la
> suivante ; en bas, un pied fixe « 48 cartes · 2 paquets · 2 écartées », boutons Annuler et
> Enregistrer. Montrer aussi l'étape Lire (progression 34 / 60, bouton Annuler) et une ligne de la
> bibliothèque portant l'étiquette « Importé ». Textes en français.

### Essais

- Unitaires : `npx vitest run --maxWorkers=4 <fichiers>`, depuis PowerShell en `C:\`.
- Types : `npx tsc -b`.
- Bout en bout : `e2e/importDePaquet.spec.ts` (neuf), sur un profil jetable, avec un PDF **fabriqué**
  par script, comme `e2e/fixtures/fabriquer-pdf.mjs` de Pioche MJ. Jamais un PDF acheté.
- Non-régression : `e2e/deckOs.spec.ts`, `e2e/tabletteJ1T4.spec.ts`.

## Tâches

⛔ = touche `src/` ou `electron/` : « GM-OS tourne-t-il ? » avant.

- [x] T1 · Construire les paquets (dos, pages écartées, catégories, textes, format), en logique pure —
  couvre C1, C2, C4 · essai : `construireLesPaquets.test.ts` · ⛔
  — faite le 28/12 : 13 essais, `npx tsc -b` et eslint sans erreur
- [x] T2 · Ranger sur le disque : chemins, dossier provisoire, renommage, effacement, copie, remise en
  place — couvre C5, C14, C15 · essai : `paquetsImportes.test.ts` · ⛔
  — faite le 28/12, canaux `paquets:*` compris (meneur seulement). Reste à brancher à l'écran :
  `remettreEnPlace` au démarrage, avec les paquets **cités** par la bibliothèque, et `effacer` (T7)
- [x] T3 · Servir les images : protocole, serveur, `useMediaUrl`, les `<img>` en dur — couvre C7,
  C10, C12 · essai : tests du serveur (image livrée, `textes.json` et `..` refusés) et de l'adresse
  sur PC et sur tablette · ⛔
  — faite le 28/12 : `cheminServable` (Electron) et `adresseDUnPaquetImporte` (écrans), projection
  comprise (`mediaResolver`). Quatre écrans écrivaient l'adresse en dur, et non deux : `DeckPlayer` et
  `PanneauDuPaquetDAction` aussi. Essais : `paquetsImportes.serveur.test.ts`, `importDePaquet.spec.ts`
- [x] T4 · Lire le PDF et les images, dos neutre, annulation — couvre C1, C2, C3, C5 · essai :
  `importDePaquet.spec.ts`, premier parcours, qui se termine à T6 · ⛔
  — faite le 28/12 : `lireLesFichiers.ts`, `rendu.ts`, `enregistrerLImport.ts` (tout ou rien, puis les
  fiches). Éprouvé dans le Chromium de GM-OS par une sonde retirée depuis : PDF, images, dos neutre,
  annulation ; 200 pages simples en 17 s. L'essai durable vient avec l'écran (T6)
- [x] T5 · Maquettes Stitch, choix de David — couvre l'écran des parcours 2 et 3
  — trois maquettes le 28/12 ([images et relecture](visuels/deck-os-import-2026-12-28/README.md)) ;
  David a choisi A, avec deux ajouts (voir Décisions)
- [x] T6 · L'écran d'import, relié à T1, T2 et T4 — couvre C1 à C6 · essai : test de composant et
  parcours complet ; C6 à essayer par David · ⛔
  — faite le 28/12 : `useImportDePaquet.ts`, `TrierLesPages.tsx`, `LectureEnCours.tsx`, bouton dans
  `DeckLibrary`. Essais : `ImportDePaquet.test.tsx` (9), `importDePaquet.spec.ts` (PDF fabriqué, de la lecture aux
  deux paquets et à leurs textes)
- [x] T7 · La bibliothèque : marque, champs verrouillés, confirmation, purge du pilote, remise en place
  au démarrage — couvre C7, C8, C9, C14, C15 · essai : `useDeckLibrary.test.ts` (nouveaux cas, dont une main gardée après un changement
  de nom) · ⛔
  — faite le 28/12 : `imagesDesPaquets.ts` (effacer sur un geste du meneur seulement, jamais en observant le
  magasin ; remettre au démarrage), `useImagesDesPaquets.ts`, marque et champs masqués dans `DeckLibrary`,
  purge du pilote. L'export d'un pilote laisse les paquets importés de côté et le dit, jusqu'à T10. Essais :
  `PaquetImporte.test.tsx`, `imagesDesPaquets.test.ts`, `detenteurs.test.ts`, `completudeDuBundle.test.ts`, et dans
  l'application : images rendues par la copie, puis effacées à la suppression
- [x] T8 · Le texte au poste du meneur — couvre C12 · essai : le texte s'affiche, et la charge envoyée
  aux tablettes ne le contient pas · ⛔
  — faite le 28/12 : `TexteDeLaCarte.tsx`, sous la carte tirée. Le texte reste dans l'état de cet écran, jamais
  dans un magasin. Essais : `TexteDeLaCarte.test.tsx`, et `importDePaquet.spec.ts` : paquet ouvert aux joueurs,
  carte projetée ; la carte arrive à une tablette, son texte dans aucun message
- [x] T9 · Jusqu'aux joueurs : tirer, projeter, donner, piocher depuis la tablette, redémarrer — couvre
  C10, C11, C13 · essai : bout en bout avec une page de tablette ; vraie tablette à essayer par David
  — faite le 28/12 : `e2e/paquetImporteJoueurs.spec.ts`, deux tablettes, le Player Hub (fenêtre d'Electron), le
  projecteur, puis l'application fermée et rouverte sur le même profil (`lancerGmOs({ profil })`). Aucun
  changement du code n'a été nécessaire. **Reste à David** : une vraie tablette du réseau
- [x] T10 · L'archive du pilote, aller et retour — couvre C16, C17, C18 · essai :
  `NexusService.test.ts` (nouveaux cas, dont le clonage) et un aller-retour sur profil jetable · ⛔
  — faite le 28/12. Le pont copie et pose les images (`emporterLesPaquets`, `poserLesPaquets` dans
  `nexus_bridge.ts`) par `paquetsImportes.ts`, seul écrivain. Un paquet dont une image manque ne part pas, ou
  n'entre pas, et le bilan le nomme. Essais : `electron/paquetsDansLArchive.test.ts`,
  `paquetsImportesDansLArchive.test.ts`, `e2e/paquetImporteDansLArchive.spec.ts`
- [x] T11 · Documentation : guide 37 (les deux méthodes, le partage), documentation technique, page
  `Cerveau/Modules/Deck-OS.md`, guide commun des joueurs si leur tablette change — accompagne la
  livraison, sans critère propre
  — faite le 28/12 : guide 37 (§ 5 réécrit), guides 90 et 91, `deck-os-technical.md`, page du cerveau. Le guide des
  joueurs ne change que d'un mot : le texte d'une carte n'existe pas toujours

T1 à T4 peuvent se faire avant le choix de la maquette. **Une première version utilisable tient à la
fin de T9** ; T10 peut suivre dans une autre séance. Tant que T10 n'est pas fait, l'export du pilote
doit laisser les paquets importés de côté et le dire, sinon ils arriveraient sans images : ce
garde-fou fait partie de T7.

## Analyse

28/12, relecture croisée :

- Les 18 critères sont couverts par une tâche et un essai ; C6 et la vraie tablette de C10 reviennent à
  David.
- T5 et T11 n'ont pas de critère propre : ce sont la maquette et la documentation, exigées par les
  consignes du dépôt.
- Aucune contradiction avec les cinq décisions du 30/08 sur Deck-OS.
- Écart corrigé pendant la relecture : le texte était d'abord prévu dans la fiche du paquet, qui part
  en entier aux tablettes. Il est rangé à part.
- Écart corrigé : entre T7 et T10, un export de pilote aurait emporté des paquets sans images.
- Aucun fichier de code du plan n'est modifié par ailleurs dans l'arbre de travail au 28/12.

**Constaté en chemin, hors du chantier, et corrigé le 28/12** : modifier un paquet reprenait les mains des
joueurs, et le supprimer ne demandait rien. Voir le § 1 bis du registre.
