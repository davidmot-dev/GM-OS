# Documentation Technique : Deck-OS

Ce guide détaille les APIs, les structures de données et les services centraux du module **Deck-OS** de GM-OS v5.

## 📋 Types & Interfaces (`src/types/deck.types.ts`)

### `DeckManifest`
| Champ | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | ID unique du deck (ex: `drama-torg`). |
| `name` | `string` | Libellé affiché dans l'interface MJ. |
| `folderPath` | `string` | Paquet manuel : chemin relatif à `/public`. Paquet importé : `paquets-importes/<dossierId>`, une adresse symbolique. |
| `cardCount` | `number` | Nombre total de cartes indexées. |
| `format` | `'poker' | 'tarot'` | Ration d'aspect (2:3 pour Poker, etc.). |
| `filenamePattern` | `string` | Pattern de nommage (ex: `card_{n}`). |
| `importe` | `{ dossierId, le }` | Présent : paquet importé. **Absent : paquet manuel**, aucune migration. |
| `sensCompte` | `boolean` | Le sens de tirage compte (tarots). Absent : non. Fait partie de la fiche, donc de l'archive du pilote. |

## 🧠 Gestion d'État (`deckSlice.ts`)

Le store `deckSlice` expose les actions suivantes :

- **`drawCard(deckId)`** : Calcule un index aléatoire parmi les `remainingIndices`, le déplace dans `discardedIndices`, et met à jour `currentCardIndex`.
- **`discardCard(deckId)`** : Envoie la carte actuelle en défausse sans en tirer une nouvelle. Paquet sans défausse (mode Oracle) : elle retourne dans la pioche, mélangée.
- **`shuffleDeck(deckId)`** : Réinitialise la pioche en fusionnant `remainingIndices` et `discardedIndices`.

- **`inverserLaCarte(deckId)`** : change le sens de la carte tirée ; une projection en cours suit.

### Le sens de tirage

`DeckSessionState.inversees` liste les cartes hors de la pioche qui sont inversées. Toute la règle est dans
`logic/sensDesCartes.ts` : `tirerLesSens` compare la pioche avant et après un geste, tire le sens des cartes
qui **sortent** et oublie celui des cartes qui y **reviennent**. `estInversee` exige aussi `sensCompte`.
L'état reste chez le meneur ; `mainsPourLaTable` n'envoie que le sens des cartes révélées.

⛔ **Une projection ne transporte qu'une adresse d'image** : le sens voyage donc au bout, en fragment
`#inversee` (`src/utils/sensDeLImage.ts`). `useMediaUrl` résout l'adresse sans lui, puis le remet. Un écran
qui charge l'image doit passer par `sansLeSens` pour l'adresse et `styleDuSens` pour la rotation : le
protocole `gmos://` prendrait la marque pour une partie du nom du fichier, et l'image ne viendrait pas.
`ResolvedImage`, `FondProjete`, `ProjectorView` et `EnDirect` le font.

Les gestes propres à Torg (Atouts, contrepartie, paquet d'Action) n'affichent pas le sens.
Essais : `sensDesCartes`, `sensDeTirage` et `SensDeTirage` (`.test`), `e2e/sensDeTirage.spec.ts`.

## 🔄 Flux de Projection

La projection utilise le service global `projectEntity()` de l'objet `useImageStore`.

### Middleware "Oracle"
Le système identifie les cartes comme des entités `Oracle`. Lors de la projection, un `entityId` unique est généré à chaque mise à jour pour forcer le rafraîchissement des Hubs via IPC :

```typescript
// Exemple de forçage de synchronisation
const uniqueProjectionId = `deck-pos-${Date.now()}`;
projectEntity({
  ...cardEntity,
  id: uniqueProjectionId,
  type: 'Oracle'
});
```

## 🧩 Composants Clés

### `DeckPlayer` (`DeckPlayer.tsx`)
Interface de contrôle du MJ. Il écoute l'état du store via `useDeckPlayer` et permet de piocher, mélanger et projeter les cartes. Il gère l'animation de translation/transformation des cartes.

### `DeckLibrary` (`DeckLibrary.tsx`)
Permet au MJ de configurer les decks disponibles, d'ajuster les chemins de fichiers et de lier les decks aux drivers de jeu via `useDeckLibrary`.

## 🛠️ Services & Hooks

### `useDeckLibrary()`
Custom Hook gérant la bibliothèque de paquets (CRUD).
- **Actions** : `addDeck`, `updateDeck`, `deleteDeck`.
- **État** : Gère l'état local du formulaire d'édition et le filtrage par système (`generic` + système de la campagne active).

### `useDeckPlayer()`
Custom Hook pilotant l'interface de jeu pour un deck spécifique.
- **Actions** : `handleDraw`, `handleDiscard`, `handleShuffle`, `handleFlip`.
- **Projection Hub** : Synchronise automatiquement l'état de la carte (recto/verso) avec le `projectEntity` de l'UI globale.

### `DeckInterpreter` (`logic/DeckInterpreter.ts`)
Service utilitaire centralisant la logique de nommage des fichiers.
- **Conventions par défaut** : Extension `.png`, pattern de nommage `card_{n}`.
- **Méthodes** : `getCardImageUrl`, `getBackImageUrl`, `calculateAspectRatio`.

## 📥 Les paquets importés

*Depuis le 28/12/2026 — [spécification](../Planning/2026-12-28-deck-os-import-de-paquets.md), registre § 381.*

> ⛔ **Le texte d'une carte n'entre jamais dans `DeckManifest` ni dans un magasin.**
> `useNexusSynchronizer` envoie aux tablettes les fiches de **tous** les paquets, fermés compris, et une
> projection emporte `cardMetadata.description`. Le texte vit dans `textes.json`, lu par un canal réservé
> à la fenêtre du meneur, et reste dans l'état local de `TexteDeLaCarte.tsx`.

### De l'écran au disque

| Étape | Fichier |
| :--- | :--- |
| Écran et état de l'import | `import/useImportDePaquet.ts`, `components/TrierLesPages.tsx`, `components/LectureEnCours.tsx` |
| Lire le PDF (`pdfjs-dist`) ou les images | `import/lireLesFichiers.ts` ; cartes de 1 000 px de large au plus, en WebP (`rendu.ts`) |
| Dos, pages écartées, catégories, format | `import/construireLesPaquets.ts`, fonctions pures |
| Écrire les images, **puis** ajouter les fiches | `import/enregistrerLImport.ts`, tout ou rien |
| Effacer, remettre en place | `import/imagesDesPaquets.ts` |

Les chemins `import/` et `components/` partent de `src/modules/session/`. Les lignes de texte présentes sur
au moins 80 % des pages (marquage d'achat, en-tête) sont retirées. Un paquet importé compte ses cartes à
partir de 1.

### Le rangement

`electron/paquetsImportes.ts` est le **seul écrivain** de ces dossiers :

```text
userData/paquets-importes/<dossierId>/          card_1.webp…, back.webp, textes.json
userData/paquets-importes/.provisoire/<id>/     un import en cours
userData/backups/paquets-importes/<dossierId>/  la copie, jamais effacée par GM-OS
```

- `dossierId` n'est **pas** l'id du paquet : cloner un pilote change l'id et partage les images. Un dossier
  ne s'efface que si plus aucune fiche ne le cite.
- On n'efface que sur un geste du meneur (supprimer, purger), **jamais en observant `decks`** : une liste
  vide par accident effacerait tout.
- Au démarrage, `useImagesDesPaquets` rend depuis la copie les images disparues des paquets cités.

### Les canaux

| Canal | Rôle |
| :--- | :--- |
| `paquets:ouvrir`, `paquets:ecrire-image`, `paquets:clore`, `paquets:abandonner` | Un import, du dossier provisoire à sa place |
| `paquets:lire-textes` | Le texte des cartes |
| `paquets:effacer`, `paquets:remettre-en-place` | La vie du dossier |
| `nexus:poser-paquets` | Les images venues d'une archive de pilote |

Tous refusent un appel qui ne vient pas de la fenêtre du meneur.

### Servir les images

`adresseDUnPaquetImporte` (`src/utils/adresseDesPaquets.ts`) reconnaît l'adresse côté écran ;
`cheminServable` (`electron/paquetsImportes.ts`) la résout pour le protocole `gmos://` et pour le
SyncServer, et refuse tout ce qui n'est pas une image, `textes.json` compris. Elle trouve aussi les images
`assets/…` livrées avec GM-OS (paquets manuels), dans `public/` puis `dist/`. Un écran affiche une carte
par `ResolvedImage`, jamais par un `<img>` qui écrit l'adresse en dur.

### Dans l'archive du pilote

`nexus_bridge.ts` copie les images dans `paquets-importes/<dossierId>/` du `.gmos-driver`, **hors de
`assets/`** : là, elles passeraient par le base64 et la médiathèque. `textes.json` n'y va pas. Un paquet
dont une image manque ne part pas, ou n'entre pas, et le bilan le nomme.

⛔ À l'import, ce que le poste possède, copie de sauvegarde comprise, passe **avant** l'archive : elle n'a
pas les textes, et les écrire vides effacerait la dernière copie. Un paquet neuf reçoit sa pioche
(`deckStates`) en entrant.

### Les essais

`construireLesPaquets`, `lireLesFichiers`, `enregistrerLImport` et `imagesDesPaquets` (`.test.ts`),
`electron/paquetsImportes*.test.ts`, `electron/paquetsDansLArchive.test.ts`, et trois parcours :
`e2e/importDePaquet.spec.ts`, `e2e/paquetImporteJoueurs.spec.ts`, `e2e/paquetImporteDansLArchive.spec.ts`.
Aucun n'utilise un PDF acheté : `e2e/fabriquerUnPdf.ts` en fabrique un.

---
*Dernière mise à jour : 28 décembre 2026 — les paquets importés, le sens de tirage.*
