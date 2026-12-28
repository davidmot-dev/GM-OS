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

Et le 28/12/2026, sur l'import d'un paquet ([spécification](../../Planning/2026-12-28-deck-os-import-de-paquets.md), registre § 381) :
« je veux pouvoir continuer à créer des deck avec l'ancienne méthode, je voudrais que les 2 cohabite »,
et l'import va « jusqu'aux joueurs ». Un paquet par catégorie ; le texte des cartes reste au poste du
meneur ; l'export du pilote emporte les images.

Le même jour, sur le sens de tirage des tarots (§ 382) : chez les joueurs, l'image retournée et la mention
« Inversée » ; un bouton « Inverser » au poste du meneur, que la projection suit.

## La Forge de campagne — deux décisions structurelles (août 2026)

1. **On n'extrait pas les règles d'une campagne** : le pilote appartient au jeu ; une règle propre à une aventure va en fiche sous `campaignPath`, que seul l'Oracle cite.
2. **Les actes sont le second axe de découpage** : la colonne vertébrale d'abord, puis acte par acte.

Et l'ordre : la forge d'abord, le résumé plus tard — deux temporalités.

## Les sites de Karic

- **22/12/2026 — Présentations Microsoft et briefing NOC publics.** David choisit le lecteur OneDrive, fournit le code officiel du briefing NOC et demande son intégration sur « Découvrir le monde », accessible à tous et sans titre visible. Il approuve la publication par « ok publie » ; [note et livraison](../../Planning/2026-12-22-presentations-powerpoint-mondes-de-karic.md).

- **22/12/2026 — Réutiliser le favicon GM-OS.** David demande « tu peux prendre le favicon de gm-os ? », puis confirme « ok parfait » après présentation du dé turquoise. Reprendre le PNG original pour l’ensemble du site, guides et accès privés ; [réalisation et vérifications](../../Planning/2026-12-22-favicon-mondes-de-karic.md).

- **21/12/2026 — Nouvelle bannière pour Star Trek Adventures.** Pendant la préparation du sous-site avec ses références et médias, David demande « génère une nouvelle image de bannière ». Produire un panorama d’exploration original, distinct de l’illustration antérieure, et le présenter dans l’aperçu. Voir [note et provenance](../../Planning/2026-12-21-sous-site-star-trek.md).

- **21/12/2026 — Karic Sites JDR construit désormais sur Cloudflare.** David demande « adapte le plugin Karic Sites JDR pour construire les sous-site sur Cloudflare ». Faire de Cloudflare Workers Static Assets le parcours par défaut, en réutilisant le site existant et ses accès privés ; conserver WordPress pour une demande explicite. Voir [note et livraison du plugin](../../Planning/2026-12-21-migration-sites-cloudflare.md).

- **21/12/2026 — Domaine personnalisé acheté chez BEHostings.** David choisit `les-mondes-de-karic.be`, confirme n’avoir acheté que le domaine (aucune messagerie ou autre service) et effectue lui-même le changement de serveurs de noms. Rattacher ce nom au site Cloudflare existant en conservant les accès privés ; aucun nouvel hébergement à acheter. Voir [note et reprise](../../Planning/2026-12-21-migration-sites-cloudflare.md).

- **21/12/2026 — Illustrations des parties : employer les originaux fournis.** David demande de régénérer les visuels manquants, puis fournit l’article du Sentinel et les bandeaux Electric Dreams/Fiery Angels. Ces trois originaux remplacent les propositions générées sans retouche ; seul le fond étoilé Alien reste régénéré. Conserver l’accès par partie. Voir [note et provenance](../../Planning/2026-12-21-migration-sites-cloudflare.md).

- **21/12/2026 — Hébergement et activation des accès privés autorisés.** Après les refus automatiques, David confirme : « J’autorise l’hébergement des cinq récits privés, des quatre mots de passe existants et de la clé de session dans mon compte Cloudflare, puis l’activation des accès protégés. » Version 9 activée après vérification de l’aperçu et contrôlée en production. Voir [registre § 368](../../Planning/2026-08-23-chantiers-gares.md#368--migration-des-mondes-de-karic-vers-cloudflare--21122026).
- **21/12/2026 — Un mot de passe par partie.** Pour rétablir les cinq pages privées, David choisit « Un mot de passe par partie, comme avant ». Electric Dreams et son résumé partagent l’accès ; Anges de Feu et les deux scénarios Alien gardent chacun le leur. L’accord explicite d’hébergement et d’activation est consigné ci-dessus ; voir [note et reprise](../../Planning/2026-12-21-migration-sites-cloudflare.md).
- **21/12/2026 — Activation de la version 7 confirmée explicitement.** Après présentation de l’aperçu et du blocage automatique exigeant un nouvel accord, David répond « oui je confirme » pour publier en production les quatre cartes LAPD fournies, le retrait du logo et la nouvelle illustration Dune. Activation à 100 % effectuée et contrôlée ; voir [registre § 368](../../Planning/2026-08-23-chantiers-gares.md#368--migration-des-mondes-de-karic-vers-cloudflare--21122026).
- **21/12/2026 — Cartes LAPD fournies, logo abandonné, illustration Dune renouvelée.** David fournit les quatre cartes en images, puis demande « abandonne le logo blade runner et régénère une illustration de Dune avec un Vers des Sable ». Préserver les fichiers des cartes sans retouche, retirer le logo et son encart, utiliser le nouvel artwork Dune. Voir [note et provenance](../../Planning/2026-12-21-migration-sites-cloudflare.md).
- **21/12/2026 — Remplacer la bannière Blade Runner.** Après la recherche des originaux absents, David demande « régénère une nouvelle illustration pour la bannière de Blade Runner ». Nouveau visuel appliqué sur les deux pages qui utilisaient cette bannière ; logo et cartes de personnages inchangés. Voir [note et provenance](../../Planning/2026-12-21-migration-sites-cloudflare.md).
- **21/12/2026 — Pas d’adresse publique, ancienne page Contact retirée.** David répond « Je préfère ne pas afficher d’adresse », puis « Retirer l’ancienne page Contact pour le moment ». Ne pas réintroduire l’adresse du compte dans les pages publiques. Le formulaire pourra être étudié plus tard avec un service d’envoi ; aucun service activé ni message envoyé. Voir [registre § 368](../../Planning/2026-08-23-chantiers-gares.md#368--migration-des-mondes-de-karic-vers-cloudflare--21122026).
- **21/12/2026 — Publier la migration validée et reporter les compléments.** Après consultation de l’aperçu, David confirme « ok pour moi c'est bon, on corrigera ce qu'il manque après ». Activation de l’adresse permanente Cloudflare ; dix illustrations et accès privé aux récits reportés. Voir [registre § 368](../../Planning/2026-08-23-chantiers-gares.md#368--migration-des-mondes-de-karic-vers-cloudflare--21122026).
- **21/12/2026 — Préparer la migration Cloudflare.** Après connexion du MCP officiel, David confirme « ok vas-y », puis « continue ». Préparer une version consultable des contenus publics et conserver hors publication les récits protégés ; voir [registre § 368](../../Planning/2026-08-23-chantiers-gares.md#368--migration-des-mondes-de-karic-vers-cloudflare--21122026) et [note de migration](../../Planning/2026-12-21-migration-sites-cloudflare.md).

- **21/12/2026 — Intégrer les retours de présentation au plugin Karic Sites JDR.** David : « prend note de toutes ces remarques et adapte le plugin en conséquence ». Les espacements du portail et la complétude de Tablette Player deviennent des règles et des vérifications du générateur. Voir [note et publication 0.2.1](../../Planning/2026-12-21-sous-site-star-trek.md).

- **21/12/2026 — Nouvelle bannière Delta Green.** Après avoir demandé le sous-site, David précise « génère une nouvelle bannière ». Une illustration panoramique originale remplace le choix de l’ancienne image du jeu dans la proposition ; [note et provenance](../../Planning/2026-12-21-sous-site-delta-green.md).

- **26/12/2026 — Nouvelle image et publication du sous-site Traveller.** David : « crée une nouvelle image pour traveller », puis « ok c'est bon » après les aperçus et la question de publication. Bannière originale dans la proposition validée, intégration et publication Cloudflare autorisées. [Note et preuves](../../Planning/2026-12-26-karic-sites-traveller.md).

- **26/12/2026 — Nouvelle bannière et publication Pénombre.** Pendant la préparation du sous-site, David demande « refais la bannière », puis valide les aperçus pour publication : « ok c'est bon ». Il demande de poursuivre le 27/12 après l'interruption du contrôle automatique. Illustration originale créée, ancienne bannière GM-OS conservée ; publication Cloudflare effectuée et vérifiée le 27/12. [Note et provenance](../../Planning/2026-12-26-karic-sites-penombre.md).

- **27/12/2026 — Refaire la bannière et publier Vampire.** David fournit vidéo, podcast et références avec Karic Sites JDR, puis demande « Refais la bannière de Vampire dans le style du jeu ». Après les aperçus et la question de publication, il confirme « ok c’est bon ». Illustration originale d’horreur personnelle urbaine, ancienne bannière conservée ; publication Cloudflare version 21 effectuée et vérifiée. [Note et provenance](../../Planning/2026-12-27-karic-sites-vampire.md).

- **27/12/2026 — Nouvelle bannière et publication Maléfices.** David fournit vidéo, podcast et références avec Karic Sites JDR et demande de refaire la bannière. Après les aperçus et la question de publication, il confirme « ok c’est bon ». Illustration originale Belle Époque entre science et spiritisme, ancienne bannière conservée ; publication Cloudflare version 22 effectuée et vérifiée. [Note et provenance](../../Planning/2026-12-27-karic-sites-malefices.md).

- **27/12/2026 — Nouvelle bannière et publication Pendragon.** David fournit vidéo, podcast et références avec Karic Sites JDR et demande de refaire la bannière. Après les aperçus et la question de publication, il confirme « ok c’est bon ». Illustration originale de serment arthurien, honneur et lignée, ancienne bannière conservée ; publication Cloudflare version 23 effectuée et vérifiée. [Note et provenance](../../Planning/2026-12-27-karic-sites-pendragon.md).

- **27/12/2026 — Nouvelle bannière Torg Eternity.** David fournit vidéo et podcast avec Karic Sites JDR et demande « Refais la bannière de Torg dans le sytle du jeu ». Après les aperçus et la question de publication, David répond « ok c’est bon ». Illustration originale, ancien asset GM-OS conservé ; sous-site publié et vérifié en version24. Le chemin Pendragon de la demande est rapproché du dossier Torg contenant les médias correspondants. [Note et provenance](../../Planning/2026-12-27-karic-sites-torg.md).

- **28/12/2026 — Étendre le lecteur NOC aux autres sous-sites.** David : « je voudrais faire la même chose pour tous les autres sous-sites », puis fournit 23 codes d’intégration OneDrive. Modèle NOC, public, sans titre supplémentaire, plein écran et nouvel onglet, couleurs de chaque jeu. Après la galerie et l’aperçu commun, David confirme « ok c’est bon » pour la publication groupée. Version25 publiée et vérifiée. [Note et preuves](../../Planning/2026-12-28-karic-presentations-tous-les-univers.md).

Related: [accueil du cerveau](../00-Accueil.md) · [les leçons](../Lecons/INDEX.md) · [registre](../../Planning/2026-08-23-chantiers-gares.md)
