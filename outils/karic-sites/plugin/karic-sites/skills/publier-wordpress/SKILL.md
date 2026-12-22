---
name: publier-wordpress
description: "Construire, modifier ou publier un site JDR dans WordPress avec des blocs natifs, des modèles par univers et une sauvegarde permettant le retour."
---

Parcours historique, uniquement si WordPress est explicitement la cible. Pour les Mondes de Karic migrés, utiliser [publier-cloudflare](../publier-cloudflare/SKILL.md). Ne pas créer de nouvelles pages dans l’ancien WordPress pour ajouter un univers au site Cloudflare.

# Publier dans WordPress

Lire les [connexions](../../references/connexions.md) et la [méthode WordPress](../../references/wordpress.md), puis les guides WordPress courants et le skill de blocs lorsqu’ils sont disponibles.

1. Établir le site cible et le périmètre autorisé : texte, section, média, modèle, maquette, brouillon ou publication. Lire la page en contexte d’édition, son statut, son parent et son modèle. Sauvegarder contenu brut, modèle et révision pertinente avant la modification.
2. Préparer les blocs et médias. Utiliser uniquement des blocs enregistrés et des IDs réellement retournés. Conserver l’édition native ; ne pas dépendre de scripts ou de CSS filtrés par l’offre utilisée.
3. Pour une modification de section, relire la liste des sections et transmettre les tokens de modification et d’identité exigés. Préserver tous les blocs hors périmètre. Pour un modèle existant, utiliser son hash de contenu lorsque disponible.
4. Pour une refonte complète autorisée, préparer un modèle propre à l’accueil ou au jeu, puis affecter modèle et contenu en une écriture quand possible. Un fond de jeu inclut en-tête, contenu, pied et menu mobile. Éviter de changer la présentation des autres univers.
5. Centraliser la navigation et ne montrer que des destinations réelles. Ne pas placer dans le menu les pages de démonstration vides.
6. Conserver le statut de publication sauf demande contraire. Après une validation finale déjà convenue dans la session, poursuivre l’intégration autorisée sans demander une validation identique.
7. Relire le contenu et les avertissements. Vérifier le site public avec `verifier-et-maintenir` et mettre à jour le générateur local, notamment après un nouveau titre ou une illustration remplacée.
8. Livrer le lien public et le lien d’édition, les changements réellement faits, les statuts et les limites. Garder le chemin de sauvegarde et la marche de retour.
