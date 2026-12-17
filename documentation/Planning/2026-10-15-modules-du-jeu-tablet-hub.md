---
title: "Tablet Hub — un emplacement commun pour les modules du jeu"
date: 2026-10-15
type: chantier
jeux: []
modules: ["Tablettes", "Modules-du-jeu"]
---
# Tablet Hub — un emplacement commun pour les modules du jeu

**15/10/2026 — orientation demandée par David ; contrat v1 formalisé,
outils locaux et deux tranches intégrées livrés.** G2 raccorde MU/TH/UR aux accès
par personnage, au transport privé et aux sauvegardes. Essai matériel à faire.

David : *« je voudrais avoir un placeholder générique sur Tablet Hub ou je
pourrais mettre des modules spécifiques par jeu/drivers par exemple MU\TH\UR
sur Alien ou la gestion de Table des Terre Médiane pour Rêve de Dragon, etc... »*

Cette précision remplace la proposition d'une entrée réservée à Alien et
d'un contrat générique reporté à plus tard dans le premier plan. L'emplacement
commun est demandé. David approuve ensuite la formalisation du standard :
*« ok vas-y »*. Le [contrat v1](../Architecture/Contrat-des-modules-du-jeu.md)
fait désormais référence pour le raccordement. Les libellés d'écran et les
lots d'intégration ci-dessous restent des propositions.

## 1 · Un emplacement stable : « Modules du jeu »

Le Tablet Hub possède une entrée **Modules du jeu**. Elle ouvre un espace
commun contenant les cartes des modules accessibles au personnage courant.
Le choix d'une carte affiche le module dans cet espace, avec un retour à la
liste et la navigation habituelle du Hub toujours accessible.

| Pilote de la campagne | Exemples de modules |
| --- | --- |
| Alien | MU/TH/UR 6000 ; détecteur de mouvement |
| Rêve de Dragon | Table des Terres Médianes, selon l'exemple de David |
| Autre jeu | Les modules déclarés par son pilote et disponibles dans GM-OS |

Les deux modules Alien sont branchés à cet emplacement depuis G2/A3.
Le comportement de la Table des Terres Médianes reste à
définir avec David et les sources du jeu ; ce plan n'en invente pas les règles.

Proposition pour rendre le placeholder visible : l'entrée reste présente
même sans module ouvert. La page affiche alors **Aucun module ouvert par le
meneur**. Elle ne révèle ni noms ni paramètres de modules réservés au MJ.
Lorsqu'un module est ouvert, sa carte apparaît sans nouvelle connexion.
Une pastille indique les nouveautés ; l'ouverture par le MJ ne vole pas
la page que le joueur est en train de consulter.

## 2 · Le pilote propose, le MJ ouvre

Le cockpit offre le même espace **Modules du jeu**, avec la liste déclarée
par le pilote actif. Pour chaque module disponible, le MJ peut :

- préparer les paramètres propres à la campagne et ouvrir son pupitre ;
- autoriser l'accès à tous les personnages ou à une sélection ;
- retirer l'accès sans supprimer la préparation ;
- voir les destinataires actuels et arrêter les effets du module.

Les modules démarrent avec leurs accès de table fermés. Une commande commune
**Fermer tous les modules aux joueurs** retire ces accès et arrête leurs
effets. Fermer seulement le pupitre MJ conserve les modules ouverts.

Chaque module garde ses gestes spécifiques : démarrer le radar, répondre
au nom de Maman, ou manipuler une future table de jeu. Le cadre commun
gère l'accès, la navigation et le cycle de vie ; son bouton d'autorisation
ne déclenche pas à lui seul un effet ou une action de règle.

## 3 · Contrat v1 : déclaration, implémentation, instance

Le [contrat de référence](../Architecture/Contrat-des-modules-du-jeu.md)
précise les formats, fonctions du moteur, vues, autorisations, messages,
sauvegardes et critères de conformité. Les
[outils locaux](../../outils/modules-du-jeu/README.md) fournissent le contrôle
statique du manifeste et un moteur d'exemple avec huit essais au vert.
Le champ du pilote, le catalogue de métadonnées et son éditeur sont désormais intégrés.
L’hôte exécutable et le registre des moteurs/vues sont livrés avec G2.
**Suite du 15/10 :** l'[adaptateur MU/TH/UR](../../outils/alien/modules/muthur/README.md)
est désormais livré avec manifeste, moteur et vues React isolées. Les vues
de l'hôte générique et le branchement au Hub sont maintenant livrés. Le module
MU/TH/UR se prépare et s’ouvre depuis le cockpit.

### Déclaration dans le pilote

Le champ facultatif `GameDriver.modulesDuJeu` porte une liste de références
vers les modules du catalogue. Format accepté par le code :

```json
{
  "modulesDuJeu": [
    { "id": "alien-muthur", "libelle": "MU/TH/UR 6000" },
    { "id": "alien-detecteur", "libelle": "Détecteur de mouvement" }
  ]
}
```

La Forge, l'éditeur, les contrôles et l'export/import doivent conserver cette
liste. L'éditeur propose les modules du registre compatibles avec le jeu,
sans demander au MJ de taper leurs identifiants. Une référence inconnue
est signalée au MJ comme indisponible et ne crée pas une carte vide joueur.

Le pilote résolu fait foi, y compris quand son identifiant est `custom-…`.
La compatibilité utilise l'identité commune du corpus, pas le titre affiché.
Pour les pilotes Alien déjà importés, prévoir une compatibilité transitoire :
si `modulesDuJeu` est absent et le corpus résolu est Alien, proposer les deux
modules ; une liste explicitement vide signifie aucun module. Aucun accès
joueur n'est accordé par ce repli. Les autres pilotes existants restent valides.

### Implémentation dans un registre commun

Chaque module enregistré fournit : identité, jeux compatibles, vue joueur,
pupitre MJ, validation des paramètres et commandes, filtre de l'état selon
le lecteur, version de sauvegarde, migrations et arrêt de ses effets.

Le Hub ne contient qu'un hôte générique : il lit les cartes et monte la vue
du module sélectionné depuis ce registre. Ajouter un module implique son
implémentation et son enregistrement, puis sa déclaration dans un pilote ;
cela ne demande pas de nouvelle branche Alien ou Rêve de Dragon dans
`TabletHub.tsx`. Un même module peut être référencé par plusieurs pilotes
compatibles. Les manifestes définitifs des adaptateurs figeront leurs identifiants.

Le premier contrat référence des modules livrés avec GM-OS. Déposer une page
HTML ou une URL ne suffit donc pas à créer un module : il faut l'adapter au
contrat pour l'identité, les commandes, les vues et la sauvegarde. Le prototype
Alien est le premier candidat à cet adaptateur. L'import de modules externes
empaquetés constitue un besoin distinct à définir si David le souhaite.

### Instance privée par campagne

Le pilote déclare la disponibilité ; l'instance de campagne conserve la
préparation, les autorisations et l'état courant. Modifier un pilote ou
fermer un accès ne supprime pas les données de son instance. La suppression
définitive des données est un geste séparé et explicite du MJ.

Le stockage est indexé par campagne et module. Un module peut y avoir des
données communes, des données MJ et des données par personnage. Le filtre
du module construit la vue autorisée de chaque destinataire. Pour Alien,
les deux outils peuvent partager un moteur de campagne, tout en ayant des
accès et des vues distincts ; aucune duplication de l'état du radar.

## 4 · Transport et cycle de vie communs

Réutiliser le WebSocket du Hub et l'IPC MJ. Une commande indique le module
visé et sa charge validée ; le serveur vérifie la connexion, la campagne,
le pilote, les droits et l'action permise. Le simple droit d'ouvrir un
module ne donne pas le droit d'envoyer ses commandes de meneur.

Seul un résumé explicitement public peut voyager dans la synchronisation commune.
Les cartes autorisées et les vues privées sont acheminées par destinataire.
Ne pas ajouter les secrets au champ `Campaign`, actuellement diffusé par
`useNexusSynchronizer`. L'association appareil/personnage et sa reprise
côté serveur doivent être établies avant les premiers dialogues privés.

Chaque enveloppe porte campagne, module et révision. Une réponse arrivée
après fermeture ou changement de contexte ne rouvre pas le module. Changer
de PJ vide l'ancienne vue. Retrait d'accès, déconnexion et démontage arrêtent
sons et animations locaux ; la déconnexion interdit les nouvelles commandes
et ne les met pas en attente pour un rejeu ultérieur.

Changement de campagne, fin de séance et redémarrage ferment les accès de
table et arrêtent les effets. La préparation se conserve. Les sauvegardes
et exports/imports incluent les données versionnées des modules ; un module
absent à l'import laisse ses données conservées et indisponibles au joueur.
Le traitement d'une sauvegarde illisible ou d'une écriture échouée doit
préserver les données antérieures et signaler l'échec au MJ.

## 5 · Ordre de réalisation révisé

| Lot | Résultat | Vérification principale |
| --- | --- | --- |
| G0 — contrat | Livré : standard, validation partagée, champ du pilote, catalogue de métadonnées, édition, contrôles Forge/restauration et conservation export/import | Pilote Alien forgé, absent/vide, inconnu/incompatible, données privées refusées et aller-retour Nexus testés. Registre exécutable lié à G2. |
| G1 — emplacement | Livré : cockpit, autorisations et pupitre MJ, cartes autorisées et vues du module dans le Hub | Navigation et parcours d’ouverture/retrait éprouvés dans le banc hors ligne aux trois tailles. |
| G2 — socle de table | Livré : identité liée à la socket, secret de reprise, droits par PJ, commandes ciblées et sérialisées, état privé natif, sauvegarde de session/export de campagne | Deux PJ, commandes MJ et usurpation refusées, autre campagne, reprise, retrait et échecs d’écriture testés sans port ouvert. Réseau/matériel réel à éprouver. |
| A0/A2 — premier module | MU/TH/UR enregistré dans le moteur natif et les vues de l’hôte ; pupitre, terminaux, vidéo et son ciblé raccordés | Vrai hôte et vues dans le banc, 21 captures, commande joueur et vidéo décodée ; essai en séance à faire. |
| A3/A4 — suite Alien | Détecteur enregistré, accès indépendants, scan partagé, son local, coupure générale et manuel ; étape 4 : six E2E avec Electron et deux sessions Edge sur le vrai HTTP/WebSocket | Retrait partiel, silence/déconnexion/reprise, vidéo/Range et transfert audio, fichier privé/redémarrage/import éprouvés sur le PC. Recette fictive fournie ; essai matériel encore à faire, dossiers/file de demandes ensuite. |
| R0 — deuxième jeu | Définir le périmètre de la Table des Terres Médianes avec David | Puis livrer un module via le même contrat, sans modification spécifique de la navigation du Hub. |

**Étape 5 — livrée le 16/10.** David demande *« commit et pousse puis faire l’étape 5 -
GM-OS est fermé »*, puis *« continue »*. Étapes précédentes poussées jusqu’à `05ff9692`.
MU/TH/UR 0.4/données v3 : classement et suppression de dossiers, file privée avec traitement
ciblé des questions/piratages et migration v1/v2. Détecteur 0.2/données v2 : préréglages nommés
réservés au MJ, sauvegardés par campagne, rappel en veille. Le prototype autonome reçoit les
mêmes gestes. Le contrat commun reste v1. Voir la [reprise du 16/10](Archive/2026-10-16-etat-et-reprise.md).

Le socle commun est maintenant raccordé au vrai module MU/TH/UR. Le plan Alien
[détaille ses améliorations](2026-10-15-alien-tablet-hub.md) ; son ancien A1
est désormais couvert par G2 pour la partie commune. Les validations de code,
captures et essais réseau suivront les consignes du dépôt au développement.
