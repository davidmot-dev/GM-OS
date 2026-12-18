---
title: Les décisions de David
date: 2026-12-17
tags: [cerveau, decision]
---

# ⚖️ Les décisions de David

Ce que David a tranché, avec sa date et l'endroit où la décision est écrite. **Une décision
écrite ici ne se rouvre pas sans lui** : c'est ce qui empêche un agent de refaire un débat clos.
La source fait foi en cas d'écart ; les décisions sur le produit les plus récentes sont aussi au
§ 5 de la [passation](../../Planning/2026-10-04-passation-claude-codex.md).

> [!NOTE]
> Une décision nouvelle s'écrit **d'abord** dans le registre, avec les mots de David et sa date
> (skill [clore-la-session](../../../.claude/skills/clore-la-session/SKILL.md)), puis une ligne ici.

## Le travail des agents

| Date | Décision | Où c'est écrit |
| --- | --- | --- |
| 31/08/2026 | Ne jamais annoncer un reste sans avoir ouvert le registre et vérifié dans le code. | [Méthode](../Lecons/Methode.md) |
| 20/10/2026 | La synthèse des pilotes est un document vivant, actualisé à chaque amélioration et à chaque nouveau pilote. | [AGENTS.md](../../../AGENTS.md) |
| 13 et 20/10/2026 | Un pilote touché met à jour le manuel des jeux (53 et sa page 54). | [skill clore-la-session](../../../.claude/skills/clore-la-session/SKILL.md) |
| 22/10/2026 | La branche de travail est `production` ; `feature/tablet-hub-pwa` est gelée ; pas de branche par chantier. | [AGENTS.md](../../../AGENTS.md) |
| 28/10/2026 | Les procédures qui reviennent sont des listes à cocher dans `.claude/skills/`. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 186 |
| 01/11/2026 | Une campagne de recette est **une** campagne complète (10 à 15 séances), dans un seul `.gmos`, ateliers intégrés. | [skill campagne-de-recette](../../../.claude/skills/campagne-de-recette/SKILL.md) |
| 02/11/2026 | Tout écran neuf se dessine d'abord dans Stitch, depuis un prompt écrit à partir du code. | [Interface et Stitch](../Lecons/Interface-et-Stitch.md) |
| 04/11/2026 | Les pilotes à réimporter se livrent dans `Export Dirvers/corriges/`, avec un lien vers `AGENTS.md`. | [AGENTS.md](../../../AGENTS.md) |
| 04/12/2026 | `output/` sort du dépôt. | [Git et push](../Lecons/Git-et-push.md) |
| 14/12/2026 | Tout pilote, ou tout module qui change la tablette, met à jour la page du jeu dans les guides des joueurs. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 354 |
| 16/12/2026 | Le nettoyage archive hors du dépôt et ne jette rien. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 357 |
| 16/12/2026 | BRP SRD est un système de référence : pas de personnage de démonstration. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 355 |
| 17/12/2026 | Le cerveau Obsidian s'ouvre sur la racine du dépôt ; `documentation/Cerveau/Notes-de-David/` est à David, les agents n'y écrivent pas. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 358 |
| 17/12/2026 | Étape 4, option C : **les en-têtes des notes décrivent, le registre seul dit l'état.** Un en-tête porte `title`, `date`, `type`, `jeux`, `modules`, jamais un statut ; les tableaux d'Obsidian se tirent de là. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 358, `scripts/cerveau/en-tetes-des-notes.mjs` |
| 18/12/2026 | `docs/Reference` : on ne commite que les **renommages** (« Renommages seuls »). Les 60 nouveaux médias et livres restent hors du dépôt, listés un par un dans `docs/Reference/.gitignore`. `Export Dirvers/` reste hors du dépôt (« Non, hors du dépôt »). | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 357 (suite du 18/12) |
| 18/12/2026 | Le cerveau se tient par une liste écrite et par un contrôle : `node scripts/cerveau/en-tetes-des-notes.mjs` vérifie les en-têtes **et** les liens du cerveau (index, note du jour, pages, tableaux, sections citées). David : « complète les règles, le script et répare les oublis ». Le push le refuse depuis le même jour (« Oui, ajoute le contrôle du cerveau à la validation ») : étape 0 de `scripts/validate.ps1`. | [passation](../../Planning/2026-10-04-passation-claude-codex.md) § 7, « Tenir le cerveau » |

## Les données et les essais

| Date | Décision | Où c'est écrit |
| --- | --- | --- |
| 28/08/2026 | « Tous les garde-fous » : la sauvegarde automatique n'exécute aucune commande git. | `electron/sauvegardeAutomatique.ts` (en-tête) |
| 12/09/2026 | Pas d'environnement de staging permanent : une instance jetable (`npm run repetition`) et de la donnée gelée. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 43 |
| 18/12/2026 | Les essais Electron se lancent depuis leur profil jetable (`cwd: profil` dans `e2e/lancerGmOs.ts`), pas depuis la racine du dépôt. David : « lance Electron depuis le profil jetable ». | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 1 bis (16/12) |

## Le produit

| Date | Décision | Où c'est écrit |
| --- | --- | --- |
| 03/10/2026 | Fiche HTML : la dernière écriture gagne entre GM-OS et la fiche. | passation § 5 |
| 03/10/2026 | Un modèle d'IA pour préparer, un autre pour jouer ; la contrainte de 20 lignes ne vaut que pour celui de séance. | passation § 5 |
| 03/10/2026 | Refonte : thèmes de base indépendants de l'habillage du jeu ; personnalités adoptées ; grammaire commune `GabaritDeModule` ; la garde des couleurs brutes couvre tout `src/`. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 76 |
| 04/10/2026 | Les tablettes suivent le thème du PC ; matériel hétéroclite ; maquettes Stitch ; joueurs d'abord. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 123 |
| — | Le thème d'un jeu : on extrait des jetons, on n'injecte jamais sa CSS ; « le jeu gagne, la main surcharge » ; les thèmes viennent de *RPG Theme Builder*. | [Cahier des charges d'un thème](../../Architecture/Cahier-des-charges-theme-de-jeu.md) |
| 06/11/2026 | GM-OS garde le **chemin** du livre, jamais une copie ; le registre est `docs/systems/<jeu>/livres.json`. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 220 |
| 21/11/2026 | Le socle commun BRP : corpus relu, pilote abandonné. | [registre](../../Planning/2026-08-23-chantiers-gares.md) § 269 |

## La Trame — sept décisions (août 2026)

Écrites lors du parcours réel de la trame (17/08) ; la septième le 20/08. Voir le
[guide de la Trame](../../User%20Guides/11-Trame-actes-et-scenes.md).

1. **Une liste de passages, pas deux dates** : une scène reprise garde son premier passage.
2. **Une séance qui s'arrête suspend ses scènes**, elle ne les termine pas ; la séance suivante les relance.
3. **Achever un acte termine toutes ses scènes**, jouées ou non ; une scène close sans passage est barrée et grisée.
4. **Cloner n'est pas rouvrir** ; le clone est numéroté.
5. **L'ambiance se lance à la main**, jamais à l'ouverture de la scène ; le moment est une parenthèse.
6. **Un meneur ne joue pas deux combats à la fois, il alterne** : le plateau se gare sous sa scène, carte et pions compris.
7. **Une scène prévue jamais jouée devient annulée quand la campagne se termine**, pas avant : la trame est un plan glissant tant que la campagne vit.

Et le 25/09 ([registre](../../Planning/2026-08-23-chantiers-gares.md) § 120) : le graphe se **range** en chaîne ou en étoile selon la forme de la trame.

## Deck-OS — cinq décisions (30/08/2026)

1. **Les cartes en main sont un quatrième tas**, pas un objet d'inventaire : un paquet doit toujours pouvoir dire où sont ses cartes.
2. **Le paquet détient la vérité, la fiche l'affiche.**
3. **Les joueurs aussi tiennent des cartes.**
4. **Un don se demande** : le destinataire accepte ou refuse (les objets d'inventaire suivent le rail inverse, le meneur approuve).
5. **Les paquets sont fermés aux joueurs par défaut**, ouverts un par un.

## La Forge de campagne — deux décisions structurelles (août 2026)

1. **On n'extrait pas les règles d'une campagne** : le pilote appartient au jeu ; une règle propre à une aventure va en fiche sous `campaignPath`, que seul l'Oracle cite.
2. **Les actes sont le second axe de découpage** : la colonne vertébrale d'abord, puis acte par acte.

Et l'ordre : la forge d'abord, le résumé plus tard — deux temporalités.

Related: [accueil du cerveau](../00-Accueil.md) · [les leçons](../Lecons/INDEX.md) · [registre](../../Planning/2026-08-23-chantiers-gares.md)
