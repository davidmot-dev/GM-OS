---
title: "Guide des essais — la recette automatique, puis ce qui reste à l'œil"
date: 2026-12-16
type: guide
jeux: []
modules: []
---
# Guide des essais — la recette automatique, puis ce qui reste à l'œil

> Demande de David, 16/12/2026 : « peux-tu faire les tests UAT avec Playwright et me donner un
> guide pour les tests, pour être plus efficace ? »
>
> L'idée : **la machine prouve d'abord ce qu'elle peut prouver**, et tu ne gardes pour toi que ce
> qu'elle ne peut pas voir : la couleur sur le vrai projecteur, le son dans les enceintes, une
> vraie tablette en Wi-Fi, ton jugement de meneur. Les essais sont regroupés **par installation**,
> pour ne brancher le projecteur et allumer la tablette qu'une fois.

---

## 1 · Avant de toucher à quoi que ce soit : la recette automatique

```powershell
.\scripts\lancer-la-recette.ps1
```

Compte entre 10 et 20 minutes. **GM-OS peut rester ouvert** : la recette lance sa propre copie
jetable de l'application, sur d'autres ports, avec une campagne fictive. Elle ne touche ni à tes
campagnes ni à `%APPDATA%\gm-os-v5`.

| Ce que tu veux | La commande |
| --- | --- |
| Tout | `.\scripts\lancer-la-recette.ps1` |
| Sans reconstruire (rien n'a changé dans le code depuis la dernière fois) | `.\scripts\lancer-la-recette.ps1 -SansBuild` |
| Un seul sujet | `.\scripts\lancer-la-recette.ps1 -Filtre Malefices` (le filtre porte sur le nom du fichier) |
| Avec les écrans de référence | mettre le **Zenbook en écran principal** avant de lancer ; sinon ils sont sautés, et le script le dit |

À la fin, le script affiche trois chemins, tous dans `output\recette\<date-heure>\` (hors du
dépôt) :

- **Journal** : la liste des essais, verts ou rouges.
- **Rapport** : `npx playwright show-report "<le chemin affiché>"` ouvre une page qui montre,
  pour chaque essai rouge, la capture d'écran du moment de l'échec et la trace pas à pas.
- **Captures** : celles que les essais prennent en passant. Elles ne vont **pas** dans
  `documentation\` : une recette ne doit pas modifier les guides.

**Tout vert ?** Les gestes du tableau ci-dessous sont prouvés : **ne les refais pas à la main**.
**Un rouge ?** Ne le diagnostique pas toi-même. Dis-moi « la recette est rouge » : je lis le
rapport, et je te dis si c'est l'application ou l'essai qui se trompe. *Le 16/12, le premier
essai de la carte projetée était rouge, et c'était l'essai qui avait tort.*

### Ce que la recette prouve, chantier par chantier

| Chantier (registre) | L'essai | Ce qui est prouvé |
| --- | --- | --- |
| 287 · carte projetée | `carteProjeteeEtEchos` | La couleur et l'opacité de la grille, le volume et une zone de danger, réglés seuls, arrivent au Player Hub. Un ping du joueur arrive au meneur sans ramener l'ancienne grille. |
| 287 · fenêtres | `relaisEntreFenetres`, `projecteur` | Le Hub déplace et dessine sans voler la cible du meneur. La règle du meneur se voit au Hub. Le projecteur croise ses images, ses vidéos et le noir. |
| 288 · chiffres | `inventaireDesChiffres` (+ `ecransDeReference` si le Zenbook est principal) | Chaque chiffre en chasse fixe a la taille de son parent. Les écrans de référence, dont le Centre de liaison, n'ont pas bougé. |
| 286 · calendrier | `calendrierSurLaTablette`, `calendrierReveDeDragon` | La tablette montre la date du meneur, la suit et se tait quand l'horloge est cachée. Les mois lunaires et les heures draconiques s'affichent. |
| 285 · Clock-OS | `clockOsParCampagne` | Changer de campagne change les jauges chez le meneur et sur la tablette ; revenir les rend. |
| 267 · Cosm de Torg | `clockSuitLeCosm` | Avec le vrai pilote Torg : le Cosm de la campagne (Aysle) donne le sablier ; une scène mixte (Empire du Nil et Orrorsh) donne le gousset, Prime Terre la mécanique moderne ; la scène close ramène le sablier ; un instrument choisi à la main reste choisi. |
| 284 · échelle | `mapOs`, `capturesEchelleDesCartes`, `capturesDuGuideMapOs` | La carte, la grille, la règle, les cercles de portée et la distance au pupitre (pilote Pendragon). |
| Jets | `jetsDemandesEtCaches` | Le meneur demande un jet, la tablette visée le lance, la demande se clôt et revient à la reconnexion. Un jet caché ne part pas aux tablettes. |
| Maléfices (§ 1 bis du 16/12) | `jetDeMaleficesSurLaTablette` | Une tablette avec Clémence Aubertin offre le jet de Maléfices, pas des Sauvegardes. Pas de Tirage, la Chance de la fiche est cochée d'office, aucun « fléau » n'apparaît, et la relance coûte un point de Destin **sur la fiche du meneur**. |
| 289-290 · guides des joueurs | `capturesDesGuidesDesJoueurs` | Pour chaque jeu qui a un personnage de démonstration et un pilote dans `Export Dirvers/` (22 jeux le 16/12 ; Maléfices a son propre essai, son pilote est dans `corriges/`), la tablette ouvre la fiche, lance un test et ouvre « Ma fiche ». |

### Le résultat du 16/12

**71 essais sur 71 verts** (8,8 minutes, Zenbook non principal : écrans de référence sautés).
Puis, le Zenbook en principal : **écrans de référence 40 sur 40**, sans image à régénérer ; et
l'essai du Cosm de Torg, ajouté à la recette, **1 sur 1**.

Il a fallu une seconde passe. Le premier passage a trouvé un rouge dans `relaisEntreFenetres`
(« la règle du meneur se voit au Player Hub ») : l'essai datait du 12/12, et la revue du 13/12
(§ 352) a supprimé exprès ce qu'il attendait. Après le message d'une fenêtre, le meneur ne
renvoie plus toute la carte, seulement les pings et les jetons, parce que la carte entière
emportait le brouillard à chaque ping. L'essai est mis à jour. Ce choix a une conséquence, à
garder en tête au projecteur : **une fenêtre dont la copie s'écarte de la tienne ne se répare plus
toute seule**. Elle se répare à ton prochain geste sur ce réglage, ou en rouvrant la fenêtre.

Ce que la recette **ne peut pas** voir : un vrai écran, un vrai son, le Wi-Fi d'une vraie
tablette (contexte non sûr, `http://192.168…`), la Fire, et ton avis de meneur. C'est la suite.

---

## 2 · À l'œil : une séance d'essais, par installation

**Avant de commencer, dis-moi « GM-OS tourne ».** Tant qu'il tourne, je n'écris rien dans le
code : le rechargement à chaud t'a déjà fait perdre des campagnes deux fois. Pour la même raison,
essaie sur une **campagne de test**, pas sur ta campagne en cours.

Pour chaque essai : le geste, ce que tu dois voir, et la ligne du registre qu'il ferme.

### A · Le poste seul (≈ 20 min)

1. **Les chiffres — 288, T6.**
   - Ouvre le cockpit en séance, une fiche, le combat et un document qui contient du code.
   - Les chiffres doivent avoir la taille du texte voisin, ni géants ni minuscules.
   - Dans Paramètres, bouge le curseur « Chiffres et code » : **tous** les chiffres suivent, y
     compris le code des documents. Remets-le ensuite.
2. **Clock-OS par campagne — 285, T10.**
   - Lance un minuteur, change de campagne, puis reviens.
   - Les jauges de chaque campagne doivent revenir telles quelles, et le minuteur être en pause.
   - Exporte la campagne en `.gmos`, puis réimporte-la : ses jauges reviennent avec elle.
3. **Règle, cercles et pupitre — 284.**
   - Dans Map-OS, sur une carte de l'Atlas qui a une échelle, mesure avec la règle et pose un
     cercle de portée.
   - Au pupitre, choisis un tireur et une cible : la distance et la bande de portée doivent
     coller à ce que la règle montre.
   - Essaie avec deux pilotes différents : les 24 pilotes ont été réimportés le 12/12.
4. **Le Grand Art à plusieurs (Maléfices) — 282.**
   - Lance un rituel avec un PJ disciple et un PNJ.
   - Chaque participant tire sa lame d'effets, et elle s'écrit sur **sa** fiche.
   - Le PJ disciple fait sa confrontation sur sa propre fiche.

5. **Clock-OS suit le Cosm de Torg — 267.**
   - Dans une campagne Torg, laisse l'instrument de Clock-OS sur « Automatique » et choisis un
     Cosm au cockpit : l'horloge prend l'instrument de ce Cosm.
   - Ouvre une scène en cours d'un autre Cosm : l'horloge change, chez toi **et sur la Fire**
     (garde-la allumée pour la partie C).
   - Ferme la scène : l'instrument du Cosm de la campagne revient.

### B · Le projecteur et le Player Hub (≈ 10 min) — 287, T5

Branche le projecteur, puis ouvre le Player Hub et une carte projetée.

1. Change la **couleur** de la grille, puis son **opacité** : le projecteur suit chaque réglage
   seul, sans attendre un autre geste.
2. Monte et baisse le **volume** d'une carte vidéo : le son des enceintes suit.
3. Dessine une **zone de danger** : elle apparaît au projecteur.
4. Fais pinguer un joueur au Player Hub, puis deux joueurs presque en même temps : les deux pings
   apparaissent chez toi. Après les pings, **ta grille garde la couleur que tu as choisie**.

La recette prouve que les valeurs arrivent. Toi seul vois si la couleur rend bien sur la toile et
si le son sort des bonnes enceintes.

### C · Une vraie tablette (≈ 15 min)

Allume une tablette en Wi-Fi (et la Fire pour le calendrier), puis ouvre une séance avec un
joueur connecté.

1. **Maléfices — § 1 bis du 16/12.**
   - Avec un PJ de Maléfices : Fiche → « Lancer un test » → une capacité → « Lancer ».
   - Le panneau doit être complet, sans menu « Tirage » (ni avantage ni désavantage), sans
     « fléau » sous un échec.
   - Puis « Relancer — 1 point de Destin » : chez toi, le point de Destin de la fiche baisse de 1.
2. **Le calendrier — 286, T9.**
   - En Rêve de Dragon, sur la tablette **et** sur la Fire : la date et le nom de l'heure sont
     ceux de ton cadran, et ils suivent quand tu avances le temps.
   - Change ensuite de calendrier (un autre jeu) : la tablette suit.
3. **Les guides des joueurs — 289-290.**
   - Donne à un joueur la page de son jeu (`documentation/Player Guides/10-Jeu-….md`), tablette
     en main.
   - Note ce qui ne correspond pas à l'écran : un bouton absent, un mot différent, une capture
     périmée.

---

## 3 · Me rendre le résultat (30 secondes)

Pas besoin de rédiger. Une ligne par essai suffit, par exemple :

> 287 ok · 285 ok · 284 : la bande de portée est fausse en Dune · Maléfices ok sur la Fire

Pour un défaut, donne trois choses :

- **le geste**, dans l'ordre ;
- **ce que tu as vu**, et ce que tu attendais ;
- si possible, une capture (`Win + Maj + S`).

Inutile d'en chercher la cause : c'est mon travail, et une piste fausse coûte plus cher qu'une
absence de piste. Je reporte tout au registre : ✅ et ta phrase pour ce qui marche, une entrée au
§ 1 bis pour un défaut.

---

## 4 · Pour l'agent qui ajoute un essai à la recette

- **Ajoute le fichier à `$Essais`** dans `scripts/lancer-la-recette.ps1`, avec le chantier qu'il
  couvre, puis ajoute sa ligne au tableau du § 1 de ce guide.
- **Une sortie de captures va dans une variable `GMOS_SORTIE_…`**, que le script envoie dans
  `output\recette\` : jamais de capture écrite par défaut dans `documentation\` pendant une
  recette.
- **N'attends jamais une valeur par défaut comme preuve de réception.** Le 16/12, l'essai de la
  carte attendait `#ffffff` au Player Hub, qui est la couleur de départ du magasin : il passait
  avant que le Hub écoute. Pose une valeur que seul l'émetteur peut avoir donnée (`#123456`).
- **Fabrique une donnée de la forme que produit le vrai geste.** Une zone de danger sans
  `width`, `height` ni `rotation` fait rejeter **tout** le message de la carte par le contrôle
  d'arrivée (`contratsEntreFenetres.ts`). Le vrai geste (`useMapInteraction.ts`) les donne
  toujours. Un `as never` qui fait taire le typage cache ce genre d'écart.
- **Relance les e2e d'un module après la revue d'un chantier qui le touche.** Le 13/12, la revue
  du § 352 n'a relancé que Vitest : `relaisEntreFenetres` est resté rouge jusqu'à la recette du
  16/12.
- **Playwright ne vérifie pas les types** : un import de type disparu passe inaperçu
  (`MagasinDuHub`, que `magasinsDuHub.ts` n'a jamais exporté, était importé par `relaisEntreFenetres`
  depuis le 08/10, `513e4d94`, et recopié le 16/12 sans que rien ne le signale).
  Pour vérifier, lancer
  `npx tsc --noEmit --skipLibCheck --strict --module esnext --target es2022 --moduleResolution bundler --jsx react-jsx --esModuleInterop --resolveJsonModule --types node,vite/client <les fichiers>`,
  ou typer par le vrai magasin (`typeof useMapStore`).
- Dans le script, la liste des essais se passe à `npx` comme un **tableau** (`[string[]]`). Avec
  `@x` sur une chaîne seule, PowerShell la découpe en lettres, et chaque lettre devient un filtre
  de Playwright : les 868 essais partent. Et sous `$ErrorActionPreference = 'Stop'`, PowerShell 5.1
  arrête le script à la première ligne que Vite ou Playwright écrit sur leur sortie d'erreur :
  seul le code de retour doit décider.
