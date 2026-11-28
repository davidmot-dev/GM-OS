# NOC-M3 — Archives et cladogrammes

David, 28/11/2026 : « commit et commence le module 3 ». M1/M2 commités dans **837710a5**.
M3 est un lot distinct. Dessin retenu : document large, registre fermé par défaut et repliable,
commandes à droite. SVG, palette et fonts NOC conservés.

## Sources et portée

Livre de base français, p. imprimées 118, 161–162, 164, 214 (PDF = imprimée + 2), lues directement ;
p. 162/164 inspectées en image. Ces passages décrivent les cladogrammes dans la fiction, sans
barème générique d’exposition. Pas de jet, minuterie, Trauma ou écriture de fiche automatique.
Le corpus `les-cladogrammes.md` n’est pas déclaré entièrement relu par ce lot.

## Autorité et versions

`moteur.mjs` est pur : aucun disque, horloge, réseau ou accès à une fiche. Le service natif
valide et persiste avant de publier. Dossiers/pièces comportent une version attendue ; une
saisie obsolète est refusée. Révéler copie seulement les champs publics d’une version
enregistrée, vers les personnages de la campagne choisis par la Loi.

Corriger la pièce ne change pas une transmission. Chaque ancienne version demeure lisible
tant que ses accès ne sont pas retirés. Retrait ciblé, archivage global du dossier et réouverture
conservent l’historique ; rouvrir ne restaure aucun accès automatiquement. Notes privées,
autres destinataires, pièces cachées et journal sont absents du JSON joueur.

## Images privées

PNG/JPEG/WebP, 4 Mo maximum par image, base64 canonique ; 24 Mio maximum pour la préparation
sérialisée. Les chemins, liens distants, HTML et SVG sont refusés. Les octets sont normalisés
dans `images`, puis référencés par les pièces et transmissions. Une image existante est immuable.
Les noms de fichiers d’origine ne sont pas projetés aux joueurs ; le titre public sert de libellé.

Le module déclare `mediasPrives: true` et réutilise `ServiceDesModules.mediaPour`,
`projeterMedias` et la route `/modules-prives/` existante. Le serveur relit les droits après
les accès disque. Les jetons restent dans l’en-tête `x-gmos-module-session`, pas dans une URL.
Le lecteur annule les anciennes requêtes et libère les blobs. Une image déjà vue ou enregistrée
par un joueur ne peut pas être effacée par un retrait ; de nouvelles requêtes sont refusées.

## Reproduire

```powershell
node --test outils/noc/archives/archives.test.mjs
npx.cmd vitest run --maxWorkers=4 electron/modulesDuJeu/nocArchives.test.ts src/modules/modulesDuJeu/archivesNoc src/modules/system/archive/nocArchivesDuBundle.test.ts
npx.cmd tsc -b
node outils/noc/archives/capturer.mjs
node outils/noc/archives/livrer-pilote.mjs
```

La capture ouvre un fichier local dans Edge sans affichage, HTTP bloqué, sans serveur et
sans GM-OS. Vrais composants/moteur, état et sauvegarde fictifs. L’image de recette reprend
un ornement du thème et porte cette mention ; ce n’est pas un cladogramme officiel du livre.
Polices de repli si Oswald/Crimson Pro ne sont pas disponibles hors application.

Le pilote suivant est livré dans `Export Dirvers/corriges/`. Voir la
[notice et recette réelle](../../../output/modules-noc/archives/LIRE-MOI.md).
