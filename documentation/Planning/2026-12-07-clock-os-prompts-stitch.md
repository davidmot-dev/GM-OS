---
title: "Clock-OS — les prompts Stitch des cinq prototypes (T2), 07/12/2026"
date: 2026-12-07
type: maquette
jeux: []
modules: ["Clock-OS", "Interface"]
---
# Clock-OS — les prompts Stitch des cinq prototypes (T2), 07/12/2026

> David, 07/12 : « Ok commence ». Dossier : [Clock-OS — instruments par famille](2026-12-05-clock-os-instruments-par-pilote.md), § 0, § 3 bis et T2.
> Méthode (consigne du 02/11, pièges payés) : un projet Stitch neuf par dessin ; prompt court écrit depuis le code ; couleurs en hexadécimal tirées de `docs/systems/<jeu>/theme/theme.css` ; « C'est TOUT. N'ajoute rien ».

## Captures de départ

`e2e/capturesDeClockOs.spec.ts`, sortie dans `GMOS_SORTIE_CAPTURES_CLOCK` (jamais `documentation/`). Sept images : Clock-OS chez le meneur avec les trois thèmes historiques (moderne, old style, cyberpunk) et le minuteur ; la tablette en paysage et en portrait ; le Player Hub en 1920 × 1080. Constats :

- **Player Hub** : l'horloge occupe un coin de 300 px sur 1 920 ; les noms des jauges sont tronqués (« ALERTE … », « LA CRÉA… ») ; rien n'est lisible à distance.
- **Tablette** : jauges de 48 px, chiffre « 3/8 » écrit sur la jauge et répété à côté.
- **Minuteur, chez le meneur** : son anneau déborde du panneau, coupé en haut et en bas.
- **Old style** : la jauge prend l'ambre, mais sa carte garde le cadre cyan de l'application.
- La jauge secrète n'apparaît ni sur la tablette ni sur le Hub (juste).

## Le contenu commun à chaque planche

Un état fictif, le même partout : l'heure **21:42**, « samedi 3 octobre 2026 » ; le minuteur **« Autodestruction », 05:42 sur 10:00**, avec Départ / Pause / Remise à zéro ; trois jauges publiques : **« Alerte de la station » 3/8** qui se remplit (anneau), **« Oxygène » 4/6** qui se vide (barre), **« La créature approche » 2/5** (points).

## Le gabarit du prompt

> Design board for a tabletop role-playing game master app. Game: {JEU}. Instrument family: {FAMILLE}. Canvas 1920 px wide, background {BG}. Three framed zones side by side, each with a small caption:
> 1. "Clock-OS — meneur" (about 900 px wide): a large main clock — {HORLOGE} — showing 21:42 and the line "samedi 3 octobre 2026". Next to it the countdown timer — {MINUTEUR} — captioned "Autodestruction", 05:42 left out of 10:00, with three buttons "Départ", "Pause", "Remise à zéro". Below, three gauges, each with its full name, its value as text and a "−" and "+" button: "Alerte de la station" 3/8 filling up drawn as a ring; "Oxygène" 4/6 draining drawn as a bar; "La créature approche" 2/5 drawn as dots. {JAUGES}
> 2. "Tablette joueur" (about 420 px wide, 600 px tall): the same clock, timer and three gauges, compact, stacked in one column; gauge names on one or two lines, never cut; no buttons.
> 3. "Player Hub" (about 560 px wide): the same clock and timer large enough to read from four metres, the three gauges in a row with their full names; no buttons.
> Colours: background {BG}, panels {SURFACE}, text {TEXT}, secondary text {MUTED}, instruments {ACCENT}{ACCENT2}, danger {DANGER} only for a gauge close to its alarm, always with a small warning icon too. Fonts: titles {DISPLAY}, text {BODY}, numbers {MONO}. Instruments are flat vector drawings, crisp, no photographs, no textures. That is ALL. Add nothing else: no navigation bar, no sidebar, no menus, no extra widgets, no extra text.

## Les cinq familles

| Jeu | Famille | Horloge | Minuteur | Jauges | Couleurs (`theme.css`) | Polices |
| --- | --- | --- | --- | --- | --- | --- |
| Alien | Terminal | industrial terminal readout: segmented numerals in a thick metal bezel, faint scanlines | procedure countdown: large segmented digits over a compartmented progress bar | gauges drawn as compartmented technical readouts | bg #060909, surface #0b0f10, text #f0f3f1, muted #81918e, accent #8fb7b1, accent-2 #335e5a, danger #ef7867 | Montserrat, Helvetica Neue, IBM Plex Mono |
| Crimes | Gousset | Belle Époque pocket watch: white enamel dial, Roman numerals, two fine hands, crown and ring on top | mechanical stopwatch with a small sub-dial for the minutes | gauges engraved like small dials and file boxes | bg #e7e5dc, surface #f5f3eb, text #202824, muted #59605a, accent #31564a, danger #a02636 | Bodoni Moda, Source Serif 4, Courier Prime |
| RuneQuest | Solaire | stylised bronze sun dial: a disc with sun rays and a gnomon whose shadow points to the hour, ticks 1 to 12 | clepsydra: a vessel whose water level falls with the time left | gauges as engraved bronze rings and a small reservoir | bg #e4dfd4, surface #f3eee3, text #272923, muted #615c50, accent #8d2029, border #877750, danger #a02d65 | Grenze, Source Serif 4, Courier New |
| Dune | Sablier | imperial engraved dial with thin astronomical rings in copper, showing the hour | tall hourglass in copper and stone, the upper sand level matching the time left | gauges as engraved arcs and a mineral column | bg #302d29, surface #241d1b, text #f5ecdc, muted #b9a995, accent #dda179, accent-2 #a7653e, danger #eb747b | Cormorant Garamond, Montserrat, monospace |
| Star Trek | Console | LCARS-style console: rounded elbow bars framing a numeric time readout | horizontal LCARS bar countdown with segmented blocks | gauges as LCARS bands and arcs | bg #343434, surface #202c36, text #edf3f5, muted #b2c1ca, accent #5f93b5, accent-2 #77bbb9, danger #ed8792 | Rajdhani, Arial, Exo 2 |

## Les projets Stitch (générés le 07/12 vers 20 h 55)

| Jeu | Projet Stitch | Ce que donne la planche (relue le 07/12) | Choix de David |
| --- | --- | --- | --- |
| Alien | `16942383681750809663` | Afficheurs de terminal en chiffres monospaces dans un cadre épais, minuteur sur barre compartimentée ; jauges sobres. L'anneau « 3/8 » est dessiné en tirets, sa part remplie ne se lit pas. | **Gardé** ; l'anneau reprend à l'intégration la géométrie de GM-OS (part remplie pleine, reste estompé). |
| Crimes | `15606739560277793815` | Montre de gousset à chiffres romains et chronographe à petit cadran, filets doubles ; la tablette met horloge et minuteur côte à côte mais laisse un grand vide au-dessus des jauges. Les aiguilles ne disent pas 21:42 exactement. | **Gardé** ; la tablette empile sans vide, les aiguilles disent l'heure exacte. |
| RuneQuest | `8340688304144363353` | Cadran rayonnant de bronze, chiffres 1 à 12 ; **le minuteur est un sablier, pas la clepsydre demandée** ; aiguilles approximatives. Jauges rouge cinabre lisibles. | **Cadran solaire gardé** ; second tour pour obtenir la clepsydre. |
| Dune | `5589835402801454039` | Anneaux astronomiques de cuivre autour de l'heure en chiffres, grand sablier ; l'« Oxygène » devient une colonne verticale. La plus aboutie des quatre. | **Gardé tel quel.** |
| Star Trek | `12960084174262377508` | Premier projet (`18029608876535165977`) resté **sans écran** : la demande nommait « Star Trek » et « LCARS ». Reprise sous une description générique (« console de vaisseau à barres plates arrondies ») : heure dans des équerres d'angle, minuteur en pastilles jaunes, jauges sobres. **Les barres coudées du style LCARS manquent** : les modules Star Trek de GM-OS les ont déjà, on les reprendra d'eux plutôt que de Stitch. | **Gardé**, habillé à l'intégration des barres coudées des modules Star Trek de GM-OS. |

Communs aux planches : aucune ne montre une jauge en alarme (l'état fictif n'en a pas) ; les aiguilles d'un dessin Stitch sont approximatives — à l'écran, elles seront calculées. Images : la vignette de chaque projet (`get_project` → `thumbnailScreenshot`), 3 840 px.

## Les choix de David — 07/12/2026

David : « On passe en revue les choix ? », puis, famille par famille : Alien « Garder, anneau corrigé » ; Crimes « Garder, tablette resserrée » ; RuneQuest « Garder, clepsydre au 2e tour » ; Dune « Garder » ; Star Trek « Garder + barres des modules ». Et : **l'état d'alarme redessiné pour les cinq familles** (« Oui, les cinq familles ») ; **les trois familles sans prototype dessinées maintenant** (« Maintenant, au 2e tour »).

## Second tour

- **Alarme, une planche par famille** : la jauge « Alerte de la station » à 7/8 qui se remplit, l'« Oxygène » à 1/6 qui se vide, le minuteur à 00:30 ; chaque alarme se voit par une icône et un contour, pas par la seule couleur. La planche de RuneQuest y ajoute la clepsydre.
- **Mécanique moderne** dessinée sur le thème de COC (bg #eeeae1, surface #fffdf7, texte #252332, accent #633471, danger #ae3542 ; Exo 2, Source Sans 3, Courier New).
- **Astrolabe et roue** dessinée sur Rêve de Dragon, pour éprouver les **douze heures nommées** (`databases/calendars/reve-de-dragon.json` : le Vaisseau, la Sirène, le Faucon, la Couronne, le Dragon, les Épées, la Lyre, le Serpent, le Poisson Acrobate, l'Araignée, le Roseau, le Château Dormant) ; bg #e6e0d5, surface #f4f0e7, texte #26231e, accent #783b28, danger #9e2257 ; Fondamento, Source Serif 4, Courier New.
- **Neutre** sur le thème de base de GM-OS (bg #020617, surface #0f172a, texte #f8fafc, accent cyan des captures #22d3ee).

| Planche | Projet Stitch | Relecture (07/12) | Choix de David |
| --- | --- | --- | --- |
| Alarme — Terminal (Alien) | `537354634237468530` | L'alarme se lit sans la couleur : icône ⚠ et contour doublé en tirets. L'anneau a enfin une part remplie pleine. Défaut : la carte « Oxygène » laisse un grand vide au-dessus de sa barre. || **Gardée** ; défauts corrigés à l'intégration. |
| Alarme — Gousset (Crimes) | `3146164578768778775` | Icône, double filet et fond hachuré : lisible en gris. La tablette range chaque instrument sur une ligne, avec une miniature à droite et sans vide : la demande « tablette resserrée » est remplie. || **Gardée** ; défauts corrigés à l'intégration. |
| Alarme — Solaire (RuneQuest) | `6872963470176966530` | **La clepsydre y est** : un vase dont l'eau baisse et qui goutte. L'alarme se lit par l'icône et un contour épais en tirets. Deux défauts : l'« Oxygène » est dessiné en **pile électrique**, anachronique en Glorantha (à l'intégration, une jarre ou une amphore), et l'anneau a un réticule de visée au centre. || **Gardée** ; défauts corrigés à l'intégration. |
| Alarme — Sablier (Dune) | `10417222905752249775` | Icône et contour hachuré. Le sablier, l'anneau à segments et la colonne minérale suivent la première planche : cohérent. || **Gardée** ; défauts corrigés à l'intégration. |
| Alarme — Console (Star Trek) | `10306556414528074966` | Icône, contour hachuré et bande hachurée sur la tablette. Chaque instrument a sa couleur de bande, ce qui rappelle les équerres LCARS. Défaut : **le texte du minuteur déborde** (« 05:42 / 1… », « 00:3… »), à corriger à l'intégration. Les cartes au calme sont vides. || **Gardée** ; défauts corrigés à l'intégration. |
| Mécanique moderne (COC) | `17389337070166428394` | Sobre et lisible : horloge murale à aiguilles avec 21:42 en chiffres ; le minuteur est un anneau gradué **qui tient dans son panneau**, au contraire de l'actuel ; jauges en anneau, barre et points, violet du thème. Défaut de la **vignette** : elle coupe l'horloge du meneur à gauche et le Hub à droite. Le projet ne liste aucun écran, on ne peut donc pas en tirer une image plus large. || **Gardée** ; défauts corrigés à l'intégration. |
| Astrolabe et roue (Rêve de Dragon) | `11166615269714718583` | **Les douze heures nommées y sont**, dans l'ordre du calendrier, avec un symbole chacune ; l'aiguille montre « Heure du Serpent, 3 du mois du Faucon ». Défauts : le secteur surligné est celui de la Lyre, voisin de celui que montre l'aiguille ; une icône ⚠ est posée sur un minuteur qui n'est pas en alarme ; sur la tablette, la roue perd les noms (seule la légende les donne). || **Gardée** ; défauts corrigés à l'intégration. |
| Neutre (thème de base) | `12988130184342695573` | GM-OS tel qu'on le connaît, mais mis en ordre : 21:42 avec les secondes, minuteur sur barre, jauges en anneau, barre et points, cyan. Le Hub agrandit l'heure et le minuteur, mais ses jauges restent petites pour une lecture à quatre mètres. || **Gardée** ; défauts corrigés à l'intégration. |

David, 07/12 : « **Oui je garde** » — les huit planches, avec les corrections relevées (jarre ou amphore pour l'« Oxygène » de RuneQuest, texte du minuteur de la console, secteur et icône de la roue de Rêve de Dragon, jauges plus grandes sur le Hub). Le même « Oui » valide la règle de visibilité proposée avec les planches : **une jauge vue par les joueurs reste visible quand l'horloge est cachée** (C16). T2 est close.

## L'astrolabe redessiné — 08/12/2026

David, 08/12, sur une capture de la galerie du minuteur : « l'astrolab ne ressemble pas vraiment à un astrolab ». La famille reprenait le sablier de la famille Sablier pour son minuteur (§ 3 bis), et son horloge n'était qu'une roue de secteurs. À la question « quoi refaire » : **« Les deux »** ; pour le dessin : **« Planche Stitch d'abord »**.

Projet Stitch `2480353911491932198` (« Clock-OS — Astrolabe, horloge et minuteur (08/12) »), couleurs et polices de Rêve de Dragon comme la planche du 07/12. Prompt : un astrolabe planisphérique vu de face — trône et anneau de suspension, mère au **limbe gradué** portant les douze heures nommées, **tympan** aux almucantarats, **araignée** ajourée à pointes d'étoiles, **alidade** sur l'heure (le Serpent) ; le **minuteur** est le même instrument, limbe gradué de 0 à 10 minutes, le temps restant en **arc épais le long du limbe** jusqu'à l'alidade ; une rangée à 160 px pour la tablette. Image : [astrolabe-2026-12-08.png](stitch/horloge/astrolabe-2026-12-08.png).

Relecture (08/12) : l'instrument se reconnaît, même à 160 px. Défauts à corriger à l'intégration : l'araignée est un cercle décentré à crochets, pas un vrai réseau (écliptique excentrée, pointes d'étoiles) ; le limbe du minuteur est chiffré à rebours d'un côté (9, 8, 7, 6 à gauche) ; la planche ne montre ni l'anneau des symboles du livre ni le disque des aspects, qui restent sur la roue de Rêve de Dragon.

David, 08/12 : **« Garder, avec ces corrections »** — araignée en vrai réseau, graduation du minuteur dans le sens des aiguilles, anneau des symboles et disque des aspects gardés pour Rêve de Dragon.
