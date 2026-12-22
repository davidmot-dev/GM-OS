---
title: "Récupération locale des pages WordPress et diagnostic de suspension"
date: 2026-12-20
type: chantier
jeux: []
modules: []
---

# Récupération locale des pages WordPress

Le 21/12, David demande l’ajout du MCP Cloudflare officiel. Le serveur `cloudflare`, URL `https://mcp.cloudflare.com/mcp`, est ajouté à la configuration globale Codex et relu. **OAuth réussi** : Codex confirme `Successfully logged in.`, commande terminée avec code 0. Après rechargement de l’extension confirmé par David, les outils natifs sont disponibles ; `whoami` et `GET /accounts` réussissent et confirment un seul compte accessible. Après « ok vas-y » puis « continue », une version de prévisualisation est créée : voir [migration Cloudflare](2026-12-21-migration-sites-cloudflare.md). [Trace de connexion](../../output/sites/cloudflare/connexion-mcp.json). Aucune mise en production ni bascule de domaine.

David demande : « est-ce que tu peux récupérer les page ? et dis-moi en quoi j'ai contrevenu à une règles d'utilisation ? ». L’état fait foi au [registre § 367](2026-08-23-chantiers-gares.md#367--récupération-locale-des-pages-wordpress--20122026).

- **Complément fourni ensuite par David :** [export officiel et instructions](../../output/sites/export-wordpress-20261220/README.md), [comparaison avec les copies locales](../../output/sites/export-wordpress-20261220/rapport-comparaison.json). Le XML contient les **79 pages**, dont les six contenus auparavant manquants, 143 notices de médias, 21 modèles, deux parties de modèle, le menu et les styles globaux. Les 73 pages précédentes sont toutes présentes ; 58 corps identiques et 15 différents en ignorant les fins de ligne. Aucune variante écrasée. Le XML original est conservé sans modification et sa copie vérifiée par SHA256. Les médias binaires restent à rapprocher des copies existantes ou à récupérer ; aucune importation ni publication effectuée. L’archive ZIP ci-dessous reste celle de la première récupération, sans ce complément.

- [Catalogue local des 73 pages](../../output/sites/recuperation-20261220/index.html).
- [Archive ZIP](../../output/sites/recuperation-20261220.zip) ; [instructions et limites](../../output/sites/recuperation-20261220/README.md).
- [Rapport de récupération](../../output/sites/recuperation-20261220/rapport.json), [inventaire des sources](../../output/sites/recuperation-20261220/inventaire-fichiers.json), [diagnostic de suspension](../../output/sites/recuperation-20261220/DIAGNOSTIC-SUSPENSION.md).
- [Vérification finale de l’archive](../../output/sites/recuperation-20261220-verification.json) : 2 774 fichiers incluant les documents et aperçus générés, tous comparés par SHA256 aux fichiers locaux ; ZIP de 186 039 334 octets, empreinte `2ceefee45d0033d515192945fdff29ef1cfcfcd1326d5ae3fa1195997de0e2c9`.

Les copies locales ont fourni 73 pages, 13 éléments de présentation et 2 507 fichiers conservés, dont 142 ressources supplémentaires explicitement référencées dans le dépôt. Empreintes des copies vérifiées. Les aperçus simplifiés rétablissent 265 liens internes et 65 références d’images ; 98 références d’images restent distantes. Un WXR reconstruit contient 73 pages, toutes en brouillon. Son XML et le nombre d’éléments sont vérifiés ; aucune importation sur un autre serveur n’a été effectuée. L’archive contient des pages auparavant protégées : elle doit rester privée.

Ce n’est pas un export officiel complet : celui-ci est refusé par le connecteur sur le site suspendu. Six autres identifiants n’ont que leurs métadonnées (anciennes pages 2 à 5 et brouillons 54/462). Les commentaires, réglages serveur et contenus jamais sauvegardés ne sont pas garantis. Les variantes originales sont conservées dans `sources/`.

Le compte WordPress confirme la suspension du site 132097419, sans grief précis. Ni les courriels récents WordPress/Automattic recherchés, ni les notifications accessibles ne donnent de motif. Une demande de diagnostic en lecture seule à l’assistant du support échoue sans réponse ; aucune contestation humaine n’est envoyée. La documentation officielle reconnaît des suspensions erronées et propose un examen humain. Aucune règle particulière ne peut être imputée à David avec ces éléments. Il faut l’avis du tableau de bord ou une réponse de WordPress pour connaître le contenu et la règle concernés.

Aucun nouvel hébergement créé, aucune remise en ligne effectuée, aucun Git d’écriture dans GM-OS.

## Courrier demandé par David

David autorise ensuite : « peux-tu leur écrire en mon nom ? ». Le support connecté ne confirme aucune transmission (refus lié au site suspendu, puis `support_workflow_failed`). L’adresse `help@wordpress.com` est vérifiée sur la page officielle [Automattic Inc.](https://wordpress.com/support/automattic-inc/), relue le 17/12/2026. L’envoi par Gmail est refusé par le contrôle automatique, qui réclame une autorisation du destinataire exact. Un brouillon Gmail est créé ; son texte et ses identifiants sont dans le [compte rendu du courrier](../../output/sites/demande-support-wordpress-20261220.json). **David confirme ensuite : « je l'ai envoyé ».** Envoi manuel déclaré par David, non vérifié dans Gmail par l’agent. Attendre la réponse de WordPress ; ne pas renvoyer le brouillon ni créer de doublon.

## Question sur les liens YouTube de tiers

David demande si un lien vers une vidéo qui ne lui appartient pas constitue un motif de suspension. Les [conditions Automattic du 09/11/2026, § 7](https://automattic.com/tos/) interdisent les atteintes aux droits intellectuels, sans imposer que chaque vidéo liée appartienne au propriétaire du site. La [documentation YouTube de WordPress.com](https://wordpress.com/support/wordpress-editor/blocks/youtube-block/) prévoit explicitement les liens et lecteurs intégrés ; le [dépannage des intégrations](https://wordpress.com/support/troubleshooting-embed-links-and-shortcodes/) autorise un lien classique même lorsque le propriétaire désactive l’intégration. Le seul fait de renvoyer vers la vidéo d’un tiers ne constitue donc pas, en soi, une violation de ces règles. Cela ne garantit pas la licéité du contenu précis ; aucun motif de suspension lié à une vidéo n’a été communiqué dans ce dossier.
