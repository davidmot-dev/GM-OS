---
title: "Présentations PowerPoint sur Les Mondes de Karic — briefing NOC"
date: 2026-12-22
type: chantier
jeux: ["NOC"]
modules: []
---

# Présentations PowerPoint sur Les Mondes de Karic — briefing NOC

David souhaite afficher des présentations PowerPoint dans certaines pages du site et choisit **le lecteur Microsoft intégré via OneDrive**. Il fournit, le 22/12/2026, le code d’intégration officiel obtenu par PowerPoint pour le web (*Fichier → Partager → Incorporer*) et ses choix : `Briefing_Opérationnel_NOC.pptx`, compte OneDrive **personnel**, page **`/jeux-de-role/noc/decouvrir-le-monde/`**, **tous les visiteurs**, **pas de titre**. Le lien d’intégration étant anonyme, la présentation est accessible indépendamment du site : convenu pour une page publique.

## Publication — version 18 active

Après l’accord « ok publie » de David, Codex publie la préparation existante **sans reconstruction** par le MCP Cloudflare : version `b2bbd46f-3311-4a1a-99e6-74f571521fe7`, déploiement `00cce55f-32ef-4a13-a4af-8bab2e194052` à 100 %, relu par le MCP. Seuls les deux assets prévus sont envoyés (7 353 et 14 951 octets). Les quatre modules correspondent exactement à la version 17 téléchargée ; empreinte du Worker identique, onze bindings et cinq préfixes conservés, neuf secrets hérités sans initialisation.

Aperçu puis **https://les-mondes-de-karic.be** : 257 ressources identiques au manifeste, cinq récits/quatre images privés conformes, contrôles d’accès maintenus. Lecteur PowerPoint essayé avec Chromium à 1280 et 390 px : 12 diapositives, parcours 1 → 2 → 1, barre visible, plein écran et sortie, lien nouvel onglet et absence de débordement. Captures des blocs ordinateur/mobile inspectées ; Safari réel reste non essayé. [Preuve Cloudflare](../../output/sites/cloudflare/migration/publication-presentations-cloudflare.json), [essai navigateur publié](../../output/sites/cloudflare/migration/verification-presentations-navigateur-les-mondes-de-karic.be.json).

Le premier essai navigateur de l’aperçu signalait trois erreurs Audiomack/CMP comme erreurs de la page. Comparaison des piles sur la version 17 encore active : mêmes erreurs préexistantes, provenant des scripts externes Audiomack et InMobi. Le vérificateur les consigne désormais séparément, comme celles du lecteur Microsoft ; une pile citant aussi notre origine reste bloquante. Les deux profils passent ensuite avec zéro erreur du site ; les erreurs internes des lecteurs restent visibles dans les rapports. Aucun asset changé pour ce diagnostic. [Rapport initial conservé](../../output/sites/cloudflare/migration/verification-presentations-navigateur-apercu-initial.json), [origines comparées](../../output/sites/cloudflare/migration/diagnostic-origines-erreurs-presentations.json).

## Préparation conservée — version 18

- **Déclaration** : [`presentations.json`](../../output/sites/cloudflare/migration/presentations.json) — page, repère de placement, adresse du lecteur (`1drv.ms`, `wdAr` 1,777), titre accessible, palette reprise de la carte « Vidéo » de la même page (`#15262c`, `#34444a`, ambre `#d6a461`).
- **Générateur** : [`presentations-site.mjs`](../../output/sites/cloudflare/migration/presentations-site.mjs), appelé par `construire.mjs` après le favicon ; il insère le bloc entre deux commentaires repères, **juste avant le bloc « Voir et écouter »**, sans réécrire le reste de la page. Une reconstruction le repose ; il refuse une page réservée, un lecteur hors OneDrive ou une présentation non publique. `verifier.mjs` refuse une présentation déclarée absente de sa page.
- **Bloc** : cadre à la hauteur de la diapositive plus la barre du lecteur (24 px), 240 px au moins sous 760 px ; bouton **Plein écran** (Fullscreen API sur le cadre, affiché seulement si le navigateur le permet) et lien **Ouvrir dans un nouvel onglet** (le lecteur seul, en grand — la voie de Safari sur iPhone). Le bouton du lecteur Microsoft n’est pas un plein écran : il ouvre une nouvelle fenêtre.
- **Styles** : ajoutés à la fin de `site.css`, règles existantes intactes.

## Vérifications

- Base : la sortie locale était **identique aux 263 fichiers envoyés en version 17** avant toute modification ; rapports et sources de la version 17 sauvegardés dans `historique/version-17/`.
- [Comparaison avec la version 17](../../output/sites/cloudflare/migration/verification-presentations.json) : après reconstruction complète, **seuls deux fichiers changent** — la page NOC (identique octet pour octet une fois le bloc retiré) et `site.css` (seulement complétée). Pages privées, `robots.txt`, `_headers` et les 261 autres fichiers inchangés ; injection idempotente.
- [Contrôle statique](../../output/sites/cloudflare/migration/verification.json) : aucun lien ni ancrage manquant, 41 scripts valides (le script du bouton compris), aucun corps privé exposé, présentation présente.
- [Essai navigateur sur l’aperçu local](../../output/sites/cloudflare/migration/verification-presentations-navigateur-apercu-local.json), Chromium de Playwright en français, sans serveur : lecteur chargé à 1280 px et en iPhone 13 émulé (390 px) ; « DIAPOSITIVE 1 SUR 12 », suivante → 2, précédente → 1 ; barre visible ; plein écran puis sortie ; lien vers un nouvel onglet ; aucun débordement ; aucune erreur de la page. Trois erreurs internes au lecteur Microsoft (`ViewPreview`, `appChrome`, un fragment de leur CDN) sont consignées à part : elles n’empêchent ni l’affichage ni la navigation. [Captures](../../output/sites/cloudflare/migration/controles-visuels/presentations/).
- Microsoft autorise l’affichage du lecteur dans n’importe quel site (pas de `frame-ancestors` sur la page finale) ; ses commandes suivent la langue du navigateur.

## Ce qui n’est pas fait, et pourquoi

- **Publication terminée par Codex avec le MCP Cloudflare**, après la passation de Claude Code et l’accord de David. Les trois contrôles demandés sont concluants dans l’aperçu puis sur le .be ; voir la publication ci-dessus. Aucun nouveau partage ou changement de permission OneDrive.
- **Safari réel sur iPhone** non essayé : l’émulation reste Chromium. Le lien vers un nouvel onglet est la voie prévue si le bouton n’apparaît pas.
- **Téléchargement** : le menu du lecteur propose « Télécharger une copie » et « Imprimer au format PDF » ; un visiteur peut donc récupérer le `.pptx`. Réglage côté OneDrive, non modifié ; signalé à David.
- Aucune permission OneDrive changée, aucun Git d’écriture, paquet installé ni service local démarré ; `src/` et `electron/` non touchés.

[Préparation et reprise](../../output/sites/cloudflare/migration/README.md) · [livraison](../../output/sites/cloudflare/migration/livraison-presentations.json) · [migration](2026-12-21-migration-sites-cloudflare.md) · [registre §372](2026-08-23-chantiers-gares.md#372--noc-en-diaporama-sur-les-mondes-de-karic--lecteur-powerpoint-onedrive--22122026)
