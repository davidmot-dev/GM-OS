# Réalisation dans le dépôt GM-OS

## Sources et isolation

Lire les fichiers actuels, sans exécuter les anciens films par habitude :

- `e2e/lancerGmOs.ts` : instance isolée, `video`, `semence`, `preparerLeProfil`,
  `attendreLHydratation`, `ouvrirLeModule`. Les signatures peuvent évoluer : les lire.
- `e2e/clipModulesAlien.spec.ts` : gestes lents, curseur, vrai Hub, module externe ; exemple
  d'implémentation, pas modèle de campagne à recopier. Ses données sont fictives et spécifiques.
- `outils/clips/monter_clip_alien.mjs` : alternance MJ/Hub quand nécessaire. Les noms, scènes,
  timings et ressources d'Alien ne s'appliquent pas aux autres jeux.
- `outils/campagnes-de-recette/`, `output/campagnes-tests/` : générateurs et campagnes réelles.
- Catalogue des modules du jeu, manifestes, manuel 53/54 et livre du jeu : vérifier les sources
  courantes. La synthèse seule n'établit pas une prise en charge dans le moteur.

`lancerGmOs` exige un build à jour et contrôle les chemins retenus par Electron. Conserver
les protections de sauvegardes, corpus, coffre et appareils ; ne pas lancer GM-OS personnel.
Les tests `vitrine`, `vitrineDuSocle`, `campagnesEtThemes`, `profilageDesRendus` sont exclus.
Le fichier de campagne de test ne donne pas la permission de lire une sauvegarde automatique.

Préparer la semence avec les vrais imports Nexus, modèles et valeurs de naissance. Les médias
de la campagne se déposent dans le profil jetable, selon le même contrat que l'import courant.
Vérifier avant d'enregistrer : campagne active, attribution du PJ, état de Santé, ressources,
équipement, adversaire, modules et permissions. Ne pas recommencer un atelier par remplacement
de toute la campagne ; repartir d'une instance jetable ou restaurer les seuls champs d'essai.

## Intégration du helper

Le plugin fournit `scripts/realisation.mjs`. L'importer depuis son chemin réel ou le copier
dans le dossier de tournage avec son empreinte. Il n'importe pas Playwright ; il reçoit `page`.
Préparer les cartes et leur `lecture.json` avant la prise (commande `textes`).

```javascript
import { Realisation } from './realisation.mjs';
// gm vient de lancerGmOs ; lecture est le JSON produit par la commande textes.
const film = new Realisation(gm.fenetre, plan, lecture, { source: brutWebM, lectureFichier });
await film.installer();
await film.demarrer(); // repère visuel ; capturer sa position réelle dans le WebM
await film.sequence('jet-composer', async () => {
  // Locators issus de l'interface actuelle, à écrire pour ce pilote.
  await film.cliquer(boutonVisible);
  await expect(resultatAttendu).toBeVisible();
  return 'Panneau attendu visible ; valeurs comparées dans les assertions.';
});
// ... une séquence pour chaque entrée du plan, dans le même ordre.
const prises = film.terminer();
// Fermer gm pour finaliser le WebM. Puis renseigner les prises après contrôle réel.
```

Le helper impose les temps de lecture de chaque carte et les pauses ; il ne teste pas le sens du résultat.
L'assertion doit observer l'état rendu, la dépense et la conséquence. Ne pas décrire comme
« vérifié » un élément qui n'a pas été comparé. Après fermeture de l'instance :

1. Conserver le WebM brut et identifier le début du repère visuel de deux secondes.
2. Renseigner `decalageMs` du fichier de prises : temps du début de ce repère dans le WebM.
   Les temps du helper sont relatifs à ce début. Ne pas estimer à partir de la seule durée
   du fichier : Playwright peut maintenir une dernière image à la fermeture.
3. Extraire des images au début/milieu/fin pour contrôler la synchronisation et renseigner
   `calageVerifie: true` uniquement après ce contrôle. Garder sa preuve dans le rapport.
4. Ajouter chaque séquence au montage, dans l'ordre ; aucune séquence sautée silencieusement.

Pour plusieurs fenêtres ou le Hub : conserver des prises distinctes, chacune avec sa propre
source et son calage. Le monteur accepte une source par séquence. Les délais de la fenêtre MJ
ne sont pas transférables tels quels au WebM du Hub. Faire des sous-séquences séparées ou
préparer des extraits calés, puis conserver leur provenance. Un état injecté au MJ ne prouve
jamais que le Hub a reçu une action.

## État connu au 18/11/2026 — exemple Vampire, à revérifier

Le dépôt contient un pilote Vampire 2.2.0 et la campagne « Le registre des absents » préparée
pour 2.0.0. Le pilote courant ajoute le suivi `/ X`, l'Affaiblissement, des antagonistes et des
jets adverses. **Ne pas tourner le pilote 2.0.0 et raconter les fonctions 2.2.0.** L'ancien
rapport VAM-A01 sur les cinq cases décrit le lot historique ; ne pas le transformer en défaut
actuel sans essayer la naissance avec le pilote choisi. Préparer une copie de tournage actualisée
par le moteur, puis montrer le vrai coût de Volonté, les cases de dégâts et le jet de l'adversaire.
Consulter le catalogue courant avant d'annoncer un module Vampire externe.

## Contrôles adaptés

Un script de tournage est un e2e : build préalable, timeout proportionné aux cartes de lecture et
aux pauses, une exécution finale normale. Une répétition rapide sert seulement à vérifier les
locators et doit porter son statut. Les fichiers d'application ne sont pas modifiés pour filmer.
`npx vitest run --maxWorkers=4` et `npx tsc -b` s'emploient pour les changements concernés ;
ne pas lancer une suite complète qui écrase les captures du manuel sans isoler ses sorties.

## Texte et cadrage — choix du 18/11/2026

Les explications sont ajoutées au montage sous l’interface. Le helper conserve réellement
leur temps de lecture pendant la prise ; aucun clic ne commence avant la dernière carte avant.
Il consigne aussi le temps de chaque carte après. Une copie de script conçue pour la voix v1
doit être adaptée au plan v2 et au manifeste de lecture ; ne pas réutiliser ses attentes WAV.

Contrôler le screencast au début du tournage : un viewport ou un zoom peut donner des marges
ou réduire les textes. Cadrer le résultat après le clic (défilement réel si nécessaire), pas
seulement vérifier qu’il existe dans le DOM. Garder la fiche et les champs utiles assez grands.
Des jauges génériques ou une fonction absente s’expliquent dans les textes ; ne pas corriger
silencieusement le produit pour le film.
