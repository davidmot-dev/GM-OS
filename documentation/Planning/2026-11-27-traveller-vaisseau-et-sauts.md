---
title: "Traveller — module « Vaisseau et sauts » (TRV-M1) — spécification, 27/11/2026"
date: 2026-11-27
type: chantier
jeux: ["Traveller"]
modules: []
---
# Traveller — module « Vaisseau et sauts » (TRV-M1) — spécification, 27/11/2026

> Demande de David (27/11) : « oui, passe TRV-A6 en vert et commence TRV-M1 ».
> Ligne de la synthèse : « fiche du bâtiment, postes d'équipage, carburant, maintenance, chaîne
> Astrogation → Ingénieur, durée et incidents de saut ».
> État : livré le 27/11, à essayer par David (pilote 2.3.0 à réimporter) — registre § 285.

Règles relues dans le livre de règles v2.2, chapitre « Opérations des vaisseaux spatiaux » (page du
PDF = imprimée + 1) :

- **le vaisseau** (p. 145-147) : tonnage (vaisseau ≥ 100 t ; un petit vaisseau ne saute pas), coque,
  blindage, propulseurs (Poussée, Saut), générateur et Énergie, carburant, cabines, cryocapsules,
  soute, coût d'achat ; prêt = prix ÷ 240 à chaque période de maintenance, pendant 40 ans ;
- **l'Énergie** (p. 148-149) : systèmes de base 20 % du tonnage, Propulseur-M 10 % × Poussée,
  Propulseur-S 10 % × Saut au moment du saut ; sans assez d'Énergie, le Propulseur-S ne part pas ;
- **la période de maintenance** (p. 149-150), toutes les quatre semaines : prêt, support de vie
  (1 000 Cr par cabine, 1 000 Cr par personne, 100 Cr par cryocapsule occupée), carburant (500 Cr la
  tonne raffinée, 100 non raffinée), maintenance (0,1 % du prix par an ÷ 12), salaires (Pilote 6 000,
  Astrogateur 5 000, Ingénieur 4 000, Médecin 3 000, Intendant 2 000, Artilleur et Marine 1 000).
  **Maintenance omise** : à chaque période suivante, 2D + périodes omises, 8+ = coup critique sur la
  table de Maintenance défaillante (fuite de carburant, propulseur, armes, générateur) ;
- **le carburant** (p. 152-153) : ravitaillement 1D heures ; écopage sur une géante gazeuse, Pilote
  Difficile (10+) (1D heures, DEX), carburant non raffiné ;
- **le saut** (p. 153-154) : chaîne de tâches **Astrogation** Facile (4+) (1D × 10 min, ÉDU), MD −
  parsecs, puis **Ingénieur (Propulseur-S)** Facile (4+), avec le MD de la chaîne, −1 par mois de
  maintenance en retard, −2 au carburant non raffiné, −4 dans la limite des 100 diamètres. Carburant :
  10 % du tonnage par parsec (un saut de moins d'un parsec compte pour 1). Durée : 148 + 6D heures.
  **Saut dysfonctionnel** : Effet −1, 1D jours de retard ; −2, 1D × 100 diamètres du monde ; pire, au
  choix de l'Arbitre (1D × 1D parsecs) ;
- **les réparations** (p. 155) : coup critique réparé pour 1D heures ; réparation définitive avec des
  pièces détachées (table Effet → tonnes) ; un point de coque, Mécanique Routine (6+) ;
- **les vaisseaux communs** (p. 186-220) : 21 fiches, du Chasseur léger au Croiseur mercenaire ;
  le Franc-Marchand Type A fait 200 t, Saut 1, Poussée 1, 21 t de carburant, coque 80.

## Le quoi

### Parcours

1. **Le vaisseau de la campagne.** Le meneur ouvre le module, choisit « Franc-Marchand (Type A) »
   dans les vaisseaux du livre ou saisit le sien, le nomme (« Beowulf ») et attribue les postes :
   Pilote, Astrogateur, Ingénieur, Intendant, Médecin, Artilleur — un Voyageur ou un PNJ engagé.
   Les tablettes voient la fiche du vaisseau : coque, carburant, soute, cabines, prochain paiement.
2. **Un saut de deux parsecs.** Le meneur prépare le saut : distance, carburant (raffiné ou non), à
   l'extérieur des 100 diamètres ou non. Le module dit ce qu'il faut : 40 t de carburant (en a-t-il ?),
   l'Énergie, l'Astrogation Facile (4+) MD−2. L'Astrogateur fait son test ; son Effet donne le MD de
   la chaîne ; l'Ingénieur fait le sien avec tous les MD affichés. Le saut part : carburant retiré,
   durée tirée (148 + 6D h), arrivée annoncée — ou le saut dysfonctionnel et ses conséquences.
3. **La fin de la période de maintenance.** Le meneur ouvre « Période de maintenance » : la liste des
   coûts du livre et leur total. Il note la période **payée** ou **omise** ; une maintenance omise fait
   lancer, aux périodes suivantes, le jet de Maintenance défaillante.
4. **Ravitailler.** À l'astroport (raffiné, 500 Cr/t) ou à une géante gazeuse (écopage, Pilote 10+,
   non raffiné) : le carburant remonte, le coût et la nature sont notés.

Chaque saut, ravitaillement, période et incident a sa ligne au journal de séance.

### Critères d'acceptation

- C1 · Les 21 vaisseaux communs du livre se choisissent avec leurs valeurs (tonnage, Saut, Poussée,
  carburant, coque, blindage, Énergie, cabines, cryocapsules, soute, coût d'achat, maintenance) ; un
  vaisseau libre se saisit — essai
- C2 · Les postes se confient à un Voyageur de la campagne ou à un PNJ engagé ; le salaire du livre
  s'affiche pour un poste payé — essai
- C3 · Le saut : carburant requis (10 % × tonnage × parsecs, 1 au moins), refus s'il manque ou si le
  petit vaisseau ne saute pas ; MD de l'Astrogation (− parsecs) et de l'Ingénieur (chaîne, maintenance,
  non raffiné, 100 diamètres) — essai
- C4 · Le saut réussi retire le carburant et tire la durée (148 + 6D h) ; un saut raté applique la
  table du saut dysfonctionnel selon l'Effet — essai
- C5 · La période de maintenance : chaque coût du livre et le total ; payée ou omise ; le jet de
  Maintenance défaillante (2D + omises, 8+) et sa table — essai
- C6 · Le ravitaillement : raffiné ou non, coût, plafond du réservoir — essai
- C7 · Les tablettes voient le vaisseau sans pouvoir le modifier ; le meneur seul commande — essai
- C8 · L'état du vaisseau survit au redémarrage et suit l'export de campagne — essai
- C9 · Une ligne au journal par saut, ravitaillement, période et incident — essai
- C10 · L'écran se lit à la table — **à l'écran par David** (dessin Stitch choisi d'abord)

### Hors champ

- Le combat spatial, la coque en combat et les coups critiques de combat (TRV-M3).
- Le commerce, le fret, les passagers payants, la trésorerie (TRV-M2) — sauf décision contraire.
- La construction de vaisseaux (p. 172-184) et l'âge du vaisseau.
- Les capteurs, rencontres spatiales, drones, sécurité du bord.
- La carte du secteur et les distances entre mondes (TRV-M4) : le meneur saisit les parsecs.

### Ce que David garde

- Le vaisseau, son carburant, ses postes, ses périodes payées ou omises : **dans la sauvegarde des
  modules de la campagne** (cadre des modules du jeu), donc dans l'export `.gmos` et la sauvegarde
  automatique.

## Décisions

- 27/11 — David : « Saut + carburant + maintenance » → fiche, postes, saut, ravitaillement et période
  de maintenance dans ce lot ; le bilan d'Énergie se limite au refus du saut sans assez d'Énergie.
- 27/11 — David : « Module du jeu » → pupitre du meneur et vue de l'équipage sur les tablettes, dans
  le cadre des modules du jeu ; le pilote déclare le module (2.3.0).
- 27/11 — David : « Effet saisi » → le module affiche chaque test et ses MD ; le joueur lance au
  panneau ou sur sa tablette ; le meneur saisit l'Effet.
- 27/11 — David : « Calcule et note » → coûts et total de la période, payée ou omise ; pas de
  trésorerie (TRV-M2).
- 27/11 — David, sur les dessins Stitch (projet « GM-OS — Traveller, Vaisseau et sauts ») : « Les
  deux, sans les ajouts » → pupitre à trois colonnes et vue de l'équipage en lecture seule, sans les
  étiquettes « SEC-01 // … », les dates impériales du journal, le « Registre impérial », la pastille
  « Acquitté » ni le pied de page qu'avait ajoutés Stitch.

## Le comment

### Fichiers et réutilisation

- Cadre des modules du jeu (contrat v1, `documentation/Architecture/Contrat-des-modules-du-jeu.md`) :
  `outils/traveller/vaisseau/manifeste.json`, `moteur.mjs` (pur, validé, migré), `moteur.d.mts` ;
  enregistré dans `electron/modulesDuJeu/registre.ts`, `src/modules/modulesDuJeu/catalogue.ts` et
  `vuesDuRegistre.tsx` ; vues dans `src/modules/modulesDuJeu/vaisseauTraveller/`. Modèle le plus
  proche : `star-trek-operations` (vaisseaux, le meneur seul commande).
- Règles pures réutilisées : `mdPourLaTacheSuivante` (chaîne de tâches, p. 63),
  `DIFFICULTES_DE_TRAVELLER`, `resoudreTraveller` (`src/modules/dice/systemes/traveller.ts`).
- Vaisseaux communs : une table `outils/traveller/vaisseau/vaisseaux.json`, **relue en image** (fiches
  p. 186-220, colonnes mêlées dans le texte).
- Le pilote déclare le module (`modulesDuJeu: [{ id: 'traveller-vaisseau' }]`) : pilote 2.3.0.

### Données : qui lit, qui écrit

- L'état du module : écrit par le moteur seul, sur commande du meneur ; lu par le pupitre et, filtré,
  par les tablettes (vue de l'équipage). Sauvegarde et export : ceux du cadre.
- Les fiches des Voyageurs : lues pour les postes (noms) — jamais écrites par le module.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : le moteur vit dans l'hôte natif des modules ; le hub ne fait que lire.
- [x] Chemin de données : stockage du cadre (`electron/modulesDuJeu/stockage.ts`), rien à l'évaluation.
- [x] Tablettes rechargées par Vite : la vue se reconstruit depuis l'hôte.
- [x] Deux ports : transport du cadre, inchangé.
- [x] Textes : en français, en dur, comme les autres modules.
- [x] Échap : la vue du module, comme les autres.

### Écran : prompt Stitch

Prompt écrit le 27/11 depuis le moteur (`outils/traveller/vaisseau/moteur.mjs`) ; David choisit le
dessin avant tout code d'interface (T4).

> **Écran 1 — pupitre du meneur, poste de bureau 1440 × 900, panneau d'un module de GM-OS.**
> Habillage : papier ivoire #f5f1e8 sur fond #e9e4d7, encre bleu nuit #101528, accent ambre #7a4918,
> cadres bleu nuit fins, angles droits, aucun halo ; titres en Rajdhani, texte en Barlow, valeurs en
> IBM Plex Mono. Interface en français.
> Titre « Vaisseau et sauts ». Trois colonnes :
> 1. **Le vaisseau** : nom « Beowulf », « Franc-Marchand, Type A — 200 t — p. 190 » ; un menu « Vaisseau
>    du livre » (21 choix) et un bouton « Vaisseau libre » ; valeurs : Coque 80/80, Blindage 2,
>    Saut 1, Poussée 1, Énergie 75/75, Carburant 21/21 t (dont 0 non raffiné), Cabines 10,
>    Cryocapsules 20 (0 occupées), Passagers 0, Soute 80 t. Puis « Postes » : quatre lignes (rôle,
>    occupant, case « salarié », salaire) — Pilote : Kathya ; Astrogateur : Erik ; Ingénieur :
>    Morn ; Intendant : PNJ engagé, salarié, 2 000 Cr — et « Ajouter un poste ».
> 2. **Le saut** : champ « Parsecs » (1), case « Dans la limite des 100 diamètres », bouton « Préparer
>    le saut » ; puis la chaîne en deux étapes : « 1. Astrogation Facile (4+), MD −1 — Effet obtenu
>    [ ] Valider » ; « 2. Ingénieur (Propulseur-S) Facile (4+), MD +2 (chaîne) — Effet [ ] Valider » ;
>    rappel « 20 t de carburant, Énergie 60 sur 75 » ; résultat « Saut réussi : 169 heures dans
>    l'Espace-S » et bouton « Sortie de l'Espace-S ». Dessous, « Ravitailler » : tonnes, trois choix
>    (astroport raffiné 500 Cr/t, astroport non raffiné 100 Cr/t, écopage), bouton.
> 3. **Période de maintenance** : tableau de cinq lignes — Prêt 192 675 Cr, Support de vie 10 000,
>    Carburant 0, Maintenance 3 854, Salaires 2 000 — et Total 208 529 Cr ; deux boutons « Payée » et
>    « Omise » ; « Périodes omises : 0 » ; la liste des périodes passées ; en bas, le journal (cinq
>    lignes de texte).
> C'est TOUT. N'ajoute rien.
>
> **Écran 2 — vue de l'équipage, tablette 768 × 1024, mêmes couleurs.** Lecture seule : le nom du
> vaisseau et son modèle ; quatre jauges horizontales (Coque 80/80, Carburant 21/21 t, Énergie 75/75,
> Poussée 1/1) ; les postes et leurs occupants ; un bandeau « Saut en cours : 169 heures dans
> l'Espace-S » ; la dernière période (« Période 3 payée : 208 529 Cr »). C'est TOUT. N'ajoute rien.

### Essais

Moteur et règles : `electron/modulesDuJeu/travellerVaisseau.test.ts` (le projet `electron` de
vitest ne lit que `electron/**` ; c'est là que vivent les essais des autres moteurs) ; vues : essais
de composants ; e2e des captures.

## Tâches

- [x] T1 · Les 21 vaisseaux communs relus en image (p. 186-220) → `vaisseaux.json` — couvre C1 ·
      essai : `travellerVaisseau.test.ts` (Franc-Marchand, Croiseur mercenaire) · données hors src/, essai dans electron/ ⛔
- [x] T2 · Règles pures du vaisseau : carburant du saut, MD des deux tests, durée, saut
      dysfonctionnel, coûts de la période, Maintenance défaillante, ravitaillement — couvre C3 à C6 ·
      essai : `travellerVaisseau.test.ts` · règles hors src/, essai dans electron/ ⛔
- [x] T3 · Moteur du module (manifeste, état, migration, commandes du meneur, vues meneur et
      équipage) — couvre C1, C2, C7, C8, C9 · essai : `travellerVaisseau.test.ts` · essai dans electron/ ⛔
- [x] T4 · Prompt Stitch et choix du dessin par David — couvre C10 · à l'écran par David
- [x] T5 · Enregistrement dans l'hôte, le catalogue et le registre des vues — couvre C7, C8 · essai :
      `travellerVaisseau.test.ts` (par l'hôte), `catalogue.test.ts` · touche src/ et electron/ ⛔
- [x] T6 · Vues : pupitre du meneur et vue de l'équipage, selon le dessin choisi — couvre C1 à C7, C10 ·
      essai : `VuesVaisseauTraveller.test.tsx` · touche src/ ⛔
- [x] T7 · Pilote 2.3.0 (`modulesDuJeu`), manuel 53/54, captures, synthèse, registre — couvre C10 ·
      à essayer par David

## Analyse

- 27/11 — Chaque critère C1 à C9 a sa tâche et son essai ; C10 est à l'écran par David, après le
  dessin Stitch. Aucune tâche sans critère. Aucun `[À TRANCHER]` de périmètre. Aucune contradiction
  avec AGENTS.md : le moteur et les règles (T1 à T3) vivent dans `outils/traveller/vaisseau/` ;
  `src/` et `electron/` n'arrivent qu'à T5, après « GM-OS tourne-t-il ? ». `git status` : aucun
  fichier du plan n'est en cours chez un autre agent. Vérifié : le projet `electron` de vitest ne lit que
  `electron/**` — les essais du moteur y vont, donc « GM-OS tourne-t-il ? » dès T1.

## Réalisation — 27/11/2026

- Moteur et données (hors `src/`) : `outils/traveller/vaisseau/manifeste.json`, `moteur.mjs`,
  `moteur.d.mts`, `vaisseaux.mjs` (+ `.d.mts`), `style.css`. Le moteur reprend la table des Chaînes
  de tâches (p. 63) au lieu d'importer `traveller.ts` : il reste un `.mjs` pur, comme les autres.
- Hôte et catalogue : `electron/modulesDuJeu/registre.ts`, `src/modules/modulesDuJeu/catalogue.ts`,
  `vuesDuRegistre.tsx` ; vues `src/modules/modulesDuJeu/vaisseauTraveller/VuesVaisseauTraveller.tsx`.
- Pilote 2.3.0 : `outils/traveller/finir_traveller.py`, `verifier_pilote.mjs`.
- Vérifié : `npx tsc -b` ; lint ; `npx vitest run electron/manuelDesJeux.test.ts electron/modulesDuJeu
  src/modules/modulesDuJeu --maxWorkers=4` (32 fichiers, 305 essais) ; `node
  outils/traveller/verifier_pilote.mjs` (zéro constat) ; e2e des captures de Traveller (scène du
  pupitre neuve, capture relue).
- Corrigé après la première capture dans l'application : valeurs qui débordaient dans le hub ; la
  disposition suit maintenant la largeur du panneau (deux colonnes sous 1 180 px, une sous 720 px).
