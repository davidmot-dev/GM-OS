---
title: "Clock-OS — instruments visuels et configurations par pilote"
date: 2026-12-05
type: chantier
jeux: []
modules: ["Clock-OS"]
---
# Clock-OS — instruments visuels et configurations par pilote

**Chantier préparé le 05/12/2026 par Codex, relu et corrigé par Claude Code le 07/12/2026 (§ 0). État : clos le 08/12/2026, T1 à T14 faites, essayé et approuvé par David ; registre § 331.**

**Passation demandée à Claude Code le 06/12/2026 :** lire la [note de reprise dédiée](2026-12-06-etat-et-reprise-codex-clock-os.md) avant T1/T2. Les propositions visuelles et les limites proposées restent à valider ; aucun développement n'est annoncé comme commencé.

David demande : « veux-tu bien en faire un chantier complet, avec les librairies logicielles nécessaires et les différentes configuration par pilotes ? »

Demandes précédentes : cadrans numériques Cyberpunk/SF, aiguilles modernes ou médiévales, cadran solaire, sablier, minuteurs et jauges qui se remplissent ou se vident. Tous doivent être exploitables dans Clock-OS, sur les tablettes joueurs et dans le Player Hub.

Ce document est le dossier autonome du chantier. L'inscription au registre reste à coordonner : `2026-08-23-chantiers-gares.md` comporte des modifications d'un autre agent au moment de cette préparation. Aucun numéro de section n'est réservé.

## 0. Décisions de David et corrections du 07/12/2026

David : « Examine les conclusions et dis moi si les options choisies sont correctes ». Relecture de
Claude Code contre le code ; sont justes : les bibliothèques (SVG, React, `d3`, `framer-motion`, pas
de PixiJS), les principes (le dessin ne change jamais la valeur, battement hors des dessins, règle
centrale des alertes, douze heures de Rêve de Dragon, solaire stylisé, Ulanzi en texte, hors ligne)
et la méthode (planches Stitch avant l'interface, aucun pilote modifié). Trois options reposaient
sur une lecture inexacte de l'existant ; David a tranché le 07/12 :

1. **« Je veux pouvoir afficher une horloge, un minuteur et des jauges »** — en même temps. Le code
   n'a aujourd'hui qu'**un cadran** : `mode` (`realtime` / `static` / `timer` / `fantasy`) choisit
   l'heure **ou** le minuteur (`ClockVisualizer.tsx` : `if (mode === 'timer') return renderTimer()`),
   avec un seul `theme` et un seul `isClockProjected`. Mais les données du minuteur
   (`timerDuration`, `timerRemaining`, `timerIsRunning`, `timerLabel`) sont déjà séparées et
   `useBattementDuMinuteur` bat sur `timerIsRunning` **quel que soit le mode** : seule la vue est
   exclusive. Le chantier sépare donc **l'horloge** (heure réelle, figée ou calendaire) et **le
   minuteur** (un seul, comme aujourd'hui), chacun avec sa forme et sa visibilité, à côté des
   jauges. Le battement ne bouge pas.
2. **« Ok » — pas d'étage « défaut de la campagne ».** Clock-OS ne voyage pas avec la campagne :
   le magasin vit dans `gm-os-clock-storage` (stockage local du MJ, **commun à toutes les
   campagnes**) ; la sauvegarde complète ne garde que `clock: { timestamp }`
   (`SessionService.construireLaSauvegarde`) ; l'export `.gmos` (`NexusService`) ne porte rien de
   Clock-OS — ni jauges ni calendrier. Résolution retenue : **choix explicite de l'instrument →
   famille du jeu actif → neutre / rendu historique**. Le voyage de Clock-OS avec la campagne est
   un constat à part (registre § 1 bis du 07/12), hors de ce chantier.
3. **« Ok » — les couleurs viennent du thème du jeu, et 7 ou 8 familles de forme au lieu de 24
   habillages.** 22 jeux ont un thème (`docs/systems/<jeu>/theme/`, contrat v1.8,
   `src/theme/contratDuTheme.ts`) dont les jetons arrivent déjà aux tablettes
   (`src/theme/apparenceTablettes.ts`). Les instruments se peignent avec **les jetons du thème
   actif** ; un jeu ne choisit qu'une **famille** (§ 3 bis). BRP et Within, sans thème, prennent le
   neutre. Le tableau du § 3 reste la proposition de famille par jeu ; ses colonnes « matière /
   palette » décrivent ce que le thème fournit déjà, ce ne sont pas des valeurs à coder.

**Conséquences** : C8, C15 réécrits et C16 ajouté (§ 5) ; T3, T4, T8 et T9 portent la séparation
horloge / minuteur ; T10 à T12 fondus en une table jeu → famille ; les variantes de Torg par Cosm
deviennent facultatives (T12).

### Cartographie T1 — lu dans le code le 07/12

| Donnée | Écrit par | Lu par |
| --- | --- | --- |
| `mode` (à scinder) | `ClockDashboard` (`setMode`) | `ClockVisualizer` (heure, date, calendrier, minuteur), `HubClockWidgets`, `HubHorlogesPubliques` (teste aussi `'hidden'`), `HubDirect`, `PlayerHub`, `TabletHub` (six appels), `segmentDesHorloges` (transport), `lectureDuHub` (contrôle des valeurs reçues), `ulanzi/widgets/heureDuMonde.ts` |
| `theme` (3 valeurs, global) | `ClockDashboard` (`setTheme`) | `ClockVisualizer`, `HubClockWidgets` (`theme === 'cyberpunk'` en dur), transport |
| minuteur (`timer…`) | `ClockDashboard`, `tickTimer` via `useBattementDuMinuteur` | `ClockVisualizer.renderTimer`, transport (`timerRemaining`, `timerIsRunning`), Ulanzi |
| `isClockProjected` | `ClockDashboard` | Player Hub, tablettes, transport — **un seul drapeau** pour le cadran |
| jauges (`tensions`) : `forme` (anneau, barre, points, aiguille), `sens`, `vueParLesJoueurs`, `surLAfficheur`, `rappel` | `ClockDashboard`, rappels, `clotureDeSeance` (usure de fin de scène) | `NarrativeClock`, `CarteDeJauge`, Hub (`jaugesVuesParLesJoueurs` filtre les privées), Ulanzi, Image-OS |
| persistance | `persist` → `gm-os-clock-storage`, garde `stockageLocalDuMJ` (seul le MJ écrit) | sauvegarde complète : `timestamp` seul ; `.gmos` : rien |

**Fin de T1, 07/12** (David : « Ok commence ») :

- **`isClockProjected` est un interrupteur général, pas celui du cadran.** Sur la tablette,
  `HubHorlogesPubliques` rend `null` s'il est faux : ni l'horloge ni **aucune jauge**, même marquée
  `vueParLesJoueurs`. L'Ulanzi fait de même (`TableauDeBordUlanzi` : `horlogesMontrees =
  isClockProjected ? … : 0` ; `etatDuWidgetDeLEcran` : « horloge non projetée »). C16 demande donc
  **trois visibilités** : l'horloge, le minuteur, et chaque jauge par son `vueParLesJoueurs`.
- **Migration proposée** (T4), sans rien révéler qui était caché : `mode: 'timer'` → horloge en
  temps réel, minuteur visible si `isClockProjected` ; `isClockProjected` → visibilité de l'horloge
  et du minuteur ; une jauge `vueParLesJoueurs` sous un `isClockProjected` faux reste cachée (son
  drapeau passe à faux). *Posée avec les planches : David, 07/12, « Oui » — désormais une jauge vue
  par les joueurs reste visible quand l'horloge est cachée ; la migration ne révèle rien de ce qui
  était caché.*
- **`'hidden'` est un vestige** : `HubHorlogesPubliques` teste `String(mode) !== 'hidden'`, mais
  `ClockMode` n'a pas cette valeur et `lectureDuHub` la refuserait à la réception. À retirer en T3.
- **Le transport** : `segmentDesHorloges` (envoi) et `lectureDuHub` (contrôle à la réception :
  `mode` et `theme` limités à leurs valeurs) changent ensemble ; un champ ajouté d'un seul côté est
  rejeté en silence.
- **Lecteurs qui ne changent pas** : `clotureDeSeance` (bilan des jauges), `trameSlice` (usure de
  fin de scène), `SuiviBladeRunner` (heure), Ulanzi `heureDuMonde` (texte ; il lira le nouveau mode
  de l'heure). Image-OS ne lit pas Clock-OS (fausse piste de la recherche : « ex**tensions** »).
- **Thème historique** : `theme` (`cyberpunk`, `oldstyle`, `modern`) devient le rendu « historique »
  du neutre, pour qu'une installation existante s'ouvre à l'identique.

## 1. Résultat attendu à la table

Le meneur choisit un instrument, sa fonction et son habillage. Le pilote suggère une sélection cohérente ; le meneur peut la remplacer. Une même durée peut prendre la forme d'un sablier, d'un compteur de terminal ou d'un chronomètre mécanique. Changer de dessin conserve la durée, la progression, les rappels et la visibilité.

Chaque instrument distingue :

- **Fonction** : heure réelle, heure de fiction statique ou calendaire, minuteur, jauge narrative.
- **Forme** : afficheur numérique, cadran à aiguilles, roue calendaire, cadran solaire stylisé, sablier, clepsydre, anneau, barre, points, manomètre.
- **Habillage** : matériaux, palette, typographie, graduations et ornements du jeu.
- **Présentation** : complète chez le meneur, compacte sur tablette, projection dans le Player Hub.

L'habillage n'invente aucune règle métier : pas de nouvelle réserve de sang, de carburant, de corruption ou de Menace du seul fait qu'un dessin l'évoque.

### Parcours

1. Ouvrir Clock-OS : les anciens instruments restent disponibles et inchangés.
2. Régler l'horloge, le minuteur et chaque jauge, qui s'affichent **en même temps** (décision du 07/12, § 0) : pour chacun, les formes compatibles apparaissent avec un aperçu et la famille du jeu actif.
3. Régler la valeur, la durée ou les segments ; choisir remplissage ou épuisement pour une jauge.
4. Choisir l'habillage, éventuellement distinct de celui du pilote. Pour Torg, proposer aussi les variantes par Cosm.
5. Démarrer, suspendre, remettre à zéro ou modifier la progression avec les commandes existantes.
6. Rendre public : joueurs et Player Hub reçoivent le même instrument et la même valeur. Rendre privé : il disparaît aussi après reconnexion.
7. Changer de forme pendant une pause ou pendant la marche : seule la représentation change.
8. Recharger, rouvrir puis exporter/importer : retrouver les réglages selon la portée retenue ci-dessous.

### Portée proposée et compatibilité

- Le choix explicite de l'instrument prime sur la famille du jeu (pas d'étage « campagne », § 0).
- Aucun changement automatique des campagnes anciennes lors d'un réimport de pilote ou d'un changement de thème.
- Un bouton explicite permet d'adopter les suggestions du pilote, avec aperçu avant application.
- Une horloge, **un** minuteur et les jauges s'affichent ensemble ; le minuteur reste unique, comme aujourd'hui. Pas de système de minuteurs multiples.
- Un cadran solaire représente l'heure de fiction de façon stylisée. Une simulation astronomique avec latitude, saison et météo est hors champ.
- Le sablier et la clepsydre sont des représentations d'une durée ou d'une fraction ; leur animation ne fait jamais avancer la valeur métier.
- Les douze heures nommées de Rêve de Dragon et les calendriers existants restent la source de l'heure. Une forme incompatible avec un calendrier doit proposer une alternative, sans conversion silencieuse vers 24 heures.

## 2. Bibliothèques et ressources

| Élément | Rôle | Décision proposée |
| --- | --- | --- |
| SVG natif, React et CSS | Dessin vectoriel, masques, graduations, aiguilles, sable et liquide stylisés | Socle nécessaire ; aucune installation |
| `src/modules/clock/components/formesDeJauge.ts` | Géométrie déjà écrite et éprouvée : `arcsDeLAnneau`, `pointSurLeCercle`, `fractionRemplie`, drapeau `large-arc` | **Retenu le 07/12** à la place de `d3` : l'étendre (graduations, secteurs, aiguilles, sablier) |
| `d3` déclaré `^7.9.0` | Seul usage : le graphe social (`forceCollide`) | **Écarté le 07/12** : il remplacerait une géométrie testée sans rien apporter ; reste disponible pour une courbe complexe |
| `framer-motion` déclaré `^12.38.0` | Changements d'état : aiguille qui saute, jauge qui se remplit, passage d'une forme à l'autre | **Retenu le 07/12, pour les transitions seulement.** Déjà sur les tablettes (`TabletHub`, sept écrans du Hub) ; `CadreDeTablette.tsx` règle l'animation réduite (`MotionConfig`, `useReducedMotion`, graphismes allégés). Le mouvement continu (trotteuse, sable) se redessine au battement avec une transition CSS : pas une boucle d'animation par instrument (C14). Ne pas ajouter le paquet `motion` |
| Vitest, outils React et Playwright du dépôt | Vérification métier, composants, parcours et captures | Réutiliser |
| `pixi.js` | Sable à grains, particules | **Retiré du plan le 07/12** (T13 réduite à la mesure) : installation, WebGL et rendu hors React sur un Chromium ancien. À rouvrir seulement si le SVG se montre trop lent sur une vraie tablette |
| React-Clock, bibliothèques de progress bars, Konva, Rive | Autres moteurs ou composants | Non retenus dans le socle : aucune fonction requise ne les impose ; ne pas multiplier les moteurs |

**Aucune nouvelle dépendance n'est nécessaire.** (David, 07/12 : « Est-ce que les choix des librairies est correcte ? », puis « Ok commence » sur ces trois corrections.)

**Les couleurs sur les tablettes** : le Chromium des Fire HD 8 ne connaît pas `color-mix` (registre § 1 bis du 15/11, traité le 06/12). Les cadrans prennent les jetons du thème directement (`var(--accent)`, `var(--etat-danger)`…) ou par une opacité SVG (`fill-opacity`), jamais par un mélange de couleurs.

Références : [D3, arcs](https://github.com/d3/d3/blob/main/docs/d3-shape/arc.md), [Motion, SVG](https://motion.dev/docs/react-svg-animation), [PixiJS, dessin](https://pixijs.com/8.x/guides/components/scene-objects/graphics). Les versions ci-dessus viennent de `package.json`, pas des dernières versions publiées.

Les cadrans sont des créations vectorielles originales. Réutiliser les ressources locales autorisées du thème ; aucun chargement obligatoire de texture, police, script ou animation sur Internet en séance. Les polices ont un repli local lisible. Les motifs de l'identité d'images ne sont pas des obligations de technique de rendu : une consigne « éviter le vectoriel » destinée aux illustrations ne prohibe pas SVG pour l'interface.

## 3. Catalogue des configurations proposées

Lecture effectuée : 24 archives racines de `Export Dirvers/`, leur `gameDriver` et, lorsqu'elles existent, `identiteVisuelle`, `ui_config` et les intentions `docs/systems/<jeu>/theme/intention.md`. Les archives corrigées portent parfois une version plus récente : la réalisation vérifiera la dernière livraison et identifiera les profils par identifiant stable/corpus, jamais par numéro de version ou seul nom affiché.

Les identifiants ci-dessous sont **de nouveaux profils proposés**, pas des champs déjà présents dans les pilotes. Une palette reprend le thème mais préserve les contrastes et les couleurs d'alerte communes. Les alternatives restent choisissables ; aucune modification d'archive n'est effectuée à cette étape.

| Pilote / profil proposé | Heure, cadran principal | Durée, minuteur | Jauges et alternatives | Matière / palette |
| --- | --- | --- | --- | --- |
| Alien / `alien-terminal` | Numérique de terminal industriel | Décompte de procédure | Barres compartimentées, anneau technique | Métal sombre, phosphore vert désaturé, ambre |
| Argyropée / `argyropee-gravure` | Aiguilles d'instrument savant gravé | Sablier fin | Secteurs hachurés, fiole graduée | Ivoire gris, encre, argent mat |
| Barbarians of Lemuria / `barbarian-solaire` | Disque solaire stylisé | Sablier de bronze | Cases gravées, anneau solaire | Pierre, bronze, ivoire et vert jungle |
| Blade Runner / `blade-runner-retro` | Numérique rétro de dossier policier | Décompte technique | Segments et barres, cadran de mesure | Bleu pétrole, corail, halos contenus |
| BRP SRD / `brp-neutre` | Aiguilles modernes ou numérique sobre | Chronomètre | Anneau, barre et points | Palette de campagne ; profil générique |
| COC / `coc-moderne` | Aiguilles modernes géométriques | Numérique de terrain | Cases et barres | Ivoire, prune, orange, surfaces mates |
| Crimes / `crimes-gousset` | Montre de gousset Belle Époque | Chronomètre mécanique | Petit cadran, cases de dossier | Émail ivoire, vert noir, métal patiné |
| Cthulhu Hack / `cthulhu-archives` | Horloge de bureau des années 1920 | Chronomètre ancien | Secteurs à l'encre ; variante occulte | Ivoire grisé, charbon, olive |
| Degenesis / `degenesis-recuperation` | Instrument industriel de récupération | Compteur mécanique | Manomètre, barres de réserve | Métal usé, cendre, oxyde |
| Delta Green / `delta-green-operation` | Montre opérationnelle contemporaine | Décompte de mission | Barres et cases de formulaire | Noir, vert sombre, papier grisé ; sans néon |
| Dune / `dune-imperial` | Cadran astronomique impérial | Sablier de sable et de cuivre | Arcs gravés, colonne minérale | Cuivre, argile, pierre sombre ; sans néon |
| Nephilim / `nephilim-astrolabe` | Astrolabe stylisé, heure explicite | Sablier alchimique | Cercles concentriques, fiole | Vélin, or patiné, bleu pétrole |
| NOC / `noc-institution` | Horloge institutionnelle rétro-industrielle | Compteur à rouleaux | Colonnes de pression, segments | Charbon, bordeaux, laiton terni ; austère |
| Pendragon / `pendragon-chronique` | Roue des heures et des saisons | Sablier de bois et de métal | Écus compartimentés, anneaux | Parchemin, encre brune, bleu héraldique |
| Pénombre / `penombre-renaissance` | Cadran Renaissance gravé | Sablier ouvragé | Rosace, colonne de liquide | Vélin chaud, bois sombre, métal gravé |
| Rêve de Dragon / `reve-heures` | Roue des douze heures nommées | Sablier de voyage | Cases de manuscrit, disque illustré | Plume, ivoire, terres et verts assourdis |
| RuneQuest / `runequest-bronze` | Cadran solaire de bronze stylisé | Clepsydre ; sablier alternatif | Anneaux gravés, réservoir | Bronze, pierre, cinabre, vert-de-gris ; pas de gothique médiéval |
| Shadowrun Anarchy / `shadowrun-augmentee` | Numérique de réalité augmentée | Décompte de piratage/extraction | Arcs et segments techniques | Cyan, magenta, jaune acide sur fond lisible |
| Star Trek / `star-trek-console` | Numérique de console LCARS | Décompte intégré | Bandes et arcs de console | Bleu graphite, tons LCARS cohérents avec les modules |
| Symbaroum / `symbaroum-davokar` | Disque ancien gravé | Sablier patiné | Marques et secteurs bordés de racines | Bois sombre, olive, ivoire, rouge terre |
| Torg / `torg-cosmique` | Cadran d'aventure cosmique | Décompte pulp | Anneau et barres ; variantes par Cosm | Bleu profond et bronze, modifiables par instrument |
| Traveller / `traveller-bord` | Chronomètre de bord fonctionnel | Procédure/navigation | Barres et segments de réserve | Bleu nuit, ambre, cuivre, sans surcharge néon |
| Vampire / `vampire-nocturne` | Horloge nocturne contemporaine | Montre ou numérique discret | Réservoir sombre, segments ; gouttes facultatives | Noir, ivoire, bordeaux ; gothique contemporain |
| Within / `within-fragments` | Horloge contemporaine dépouillée | Décompte sobre | Marques fragmentées, barre lisible | Noir et blanc ; proposition provisoire, identité absente de l'export |

### 3 bis. Les familles de forme (décision du 07/12)

Les couleurs, polices et ornements viennent des jetons du thème actif ; une famille ne fixe que la
forme et le dessin. Proposition de regroupement, à confirmer sur les planches de T2 :

| Famille | Horloge | Minuteur | Jeux (d'après le § 3) |
| --- | --- | --- | --- |
| Terminal | Numérique segmenté | Décompte de procédure | Alien, Blade Runner, Shadowrun, Traveller, Delta Green |
| Console | Bandes et arcs (LCARS) | Décompte intégré | Star Trek |
| Mécanique moderne | Aiguilles géométriques | Chronomètre | COC, Vampire, Cthulhu Hack, Degenesis, NOC, Torg |
| Gousset | Montre à aiguilles ornée | Chronomètre mécanique | Crimes |
| Solaire | Disque solaire stylisé | Clepsydre ou sablier | RuneQuest, Barbarians of Lemuria |
| Sablier | Cadran gravé | Sablier | Dune, Symbaroum, Argyropée, Pénombre |
| Astrolabe et roue | Astrolabe, roue des heures (heures nommées) | Sablier ; **astrolabe depuis le 08/12** (David : « l'astrolab ne ressemble pas vraiment à un astrolab ») | Nephilim, Pendragon, Rêve de Dragon |
| Neutre | Numérique sobre ou aiguilles | Barre | BRP, Within, jeu sans thème, profil inconnu |

### Torg : variantes proposées, sans changement automatique (facultatif, T12)

| Cosm | Famille recommandée |
| --- | --- |
| Terre Prime | Moderne, montre et chronomètre |
| Aysle | Médiéval, sablier et disque gravé |
| Empire du Nil | Pulp, chronomètre Art déco et cadran de machine |
| Cyberpapauté | Numérique technique, géométrie gothique contenue |
| Pan-Pacifica | Numérique contemporain, instrumentation de laboratoire |
| Tharkold | Instrument industriel sombre, pression et témoins techniques |
| Terre Vivante | Cycle solaire, marques de pierre et réservoir stylisé |
| Orrorsh | Horlogerie ancienne inquiétante, bois sombre et cadran patiné |

Ces choix sont des directions artistiques à essayer, pas des affirmations sur les technologies ou règles obligatoires de chaque Cosm. La sélection reste par instrument pour une scène traversant plusieurs réalités.

## 4. Architecture et données proposées

### Existant vérifié

| Fichier | Responsabilité actuelle et reprise |
| --- | --- |
| `src/store/useClockStore.ts` | Modes `realtime/static/timer/fantasy`, thème global `modern/oldstyle/cyberpunk`, valeurs, jauges et persistance ; ajouter une migration compatible, pas remplacer le métier |
| `src/modules/clock/ClockDashboard.tsx` | Réglages, création, visibilité ; intégrer le choix et l'aperçu |
| `src/modules/clock/components/ClockVisualizer.tsx` | Heure et minuteur ; déléguer au rendu commun |
| `src/modules/clock/components/NarrativeClock.tsx` | Jauges ; déléguer au même catalogue |
| `src/modules/clock/components/formesDeJauge.ts` | Anneau, barre, points et aiguille ; conserver compatibilité et géométrie éprouvée |
| `src/modules/clock/logic/sensDeLaJauge.ts` | Remplissage/épuisement et gravité ; source unique des alertes |
| `src/modules/clock/useBattementDuMinuteur.ts` | Battement hors de l'écran et sonnerie ; ne pas déplacer dans les dessins |
| `src/modules/clock/logic/formeDuCalendrier.ts` | Calendriers et heures nommées ; conserver cette autorité |
| `src/components/hub/HubClockWidgets.tsx` | Projection Player Hub ; remplacer les dépendances aux trois thèmes par la configuration résolue |
| `src/components/hub/HubHorlogesPubliques.tsx` | Tablettes, rendu compact et données publiques |
| `src/modules/remote/logic/segmentDesHorloges.ts` | Charge publique filtrée ; transporter les nouveaux réglages sans perdre le filtre |
| `src/modules/remote/hooks/useNexusSynchronizer.ts` | Première synchronisation et mises à jour |
| `src/modules/session/hooks/useHubSync.ts` | Réception Hub et exposition des valeurs |

### Nouveaux éléments proposés

- `src/modules/clock/instruments/` : types, registre des formes, résolution des profils, composant de rendu partagé et dessins par famille.
- `src/modules/clock/instruments/profilsDesPilotes.ts` : catalogue initial des 24 profils et variantes Torg, validé statiquement.
- `src/modules/clock/instruments/migrationDesInstruments.ts` : lecture des trois thèmes historiques et des quatre formes de jauge, sans écrasement.
- Un contrat proposé `ConfigurationVisuelleInstrument` : `version`, `formeId`, `profilId`, `varianteId?`, `animation` (`auto/reduite/aucune`). Paramètres de valeur/durée conservés dans le métier existant, jamais dupliqués dans ce contrat.
- La présentation complète/compacte/projection est une propriété du contexte d'écran, pas une valeur synchronisée de l'instrument.
- Une suggestion facultative du pilote pourra référencer un profil connu. Son emplacement exact dans le contrat du pilote sera choisi après lecture du type et des contrôles Forge pendant T1 ; ne pas ajouter maintenant une clé arbitraire aux archives.
- Résolution (décision du 07/12) : choix explicite de l'instrument → famille du jeu actif → repli historique/neutre. Un profil inconnu ne bloque jamais l'ouverture. La famille d'un jeu vit dans le catalogue de l'application, rangée par jeu : ni le pilote ni la campagne ne la portent.
- Le catalogue livré avec l'application permet de couvrir les pilotes sans imposer leur réimport. Une modification ultérieure d'archives suit les scripts de chaque jeu et se livre dans `Export Dirvers/corriges/`.

### Qui lit, qui écrit

Le meneur reste propriétaire des valeurs et réglages persistés ; les commandes distantes existantes conservent leurs contrôles de droits. Les dessins ne mutent aucun magasin. Les clients reçoivent les réglages publics résolus et animent localement ; ils ne décrémentent pas de leur propre autorité. Première connexion, changement en direct et reconnexion utilisent le même contrat public.

T1 doit tracer et nommer les chemins exacts de sauvegarde de campagne, export/import `.gmos`, remise à zéro et changement de campagne : leur couverture par la seule persistance Zustand n'est pas présumée. Les réglages de campagne doivent voyager avec la campagne ; une préférence locale de réduction des animations reste locale. Aucun sélecteur de profil ne doit faire fuiter le libellé ou les données d'un instrument privé.

## 5. Critères d'acceptation

| Critère | Vérification attendue |
| --- | --- |
| C1 | Les 24 profils sont reconnus, les variantes Torg sélectionnables, inconnu/absent revient au neutre ; test du catalogue |
| C2 | Heure, minuteur et jauge utilisent uniquement les formes compatibles ; test de résolution et écran |
| C3 | Changer de forme/habillage conserve valeur, durée, marche/pause, rappels, visibilité et sens ; tests métier |
| C4 | Début, milieu et fin du sablier/clepsydre sont cohérents, y compris durée nulle ; aucune valeur négative ou géométrie invalide ; tests |
| C5 | Une jauge montante alerte vers le plein, une jauge descendante vers le vide ; les dessins ne changent pas ces règles ; tests existants et nouveaux rendus |
| C6 | Heure et progression sont identiques dans les trois surfaces ; pause, remise à zéro, changement de forme et reconnexion éprouvés en Electron/Hub |
| C7 | Instruments privés absents du transport et des écrans joueurs, y compris reconnexion ; contrôles de droits inchangés ; tests de charge publique |
| C8 | Anciennes sauvegardes lisibles sans redessin imposé, y compris un `mode: 'timer'` enregistré ; nouveaux réglages conservés après rechargement ; la sauvegarde complète et l'export `.gmos` ne perdent rien de ce qu'ils portent aujourd'hui (le voyage de Clock-OS avec la campagne est hors champ, § 0) ; essais de migration |
| C9 | Horloge de Rêve de Dragon conserve douze heures nommées et calendrier ; cadrans solaires/roues ne supposent pas 24 heures ; tests calendaires |
| C10 | Trois présentations lisibles sans découpe à 360 px, tablette 768×1024/1024×768 et Hub 1920×1080 ; captures, lecture à distance par David |
| C11 | Animation réduite respectée, valeur disponible sous forme textuelle, commandes clavier et tactiles ; danger identifiable sans couleur seule ; tests et revue visuelle |
| C12 | Le minuteur continue hors de Clock-OS ; une arrivée à zéro ne multiplie pas la sonnerie avec les écrans ; tests existants et parcours |
| C13 | Fonctionnement hors connexion, sans ressource graphique distante obligatoire ; essai réseau désactivé sur profil jetable |
| C14 | Budget proposé : 12 jauges et un minuteur publics pendant 10 minutes ; pas d'augmentation continue des boucles d'animation après montages/démontages. Mesurer la fluidité sur une tablette réelle et comparer à l'existant ; cible 30 images/s pour les mouvements continus, sans en faire dépendre la justesse de l'heure |
| C15 | Chaque famille (§ 3 bis) a une planche complète/compacte/projection relue, peinte avec les jetons de deux thèmes différents ; cinq prototypes représentatifs approuvés visuellement par David avant généralisation |
| C16 | L'horloge, le minuteur et les jauges publiques s'affichent ensemble chez le meneur, sur la tablette et dans le Player Hub, chacun avec sa visibilité ; masquer l'un ne masque pas les autres ; tests du transport et parcours |

## 6. Réalisation par lots

Chaque tâche applicative nécessite le feu vert de réalisation et la vérification « GM-OS tourne-t-il ? » avant d'écrire dans `src/` ou `electron/`. Aucune installation ni lancement de service n'est autorisé par cette seule note.

- [x] **T1 · Cartographier les données et verrouiller les contrats.** *Fait le 07/12 (§ 0).* Tracer persistance/export/import, droits, identifiants de pilotes et tous les lecteurs, y compris afficheur de table/Ulanzi et compte rendu. Choisir le champ de suggestion de pilote et la stratégie de migration. C1, C7, C8, C12. Livrable documentaire avant code.
- [x] **T2 · Préparer les écrans et planches.** *Fait le 07/12 : captures de départ (`e2e/capturesDeClockOs.spec.ts`), treize planches Stitch en deux tours ([2026-12-07-clock-os-prompts-stitch.md](2026-12-07-clock-os-prompts-stitch.md)) : les cinq prototypes, l'alarme des cinq familles, Mécanique moderne (COC), Astrolabe (Rêve de Dragon) et Neutre. David : « Garder » pour chacune, puis « Oui je garde » ; les défauts relevés se corrigent à l'intégration.* Captures de départ ; prompt Stitch ancré dans les composants existants, choix de l'instrument et aperçu. Planches Alien, Crimes, RuneQuest, Dune et Star Trek dans les trois présentations ; David choisit le dessin avant l'interface. C10, C15. Pas de modification applicative.
- [x] **T3 · Poser le contrat et le registre de rendu.** *Fait le 07/12 (David : « Oui je garde, gm os est fermé »).* **Horloge et minuteur séparés** : `ClockMode` n'a plus `'timer'` ; `isClockProjected` remplacé par `horlogeVueParLesJoueurs` et `minuteurVuParLesJoueurs` ; chaque jauge ne suit plus que son `vueParLesJoueurs` ; `ClockVisualizer` prend `affichage: 'heure' | 'minuteur'`. Reprise des réglages enregistrés : `migrerLHorloge` (`src/modules/clock/logic/migrationDeLHorloge.ts`, `persist` en version 1), qui ne révèle rien de ce qui était caché. Lecteurs mis à jour : `ClockDashboard` (trois modes, l'heure et le minuteur côte à côte, un bouton « montrer aux joueurs » pour chacun), `HubHorlogesPubliques`, `HubClockWidgets`, `HubDirect`, `TabletHub`, `PlayerHub`, `useHubSync`, le transport (`segmentDesHorloges`, `lectureDuHub`, `donneesDuHub`, `CrossWindowEventService`) et l'afficheur (`librairie`, `ecranDeTable`, `TableauDeBordUlanzi`, `useBattementUlanzi`, `heureDuMonde`). Le contrat des familles : `src/modules/clock/instruments/familles.ts` (huit familles, `resoudreLInstrument` : choix → jeu → neutre avec thème historique ; une valeur inconnue est ignorée). **Vérifié** : `npx tsc -b`, eslint des fichiers touchés, vitest ciblé 110 fichiers / 1 210 essais puis les nouveaux (`migrationDeLHorloge.test.ts`, `familles.test.ts`, `horlogesPubliques.test.tsx`, `segmentDesHorloges.test.ts`), `npm run build` puis e2e `clockOs`, `tabletteDirectT4` (cacher l'horloge et le minuteur laisse la jauge vue), `ecranDeTable`, `tabletteJ1T4`, `tabletteJ2T4`, `tabletteJoueursT0`, `capturesDeClockOs` : 111 réussis ; captures relues. **Limites connues** : les valeurs du minuteur voyagent même quand il est caché (les remettre à zéro dans le segment les ferait renvoyer au meneur par la fenêtre du Player Hub) ; en thème cyberpunk, les chiffres du minuteur sont minuscules (défaut antérieur, vu sur la capture du 07/12, à reprendre en T5) ; le choix d'une famille par le meneur n'est pas encore un champ du magasin (T8), C3 se vérifie donc avec lui. Types proposés, résolution, profil neutre, repli historique ; **séparer l'horloge et le minuteur** (`mode` scindé, visibilité propre au minuteur), avec tous les lecteurs de la cartographie du § 0 ; tests C1–C3, C16. Touche `src/`.
- [x] **T4 · Migrer et conserver les réglages.** *Fait le 07/12 (David : « fait T4 et T5 », GM-OS fermé).* Le choix du meneur devient un champ du magasin : `instruments: { horloge, minuteur }` (`FamillesChoisies`, `null` = automatique), action `choisirLaFamille`, enregistré par `persist` (`gm-os-clock-storage`, **version 2**). `migrerLHorloge` reprend une version 0 (T3) puis passe toujours `instruments` à `famillesLisibles` : une famille inconnue ou une forme ancienne redevient « automatique », rien n'est imposé ; `onRehydrateStorage` fait la même toilette. **Export et sauvegarde** : la sauvegarde de séance (`SessionService`) ne porte que `clock.timestamp` et le recharge par `setState` partiel — le choix n'y est pas et n'est donc ni perdu ni écrasé ; le voyage de Clock-OS avec la campagne reste hors champ (§ 0). Rien dans `electron/`. **Vérifié** : `migrationDeLHorloge.test.ts` (cas v2), `dessins.test.tsx` (C3 : choisir une famille ne change ni l'heure, ni le minuteur et sa marche, ni les visibilités, ni les jauges, ni le thème).
- [x] **T5 · Livrer les familles numériques et à aiguilles.** *Fait le 07/12, côté meneur.* Quatre familles dessinées en SVG et Tailwind, aux couleurs **des jetons du thème actif** (`src/modules/clock/instruments/dessins/`) : **Terminal** (chiffres à segments, lunette double, balayage ; décompte sur barre de dix cases), **Console** (le coude et le bandeau des modules Star Trek, sans la marque ; pastilles), **Mécanique moderne** (cadran à aiguilles calculées et heure en chiffres ; anneau gradué qui tient dans son panneau), **Gousset** (montre à chiffres romains, petite trotteuse ; chronographe). Les « rouleaux » de l'énoncé ne sont pas une famille du § 3 bis : non faits. Calculs communs dans `instruments/lectures.ts` : aiguilles exactes, cadran de `heuresParTour` heures (jamais 24 d'office, C9), alarme dans le dernier dixième (dix secondes au moins). **Alarme sans la couleur seule** (C11) : icône ⚠ « Alarme » sur le coin et contour en tirets (`CadreDAlarme`). Chaque valeur reste lisible en texte (`role="timer"`, chiffres à segments doublés d'un texte `sr-only`). Le sélecteur « Instrument » de Clock-OS (« Automatique — celui du jeu : … » et les huit familles) pose les deux instruments ; le choix horloge / minuteur séparé et l'aperçu restent à T8. Solaire, Sablier et Astrolabe gardent le rendu historique (« dessin à venir ») jusqu'à T6 ; **les tablettes et le Player Hub gardent leur rendu compact actuel jusqu'à T9**. **Vérifié** : `npx tsc -b`, eslint, `lectures.test.ts`, `familleDuJeu.test.ts`, `dessins.test.tsx` (les quatre familles : heure, date, minuteur, durée, alarme ; angle de l'aiguille des heures à 21:42:17), suite complète 1 075 fichiers / 12 402 essais, `npm run build` puis e2e `clockOs`, `capturesDeClockOs` (34 réussis) ; captures des quatre familles au calme et en alarme relues — trois défauts vus et corrigés : chiffres du gousset minuscules (la règle `.font-mono` d'`index.css` fixe `1em` et l'emporte sur `text-5xl` posé sur le même élément), icône d'alarme cachée par la barre du coude, décompte du gousset trop petit une fois réduit. **À essayer par David.**
- [x] **T6 · Livrer les formes exotiques.** *Fait le 07/12 (David : « Commit continue t5 et t6 », GM-OS fermé).* `src/modules/clock/instruments/dessins/` : **Solaire** (`Solaire.tsx` : disque de bronze rayonnant, chiffres du cadran, l'ombre du gnomon pointe l'heure ; minuteur en **clepsydre**, l'eau est le temps qui reste et goutte tant qu'il marche), **Sablier** (`Sablier.tsx` : l'heure en chiffres au cœur d'anneaux gravés, arc des minutes et astre des heures ; minuteur en sablier, sable du haut = temps restant, filet quand il marche), **Astrolabe** (`Astrolabe.tsx` : roue d'un secteur par heure, `roueDesHeures` calcule ensemble le secteur allumé et l'alidade — défaut de la planche corrigé ; noms sans article, en deux lignes au besoin, à l'endroit en haut comme en bas ; minuteur en sablier). **Rêve de Dragon** : douze heures nommées de 120 minutes sur la roue (C9) ; David, 07/12 : « Dans la roue de Rêve de Dragon est-ce que tu peux utiliser les vrais symboles que tu peux trouver dans le livre de base ? » — les douze symboles **relevés en vectoriel dans le livre** (2.3.1, p. 78, PDF 79), `instruments/symboles/heuresDraconiques.ts`, posés seulement si le calendrier porte les douze heures draconiques dans l'ordre (`symbolesDesHeures`) ; celui de l'heure en cours est allumé et répété à côté de son nom. **Disque des aspects** (David, 08/12 : « Est-ce tu peux rajouter les lignes indicatives de la roue de Rêve de Dragon, regarde le livre », puis « Regarde le fichier de la roue draconique .pdf » — `Roue draconique imprimable.pdf`, dossier Rêve de Dragon du NAS ; règle au livre p. 155) : comme le disque de carton, un +4 posé sur une heure, un trait épais vers le −4 opposé, deux traits vers les +2 (120°), deux tirets vers les −2 (90°), une pastille chiffrée à chaque bout ; `aspectsDuDisque` (`lectures.ts`) donne les mêmes valeurs que `ajustementAstral` du Voyageur, essayé sur les 144 cas. Où poser le +4 — David : « Un choix, l'heure en cours d'office » : `disqueDesAspects` dans `useClockStore` (`'heure'`, une heure de 0 à 11, `'aucun'` ; `persist` en **version 3**, un réglage abîmé revient à l'heure en cours) et le sélecteur « Disque des aspects (+4) » de Clock-OS, montré seulement pour l'astrolabe en mode Fantastique sur les heures draconiques. Pas de clepsydre pour l'Astrolabe (§ 3 bis : sablier). **Fin de T5** : minuteur cyberpunk du neutre, chiffres rendus à leur taille (même cause que le gousset, § 1 bis du registre). **Vérifié** : `npx tsc -b`, eslint, `lectures.test.ts` (roue, noms coupés), `dessins.test.tsx` (sept familles ; aiguille exacte pour cinq ; secteur et alidade d'accord ; symboles ; sable et eau à 1, ½, 0 ; durée nulle), suite complète 12 429 essais, `npm run build`, e2e `clockOs` + `capturesDeClockOs` 35 réussis ; captures relues (roue d'abord débordante puis tenue dans le panneau, chemins des noms d'abord peints : corrigés). **À essayer par David.**
- [x] **T7 · Harmoniser les jauges.** *Fait le 08/12 (David : « Ok c’est bien fait t7 t8 », GM-OS fermé).* Deux formes s'ajoutent (`formesDeJauge.ts`) : le **réservoir** (`niveauDuReservoir`, borné ; une graduation par segment ; silhouette selon la famille, `jaugesDesFamilles.ts` : la **jarre** du solaire — correction de David sur la planche RuneQuest —, la **colonne** du sablier, la fiole ailleurs) et les **secteurs** (`partsDuDisque` : une part par segment, le disque entier pour un seul). `NarrativeClock` prend la `famille` : une famille dessinée parle avec les jetons du thème, le neutre garde la palette historique ; **dès l'urgence, un triangle ⚠ au coin de chaque forme** (`data-alerte`, C11), au calme et à la tension rien. Gravités, sens et gestes inchangés (`sensDeLaJauge.ts`). Les tablettes et le Player Hub dessinent déjà les deux formes, à leur palette historique, jusqu'à T9. **Vérifié** : `formesDeJauge.test.ts` (niveau borné, graduations, silhouettes dans leur boîte, parts, entrées absurdes), `jaugeSansForme.test.tsx` (six formes distinctes ; le rouge du plein se lit dans la forme, signe exclu ; le signe suit le sens, C5 ; la famille change la palette, pas la valeur), captures `meneur-jauges-*` relues. C3–C5, C11. Touche `src/`.
- [x] **T8 · Installer le choix dans Clock-OS.** *Fait le 08/12, même demande.* La liste unique est remplacée par **deux galeries**, l'horloge et le minuteur chacun (`GalerieDesInstruments.tsx`) : « Automatique » (la famille du jeu, nommée) et les huit familles, **chacune avec son aperçu** — figé à 10:10:30 et à mi-course, mesuré puis réduit à sa tuile, hors du battement (C14). « Automatique » est l'adoption de la suggestion du pilote ; rien ne bascule seul. **Compatibilité** : un calendrier aux heures nommées sous une autre famille que l'Astrolabe affiche une note et « Prendre l'Astrolabe », jamais posé d'office (§ 1). **Formes de jauge suggérées** par la famille (`JAUGES_SUGGEREES`, d'après le catalogue du § 3) marquées d'un point dans le choix de la forme, à la création comme sur la carte ; une jauge existante garde la sienne. **Pas fait** : les variantes Torg (T12, facultative, sur demande de David). **Vérifié** : `galerieDesInstruments.test.tsx` (neuf tuiles, la famille du jeu dite, choix et retour à l'automatique, horloge et minuteur indépendants, formes suggérées marquées sans être choisies), e2e `capturesDeClockOs` « galerie des instruments et heures nommées » (la note, « Prendre l'Astrolabe » allume la roue), captures `meneur-galerie-horloge` et `meneur-galerie-minuteur` relues — aperçus d'abord coupés par une réduction fixe, mesurés depuis. C1–C3, C10, C11. Touche `src/`.
- [x] **T9 · Propager aux tablettes et Player Hub.** *Fait le 08/12 (David : « Fait t9 t10 », GM-OS fermé).* **Ce qui voyage** : le choix du meneur **tel qu'il est** (`instruments`, `null` = automatique), la famille du jeu (`familleDeLaCampagne`, nouveau champ du magasin, non enregistré, posé par le `Shell` du meneur depuis le corpus ; Clock-OS la lit aussi, une seule source) et le disque des aspects — par le segment des tablettes (`segmentDesHorloges`), la synchronisation entre fenêtres (`CrossWindowEventService`) et le contrôle à la réception (`lectureDuHub` : famille inconnue ou disque hors de la roue refusés). On n'envoie **pas** la famille résolue : la fenêtre du Player Hub la renverrait au meneur à la place de « automatique ». **Chaque écran résout** comme le meneur (`useHubSync` → `resoudreLInstrument`). **Vues** : la tablette (`HubHorlogesPubliques`) et le Player Hub (`HubClockWidgets`) dessinent la famille, **le même dessin réduit à sa place** (`AjusteALaPlace` : mesuré, réduit, jamais agrandi, suit la rotation) plutôt qu'un second dessin compact par famille ; les jauges prennent la famille (couleurs, réservoir) ; hors paysage, l'horloge dessinée prend toute la largeur. Le neutre garde le rendu compact d'avant. Visibilités et jauges secrètes inchangées (C7, C16). **Limite connue** (§ 1 bis) : une tablette distante ne reçoit pas les calendriers, son mode fantastique lit l'horodatage — la roue de l'astrolabe y porte les chiffres, pas les heures nommées ; le Player Hub d'Electron, qui partage l'enregistrement du meneur, les a. **Vérifié** : `segmentDesHorloges.test.ts` (aller-retour des trois champs, refus d'une famille inconnue), `horlogesPubliques.test.tsx` (la tablette et le Hub dessinent la famille ; sans famille, le rendu d'avant), e2e `planchesDesFamilles` (la tablette reçoit la famille par le transport, rien ne déborde à 360 px), `clockOs`, `capturesDeClockOs`, `tabletteDirectT4`, `tabletteJ1T4`, `tabletteJoueursT0` (captures hors du dépôt). C6, C7, C10–C12, C16. Touche `src/`.
- [x] **T10 · La table jeu → famille** (remplace les trois lots de profils, décision du 07/12). *Table faite avec T5 (`instruments/familleDuJeu.ts`, 22 jeux) ; planches faites le 08/12 (David : « Fait t9 t10 »).* **Une planche par famille** (`e2e/planchesDesFamilles.spec.ts`) : complète (Clock-OS), compacte (tablette portrait) et projection (Player Hub 1920 × 1080), **deux thèmes de jeu** chacune, lus dans leur `theme.css` par l'extracteur de GM-OS — Terminal : Alien, Blade Runner ; Console : Star Trek, Traveller ; Mécanique moderne : COC, Vampire ; Gousset : Crimes, Cthulhu Hack ; Solaire : RuneQuest, Barbarians ; Sablier : Dune, Symbaroum ; Astrolabe : Rêve de Dragon, Nephilim ; Neutre : moderne, cyberpunk. La famille vient du jeu, sans choix du meneur, et passe à la tablette par le transport. Planches relues, rangées dans `stitch/horloge/planches-des-familles/` avec la tablette à 360 px. **Reste** : la relecture de David (C15). C1, C10, C15. Touche `src/` (deux repères de capture).
- [x] **T11 · (fondue dans T10.)** *Rien à faire : David, 08/12, « Commencé t11 et t12 » ; la tâche avait été fondue dans T10 par la décision du 07/12.*
- [x] **T12 · Variantes de Torg par Cosm.** *Fait le 08/12 (David : « Commencé t11 et t12 », GM-OS fermé).* `instruments/variantesDeTorg.ts` : chaque Cosm renvoie à une **famille déjà dessinée**, d'après la direction du § 3 — Terre Prime et Tharkold : mécanique moderne ; Aysle : sablier ; Empire du Nil et Orrorsh : gousset ; Cyberpapauté et Pan-Pacifica : terminal ; Terre Vivante : solaire. Pas de neuvième dessin. Quand le jeu de la campagne est Torg (`jeuDeLaCampagne`, posé par le `Shell` avec la famille, ni enregistré ni envoyé), chaque galerie — horloge, minuteur — porte une rangée « Variantes de Torg, par Cosm » : un clic pose la famille **pour cet instrument seulement**, jamais d'office ; deux Cosms d'une même famille s'allument ensemble. **Vérifié** : `galerieDesInstruments.test.tsx` (huit Cosms sur des familles existantes, Terre Prime = la famille du jeu, Torg reconnu sous ses graphies, le clic ne règle que l'instrument, absentes hors Torg), e2e `capturesDeClockOs` « variantes de Torg par Cosm » (Aysle pose le sablier sur l'horloge, le minuteur reste automatique), capture `meneur-torg-aysle` relue. **À trancher par David** : le rattachement de chaque Cosm (proposé ici, modifiable dans un seul fichier). C1. Touche `src/`.
- [x] **T13 · Mesurer.** Animations réduites, hors ligne, charge et endurance sur PC et sur une vraie tablette (PixiJS retiré du plan le 07/12, § 2). C11, C13, C14. Aucune installation.
      *Fait sur PC le 08/12 (GM-OS fermé) ; la vraie tablette reste à David.* (`e2e/mesuresDeClockOs.spec.ts`, instance jetable : meneur, tablette 820 × 1180 et Player Hub dans Edge) : **C13 hors ligne** — toute requête hors de la machine refusée avant le chargement de la tablette et du Hub ; les huit familles se dessinent, douze jauges sur la tablette, rien ne déborde ; les seules sorties tentées sont les polices Google (`index.html`, `src/index.css`) et l'image de fond `lh3.googleusercontent.com` d'`index.css`, sans effet sur les instruments (repli `monospace`/`sans-serif`) ; **C11 mouvement réduit** — premier passage : le chiffre d'une jauge au bout pulsait, les deux-points du neutre clignotaient (meneur et Player Hub ; la tablette les coupait déjà) ; corrigé : les douze animations sans fin de `ClockVisualizer.tsx` et `NarrativeClock.tsx` passent en `motion-safe:` (le triangle ⚠ et la couleur restent), `minuteurAuRepos.test.tsx` suit ; second passage : 0 animation sans fin sous mouvement réduit (83 sans la préférence) ; **C14 endurance** — douze jauges publiques et un minuteur en marche, astrolabe et sablier, 10 minutes, chaque minute un démontage et remontage sur les trois écrans : 60 images/s partout ; nœuds stables (meneur 1 323 → 1 326, tablette 507, Hub 403), animations 4/4/3 (meneur 5 en fin), aucune minuterie ajoutée par les remontages ; tas après ramasse-miettes stable chez le meneur (29,4 Mo) et au Hub (12,2 → 12,3), **la tablette monte de 14,0 à 15,3 Mo** en dix minutes, lentement (à surveiller sur la vraie tablette) ; le minuteur a couru juste (3 600 → 3 002 s). **Vérifié** : vitest `src/modules/clock` + `src/components/hub` (38 fichiers, 569 essais), `npx tsc -b`, eslint, `npm run build`, e2e `mesuresDeClockOs` (10,6 min, réussi).
- [x] **Retouche · L'astrolabe.** **Astrolabe redessiné, le 08/12** (David, sur la galerie : « l'astrolab ne ressemble pas vraiment à un astrolab » ; « Les deux » — horloge et minuteur ; « Planche Stitch d'abord » ; planche `stitch/horloge/astrolabe-2026-12-08.png`, projet `2480353911491932198`, gardée « avec ces corrections » ; GM-OS fermé). `dessins/Astrolabe.tsx` : l'horloge garde sa roue, ses noms, les symboles et le disque des aspects, et gagne le **trône et l'anneau** de suspension, le **limbe gradué**, le **tympan** (almucantarats, horizon, méridienne) et l'**araignée** (anneau, écliptique excentrée, barres, six branches à pointes de flamme) qui tourne avec l'heure ; l'alidade traverse la roue ; sur la roue de Rêve de Dragon le disque des aspects tient la place de l'araignée. **Nouveau minuteur** `MinuteurAstrolabe` (il reprenait le sablier, § 3 bis) : le limbe porte la durée, 0 en haut, dans le sens des aiguilles (`graduationsDuMinuteur`, `lectures.ts` : au plus douze repères, en minutes dès deux minutes — défaut de la planche corrigé) ; le reste en arc épais jusqu'à l'alidade, rouge en alarme. **Vérifié** : `lectures.test.ts` (graduations), `dessins.test.tsx` (suspension, limbe, tympan, araignée à l'angle de l'heure ; disque à la place de l'araignée ; minuteur : arc, alidade, repères, bornes, alarme), vitest `src/modules/clock` + `src/components/hub` (38 fichiers, 581 essais), `npx tsc -b`, eslint, `npm run build`, e2e `capturesDeClockOs` et `planchesDesFamilles` (21 réussis, une capture d'abord expirée au démarrage puis réussie seule) ; captures relues, planche de la famille et captures du manuel remplacées. Poussé le 08/12 (`fbcda47f`, `030a7edd`). **Essayé par David le 08/12 : « ça marche bien ».**
- [x] **Retouche · La Fire.** **Retouches après l'essai sur la Fire, le 08/12** (David : « l'écran de table n'affiche pas bien le player hub affiche bien et la tablette Joueur affiche un cadre en plus vide » ; « fais les trois », GM-OS fermé). **1 · Direct sans projection** : la zone « Projection du meneur » (`HubDirect.tsx`, vide mais affichée depuis le 06/10, `b3b8e9df`) ne paraît plus qu'avec une image ou une fiche ; les horloges prennent alors la largeur. **2 · Alarme rognée** : `AjusteALaPlace` mesure le dessin avec une marge (`p-4`) ; le contour en tirets et le ⚠ de `CadreDAlarme` débordaient de la boîte qui cache ce qui dépasse. **3 · L'Écran de table** n'avait jamais reçu les instruments (T9 ne couvrait que la tablette et le Player Hub) : le poste résout l'horloge et le minuteur comme `useHubSync` (`dessinsDepuisLHorloge`, `useDiffusionDeLEcranDeTable.ts`), les tuiles `temps` et `compte-a-rebours` portent la famille (le neutre ne voyage pas), et la Fire dessine l'instrument agrandi à sa tuile (`AjusteALaPlace remplir`, jusqu'à ×3 ; `lectureDeLHeureDeLEcran`), trotteuse à la seconde. **Vérifié** : vitest `EcranDeTable`, `src/modules/ulanzi`, `src/components/hub`, `src/modules/clock` (essais neufs : tuiles et lecture, dessin sur l'écran), `npx tsc -b`, eslint, `npm run build`, e2e `tabletteDirectT4` (adapté : pas de cadre sans projection) et `ecranDeTable` (5 réussis) ; captures relues (terminal d'Alien sur l'écran, alarme entière). **Essayé par David sur la Fire le 08/12 : « ça marche sur la fire ».**
- [x] **Retouche · Les jauges de l'Écran de table.** **Les horloges de tension sur l'Écran de table, le 08/12** (David, sur la Fire : « l'horloge de tension ne suit pas les jauges » ; « Oui, la forme », GM-OS fermé). Chaque jauge y était dessinée en chiffres et en segments, quelle que soit sa forme : `horlogesPourLEcran` porte désormais la forme (l'anneau par défaut, comme Clock-OS ; l'Ulanzi ne la reçoit pas), la tuile `jauge` d'une horloge reçoit `dessin` (forme, famille de l'horloge, couleur propre) et la Fire la dessine avec `NarrativeClock`, agrandie à sa tuile ; le compte n'est plus répété dans l'en-tête, le halo n'est plus coupé (`overflow-visible`). Les réserves gardent chiffres et barre. **Vérifié** : vitest `EcranDeTable`, `src/modules/ulanzi`, `src/modules/clock`, `src/components/hub` (52 fichiers, 781 essais), `npx tsc -b`, eslint, `npm run build`, e2e `ecranDeTable` ; captures relues. **Essayé par David sur la Fire le 08/12 : « ça marche sur la fire ».**
- [x] **Retouche · Les jauges de la tablette.** **Les jauges de la tablette sur leur ligne, le 08/12** (David, sur la Fire : « les tablette joueurs a un petit problème d'affichage » ; GM-OS fermé). Sans projection, une seule grille rangeait l'horloge, le minuteur et chaque jauge : une jauge de 48 px s'étirait à la hauteur de l'astrolabe, la suivante tombait seule sur la ligne d'après. `HubHorlogesPubliques.tsx` : les instruments ont leur ligne (`data-instruments-publics`), les jauges la leur (`data-jauges-publiques`, cases égales rangées selon la largeur ; colonne inchangée en paysage avec projection), dessinées à 72 px. **Vérifié** : vitest `src/components/hub` + `src/modules/clock` (582), `npx tsc -b`, eslint, `npm run build`, e2e `tabletteDirectT4` (4 tailles) ; captures relues. **Essayé par David sur la Fire le 08/12 : « ça marche sur la fire ».**
- [x] **T14 · Recette et documentation.** *(ma part faite, voir dessous ; parcours de David fait : **Clos le 08/12** (David : « 1. ok 2. ok 3. j'approuve les planche et les associations de Torgs », en réponse au reste annoncé : le parcours à trois écrans, la fluidité sur la Fire, les planches et les Cosms). T14 cochée, C14 et C15 acceptés par David ; ses essais sur la Fire le même soir (« ça marche bien », « ça marche sur la fire ») ont donné les trois retouches ci-dessus. **Reste hors chantier** : la ligne Clock-OS de la synthèse des pilotes (`2026-10-20-ameliorations-tous-les-pilotes.md`, tenu par un autre agent ce jour-là) ; le calendrier qui ne voyage pas aux tablettes ni à l'Écran de table (§ 1 bis : la roue de Rêve de Dragon y porte des chiffres).)* Parcours à trois surfaces, migrations et ressources hors ligne ; captures relues, manuel Clock-OS et pages des jeux effectivement concernées, synthèse et registre coordonnés. C1–C15 ; essais physiques et appréciation esthétique par David distincts des tests automatisés.
      *Ma part, documentation, faite le 08/12 (David : « ok commit, pousse et commence T13 et T14 »).* **Manuel Clock-OS** (`User Guides/36-Clock-OS-horloges-et-jauges.md`) : section « Les instruments » (galeries, huit familles et leurs jeux, couleurs du thème, choix gardé, rien ne bascule seul, heures nommées et « Prendre l'Astrolabe », roue et disque des aspects, limite des tablettes distantes, variantes de Torg), deux captures (`captures/module-horloge-galerie.png`, `module-horloge-torg.png`) ; corrigé ce que T3 avait rendu faux : trois modes et le minuteur à côté, l'horloge, le minuteur et chaque jauge montrés chacun (« Où part une jauge » et le dépannage décrivaient encore l'interrupteur général) ; six formes de jauge, formes suggérées, triangle d'alerte, alarme du minuteur. **Pages concernées** : `61-Tablette-des-joueurs.md` (l'interrupteur unique, faux depuis le 07/12 ; la tablette dessine l'instrument), `54-Jeu-Reves-de-Dragons.md` (la roue, les symboles, le disque), `54-Jeu-Torg.md` (les variantes ; le cosm de la scène ne les change pas), `53-Les-jeux-et-leurs-mecaniques.md` (« Instrument de Clock-OS », d'après le jeu, aucun champ du pilote), `02-GM-OS-en-bref.md`. **Synthèse des pilotes non touchée** : `2026-10-20-ameliorations-tous-les-pilotes.md` porte des changements qui ne sont pas les miens (un seul écrivain par fichier) ; aucun pilote n'a changé, la ligne y viendra quand le fichier sera libre. **Reste à David** : le parcours à trois surfaces (meneur, une vraie tablette, Player Hub), la relecture des planches (C15) et le rattachement des Cosms.

### Commandes et essais

- Tests ciblés avec `npx vitest run --maxWorkers=4` sur le registre de profils, migration, géométrie, composants, `segmentDesHorloges` et réception Hub.
- Conserver les tests de sens, rappels, minuteur au repos, gel, cadrans compacts et calendrier ; ajouter les cas qui changent réellement.
- `npx tsc -b`, lint des fichiers touchés, puis suite complète une fois les lots intégrés.
- Étendre `e2e/clockOs.spec.ts` et `e2e/calendrierReveDeDragon.spec.ts` ; capturer les trois surfaces avec données fictives et profil jetable. Sauvegarder la documentation avant les parcours qui régénèrent les captures.
- Planches : heure, pause, milieu et fin de durée ; jauge montante/descendante calme, alerte et épuisée ; animation réduite ; noms longs ; profils inconnus.
- Les essais physiques tablette, la lisibilité à distance et l'approbation artistique ne sont jamais déduits d'un test Playwright.

## 7. Risques, décisions et suivi

**Acquis de David :** flexibilité des formes, habillages adaptés aux pilotes et exploitation sur tablettes/Player Hub. **Propositions à confirmer avant réalisation :** planches, configurations artistiques, choix individuel prioritaire sur le pilote, périmètre à un minuteur actuel et solaire stylisé. Ces propositions ne sont pas des décisions déjà prises par David.

Points à vérifier pendant T1 : fenêtres secondaires en lecture seule et garde `ecritureReserveeAuMJ`, deux ports Vite/SyncServer, réglages d'apparence tablette, i18n, tailles atelier/table et racine à 85 %, registre des surcouches pour le sélecteur, remise à zéro entre campagnes. Les valeurs d'alerte communes doivent rester reconnaissables malgré les palettes.

Les thèmes de jeu existants restent la source de leurs palettes et ressources ; ce chantier dessine les instruments dans l'application, il ne reconstruit pas les paquets `theme.css` à leur place. Les éléments nativement rendus en texte sur Ulanzi gardent leur fonctionnement ; aucune promesse de dessin SVG sur cet afficheur.

**Relecture de cohérence (07/12) :** C1–C16 sont couverts par T1–T14 ; les 24 jeux sont rangés en familles (§ 3 bis) par T10. Aucun code ni pilote modifié ; aucune dépendance installée. Les chemins exacts d'export/import et le champ facultatif du pilote restent à établir par T1 avant un plan de modification définitif. Aucun chantier d'astronomie ou de nouvelles règles de jeu ajouté.

### Entrée du registre à reporter après coordination

Titre : **Clock-OS — instruments visuels et profils des 24 pilotes**. État : **cadré, réalisation non commencée ; choix des planches à valider**. Premier geste : **T1, puis T2 ; aucun code avant feu vert**. Lien : ce document. Une section et une ligne de la vue d'ensemble seront attribuées au moment de l'inscription, sans réserver de numéro susceptible d'être pris par l'autre agent.

À la livraison, mettre aussi à jour la synthèse des pilotes et les registres détaillés pour les configurations réellement intégrées, en distinguant livré, vérifié automatiquement et essayé par David. Aucune validation humaine du futur rendu n'est annoncée ici.
