# Deck-OS

Bienvenue dans le guide complet de **Deck-OS**, votre moteur de cartes interactif pour GM-OS. Ce manuel vous guide pas à pas pour une maîtrise totale de vos paquets de cartes.

---

## 🎲 1. Accéder au Deck-OS

Le module Deck-OS s'ouvre depuis le **cockpit de Session-OS** : ligne **Deck-OS** de la colonne de
gauche. Il montre d'abord la **bibliothèque de paquets** de la campagne ; **Charger** ouvre un
paquet dans le lecteur.

![Deck-OS, la bibliothèque de paquets : « Cartes de complication », six cartes, ouvert aux joueurs](captures/session-deck.jpg)
### Éléments Visuels :
- **Pile de Pioche** : Représentée par le dos de vos cartes (`back.png`).
- **Carte Courante** : Affiche la dernière carte piochée, face visible.
- **Compteur** : Affiche le nombre de cartes restantes dans le deck.

---

## 🃏 2. Piocher & Tirer une Carte (Pas à Pas)

1.  **Survol du Deck** : Passez votre souris sur le dos de la carte (pile de gauche).
2.  **Cliquer sur "+" (Tirer)** : Cliquez sur le bouton central pour piocher une nouvelle carte.
3.  **Animation** : La nouvelle carte remplace la précédente avec une animation fluide.
4.  **Action de Tirage** : Chaque tirage est enregistré automatiquement dans votre journal de session.

### Quand le sens de tirage compte (tarots)

> 🆕 **Depuis le 2026-12-28.**

Dans un tarot, le Pendu n'a pas la même signification à l'endroit ou inversé. Pour un paquet de ce
genre, cochez **Le sens de tirage compte** dans sa configuration, à la création ou ensuite par
**Modifier la configuration**. La case est décochée par défaut ; un paquet importé se coche après l'import.

- **À chaque pioche**, la carte sort à l'endroit ou inversée, une chance sur deux. C'est pareil quand un
  joueur pioche sur sa tablette.
- **À votre poste**, l'image d'une carte inversée est retournée, et une étiquette dit **À l'endroit** ou
  **Inversée**. Le journal le note aussi.
- **Les joueurs** voient l'image retournée, sur leur tablette comme à la projection. La tablette écrit en
  plus **Inversée** ; la projection montre l'image seule.
- **Le bouton Inverser** change le sens de la carte tirée, par exemple si vous tirez de vraies cartes à la
  table. La projection suit.
- **La carte garde son sens** tant qu'elle est hors de la pioche : en main, donnée à un autre joueur,
  après un redémarrage. Remélangée, elle le perd ; le prochain tirage en décide un nouveau.
- Le sens d'une carte **scellée** ne part pas aux tablettes : il se découvre avec elle.

Une carte déjà tirée au moment où vous cochez la case reste à l'endroit.

---

## 👁️ 3. Projeter aux Joueurs (Le Seer's Eye)

Le mode **Seer's Eye** (icône de l'œil) est votre outil de projection vers le **Player Hub** et le **Tablet Hub**.

### Étapes de Projection :
1.  **Activation** : Cliquez sur l'icône de l'œil (coin supérieur droit du deck). L'icône devient **Cyan**, indiquant que la projection est active.
2.  **Affichage Joueur** : La carte actuelle apparaît instantanément sur tous les écrans connectés.
3.  **Mode Oracle (Immersif)** : Les joueurs ne voient **que l'image**. Le nom, la description et les statistiques techniques sont masqués pour garder le mystère.
4.  **Changement de Carte** : Tirez une nouvelle carte pendant que l'œil est actif ; elle se mettra à jour automatiquement chez les joueurs.

---

## 🃏 Les cartes qu'un joueur garde en main

> ⭐ **Livré et éprouvé en partie réelle le 2026-08-30.**

Une carte tirée peut **quitter le paquet** pour rejoindre la main d'un joueur. Elle apparaît alors
dans l'onglet **Cartes** de sa tablette, et elle y reste — d'une séance à l'autre.

### Ce qu'il faut comprendre

- **Une carte gardée est un quatrième tas.** Pas un objet d'inventaire : le **paquet** détient la
  vérité. *Un inventaire aurait dû croire l'expéditeur sur parole.*
- **Elle sort des trois autres tas.** Un même index ne peut pas être à la fois dans la défausse et
  dans la main de quelqu'un — sinon deux endroits diraient la vérité sur la même carte.
- **Les paquets sont fermés par défaut.** Un joueur ne pioche que si vous l'ouvrez.
- **Un don se demande.** Donner une carte à un autre joueur envoie une **demande** ; le destinataire
  accepte ou refuse. Personne d'autre que lui ne peut accepter à sa place.

### Si un geste est refusé

Trois couches d'autorisation se prononcent, et elles ne disent pas la même chose :

1. **Qui vous êtes** — meneur ou joueur.
2. **Tenez-vous vraiment cette carte ?**
3. **Ce type de carte existe-t-il ?**

Un refus est presque toujours l'une des trois qui fait son travail.

> ⚠️ **La liste « Donner à » du meneur ne filtre pas par connexion, celle des joueurs si.** C'est
> délibéré : le meneur doit pouvoir attribuer une carte à un joueur absent ce soir-là. **Ne pas les
> aligner.**

---

## 🔄 4. Mélanger & Réinitialiser

Si vous atteignez la fin du deck ou si vous jouez avec un système de défausse :
- Cliquez sur l'icône de **Mélange** (flèches croisées) lors du survol de la pioche.
- Toutes les cartes de la défausse sont immédiatement remises dans la pioche.
- Le compteur de cartes se réinitialise instantanément.

En mode **Oracle** (à droite des boutons, à la place de **Standard**), le paquet n'a pas de défausse :
**Défausser** remet la carte tirée dans la pioche, qui est remélangée.

---

## ⚙️ 5. Ajouter un paquet : deux méthodes

Les deux partent de la **bibliothèque de paquets**, et vivent côte à côte :

| | **Importer un PDF ou des images** | **Nouveau Paquet** (à la main) |
| :--- | :--- | :--- |
| **Pour** | Un PDF de cartes, une carte par page, ou des images | Des images déjà numérotées, rangées dans le dossier de GM-OS |
| **Les images** | GM-OS les fabrique et les range lui-même | Vous indiquez leur dossier ; GM-OS n'y touche jamais |
| **Le texte des cartes** | Lu dans le PDF, visible à votre poste seulement | — |
| **Un verso propre à chaque carte** | Non, un dos commun | Oui |

En jeu, rien ne les distingue : tirer, projeter, donner, piocher depuis une tablette marchent pareil.

### Importer un PDF ou des images

> 🆕 **Depuis le 2026-12-28.**

1. Dans la bibliothèque, cliquez sur **Importer un PDF ou des images**. Choisissez **un seul PDF**, ou
   **une ou plusieurs images** (JPG, PNG, WebP). Une page ou une image donne une carte.
2. GM-OS lit les pages et affiche l'avancement. **Annuler** arrête tout, sans rien laisser.
3. **Triez** les pages : choisissez un outil à gauche, puis touchez les pages.
   - **Dos** : la page qui sert de dos. Vous pouvez aussi prendre une image à part avec **Dos depuis un
     fichier**. Sans choix, GM-OS fabrique un dos neutre.
   - **Écarter** : les pages à ne pas garder (couverture, règles, publicité).
   - **Début de catégorie** : touchez la première carte de la catégorie et nommez-la. Elle court
     jusqu'au début de la suivante.
4. Vérifiez le **nom** et le **jeu**, puis **Enregistrer**. Le pied de l'écran annonce le nombre de
   cartes, de paquets et de pages écartées.

![L'écran de tri : la page 1 sert de dos, deux catégories « Lieux » et « Objets », la page 6 écartée](captures/deck-os-import-tri.jpg)

**Chaque catégorie devient un paquet**, nommé « Nom · Catégorie », avec le même dos. Les cartes placées
avant la première catégorie forment un paquet à part, au nom de l'import.

Les paquets arrivent **fermés aux joueurs** : ouvrez-les depuis la bibliothèque si vous le voulez.

### Lire le texte d'une carte importée

Si le PDF contient du vrai texte, il s'affiche sous la carte tirée : **« Texte de la carte, pour toi
seul »**. Il ne part **ni aux tablettes, ni à la projection**. Mais ce qui est imprimé sur la carte se
lit, bien sûr, sur son image.

Un PDF fait de pages scannées, ou des images, ne donnent pas de texte : GM-OS ne lit pas les lettres
dans une image.

### Modifier ou supprimer un paquet importé

- **Modifier** : le nom, le jeu, le format, l'orientation, la défausse et le sens de tirage. Les champs des images sont
  masqués. Les cartes déjà en main y restent.
- **Ajouter ou retirer des cartes** : ce n'est pas possible. Supprimez le paquet et réimportez-le.
- **Supprimer** : GM-OS demande confirmation, puis efface aussi les images. Une copie reste dans le
  dossier de sauvegarde (voir [La sauvegarde automatique](./91-Sauvegarde-automatique.md)).

### Créer un paquet à la main

1. Rangez vos images dans un dossier sous `public/` de GM-OS, par exemple
   `assets/decks/mon-jeu/mon-paquet`, numérotées (`card_1.png`, `card_2.png`…), avec un dos nommé
   `back`, de la même extension.
2. Dans la bibliothèque, cliquez sur **Nouveau Paquet**.
3. Donnez le nom, le jeu, le nombre de cartes, le **Chemin Assets** et le **Nom du Pattern**
   (`card_{n}`, où `{n}` est le numéro).
4. Choisissez le format (**Poker** ou **Tarot**), l'orientation et l'extension, puis **Valider**.

Le **Verso propre à chaque carte** est facultatif : il montre une seconde face à votre poste
seulement, comme les statistiques d'une Menace de Torg.

### Partager ses paquets

Les paquets appartiennent **au jeu**, pas à une campagne : ils partent avec l'archive du **pilote**
(`.gmos-driver`), comme le bestiaire, et plus avec celle d'une campagne (depuis le 2026-10-19).

| | Paquet importé | Paquet créé à la main |
| :--- | :--- | :--- |
| **La définition** (nom, nombre de cartes…) | part | part |
| **Les images** | partent | **ne partent pas** : l'autre poste doit avoir le même dossier |
| **Le texte des cartes** | **reste chez vous** | — |
| **La pioche, la défausse, les mains** | restent chez vous | restent chez vous |

Le bilan de l'export dit combien de paquets importés sont partis et leur poids. À l'import, un paquet
**s'ajoute** et ne remplace jamais celui qui est déjà là. Un paquet **générique** n'appartient à aucun
jeu : il ne part avec aucun pilote. Voir
[Nexus-OS](./90-Nexus-OS-emporter-une-campagne.md), § « Partager un système de jeu ».

> ⚠️ **Des cartes achetées voyagent avec l'archive.** Si vos cartes viennent d'un produit du commerce,
> gardez cette archive pour vous.

### Si quelque chose ne va pas

| Message | Que faire |
| :--- | :--- |
| « Choisis un seul PDF, ou bien une ou plusieurs images. » | Vous avez mêlé un PDF à d'autres fichiers. Recommencez avec l'un ou l'autre. |
| « Ce fichier ne se lit pas. Rien n'a été importé. » | Le fichier est abîmé ou protégé. Essayez de l'ouvrir ailleurs. |
| « Images introuvables, même dans la sauvegarde » | Les images ont disparu des deux endroits. Supprimez le paquet et réimportez-le. |

---

## 💡 Conseils & Astuces

- **Vision Dynamique** : Si vous utilisez la voix, la carte projetée sur les Hubs "respire" au rythme de votre parole pour un effet mystique saisissant.
- **Clean View** : N'hésitez pas à projeter vos plus belles illustrations ; le système s'occupe de supprimer tout le superflu textuel !

*Relu le 2026-10-03 : l'accès passe par la colonne du cockpit. Capture de la campagne de
démonstration. § 5 réécrit le 2026-12-28 : l'import d'un PDF ou d'images, à côté de la création à la
main.*
