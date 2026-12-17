---
title: "État et reprise — 08/12/2026"
date: 2026-12-08
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 08/12/2026

> Claude Code. Chantier du jour : Clock-OS, instruments visuels par famille de jeu (registre § 331,
> [dossier](2026-12-05-clock-os-instruments-par-pilote.md)). **Clos le 08/12** : David, « 1. ok
> 2. ok 3. j'approuve les planche et les associations de Torgs ».

## Ce que la session a produit

- **T6 à T14 du chantier** (`f34aab44`, `74b9011c`, `8d5ce65d`, `655eaa69`) : familles dessinées,
  jauges réservoir et secteurs, galeries à aperçus, instruments sur les tablettes et au Player Hub,
  variantes de Torg par Cosm, mesures hors ligne, mouvement réduit et endurance
  (`e2e/mesuresDeClockOs.spec.ts`), manuel des instruments.
- **L'astrolabe redessiné** (`fbcda47f`, `030a7edd`) après « l'astrolab ne ressemble pas vraiment
  à un astrolab » : planche Stitch d'abord, puis suspension, limbe, tympan, araignée ; minuteur à
  lui (`MinuteurAstrolabe`).
- **Retouches après l'essai sur la Fire** :
  - `6d5690f2` : la vue Direct sans cadre vide quand rien n'est projeté (`HubDirect.tsx`) ;
    l'alarme du minuteur entière (`AjusteALaPlace`, marge `p-4`) ; l'Écran de table dessine
    l'horloge et le minuteur choisis (`dessinsDepuisLHorloge`, `AjusteALaPlace remplir`) ;
  - `39cbd3a0` : les horloges de tension de l'Écran de table sous leur forme (`NarrativeClock`) ;
  - `73504a64` : l'interrupteur « Sur l'afficheur de table » devient « Sur l'Ulanzi » ;
  - `f315f225` : sur la tablette, les jauges ont leur ligne sous les instruments, à 72 px.
- **Clock-OS suit le Cosm en cours de Torg** (registre § 332, commit `724e4631`, poussé) : `familleDuJeuEtDuCosm`, posé par le `Shell` ; e2e `clockSuitLeCosm.spec.ts`. Le pilote
  écrit Terre Prime `prime-terre` : alias côté Clock-OS.

## Par quoi reprendre

1. Ajouter la **ligne Clock-OS** à la synthèse des pilotes
   (`2026-10-20-ameliorations-tous-les-pilotes.md`, § « Améliorations communes ») : fichier modifié
   par un autre agent toute la journée, non touché.
2. Le **calendrier aux tablettes et à l'Écran de table** (§ 1 bis du 08/12) : `segmentDesHorloges`
   ne porte ni `calendars` ni `activeCalendarId` ; la roue de Rêve de Dragon y porte des chiffres.

## Ce qu'il ne faut pas repayer

- **Une jauge cachée aux joueurs n'apparaît nulle part chez eux**, Écran de table compris.
  « Sur l'Ulanzi » ne vaut que pour l'afficheur 32 × 8 ; son ancien nom faisait croire le contraire.
- **L'Écran de table a son propre rendu** (`EcranDeTable.tsx`), alimenté par
  `composerLEcranDeTable` : ce qui est ajouté aux tablettes (`HubHorlogesPubliques`) ne l'atteint
  pas tout seul.
- **`AjusteALaPlace` cache ce qui dépasse** : un dessin qui déborde (contour d'alarme, halo) se
  mesure avec sa marge, ou laisse son SVG en `overflow-visible`.
- **Le push valide le dossier de travail** : ne rien écrire dans `src/` pendant qu'il tourne
  (préparer la modification dans un script, l'appliquer après).
- En `npm run dev`, la Fire s'ouvre sur `http://192.168.0.211:5173/?window=tablet&sync=3001` ;
  le port 4100 est celui des instances jetables des essais.

## Suite du 08/12 — le corpus de Nephilim

- **Relu 21 sur 21** contre *Quintessence* et l'errata V1.3 (registre § 333) : 17 fiches corrigées,
  4 conformes. Non commité à l'écriture de cette note.
- **Par quoi reprendre** : porter au skill `finir-un-pilote` les deux écarts du pilote Nephilim
  relevés au § 333 (description de la jauge de Traque ; Point de Sapience d'une critique sur une
  approche). Puis le corpus suivant : Rêve de Dragon (16), Cthulhu Hack (18), NOC (18),
  Star Trek (15) ; 2d20 et SRD YZE n'ont pas de `livres.json`.
- **Ne pas repayer** : la validation du push lit tout le dossier de travail, `docs/` compris —
  une note de relecture qui fait déborder un groupe de l'invite de la Forge fait échouer le push
  d'un commit sans rapport. Relancer `corpusDerivable.test.ts` **avant** de pousser.

## Suite du 08/12 — le corpus de Rêve de Dragon

- **Relu 16 sur 16** contre le livre 2.3.1 (registre § 334) : 13 fiches corrigées, 3 conformes.
  Non commité à l'écriture de cette note, comme les 21 fiches de Nephilim.
- **Le jet du pilote était déjà juste** (`revesDeDragons.ts`) ; deux écarts mineurs du pilote
  sont au § 334 (`aiInstructions`, bornes de la destinée et du moral).
- **Par quoi reprendre** : le corpus de Cthulhu Hack (18 fiches), puis NOC (18) et Star Trek (15).
- **Ne pas repayer** : le livre de Rêve de Dragon range souvent la règle dans l'**exemple**
  (le fuyard rattrapé est en demi-surprise, p. 131 ; la Fraternité de Nephilim l'était aussi) ;
  et le carnet confond un **seuil au dé** avec une **probabilité** (échec total sous −10). Lire
  l'exemple chiffré avant de croire la phrase qui le résume.

## Suite du 08/12, finie le 09/12 — le corpus de Cthulhu Hack

- **Relu 18 sur 18** contre la réédition v1v3 (registre § 335) : 13 fiches corrigées, 5 précisées.
  Les 20 fiches du dossier sont relues. Non commité, comme Nephilim et Rêve de Dragon.
- **Le pilote est conforme au livre** ; un écart mineur des `aiInstructions` est au § 335.
- **Par quoi reprendre** : demander à David s'il garde les deux fiches de déclin des Ressources
  (doublon) ; puis le corpus de NOC (18), puis Star Trek (15).
- **Ne pas repayer** : (1) une fiche peut prendre l'encadré d'un **scénario** pour une règle
  (« Les dangers du temple », p. 148) ; chercher d'où vient une section avant de la croire
  générale. (2) Le carnet inverse le **sens d'un compteur** (les jetons de Fortune « se
  dépensent » alors qu'ils se posent) : relire qui ajoute et qui retire. (3) Le livre met des
  **espaces insécables** avant « : » et « ; » : une phrase copiée à la main ne se retrouve pas,
  il faut la relire dans le fichier. (4) Deux fiches corrigées dans le même groupe de la Forge
  peuvent faire déborder sa borne : lancer `corpusDerivable.test.ts` avant d'annoncer.

## Suite du 09/12 — le corpus de NOC

- **18 fiches sur 18 relues** contre le livre de base (registre § 336) : 17 corrigées, 1 conforme. La Cabale a été relue contre *Gangs du Karst*, du recueil *Diffractions obsidionales* rangé sur le NAS. Rien n'est commité : Nephilim, Rêve de Dragon et Cthulhu Hack attendent aussi.
- **Le pilote a deux écarts** (§ 336) : un malus de Talent à Recherché et à Possédé, absent du livre, et des `aiInstructions` « désespérées ». Ils sont pour `finir-un-pilote`.
- **Par quoi reprendre** :
  1. décider du doublon des fiches de déclin de Cthulhu Hack ;
  2. relire le corpus de Star Trek (15 fiches) ;
  3. ajouter *Gangs du Karst* au `livres.json` de NOC.
- **Ne pas repayer** :
  1. Le carnet généralise un seuil d'une jauge à toutes les autres. Le −1 aux Talents du seuil de huit des Blessures et du Trauma s'était propagé à la Traque et à la Noirceur, dans quatre fiches **et dans le pilote**. Relire chaque jauge à son seuil.
  2. Une table dont la colonne s'intitule « Niveau requis et modificateur » mêle les deux : les quatre premières lignes donnent un niveau, les suivantes un modificateur.
  3. Une fiche qui cite un supplément se relit dans le supplément. Le livre de base renvoie la Cabale à *Lueurs obsidionales*, mais *Gangs du Karst* en porte une version condensée. Lister le dossier du NAS avant de déclarer une règle introuvable.
  4. Le PDF de *Diffractions* porte un filigrane personnel en pied de page : ne jamais le recopier dans une fiche.

## Suite du 09/12 — pilotes finis, Gangs du Karst, corpus de Star Trek

Demande de David : « Nettoies les fiches cthulhu hack, ajoute le gang du karaté, fini les pilotes, relis le corpus star trek ».

- **Produit** (registre § 337 et § 338, rien n'est commité) :
  - quatre pilotes corrigés dans `Export Dirvers/corriges/` : `NOC-2.5.0`, `Cthulhu-Hack-1.4.0`, `Nephilim-2.1.0` et `Reve-de-Dragon-2.1.0`. Leurs scripts sont `outils/<jeu>/corriger_pilote_2026-12-09.py` ; la vérification, `outils/campagnes-de-recette/verifier_pilotes_2026-12-09.mjs`, donne 0 constat ;
  - les pages 54 du manuel de ces quatre jeux mises à jour ;
  - le doublon du déclin de Cthulhu Hack retiré ;
  - *Gangs du Karst* (recueil *Diffractions obsidionales*) ajouté au `livres.json` de NOC ;
  - 15 fiches sur 15 de Star Trek relues, toutes corrigées. Le pilote Star Trek est conforme ;
  - la synthèse `2026-10-20-ameliorations-tous-les-pilotes.md` mise à jour à la demande de David (cinq lignes, cinq sections, ligne du corpus) ;
  - les bornes d'un champ nombre (`SheetField.bornes`, `bornesDuChamp.ts`), GM-OS éteint confirmé : la Destinée et le Moral de Rêve de Dragon 2.1.0 sont bornés.
- **Par quoi reprendre** :
  1. rien pour ces pilotes : commités et poussés (`7d2572bf` à `7a1ade21`), puis **réimportés et testés par David le 09/12** ;
  2. restent à relire les corpus 2d20 (19), SRD YZE (17) et les suppléments de Traveller (15).
- **Ne pas repayer** :
  1. Un champ `number` de la fiche n'honore pas son `max` : 17 pilotes forgés en posent un, jamais vérifié au livre. Pour borner une valeur, le pilote déclare `bornes: { min, max }` (clé neuve du 09/12, choix de David « sur demande du pilote ») ; ne pas rendre `max` effectif sans lui en reparler.
  2. Le livre de Star Trek porte lui aussi un filigrane personnel en pied de page : ne jamais le recopier.
  3. Le carnet fige en règles ce que le livre laisse au MJ : taille de la jauge, difficulté, effet des avancées. Avant de recopier une valeur, chercher si le livre dit « au choix du MJ ».
  4. `Test-Path` lancé depuis Bash se trompe sur un chemin accentué. Il faut passer par l'outil PowerShell.
  5. `npx vitest` lancé hors de la racine du dépôt ne trouve aucun essai.

## Suite du 09/12 — les corpus génériques : *Garde Haute* relu, SRD bloqués

Demande de David : « ces 3 corpus sont de corpus générique relis les » ; pour les SRD, « Les télécharger ».

- **Produit** (registre § 339, rien n'est commité) :
  - *Garde Haute* relu 20 sur 20 : ce sont les 15 fiches de `docs/systems/traveller/supplements/garde-haute/rules/`, 14 d'entre elles modifiées ;
  - `propulseurs-generateurs-et-passerelles.md`, générée deux fois, est nettoyée ;
  - la synthèse des pilotes est à jour (ligne du corpus et ligne de Traveller).
- **Par quoi reprendre** :
  1. Obtenir de David les PDF du **2d20 SRD** et du **SRD Year Zero Engine** (un chemin, ou il les télécharge), ou son accord pour les télécharger. Relire ensuite les 19 + 17 fiches.
  2. Lui demander si `livres.json` de Traveller doit pointer `02_garde_haute_hd.pdf`, que citent les fiches, plutôt que la v2.
- **Ne pas repayer** :
  1. Les deux éditions de *Garde Haute* diffèrent. L'édition hd coupe les transmissions de données (lues dans la v2, p. 77-78). Le logiciel Anti-piratage de la hd s'appelle Anti-détournement dans la v2, avec un MD doublé.
  2. Dans le catalogue, la ligne « total » précède le nom du vaisseau dans le texte extrait, et le « Coût d'achat » est imprimé sur la page de gauche. Pour rattacher un prix à son vaisseau, vérifier que le coût d'achat vaut 0,9 × le total, puis contrôler par la maintenance × 12 000.
  3. Un « non couvert » du carnet ment souvent : cinq sur quinze étaient chiffrés dans le livre.
  4. Le téléchargement direct d'un PDF par curl est refusé par la garde de permission. Ne pas le contourner : demander à David.
  5. Le livre porte un filigrane personnel en pied de page. Il apparaît dans le texte extrait : ne jamais le recopier.
