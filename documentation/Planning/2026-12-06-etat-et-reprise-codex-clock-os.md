---
title: "Passation à Claude Code — Clock-OS, 06/12/2026"
date: 2026-12-06
type: note-du-jour
jeux: []
modules: ["Clock-OS"]
---
# Passation à Claude Code — Clock-OS, 06/12/2026

## Ce qui est produit

David demande : « je voudrais donner cela à Claude Code, prépare la transition vers lui ».

Le dossier de référence est [Clock-OS — instruments visuels et configurations par pilote](2026-12-05-clock-os-instruments-par-pilote.md). Il contient le périmètre, les bibliothèques proposées, les configurations des 24 pilotes, les variantes Torg, 15 critères d'acceptation et 14 tâches.

**État : étude et proposition de chantier uniquement. Aucun rendu nouveau réalisé, aucun code modifié, aucun pilote modifié, aucune dépendance installée pour ce chantier.** Aucun commit ni push demandé pour cette passation. Au contrôle du 06/12, le dossier du 05/12 est non suivi par Git ; cette note est également un nouveau fichier. Ne pas les perdre lors d'une consolidation.

Base observée à la préparation : branche de travail prescrite `production`, dernier commit lu `4cc0601a`. Relire l'état réel et les derniers commits avant toute intervention : cette référence n'est pas une consigne de retour arrière.

## Par quoi reprendre

1. Lire `AGENTS.md`, puis [la passation générale Claude/Codex](2026-10-04-passation-claude-codex.md), puis le dossier du 05/12.
2. Lire `.claude/skills/specifier-un-chantier/SKILL.md` (ou la version `.agents/skills/` disponible), puis le registre et les derniers commits. Chercher une éventuelle reprise de Clock-OS depuis cette note pour ne pas créer un doublon.
3. Faire `git status` et repérer les fichiers d'autres travaux. **Le registre `2026-08-23-chantiers-gares.md` était déjà modifié par un autre agent** lors de cette passation. Ne pas reprendre ou écraser ses changements. Coordonner son édition avant l'inscription ; aucun numéro de section ni de ligne réservé.
4. Commencer **T1** : tracer la propriété et le transport des valeurs, la persistance, le changement de campagne et l'export/import ; confirmer les identifiants de pilotes et le contrat de configuration visuelle. Compléter le dossier avec les chemins et responsabilités réellement trouvés.
5. Préparer **T2** : captures de départ, prompt Stitch et planches des cinq prototypes dans les trois présentations. Montrer les choix concrets à David avant l'interface et la généralisation des habillages.
6. Faire valider les arbitrages encore ouverts ci-dessous avant le code qui en dépend. La demande de passation n'est pas une approbation des dessins ni une autorisation d'installation.
7. Avant toute écriture dans `src/` ou `electron/`, demander à David **« GM-OS tourne-t-il ? »** et attendre sa réponse actuelle ; ne pas réutiliser une réponse ancienne de cette conversation.

## Demande et décisions à préserver

David est insatisfait du rendu actuel et veut des instruments variés : numérique Cyberpunk/SF, aiguilles modernes ou médiévales, solaire, sablier, minuteurs, jauges montantes et descendantes. Il a expressément rappelé leur exploitation sur **tablettes joueurs et Player Hub**, en plus de Clock-OS.

Il a demandé d'examiner les pilotes avant de construire. Codex a lu les 24 exports racines, leurs descriptions et identités disponibles, puis les intentions des thèmes. Le tableau du dossier est une **proposition artistique issue de cette lecture**, pas un ensemble de règles officielles ni de choix visuels approuvés par David. Les dernières archives corrigées devront être revérifiées : certaines sont plus récentes que les exports racines inspectés.

Les trois écrans doivent partager valeur, pause, progression, sens et visibilité ; seuls taille, détails et effets diffèrent. Aucune animation ne devient source de vérité métier. Les instruments privés restent privés après première connexion, mise à jour et reconnexion.

### Arbitrages non encore confirmés

- Les dessins et habillages des 24 profils, particulièrement Within dont l'identité manque dans l'export.
- Le solaire stylisé plutôt qu'une simulation astronomique.
- Le maintien initial d'un seul minuteur, correspondant au modèle actuel ; ne pas prendre ce choix proposé pour une interdiction de plusieurs minuteurs si David en demande.
- La priorité proposée : choix de l'instrument, défaut de campagne, suggestion du pilote, repli neutre/historique ; aucune migration graphique imposée.
- La compatibilité des formes avec calendriers et heures nommées ; conserver les douze heures de Rêve de Dragon.

Préparer les éléments concrets de T1/T2 avant de solliciter une approbation générale. Ne pas reposer les exigences déjà acquises sur les trois surfaces ou sur la diversité des formes.

## Choix logiciels proposés

**Socle sans nouvelle installation : React, SVG/CSS, D3 et Framer Motion.** Dans `package.json` lu le 05/12 : `d3 ^7.9.0`, `framer-motion ^12.38.0`. Réutiliser les paquets présents ; ne pas ajouter le paquet `motion` à côté. React garde le rendu, D3 sert si nécessaire à la géométrie.

PixiJS n'est qu'une option à évaluer pour beaucoup de particules ou des effets complexes, avec mesure sur tablette et repli SVG. Le sablier stylisé peut être livré en SVG sans cette dépendance. React-Clock, Konva, Rive et les composants de progress bars ne sont pas requis par le périmètre proposé.

Les cinq prototypes couvrent les familles : **Alien** (terminal), **Crimes** (gousset), **RuneQuest** (solaire/clepsydre), **Dune** (sablier impérial), **Star Trek** (console). Les variantes de Torg sont sélectionnables par instrument, sans changement automatique avec la fiction.

## Ancrages techniques à relire

- `src/store/useClockStore.ts` : modes, thème historique global, jauges, valeurs et persistance.
- `src/modules/clock/ClockDashboard.tsx`, `components/ClockVisualizer.tsx`, `components/NarrativeClock.tsx`, `components/formesDeJauge.ts` : réglages et dessins actuels.
- `src/modules/clock/logic/sensDeLaJauge.ts` : règles existantes de remplissage/épuisement et alertes.
- `src/modules/clock/useBattementDuMinuteur.ts` : battement et sonnerie hors du tableau de bord.
- `src/modules/clock/logic/formeDuCalendrier.ts` : calendrier et heures nommées.
- `src/components/hub/HubClockWidgets.tsx` : projection ; `HubHorlogesPubliques.tsx` : présentation tablette compacte.
- `src/modules/remote/logic/segmentDesHorloges.ts` : contrat public filtré ; `hooks/useNexusSynchronizer.ts` : émission ; `src/modules/session/hooks/useHubSync.ts` : réception.
- `e2e/clockOs.spec.ts`, `e2e/calendrierReveDeDragon.spec.ts` : parcours existants à conserver et étendre.

Les nouveaux chemins et types de la section 4 du dossier sont des **propositions**, pas du code existant. Les chemins exacts d'export/import ne sont pas encore tracés : ne pas annoncer qu'ils sont couverts par la seule persistance Zustand.

## Ce qu'il ne faut pas repayer

- Trois thèmes historiques seulement ne suffisent pas à couvrir les familles demandées, mais les sauvegardes qui les utilisent doivent rester lisibles et garder leur rendu tant qu'un changement n'est pas demandé.
- Ne pas déplacer le battement dans un composant graphique : quitter Clock-OS ne doit pas geler le minuteur. Les clients ne doivent pas multiplier les écritures ou les sonneries.
- L'alerte d'une jauge descendante correspond au vide, pas au plein. Réutiliser la règle centrale plutôt que recopier une condition dans chaque dessin.
- Adapter les dessins à la taille réelle, y compris racine à 85 %, texte long et orientations tablette ; ne pas seulement réduire toute une interface par un `scale` fixe.
- Forme artistique et règle du jeu sont distinctes : une fiole ne crée pas une nouvelle réserve métier. Les interdits d'un prompt d'illustration ne sont pas des contraintes sur la technologie SVG d'interface.
- Ressources locales et replis de polices : pas de dépendance à Internet en séance. Mode d'animation réduite et valeur textuelle accessibles.
- Ulanzi et compte rendu restent des lecteurs à vérifier ; un afficheur texte n'est pas tenu d'afficher les dessins SVG.
- Aucun accès aux données personnelles `%APPDATA%\gm-os-v5\` ou `C:\Projet_David\Security_Backup_GMOS\`. Profils jetables et données fictives pour les essais.
- Aucune commande Git qui écrit sans demande explicite ; pas de branche supplémentaire. Ne pas commiter `Export Dirvers/` par défaut, ne pas installer de paquet ni lancer de service réseau sans autorisation.

## Vérifications et clôture attendues

À ce stade, uniquement lectures et contrôle documentaire ; **aucun test applicatif exécuté pour cette passation**, aucun rendu approuvé. Ne pas reprendre les validations d'autres pilotes comme preuve du futur Clock-OS.

À l'implémentation : `npx vitest run --maxWorkers=4` sur les domaines changés, `npx tsc -b`, lint ciblé, parcours Electron/Hub puis suite complète au moment prévu. Sauvegarder la documentation avant les parcours régénérant des captures. Les essais physiques tablette, la lisibilité à distance et l'appréciation artistique restent à faire par David, distinctement de Playwright.

Quand l'édition du registre est coordonnée, ajouter sa section et sa ligne « cadré, réalisation non commencée », avec lien vers le dossier et cette note. Le modèle d'entrée est déjà en fin du dossier. À chaque livraison effective : actualiser manuel, synthèse des pilotes et registres concernés, en distinguant proposé, réalisé, vérifié et essayé.

## Message de démarrage à copier dans Claude Code

> Reprends le chantier Clock-OS décrit dans `documentation/Planning/2026-12-05-clock-os-instruments-par-pilote.md`. Lis d'abord `AGENTS.md`, la passation générale et `documentation/Planning/2026-12-06-etat-et-reprise-codex-clock-os.md`. Commence par T1 et T2 : cartographie des données et des sauvegardes, puis planches pour Alien, Crimes, RuneQuest, Dune et Star Trek dans Clock-OS, sur tablette et dans le Player Hub. Les configurations des 24 pilotes sont des propositions à valider visuellement. Conserve les fonctions, sauvegardes, calendriers, rappels et droits existants. Coordonne l'édition du registre, déjà modifié par un autre agent. Ne code pas les choix non validés et demande-moi si GM-OS tourne avant de modifier `src/` ou `electron/`. Aucune installation, aucun commit ni push n'est demandé à ce stade.
