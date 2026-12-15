# 🌃 Blade Runner — la tablette du joueur

> **Pilote :** Blade Runner : le jeu de rôle 2.3.0. Les gestes communs à tous les jeux sont dans
> [La tablette du joueur](./01-La-tablette-du-joueur.md). Le détail des règles, côté meneur :
> [guide Blade Runner](../User%20Guides/54-Jeu-Blade-Runner.md).

## En bref

| Sur votre tablette | Pour Blade Runner |
| :--- | :--- |
| **Fiche** | Vue synthétique, **Lancer un test**, **Ma fiche** (la fiche du jeu, reliée : blessures critiques, effets de stress, protection, Humanité) |
| **Le jet** | **Dés échelonnés** : un dé pour l'Attribut, un pour la Compétence, de D6 à D12 |
| **Après le jet** | **Forcer le jet**, qui se paie en Santé ou en Sang-froid |
| **Cartes du jeu** | Vos **blessures critiques**, en lecture seule |
| **Réserves communes** | Aucune |
| **Modules du jeu** | Aucun |

Les **Points d'Humanité** et de **Promotion** portent leur icône (empreinte, chevrons) partout où
ils s'affichent, tablette comprise.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![La vue synthétique d'Agent Kessler sur la tablette](captures/jeu-blade-runner-tablette-synthese.jpg) | ![Ma fiche : la fiche du jeu d'Agent Kessler, sur la tablette](captures/jeu-blade-runner-tablette-ma-fiche.jpg) |
| *Vue synthétique* | *Ma fiche* |

---

## Lancer un test

Fiche › **Lancer un test**.

1. **Composer** : un **Attribut** et une **Compétence**. Chaque lettre de votre fiche est un dé :
   **A = D12**, **B = D10**, **C = D8**, **D = D6**. Le panneau les nomme (« D10 (Attribut) + D8
   (Compétence) »).
2. **Préparer** :
   - **Avantage** (un dé de plus, du type du plus faible) ou **désavantage** (le plus faible s'en
     va). Ils s'annulent ; deux avantages n'en font qu'un ;
   - **Soutien** : un allié présent apporte le dé de sa lettre dans la compétence du jet. Il compte
     comme l'avantage ;
   - **Souvenir clé**, une fois par séance, si votre fiche en porte un : un avantage d'office. La
     case disparaît une fois servie.
3. **Lancer**. Chaque dé à **6 ou plus** réussit ; à **10 ou plus**, il compte **deux** réussites.

<!-- captures-tablette -->
| | |
| :---: | :---: |
| ![Le panneau de jet d'Agent Kessler, composantes choisies](captures/jeu-blade-runner-tablette-test.jpg) | ![Le même panneau après Lancer : les dés et le bilan](captures/jeu-blade-runner-tablette-resultat.jpg) |
| *Le jet préparé* | *Le jet lancé* |

### Forcer le jet

Après le lancer, **Forcer le jet** relance les dés qui n'ont **ni réussi ni fait 1** (les dés
relancés sont cerclés). Puis **chaque 1**, jet initial compris, coûte un point, retiré de votre
fiche :

| Jet | Coût d'un 1 |
| :--- | :--- |
| Vigueur ou Agilité | 1 point de **Santé** |
| Intelligence ou Empathie | 1 point de **Sang-froid** |
| Réplicant, quel que soit l'attribut | 1 point de **Sang-froid** |

- Un **humain** force **une fois**, un **réplicant deux**. Un 1 déjà payé ne se repaie pas.
- **Relancer aussi** : cochez un D10 ou un D12 qui n'a fait qu'une réussite (6 à 9) pour viser
  deux réussites — au risque de la perdre.
- Le **souvenir clé** peut aussi servir ici : « un dé de plus au forçage ».
- Si un point tombe à zéro, le panneau dit **« Brisé, une fois l'action résolue »** : votre action
  va d'abord à son terme. Brisé par le stress, **Lancer l'effet critique** jette votre dé
  d'Empathie sur la table des effets ; un 1 retire un point de Sang-froid maximal, à vie.

Sans forçage, les 1 ne coûtent rien. Le bouton grisé dit pourquoi vous ne pouvez plus forcer.

---

## Vos blessures

La carte **Blessures critiques et secours** montre vos blessures critiques et leur état (mortelle,
stabilisée, en soins, guérie, permanente), avec l'échéance de guérison quand le calendrier la
connaît. **Elle n'a aucun bouton sur la tablette** : tirer une blessure, la sauvegarde contre la
mort, la stabilisation et les soins se font chez le meneur.

Ce que vous pouvez faire vous-même, par un test ordinaire depuis **votre** fiche :

- soigner un autre personnage (**Assistance médicale**), puis le meneur reporte le résultat ;
- parler à un Brisé par le stress (**Manipulation**, la main secourable) ;
- forcer votre propre sauvegarde contre la mort, si vous n'êtes pas Brisé.

---

## Mesurer sur une carte

Blade Runner compte en **zones** (au contact, courte dans la même zone, moyenne jusqu'à 25 m dans
la zone adjacente, longue, extrême). Sur une carte de l'Atlas, **Mesurer** donne la distance ; la
zone se choisit au pupitre du meneur.

---

## Ce que le meneur garde

- **Le stress subi** (« Encaisser » selon le facteur 1 à 3) : il le lance pour vous, sur votre
  Empathie et votre Psychologie.
- **Les touches critiques**, les sauvegardes, la stabilisation et les soins.
- **La protection** : son bouton est sur la carte de combat du meneur.
- **L'objet fétiche** (+1 Sang-froid une fois par séance) et les **premiers secours** : à demander
  au meneur.
- Les points de **Promotion**, de **Chinyen** et d'**Humanité** se comptent en fin de session.

---

*Page écrite le 2026-12-14 d'après le pilote 2.3.0, `HubCharacterSheet.tsx` (suivi Blade Runner en
mode joueur) et le guide meneur. Le clip du 07/11 montre le vrai Hub tactile
(`output/clips/blade-runner-mecanismes-et-tablette.mp4`). Non essayée sur tablette réelle.*
