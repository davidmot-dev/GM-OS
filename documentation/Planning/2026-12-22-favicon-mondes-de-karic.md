---
title: "Favicon GM-OS pour Les Mondes de Karic"
date: 2026-12-22
type: chantier
jeux: []
modules: []
---

# Favicon GM-OS pour Les Mondes de Karic

David demande de reprendre le favicon de GM-OS puis confirme « ok parfait » après présentation du dé turquoise. Le fichier retenu est `public/tablet-hub-icon-192x192.png`, copié sans retouche ; les icônes Vite des fichiers d’entrée de l’application ne sont pas utilisées. Aucun changement dans le code de GM-OS.

Version Cloudflare **17**, `1d60934c-c7f5-4ca2-99d7-552a4cba8107`, publiée à 100 % ; déploiement `edc52a3c-6c74-4196-93a0-5f33f33fe7f3` relu par le MCP. L’icône PNG 192 × 192 porte son empreinte dans son nom pour éviter une ancienne copie en cache. Les 105 documents HTML publics, cinq récits privés et l’écran de connexion la déclarent dans leur en-tête.

Le générateur global applique désormais le favicon après copie des extensions et des guides. Le préparateur du serveur privé le pose dans le modèle de connexion. Comparaison avant/après des 110 HTML : seuls les liens favicon changent ; corps, styles et scripts conservés, injection idempotente. Sources originales des guides inchangées ; leurs copies servies reçoivent uniquement cette métadonnée. Les secrets, mots de passe et sessions sont hérités de la version précédente.

Aperçu puis production : **257 ressources sur 257 conformes**, cinq récits et quatre images privés conformes après connexion, refus anonymes et inter-parties conservés. Après propagation, les contrôles sont également concluants sur **https://les-mondes-de-karic.be**, avec résolution système et certificat HTTPS vérifié ; cette adresse devient la production de référence. Le favicon est contrôlé par empreinte, type PNG et présence dans le head de l’accueil, d’un guide et de la connexion. Le premier contrôle immédiatement après activation avait encore reçu des ressources de la version précédente ; le suivant passe sans nouvelle modification.

Pas de nouvelle recette visuelle complète dans le navigateur, dont l’hôte est indisponible ; le visuel original a été inspecté. Deux illustrations génériques anciennes et la personnalisation d’À propos/Blog restent hors de ce correctif. Aucun Git d’écriture, paquet installé ni service local démarré pour le favicon ; la branche GitHub site-web conserve son instantané antérieur.

[Livraison et preuves](../../output/sites/cloudflare/migration/livraison-favicon.json) · [générateur](../../output/sites/cloudflare/migration/favicon-site.mjs) · [contrôle local](../../output/sites/cloudflare/migration/verification-favicon.json) · [contrôle du favicon publié](../../output/sites/cloudflare/migration/verification-favicon-https.json) · [domaine](../../output/sites/cloudflare/migration/domaine-personnalise.json) · [registre §371](2026-08-23-chantiers-gares.md#371--favicon-gm-os-et-domaine-personnalise--22122026)
