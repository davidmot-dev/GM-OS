---
title: "Améliorations possibles de tous les pilotes GM-OS"
date: 2026-10-20
type: synthese
jeux: []
modules: []
---
# Améliorations possibles de tous les pilotes GM-OS

**Synthèse établie le 20 octobre 2026**, à la demande de David : « un document général qui
reprend les améliorations possibles pour tout les drivers », avec une section par pilote.
Base de l'inventaire initial : `712f70c1`.

**Document vivant.** David demande le 20/10/2026 : « il faut tenir ce document à jour quand
on met en place une amélioration et quand on rajoute un nouveau driver ». Cette règle est
inscrite dans [`AGENTS.md`](../../AGENTS.md) et s'applique à chaque livraison concernée.

Ce document rassemble les améliorations identifiées pour les jeux représentés dans
le dépôt par un manuel, un corpus ou un export (**douze lors du recensement initial**).
Il distingue les acquis, les travaux
proposés et les sujets à auditer. Il ne constitue pas un inventaire des pilotes installés
dans les campagnes de David, dont les données n'ont pas été consultées.

Les anciens projets ont été rapprochés des notes récentes et des lecteurs du code : les
fonctions déjà livrées, notamment pour Rêve de Dragon et Nephilim, ne sont pas remises à faire.
Les corpus techniques **2d20** et **SRD Year Zero Engine** ne constituent pas deux pilotes
de jeu supplémentaires ; leurs évolutions communes sont abordées en fin de document.

**Priorités proposées dans cette synthèse :**

- **P0** : référence indispensable ou erreur qui peut changer le résultat d'une règle.
- **P1** : raccord ou procédure centrale à compléter.
- **P2** : assistance supplémentaire, suivi ou confort de séance.
- **P3** : extension importante ou option à cadrer selon les usages.
- **Essai** : fonction déjà réalisée, à éprouver en conditions réelles.

**Indicateurs d'état** (demande de David du 22/10/2026 : *« que ce qui est accompli ou non soit
plus visible »*), en tête de chaque ligne de lot ou de sujet :

- 🟢 **fait** : livré et essayé par David, plus rien à faire sur cette ligne ;
- 🟠 **en partie, ou à essayer** : livré mais essai de David attendu, livré en partie (un reste
  est indiqué), ou fonction réalisée à éprouver en conditions réelles ;
- 🔴 **à faire** : rien de livré sur cette ligne.

Dans la vue d'ensemble, la colonne **Avancement** compte les lignes de chaque section.

Cette hiérarchie commune ne remplace pas les priorités détaillées des audits. Aucun lot de
développement n'est autorisé par la demande de synthèse seule. **Dune a été repris le 25/10**,
sur demande explicite de David : « Je voudrais finir les améliorations du driver Dune ».

**Analyse des quatre nouveaux pilotes — 01/11/2026**, base de code 0a9431ef :
RuneQuest 2.1.0 (recette initiale 2.0.0, **alignée sur 2.1.0 par RQ-A1**, § 202), Degenesis 2.0.0, COC **Chroniques
Oubliées Contemporain 2e édition** 2.0.0, Shadowrun **Anarchy 2.0** 2.0.0. Ce n'est ni
L'Appel de Cthulhu ni un autre Shadowrun. Les six propositions ajoutées par jeu sont distinctes du socle livré ;
leur état est actualisé ci-dessous à chaque réalisation et validation.
Un traitement laissé au MJ n'est pas, à lui seul, un défaut du pilote.

Lecture croisée : générateurs/exports conservés dans les lots, règles déjà relues, code,
manuels et rapports des quatre recettes. **177 tests ciblés / 12 fichiers passent** le 01/11
(jets, quatre portes de dégâts et quatre panneaux). Aucun nouvel essai Electron ni lecture
des campagnes personnelles ; les preuves d'import/Hub citées restent celles des lots datés.
[Périmètre et constats](2026-11-01-analyse-nouveaux-pilotes.md), registre **§ 199**.

## Résumé et plan d’action à cocher — les quatre nouveaux pilotes

**GM-05 corrigé et validé par David le 01/11/2026.** 70 tests ciblés et quatre tests
Electron passent : douze Hub simulés sans fuite, résumés publics reçus et secrets conservés
chez le MJ, y compris après reconnexion. [Bilan](2026-11-01-correction-gm05.md), registre § 200.
Les échecs GM-05 des anciennes recettes restent des constats historiques avant ce correctif.

**Validation de David le 01/11 :** « ok c’est essayé c’est bon... J’ai fait tout les autres tests en attentes aussi. On passe au point 2 affichage des PV ». Les fonctions déjà livrées des quatre pilotes passent au vert sur cette validation globale ; les rapports/CSV historiques ne sont pas réécrits ni détaillés a posteriori. Les propositions non réalisées restent à faire. **RQ-A2 est validé** par David : « ok c’est bon on fait RQ-A1 ». **RQ-A1 est livré et validé par David**, registre § 202 : trois archives 2.1.0, 320 champs, 78 cas dont douze LOCAL ; preuves séparées des rapports historiques.

**Plan du 01/11/2026, à remplir par David.** Les quatre pilotes ont déjà leurs jets,
leur santé centrale et leur fiche HTML reliée. Le travail proposé concerne surtout
les suites de combat, les ressources et les procédures encore manuelles.

| Jeu | Résumé du travail restant |
| --- | --- |
| RuneQuest | Recette 2.1.0 et affichage des PV de cible validés ; compléter dégâts spéciaux et rangs d’action |
| Degenesis | Relier l’Égo de l’initiative à la première action, puis aider défense, armure et contamination |
| COC Contemporain 2 | Relier l’arme aux dégâts, appliquer les conséquences des blessures et distinguer les rôles des PNJ |
| Shadowrun Anarchy | SR-A1 à SR-A6 livrés et validés par David le 04/11 ; pilote 2.2.0, drain, dérivés, Matrice, planification/menace, opposition et rigging |
| Commun | GM-05 validé ; sécuriser la reprise des anciennes fiches et compléter les essais de droits/variantes |

**Mode d’emploi :** remplacer [ ] par [x] quand le lot est réalisé **et essayé par David**.
S’il est livré mais encore à essayer, laisser la case vide et écrire « livré, à essayer » à côté.
Les identifiants renvoient aux constats et critères détaillés dans les sections des jeux et
dans « Améliorations communes ». Les cases ne remplacent pas leurs indicateurs d’avancement.

**Jeu à travailler en premier après les urgences :** ____________________
**Prochain lot choisi :** ____________________
**Date / notes de suivi :** ____________________

### 1. Corriger les urgences et remettre la recette à niveau

- [x] **NP-C1 · P0 — GM-05 : corrigé et essayé (01/11).** Validation de David ; quatre contrôles applicatifs passent sur douze Hub.
- [x] **RQ-A2 · P0 — Cible RuneQuest : livré et validé par David (01/11).** Les PV maximum de zone suivent la cible sélectionnée ; valeur absente annoncée inconnue, aucune reprise des PV du lanceur.
- [x] **RQ-A1 · P1 — Recette RuneQuest : livré et validé par David (01/11).** Trois archives 2.1.0/320 champs, 78 cas dont douze LOCAL ; import, remplacement, coups localisés et trois Hub éprouvés en instance jetable.

### 2. Sécuriser les reprises et les essais communs

- [x] **NP-C2 · P1 — Anciennes fiches : livré et validé par David le 03/11.** Diagnostic, aperçu, correspondances explicites, export JSON et restauration protégée ; valeurs, notes et PV conservés. Quatre parcours applicatifs passent.
- [x] **NP-C3 · P1 — Droits et variantes : éprouvés et validés par David le 03/11.** Refus d’éditer autrui sur les quatre jeux et persistance ; COC 3d6 et Shadowrun alternatif importés, jets et retour au standard vérifiés.

### 3. Compléter RuneQuest

- [x] **RQ-A3 · P1 — Dégâts : livré et validé par David le 03/11.** Arme, bonus, spéciale/critique, parade et esquive, armure ignorée sur critique, jusqu'au coup localisé ; pilote 2.2.0 (registre § 205).
- [x] **RQ-A4 · P1 — Rangs d’action : livré et validé par David le 03/11.** Mêlée, tir et magie distingués ; délais, égalités par la DEX, limite de 12 avec report ou renoncement du MJ (registre § 205).
- [x] **RQ-A5 · P2 — Dérivés : livré et validé par David le 03/11.** Attributs, zones et modificateurs de catégorie calculés depuis les caractéristiques (p. 54-59), proposés ligne à ligne ; blessures gardées, compétences inchangées ; pilote 2.3.0 (registre § 206).
- [x] **RQ-A6 · P2 — Magie et progression : livré et validé par David le 03/11.** Sort payé selon le niveau du jet et le culte, repos et jour saint ; inspiration pour la situation et ses suites ; coches et fin de saison avec « Confirmer » (registre § 206).

### 4. Compléter Degenesis

- [x] **DEG-A1 · P1 — Égo du round : livré le 03/11, validé par David le 04/11.** Panneau « Round de Degenesis » : Égo payé une fois à l’initiative, rendu à la première action puis épuisé ; surprise, actions comptées ; pilote 2.1.0 (registre § 207).
- [x] **DEG-A2 · P1 — Combat : livré le 03/11, validé par David le 04/11.** Au résultat d’une attaque : défense passive ou active (une action, réserve du défenseur lancée), arme et F, une seule armure, propriétés lues, dégâts nets portés aux pistes (registre § 207).
- [x] **DEG-A3 · P2 — Maxima : livré et validé par David le 04/11.** Carte « Maxima » : branches déduites ou déclarées, contradiction signalée, Égo maximal appliqué sans remplir la jauge, autres maxima expliqués ; pilote 2.2.0 (registre § 208).
- [x] **DEG-A4 · P2 — Jets liés : livré et validé par David le 04/11.** Aide (+1 de difficulté, déclencheurs en dés pour l’aidé, pris une fois), combinaison (report consommé), confrontation (réserve adverse lancée), action complexe (registre § 208).
- [x] **DEG-A5 · P2 — Contamination : livré et validé par David le 04/11.** Carte « Sporulation et Brûlure » : permanentes séparées, test du Germe, exposition, EX, Brûlure et stimulation proposée aux jets, Argus au round, Potentiel choisi au jet ; pilote 2.3.0 (registre § 209).
- [x] **DEG-A6 · P2 — Adversaires : livré et validé par David le 04/11.** Préparation au round (PHY, Résistance, PSY, Égo), même porte que les PNJ liés, « à préparer » sinon (registre § 209).

### 5. Compléter COC Contemporain 2

- [x] **COC-A1 · P1 — Dégâts :** lancer les DM de l’arme, appliquer FOR et bonus critique, puis retirer la RD une seule fois. **Livré le 04/11 en 2.1.0, validé par David le 05/11** ([suivi](2026-11-04-coc-a1-a3.md), § 214).
- [x] **COC-A2 · P1 — Blessures :** suivre DEF effective, tests de CON, actions perdues et durée des conséquences. **Livré le 04/11 en 2.1.0, validé par David le 05/11** ([suivi](2026-11-04-coc-a1-a3.md), § 214).
- [x] **COC-A3 · P1 — PNJ :** distinguer rôles, critiques autorisés, santé Pulp et bandes de sbires. **Livré le 04/11 en 2.1.0, validé par David le 05/11** ([suivi](2026-11-04-coc-a1-a3.md), § 214).
- [x] **COC-A4 · P2 — Héroïsme :** appliquer les bonus hors test à leur bonne destination et pour la bonne durée. **Livré en 2.2.0, clôture technique le 05/11 : 9 871 tests et deux parcours Electron réussis, validé par David le 05/11** ([suivi](2026-11-04-coc-a4-a6.md), § 215).
- [x] **COC-A5 · P2 — Choc :** préparer l’événement psychique, son test, son état et ses conséquences. **Livré en 2.2.0, clôture technique le 05/11 : 9 871 tests et deux parcours Electron réussis, validé par David le 05/11** ([suivi](2026-11-04-coc-a4-a6.md), § 215).
- [x] **COC-A6 · P2 — Voies :** intégrer d’abord quelques capacités officielles choisies, avec rang, effet, coût et source vérifiés. **Livré en 2.2.0, clôture technique le 05/11 : 9 871 tests et deux parcours Electron réussis, validé par David le 05/11** ([suivi](2026-11-04-coc-a4-a6.md), § 215).

### 6. Compléter Shadowrun Anarchy

- [x] **SR-A1 · P1 — Drain : livré et validé par David le 04/11.** Origine par blessure, drain proposé une fois, soins admissibles et tentatives par case, repos et terme de narration explicites ; pilote 2.1.0, registre § 211.
- [x] **SR-A3 · P1 — Matrice : livré et validé par David le 04/11.** Connexion et cibles/PAN/serveurs, accès, Firewall, backdoor, risque minimum, surveillance persistante et convergence confirmée ; hot-sim mental létal ; registre § 211.
- [x] **SR-A2 · P2 — Cohérence : livré et validé par David le 04/11.** Attribut lié déclaré, réserves/seuils proposés et dérogation explicite, protections chiffrées, Anarchy 99 → 100, suites d’Essence et mort confirmée ; registre § 211.
- [x] **SR-A4 · P2 — Planification : livré et validé par David le 04/11.** Préparation, flashback personnel/collectif et menace avec reçus persistants, confirmations meneur et droits natifs.
- [x] **SR-A5 · P2 — Opposition : livré et validé par David le 04/11.** Égalités, moyenne des seconds rôles et profils à la volée ; variante alternative importée, lancée puis retour standard éprouvés.
- [x] **SR-A6 · P3 — Rigging : livré et validé par David le 04/11.** David retient le tableau des blessures : 6/10/14 pour Structure 4, Blindage 2 ; flotte, modes, équipement, dommages et biofeedback suivis.

### 7. Clore le lot choisi avant d’en commencer un autre

**Lot concerné par cette validation :** ____________________

- [ ] Les tests ciblés et le cas de recette du lot passent ; les limites restantes sont notées.
- [ ] L’import, la sauvegarde et le Hub ont été vérifiés quand le changement les concerne.
- [ ] David a essayé le résultat ; date et observations : ____________________
- [ ] Le manuel, les preuves, le registre et l’avancement de cette synthèse sont à jour.

**Suivi : 27 lots proposés + 4 contrôles de clôture.** Toutes les cases commencent vides ;
les **177 tests du socle déjà passés** ne valident pas les fonctions futures.
Avant toute modification du code applicatif, vérifier avec David que GM-OS est fermé.

## Vue d'ensemble

**Mise à jour du 12/12/2026 — portées :** les 23 pilotes ci-dessous (Within excepté) reçoivent un bloc `tactical` relu contre le livre, plus le pilote BRP SRD 1.1.0, qui n’a pas de section ici (registre § 349, T21). Chaque ligne compte une entrée 🟠 de plus : livré et réimporté par David le 12/12, essai validé par David le 20/12/2026 : ces entrées sont passées en 🟢.

**Mise à jour du 20/12/2026 — essais des améliorations validés par David :** « tous les essais sont ok », puis « passe tout les tests des améliorations comme fait ». Les essais de David encore attendus dans ce document sont passés en faits sur cette déclaration : portées des pilotes, « Attaquer » dans Combat-OS, correctifs du 24/11, Alien A12 et A14, RuneQuest 2.7.0, Delta Green 2.2.0, Pénombre, Arkeos 2.0.0. **Restent suivis à part**, comme le 04/12 : les cas des campagnes de recette notés NON TESTÉ et l'épreuve de LCARS sur les appareils physiques.

**Mise à jour du 04/12/2026 — dernières validations de David intégrées :** Alien A11 ; Blade Runner (bestiaire, attaque des adversaires et compteur de Santé) ; Nephilim (suggestions sur tablette et consommation des MP) ; NOC-M1 à M4 ; réimport et essai de Rêve de Dragon 2.0.0 et de Star Trek 2.0.0. Les compteurs ci-dessous reflètent ces validations. Alien A12 et les autres essais non confirmés restent suivis séparément.

| Pilote | Avancement | État de la connaissance | Première amélioration ou prochaine étape proposée |
| --- | --- | --- | --- |
| [Maléfices](#maléfices) | 🟢 11 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essayées par David le 20/12.** **Nouveau pilote, fini le 09/12 (registre § 340 à § 344)** ; 2.0.0 puis **2.1.0 réimportés et essayés par David le 09/12** : fiche de PJ reliée (moteur 34, correspondance 49/49), suivi du meneur au moteur sans lien, lames lues en tête de case, Aptitudes physiques baissées par la Constitution au jet et à l'initiative (`min`/`max` dans les formules) ; corpus relu 16/16 ; **2.2.0 livrée le 09/12** (§ 344) : confrontation par tirage d'une lame du Grand Jeu et Grand Art chez le meneur seul, attaque au contact et défense, départage au d20, bestiaire des treize PNJ ; 0 constat ; **2.2.0 réimportée et M5 à M8 essayés par David le 09/12** ; rangée « d20 / Standard » de l'initiative alignée (§ 346) ; **PRV-02 et l'alignement essayés par David le 09/12** ; **Grand Art à plusieurs participants livré le 09/12** (§ 347), **essayé par David le 20/12** ; **jet de la tablette corrigé le 16/12** (§ 1 bis), **essayé par David sur une vraie tablette le 20/12** | Aucun essai en attente ; sujets à auditer ci-dessous |
| [Pendragon](#pendragon) | 🟢 25 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.5.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** Pilote et corpus 2.2.0 essayés (§ 296–309) ; **six modules 2.4.0 essayés par David le 03/12 (§ 310–311)**. Hiver, passions, Honneur, écurie, succession et vie de cour ; identifiants et 452 champs conservés. **04/12 : boucle de relecture commune aux pupitres corrigée**, comparaison des valeurs indépendante de l’ordre des propriétés JSON. [Vidéo et contrôles](2026-12-04-video-explicative-pendragon.md). | Correction : 123 essais ciblés, deux tests de non-régression, types, lint et build validés. Deux prises Electron à vitesse réelle, 33 séquences et rechargement vérifiés ; MP4 livré (26 min 32 s, 12 chapitres), sans audio. **Correction du 04/12 : essai validé par David le 20/12/2026** ; ses validations du 03/12 restent acquises. |
| [Traveller](#traveller) | 🟢 18 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.4.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Nouveau pilote, fini le 26/11, essayé par David le 27/11** (jet, santé, fiche HTML, initiative et portées), 2.0.0 (registre § 278) : **corpus relu 21/21** contre le livre v2.2 (cinq fiches corrigées) ; `jet.traveller` — 2D + MD de la caractéristique + niveau de compétence ou MD−3 (Polyvalent, spécialités), contre le nombre cible, Effet sur six résultats, Coup de pouce ou du sort, durée, actions simultanées, chaîne de tâches ; santé `combat.physiqueTraveller` — END, puis FOR ou DEX, MD recalculés, inconscience et mort, soins répartis ; fiche GM-OS sur 328 des 331 clés, fiche HTML reliée (moteur 30 depuis le 27/11, § 280 : chiffres des caractéristiques et compétences rendus lisibles) ; thème et fiche acceptés 0/0. **27/11, § 279 : La Part des absents**, campagne de douze séances et dix ateliers, 62 cas humains, **testée par David le 27/11** ; 121 contrôles ciblés passent. **Revue du 27/11 :** six améliorations du socle (TRV-A1–A6) et quatre modules candidats (TRV-M1–M4), aucun réalisé | Pilote et campagne essayés par David le 27/11 ; **TRV-A1 et TRV-A2 (§ 282), TRV-A3 à A5 (§ 283), TRV-A6 (§ 284, pilote 2.2.0) livrés et **essayés par David le 27/11** ; **TRV-M1 « Vaisseau et sauts » (§ 285, pilote 2.3.0), TRV-M2 « Commerce » (§ 286) et TRV-M3 « Combat spatial » (§ 287), dans le même module, essayés par David le 28/11** ; **TRV-M4 « Atlas des mondes » (§ 288), dans le même module, essayé par David le 28/11**. Les quatre modules de la revue du 27/11 sont livrés ; **TRV-M5 « Garde Haute : armes lourdes, flottes et escadrons » livré le 28/11 (§ 289) — armement de *Garde Haute* au combat, onglet Flotte, cinq fiches du corpus *Garde Haute* relues ; essayé par David le 28/11** ; **09/12 : corpus *Garde Haute* relu 20 sur 20** (§ 339)  **01/12 : vidéo des cinq ateliers livrée** (§ 295, 26 min 30 s, 33 séquences/69 cartes) ; contrôles Electron et rechargement réalisés, vraie tablette et visionnage humain continu à faire |
| [Pénombre](#pénombre) | 🟢 10 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Nouveau pilote, fini le 22/11**, 2.0.0 (registre § 270) : **corpus relu 19/19** contre le livre (dix-sept fiches corrigées) ; `jet.penombre` — dé harmonique D4 à D12 ou D20 merveilleux, D6 des atouts, un succès par tranche de 4 ; jetons conscience à trois états et réserve collégiale ; relance, réussite mitigée, prolongation, échec ; fausse note, envolée, incident, merveille (partition et timbre) ; effet magique et action collégiale ; fiche HTML au moteur 28 reliée (69 clés), thème et fiche acceptés 0/0. **Validé par David le 22/11** (« tout est testé c'est bon ») **Pilote 2.1.0 le 22/11 (§ 271)** : recompte de la réserve collégiale, **validé par David le 22/11**. **Pilote 2.2.0 le 22/11 (§ 267, T17)** : affrontements dans Combat-OS, bestiaire relié, **validé par David le 23/11** | Rien |
| [Vampire La Mascarade V5](#vampire-la-mascarade-v5) | 🟢 19 · 🟠 0 · 🔴 0 | **16/12 (§ 356) : campagne de recette régénérée avec le pilote 2.3.0, 121 contrôles sur 121 ; cas du corps réécrits, à jouer.** **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Pilote 2.0.0 le 17/11 (§ 259)** : `jet.vampire`, Soif, Compulsion, Volonté, Exaltation ; fiche du livre reliée au moteur 27, maxima calculés, initiative ; **corpus relu 24/24**. **Pilote 2.1.0 le 17/11 (§ 261)** : dégâts « / » et « X » case par case, Affaiblissement −2 dés, torpeur, régénération, relance qui coche un « / », cases de la fiche HTML reliées (137 champs) ; santé en points, ce qui corrige VAM-A01. **Pilote 2.2.0 le 17/11 (§ 262)** : bestiaire forgé conforme au livre (23 créatures) rendu jouable — Santé du livre au combat, groupements nommés des antagonistes simplifiés, « Lancer un test » depuis la fiche d'un adversaire ; catalogue complété (30 objets, p. 304, 378-381) ; corpus rectifié (« Antagonistes simplifiés » p. 370). Sommaire/index et quatre ateliers visuels (§ 257–258). **Campagne préparée (§ 260)** : 12 séances, 6 ateliers, 53 cas NON TESTÉ ; 104 contrôles réussis, un échec VAM-A01 (cinq cases natives au lieu de six) | **Essayé par David le 18/11** (« j'ai fait les tests de vampire marque comme fait ») : rien d'ouvert dans le périmètre livré ; **armure p. 304 et blessures incapacitantes p. 303 livrées le 06/12** à « Appliquer à [cible] » (registre § 329) — essayées par David le 07/12 ; assertion VAM-A01 de la recette laissée à son auteur ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T1 : marge + bonus de l'arme, p. 126, 303-304, armes du catalogue, attaque proposée d'après les groupements) — essai validé par David le 20/12/2026 |
| [Delta Green](#delta-green) | 🟢 12 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **24/11 (§ 275), essai validé par David le 20/12/2026 :** corpus relu 18/18 ; catalogue refait depuis le livre (138 objets, cinq catégories de dépense), pilote 2.2.0 à réimporter avec « Remplacer ». **Pilote 2.1.0 le 13/11 (§ 249)** : les cinq suites validées par David le 13/11 — SAN/rupture/accoutumance (perte directe ou barème), inconscience à 2 PV, létalité et critiques, opposition/expérience, mots du livre. 210 clés de fiche reliées ; quatre boutons harmonisés sur Lancer/Demander à, captures actualisées. Préparation graphique (§ 246). **Recette préparée (§ 248)** conservée : Les dossiers de la pluie, un `.gmos`, 12 séances, 5 ateliers, 36 cas NON TESTÉS ; 59 essais automatiques réussis. | Fonctions et boutons validés par David le 13/11 ; corpus relu 18/18 et catalogue refait le 24/11 (§ 275) — pilote 2.2.0, essai validé par David le 20/12/2026 ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T3 : test de la compétence de l'arme, carte de dégâts réglée d'après le test) — essai validé par David le 20/12/2026 |
| [Alien](#alien) | 🟢 17 · 🟠 1 · 🔴 0 | **22/12 (§ 373) : import et export des préréglages du détecteur M314 par fichier `.m314.json`, module 0.6.0 — livré, essai de David attendu.** **12/12 (§ 349) : portées du pilote 1.13.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** A0–A10 validés ; **A11 réalisé le 14/11, testé et validé par David le 04/12/2026** : cap partagé du détecteur et mouvement rapide des pions, module 0.5.0 / données v5 (§ 250) ; **corpus relu en entier le 14/11** (§ 251 : 27 fiches, 25 corrigées) ; **A12 réalisé le 14/11** : Marines coloniaux, pilote 1.10.0 et cinq tables Table-OS (§ 252) ; **seize fiches de *Building Better Worlds* forgées et relues le 15/11** (§ 253) ; **A13 réalisé et validé le 15/11** : Prospecteur et Artiste, 53 objets au catalogue, 23 tables Table-OS, pilote 1.11.0 (§ 254) ; [film des trois modules, M314 orientable (2 min 57)](../../output/clips/alien-modules-m314-orientable.mp4), 15/11, § 255 ; **« Attaquer » dans Combat-OS livré le 19/11** (§ 263, T10-T12 : créatures et humains, coups préparés sur la cible ; pilote 1.11.0 inchangé, validé le 19/11 : zéro erreur, 34 avertissements de catalogue connus, 7 dés de base + 1 de stress) ; **A14, la colonie de *Building Better Worlds*, livrée le 06/12** : module « La colonie », pilote **1.12.0** (§ 326) | Aucun essai en attente : « Attaquer », A12 et A14 (la colonie), essai validé par David le 20/12/2026. La campagne de recette est un banc d'essai des modules (David, 14/11) ; GM-05 corrigé le 01/11 (§ 200) |
| [Argyropée](#argyropée) | 🟢 12 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.2.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Pilote 2.1.0 le 09/11** (§ 237, § 239) : test d10 de 0 à 9, Panache, action complexe/opposition, Faveur, journée, magie, PNJ/Guigne ; fiche HTML reliée, corpus relu 20/20. **Campagne de recette préparée** (§ 240) : douze séances, six ateliers, 61 cas humains, 120 tests en mémoire. **Deux écarts corrigés le 12/11 (§ 245)** : sous zéro, inconscient à −1 ; d10 d'initiative lu de 0 à 9 | **Pilote 2.1.0, campagne de recette et bestiaire validés par David le 12/11.** Corrections du combat (§ 245) **validées le 12/11** ; rien ne reste à essayer ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T7 : test de la compétence de l'arme, dégâts, parade, protection X/Y usée) — essai validé par David le 20/12/2026 |
| [Barbarians of Lemuria](#barbarians-of-lemuria) | 🟢 6 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.1.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Nouveau pilote, fini le 27/10**, 2.0.0 (registre § 184) : corpus relu, jet contre 9 avec dés de bonus/malus et héroïsme, fiche HTML au moteur 19 reliée, thème contrôlé | Réimport et essai validé par David le 20/12/2026 ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T4 : Vigueur + Mêlée ou Agilité + Tir, dé de l'arme lancé, Coup dévastateur, armure retirée ; bestiaire toujours non relié) — essai validé par David le 20/12/2026 |
| [Blade Runner](#blade-runner) | 🟢 9 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Icônes de l’Humanité et de la Promotion, livrées le 06/12/2026 (registre § 322, pilote 2.2.0) ; réimportées et essayées par David le 06/12.** **Bestiaire relié et attaque des adversaires testés par David le 04/12/2026** (§ 263, T8/T9/T20). **Correctif du 24/11 (§ 273), testé et validé par David le 04/12/2026 :** le compteur générique suit la Santé écrite sur la fiche (forçage). **Fini le 24/10, pilote 2.0.0** (registre § 174) : audit, pupitre, mort et stabilisation, guérison, et au-delà ; **essayé par David le 25/10**. Pilote 2.1.0 livré le 19/11 et réimporté par David le même jour ; validation technique (§ 263, T19) : zéro constat, Agilité C + Armes à feu C en 2D8 | Aucun essai restant dans ces lots livrés. |
| [Chroniques Oubliées Contemporain](#chroniques-oubliées-contemporain) | 🟢 17 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Pilote 2.2.0, 04/11 (§ 215)** : COC-A1 à COC-A6 réalisés et **validés par David le 05/11** ; A4 héroïsme hors test et Légende, A5 choc/séquelle persistants sans seconde jauge, A6 premier ensemble de cinq capacités contextuelles. Deux variantes d20/3d6 ; corpus 19/19 relu, 9 871 tests et deux parcours Electron réussis, neuf captures 2.2 relues (clôture le 05/11). Les acquis 2.0 restent validés depuis le 01/11  ; [clip avec joueur tactile (3 min 52)](../../output/clips/coc-mecanismes-et-tablette.mp4) livré le 06/11 (§227) ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T2 : la cible de la carte en Défenseur et en cible des DM) — essai validé par David le 20/12/2026 |
| [Crimes](#crimes) | 🟢 16 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 1.1.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Testé et confirmé par David le 04/12/2026 :** lots livrés et correctifs de novembre, y compris Combat-OS. **27/11 (§ 281), essayé par David :** chiffres de la fiche HTML lisibles (atteintes, compteurs). **24/11 (§ 273), essai confirmé le 04/12/2026 :** CRI-A01 corrigé (loyauté et appels hors de la charge joueur, recette 135/135), barre de combat sur le Physique actuel sans console ni « Calculer », aperçu figé après « Infliger ». Audit du manuel ; **C0 relu et validé le 23/10, C1 à C3, C5 et C6 livrés et essayés le 22/10** ; **tous les lots livrés et essayés le 23/10** : circonstances, hermétiques, opposition, psychologie et seuils, manœuvres, contacts, fortune, création (registre § 157–161) ; [clip des mécanismes (3 min 54)](../../output/clips/crimes-mecanismes.mp4) livré le06/11, §217 ; **[vidéo complète 16 min 47 s](../../output/videos-explicatives/crimes/2026-11-23-r2/livraison/Crimes-2-GM-OS-1.0.0.mp4) livrée le 23/11**, § 272 (38 séquences, 34 tests ciblés, images relues ; limites CRI-A01 et barre PV)| Aucun essai fonctionnel restant pour ces lots (confirmation de David le 04/12/2026). Recettes exhaustives, corpus et arbitrages manuels : suivis distincts. |
| [Cthulhu Hack](#cthulhu-hack) | 🟢 9 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 1.5.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **09/12/2026 (registre § 335, § 337) : corpus relu 18/18 (13 corrigées), doublon du déclin retiré ; pilote 1.4.0 (consignes de l'IA : Sauvegardes, Avantages, usure, « Oui, mais », Fortune), réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** **Icône de la Santé mentale, livrée le 06/12/2026 (registre § 322, pilote 1.3.0), réimportée et essayée par David le 06/12.** **Testé et confirmé par David le 04/12/2026 :** lots livrés et correctifs de novembre, y compris Combat-OS. **Pilote 1.2.0 livré le 19/11** (registre § 263, T13-T17) : bestiaire du livre, 22 adversaires à dégâts fixes, relus en image ; « Riposte » et Armure des adversaires ; **réimporté par David le 19/11** ; validation finale (T19) : zéro constat, Sauvegarde de Force 12 en 1d20 ; essai confirmé le 04/12/2026. Cinq améliorations livrées et essayées par David le 23/10 contre le livre français (p. 31–32, 34, 42, 50–52), registre § 164 ; campagnes de recette livrées le 25/10 et rattachées aux trois joueurs existants (§ 178) ; [clip des mécanismes (3 min 36)](../../output/clips/cthulhu-hack-mecanismes-et-outils.mp4) livré le 06/11 (§226)| Aucun essai fonctionnel restant (pilote 1.4.0 testé par David le 09/12, lots de novembre confirmés le 04/12/2026). Recettes exhaustives et arbitrages manuels : suivis distincts. |
| [Degenesis](#degenesis) | 🟢 14 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.4.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Nouveau pilote, fini le 30/10**, 2.0.0 (registre § 188) : corpus relu 16/16 contre le livre, réserve de d6 à 4+ avec déclencheurs, échec critique, succès d'office au-delà de 12, Égo et Traumatismes ; deux pistes de santé et attaque mentale dans Combat-OS ; initiative en succès ; fiche HTML au moteur 21 reliée (129/129), thème contrôlé ; lot de recette § 189 : 21 PJ, 66 cas, imports et trois Hub éprouvés. **Fonctions livrées validées par David le 01/11.** ; [clip des mécanismes (3 min 57)](../../output/clips/degenesis-mecanismes-et-outils.mp4) livré le 06/11 (§225) | **DEG-A1 (Égo du round, actions) et DEG-A2 (défense, armure, dégâts nets) livrés le 03/11, pilote 2.1.0, validés par David le 04/11** ; **DEG-A3 (maxima) et DEG-A4 (jets liés) livrés le 04/11, pilote 2.2.0, validés par David le 04/11** ; **DEG-A5 (Sporulation, Brûlure, Potentiels) et DEG-A6 (adversaires à deux pistes) livrés le 04/11, pilote 2.3.0, validés par David le 04/11** : DEG-A1 à DEG-A6 tous faits ; ensuite maxima explicites, jets liés, contamination permanente, adversaires à deux pistes ; socle et GM-05 validés le 01/11 ; NP-C2/NP-C3 livrés, six parcours applicatifs et validation de David (03/11) ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T8 : test de l'arme, bloc « Attaque » sur la cible de la carte, adversaire reconnu) — essai validé par David le 20/12/2026 |
| [Dune](#dune) | 🟢 13 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.1.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Testé et confirmé par David le 04/12/2026 :** lots livrés et correctifs de novembre, y compris Combat-OS. **27/11 (§ 281), essayé par David :** chiffres de la fiche HTML du personnage lisibles (Motivations, compétences). **24/11 (§ 273), essai confirmé le 04/12/2026 :** Détermination /3 sur la carte de combat, absente de celle d'un PNJ (p. 240). D0–D8 et fiches PJ/Maison validés par David le 25/10, pilote 2.0.0 (§ 175–176), corpus relu (§ 173) ; campagne de recette avec Maison et conflits préparés livrée le 26/10 (§ 182) ; [clip des mécanismes et du module (4 min 14)](../../output/clips/dune-mecanismes-et-modules.mp4) livré le 06/11 (§218) ; « Attaquer » un PNJ dans Combat-OS livré le 19/11 (§ 263, T18 ; pilote 2.0.0 inchangé, validé le 19/11 : zéro constat, Combat 6 + principe 6 en 2d20 sous 12)| Aucun essai fonctionnel restant pour ces lots (confirmation de David le 04/12/2026). Recettes exhaustives, corpus et arbitrages manuels : suivis distincts. |
| [Nephilim Légende](#nephilim-légende) | 🟢 12 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.2.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **09/12/2026 (registre § 333, § 337) : corpus relu 21/21 contre le livre et l'errata (17 corrigées) ; pilote 2.1.0 : description de la jauge de Traque, suite « Critique sur un test de Ka » limitée aux Arts, au pentacle et aux constructs (Quintessence p. 154-155) ; réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** **N1–N9 livrés et essayés le 23/10** (registre § 165) ; **essai complémentaire des suggestions sur tablette et de la consommation automatique des MP validé par David le 04/12/2026** (ligne « Essai ») ; campagne et deux laboratoires livrés le 26/10, 70 cas (§ 183) ; [clip des mécanismes (3 min 29)](../../output/clips/nephilim-mecanismes.mp4) livré le 05/11, § 216 | **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T11 : la Menace pour Vécu, carte des dommages du livre, absorption au choix de la cible) — essai validé par David le 20/12/2026 ; à envisager : champs Menace, armes et protection dans un pilote ultérieur |
| [NOC](#noc) | 🟢 15 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.6.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **09/12/2026 (registre § 336, § 337) : corpus relu 18/18 (17 corrigées), *Gangs du Karst* au `livres.json` ; pilote 2.5.0 : plus de malus aux Talents à Recherché et Possédé (p. 253-255), consignes de l'IA « drame baigné d'espoir » (p. 266) ; réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** Neuf points du socle validés le 25/10 ; **NOC-M1 à M4 testés et validés par David le 04/12/2026**, pilote 2.4.0 : Administration, Sources et factions, Archives, Éveil et Transcendance. Vidéo des quatre modules livrée le 30/11 (§ 294), raccord Menace corrigé. | Aucun essai David restant pour NOC-M1 à M4. « Attaquer » dans Combat-OS (§ 267, T14) : essai validé par David le 20/12/2026. Les 62 cas de recette gardent leur suivi distinct. |
| [Rêve de Dragon](#rêve-de-dragon) | 🟢 9 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.2.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **09/12/2026 (registre § 334, § 337) : corpus relu 16/16 contre le livre 2.3.1 (13 corrigées) ; pilote 2.1.0 : consignes de l'IA complétées (difficultés, état général, −17, plus de 100 %, Destinée, Moral) et Destinée (0-7) et Moral (−3 à +3) bornés sur la fiche par la clé neuve `bornes` (choix de David : « sur demande du pilote ») ; réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** **Pilote 2.0.0 réimporté et essayé par David, confirmé le 04/12/2026.** Socle R0–R7, boucle TMR ; **pilote fini le 24/10** (registre § 168, [bilan](2026-10-24-reve-de-dragon-finir.md)) : phases du round, famine/potions, entraînement, Haut-Rêve, calendrier Clock-OS, PNJ ; campagne de recette avec carte TMR et 14 tables livrée le 26/10 (§ 181) ; [clip des mécanismes et TMR (4 min 28)](../../output/clips/reve-de-dragon-mecanismes-et-tmr.mp4) livré le 06/11 (§221) | Les 69 cas de recette et les essais matériels gardent leur suivi distinct ; GM-05 corrigé le 01/11 (§ 200) ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T15 : +dom total du livre, encaissement de la cible rempli ; « Attaquer » ajouté à la carte du Voyageur le même jour, T16) — essai validé par David le 20/12/2026 |
| [RuneQuest](#runequest) | 🟢 21 · 🟠 0 · 🔴 0 | **31/12 : Blessures d'un PNJ soigné ou blessé depuis sa carte corrigées (§ 1 bis) ; essayé par David sur Warhammer, qui partage la correction.** **12/12 (§ 349) : portées du pilote 2.8.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Nouveau pilote, fini le 30/10**, 2.1.0 (registre § 187) : corpus relu 17/17 contre le livre et l'errata, d100 en cinq niveaux, test de caractéristique, résistance, augmentation, opposition, localisation ; coups localisés dans Combat-OS (armure, zone, total, effets) ; fiche HTML au moteur 20 reliée, thème contrôlé. **Fonctions livrées validées par David le 01/11.** | RQ-A1 (2.1.0, 78 cas), RQ-A2 et GM-05 validés par David le 01/11 ; **RQ-A3 (dégâts) et RQ-A4 (rangs d'action) livrés, pilote 2.2.0, validé par David le 03/11 (« ok on a fini RQ-A3 et RQ-A4 qui sont testé »)** ; **RQ-A5 (attributs calculés) et RQ-A6 (magie, inspiration, expérience) livrés le 03/11, pilote 2.3.0 réimporté, validés par David le 03/11 (« ok tout est testé »)** ; NP-C2/NP-C3 livrés, six parcours applicatifs et validation de David (03/11) ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T9 : score de l'arme, « Porter le coup » sur la cible de la carte) — essai validé par David le 20/12/2026 ; **RQ-A7 (combat spirituel) livré, réimporté et essayé par David le 04/12**, pilote **2.4.0** (§ 315, corpus 18/18) ; **RQ-A8 (frapper un esprit, butin de l'esprit vaincu) livré, réimporté et essayé par David le 05/12**, pilote **2.5.0** (§ 316) ; **RQ-A9 (blessures qui durent) livré et essayé par David le 05/12** dans l'application, sans changer le pilote (§ 317) ; **RQ-A10 (possession et exorcisme) livré et essayé par David le 05/12** dans l'application, sans changer le pilote (§ 319) ; **RQ-A11 (la saison, lot 1 : fin de saison, entraînement, recherche, gain de POU et des caractéristiques) livré, réimporté et essayé par David le 05/12**, pilote **2.6.0** (§ 320) ; **RQ-A12 (le Temps sacré, lot 2) livré et essayé par David le 06/12** dans l'application, sans changer le pilote (§ 320, § 321) ; un seul lancer de fin de saison ; corpus relu 20/20 ; **RQ-A13 (les esprits du livre : douze désincarnés du *Bestiaire de Glorantha* et la table de la p. 165, au menu « Esprit du livre ») livré le 06/12**, pilote **2.7.0** (§ 325) — réimport et essai validé par David le 20/12/2026 |
| [Shadowrun Anarchy](#shadowrun-anarchy) | 🟢 13 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.3.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Pilote 2.2.0 livré et validé par David le 04/11**, SR-A4/A5/A6 : planification/flashback/menace, égalités et rôles adverses, rigging et biofeedback séparés ; résistance arbitrée par David, 6/10/14. [Suivi et vérifications](2026-11-04-shadowrun-sr-a4-a6.md), registre § 212. SR-A1/A2/A3 validés le même jour ; socle et recette le 01/11 ; NP-C2/NP-C3 le 03/11. | Rien pour SR-A1 à SR-A6 ; [clip Playwright de 3 min 12](../../output/clips/shadowrun-anarchy-nouveautes.mp4) livré, § 213 ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T10 : compétence de l'arme + Agilité en opposition, VD + succès nets au moniteur de la cible ; un adversaire autonome ne prend plus la VD en cases) — essai validé par David le 20/12/2026 |
| [Star Trek Adventures](#star-trek-adventures) | 🟢 7 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.1.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **09/12/2026 (registre § 338) : corpus relu 15/15, toutes corrigées, 13 sur le fond (Réputation 0-5, avantages de rôle, aide, tâches étendues, treknobabillage réécrit) ; pilote 2.0.0 contrôlé, conforme, rien à réimporter.** **Réimport et essai du pilote 2.0.0 confirmés par David le 04/12/2026.** **27/11 (§ 281), essayé par David :** chiffres de la fiche HTML lisibles (Attributs, Disciplines, Résistance). Pilote et LCARS documentés ; **audit et toutes les améliorations livrés le 23/10** (registre § 167, [audit](2026-10-23-star-trek-ameliorations.md)), pilote 2.0.0, **essai de David validé le 24/10** ; [clip des mécanismes et modules (3 min 51)](../../output/clips/star-trek-mecanismes-et-modules.mp4) livré le 06/11 (§223) | Essais matériels LCARS suivis séparément ; **« Attaquer » dans Combat-OS livré le 23/11** (§ 267, T5 : tâche d'attaque du PNJ payée en Menace, blessure portée sur la cible, Stress ou encaissement) — essai validé par David le 20/12/2026 |
| [Symbaroum](#symbaroum) | 🟢 12 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.1.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Testé et confirmé par David le 04/12/2026 :** lots livrés et correctifs de novembre, y compris Combat-OS. **24/11 (§ 273), essai confirmé le 04/12/2026 :** le cockpit suit l'Endurance écrite sur la fiche (`hpQuiSuitLaFiche`). Audit du livre et de l'export corrigé ; jet corrigé et page du manuel livrés (registre § 145) ; **S1 à S4 livrés le 22/10** (§ 149, 150, 155), essai de David validé ; **S0, S2 et S5 à S9 livrés le 23/10** (§ 166), pilote 2.0.0 ; [clip des mécanismes (2 min 44)](../../output/clips/symbaroum-mecanismes-et-outils.mp4) livré le 06/11 (§222)| Aucun essai fonctionnel restant pour ces lots (confirmation de David le 04/12/2026). Recettes exhaustives, corpus et arbitrages manuels : suivis distincts. |
| [Torg Eternity](#torg-eternity) | 🟢 7 · 🟠 0 · 🔴 0 | **12/12 (§ 349) : portées du pilote 2.1.0 livrées et réimportées le 12/12, essai validé par David le 20/12/2026.** **Testé et confirmé par David le 04/12/2026 :** lots livrés et correctifs de novembre, y compris Combat-OS. **24/11 (§ 274), essai confirmé le 04/12/2026 :** pendant une séance, Fin de scène, Fin d'Acte et Cartes de Cosm ne servent que les héros ajoutés à la séance ; les autres sont nommés, leur main intacte. TORG-A0 à A4 et fiche validés ; clip vérifié ; campagne de recette complète livrée le 08/11, douze séances et 63 cas humains NON TESTÉS ; dix faces Destin disponibles après l’ajout de David| Aucun essai fonctionnel restant pour ces lots (confirmation de David le 04/12/2026). Recettes exhaustives, corpus et arbitrages manuels : suivis distincts. |
| [Arkeos Adventures](#arkeos-adventures) | 🟢 10 · 🟠 1 · 🔴 0 | **17/12 : pilote 2.0.0 fini** (registre § 360) : `jet.arkeos`, la mise d'Audace contre le Danger sans dé, la Fortune au-delà de la moitié, Touches et Baraka écrites sur la fiche ; fiche HTML intégrée au moteur (35) et reliée sur ses 45 clés ; deux gardes neuves dans `controlerLePilote`. Corpus relu 20/20 (§ 359). **18/12 : pilote 2.1.0** (§ 361) : « Affronter » dans Combat-OS (l'adversaire est un Danger), l'Archétype pose les Traits, le Souvenir retire son point d'Intrigue, l'étape s'appelle « Miser », une mise au-delà de l'Audace disponible est refusée (LIM-01 de la recette de Codex). **Recette 2.1.0 refaite le 18/12 (§ 362)** : 142/142 contrôles passent, 71 cas humains NON TESTÉ et dix ateliers. **Vidéo livrée le 18/12 (§ 363)** : 17 min 41 s, six chapitres, combat complet et reprise locale filmés. | ✅ **2.1.0 réimporté et essayé par David le 18/12** : Archétype, Souvenir utile, « Affronter » (« c'est bon, les trois gestes marchent »). **Mise risquée (Fortune) et fiche HTML : essai validé par David le 20/12/2026.** Reste la recette de Codex (§ 362), 71 cas humains NON TESTÉ. Captures refaites le 18/12. Vidéo : 48 cartes et dix témoins finaux examinés ; visionnage humain continu et confort non évalués. |
| [Warhammer](#warhammer) | 🟢 13 · 🟠 0 · 🔴 0 | **01/01/2027 : second chantier clos, essayé par David (§ 389) ; l'Empoignade, le combat monté et le catalogue des Sorts et prières (pilote 2.2.0). 31/12 : Corruption, mutations, Sombre Pacte, prières, magie et silhouettes des créatures livrés avec le pilote 2.1.0.** **31/12 : pilote 2.0.0 livré et essayé par David** (registre § 386) : le d100 et ses Degrés de Réussite, le Test opposé, le coup par zone avec Atouts d'arme, l'Avantage et les États au plateau, Chance, Destin, Détermination et Résilience ; fiche HTML reliée (moteur 36) ; corpus relu contre le livre et l'errata. **Recette § 388** : Le Pont des quittances, douze séances ; révisée le 01/01/2027 pour la 2.2.0 : 112 cas, dont 101 joués et réussis dans l'application, les onze autres et une vraie tablette essayés par David le 01/01/2027. **Vidéo § 390** : MP4 livré, 33 min 13 s, huit chapitres, 40 séquences et 80 cartes sans audio ; décodage et revue en images conformes ; essayée par David le 01/01/2027. | Rien d'ouvert dans la section |
| [Within](#within) | ⏸️ en suspens | Pilote retiré par David (24/10) ; rien à faire tant qu'il ne revient pas | Si le jeu revient : livre, corpus, configuration mécanique vérifiable |

## Arkeos Adventures

**Vidéo explicative livrée le 18/12 (§ 363)** : [Miser et affronter, 17 min 41 s](2026-12-18-video-arkeos-preparation.md),
six chapitres, 24 séquences réelles, 48 cartes françaises sans voix ni accélération. Souvenir
payé, Fortune préparée annoncée, Combat-OS complet (Danger 8 → 7, Audace 12 → 8), rechargement
local conservant Audace 8/Intrigue 2. Prise normale passée, MP4 décodé intégralement, 48 cartes
et dix témoins finaux examinés. **Visionnage humain continu/confort non évalués** ; ceci ne
remplace pas les essais de David, les 71 cas humains ou une tablette physique.

🟢 **18/12/2026 — pilote 2.1.0 (registre § 361) : livré, ✅ réimporté et essayé par David le 18/12** (« c'est bon, les trois gestes marchent » : Archétype, Souvenir utile, « Affronter »). David : « on continuera la suite (combat os, archetype, souvenir, après) », puis « GM-OS est fermé, fais la suite et renomme en Miser ». Même script, même identifiant : `Export Dirvers/corriges/Arkeos-2.1.0.gmos-driver`. Le 2.0.0 reste à côté pour la recette historique ; [la révision 2.1.0](2026-12-18-recette-arkeos-210.md), refaite par Codex, lit maintenant le pilote 2.1.0 et en garde l’empreinte.

🟢 **17/12/2026 — pilote 2.0.0 fini (registre § 360) : livré, essai validé par David le 20/12/2026.** David : « /finir-un-pilote Arkéos », puis « oui » à l'ordre proposé. Pilote forgé exporté le 17/12 (`Arkeos_driver_gmos_1797547835451`, 1.0.0) ; corrigé par `outils/arkeos/finir_arkeos.py` en `Export Dirvers/corriges/Arkeos-2.0.0.gmos-driver`, même identifiant, à réimporter avec **Remplacer**.

**Référence :** [manuel](../User%20Guides/54-Jeu-Arkeos.md), [guide des joueurs](../Player%20Guides/10-Jeu-Arkeos.md) ; registre § 359 (corpus), § 360 (pilote 2.0.0) et § 361 (pilote 2.1.0). Livre : *Manuel du Héros*, PDF = imprimée + 1.

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé lançait un dé à **une face** et exigeait autant de réussites que la difficulté — chaque jet échouait | **Livré le 17/12** : `jet.arkeos` (`systemes/arkeos.ts`, `ArkeosAuJet.tsx`) : mise d'Audace + bonus d'Archétype du Trait + Atout, Ressource, fétiche, Vécu, Souvenir contre un Danger de 4 à 24 ; aucun dé sans risque ; libellés de marge du livre (p. 7, 37-44, 56) |
| 🟢 P1 | Prendre des risques et la Fortune | **Livré le 17/12** : au-delà de la moitié de l'Audace disponible (immobilisée déduite), ou de la Réminiscience sur une technologie antédiluvienne ; d6 puis d10, Mauvaise Fortune = échec, bonus de Bonne Fortune sur l'action ou la marge appliqués, les autres nommés (p. 40-47, 52, 77) |
| 🟢 P1 | Touches, blessure grave, Baraka | **Livré le 17/12** : Touches modulées par l'écart d'Amplitude, « Encaisser » écrit l'Audace de la fiche et l'état du héros ; Baraka gagnée ou perdue sur l'égalité (p. 53, 56-62) |
| 🟢 P1 | La fiche HTML reliée | **Livré le 17/12** : gabarit `arkeos-adventures-fr` dans le moteur (version 35, `outils/arkeos/integrer_au_moteur.mjs`), flèches des cases nombre masquées ; `docs/systems/arkeos/fiche/correspondance.json`, 45 clés sur 45 (portraits absents) ; fiche GM-OS sur ces clés |
| 🟢 P1 | Identité, thème et bannière | Livrés par GM-OS Studio le 17/12 (ci-dessous) ; essai validé par David le 20/12/2026 |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 17/12** : 20/20, sept corrigées (§ 359) |
| 🟢 P1 | L'adversaire dans Combat-OS | **Livré le 18/12, essayé par David le 18/12** : geste « Affronter » (`AffrontementDArkeos.tsx`, `jetDuCombattant.ts`) ; le Danger est la jauge de l'adversaire, le héros visé mise depuis sa fiche ; « Encaisser » écrit son Audace, « Infliger » retire les Touches du Danger ; le Meneur ne lance rien (p. 37, 55-58) |
| 🟢 P1 | L'Archétype pose les Traits | **Livré le 18/12, essayé par David le 18/12** : champ `remplit` des menus du gabarit (`choixQuiRemplit.ts`), lu par l'éditeur du MJ et la fiche des PNJ ; six Archétypes du livre (p. 7) ; garde dans `controlerLePilote` |
| 🟢 P1 | Le Souvenir utile coûte un point d'Intrigue | **Livré le 18/12, essayé par David le 18/12** : `jet.arkeos.intrigue` désigne la jauge des héros ; le point se retire à la mise, la case se grise à jauge vide (p. 26, 50) |
| 🟢 P1 | « Miser », et une mise bornée | **Livré le 18/12, essayé par David le 18/12** : l'étape 3 s'appelle « Miser » ; une mise au-delà de l'Audace disponible garde le bouton éteint (p. 40, 45), au panneau et dans Combat-OS — LIM-01 de la recette de Codex |
| 🟠 Essai | Campagne complète de recette 2.1.0 | **Refaite le 18/12 (§ 362)** : un .gmos, 12 séances, 10 ateliers, 71 cas NON TESTÉ ; 142/142 contrôles passent, zéro échec. Nexus en mémoire, fiche, GM-05, Souvenir, Archétypes, Affronter et LIM-01 éprouvés ; Electron, Hub et essai humain restent non exécutés. |

**Garde commune livrée en chemin :** `controlerLePilote` refuse un dé à moins de deux faces (`jet.reserve.faces`) et contrôle le bloc `jet.arkeos` ; l'ancien export est désormais signalé.

**Reste :** essayer une mise risquée (Fortune) et la fiche HTML ; la recette de Codex (§ 362). Restent à la main : les gains d'Intrigue de la Bonne Fortune, la division d'une mise entre plusieurs adversaires, les cartes cachées. L'essai `outils/campagnes-de-recette/arkeos-limites.test.tsx` de Codex cherche encore le bouton « Lancer » : à passer à « Miser » (son fichier).

**Sujets à auditer :** un module des Défis (Danger, Complications, Touches infligées jusqu'à zéro) ; les cartes Atout, Faiblesse, Ressource et Vécu comme catalogue ; l'effet de Bonne Fortune « prochaine action » reporté au jet suivant.

**Cas témoin :** mise 6, Action 1, un Atout (+2) et une Ressource (+2) contre un Danger de 10 : 11, marge +1, « Ouf ! De justesse », sans dé (p. 41). Mise 7 sur 12 : la Fortune se tire (p. 40).

### Préparation par GM-OS Studio — 17/12/2026

**17/12/2026 — atelier GM-OS Studio, éléments visuels livrés, intégration du pilote à faire.**
Références : les PDF de thème, d’identité visuelle et de fiche dans `docs/Reference/Arkeos Adventure/`.
Thème déposé dans `docs/systems/arkeos/theme/` : accepté v1.8 sans erreur ni avertissement,
texte/fond 12,52:1, texte/surface 14,38:1. Bannière `docs/systems/arkeos/Arkeos Band.jpg`,
2400 × 600 px et 132 023 octets, agrandissement de 10,5 % autorisé par David. STYLE / AVOID
validé, 48/13 mots. Fiche blanche fidèle au PDF, deux pages paysage, 45 zones/45 clés,
nouveau gabarit `arkeos-adventures-fr` : accepté sans erreur, avertissements « gabarit nouveau »
et « correspondance absente ». Playwright hors ligne : saisie, sauvegarde, portraits,
JSON, zoom, Zones et impression de deux pages éprouvés sans erreur JavaScript.

| État | Sujet | Livré et reste à faire |
| --- | --- | --- |
| 🟠 P1 | Identité et fiche du futur pilote | Fichiers et preuves livrés ; sélectionner la bannière, copier STYLE / AVOID, importer le gabarit et créer sa correspondance ; éprouver le thème dans GM-OS et les allers-retours de la fiche. Aucun export de pilote ni aucune intégration moteur annoncés comme réalisés. |

[Livraison et reprise détaillées](../../output/gmos-studio/arkeos-adventure/LIRE-MOI.md),
[validation thème](../../output/gmos-studio/arkeos-adventure/validation-theme.json),
[validation fiche](../../output/gmos-studio/arkeos-adventure/validation-fiche.json),
[contrôles Playwright](../../output/gmos-studio/arkeos-adventure/verification-fiche.json).
Le pilote et les vues tablette n’étant pas créés par cet atelier, les manuels par jeu et les
captures applicatives restent à fournir lors de leur intégration, après vérification des droits.

## Alien

🟠 **22/12/2026 — A15, importer et exporter les préréglages du détecteur M314 (registre § 373, [spécification](2026-12-22-alien-detecteur-import-export-des-plans.md)) : livré, essai de David attendu.** Demande de David après la saisie à la main des 32 zones du Cheiron : un préréglage complet s'exporte en fichier `.m314.json` et s'importe comme **nouveau** préréglage, sans toucher au plan en cours. Module 0.6.0, aucun pilote à réimporter. Vérifié : 29 essais neufs, 624 essais des modules du jeu, `tsc -b`, lint, vérification du module et e2e Electron (export par téléchargement, import, redémarrage). Le relevé du Cheiron (`output/alien/plans-m314/cheiron.m314.json`) s'importe : 32 zones, 35 passages. Après le premier essai de David, l'écrasement d'un préréglage se confirme (panneau commun des trois modules) et les plans serrés se dessinent en numéros avec une légende. Puis le pupitre est réagencé d'après une maquette Stitch ([note](2026-12-22-alien-pupitre-m314-prompt-stitch.md)) : instrument à gauche, plan et déplacements à droite, préparation et préréglages en cartes ; 5 460 → 2 915 px de haut, libellés inchangés, e2e Alien verts. Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Alien.md).

🟢 **12/12/2026 — portées du pilote 1.13.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en zones (la bande se choisit au pupitre). Source : livre de base, Catégories de portée (corpus alien/rules/distances-et-portees.md). Fichier `Export Dirvers/corriges/Alien-1.13.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Alien.md).

**A14, la colonie de *Building Better Worlds* — 06/12/2026 (registre § 326)** : David, le 06/12, « Commite pousse et
continue sur alien », sur la [spécification](2026-12-06-alien-la-colonie.md) (Q1 « Fiche et Cycle », Q2 « Catalogue
transcrit », Q3 « GM-OS lance », Q4 « Lecture seule », dessin « A corrigé »). Cinquième module du jeu, **« La colonie »**
(`outils/alien/modules/colonie/` : catalogue des 72 initiatives, des niveaux, missions, sponsors, incidents et postes, relus
en image p. 279-288 ; moteur à sept commandes au meneur) : fondation en cinq étapes, fiche, « Lancer » un attribut, fin de
Cycle en quatre phases confirmées (incidents et effets hostiles, tests des officiers dont la réserve se lit sur la fiche du
PJ titulaire — `colonieAlien/reserveDesOfficiers.ts`, attribut + compétence clé —, évolution et échec, initiatives dans les
quotas), dés gardés à la reprise, tablette en lecture seule. Pilote **1.12.0** (`outils/alien/ajouter-colonie.mjs`, depuis
l'export de David du 21/11 ; seule la liste des modules change). Manuels 53 et 54 (§ « La colonie »), captures
`jeu-alien-colonie-fonder` et `jeu-alien-colonie-cycle`. **Vérifié** : 49 essais de la colonie (catalogue 19, moteur 20,
réserve 4, écran 6), 3 dans l'hôte (sauvegarde, reprise sans relance, tablette refusée), pilote 7 verts, modules
595 verts, `tsc -b` et eslint propres, scène e2e de la colonie passée. **Reste** : réimporter la 1.12.0 avec « Remplacer »,
fonder une colonie et jouer un Cycle à la table (C14, C15) ; revoir les choix faits là où le livre se tait (effet d'une
politique au lancement seulement, poste vacant sans test).

**Combat-OS, l'attaque des créatures — 19/11 (registre § 263, T10 et T20)** : « Attaquer » paraît
sur la carte d'une créature déclarée xénomorphe qui a ses lignes d'attaques ou sa table ; la fiche
s'ouvre sur le tirage au D6 (ou au choix de Maman), cible de la carte en tête, mêmes sources que le
bloc « Xénomorphe » (lignes de l'espèce puis table du jeu), attaque notée au suivi et au journal.
Vérifié sur la vraie table du jeu dans une instance jetable (« 3 — Enlèvement … 10 dés de base,
Dégâts 1 »). T20 : la barre « Points de vie » du Rôdeur dit 6/6, comme « Santé xénomorphe », et
les jauges humaines (Stress, Air…) ne s'affichent plus sur une créature du livre. T11 : quand
l'attaque dit « N dés de base, Dégâts M », la réserve se lance et « Appliquer à [cible] » calcule
Dégâts M + succès − 1 (perforant et test opposé signalés) — vérifié sur la vraie table (« Enlèvement,
10 dés, 5 succès → 5 »). T12 : « Attaquer » sur un humain ou un synthétique ouvre son jet, attaque
proposée selon sa première arme de fiche (Agilité + Combat à distance, ou Force + Combat rapproché
au Contact), arme présélectionnée au panneau (`preparerLeTir`) ; tout coup — d'un humain ou d'une
créature — se **prépare** sur la carte de la cible (`CoupAlien`), où sa Protection se lance avant les
dégâts. Vérifié dans une instance jetable : « Base 5 + arme 2 → 7 dés », « Coup de 2 préparé sur la
carte de Vasquez ». Pilote 1.11.0 inchangé. **Essai validé par David le 20/12/2026.**

**Vidéo des trois modules — 15/11 (§ 255)** : [MP4 de 2 min 57](../../output/clips/alien-modules-m314-orientable.mp4),
pilote 1.11.0 et détecteur 0.5.0. Échange privé MU/TH/UR, détail du M314 orientable
(cap partagé, cône, immobilité et relevé payé), ordre spatial transmis puis révélé,
préréglage enregistré. Vrais clients Electron/Hub, 23 événements tactiles émulés,
31 images de contrôle et six raccords relus ; aucun essai physique revendiqué.
**A11 testé et validé par David le 04/12/2026.** A12 : essai validé par David le 20/12/2026.

**Corpus relu en entier — 14/11 (§ 251)** : 27 fiches contre le livre de base, *Building Better Worlds* et *Cœur de Ténèbre* ;
22 + 2 + 1 corrigées sur le fond (36 blessures critiques et non 46, synthétiques Brisés, stress par attaque, pages refaites).
Plus aucune fiche `relu: false` hors de l'archive `rules-v1/`. [Bilan](2026-11-14-alien-relecture-du-corpus.md).

**Building Better Worlds, seize fiches — 15/11 (§ 253)** : forgées par David le matin, relues l'après-midi contre le livre
(édition anglaise, PDF = imprimée + 4, tableaux des p. 59, 62, 65, 77, 90, 93 lus en image). Toutes corrigées : tableau des
classes de vaisseaux mal réparti, Affiance et Deucalion absents, jets d'incident de colonie (le plus haut gardé, pas « le pire »),
règles de la campagne *The Lost Worlds* données pour générales, fiche de l'intermède qui parlait des planètes ; tables du livre
ajoutées (trouvailles de prospection, brèches de combinaison, terrain régional, potentiel, personnalité, incidents de colonie,
missions). Le corpus d'Alien n'a toujours aucune fiche `relu: false`. [Bilan](2026-11-15-alien-building-better-worlds-relecture.md).
L'étape 2 suit le même jour (A13 ci-dessous).

**A13, Building Better Worlds — 15/11 (§ 254)** : étape 2 de la Forge des suppléments. Pilote **1.11.0** (depuis la 1.10.0,
donc avec A12) : carrières Prospecteur et Artiste ; **53 objets** au catalogue par la fonction de la Forge
(`remplirDepuisLesFiches`), dix avec un effet rappelé au jet ; **23 tables** Table-OS (motivations, prospection,
aiguillon, brèches, intermède, quatorze tables de planète, sponsors, mission, incidents de colonie). Script
`outils/alien/ameliorer-pilote-a13-building-better-worlds.mjs`, essai `outils/alien/pilote.test.ts`. **Validé par David
le 15/11** (« oui c'est concluant »). La colonie (attributs, initiatives, Cycle) est devenue A14 (06/12, ci-dessus).
Pas de capture.

**A12, Marines coloniaux — 14/11 (§ 252)** : étape 2 de la Forge des suppléments pour *Colonial Marines*. Pilote **1.10.0** :
section de fiche Spécialité militaire (dix SM), Statut (tables A, A+B ou C), Grade, Événements de terrain ; cinq tables du
supplément dans Table-OS (terrain A, B, C en D66, temps libre 2D6 et D6). Script `outils/alien/ameliorer-pilote-a12-colonial-marines.mjs`,
essai `outils/alien/pilote.test.ts`. **Essai validé par David le 20/12/2026** (réimport avec Remplacer, tirage d'une table de terrain). Pas de capture.

**Reprise du détecteur — 14/11, A11 (§ 250)** : David demande « ok on va commencer » après
les deux premières pistes du second examen de GM Codex. Il choisit l'orientation manuelle
par « Le porteur et le meneur » et « Oui, une commande rapide par pion » pour le mouvement.
[Bilan](2026-11-14-alien-detecteur-orientation.md) : geste rapide et cône réalisés, filtrage
chez le meneur sur le relevé privé du dernier scan, sans second paiement. Les maquettes corrigées
sont adoptées par David. **Module 0.5.0 / données v5, testé et validé par David le 04/12/2026** : migrations v1–v4,
droits du porteur, 242 tests ciblés, 7 vérifications autonomes, types/lint/build et 7 parcours
Playwright réussis ; six captures réelles relues. A0–A10 restent validés ; aucun pilote à réimporter.

**Clip Playwright livré le 06/11/2026 :** [MP4 de 3 min 08](../../output/clips/alien-mecanismes-modules-et-tablette.mp4), neuf chapitres : réserve de base et Stress, forçage et Point de Récit en mode Cinéma ; Panique provisoire puis Figé10 annulant l’action ; Air8 testé à six dés et ramené à6 ; Conestoga du catalogue, poste Senseurs et ordres secrets ; M314 raccordé au plan privé et batterie ; vrai Hub tactile, test et question /M ; réponse privée du MJ ; lecture des échos et ordre spatial du joueur ; révélation et historique MJ. Pilote1.9.0 inchangé ; les trois modules réels sont filmés. Vrai Hub HTTP/WebSocket dans Edge jetable, contexte mobile/tactile 768×1024 sans appBridge ; 15 événements touchstart reçus. Test reçu au MJ, question /M reçue, réponse du meneur lue, écho sans noms privés et ordre de verrouillage reçu côté MJ. Touchers par tap(), saisies et choix par contrôles HTML ; pas de clavier tactile natif filmé. Deux séquences tactiles alternent avec le pupitre MJ ; quatre raccords contrôlés. [Repères et vérifications](../../output/clips/alien/README.md), registre §228. Dix-huit scènes et vingt-huit images du film relues. Démonstration ciblée : pas de recette exhaustive du pilote, ni combat spatial complet (arrêt après révélation), ni blessures/soins, xénomorphes, équipement/catalogue, fin d’acte ou progression complète. Personnages et dés du panneau préparés ; test de batterie M314 aléatoire. Aucun appareil physique utilisé.

**Données de recette livrées le 26/10/2026** ([bilan](2026-10-26-campagne-recette-alien.md),
registre § 180) : enquête **La dernière relève d’Orphée**, trois PJ pour les joueurs existants
Thomas/Marie/Lucas, deux laboratoires et **74 cas manuels**. MU/TH/UR, M314 et combat spatial
déjà préparés dans les trois archives ; 17 contrôles de données, import et neuf ouvertures de
modules sur trois vrais Hub vérifiés. **Seule l’assertion transversale GM-05 échouait** (secrets
de séance diffusés) : corrigé et validé le 01/11 (§ 200). Préparations privées des modules filtrées.
Cette campagne est un **banc d'essai des modules, pas une campagne à jouer** (David, 14/11). Aucune modification des lots A0–A10 ni du code applicatif dans ce paquet.

**Références :** [audit détaillé](2026-10-19-alien-propositions.md) et
[registre A0–A8](2026-10-19-registre-ameliorations-alien.md), qui fait foi pour leur avancement.
L'analyse concerne le livre de base français et ses errata, sans mélange avec Evolved Edition.

**Mise à jour du 20/10 :** David engage A0/A1 et confirme GM-OS fermé. Export réel à
7 sections et 40 champs contrôlé ; corrigé 1.1.0 dans `Export Dirvers/corriges/`.
Annulation à 10+, effets, contagion, Stress après dégâts et bilan de traumatisme sont
livrés : 867 tests de régression, types, construction et lint ciblé réussis ; recette
Electron et vrai Hub Edge à 360/768/1 180 px validée, captures relues.
[État et preuves A0/A1](2026-10-20-alien-a0-a1.md).
David valide son essai A0/A1 le 20/10 (« ok j'ai fais le test c'est bien ») et demande A2.
A2 est livré en v1.2.0 : armes Bonus/Dégâts/Portée reliées à l'HTML, modificateurs signés,
aide, réserve sans plafond artificiel, opposition et budget d'éclats persistant.
Le corrigé conserve les 40 champs et en ajoute trois (43 au total). **1 005 tests**,
types, construction et lint ciblé réussis ; parcours Electron et Hub à trois tailles validé.
Voir le [bilan A2](2026-10-20-alien-a2.md). Le 21/10, David valide A2 (« ok A2 est testé
c'est bien, on fait A3 »). A3 est livré le 21/10 en v1.3.0 : tir automatique,
chargeurs, protection, critiques humains, Brisé, Trépas, soins séparés et guérison.
Le champ `armes_proprietes` porte le total à 44 ; les 42 liens HTML sont conservés.
**1 330 tests**, types, construction et lint ciblé réussis ; recette Electron,
carte de combat et vrai Hub à trois tailles réussie, onze captures relues, vrai Hub à 360/768/1 180 px.
Voir le [bilan A3](2026-10-21-alien-a3.md). **Essai A3 de David validé le 21/10** :
« ok c'est bon pour A3, commit et pousse ».

**21/10, reprise A4 :** David demande « reprend le travail, on va reprendre avec A4 »
et confirme GM-OS fermé. A4 est réalisé : synthétiques sans Stress/Panique/forçage,
critiques D6 persistants, aggravation du résultat immédiatement répété, activité selon
les avaries, Arrêt du système, réactivation et réparation Comtech distinctes,
trauma permanent conservé et immunités. Export v1.4.0, mêmes 44 champs et liens HTML.
**1 439 tests**, types, construction et lint ciblé sans erreur ; recette Electron,
carte de combat et vrai Hub Edge à trois tailles réussie, cinq captures relues et
ajoutées au manuel. Essai de David validé le 21/10. Voir le [bilan A4](2026-10-21-alien-a4.md).
A5 est demandé ensuite par David le 21/10 (« on va continuer avec A5 »), GM-OS confirmé
fermé : réserves individuelles/collectives, échéances, quatre états reliés à l'HTML,
restrictions de récupération, radiations temporaires/permanentes et encombrement réalisés.
Export **1.5.0**, **49 champs et 46 liens** ; types, build, lint ciblé et **1 460 tests**
réussis. Recette finale Electron/combat/Hub à trois tailles réussie, huit captures A5
relues et ajoutées au manuel. Voir le [bilan A5](2026-10-21-alien-a5.md).
**Essais A4 et A5 validés par David le 21/10** : « ok A4 et A5 tester c'est bon ».
David demande ensuite « on va continuer avec A6 et A7 » et confirme GM-OS fermé :
**A6/A7 livrés et contrôlés le 22/10**, après sa reprise « continue ».
A6 suit les actions/réactions, les cartes multiples d'une seule créature, ses critiques
et le sang acide XX121. A7 suit objectifs privés, fins d'acte, bilans PX, apprentissage,
Camarade/Rival et fétiche par période. Les circonstances et conséquences narratives
restent confirmées par Maman.
Exports **1.6.0 et 1.7.0**, ce dernier incluant A0–A6, **49 champs et 46 liens HTML**.
**1 567 tests dans 119 fichiers**, types/build et lint ciblé sans erreur ; recette réelle
A0–A7 Electron/combat/Hub à trois tailles réussie, neuf captures relues et intégrées.
Objectifs absents du flux public, remise privée retrouvée à la reconnexion ; réponses
du bilan et achats conservés sans double attribution. Voir le
[bilan A6/A7](2026-10-21-alien-a6-a7.md) et la
[passation du 22/10](Archive/2026-10-22-etat-et-reprise-codex-alien-a6-a7.md).
**Essais A6/A7 validés par David le 22/10** : « ca marche pour A6 et A7, commit et pousse, après tu fais A8, GM-OS est fermé ». Commit `3cffff3d` poussé après typage, lint global, 8 590 tests et build réussis ; A8 engagé ensuite.

**A8 livré et contrôlé le 22/10 :** mode discret optionnel du M314, zones et pions privés,
déplacements par Tour, scan unique et batterie propre ; dossiers d'acte et objectifs privés
dans MU/TH/UR. Export **1.8.0** incluant A0–A7, **49 champs et 46 liens** conservés.
**173 tests/21 fichiers, 74 vérifications autonomes**, types/build/lint ciblé réussis ;
recette réelle A8 et quatre parcours existants Electron/Hub réussis, six captures relues.
Les Tours écoulés sont reportés explicitement dans A5 ; détection et combat restent arbitrés
par Maman. Voir le [bilan A8](2026-10-22-alien-a8.md) et la
[passation](Archive/2026-10-22-etat-et-reprise-codex-alien-a8.md). **Essai A8 de David validé le 23/10** (« ca marche A8 est testé ») ;
réalisation A8 commitée dans `8b314bf5` avec les exports corrigés A4–A8, à la demande
de David du 22/10 (« commit tout ce qu'il reste sous ta responsabilité »), et poussée depuis.

**Déjà disponible :** réserve de base et Stress, forçage, test et cumul des paniques,
Points de Récit, gestes de repos/objet fétiche, santé raccordée, initiative par cartes,
fiche HTML, MU/TH/UR et détecteur de mouvement. Ces outils ne sont pas à reconstruire.

| Lot | Priorité | Amélioration possible |
| --- | --- | --- |
| 🟢 A0 | Livré et essayé | Export réel, identifiants et correspondance vérifiés ; Santé raccordée ; errata et référence de Panique corrigés. Essai de David validé le 20/10 |
| 🟢 A1 | Livré et essayé | Verdict, effets, contagion, Stress après dégâts et bilan de traumatisme vérifiés ; durées et conséquences narratives validées par Maman. Essai de David validé le 20/10 |
| 🟢 A2 | Livré et essayé | Bonus/Dégâts/Portée reliés ; modificateurs signés et aide (max. 3), bonus conservés au-delà de dix dés ; opposition, défenseur sans forçage et budget des actions d'éclat conservés. Essai de David validé le 21/10 |
| 🟢 A3 | Livré et essayé | Tir automatique et cibles secondaires, chargeurs/rechargement, protection avant dégâts, vrais D66 humains, Brisé, échéances de Trépas et soins séparés. Temps de jeu et résultats médicaux confirmés par Maman ; PNJ humain déclaré explicitement — depuis le 09/11, humain par défaut quand sa fiche porte une Santé, et sa console de dommage la suit (registre § 242, essai validé par David le 20/12/2026). Contrôlé et essai de David validé le 21/10 |
| 🟢 A4 | Livré et essayé | Aucun Stress/Panique/forçage ; D6 synthétiques persistants, avaries et activité, réactivation puis réparation Comtech, immunités et trauma conservé. 1 439 tests et recette Electron/Hub réussis le 21/10 ; essai de David validé le 21/10 |
| 🟢 A5 | Livré et essayé | Tests de Réserve sans Panique, stocks individuels/collectifs, échéances et reçus ; états HTML et restrictions, Rads permanents et surplus, charge sur masses confirmées. 1 460 tests et recette Electron/combat/Hub réussis le 21/10 ; huit captures relues ; essai de David validé le 21/10 |
| 🟢 A6 | Livré et essayé | Actions lentes/rapides, réactions et surveillance ; cartes selon la Vitesse avec une seule Santé ; attaques, critiques D6 et acide XX121. Contrôlé le 22/10 ; arbitrage narratif par Maman |
| 🟢 A7 | Livré et essayé | Objectifs remis en privé par acte, Récit Cinéma, bilan PX conservé, achats et apprentissage uniques, Camarade/Rival et fétiche par période. Contrôlé le 22/10 |
| 🟢 A8 | Livré et essayé | Détecteur raccordé en option au plan privé, déplacements par Tour, mouvements à portée et batterie M314 ; dossiers d'acte et remise privée dans MU/TH/UR. Contrôlé le 22/10 ; combat spatial séparé |

| 🟢 A9 | **Livré et essayé le 23/10** | Combat spatial (p. 188-201) : vaisseaux du livre ou libres, postes tenus par les PJ, Tours en quatre phases, ordres secrets depuis la tablette, verrouillage, pilotage, tirs, Protection, coque, avaries D66/2D6 (errata 55), réparations d'urgence, Panique spatiale ; pilote 1.9.0. Plan privé d'A8 affiché dès la première zone. Recette réelle Electron et Hub Edge, deux captures |
| 🟢 A10 | **Livré et essayé le 23/10** | Préréglages et remise à zéro des trois modules (MU/TH/UR, détecteur, combat spatial) : la préparation complète sous un nom, rappel et suppression confirmés, remise à zéro qui garde les préréglages ; exemple « relais à sept salles » pour le mode discret. Aucun pilote à réimporter. 10 essais du moteur, 2 d'écran, recette réelle Electron (`e2e/prereglagesAlien.spec.ts`, redémarrage compris), une capture ; suite complète 8 845 essais verts |
| 🟢 A11 | **Réalisé le 14/11, testé et validé par David le 04/12/2026** | Commande rapide En mouvement/Immobile et cône orientable par le porteur désigné et Maman ; relevé privé filtré, scan payé conservé, migrations et droits vérifiés. Module 0.5.0 / données v5 ; 242 tests, 7 parcours réels, six captures. [Bilan et T9](2026-11-14-alien-detecteur-orientation.md), registre § 250 |
| 🟢 A14 | **Livré le 06/12/2026, essai validé par David le 20/12/2026** | La colonie de *Building Better Worlds* (p. 279-288), module `alien-colonie` et pilote 1.12.0 (registre § 326, [spécification](2026-12-06-alien-la-colonie.md)) : fondation en cinq étapes, fiche, « Lancer » un attribut, fin de Cycle en quatre phases confirmées, réserve des officiers lue sur la fiche du PJ, « Forcer » seulement avec l'I.A., dés gardés à la reprise, tablette en lecture seule. Le parcours C14, C15 (fonder une colonie, jouer un Cycle) est compris dans cet essai. |
| 🟠 A15 | **Livré le 22/12/2026, essai de David attendu** | Import et export des préréglages du détecteur M314 par fichier `.m314.json` : préréglage complet, import toujours en nouveau préréglage, faute nommée, joueur qui oriente jamais transporté (registre § 373, [spécification](2026-12-22-alien-detecteur-import-export-des-plans.md)). Module 0.6.0, sans réimport |

**A9 livré le 23/10 (registre § 162)**, demande de David : *« on va faire la suite d'Alien, je voudrais aussi finir Alien aujourd'hui »* ; périmètre « complet ». Module `alien-combat-spatial` (`outils/alien/modules/combat-spatial/`), écrans `src/modules/modulesDuJeu/combatSpatial/`, pilote `Export Dirvers/corriges/Alien_driver_gmos_combat-spatial.gmos-driver` (`outils/alien/ajouter-combat-spatial.mjs`). Réimporté ; **essai de David validé le 23/10** (« tout est testé, tu peux faire les commit et pousser »). Points tranchés : avarie mineure dès un point (table contre texte), contremesures dès la portée Courte, amarrage aux vélocités égales ; réactions et oppositions sans forçage. Le 23/10 aussi : les cases à cocher du poste MU/TH/UR montrent de nouveau leur coche.

**A10 livré le 23/10 (registre § 163)**, demande de David : *« je veux pouvoir faire des pré-reglages et aussi avoir un bouton de reset pour tout remettre à zéro (pour les 3 modules MU/TH/UR) »* ; choix : préparation complète, remise à zéro qui garde les préréglages, exemple du relais livré. Logique commune `outils/alien/modules/prereglages.mjs`, panneau commun `prereglages-vues.mjs` ; données MU/TH/UR v5, détecteur v4, combat spatial v2, migrées sans perte. **Essai de David validé le 23/10** (« A10 testé, c'est bon. Commit et pousse »).
**Bestiaire du livre de base, livré le 06/11 (registre § 210)** : la fiche forgée par David
n'était pas lue (en-tête « Créature / Stade ») et n'avait ni Mobilité, ni Observation, ni tables
d'attaques. Le chapitre 11 est transcrit depuis le PDF, tableau par tableau (p. 295-322) :
`docs/systems/alien/rules/bestiaire-du-livre-de-base.md`, **27 créatures** (Néomorphes,
Xénomorphes XX121, autres espèces), chacune reliée à l'une des onze tables d'attaques du jeu par
la nouvelle colonne « Table d'attaques ». Corrigés en même temps : le faux écart sur des attaques
identiques, et la reconnaissance d'un en-tête qui *commence* par « Créature ». **Essai validé
par David le 20/12/2026** : « Remplir depuis le corpus » dans la section Bestiaire, puis poser un Drone. **Chargé par
David, validé le 12/11.**

**Bestiaires des suppléments et console des PNJ, livrés le 09/11, validés par David le 12/11**
(registre § 241, § 242) : Cœur de Ténèbre relu (8 créatures, 4 tables), la Forge des suppléments
ramenée sous la limite du carnet et le bestiaire de Building Better Worlds reforgé (fiche `relu: false`) ;
la console de dommage d'un PNJ suit sa Santé (Dr Webb à 2/2), carrières complétées par David.

**Cas témoin :** des six suivis d'une Panique effective de 10 annulent l'action ; un Point
de Récit ne doit pas contourner cette conséquence. L'export réel a été vérifié le 20/10.

## Argyropée

🟢 **12/12/2026 — portées du pilote 2.2.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : livre 2, p. 89–98 (armement) ; au-delà de sa portée efficace, chaque arme a son propre malus. Fichier `Export Dirvers/corriges/Argyropee-2.2.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Argyropee.md).

**Référence :** [manuel 2.1.0](../User%20Guides/54-Jeu-Argyropee.md) ; registre § 237 et § 239.
**Statut : fini le 08/11/2026**, complété le 09/11 contre le livre 2 *Règles & Bestiaire* (`livres.json`, page du PDF = imprimée + 1) ;
pilote **2.1.0** (`Export Dirvers/corriges/Argyropee-2.1.0.gmos-driver`, `outils/argyropee/finir_argyropee.mjs`), à réimporter avec **Remplacer**.

**Livré par David le 08/11 :** le pilote forgé, le thème `argyropee` (accepté 0/0), la fiche HTML
`argyropee-fr` et les fiches du bestiaire et de l'équipement forgées (lot GM-OS Studio, note
`2026-11-08-argyropee-gmos-studio.md`).

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le test : le pilote forgé comparait le d10 seul à « compétence + métier » et exigeait dix réussites d'un dé — tout échouait | **Livré le 08/11** : `jet.argyropee`, d10 lu de 0 à 9 + compétence + métier choisi au jet + modificateur cumulé + entraide, cinq paliers ; 0 ou moins échec critique (décision de David, p. 44-45) |
| 🟢 P1 | Le Panache au jet | **Livré le 08/11** : après le tirage, +1 au dé par point jusqu'à 9, coût de chaque palier affiché, écrit sur la fiche (p. 84-85) |
| 🟢 P1 | Action complexe et test en opposition | **Livré le 08/11** à la demande de David : moyenne arrondie à l'inférieur et rattrapage sur la meilleure compétence ; manches jusqu'à 5 succès, critique compté double, égalité (p. 46) |
| 🟢 P1 | La fiche HTML reliée | **Livré le 08/11** : moteur 25, fiche GM-OS sur les 128 clés (32 compétences, 5 métiers), Châtiment vermeil et pécule côté GM-OS ; initiative 1d10 + Agilité + Détection |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 08/11** : 20/20, quinze fiches corrigées ; bestiaire (163 profils) et équipement (18 tableaux, 349 objets) réécrits d'après le livre |
| 🟢 P2 | Remplir bestiaire et catalogue | Fiches prêtes et lues sans perte par `remplirLeBestiaire` et `remplirDepuisLesFiches` ; **à verser par David** depuis la Forge ; **bestiaire versé par David, validé le 12/11** |
| 🟢 P1 | La journée, la Faveur divine, l'Exubérance, la magie | **Livré le 09/11** à la demande de David : Faveur divine cochée avant le jet (deux d10, le meilleur, quota sur Sciences religieuses, p. 81) ; Réveil 1d10 + 10 + bonus (+ la Guigne), repas +3, collation +1 (p. 84-85) ; Exubérance, 3 points au moins et conscient, second clic (p. 85-86) ; sorts de la fiche à 1 ou 2 points, double humeur, d100 de la silenciada au sort qui porte le combat à 7 (décision de David, p. 127, 136) |
| 🟢 P1 | Les PNJ et la Guigne au pupitre | **Livré le 09/11** : mode « Argyropée — test de PNJ » (1d6, ÷ 2 hors compétence privilégiée, + carrière + modificateur, p. 185) et adversaire PNJ en opposition ; carte « La Guigne » : Panache dépensé aux tests depuis le réveil, sans alerte, « Guigne réglée » +3 au prochain réveil (p. 177 — le corpus disait « à la fin de la péripétie », recorrigé) |
| 🟢 Essai | Campagne complète de recette | **Préparée le 09/11, § 240** : Les Comptes de la marée, un seul `.gmos`, douze séances, trois héros pour les joueurs existants, huit `[RECETTE]`, six ateliers et 61 cas humains NON TESTÉS ; 120 tests en mémoire, médias décodés et relus. Import natif Electron et Hub réseau NON EXÉCUTÉS à la préparation ; **essayée et validée par David le 12/11** |
| 🟢 P1 | Santé négative dans le chemin de combat générique | **Corrigé le 12/11 (registre § 245)** : santé 4, coup de 5 → −1 inconscient, sans mort automatique ; à 0, « À terre » (p. 52-53). Une règle, `session/logic/santeSousZero.ts`, lue par le moteur de santé, la fiche, la console et Combat-OS ; pilote inchangé. Écart reproduit le 09/11 (SAN-02, `verification-ecarts.json`). **Essayé et validé par David le 12/11** |
| 🟢 P1 | Face zéro du d10 d’initiative générique | **Corrigé le 12/11 (registre § 245)** : `resolveInitiativeFormula` lit la face par `faceDuD10` quand le pilote déclare `jet.argyropee` ; face « 0 » + Agilité 2 + Détection 2 = 4 (p. 44, 46). Écart reproduit le 09/11 (COM-01). **Essayé et validé par David le 12/11** |

**Vérifié le 08/11 :** essais ciblés (logique 21, panneau 8, contrôle du pilote, fiche reliée, manuel, corpus dérivable), `npx tsc -b`, eslint ; `verifier_pilote.mjs` : zéro constat. **Captures** : e2e des captures passé le 08/11, sept images au manuel.
**Vérifié le 09/11 :** logique 31, panneau de la journée 12, pupitre 4, contrôle du pilote 3 ; dossiers `dice`, `fields`, `forge/rules`, manuel et fiche reliée — 158 fichiers, 2 064 essais ; `npx tsc -b`, eslint ; `verifier_pilote.mjs` 2.1.0 : zéro constat ; captures repassées, neuf images au manuel.

**Campagne préparée le 09/11 :** [livraison et import](2026-11-09-campagne-recette-argyropee.md),
registre § 240. Injection Nexus et restauration par le magasin **en mémoire**, sérialisation,
128 correspondances et caviardage contrôlés ; deux écarts de combat conservés explicitement,
sans les convertir en règles conformes. `Guigne réglée` touche tous les onze personnages
du lot et ajoute trois à l’offrande existante : geste collectif, jamais reset local d’atelier.

**Essayé et validé par David le 12/11** (« sont testé c'est bon ») : le pilote 2.1.0 (registre § 237,
§ 239) et la campagne de recette (§ 240) ; le bestiaire versé. **Corrigés le 12/11 (§ 245)** : la santé
sous zéro (inconscient à −1) et la face zéro du d10 d'initiative. **Essayées et validées par David le 12/11.** Hors outil, par choix : le Châtiment vermeil, la Faveur divine sur un dé de dégâts ou d'initiative, le Panache sur l'initiative (compté par la Guigne, à ajouter à la main).

**Sujets à auditer :** la Faveur divine sur les dés de dégâts ; le Panache dépensé à l'initiative de Combat-OS ; le malus de portée propre à chaque arme ; la lecture du domaine de magie sur la fiche HTML (double humeur).

**Cas témoin :** Vanille, Serrurerie 3, Malandrin +2 : dé 7 → 12, réussite ; Commerce 3, dé 1 → 4, échec, 4 points de Panache → 8, réussite partielle (p. 45, 85) ; Escalade 1 et Furtivité 4, dé 4 → 6, partiellement ratée (p. 46) ; PNJ, compétence non privilégiée, d6 = 5 → 2, d10 « 10 » = 0 → 2, échec (p. 185).

## Barbarians of Lemuria

🟢 **12/12/2026 — portées du pilote 2.1.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : p. 49 (armes à distance) ; chaque facteur de portée de l’arme au-delà du premier ajoute un malus. Fichier `Export Dirvers/corriges/Barbarians-of-Lemuria-2.1.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Barbarians-of-Lemuria.md).

**Clip Playwright livré le 06/11/2026 :** [MP4 de 2 min 43](../../output/clips/barbarians-of-lemuria-mecanismes-et-tablette.mp4), sept chapitres : carrière et difficulté, annulation des bonus/malus et choix des deux meilleurs ou pires dés ; succès héroïque acheté sans promotion au légendaire ; double six héroïque puis légendaire ; Faveur divine gardant le second jet même moins bon, échec critique choisi et point accordé une fois ; réussite simple quand seul un double six pouvait réussir ; ordre de réaction ; attaque et héroïsme depuis le vrai Hub tactile ; fiche HTML et réception MJ. Pilote 2.0.0 inchangé, aucun module indépendant dédié au catalogue. Vrai Hub HTTP/WebSocket dans Edge jetable, contexte mobile/tactile 768×1024 sans appBridge ; 6 touchstart relevés dans le client principal. Attaque Agilité1 + Mêlée2 − Défense1 : dés5+4, total11 reçu chez le MJ ; héroïsme3→2 ; fiche HTML Barbare/héroïsme2 et Vitalité11 reçue côté MJ. Touchers par tap(), saisies et sélections par contrôles HTML ; aucun clavier tactile natif filmé. Deux raccords MJ/tablette contrôlés. [Repères et vérifications](../../output/clips/bol/README.md), registre § 229. Seize scènes et vingt images du film relues. Démonstration ciblée, sans combat complet ni recette exhaustive : magie, foi, alchimie, dégâts/armure, usages narratifs de l’héroïsme, récupération et progression ne sont pas rejoués. Personnage et dés d’exercice préparés. La Vitalité à 11 est saisie manuellement ; aucun calcul de dégâts revendiqué. Aucun appareil physique utilisé.

**Référence :** [manuel 2.0.0](../User%20Guides/54-Jeu-Barbarians-of-Lemuria.md) ; registre § 184.
**Statut : fini le 27/10/2026** contre le livre français (édition Mythic, `Barbarian of Lemuria-vf.pdf`, pages imprimées) ;
pilote **2.0.0** (`Export Dirvers/corriges/BOL_driver_gmos_2.0.0.gmos-driver`), à réimporter avec **Remplacer**.

**Livré par David le 27/10 :** le pilote forgé, le thème `barbarian` (accepté 0/0) et la fiche HTML
`barbarian-of-lemuria-fr` (acceptée, deux avertissements attendus d'une fiche nouvelle).

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé comparait chaque dé au seuil et n'exigeait aucune réussite — tout réussissait | **Livré le 27/10** : `jet.barbarians`, somme de 2d6 + attribut + carrière ou aptitude + difficulté − Défense contre 9 (p. 10, 56, 62) |
| 🟢 P1 | Dés de bonus et de malus, doubles 6 et 1 | **Livré le 27/10** : 2 + n dés, les deux meilleurs ou les deux pires ; succès héroïque, sauf quand seul un double 6 réussit ; échec automatique (p. 8, 56-57) |
| 🟢 P1 | Les points d'héroïsme au jet | **Livré le 27/10** : Faveur divine, succès héroïque et légendaire, échec critique et le point accordé, écrits sur la fiche (p. 57-59) ; jet de réaction et ordre du livre (p. 60) |
| 🟢 P1 | La fiche HTML reliée | **Livré le 27/10** : moteur 19, fiche GM-OS sur les 45 clés, correspondance directe, portrait sur la fiche ; attributs −1 à 5, carrières nommées, Vitalité sous zéro |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 27/10** : 16/16, onze fiches corrigées |

**Reste :** les propositions ci-dessus ; les fonctions livrées ont été validées par David le 01/11. À la table, par choix : les dégâts (au pupitre), la magie et ses
conditions, la foi, l'alchimie, les batailles terrestres et navales.

**Sujets à auditer :** un jet de dégâts guidé par la catégorie d'arme (d6M, d6B, Vigueur ou sa
moitié, armure) ; le coût de la magie en points de pouvoir ; les points de vilenie des rivaux.

**Cas témoin :** Krongar, Vigueur 3 et Barbare 2, enfonce une porte Ardue : 2d6 + 4, un 4 et un 6
font 14, réussi ; un double 1 échoue même à +12.

**Catalogue et bestiaire, le 07/11/2026** (David : *« je viens de finir Barbarians of Lemuria,
vérifie »*) : forgés par David avec les nouveaux sujets du canevas, puis vérifiés contre le livre.
L'équipement était juste (32 objets : 18 armes, 7 protections, 7 navires ; F4 : 32 sur 32) — armes
séparées en mêlée et tir, échelle des dégâts écartée du catalogue. Le bestiaire ne l'était pas (trois
copies des catégories de taille, aucune des créatures) : **transcrit du livre** —
`rules/bestiaire-et-adversaires.md`, 47 créatures, 4 morts-vivants, 3 démons, 12 PNJ coriaces et 3
rivaux, 69 profils lus sans constat, et les tables de création en référence (p. 106-137). **Essai de
David attendu** : « Remplir depuis le corpus » du bestiaire (69 profils) et du catalogue (32 objets).

## Blade Runner

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en zones (la bande se choisit au pupitre). Source : p. 64–69 (Catégories de portées) ; hors des portées de l’arme : désavantage, pas un nombre. Fichier `Export Dirvers/corriges/Blade-Runner-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Blade-Runner.md).

**04/12/2026 — deux lots testés et validés par David** (lignes 449 et 450) : adversaires du livre avec leurs valeurs sur la fiche, et attaque d’un adversaire avec arme, dégâts et protection de la cible. **Le correctif du compteur générique du 24/11 est également testé et validé par David le 04/12.**

**Correctif du 24/11/2026 (registre § 273), testé et validé par David le 04/12/2026.** Le compteur générique suit la
Santé écrite sur la fiche, après un forçage comme après un soin (`hpQuiSuitLaFiche`) ; le second
constat du clip du 07/11 (JSON `_gmos_blade_runner`) était réglé depuis le 15/11.

**Clip Playwright livré le 07/11/2026 :** [MP4 de 3 min 17](../../output/clips/blade-runner-mecanismes-et-tablette.mp4), huit chapitres : D10/D8, seuils de six et dix, soutien apportant son dé ; forçage humain avec relance volontaire d’une réussite, deux forçages du réplicant et crâne payé une seule fois ; souvenir clé consommé pour la séance ; stress subi puis objet fétiche ; blessure mortelle préparée, sauvegarde, stabilisations Round→Quart→hors de danger, soins et guérison en cours ; échange des cartes3/7 et protection2D8 ; test et forçage mental depuis le vrai Hub tactile ; Humanité HTML et réception MJ. Pilote 2.0.0 inchangé, aucun module indépendant dédié au catalogue. Vrai Hub HTTP/WebSocket dans Edge jetable, contexte mobile/tactile 768×1024 sans appBridge ; 6 touchstart relevés dans le client principal. Le test mental et son forçage sont reçus chez le MJ ; Sang-froid5→4, Santé7 conservée ; Humanité4 saisie dans la fiche HTML et reçue côté MJ. Touchers par tap(), sélections HTML ; aucun clavier tactile natif filmé. Deux raccords MJ/tablette contrôlés. [Repères et vérifications](../../output/clips/blade-runner/README.md), registre § 230. Dix-huit scènes et vingt-deux images du film relues. Exercices ciblés, sans combat complet ni recette exhaustive : les effets critiques de stress/Brisé, mort, premiers secours, main secourable, récupération, poursuites, fin de guérison et progression ne sont pas rejoués. Plaie mortelle et cartes3/7 préparées avant le générique ; dés d’exercice choisis. Humanité à4 saisie manuellement, sans bilan de fin de session. Le compteur de PV générique reste à8 malgré la Santé à7 : constat de raccord séparé. Aucun appareil physique utilisé. Le rechargement/import du suivi de blessure n’est pas testé : la semence refuse ce JSON structuré, posé après chargement pour le tournage (constat hors périmètre consigné au registre).


**Référence :** [manuel 2.0.0](../User%20Guides/54-Jeu-Blade-Runner.md) ; [chantier du 24/10](2026-10-24-blade-runner-finir.md) ; registre § 174.
**Statut : fini le 24/10/2026** contre le livre de base français (`BRN-01_LivreDeRegles.pdf`, pages imprimées) ;
pilote **2.0.0** (`Export Dirvers/corriges/BladeRunner_driver_gmos_finir.gmos-driver`), à réimporter avec **Remplacer**.

**Déjà disponible avant :** dés échelonnés, forçage avec sélection d'un dé à une seule réussite
sur la fiche, coûts en Santé/Sang-froid, Brisé et effets critiques, stress subi, protection,
champs d'Humanité et raccord de la santé à la fiche HTML.

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P1 | Offrir au pupitre le même choix de relancer un D10/D12 à une seule réussite que sur la fiche | **Livré le 24/10 (B1)** : « Relancer aussi » au pupitre. La télécommande force sans ce choix (elle ne voit pas les dés) |
| 🟢 P1 | Suivre sauvegardes contre la mort et stabilisation après blessure critique | **Livré le 24/10 (B3–B4)** : bloc « Blessures critiques » sur la carte et la fiche ; sauvegarde forçable hors Brisé, stabilisation Round → Quart → hors de danger, morts instantanées (p. 72–73) |
| 🟢 P2 | Gérer durées de guérison, échéances et rappels | **Livré le 24/10 (B5)** : soins d'un Quart, échéance sur l'horloge de Clock-OS (hors calendrier imaginaire), blessure permanente sur échec, implant (p. 72, 193) |
| 🟢 P0 avant extension | Auditer l'export réel, les exceptions humain/réplicant et les passages du livre | **Fait le 24/10 (B0)** : export du 22/10, tables de Table-OS (conformes), corpus relu 22/22 |
| 🟢 P1 | Faire entrer les adversaires du livre au combat avec leurs valeurs sur la fiche (chantier Combat-OS, registre § 263, T8) | **Livré le 19/11, pilote 2.1.0** (`Export Dirvers/corriges/Blade-Runner-2.1.0.gmos-driver`, script `outils/blade-runner/relier_le_bestiaire.py`). **Testé et validé par David le 04/12/2026** |
| 🟢 P1 | Faire attaquer un adversaire en un geste : jet, arme, dégâts, protection de la cible (§ 263, T9 et T20) | **Livré le 19/11** (code ; avec le pilote 2.1.0). **Testé et validé par David le 04/12/2026** |
| 🟢 P3 | Une icône devant les points d’Humanité et de Promotion, sur la fiche, la fiche du PNJ, la tablette et Combat-OS (registre § 322, [spécification](2026-12-06-icones-des-notions-de-jeu.md)) | **Livré le 06/12/2026** : contrat du thème v1.8, noms `humanite` et `promotion` ; dessins du thème `blade-runner` (crochets d’angle) ; champ `icone` posé par le pilote **2.2.0** (`Export Dirvers/corriges/Blade-Runner-2.2.0.gmos-driver`, à réimporter avec **Remplacer**) ; e2e et captures du manuel faits. ✅ **Réimporté et essayé par David le 06/12** |

**Combat-OS, bestiaire relié — 19/11/2026 (registre § 263, T8).** Constat à l'écran : un « Agent du
LAPD en uniforme » posé depuis l'onglet « Livre » entrait au combat avec une fiche vide (`{}`), ses
valeurs seulement dans les notes. Le pilote **2.1.0** relie 16 colonnes du bestiaire aux champs de la
fiche (attributs, compétences, Santé, Santé maximale) ; les niveaux prennent la forme des options de
la fiche (« B » → « B (D10) ») ; les neuf créatures dont les attributs n'étaient qu'un texte (« VIG D,
AGI B… ») sont découpées en colonnes ; une colonne « Armes (catalogue) » nomme l'arme du catalogue
quand le livre la nomme exactement (5 créatures sur 13 : Matraque de policier, Couteau pliant ×2,
Blaster PK-D 5223, Coups-de-poing ; « Couteau », « Matraque », le fusil Ender et le .357 restent sans
rattachement). Aucun identifiant ne change. **Vérifié** : `node outils/blade-runner/verifier_bestiaire.mjs`
(zéro constat du pilote et du bestiaire, 13 créatures avec attributs et Santé sur la fiche, jet de
l'Agent Agilité + Armes à feu préparé en 2D8) ; capture Combat-OS : la fiche de l'Agent montre VIG B,
AGI C, Armes à feu C, Santé 5/5. Valeurs du bestiaire non relues contre le livre (fiche de corpus
`bestiaire-et-adversaires.md`, `relu: false`).

**Combat-OS, « Attaquer » et santé des adversaires — 19/11/2026 (registre § 263, T9 et T20).** Le jet
d'adversaire s'ouvre à Blade Runner : « Attaquer » sur la carte ouvre la fiche sur le jet, prérempli
de l'arme (Vigueur + Corps à corps en combat rapproché, Agilité + Armes à feu sinon) ou de la dernière
attaque ; « Appliquer à [cible] » lit l'arme au catalogue (munitions du Blaster comprises), calcule
arme + succès − 1, lance la protection de la cible, applique le coup une fois. Un jet forcé compte
toujours des réussites. T20 : une figure du livre naît avec la Santé de sa fiche (plus 10/10), sa
barre, ses points de vie et sa jauge Santé se suivent, la jauge Sang-froid qu'il n'a pas n'est plus
montrée. Essais `JetDuCombattant.bladeRunner.test.tsx`, `santeDesCreatures.test.ts` ; capture de la
carte et de la fenêtre. **Testé et validé par David le 04/12/2026.**

**Au-delà de la liste, retenu par David le 24/10 :** premiers secours et main secourable, critiques
aggravés, soutien et trois D12 (`plafondDesD12: 0`), souvenir clé et objet fétiche, Surprise et
échange de cartes d'initiative (Combat-OS, tout jeu à cartes hors Alien), tables de butin d'essai retirées.

**Essayé par David le 25/10 : validé. Reste :** rien. À la main, par choix : le moment des sauvegardes et des Quarts, les
touches critiques elles-mêmes, Promotion/chinyen/Humanité de fin de session, les manœuvres de poursuite.

**Cas témoin :** le choix de dés fait au pupitre conserve les mêmes réussites et paie le même coût
que le panneau de fiche ; un A/A avec avantage lance trois D12 ; une Plaie au ventre (Perforant 5)
demande une sauvegarde d'Endurance chaque Quart jusqu'à sa stabilisation.

## Chroniques Oubliées Contemporain

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en distance fixe (mètres, convertis par l’échelle de la carte). Source : p. 86–88 (portée et distances) ; le bonus ou le malus dépend de la portée de l’arme. Fichier `Export Dirvers/corriges/COC-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-COC.md).

**Clip Playwright livré le 06/11/2026 :** [MP4 de 3 min 52](../../output/clips/coc-mecanismes-et-tablette.mp4), huit chapitres : test d20, conditions et dés bonus/malus ; héros après test et DEF héroïque consommée ; Voie de Furtivité référencée et rang acquis ; choc de rang2, Enragé, Fascination et Blues conservé ; Figurant Pulp et bande ; critique fixe, RD et conséquence de santé ; joueur tactile sur le Hub ; réception MJ et fiche HTML synchronisée. Pilote2.2.0 d20 inchangé ; aucun module indépendant dédié au catalogue. Vrai Hub HTTP/WebSocket dans un navigateur Edge jetable, contexte mobile/tactile, écran768×1024 sans appBridge ; 8 événements touchstart reçus. Choix de Furtif, jet reçu au MJ, héros11→10, puis échelle9 enregistrée depuis la fiche HTML et reçue chez le meneur. Le cadre de tournage affiche les réceptions après assertions sur les magasins réels ; aucune fausse interface Hub. [Repères et vérifications](../../output/clips/coc/README.md), registre §227. Seize scènes et vingt-deux images du film relues, dont les deux raccords MJ/tablette. Sélection de mécanismes, sans recette exhaustive : variante3d6, tous les états/Voies, Légende, poursuites, soins et thérapie, import/rechargement non rejoués. Valeurs et dés d’exercice préparés. Le résultat de CON du guetteur est renseigné comme joué à la table. Aucun appareil physique utilisé.

**NP-C2 / NP-C3 — reprise commune du 03/11.** Diagnostic et aperçu de reprise des anciennes fiches PJ livrés : conservation, export JSON et retour arrière protégé. 252 tests ciblés et six parcours Electron passent ; huit captures relues. **Validation globale de David le 03/11 : « ok tout est testé, commit et pousse »**. [Suivi et cases à cocher](2026-11-03-np-c2-c3-reprises-droits-variantes.md). Les fonctions du pilote déjà validées restent acquises ; aucun défaut de droits n’est déclaré sur la seule absence d’essai.

**Validation globale des fonctions déjà livrées par David le 01/11/2026**, citation et portée dans le plan à cocher ; les propositions ci-dessous restent séparées.

**Référence :** [manuel 2.2.0](../User%20Guides/54-Jeu-COC.md) ; registre § 193 (socle) et § 214 (COC-A1/A2/A3) et § 215 (COC-A4/A5/A6).
**Statut : fini le 31/10/2026** contre le livre de règles de la 2e édition
(`COC2_01_Livre_de_Regles_web_v0.pdf`, NAS), pages imprimées (PDF − 3) ; pilote **2.2.0** (COC-A1 à COC-A6, 04/11 ; validés par David le 05/11)
([d20](../../Export%20Dirvers/corriges/coc/COC-2.2.0-d20.gmos-driver) ou
[option 3d6](../../Export%20Dirvers/corriges/coc/COC-2.2.0-option-3d6.gmos-driver),
générateurs `outils/coc/ameliorer_coc.mjs` puis `etendre_coc.mjs`), à réimporter avec **Remplacer**.

**Livré le 31/10 :** le pilote forgé par David (`COC_driver_gmos_1793367242142`, pilote
`custom-1793122664880`, corpus `coc`) ; le thème `coc` (accepté 0/0, § 190), la fiche HTML
`coc2-fr` (deux pages, 151 clés, § 191, [bilan](2026-10-31-fiche-coc-studio.md)), la bannière et
l'identité d'images (§ 192), faits par Codex
([thème](Archive/2026-10-31-etat-et-reprise-codex-theme-coc.md), [fiche](Archive/2026-10-31-etat-et-reprise-codex-fiche-coc.md),
[bannière](Archive/2026-10-31-etat-et-reprise-codex-banniere-identite-coc.md)).

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé additionnait AGI et INT pour le seuil de chaque dé et exigeait dix réussites d'un d20 — tout échouait ; un 1 comptait double, un 20 était une complication | **Livré le 31/10** : `jet.coc` (`dice/systemes/coc.ts`) ; d20 + une caractéristique, l'ATC, l'ATD ou le bonus d'une arme nommée, contre la difficulté (5 à 25) ou la DEF ; 20 naturel réussite critique, 1 naturel échec critique, plages élargies ; dé bonus et dé malus ; conditions (±2/5/10), aides (+2), état préjudiciable, prendre son temps, mode rapide ; malus de l'état de santé sur les actions physiques (p. 56-65, 71, 87-88). Cartes `CocAuJet.tsx`. Validé par David le 01/11 |
| 🟢 P1 | La fiche GM-OS et le pilote 2.0.0 | **Livré le 31/10** : 162 champs — les 151 clés de la fiche HTML (trois traits, trois armes, la protection, six voies de cinq rangs) et les rubriques « Donner corps » du pilote forgé, le modèle d'évolution, l'expérience ; portées du livre sans modificateur fixe. Validé par David le 01/11 |
| 🟢 P1 | L'échelle de santé | **Livré le 31/10** : vingt cases noircies (`combat.casesDeSante`, états à 5/10/15/20) ; `combat.encaissement` (`combat/logic/encaissementDeCoc.ts`) retire la RD, tue au-delà de 20 + CON, appelle le coup de grâce, dit l'état franchi ; malus de l'état à l'initiative ; les cases suivent la fiche et remplacent une santé en PV au premier coup (`casesAligneesSurLaFiche`) ; le badge dit le seuil du jeu (p. 71-73, 88). Validé par David le 01/11 |
| 🟢 P1 | Une échelle d'évolution, héros ou blues (décision de David du 31/10) | **Livré le 31/10** : une jauge et son modèle sur la fiche ; héros : +2/+5 pour un échelon, doublé pour deux, Légende +10, +1 échelon sur un critique ; blues : ±1/3/5/10 sur la VOL, la coercition et les autres interactions (p. 80-84). Validé par David le 01/11 |
| 🟢 P2 | L'option du 3d6 (réglable dans le pilote, décision de David du 31/10) | **Livré le 31/10** : `jet.coc.des: '3d6'` ; 3d6, 4d6 les trois meilleurs, 2d6 ; difficultés 8-20 ; modificateurs réduits ; critique lu sur 18 et 3, que le livre ne chiffre pas (p. 60-61). Validé par David le 01/11 |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 31/10** : 18/18 ; douze fiches corrigées, six conformes. **Complément du 04/11 : 19/19 relues**, fiche Santé psychique ajoutée et cinq capacités de Voies sourcées p.29, 36–37/60 ; empreinte existante conservée ; retirés : le cumul du héros et du blues, les sbires éliminés par tranche de DM, le premier rôle et sa garde, le round de repos de l'essoufflement ; le départ des vétérans au 10e ramené à son scénario |
| 🟢 P1 | La fiche HTML COC2 reliée | **Livré le 31/10** : moteur 21 → 22 (`outils/coc/integrer_au_moteur.mjs`), correspondance des 151 clés (`outils/coc/relier_fiche_coc.mjs`), validateur 0/0 ; e2e : fiche remplie depuis GM-OS. Validé par David le 01/11 |
| 🟢 P2 | Thème d’interface COC | **Livré le 31/10** par Codex : papier ivoire, prune et orange, deux matières, trois ornements, quinze icônes ; validateur 0/0, revalidé au contrôle. Validés par David le 01/11 |
| 🟢 P2 | Bannière et identité d’images COC2 | **Livrées le 31/10** par Codex : JPEG 2400 × 600, agrandissement de 10,5 % autorisé ; STYLE / AVOID 43/13 mots, déjà dans le pilote. Validés par David le 01/11 |
| 🟢 P1 | Campagnes de recette COC2 | **Livrées et éprouvées le 31/10**, [bilan](2026-10-31-campagne-recette-coc.md), registre § 194 : Les Minutes de Verre et deux laboratoires ; 24 nouveaux PJ pour les trois joueurs autorisés ; 70 cas humains indiqués NON TESTÉS dans le rapport initial ; validation globale de David le 01/11 ; 71 tests passent, trois imports, remplacement isolé, sentinelles, trois Hub, jets, dépenses Héros, fiches HTML et rechargement aboutissent. **GM-05 seul échec du rapport initial : douze chemins de secrets de séance**, corrigé et validé au § 200. Profils aux valeurs choisies, Voies officielles à compléter avec le livre |

**Analyse complémentaire du 01/11/2026 — propositions COC-A1 à COC-A6.**
Le jet, la RD, les vingt cases, Héros/Blues et le raccord HTML sont acquis ; les extensions
ci-dessous complètent les procédures. La relecture porte sur le code courant et le corpus
déjà relu, pas sur une nouvelle lecture intégrale du livre.
Sources : [dégâts](../../docs/systems/coc/rules/degats-et-types-de-degats.md),
[santé](../../docs/systems/coc/rules/sante-et-blessures.md),
[rôles et bandes](../../docs/systems/coc/rules/la-gestion-simplifiee-des-adversaires-par-roles-et-bandes-de-sbires.md),
[règle du jet](../../src/modules/dice/systemes/coc.ts),
[porte des dégâts](../../src/modules/combat/logic/encaissementDeCoc.ts).

| Priorité / lot proposé | Constat vérifié au 01/11 | Amélioration proposée et critère de recette |
| --- | --- | --- |
| 🟢 P1 · COC-A1 — De l'arme aux dommages | **Réalisé le 04/11, pilote 2.1.0 ; validé par David le 05/11.** DM repris depuis l’arme du jet, type explicite, FOR contact/lancer/mains nues, critique fixe ; cible et RD unique, coup verrouillé | Cas du livre : d8=7 +8 critique =15 ; RD2 →13. Résistances spéciales, zones et structures restent des arbitrages du MJ. [Suivi et preuves](2026-11-04-coc-a1-a3.md) |
| 🟢 P1 · COC-A2 — États de santé jusqu'au tour suivant | **Réalisé le 04/11, pilote 2.1.0 ; validé par David le 05/11.** DEF effective séparée de sa base, demandes CON confirmées, action perdue, préparation physique, déplacement et durées, coma et mort explicites ; suivi persistant | 10 cases : −3DEF, CON10 ; perte d’action consommée une fois, rechargement sans rejeu. Tour suivant compte les durées ; hors combat, temps confirmé par le MJ. [Suivi](2026-11-04-coc-a1-a3.md) |
| 🟢 P1 · COC-A3 — PNJ par rôle et bandes | **Réalisé le 04/11, pilote 2.1.0 ; validé par David le 05/11.** Préparation du rôle, choix de caractéristiques et budget Pro/Expert, DEF/Init, Pulp explicite, critiques interdits aux figurants/seconds ; bandes sur Galerie et plateau autonome | Standard20 ; Pulp4/12/24, seuils6/12/18/24 du premier rôle ; bande3 : +5 sans autre condition, une touche retire un membre sans DM. Capacités appliquées selon leur contexte ; aucun profil imposé aux PJ. [Suivi](2026-11-04-coc-a1-a3.md) |
| 🟢 P2 · COC-A4 — Héroïsme hors du test | **Réalisé le 04/11 en 2.2.0, validé par David le 05/11.** Destinations Init., DEF, DM infligés/subis et mouvement ; débit unique, reçus persistants et expiration ; Légende complète jusqu’au début du prochain tour | DEF+5 conserve la base et le jet déjà lancé ; Init. du plateau ajustée ; DM15+5−RD2=18 ou DM15−5−RD2=8. Une seule échelle Héros/Blues. [Suivi](2026-11-04-coc-a4-a6.md) |
| 🟢 P2 · COC-A5 — Santé psychique et choc | **Réalisé le 04/11 en 2.2.0, validé par David le 05/11.** Événement/rang, vraie VOL, durée et nature de choc confirmées, séquelle séparée, rounds persistants et soins/calmant arbitrés | Table p.77 retenue :10/15/20 et1/1–3/1–6 ; Blues conservé, aucun rejeu au rechargement. Enragé/Immobilisé/Inconscient/Ralenti influent sur tests ou DEF ; symptômes et thérapie restent à la table. [Suivi](2026-11-04-coc-a4-a6.md) |
| 🟢 P2 · COC-A6 — Capacités de Voies vérifiables | **Premier ensemble réalisé le 04/11 en 2.2.0, validé par David le 05/11.** Amateur (contact/VOL), Furtif, Vigilant, Fin limier, Spécialiste ; référence explicite et rangs contigus, choix de contexte à chaque jet, aperçu/coût0/durée un test | Aucun bonus d’une case seule ni d’un nom libre. Même calcul au Hub, source et page au journal. Les autres capacités/équipements/gains de caractéristiques restent à la table. [Suivi](2026-11-04-coc-a4-a6.md) |

**Option3d6 :** import/remplacement réel et retour au d20 déjà éprouvés le 03/11 puis sur2.1 le04/11 ; plages18/3 de base = convention GM-OS documentée. En2.2, bonus par rang1/2/3 aux rangs1/3/5, choc11/14/17 et plages3/4/6. Le+3 d’Enragé reste conservé et ajustable : le livre ne chiffre pas sa conversion.

**Validation de David le 05/11/2026 :** « c'est bon c'est testé, tu peux commit et pousse ». Les six lots sont cochés et verts. **Reste :** aucun essai attendu pour COC-A1 à COC-A6. Le premier ensemble de capacités est volontairement limité aux cinq capacités nommées ; les autres, équipements et gains permanents de caractéristiques restent à la création/table. Symptômes et thérapie des séquelles, manœuvres, résistances spéciales/zone/structures, poursuites et égalités d’initiative restent au MJ.

**Sujets à auditer ensuite :** autres capacités officielles et procédures de poursuite. Le héros hors test, les chocs et les capacités déjà nommées ont désormais leur parcours ; ne pas les présenter comme non commencés.

**Cas témoin :** sauter la haie, 8 au d20 + AGI 3 = 11 contre 10, réussi (p. 8) ; le revolver
d'Amelia, 15 DM moins RD 2 = 13 échelons, affaiblie (p. 72, 89).

**Catalogue d'équipement, livré le 06/11 (registre § 224)** : David, *« malgré le fait que j'ai une
fiche, rien ne se remplit »*. La fiche forgée `equipements-et-objets.md` était en prose, sans
tableau. Transcrite depuis le PDF (p. 52-54, 93-96, lus en image et confrontés au texte) :
`equipement-armes-et-protections-du-livre-de-base.md`, **36 armes et 8 protections**, chacune avec
sa page et une colonne de prix par époque, de 2025 à 1865 (choix de David). L'écran « Remplir depuis le corpus » nomme
désormais une fiche qui parle d'équipement sans tableau lisible. **Essai validé par David le 20/12/2026** :
« Remplir depuis le corpus » dans la section Équipement du pilote. **La Forge écrit ces tableaux
depuis le 06/11** (F1, F5, F2 du [plan](2026-11-06-forge-tableaux-equipement-bestiaire.md)),
**essayé par David** sur les adversaires de COC : 4 profils lus par le bestiaire, valeurs justes ; la
prose réintroduisait deux règles retirées à la relecture, la fiche est donc reconstituée (tableau de
la reforge, texte relu). **F4 et F3 livrés le même soir** : à la relecture, le livre vérifie chaque
ligne (43 armes et protections de COC sur 44 retrouvées sur leur page) ; la Forge recopie les
tableaux par lots, une requête chacun, et compte les lignes annoncées. **Essai validé par David le 20/12/2026** :
reforger les adversaires (compteur des lots, avertissements, « Le livre (p. …) »), sans publier.
**Bestiaire de COC transcrit du livre le 06/11** (« refait la fiche des adversaires ») : la fiche des
rôles réécrite (p. 92, 108-111) et `bestiaire-du-livre-de-base.md` (six profils humains, neuf
créatures, p. 112-119) ; « Remplir depuis le corpus » lit 18 profils. **Essai validé par David le 20/12/2026.**

## Crimes

🟢 **12/12/2026 — portées du pilote 1.1.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : p. 389 (tir) ; le malus est une réussite retirée, pas un nombre ajouté au jet. Fichier `Export Dirvers/corriges/Crimes-1.1.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Crimes.md).

**Validation du 04/12/2026 :** David confirme les essais des lots livrés et des correctifs de novembre de cette section, y compris Combat-OS. Les anciennes mentions d’essai attendu ci-dessous sont historiques ; les recettes exhaustives et la relecture du corpus restent distinctes.

**Correctif du 27/11/2026 (registre § 281), essayé par David le même jour.** Fiche HTML : les flèches du
champ nombre mangeaient les cases étroites — « 12 » lu « 1 » sur les atteintes, rien dans les
compteurs de compétence. `appearance:textfield` ne les retirait pas ; règle `::-webkit-inner-spin-button`
ajoutée (moteur 31, fiche livrée, `outils/crime/fiche/champs.css`). Le compteur, rond imprimé de
9,6 px, ne tient qu'un chiffre.

**Trois correctifs du 24/11/2026 (registre § 273), essai validé par David le 20/12/2026.** CRI-A01 : `caviarderPourLesJoueurs`
retire `contacts_N_rating` et `contacts_N_appels` à toute profondeur (p. 430 relue), le nom et
l'influence restent ; la recette « Les Heures rayées » passe 135/135 et n'attend plus d'échec, ses
preuves du 20/11 sont gardées. La carte de Combat-OS suit le Physique actuel, en lecture seule, sans
console ni « Calculer » (`santeDesAtteintes`). Après « Infliger », l'aperçu garde le Physique d'avant
le coup (`AttaqueDeCrimes.tsx`). Essais : `caviardageDesJoueurs.test.ts`, `santeDeCrimes.test.tsx`,
`PanneauDeJet.garde.test.tsx` ; page [Crimes](../User%20Guides/54-Jeu-Crimes.md). Transport Hub non
essayé. Le paragraphe du 23/11 ci-dessous est historique.

**Vidéo explicative livrée le 23/11/2026 :** [MP4 de 16 min 47 s](../../output/videos-explicatives/crimes/2026-11-23-r2/livraison/Crimes-2-GM-OS-1.0.0.mp4),
38 séquences, 76 cartes françaises sans voix et neuf chapitres ; fiche HTML réelle, garde,
confirmations de Névrose 0→1→3→4, dépassement, psychologie, enquête, échange PJ/PNJ natif
avec deux blessures et une munition chacun, contacts et progression. Build réussi, 34 tests
ciblés, répétition et prise normale complètes ; MP4 décodé et toutes les cartes/résultats
relus en images par l’IA. [Notice et limites](../../output/videos-explicatives/crimes/2026-11-23-r2/livraison/LIRE-MOI.md),
[livraison](2026-11-23-video-explicative-crimes.md), registre § 272. Pilote inchangé ; aucun
visionnage humain continu ni nouvel essai de David. **CRI-A01 reste ouvert** (filtre joueur
conservant loyauté/appels, sans transport testé) ; barre PV générique visible mais blessures
et Physique actuel corrects, constat au § 1bis. La recette historique n’est pas réécrite.

**Clip Playwright livré le06/11/2026 :** [MP4 de 3 min 54](../../output/clips/crimes-mecanismes.mp4), huit chapitres sur les mécanismes propres au jeu, légendes françaises et dés préparés. Parcours en profil jetable, quinze images de scènes et dix-huit images du film relues ; [repères et rapport](../../output/clips/crimes/README.md), registre §217. Pilote inchangé ; un défaut d’aperçu après application des dégâts est consigné séparément au §1bis.

**Références :** [audit détaillé](2026-10-19-crimes-propositions.md) et
[registre C0–C8](2026-10-19-registre-ameliorations-crimes.md), source des états.
L'audit porte sur *Crimes 2 — Manuel de l'Enquêteur* et l'export corrigé.

**Déjà disponible :** fiche HTML `crimes-fr` intégrée et raccordée, 12 sections et 203 champs,
compétences, spécialisations, styles, contacts et jauges. Le thème et l'identité existent.

**Depuis le 22/10 (registre § 148)**, la revue de la Forge signale le défaut de C1 : une
difficulté de 9 réussites sur une réserve plafonnée à 0 dé (erreur sur `jet.difficulte`).

**C0 ciblé et C1 livrés le 22/10 (registre § 157).** Corpus : quatre bilans (p. 385), jet sans
compétence (p. 411), santé sans mort automatique (p. 395–396), points d'enquête cumulés sans
dépense (p. 436–438), trace d'outil retirée. Jet : `potentielGarde.ts` et `jet.garde` — d10 ×
Potentiel, garde = Compétence, seuil 9/8/7, 1 gardés d'office, bilan du livre, Névrose dite ;
spécialisation cochée au menu, garde modifiable d'un clic puis consignée ; fiche et tablette.
Pilote `Export Dirvers/corriges/Crime_driver_gmos_garde.gmos-driver`
(`outils/crime/corriger_le_jet_garde.py`) ; page [Crimes](../User%20Guides/54-Jeu-Crimes.md) et
trois captures.

**C2 et C3 livrés le 22/10 (registre § 158).** Atteintes : fatigue, épuisement, blessures par
Potentiel, la plus grave prenant la place d'une moindre (p. 395) ; le jet lance le Potentiel
actuel ; carte « Potentiels et atteintes » ; « Fin de scène » et « Bonne nuit » (`bonneNuit`,
nouveau geste) ; hors de combat à 0, blessure grave sous −1, pas de mort. Dépassement : annoncé
avant le jet, réussites restées dehors gardées contre une fatigue chacune, un par scène. Fiche
HTML : neuf compteurs sous les Potentiels (moteur de fiches version 15). Pilote
`Export Dirvers/corriges/Crime_driver_gmos_c2-c3.gmos-driver`. Réimporté ; essai de David validé le 22/10 (*« ok C1 à C6 est testé »*). **C0 complet le 23/10 (§ 160)** : les 19 fiches relues et corrigées ; la mort à −2 est une consigne
au meneur (p. 393). Ces restes — carte de combat, C4, C7, C8, modificateur de seuil au tir — ont été livrés le
23/10 (§ 161, ci-dessous).

**C5 et C6 livrés le 22/10 (registre § 159).** Dossier d'enquête en tête des Indices : points par
style sur le compteur de la fiche, gain seulement dans un style possédé, points du jet proposés au
meneur ; indices à seuils (« Limier 3 ») révélés à **un seul** enquêteur — sa seule tablette les
reçoit, le serveur filtre par personnage — puis partagés, l'origine gardée. Armes du livre (13
blanches, 28 à feu), opposition, dégâts du livre écrits en marques sur la cible, portée utile et
maximale, incidents E/T/C ; tranches tactiques corrigées. Pilote
`Export Dirvers/corriges/Crime_driver_gmos_c5-c6.gmos-driver`. Réimporté ; essai de David validé le 22/10 (*« ok C1 à C6 est testé »*).

**C0.1 à C8 livrés le 23/10 (registre § 161)**, demande de David : *« Je voudrais finir
complètement Crime aujourd'hui »*. Circonstances du seuil et seuil de 9 imposé à l'angoisse
(p. 389-390, 412) ; consigne de mort à −2 sur la carte ; quinze spécialisations hermétiques ;
pupitre de Dice-OS en « Potentiel GARDE » ; test en opposition (p. 385). Psychologie : carte,
test psychotique, Névrose du jet notée, seuils sous le bandeau — Névrose au seuil à la moitié ou à
zéro, au choix du meneur (nouveaux `variantes` et `'moitie'`). Affaire par lieu et par témoin,
hypothèses. Physique actuel au combat, manœuvres et localisation, munitions, initiative narrative.
Contacts (loyauté de base et appels séparés, influence, perte à +1 Psychose, Nouveau scénario) et
fortune (niveau, jauge). Création (tempérament, budgets, spécialisations) et développement.
Pilote `Export Dirvers/corriges/Crime_driver_gmos_complet.gmos-driver`
(`outils/crime/completer_le_pilote.py`), page [Crimes](../User%20Guides/54-Jeu-Crimes.md) et quatre
captures nouvelles. Réimporté ; **essai de David validé le 23/10** (*« ok tout est testé, c'est bon »*). **Seuil de la jauge de fortune à 10 validé par David le 23/10** (le livre ne le chiffre pas) ; retenus à l’essai : la jauge qui repart à la moitié quand le niveau
change, « 3 points par degré » lu comme 3 × degré visé. **Restent au meneur :** tir multiple,
intimider, Névrose des rivalités entre styles, fortune commune, autres dépenses de développement.

| Lot | Priorité | Amélioration possible |
| --- | --- | --- |
| 🟢 C0 | **Livré et validé le 23/10** | Les 19 fiches relues contre le livre et corrigées, `relu: true` ([trace](2026-10-23-relecture-corpus-crimes.md), registre § 160) ; rapport relu et validé par David le 23/10 |
| 🟢 C1 | **Livré et essayé le 22/10 et le 23/10** | « Potentiel GARDE Compétence » : dés lancés/gardés, 1 obligatoires, spécialisations et quatre bilans ; garde modifiable. Le 23/10 : opposition (p. 385) et pupitre de Dice-OS |
| 🟢 C2 | **Livré et essayé le 22/10** | Potentiels de base et actuels ; fatigue, épuisement, blessures, soins, fin de scène et bonne nuit ; les dégâts du combat s'y écrivent depuis C6 |
| 🟢 C3 | **Livré et essayé le 22/10** | Dépassement annoncé avant le jet, sur les réussites réellement obtenues, une fatigue chacune, un par scène. L'exclusion des tests psychotiques se fera avec ces tests (C4) |
| 🟢 C4 | **Livré et essayé le 23/10** | Carte « Psychologie », test psychotique, Névrose du jet notée, seuils sous le bandeau (Névrose : moitié ou zéro au choix), psychose 6 et 10, angoisse 3 et plus, Innocence |
| 🟢 C5 | **Livré et essayé le 22/10 et le 23/10** | Cinq styles, points, indices à seuils révélés à un seul puis partagés. Le 23/10 : l'affaire par lieu et par témoin, hypothèses |
| 🟢 C6 | **Livré et essayé le 22/10 et le 23/10** | Armes, opposition, dégâts et blessures sur la cible, portées, protection, incidents. Le 23/10 : Physique actuel au combat, manœuvres et localisation, munitions, initiative narrative ; tir multiple au meneur |
| 🟢 C7 | **Livré et essayé le 23/10** | Contacts : loyauté de base et appels du scénario, influence, test Social GARDE X, perte à +1 Psychose, Nouveau scénario ; fortune : niveau et jauge. Seuil de la jauge à 10, validé par David le 23/10 |
| 🟢 C8 | **Livré et essayé le 23/10** | Tempérament et ses totaux, règles de création vérifiées (budgets selon l'âge, rangs, potentiels, spécialisations), points de développement dépensés |
| 🟢 C0.1 | **Livré et essayé le 23/10** | Corrections proposées par la relecture (23/10) : **modificateur de seuil du jet gardé** au tir — distance, mobilité, taille de la cible de −1 à +1, angoisse du tireur au-dessus de 3 de −1 à −2 ; seuil de 9 non modifiable pour viser à 3 d'angoisse et plus (p. 389-390, 412) |
| 🟢 C0.2 | **Livré et essayé le 23/10** | La carte des atteintes rappelle la **consigne de mort à −2** (implacable, logique ou évitée selon la conduite, p. 393), sans rien écrire |
| 🟢 C0.3 | **Livré et essayé le 23/10** | **Compétences hermétiques** déclarées au pilote : pas de jet « sans compétence » sur elles (p. 323-325) |
| 🟢 C0.4 | **Fait le 23/10** (rien à essayer) | Trois commentaires du code (`armesDeCrimes.ts`, son essai, `AttaqueDeCrimes.tsx`) citent la formule des dégâts en p. 395 : elle est en **p. 393** |
| 🟢 C9 · fiche HTML | **Livré et essayé le 27/11** (registre § 281) | Les chiffres de la fiche HTML lisibles : flèches du champ nombre masquées (« 12 » lu « 1 » sur les atteintes, compteurs de compétence vides) — `outils/fiches/masquer_les_fleches.mjs`, moteur de fiches 31, `d31d6838`. Le compteur, rond imprimé de 9,6 px, ne tient qu'un chiffre |

**Ordre conseillé :** C0 → C1 → C2/C3 → C4/C5 → C6–C8.
**Cas témoin :** `[1,3,4,6,8]`, compétence 2, seuil 8 : garder `[1,8]` donne une réussite
mitigée. L'ajout de champs dans le JSON ne remplace pas cette mécanique de conservation.

## Cthulhu Hack

🟢 **12/12/2026 — portées du pilote 1.5.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en distance fixe (mètres, convertis par l’échelle de la carte). Source : section « Distances » (v1v3) ; les portées donnent un Désavantage, pas un nombre. Fichier `Export Dirvers/corriges/Cthulhu-Hack-1.5.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Cthulhu-Hack.md).

**09/12/2026 — corpus relu et pilote 1.4.0 (registre § 335, § 337), réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** Les 18 fiches restantes relues contre la réédition v1v3 (PDF = imprimée + 1), 13 corrigées sur le fond : la Fortune se **pose** sur la fiche et le meneur la retire pour une complication (p. 42-43), le d6 des Chocs choisit l'effet (p. 31-32), le Hors Jeu Pulp retire 1 au résultat de la table (p. 50). Le doublon `la-mecanique-de-declin-des-ressources.md` est retiré à la demande de David (« Nettoies les fiches cthulhu hack »). Le pilote était conforme au livre ; seule la consigne de l'IA manquait : pilote **1.4.0** (`outils/cthulhu-hack/corriger_pilote_2026-12-09.py`, sortie `Export Dirvers/corriges/Cthulhu-Hack-1.4.0.gmos-driver`), identifiants et fiche inchangés, `controlerLePilote` sans constat (`outils/campagnes-de-recette/verifier_pilotes_2026-12-09.mjs`).

**Validation du 04/12/2026 :** David confirme les essais des lots livrés et des correctifs de novembre de cette section, y compris Combat-OS. Les anciennes mentions d’essai attendu ci-dessous sont historiques ; les recettes exhaustives et la relecture du corpus restent distinctes.

**Combat-OS, bestiaire relu — 19/11/2026 (registre § 263, T13).** Le chapitre des adversaires est relu contre le livre v1v3 (PDF = imprimée + 1), profils lus en image : fiche de corpus neuve `docs/systems/cthulhu hack/rules/bestiaire-et-adversaires.md` (règle du combat contre un adversaire, création d'un adversaire et table « Adversaires moyens », **22 profils** p. 54-62). Trouvé : le Mi-Go n'a pas de Malus au toucher dans le livre ; le 20 naturel dit « deux fois les dégâts […] l'Armure s'applique normalement » (p. 48), sans ordre explicite ; **tranché par David le 19/11** : les dégâts doublés, puis l'Armure (la fiche `degres-de-reussite-et-critiques.md`, qui disait l'inverse, est corrigée, comme le calcul de la riposte). **Pilote 1.2.0 livré le 19/11 (T14-T15)** : `Export Dirvers/corriges/Cthulhu-Hack-1.2.0.gmos-driver` (script `outils/cthulhu-hack/ajouter_le_bestiaire.mjs`, vérifié par `verifier_bestiaire.mjs` : zéro constat, 22 créatures avec leurs PV, riposte du Garde 3 et 7 sur un 20) ; le bestiaire porte Dés de Vie, Points de Vie (→ `hp`), Points d'Armure, Malus au toucher et 33 attaques à dégâts fixes. **Réimporté ; essai validé par David le 20/12/2026.** **« Riposte » livrée le 19/11 (T16)** : le bouton de la carte d'un adversaire de Cthulhu Hack applique au PJ ciblé les dégâts fixes de l'attaque choisie, moins son Armure (PA du Matériel, lus sur sa fiche, modifiables pour le Couvert), deux fois les dégâts puis l'Armure sur un 20 naturel ; vérifié dans une instance jetable (Garde contre Harvey : « 4, − Armure 1 = 3 », fiche 9 → 6). **Armure des adversaires livrée le 19/11 (T17)** : les Points d'Armure d'un adversaire du livre (colonne au rôle `protection`, ajoutée au pilote 1.2.0 régénéré) se retirent des dégâts d'un investigateur, par « Calculer » comme par la console de la carte ; le journal le dit (« 6 − Armure 1 ») ; vérifié dans une instance jetable (Garde 14 → 9 sur un coup de 6). **Lot Cthulhu Hack complet ; essai validé par David le 20/12/2026.**

**Clip Playwright livré le 06/11/2026 :** [MP4 de 3 min 36](../../output/clips/cthulhu-hack-mecanismes-et-outils.mp4), huit chapitres sur le pilote1.1.0 : Sauvegardes et Avantage/Désavantage ; Fortune joueur/MJ ; enquête et dés d’usure ; Matériel, armure et PA restaurés par la Fortune ; déclin mental et Choc ; effets et Moments ; Hors Jeu standard, pertes permanentes et récupération ; variante Pulp ; les trois tables de Table-OS. Aucun module indépendant au catalogue ; outils intégrés filmés. Légendes françaises et dés préparés ; [repères et vérifications](../../output/clips/cthulhu-hack/README.md), registre §226. Seize scènes et dix-huit images du MP4 relues. Pilote inchangé. Sélection de mécanismes, sans recette exhaustive : tous les Chocs/Folies, soins spéciaux, épuisement mental définitif, sorts, fiche HTML, import/rechargement et transports Hub non rejoués. Le tirage libre dans Table-OS est une référence, sans ajout d’effet à la fiche. Indice et conséquences narratives sont joués par le MJ.

**Campagnes de recette livrées le 25/10 :** [enquête et laboratoires](2026-10-25-campagnes-de-recette.md),
59 cas avec attendus, PJ rattachés aux joueurs existants Thomas D., Marie C. et Lucas R.
(identifiants de l’export RDD fourni par David le 25/10), outils transversaux ; registre § 178.
Les données et imports sont vérifiés, les essais humains restent à faire. **Défaut découvert :**
les secrets de séance `gmSecrets` sont transmis aux tablettes (GM-05, registre § 1 bis) ;
la recette n’est pas entièrement verte. Ce défaut transversal est distinct des cinq lots validés ci-dessous.

**Référence :** [manuel actuel](../User%20Guides/54-Jeu-Cthulhu-Hack.md),
et [audit et registre du 23/10](2026-10-23-cthulhu-hack-ameliorations.md).
Livre primaire fourni par David : `dmkl01bpdf_cthulhuhackreedition_v1v3.pdf`.
Relecture ciblée des cinq améliorations ; le corpus entier n'est pas déclaré relu.

**Déjà disponible :** Sauvegardes au d20, avantage/désavantage, Fortune après un jet raté,
dés d'usure, Folie/Choc, Hors Jeu avec table des Conséquences et récupération, PV raccordés
à la fiche. Le Hors Jeu standard n'est donc pas un nouveau chantier.

| Priorité | Amélioration possible |
| --- | --- |
| 🟢 P1 | Livré et essayé le 23/10 : aperçu, répartition exacte et application unique des pertes permanentes ; Détruit impose deux Sauvegardes distinctes |
| 🟢 P1 | Livré et essayé le 23/10 : PA déclarés sur les quatre emplacements ; déclin = −1 PA, restitué si la Fortune sauve l'usure |
| 🟢 P2 | Livré et essayé le 23/10 : défausse MJ contextualisée, relance du test mémorisé, Choc sans perte mentale et rappels narratifs |
| 🟢 P2 | Livré et essayé le 23/10 : suivi persistant des Moments, minutes, heures, scènes et échéances ; malus et Désavantages des effets généraux raccordés |
| 🟢 P3 | Livré et essayé le 23/10 : variante Pulp activée explicitement, coups suivants à zéro avec malus cumulatif, aucun PV rendu pendant le combat |
| 🟢 P2 | **Livré le 09/12/2026, réimporté et testé par David le même jour** (registre § 337) : pilote **1.4.0**, consignes de l'IA sur les Sauvegardes, les Avantages, les dés d'usure (Ressources et Matériel), le « Oui, mais », la Fortune et le combat |
| 🟢 P3 | Livré le 06/12/2026 (registre § 322, [spécification](2026-12-06-icones-des-notions-de-jeu.md)) : une icône devant la Santé mentale, sur la fiche, la fiche du PNJ, la tablette et Combat-OS ; contrat du thème v1.8, nom `sante-mentale`, dessin du thème `cthulhu hack` ; champ `icone` posé par le pilote **1.3.0** (`Export Dirvers/corriges/Cthulhu-Hack-1.3.0.gmos-driver`, à réimporter avec **Remplacer**). ✅ **Réimporté et essayé par David le 06/12** |

**Validation de David le 23/10 :** « ok c'est bon, c'est testé. Tu peux faire le commit et poussé ».

**Cas témoin :** une conséquence permanente n'est appliquée qu'une fois à la fiche ;
relever puis refaire tomber un personnage ne doit pas rejouer les pertes de son ancien tirage.
Barèmes contrôlés dans l'édition fournie. Les soins spéciaux, séquelles mentales définitives,
récupération mentale et cartes Contrecoups restent à auditer séparément ; ils ne sont pas
comptés parmi ces cinq améliorations. Vérifications et export dans le registre lié.

## Degenesis

🟢 **12/12/2026 — portées du pilote 2.4.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; le pupitre propose les armes de la fiche (`arme{n}` / `arme{n}_portee`). Source : Katharsys (portées à distance). Fichier `Export Dirvers/corriges/Degenesis-2.4.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Degenesis.md).

**Vérifié le 24/11/2026 (registre § 274).** Le constat du clip du 06/11 (« Calculer » sur un PJ laissait
Blessures superficielles et Traumatismes à 0) est réglé depuis T21 (§ 263, 19/11) : un PJ passe par
`handleApplyImpact`, qui répartit le coup sur les deux pistes et envoie le mental à l'Égo. L'essai qui
manquait est écrit (`calculerUnPjDeDegenesis.test.ts`).

**Clip Playwright livré le 06/11/2026 :** [MP4 de 3 min 57](../../output/clips/degenesis-mecanismes-et-outils.mp4), huit chapitres sur le pilote2.3.0 : action/Égo, maxima, combinaison/action complexe/confrontation/aide, round, attaque/défense/dégâts nets, deux pistes et Traumatismes, Sporulation/EX, Brûlure/Potentiel. Aucun module indépendant au catalogue ; outils intégrés filmés. Légendes françaises et dés préparés ; [repères et vérifications](../../output/clips/degenesis/README.md), registre §225. Constat distinct du tournage : le calculateur générique réduit les PV du PJ sans répartir ses pistes Degenesis (registre §1bis) ; le film passe par les commandes natives de santé. Seize scènes et dix-huit images du MP4 relues. Pilote inchangé ; sélection de mécanismes, sans recette exhaustive ou Hub rejoué. Les nouveaux tests du Germe après l’Argus sont laissés à la table.

**NP-C2 / NP-C3 — reprise commune du 03/11.** Diagnostic et aperçu de reprise des anciennes fiches PJ livrés : conservation, export JSON et retour arrière protégé. 252 tests ciblés et six parcours Electron passent ; huit captures relues. **Validation globale de David le 03/11 : « ok tout est testé, commit et pousse »**. [Suivi et cases à cocher](2026-11-03-np-c2-c3-reprises-droits-variantes.md). Les fonctions du pilote déjà validées restent acquises ; aucun défaut de droits n’est déclaré sur la seule absence d’essai.

**Validation globale des fonctions déjà livrées par David le 01/11/2026**, citation et portée dans le plan à cocher ; les propositions ci-dessous restent séparées.

**Référence :** [manuel 2.0.0](../User%20Guides/54-Jeu-Degenesis.md) ; registre § 188.
**Statut : fini le 30/10/2026** contre le livre de base français KatharSys
(`Degenesis - KATHARSYS_OCR.pdf`), pages imprimées (PDF − 1) ; pilote **2.0.0**
(`Export Dirvers/corriges/Degenesis_driver_gmos_finir.gmos-driver`), à réimporter avec **Remplacer**.

**Livré le 30/10 :** le pilote forgé par David (`Degenesis_driver_gmos_1793367219023`) ; le thème
`degenesis` (accepté 0/0), la fiche HTML `degenesis-fr` (129 clés) et la bannière, faits par Codex
([fiche](Archive/2026-10-30-etat-et-reprise-codex-fiche-degenesis.md), [thème](Archive/2026-10-30-etat-et-reprise-codex-theme-degenesis.md),
[bannière](Archive/2026-10-30-etat-et-reprise-codex-banniere-identite-degenesis.md)).

**Recette livrée le 30/10 :** [La Station des Cendres et deux laboratoires](2026-10-30-campagne-recette-degenesis.md), registre § 189 ; 21 nouveaux PJ pour les trois joueurs de l’export, 66 cas humains **NON TESTÉS**. **67 tests passent** ; imports natifs, remplacement isolé, trois Hub et Égo persisté éprouvés en instance jetable. **GM-05 confirmé dans le rapport initial** : douze secrets de séance transmis, assertion historique conservée ; corrigé et validé au § 200. Validation globale de David le 01/11 ; les résultats détaillés par appareil ne sont pas fournis.

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé prenait attribut + compétence pour le seuil de chaque dé, ne lançait aucun dé et exigeait quatre succès | **Livré le 30/10** : `jet.degenesis` (`dice/systemes/degenesis.ts`) ; réserve attribut + compétence, d6 réussis sur 4+ (`dice.successThreshold`), difficulté du livre en succès requis (Délicate 2 par défaut), modificateurs en dés, −1D par Traumatisme, Égo dépensé retiré de la fiche ; 12 dés au plus, le surplus en succès d'office ; déclencheurs « bien → légendaire » sur une réussite, échec critique quand les 1 dépassent les succès (p. 18-19, 100-106). Cartes `DegenesisAuJet.tsx`. Validé par David le 01/11 |
| 🟢 P1 | La fiche GM-OS et le pilote 2.0.0 | **Livré le 30/10** : 131 champs reprenant les 129 clés de la fiche HTML — 36 compétences au lieu de « Compétence 1 à 5 », six Potentiels, trois armes, deux armures, équipement — plus l'Égo maximal (à saisir) et la santé restante ; portées en bandes relatives à l'arme (−4D, −8D). Validé par David le 01/11 |
| 🟢 P1 | La santé à deux pistes et l'attaque mentale | **Livré le 30/10** : `combat.pistesDeSante` (`combat/logic/pistesDeDegenesis.ts`) à la porte des dégâts : Blessures superficielles jusqu'à (PHY+Résistance)×2, puis Traumatismes jusqu'à PHY+PSY ; la santé principale suit les deux pistes et se recalcule sur elles ; soin sur les Blessures ; dégât « mental » sur l'Égo (p. 94, 107). Validé par David le 01/11 |
| 🟢 P1 | L'initiative | **Livré le 30/10** : `combat.initiativeEnReserve` — PSY+Réactivité lancé en d6, score = succès, −1D par Traumatisme, actions en plus dites au journal (p. 100-101) ; le champ « reactivite » manquait au pilote forgé. Validé par David le 01/11 |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 30/10** : 16/16 ; quatorze fiches corrigées, une conforme, la fiche du ton réécrite ; affirmations sans source retirées (défense active, double de la portée longue, incubation, couvert, cumuls de Potentiels) |
| 🟢 P1 | La fiche HTML reliée | **Livré le 30/10** : moteur 20 → 21 (`outils/degenesis/integrer_au_moteur.mjs`), correspondance des 129 clés (`relier_fiche_degenesis.mjs`), validateur 0/0 ; e2e : fiche remplie depuis GM-OS. Validé par David le 01/11 |
| 🟢 P2 | Le thème `degenesis` et la bannière | **Livrés le 30/10** par Codex, thème accepté 0/0 ; à activer dans une campagne. Validé par David le 01/11 |

**Analyse complémentaire du 01/11/2026 — propositions DEG-A1 à DEG-A6.**
La réserve, les déclencheurs, le débit d'Égo au test, les Traumatismes et les deux pistes
sont livrés. Les limites suivantes sont encore visibles dans les lecteurs du code.
Sources : [round et initiative](../../docs/systems/degenesis/rules/initiative-et-deroulement-du-tour.md),
[ressources](../../docs/systems/degenesis/rules/jauges-et-ressources-individuelles.md),
[Brûlure](../../docs/systems/degenesis/rules/la-brulure-et-la-stimulation-des-chakras.md),
[réserves et résolution](../../src/modules/dice/systemes/degenesis.ts),
[pistes](../../src/modules/combat/logic/pistesDeDegenesis.ts),
[Jet système](../../src/modules/combat/useCombatStore.ts).

| Priorité / lot proposé | Constat vérifié au 01/11 | Amélioration proposée et critère de recette |
| --- | --- | --- |
| 🟢 P1 · DEG-A1 — Égo de l'initiative et première action | Le Jet système appelle la réserve avec des choix vides ; le panneau de test débite son Égo, mais sans souvenir partagé de la première action du round. Les actions supplémentaires sont dites au journal | Choisir 0–3 Égo avant initiative, débiter une fois, reporter les dés sur la première action puis les consommer ; suivre les actions disponibles et la surprise. Avec 2 Égo : +2D à initiative et première action, un seul débit de 2, aucun bonus sur la seconde ; rechargement sans second paiement. **Livré le 03/11** (registre § 207, pilote 2.1.0) : panneau « Round de Degenesis » de Combat-OS, dessiné dans Stitch et validé par David, à la place du Jet système — Égo 0 à 3 par combattant, « Pris par surprise » l'interdit, réserve saisie pour un adversaire sans fiche ; PSY + Réactivité + Égo − Traumatismes, Égo débité une fois sur la fiche, score en succès, une action plus une par paire de déclencheurs ; ordre décroissant, joueurs avant PNJ à égalité et simultanés entre eux (p. 100-101) ; actions dépensées par le panneau de jet (« Ce jet est une action du round », cochée d'office), la défense active ou « Action utilisée », « Rendre une action » sans rendre l'Égo ; « Round suivant » efface tout. Au panneau de jet, en combat, le menu « Égo dépensé » cède la place au bonus de l'initiative, sans débit (choix de David). `combatDeDegenesis.ts`, `useRoundDeDegenesisStore.ts`, `PanneauDuRoundDeDegenesis.tsx` ; cas du livre (Vedran 5, Kum et la meute 3, Falberg et Moniteur 2). **Validé par David le 04/11** |
| 🟢 P1 · DEG-A2 — Arme, défense et dégâts nets | Les circonstances sont saisissables ; armure, déclencheurs de dégâts et défense active restent arbitrés. La porte des pistes attend des dégâts déjà réduits | Choisir explicitement arme et protection active, calculer l'aperçu brut/déclencheurs/armure, puis envoyer le net aux pistes. Déclarer l'action de défense utilisée plutôt que multiplier librement les réactions ; 10 DM contre armure 3 doivent transmettre 7, pas déduire encore 3 au suivi de santé. Aucun cumul automatique des deux armures. **Livré le 03/11** (registre § 207, pilote 2.1.0, `jet.degenesis.combat`), dessiné dans Stitch et validé : l'arme de la fiche à la préparation (maniabilité en dés) ; au résultat, bloc « Attaque » pour le meneur — cible, défense passive composée (1, +1 actif, +1 couvert partiel, +4 total, +1 mouvement, divers, p. 106) ou active : esquive ou parade lancée depuis la fiche du défenseur (choix de David), une action retirée, réussie à égalité, refusée sans action, contre-attaque annoncée à trois déclencheurs en parade au corps à corps (p. 102, 106) ; dégâts = arme (F = PHY + Force, arrondi au-dessus) + déclencheurs + Potentiels − **une** armure choisie ; propriétés lues dans la fiche et décochables (choix de David) : Mortel → Traumatismes sans armure, sonique sans armure, Pénétration (N), Étourdissement → Égo (p. 155-156, 160) ; « Porter le coup » envoie le net aux pistes (`type` physique, mortel ou mental). Cas du livre : défricheur 11 + 1 − chemise 2 = 10 (p. 107). 13 essais de règles, 5 de composants, 3 du pilote. **Validé par David le 04/11** |
| 🟢 P2 · DEG-A3 — Maxima calculés et choix exclusifs | Égo maximal est un champ à saisir ; les formules dépendent de Concentration ou Pulsions, et Foi ou Volonté pour la Sporulation. La santé a déjà ses maxima natifs | Déclarer la branche retenue, calculer et expliquer les maxima, avertir d'une exclusivité contradictoire. INT 3 + Concentration 2 donne Égo max 10 ; une variation ne doit ni remplir gratuitement la jauge ni effacer les points permanents. **Livré le 04/11** (registre § 208, pilote 2.2.0, `jet.degenesis.maxima`), carte « Maxima » choisie par David : branche de l'Égo et de la Sporulation déduite de la compétence remplie, sinon déclarée et gardée dans la fiche (clé cachée `_gmos_degenesis`) ; contradiction signalée avec « Mettre … à 0 » (p. 26) ; Égo maximal (INT+Concentration)×2 ou (INS+Pulsions)×2 appliqué, la jauge seulement ramenée s'il la dépasse ; Sporulations, Blessures et Traumatismes expliqués et comparés aux formules du pilote (p. 94) ; Sporulations subies intactes. `maximaDeDegenesis.ts`, `MaximaDegenesis.tsx`. Stitch n'a rien rendu (quatre essais) : écran validé sur la capture. **Validé par David le 04/11** |
| 🟢 P2 · DEG-A4 — Coopération, combinaisons et confrontation | Le moteur compte les succès et les 6 ; il ne prépare pas la transmission des déclencheurs entre plusieurs jets ni une comparaison complète des deux camps | Proposer aide, test en chaîne et opposition comme procédures séparées. Pour la coopération, 2 déclencheurs apportent 2D au bénéficiaire ; en combinaison, reporter selon le corpus sans les compter deux fois ; à succès égaux, comparer les 6 avant l'arbitrage final. Conserver plafond de 12 dés et surplus en succès d'office. **Livré le 04/11** (registre § 208, pilote 2.2.0, `jet.degenesis.reserves`), choix de David : aide **et** action complexe, réserve adverse lancée par GM-OS — « Ce jet aide… » (+1 de difficulté), déclencheurs d'une aide réussie mis de côté en dés pour l'aidé, cochés d'office à son jet, sous le plafond de 12, pris une fois ; « Enchaîner un second test » reporte les déclencheurs, ajoutés au second s'il réussit (comptés dans le jet, donc dans l'attaque et la qualité), perdus sinon, consommés une fois (p. 20) ; confrontation : adversaire et attribut + compétence de sa fiche, ou succès et six saisis, verdict aux succès, aux six, statu quo ou défaite de l'initiative (p. 19-20) ; action complexe : objectif, versements de l'équipe (succès + déclencheurs), barre et « Objectif atteint » (p. 21). `jetsLiesDeDegenesis.ts`, `useJetsLiesDeDegenesisStore.ts`, `JetsLiesDegenesis.tsx`. Cas du livre : Falberg 3 succès 1 six contre l'Apocalyptique 3/0 ; combinaison 2 + 1 = 3 ; mine 2 + 1 = 3 ; l'exemple du chariot oublie deux déclencheurs. **Validé par David le 04/11** |
| 🟢 P2 · DEG-A5 — Sporulation permanente, Brûlure et Potentiels | La piste de contamination existe, mais le permanent n'est pas isolé ; Brûlure et six textes de Potentiels n'ont pas de suivi d'effets | Séparer subi/permanent, enregistrer les traitements et un usage de Brûlure avec puissance/durée, puis un choix explicite du Potentiel applicable. Puissance 2 : Égo et contamination évoluent de 2 selon leurs bornes ; la fin du bonus ne retire pas la contamination permanente. Valider chaque effet de Potentiel, sans interpréter automatiquement tout texte libre. **Livré le 04/11** (registre § 209, pilote 2.3.0, `jet.degenesis.contamination`), carte « Sporulation et Brûlure » dessinée dans Stitch et validée par David : jauge avec permanentes (clé cachée), seuils Mollusk, Stigmates, Porteur du Germe, Léperos (p. 186) ; test du Germe lancé par GM-OS (choix de David), un par point d'excédent non testé, difficulté l'excédent, échec = +1 permanent ; exposition PHY + Résistance contre le tableau, hermétique en succès d'office, échec +1 ou +1D (p. 186-187) ; EX −1D sans toucher aux permanentes, une dose par jour, « Nouveau jour » +1 Égo (p. 177) ; Brûlure légère (1) ou intense (1D) : Égo +P borné, Sporulation +P, stimulation gardée et remplacée par la suivante, la fin retire le bonus et laisse la Sporulation ; Discordia : attribut tiré à 1 ou 6, ni Égo ni Sporulation (p. 188-190). Stimulation proposée aux jets, cochée (choix de David) : Muse, Unité en dés, Gloire en succès mentaux et PHY +P/2, Bion en succès de résistance, Discordia ; Argus au round (+P dés, pas de surprise) ; Potentiel choisi au jet avec ses dés saisis. `contaminationDeDegenesis.ts`, `SporulationEtBrulureDegenesis.tsx`. **Validé par David le 04/11** |
| 🟢 P2 · DEG-A6 — Adversaire autonome à deux pistes | PJ et PNJ avec fiche passent par la porte des pistes ; l'adversaire de plateau sans fiche reste sur le suivi de PV générique | Donner à cet adversaire les valeurs minimales du système et utiliser la même résolution, y compris dégâts mentaux sur Égo. Rejouer la même attaque contre un PNJ lié et autonome : Blessures/Traumatismes identiques ; si les maxima manquent, demander une préparation explicite plutôt que prétendre calculer les pistes. **Livré le 04/11** (registre § 209), préparation au panneau du round dessinée dans Stitch et validée (choix de David : PHY, Résistance, PSY et Égo saisis) : écrits sur la fiche de plateau, santé = maxima des deux pistes ; `applyDamage` fait passer ses coups par `pistesDeSanteSelonLeJeu`, la porte des PJ et PNJ liés — même attaque, mêmes pistes (essai) ; « mortel » et « mental » compris ; non préparé, « à préparer » et le coup reste en PV avec un avertissement. `adversairesDeDegenesis.ts`. **Validé par David le 04/11** |

**Décision de périmètre :** conserver défense, cumul éventuel d'armures et Potentiels sous
validation du MJ tant que leurs entrées ne sont pas structurées. La présence de deux champs
d'armure n'autorise pas à additionner leurs protections. Ces propositions n'invalident pas
les 66 cas de recette déjà livrés ; elles demandent des cas supplémentaires après développement.

**Reste :** aucun lot DEG-A1 à DEG-A6 ; DEG-A5 et DEG-A6 (pilote 2.3.0) validés par David le 04/11 (« ok c'est bon »), DEG-A3 et DEG-A4 (pilote 2.2.0) le 04/11 (« tout est bon ») ; DEG-A1 et DEG-A2 (pilote 2.1.0) validés par David le 04/11 (« DEG-A1 et DEG-A2 sont testé ») ; les fonctions livrées le 30/10 ont été validées par David le 01/11. À la table, par choix : la contre-attaque (annoncée), Rafale, Régularité et les autres propriétés, les effets des Potentiels (leurs dés se saisissent), la durée des stimulations, la Gloire sur F, le transfert de la Muse ; un adversaire sans fiche non préparé perd ses PV d'un bloc.

**Sujets à auditer :** l'aide d'un PNJ (seuls les personnages des joueurs se proposent comme
aidés) ; une jauge de Sporulation qui additionne Foi et Volonté quand les deux sont remplies (la
carte « Maxima » le signale) ; l'arrondi de la Gloire (PHY +P/2, arrondi au-dessus, le livre ne le
dit pas) ; la Discordia sans Égo ni Sporulation (le livre ne lui donne pas de stimulation).

**Cas témoin :** Falberg, INS 2 + Dressage 1 : 3 dés, 2-4-6 contre 2 — réussite « bien » ;
PHY+Résistance 4 : 10 dégâts → 8 Blessures superficielles et 2 Traumatismes (p. 18-19, 107).

## Delta Green

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; le pupitre propose les armes de la fiche (`arme{n}` / `arme{n}_portee`). Source : section « Modificateurs de combat ». Fichier `Export Dirvers/corriges/Delta-Green-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Delta-Green.md).

**Finalisé le 24/11/2026 (registre § 275), essai validé par David le 20/12/2026.** David : « finalise Delta Green ».
- **Corpus relu 18/18** contre le *Manuel de l’Agent* (PDF = imprimée + 1). Erreurs du carnet
  corrigées, entre autres : blessure permanente (le plus petit d10 du test raté, caractéristique
  choisie par l’Officier Traitant), réanimation (un échec est définitif), réveil sans PV rendus,
  létalité sans critique propre, série « Pointu », thérapie (vérité ou mensonge), neutralisation.
  Retirés car absents du livre : cocher une case sans jet, jets secrets, « tir impossible au-delà du
  quintuple », étourdissement répété, cloisonnement chiffré.
- **Le catalogue était faux** : la fiche d’équipement générée inventait une bonne part des tableaux
  (« Cher », « Très cher », casque en Kevlar à 4, C4 à 15 %). Fiche retranscrite des p. 84-103,
  catalogue refait par `outils/delta-green/catalogue_depuis_le_livre.mjs` (fonction de la Forge,
  catalogue vide) : **138 objets** (54 armes, 6 protections, 21 véhicules, 57 matériels) au lieu de
  195 ; services hors catalogue. Pilote **2.2.0** :
  [`Export Dirvers/corriges/Delta-Green-2.2.0.gmos-driver`](../../Export%20Dirvers/corriges/Delta-Green-2.2.0.gmos-driver),
  mêmes identifiants, rien d’autre ne change ; `controlerLePilote` : zéro erreur, sept
  avertissements (valeurs du livre non numériques, « 10 ou 30 », « Entre 15 et 20 »).
- **Vérifié** : budget de la Forge (`corpusDerivable`), 995 essais de la Forge et du manuel.
- **Essai validé par David le 20/12/2026** : réimporter la 2.2.0 avec « Remplacer », ouvrir le catalogue (armes à feu,
  protections, véhicules), prendre un objet dans l’inventaire d’un Agent.

**Validation de David — 13/11/2026 :** « ok c’est bon tout est testé, corrige la doc, commit et pousse ». Les fonctions du pilote 2.1.0, la perte directe de SAN et les quatre boutons harmonisés sont validés. La relecture du corpus reste distincte : 1 fiche sur 18 relue ; les 17 autres ne sont pas déclarées relues par cet essai.

**Campagne de recette préparée — 12/11/2026, registre § 248.**
[Les dossiers de la pluie](2026-11-12-campagne-recette-delta-green.md) : un seul `.gmos`,
douze séances originales, trois héros liés à `p-1/p-2/p-3`, trois `[RECETTE]`, cinq ateliers,
36 cas humains NON TESTÉS, médias embarqués et restauration locale manuelle documentée.
Pilote 2.0.1 inchangé. **Contrôlé :** 59 essais automatiques, structure portable, caviardage
GM-05 et injection Nexus en mémoire (anciens PJ/avatars conservés), décodage hors ligne et
relecture des rendus. **Reste :** import Electron, rechargement réel, Hub réseau et recette
de David ; corpus toujours 0/18 relu, règles manuelles signalées comme provisoires.

**Préparation GM-OS Studio — 12/11/2026, registre § 246.** David crée le pilote et demande
index/sommaire, thème, bannière, identité visuelle et fiche. Livrés : 93 entrées de sommaire et
791 lignes d’index ; thème papier grisé et cadre vert sombre, trois ornements et quinze icônes ;
bannière 2400 × 600 ; identité STYLE / AVOID ; fiche française de deux pages, 239 zones et
233 clés, fidèle au formulaire fourni. Voir le [compte rendu des ateliers](2026-11-12-delta-green-studio.md).

**Contrôlé** : thème accepté (zéro erreur et avertissement), fiche acceptée (zéro erreur ; nouveau
modèle et absence de correspondance signalés), parcours autonome hors ligne, import/export,
calculs imprimés et captures des deux pages. **Suite réalisée** : compétences stabilisées, fiche
intégrée et correspondance reliée ; essai global de David validé le 13/11 (§ 249).
L’export 1.0.0 déposé pendant le travail contient encore `comp1` à `comp12` : aucune signification
ne leur est attribuée. Les calculs PV/SAN maximum sont automatiques dans le HTML autonome et
ont ensuite été raccordés dans GM-OS (§ 247). **Règles du pilote non auditées à ce stade** : aucun mécanisme
du corpus généré n’est déclaré relu ou validé par ces ateliers graphiques.

**Pilote 2.0.0 — 12/11/2026, registre § 247**, David : « /finir-un-pilote Delta Green, pour les
compétences vérifie dans le livre ; pour les points de vie, la règle c'est (FOR+CON)/2 ; corrige le
jet sur les critiques ». Livre : *Manuel de l’Agent* (`docs/systems/delta-green/livres.json`, page
du PDF = imprimée + 1) ; pilote `Export Dirvers/corriges/Delta-Green-2.0.1.gmos-driver`
(`outils/delta-green/finir_delta_green.mjs`), à réimporter avec **Remplacer**. Aucun personnage
n’existait sur la fiche 1.0.0.

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : critique sur 1 et complication sur 20, des valeurs de d20 ; aucun double ne comptait, et le contrôle de la Forge ne disait rien | **Livré le 12/11** : `jet.deltaGreen`, échelle `doubles` + `critiqueSur01` (`degresDeReussite.ts`, `systemes/deltaGreen.ts`) ; 01 et doubles réussis critiques, 00 et doubles ratés échecs critiques (p. 44) ; mots du livre au panneau et au pupitre (mode « seuil », sous 50 %) ; la Forge signale critique/complication avec ce bloc |
| 🟢 P0 | Les compétences : « Compétence 1 » à « 12 », sans nom | **Livré le 12/11** : les 42 lignes de la table p. 29 à leur base, vérifiées contre la fiche HTML ; spécialités d’Art, Artisanat, Pilotage, Science et Sciences militaires au menu du jet, à la suite du nom (2.0.1 : `libelleEnPrecision`, après l’essai de David — « +5 (10) » et compétences cachées sans spécialité) ; six lignes libres (langues) ; une compétence à 0 % ne se tente pas (p. 29) |
| 🟢 P1 | Caractéristique × 5, bonus et malus | **Livré le 12/11** : FOR, CON, DEX, INT, POU, CHA × 5 au jet (p. 18) ; −40 à +40 % ; chances ramenées entre 1 et 99 % (p. 43) ; la SAN se teste au jet |
| 🟢 P1 | La santé : aucune santé principale, les coups ne s’écrivaient pas sur la fiche | **Livré le 12/11** : PV principal, maximum (FOR + CON) / 2 arrondi au supérieur (p. 18, règle confirmée par David) ; VOL = POU ; SAN ≤ 99 − Inconcevable ; Seuil de rupture saisi ; cinq Attaches nommées avec score et case « endommagée » |
| 🟢 P1 | La fiche HTML reliée | **Livré le 12/11** : `delta-green-agent-fr` au moteur 26 (`integrer_au_moteur.mjs`), correspondance de 163 clés et 70 absents motivés ; validateur : acceptée, 0/0 |
| 🟢 P2 | Le corpus | Deux fiches resserrées pour tenir dans l’invite de la Forge (« Degrés », « Résolution ») ; trois options d’échec critique ajoutées (p. 44). **Relu 18/18 le 24/11** (registre § 275, commit c5346b68) : 1/18 le 13/11 (accoutumance corrigée contre p. 66, 73–74 : réussite automatique ≠ perte nulle, même D6 pour CHA et toutes les Attaches), les 17 autres le 24/11 contre le *Manuel de l’Agent* (PDF = imprimée + 1) ; vérifié le 04/12 : 18 fiches `relu: true`, chacune avec sa note |
| 🟢 P1 | La perte de SAN et le Seuil de rupture | **Livré le 13/11, § 249** : perte réussite/échec après le test, minimum/maximum critiques ; nouveau SR = SAN restante − POU, compte et rappel des troubles, folies temporaire/permanente. Accoutumance Violence/Impuissance : trois coches, remise à zéro sur crise concernée, coût permanent et réussite automatique avec perte de réussite ; reçus persistants contre double application. Carte du panneau de jet, PC et tablette. La nature des troubles et la projection sur une Attache restent arbitrées à la table |
| 🟢 P1 | L’inconscience à 2 PV | **Livré le 13/11** : 1–2 PV inconscient, 0 PV mort ; console, édition de fiche, synchronisation et plateau partagent le seuil ; aucun faux décès au journal à 2 PV ; soin à 3 PV conscient. La règle d’Argyropée reste distincte |
| 🟢 P1 | La létalité et les effets des critiques en combat | **Livré le 13/11** : sept armes lues sur la fiche de l’attaquant ; cible humaine confirmée, dégâts ordinaires doublés ; d100 de létalité sans critique propre, somme des chiffres (0 = 10), létalité et somme doublées sur critique à l’attaque. Couvert et protection finale après perforant saisis. Enrayement 1D4 tours, fatigue, surcharge et distraction au choix ; chute/tir accidentel consignés pour arbitrage. Une application par attaque ; protections massives/transcendantes à la table |
| 🟢 P2 | Les tests en opposition et la case d’amélioration | **Livré le 13/11** : comparaison des deux jets et des critiques, option poursuite pour deux échecs, égalité à arbitrer. Un échec de compétence coche la case hors Inconcevable ; fin de partie : 1D4 par case, plafond 99 %, décoche et second gain bloqué. 47 cases `experience.*` reliées, 210 clés en tout |
| 🟢 P2 | Les mots du livre partout | **Livré le 13/11** : libellé conservé dans le résultat, son transport tablette, l’étiquette commune, le journal et les jets cachés. « Réussite critique » / « Échec critique » remplacent les termes génériques pour Delta Green ; les autres jeux conservent leur vocabulaire |

**Correction après essai de David, 13/11 :** « SAN 60 SR 48 POU 12 Perte -5 ». Le champ refusait
les montants directs ; il accepte désormais `5`, `-5`, `−5` ou un dé seul, en plus du barème
réussite/échec. Les erreurs sont indiquées près du bouton. Cas exact vérifié : SAN 55, SR 48,
application unique et rechargement conservé (25 essais ciblés, Electron 1/1, types/lint/build verts).
Correctif du moteur, pilote 2.1.0 conservé ; essai validé par David le 13/11.

**Habillage du 13/11 :** les quatre boutons des suites du jet reprennent les boutons de référence :
perte de SAN et amélioration pleines comme « Lancer », dé adverse et opposition bordées comme
« Demander à ». Sept essais de commande et deux parcours Playwright 2/2 réussis ; images du manuel
actualisées, états actifs/désactivés relus. Aucune règle modifiée par cet ajustement visuel.

**Vérifié le 12/11** : `outils/delta-green/verifier_pilote.mjs` (zéro constat ; cas de la p. 44 à
50 %, FOR × 5, ±40 %, bornes, SAN, 0 %, PV) ; essais `deltaGreen.test.ts` (10) et
`deltaGreenAuPupitre.test.tsx` (3) ; corpus dérivable ; manuel ; `tsc -b`. **Manuel** : page
[`54-Jeu-Delta-Green`](../User%20Guides/54-Jeu-Delta-Green.md), deux lignes au 53. **Captures** : onze
images de l’application réelle, complétées le 13/11 (jet, spécialité, FOR × 5, critique, pupitre,
SAN, opposition, létalité, inconscience, fiche HTML).

**Essai de David le 12/11** : « ok les essais fonctionnent », sauf Pilotage introuvable au menu — corrigé en 2.0.1.
**Livraison du 13/11 :** [pilote 2.1.0 à réimporter avec Remplacer](../../Export%20Dirvers/corriges/Delta-Green-2.1.0.gmos-driver), mêmes identifiants et compétences ; [bilan et vérifications](2026-11-13-delta-green-ameliorations.md), registre § 249. **Essai global validé par David le 13/11** pour les cinq suites, le correctif SAN et les boutons ; corpus restant 17/18.

**Sujets à auditer :** catalogue d’équipement à verser depuis `equipement-et-materiel.md`, relecture
des 17 autres fiches. Les fonctions des nouvelles suites sont validées par David le 13/11. La campagne de recette est déjà livrée
au § 248 : ne pas la régénérer silencieusement ; son cahier d’origine décrit encore la 2.0.1.

**Cas témoin :** Armes à feu 50 % : dé 33 → réussite critique, 55 → échec critique, 01 → réussite
critique, 00 → échec critique (p. 44) ; FOR 15 → 75 %, −20 % → 55 %, +40 % → 99 % (p. 18, 43) ;
FOR 15, CON 12 → 14 PV (p. 18).

## Dune

🟢 **12/12/2026 — portées du pilote 2.1.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en zones (la bande se choisit au pupitre). Source : p. 171–176 (zones de conflit) ; le livre ne distingue que la zone actuelle et l’adjacente. Fichier `Export Dirvers/corriges/Dune-2.1.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Dune.md).

**Validation du 04/12/2026 :** David confirme les essais des lots livrés et des correctifs de novembre de cette section, y compris Combat-OS. Les anciennes mentions d’essai attendu ci-dessous sont historiques ; les recettes exhaustives et la relecture du corpus restent distinctes.

**Correctif du 27/11/2026 (registre § 281), essayé par David le même jour.** Fiche HTML du personnage : un
« 8 » coupé en deux dans les Motivations et les compétences (cases de 18,5 px), par les flèches du
champ nombre ; règle ajoutée aux deux gabarits (moteur 31, fiches livrées, `outils/dune/fiches/champs.css`).

**Correctif du 24/11/2026 (registre § 273), essai validé par David le 20/12/2026.** La carte de combat lit le `max`
de la jauge Détermination (/3, et non /10) et ne la montre plus sur un PNJ, qui la remplace par
3 Menace (p. 240) — `CombatCard.tsx`, essai `jaugeDeDune.test.tsx`.

**Clip Playwright livré le 06/11/2026 :** [MP4 de 4 min 14](../../output/clips/dune-mecanismes-et-modules.mp4), huit chapitres sur le pilote et le module existants : 2d20, Impulsion, Détermination/maximes, progression, Maison, accès des personnages, cinq arènes, zones, enquête et atouts. Légendes françaises et dés préparés ; [repères et vérifications](../../output/clips/dune/README.md), registre §218. Pilote inchangé. Le refus de métadonnées Dune structurées par le schéma générique est consigné au §1bis ; ce tournage ne valide pas l’import ou le rechargement.

**Données de recette livrées le 26/10/2026** ([bilan](2026-10-26-campagne-recette-dune.md),
registre § 182) : **Le Sceau de Néréide**, trois PJ rattachés aux joueurs existants, **Maison
Vaëlan** remplie, deux laboratoires et **66 cas manuels**. Le module existant de conflits
embarque zones/atouts/désirs ; guide des cinq arènes, aucun module supplémentaire nécessaire.
21 contrôles de données réussis, dont les 40 champs de Maison ; import et trois vrais Hub,
fiches PJ/Maison, jets et progression HTML, Menace et révélation d’intrigue vérifiés.
**GM-05 transversal seul échec** ; essais humains/matériel à faire. Aucun lot D0–D8 ou code
applicatif modifié ; talents non préconfigurés pour isoler la recette de base.

**Référence :** [projet futur D0–D8](2026-10-19-dune-propositions.md).
**Repris le 25/10/2026**, David : « Je voudrais finir les améliorations du driver Dune » ;
GM-OS confirmé fermé. Registre : § 175, suite de § 143 ;
[bilan et recette](2026-10-25-dune-finir.md).
L'export `Dune_driver_gmos_1792659586664` a été audité puis corrigé en **2.0.0**, clés conservées.
Le livre français et l'errata local 1.0 ont été consultés ; l'errata officiel 1.1 corrige aussi
le prix de qualité des atouts.

**Déjà disponible :** Compétence + Principe, 2–5d20, réserves Impulsion/Menace,
dés achetés, alternance des camps et tâche de défaite. Dune n'a pas à recevoir des PV génériques.

| Lot | État au 25/10 | Réalisation |
| --- | --- | --- |
| 🟢 D0 | Livré ; validé par David | Corpus 20/20 déjà relu (§ 173). Export réel audité : faux champ PV retiré, anciennes portées métriques retirées, clés conservées ; constructeur d'export reproductible |
| 🟢 D1 | Livré ; validé par David | Spécialisation déclarée et liste sur la fiche ; un 5 sous Combat 6 spécialisé vaut deux réussites |
| 🟢 D2 | Livré ; validé par David | Paiement au choix déjà essayé le 22/10 (§ 151). Le test conserve maintenant son bilan jusqu'à clôture : bonus non conservable, dépenses d'informations/traits/atouts, versement unique du reliquat |
| 🟢 D3 | Livré ; validé par David | Maximes structurées, Détermination, un dé automatique et relances sélectives, bafouer après résolution, récupération et rééquilibrage, action supplémentaire et début d'aventure explicite |
| 🟢 D4 | Livré ; validé par David | PNJ payés en Menace ; reprise personnelle avec +1 difficulté ; rétention refusée après attaque/déplacement raté et gratuite après discrétion réussie |
| 🟢 D5 | Livré ; validé par David | Application unique d'une attaque réussie à un vrai combattant ; mineur/tâche étendue ; qualité défensive au-delà de 8 ; survie une fois par scène et récupération distincte des PV, conséquences au choix du MJ |
| 🟢 D6 | Livré ; validé par David | Dés d'aide séparés, opposition non plafonnée à 5, marge 1–5, rachat signé des complications, réussite mitigée mécaniquement échouée ; bilan du défenseur |
| 🟢 D7 | Livré ; validé par David | Module partagé « Dune : conflits et Maison » : cinq arènes, Agent/Architecte, zones reliées, atouts visibles/cachés, neutralisation/récupération, désirs secrets et enquête d'intrigue. Le MJ valide tests et dépenses |
| 🟢 D8 | Livré ; validé par David | Maison dans le module, Menace initiale selon type/joueurs, carnet de progression avec aperçu, historique, limite par aventure, reconversion et qualité à 2 × nouvelle valeur |
| 🟢 D9 | Livré ; essayé par David le 27/11 | Fiche HTML du personnage : un « 8 » coupé en deux dans les Motivations et les compétences (cases de 18,5 px) ; flèches du champ nombre masquées sur les fiches PJ et Maison (§ 281, moteur de fiches 31, `d31d6838`) |

**Vérifié :** suite globale 9 111 tests, types, lint ciblé, construction et recette Electron (onze captures relues, vrai Hub à 360/768/1 180 px).
**Validation de David le 25/10/2026 : « tout est testé, c'est bon » ; D0–D8 passent au vert.**
**Atelier Studio du 25/10 :** fiches HTML fidèles PJ (30 champs) et Maison
(40 champs, armoiries importables) créées dans `output/fiches/dune/`, une page chacune.
Validation sans erreur, sauvegarde/JSON/zoom/impression/hors ligne et import réel dans un
moteur jetable vérifiés ; [livraison](../../output/fiches/dune/LIVRAISON.md).
**Intégrées et raccordées le 25/10 (registre § 176)** : rangées dans `docs/fiches/Dune/`, moteur 17 ; correspondance du personnage (maximes à leur principe dans `_gmos_dune`, spécialisations « Compétence : spécialisation ») ; Maison en **fiche de groupe**, qui fait foi, dont le pupitre du module prend le reflet (alliés et atouts restent au module). **Essayé et validé par David le 25/10** (pilote remplacé, Cockpit → Maison : « tout marche ») — `48b8691e`.
Aucun profil personnel n'a été ouvert. Les propositions historiques D0–D8 restent dans l'audit lié.
**Cas témoins :** un 5 sous Combat 6 spécialisé vaut deux réussites ; payer une action
d'un PNJ ennemi débite sa Menace ; une réserve pleine ne détruit pas l'Impulsion immédiatement
utilisable du test. Le plateau de zones fait partie de la livraison validée par David.

**Combat-OS, 19/11/2026 (registre § 263, T18 ; pilote inchangé)** : **« Attaquer » sur la carte
d'un PNJ** ouvre son test 2d20 dans la fenêtre « Fiche » — Combat + le principe le plus haut de sa
fiche proposé (PNJ mineur : une seule valeur de principe, sans maxime, livre p. 327), « PNJ
ennemi » coché d'emblée (Menace, p. 240) ; un test réussi ouvre « Appliquer cette attaque
réussie » sur la cible de la carte ; la reprise de l'initiative (+1) vaut aussi pour un PNJ.
« Calculer » et la console de dégâts sont masqués pour Dune (pas de PV). Essais
`JetDuCombattant.dune.test.tsx` (4) et e2e `combatDesAdversaires` (« Combat + Domination »,
cible Duncan). **Livré, essai validé par David le 20/12/2026.** Reste à faire : la case « Un dé vaut 1 » d'un
PNJ lit la Détermination de sa fiche, alors qu'un PNJ la remplace par 3 Menace (p. 240).

## Maléfices

🟢 **16/12/2026 — le jet de la tablette, corrigé le même jour (registre, § 1 bis du 16/12) ; essayé par David sur une vraie tablette le 20/12/2026 (« essai sur tablette ok »).**

- **La tablette** offre le panneau de jet de Maléfices : `reglePropre` est posé pour `jet.malefices`.
- **Le pupitre** reste en Sauvegarde.
- **Le menu Tirage** (avantage, désavantage) est retiré du panneau, chez le meneur comme sur la tablette.
- **Un échec** ne s'écrit plus « 1 fléau ».
- **Vérifié.** Huit essais neufs, rouges avant le correctif. Les quatre captures de tablette de Clémence Aubertin sont prises après le correctif.

**Pour mémoire, le constat d'origine du 16/12/2026 — corrigé le même jour, voir ci-dessus (commit `585f90ff`) :** sur la tablette, le joueur recevait des Sauvegardes au lieu du jet de Maléfices (registre, § 1 bis du 16/12).

- **Comment c'est apparu.** Le défaut s'est vu quand Maléfices a reçu son personnage de démonstration (Clémence Aubertin, `e2e/personnagesDesJeux.ts`, § 355). L'onglet « Lancer un test » montrait une carte par capacité, avec Normal, Avantage et Désavantage.
- **La cause.** `estUneSauvegarde` (`src/modules/dice/lectureDuPilote.ts`) ne reconnaissait que `jet.pendragon` comme un d20 jugé par son jeu.
- **Ce qui n'est pas touché.** Le panneau de jet du meneur, essayé par David le 09/12, lit bien `jet.malefices`.
- **Le pupitre** appliquait la même règle : vérifié, il reste en Sauvegarde.
- **Reste.** Rien : David l'a essayé sur une vraie tablette le 20/12/2026.

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essayé par David le 20/12/2026 (« tous les essais sont ok »).** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : p. 227, 230 (combat à distance) ; une portée s’écrit « 5/30 » (pistolet), « 50/200 » (fusil de guerre). Fichier `Export Dirvers/corriges/Malefices-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Malefices.md).

**09/12/2026 — pilote 2.0.0 livré, réimporté et essayé par David le même jour (registre § 340 à § 342).** David exporte le pilote forgé le jour même ; le contrôle le trouve **sans jet** (le groupe `jet` de la Forge avait échoué en silence, voir les améliorations communes), avec une initiative à 27 au lieu de 13, cinq champs en double et les secrets du meneur visibles. Demande : « tout d'un coup, section réservée au MJ ». Le [pilote 2.0.0](../../Export%20Dirvers/corriges/Malefices_driver_gmos_finir.gmos-driver), écrit par `outils/malefices/finir_malefices.py`, garde ses identifiants : réimporter avec **Remplacer**.

**09/12/2026, plus tard — pilote 2.2.0 livré (registre § 344), réimporté et M5 à M8 essayés par David le même jour.** Au même essai, la rangée « d20 / Standard » de l'initiative de Combat-OS débordait de sa carte avec la police du jeu : corrigée pour tous les jeux (§ 346). Demande : « fais M5-M6-M7-M8, pour info j'ai chargé le jeu de Tarot — le Grand Jeu de la Connaissance » ; décisions de David : la réussite critique d'une confrontation est **la valeur 1**, les cartes de confrontation et de Grand Art vivent **chez le meneur seul** (tirage au hasard ou lame saisie du vrai paquet), un Seuil de pratique sous 10 donne le **degré 1**.

**Références :** [manuel](../User%20Guides/54-Jeu-Malefices.md) ; livre de base, PDF = imprimée + 1 (`docs/systems/malefices/livres.json`) ; logique `src/modules/dice/systemes/grandJeuDeMalefices.ts` et `malefices.ts` ; cartes `MaleficesDuMeneur.tsx` et `MaleficesAuJet.tsx`.

| Lot | État | Ce qui est livré ou reste à faire |
| --- | --- | --- |
| 🟢 M0 | Livré le 09/12 | Corpus relu 16/16 contre le livre, sept fiches corrigées ; décalage du `livres.json` corrigé (§ 340) |
| 🟢 M1 | Livré et essayé par David le 09/12 | Le jet d'action : `jet.malefices` — d20 sous le seuil ajusté, biographie et circonstances (−3 à +3 chacune), particulière au tiers du seuil dès 6, 1 critique et 20 échec critique toujours, Chance et Mort lues dans les lames, annulées ensemble, relance par un point de Destin une fois (p. 136, 222-224) ; au panneau et depuis la tablette |
| 🟢 M2 | Livré et essayé par David le 09/12 | La fiche : doublons retirés ; Spiritualité et Rationalité 11/11 bornées 0-22 (p. 134, 240-241) ; Constitution santé principale, bornée à −1, plafonnée à sa valeur de départ (p. 131, 230) ; **Fiche du meneur réservée au MJ** (`reserveeAuMJ`), Fluide à 5 (p. 144) |
| 🟢 M3 | Livré et essayé par David le 09/12 | Initiative : moyenne d'Aptitudes physiques et d'Habileté arrondie à l'inférieur (p. 225) — GM-OS sait diviser dans une formule |
| 🟢 M4 | Livré et essayé par David le 09/12 | Portées du livre décrites arme par arme ; catalogue des neuf armes et de leurs dommages en Constitution (p. 227-228) |
| 🟢 M5 | Livré le 09/12 (pilote 2.2.0, § 344), réimporté et essayé par David le même jour | La **confrontation** (p. 237-239), carte du meneur seul : Spiritualité ou Rationalité, degré 0-5, ajustement −1..+1 ; lame tirée au hasard ou saisie du vrai paquet, **image du paquet** (`public/assets/decks/malefice/grand-jeu-de-la-connaissance/`, retournée à l'envers) ; valeur = chiffre romain, 23 − lui à l'envers ; réussite + degré ÷ 2 (valeur 1 : +1 de plus), échec − degré, hébété au degré 0 ; effets des arcanes majeurs du Destin (lame cachée comprise), les secrets marqués ; « Appliquer à la fiche » une seule fois, consigné sans les secrets ; paliers d'équilibre 3/19 et 0/22 signalés |
| 🟢 M6 | Livré le 09/12 (pilote 2.2.0, § 344), réimporté et essayé par David le même jour | Le **Grand Art** (p. 245-247), carte du meneur seul : Fluide + modificateur de la magie + bonus des participants (table p. 245) + supports, contre le Seuil de pratique, conditions matérielles ; lames d'effets secondaires ; « Préparer la confrontation » (degré selon le Seuil) ; jet de Fluide après un acte réussi, écrit une seule fois |
| 🟢 M7 | Livré le 09/12 (pilote 2.2.0, § 344), réimporté et essayé par David le même jour | Le **bestiaire** des treize PNJ (p. 341-346), par scénario ; colonnes reliées à la fiche (Constitution de départ et courante, capacités, Spiritualité, Rationalité, Fluide, modificateurs, cinq lames et la cachée) ; pouvoirs et secrets en particularités ; `controlerLeBestiaire` sans constat |
| 🟢 M8 | Livré le 09/12 (pilote 2.2.0, § 344), réimporté et essayé par David le même jour | Menu **Affrontement** à la carte « Préparer » : attaque au contact (moyenne Aptitudes physiques + Habileté, `capaciteDeContact`), à distance, défense corrigée selon l'Habileté de l'attaquant (+3 … −3), sans réussite particulière, avec le report à l'attaque (−3, −6, +3) ; `combat.departages: ['1d20']` (p. 225-227) |
| 🟢 M9 | Livré le 09/12 (pilote 2.1.0, § 343), réimporté et essayé par David le même jour | Thème `malefices` et fiches HTML livrés par David le 09/12, acceptés (§ 342). **Reliés** (« oui aux deux, relie ») : `malefices-fr` et `malefices-meneur-fr` au moteur (`BUILTIN_VERSION` 34, fonds allégés au passage, `outils/malefices/integrer_au_moteur.mjs`) ; correspondance `docs/systems/malefices/fiche/correspondance.json`, 49 clés sur 49 (transformation `aptitudesParConstitution` pour les vingt cases d'Aptitudes physiques) ; le suivi du meneur reste sans lien. Pilote aligné sur la fiche : une case « Lame du Destin N et orientation » (la Chance et la Mort lues en tête), « Lieu et date de naissance » en une case, notes de la page 4 = notes du joueur ; les Aptitudes physiques baissent de 1 à 8 sous une Constitution de 9 (p. 230), au jet (panneau et tablette, « Constitution −N ») et à l'initiative |

**Sujets à auditer :** ~~un Grand Art à plusieurs participants n'écrit le Fluide que sur le personnage du panneau~~ — **corrigé le 09/12** (§ 347, essayé par David le 20/12) : disciples choisis parmi les PJ de la campagne ou saisis pour un PNJ, une lame d'effets par participant écrite sur la fiche de celui qui l'a tirée, confrontation de chaque PJ disciple sur sa fiche ; un disciple PNJ n'a pas de fiche (gains « à noter ») ; les arcanes mineurs n'ont pas d'effet secondaire (le livre n'en dit rien) ; la lame tirée ne passe pas par Deck-OS ; les deux valeurs d'âge contradictoires du livre (Dorgères, Prigent-Nadin) sont signalées en particularité ; un personnage créé sur la fiche forgée perd les champs retirés (`aptitudes_physiques_cap`, jauges en double ; en 2.1.0, `orientation_1..5` et `date_naissance`, à recopier) ; une Constitution jamais saisie compte comme « pas de baisse » (le facteur de l'initiative l'annule sous 1) ; la section réservée n'était qu'un masquage d'écran, ses valeurs partaient vers les tablettes — **corrigé le 09/12** (PRV-02, registre § 345 : champs retirés de la charge des joueurs, essayé à la table par David le 09/12) ; la Chance qui a « sauvé d'un grand danger » se décoche à la main.

**Cas témoin :** Annette, Culture générale 12, ignare en alchimie (−3), circonstances 0 → seuil 9 ; un 7 est une réussite, un 3 une réussite particulière (p. 224). Antonin, Aptitudes physiques 14 et Habileté 13 → initiative 13 (p. 225) ; à Constitution 6, Aptitudes physiques 11 au jet et initiative 12 ; à Constitution 1, 6 et 9 (p. 230). Confrontation : Bastien, Spiritualité 12, degré 2, la Lune Noire à l'endroit (18) → −2 ; Odette, Spiritualité 8, degré 1, le Grand Livre à l'envers (3) → +1 et +1 Fluide secret (p. 238-239). Grand Art : l'amulette de Bastien, 6 − 2 + 1 + 2 = 7 contre 11, échec, le Diable déclenche l'effet (p. 246-247). Défense : Antonin 15 − 2 = 13, un 10 la réussit ; son attaque passe à 13 + 1 − 3 = 11 (p. 226).

## Nephilim Légende

🟢 **12/12/2026 — portées du pilote 2.2.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : p. 131–133 (tir). Fichier `Export Dirvers/corriges/Nephilim-2.2.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Nephilim.md).

**09/12/2026 — corpus relu et pilote 2.1.0 (registre § 333, § 337), réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** Les 21 fiches relues contre le livre et l'errata Quintessence v1.3, 17 corrigées. Deux écarts du pilote corrigés par `outils/nephilim-vecus/corriger_pilote_2026-12-09.py` (base : l'export du 21/11, 2.0.0 → 2.1.0, sortie `Export Dirvers/corriges/Nephilim-2.1.0.gmos-driver`) : la description de `jaugeDeTraque` (la Science occulte compte quel que soit le seuil ; le livre vide la jauge à l'aube, GM-OS dès le seuil, **choix de David du 18/10 conservé**) ; la suite « Critique en Science occulte » devient « Critique sur un test de Ka », sur les sections des Arts, du pentacle et des constructs (Quintessence p. 154-155). Vérifié : `controlerLePilote` sans constat, `suitesDuJet` (approche `ka_fire` → la suite ; Vécu passé seul → rien), manuel `54-Jeu-Nephilim.md` à jour.

**Clip Playwright livré le 05/11/2026 :** [MP4 de 3 min 29](../../output/clips/nephilim-mecanismes.mp4), huit chapitres sur les mécanismes propres au jeu, légendes françaises et dés préparés. Scénario en profil jetable, douze images de scènes et dix-huit images du film relues ; [repères et rapport](../../output/clips/nephilim/README.md), registre § 216. Aucun changement du pilote ; l’essai sur tablette physique reste distinct.

**Campagnes de recette Nephilim livrées le 26/10 :** [Le Méridien de verre et deux laboratoires](2026-10-26-campagne-recette-nephilim.md), registre **§ 183**. Astérion/Thomas, Ismérie/Marie, Nahal/Lucas et leurs Simulacres ; Magie, Kabbale et Alchimie, Pentacle fictif, **70 cas avec attendus**, outils transversaux préparés. Aucun module spécifique compatible dans le catalogue. **26 contrôles de données**, imports/remplacement et trois Hub/HTML/jets, Sapience et débordement de Traque persistés ; GM-05 seul échec (12 chemins). Cas humains et matériel à essayer. Pouvoirs fictifs RECETTE identifiés, aucun correctif du pilote.

**Références :** [chantier, § 15 et suite](2026-10-17-chantier-nephilim.md) et
[manuel actuel](../User%20Guides/54-Jeu-Nephilim.md).
Les propositions N1–N9 ajoutées à l'ancien document RdD ne décrivent plus à elles seules
l'état actuel : une grande partie a été réalisée depuis.

**Déjà disponible :** Arts occultes au jet, Stase et Effet Mnémos de bonus, suites proposées
des critiques, Ka dominant sur les deux fiches et plafond de Stase, Alchimie avec consommation
des Materiae Primae au lancer, recharge des MP, 31 époques et 155 Vécus, suggestions sur tablette.
Les captures correspondantes existent.

| Lot | État | Ce qui est livré (23/10, pilote 2.0.0) |
| --- | --- | --- |
| 🟢 N1 | Livré et essayé le 23/10 | Malus des Conséquences au jet : physiques sur une action physique, magiques sur les Arts, retirés du Vécu avant l'approche (p. 137-138) |
| 🟢 N2 | Livré et essayé le 23/10 | Santé en cases nommées, deux pistes ; « Encaisser N » propose les seules absorptions permises, hors de combat ou degré de Chute ; repos, transfert à la stase, durées de guérison (p. 135-139) |
| 🟢 N3 | Livré et essayé le 23/10 | Paliers des Chutes et alerte dès 8 ; forme du Khaïba et ses interdits au jet ; mise en jeu (PS de Chute, une fois par séance) (p. 148-152) |
| 🟢 N4 | Livré et essayé le 23/10 | Pacte de Kabbale en opposition, table des actions opposées et errata ; dommages et bannissement (p. 123, 198) |
| 🟢 N5 | Livré et essayé le 23/10 | Stase : test, pleine en la quittant, +1 par jour en Plexus ou Nexus (errata p. 160), rappels de la remise en stase |
| 🟢 N6 | Livré et essayé le 23/10 | Effet Mnémos en tant que Vécu, Sacrifice (réussite d'office), sort à retenter (1 PS ou 1 stase), Chute soignée par le critique, carte d'expérience (p. 118-119, 154-155, 183) |
| 🟢 N7 | Livré et essayé le 23/10 | Second élément de l'Œuvre au blanc consommé, Ka le plus faible du construct ; assemblage des constructs contrôlé (p. 216-220 ; errata p. 217) |
| 🟢 N8 | Livré et essayé le 23/10 | Lieu magique et conjonction au bandeau (réserves nommées) : bonus et malus aux Sciences occultes et aux approches (p. 160) |
| 🟢 N9 | Livré et essayé le 23/10 | Métamorphe exprimé, Impressionner, métamorphoses permanentes ; Seuil RK et jeton de Traque proposé (p. 112-113 ; errata p. 146, 174) |
| 🟢 Essai | Testé et validé par David le 04/12/2026 (confirmation sur cette ligne) | Suggestions sur tablette physique et consommation automatique des MP en séance |
| 🟢 2.1.0 | Livré le 09/12/2026, réimporté et testé par David le même jour (§ 337) | Jauge de Traque décrite selon le livre ; suite proposée sur une critique de sort, d'invocation ou de formule (p. 154-155) |

**Décisions à préserver :** les suites de critiques passent par un bouton ; l'option finale
pour les MP est le débit **au lancer**, qui a remplacé le premier choix manuel. La Traque
monte immédiatement au Seuil RK selon le choix de David, même si l'errata situe l'effet à l'aube.
**N1–N9 livrés le 23/10 (registre § 165)**, demande de David : *« je propose que l'on s'attaque à finir Nephilim Legend » ; GM-OS éteint ; périmètre complet N1–N9 ; cases de santé nommées ; lieu et conjonction réglés par le MJ au bandeau ; à partir de l'export du 22/10*. Module
`src/modules/dice/systemes/nephilimRegles.ts`, cartes `NephilimAuJet.tsx`, pilote
`Export Dirvers/corriges/Nephilim_driver_gmos_finir.gmos-driver` (`outils/nephilim-vecus/finir_nephilim.py`).
**Essai de David validé le 23/10** (« ok tout est bon tu peux valider. Commit et pousse »). Vérifié : 36 essais du module et du panneau, 1 du bandeau, contrôles de la Forge (zéro constat sur le pilote), jet réel composé avec le pilote ; captures réelles dans Electron (14, dont 5 nouvelles) ; suite complète 8 904 essais verts. Points tranchés : les cases de bonus du
Ka-Terre sur la piste physique seulement (la fiche n'en prévoit pas en magique) ; l'action physique cochée
d'office quand une Conséquence physique l'est ; le malus magique sur les seuls Arts. La [consigne au Studio](2026-10-23-consigne-studio-nephilim-finir.md)
est livrée le soir même (validateur ACCEPTÉE, moteur 16). **Essai complémentaire sur tablette physique et consommation automatique des MP validé par David le 04/12/2026.**
Ne pas rouvrir ces choix en recopiant les premiers paragraphes historiques du chantier.

## NOC

🟢 **12/12/2026 — portées du pilote 2.6.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en distance fixe (mètres, convertis par l’échelle de la carte). Source : p. 250 (Situations de combat) ; la table donne un niveau requis, pas un modificateur. Fichier `Export Dirvers/corriges/NOC-2.6.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-NOC.md).

**09/12/2026 — corpus relu, *Gangs du Karst* et pilote 2.5.0 (registre § 336, § 337), réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** Les 18 fiches relues contre le livre de base (PDF = imprimée + 2), 17 corrigées ; la Cabale relue contre *Gangs du Karst* (recueil *Diffractions obsidionales*, p. 128-135), désormais seconde entrée de `docs/systems/noc/livres.json`. Deux écarts du pilote corrigés par `outils/noc/corriger_pilote_2026-12-09.py` (base : le corrigé 2.4.0, sortie `Export Dirvers/corriges/NOC-2.5.0.gmos-driver`) : `talents` retiré des seuils de huit de la Traque (Recherché) et de la Noirceur (Possédé), que le livre ne pénalise pas (p. 253-255) ; consignes de l'IA réécrites sur « un drame baigné d'espoir » (p. 266), le jet, Vécu, Espoir, Singularité, Fiel et Menace. Vérifié : `controlerLePilote` sans constat, modules NOC-M1 à M4 et identifiants inchangés, manuel `54-Jeu-NOC.md` à jour.

**04/12/2026 — NOC-M1, NOC-M2, NOC-M3 et NOC-M4 testés et validés par David**, sur sa déclaration : « marque NOC-M1, NOC-M2, NOC-M3, NOC-M4 comme testé et commit l’ensemble ». Validation globale des modules livrés ; aucun relevé détaillé de gestes supplémentaire ni validation des 62 cas de recette n’est déduit de cette déclaration.

**Vidéo des quatre modules livrée le 30/11/2026 — registre § 294 :**
[MP4 de 19 min 08 s](../../output/videos-explicatives/noc/2026-11-29-r1/livraison/NOC-Les-quatre-modules.mp4),
[notice et campagne de départ](../../output/videos-explicatives/noc/2026-11-29-r1/livraison/LIRE-MOI.md).
Pilote 2.4.0 inchangé ; 28 séquences, 56 cartes françaises sans voix, gestes Electron réels.
**Raccord Sources à la Menace corrigé**, fermeture confirmée par David ; la destination du Fiel
déclarée par le pilote remplace `menace` codé en dur. **19 tests ciblés, types/lint/build réussis**.
Menace 2 → Marqué +3, Nora 2 → 1 Faveurs, archives versionnées et Progression 4 → 2 vérifiés,
avec rechargement final repris sur une instance identique. 56 cartes et 28 résultats du MP4
examinés, décodage intégral et chapitres contrôlés ; visionnage humain continu non exécuté.
Les limites du film (Hub physique, redémarrage et aller-retour par interface) restent distinctes de la validation globale des modules déclarée par David le 04/12. [État et reprise](Archive/2026-11-30-etat-et-reprise-video-noc.md). Aucun git d’écriture.

**Modules externes commencés le 28/11/2026 — registre § 290 :**
[spécification NOC-M1 et feuille de route des quatre modules](2026-11-28-noc-modules-externes.md).
David : « commence les modules externes possibles pour NOC » ; GM-OS fermé confirmé. Premier
lot : Bureau de l’Administration, avec rappels de l’identité visuelle NOC demandés par David.
Le dessin corrigé est retenu par David (« ok c'est très bien »). NOC-M1 et M2 sont testés et validés par David le 04/12 : [Sources et factions de la Cabale](2026-11-28-noc-sources-et-factions.md), registre § 291. **M1/M2 commités `837710a5`** à la demande de David. **M3 testé et validé le 04/12** : [Archives et cladogrammes](2026-11-28-noc-archives-et-cladogrammes.md), registre § 292, pilote 2.3.0. **M3 commité `125421ef`**. **M4 livré le 29/11, testé et validé le 04/12** : [Éveil et Transcendance](2026-11-28-noc-eveil-et-transcendance.md), registre § 293, pilote 2.4.0. Ces quatre modules restent distincts des neuf améliorations du socle validées.

**Clip Playwright livré le 06/11/2026 :** [MP4 de 3 min 18](../../output/clips/noc-mecanismes-et-outils.mp4), huit chapitres sur destin, Fiel/Menace, réserves, Cabale, Séquelles, repos/entraide, Faveurs et Rouage hostile. Légendes françaises, dés préparés ; [repères et vérifications](../../output/clips/noc/README.md), registre §219. Au moment du clip, aucun module indépendant NOC : les outils intégrés sont filmés. M1/M2 sont ajoutés le 28/11. Treize scènes et dix-huit images du MP4 relues ; pilote inchangé, pas de transport Hub rejoué.

**Campagnes de recette livrées le 25/10 :** [Le neuvième timbre et deux laboratoires](2026-10-25-campagne-recette-noc.md),
**Cabale Les Veilleurs du Palier déjà remplie**, trois Contacts et leurs Faveurs, PJ rattachés
aux mêmes joueurs existants (Thomas D., Marie C., Lucas R.), **62 cas avec attendus** ; registre
§ 179. Données et essais automatiques distincts des essais humains restant à faire.
Le défaut transversal GM-05 (`gmSecrets` diffusés aux tablettes, § 1 bis) reste consigné ;
aucun correctif applicatif dans cette livraison de données.

**Références :** [améliorations du 19/10](2026-10-19-ameliorations-noc.md) et
[reprise du 25/10, sources et contrôles](2026-10-25-noc-finir.md), registre § 177.
David demande de finir NOC et fournit le livre de base ; GM-OS confirmé fermé.
Les changements Dune de Claude ont été conservés. Les numéros restent ceux de la note du 19/10.

**Déjà disponible :** jet de Destin, Fiel/Menace, jauges de péril et malus, réserves des Héros,
Cabale, moment de calme, effets du Fiel et recharge de nouveau scénario.

| Point | État au 25/10 | Réalisation |
| --- | --- | --- |
| 🟢 1 | **Livré le 22/10** | La Séquelle se propose sous le bandeau quand une jauge de péril atteint 8 ; « Noter » l'ajoute au champ Séquelles (registre § 150, `NOC_driver_gmos_sequelles`). Réimporté et essai de David validé le 22/10 |
| 🟢 2 | Livré et validé par David le 25/10 | Bénéficiaire choisi avant attribution, écriture de Singularité et journal ; jet traité une seule fois |
| 🟢 3 | Livré et validé par David le 25/10 | Soupçon réparti dans l'aperçu, borné aux récupérations possibles ; application bloquée tant que le choix est incomplet |
| 🟢 4 | Livré et validé par David le 25/10 | Lumière répartie entre soi et les alliés à portée d'Aura ; sources cumulables, point jamais dupliqué ; la Loi valide les portées |
| 🟢 5 | Livré et validé par David le 25/10 | Participants au repos et partage d'Extase, plafond propre au bénéficiaire ; Fiel diminué seulement si tous les Héros se reposent |
| 🟢 6 | Livré et validé par David le 25/10 | Cibles explicites, personnages épargnés décochés ; Rouages alliés avec réserve d'Espoir inclus pour la Fatigue. Le livre parle des alliés des Héros |
| 🟢 7 | Livré et validé par David le 25/10 | Faveurs par Contact de Réseau, dépenses 1/3/5 et recharge ; complément de la feuille sur PC/tablette, règle Diffractions p. 134 |
| 🟢 8 | Livré et validé par David le 25/10 | Neuf pistes numériques, 78 anciennes clés conservées et synchronisées, imports et sauvegardes migrés ; moteur 18, aucun autre gabarit changé |
| 🟢 9 | Livré et validé par David le 25/10 | Recharge des pistes de Cabale et des Contacts au Nouveau scénario ; horodatage du groupe mis à jour pour la synchronisation |
| 🟢 NOC-M1 | Testé et validé par David le 04/12/2026 | **Bureau de l’Administration** : autorisations, réquisitions, mandats et signalements ; budget Bureau, Rang, délais, validité et quota ; pupitre de la Loi et documents ciblés aux joueurs, ornements du thème NOC. **109 essais réussis**, types/lint/build ; huit captures des composants réels hors ligne à 1440/1180/768/360 px relues. **Pilote 2.1.0 à réimporter avec Remplacer**, zéro constat, identifiants et fiche conservés. Pages 58/289–290 relues en PDF/image ; conséquences sur les fiches manuelles. Dessin choisi par David ; **Essai du module validé par David le 04/12** ; contrôles automatiques historiques ci-dessus |
| 🟢 NOC-M2 | Testé et validé par David le 04/12/2026 | **Sources et factions de la Cabale** : Sources libres et quatre exemples sourcés, Marqué/Exclusion, gains d’Atout par delta, pistes Cabale/membres, Contacts/Faveurs lus sur la fiche. Grande Faveur cumulée dans la même faction, Contact perdu choisi ; Nouveau scénario ne le recrée pas. Intention, reçu durable et reprise sans double débit au poste MJ. Dessin choisi par David ; **462 essais distincts (14 Node + 448 Vitest)**, douze captures hors ligne, types/lint/build. Pilote **2.2.0**, M1 conservé, zéro constat. *Diffractions* p. 128–135 relues ; Revers spéciaux et Séquelles de seuil manuels. **Écritures/rechargement filmés le 30/11 ; module testé et validé par David le 04/12**. [Spécification et preuves](2026-11-28-noc-sources-et-factions.md) |
| 🟢 NOC-M3 | Testé et validé par David le 04/12/2026 | **Archives et cladogrammes** : document large et registre repliable choisis par David ; dossiers/pièces privés, images normalisées, copies versionnées révélées aux Héros choisis, retrait ciblé et archivage conservant l’historique. Transport privé existant, refus des médias non autorisés ; aucune mécanique d’exposition inventée. **450 essais (15 Node + 435 Vitest)**, types/lint/build, seize captures hors ligne à 1440/1180/768/360. **Pilote 2.3.0**, M1/M2 conservés, fiche inchangée, zéro constat. **Versions, sauvegarde et rechargement filmés le 30/11 ; module testé et validé par David le 04/12**. [Spécification et livraison](2026-11-28-noc-archives-et-cladogrammes.md) |
| 🟢 Pilote 2.5.0 | Livré le 09/12/2026, réimporté et testé par David le même jour (§ 337) | Recherché et Possédé sans malus aux Talents (p. 253-255) ; consignes de l'IA (p. 266) |
| 🟢 NOC-M4 | Testé et validé par David le 04/12/2026 | **Éveil et Transcendance** : dossiers/jalons privés, copies révélées figées, catalogue des 28 Talents 6–7, Merveilles/Prodiges et fonctions. David choisit débit natif de 2 Progression, reprise sans double dépense et même accès pour les fonctions ; trois onglets/document large retenus. Livre p. 200–209/262–263 relu, pas de jauge d’Éveil inventée. Coût/illumination/projet financé/réalisation séparés ; solde ancien à reprendre depuis la fiche HTML. **709 essais distincts**, types, seize captures hors ligne ; contrôle final de construction dans les preuves. Pilote **2.4.0**, M1/M2/M3 et identifiants conservés, zéro constat. Clé de reçus M2 manquante au schéma commun ajoutée. **Paiement/reçu et rechargement filmés le 30/11 ; module testé et validé par David le 04/12**. [Spécification](2026-11-28-noc-eveil-et-transcendance.md) |

**Audit du livre :** les dés offerts par les 10 sont optionnels, sur la fiche et au pupitre ;
Ferveur 4+ augmente les dés donnés par l'Espoir personnel ; au pupitre les 1 alimentent le Fiel
sans retirer de réussites. Export `Export Dirvers/corriges/NOC_driver_gmos_2.0.0.gmos-driver`.
**Déjà vérifié :** migration des anciennes données et fonctionnement hors ligne ; les deux
fiches sont acceptées sans erreur ni avertissement ; Forge sans constat. Recette Electron et
tablette réussie aux trois largeurs 360/768/1180, 17 captures actualisées. Types et lint réussis ;
9 150 tests réussis (quatre ignorés), construction de production réussie (`npm run validate`).
**Validation de David le 25/10 : « ok tout fonctionne ».** Les neuf points sont terminés et
validés ; réalisation commitée dans `bf83cbf6`. Les conséquences narratives des Séquelles,
les soins lourds et les portées restent à la Loi.

## Pendragon

🟢 **12/12/2026 — portées du pilote 2.5.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en distance fixe (mètres, convertis par l’échelle de la carte). Source : p. 147–153 (distances de mêlée, portées des armes de jet). Fichier `Export Dirvers/corriges/Pendragon-2.5.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Pendragon.md).

**04/12/2026 — blocage commun des six pupitres corrigé pendant la préparation de la vidéo.** Des reflets de fiche identiques mais dont les propriétés étaient ordonnées différemment déclenchaient une relecture sans fin (« Enregistrement en cours… »). Le pupitre compare maintenant les valeurs avec l’utilitaire de comparaison profonde existant. Deux tests de non-régression, 123 essais ciblés réussis, types, lint et build validés. La répétition Electron des 33 séquences passe, y compris les écritures sur fiche, la succession, l’hiver clos et le rechargement. **Film livré : 26 min 32 s, 12 chapitres, 33 séquences**, textes français sans voix ; calage et décodage intégral, 13 images du MP4 examinées. Visionnage humain intégral non exécuté ; nouvel essai validé par David le 20/12/2026. [Note et preuves](2026-12-04-video-explicative-pendragon.md).

**03/12/2026 — PDR-M4 à M6 livrés, essayés par David le même jour (§ 311).** Le [pilote 2.4.0](../../Export%20Dirvers/corriges/Pendragon-2.4.0.gmos-driver) conserve M1–M3 et ajoute trois entrées dans le cadre visuel retenu : écurie sur les cinq chevaux natifs, famille/succession avec nouvelle fiche reçue, tournois/joutes/festins. Livre du Maître v1 consulté en texte et en images ; registre des livres complété. Tests moteurs, UI, hôte réel sur stockage fictif, ports natifs et archive ; 32 captures hors ligne, types et compilation. [Parcours et limites de recette](../../output/pendragon-m4-m6/LIRE-MOI.md), [spécification](2026-12-03-modules-pendragon-m4-m6.md). Import réel, Hub, redémarrage et aller-retour `.gmos` par l’interface : essai validé par David le 20/12/2026 ; le bloc Écurie de Combat-OS garde sa validation du 03/12.

**03/12/2026 — PDR-M1 à M3 livrés, essayés par David le même jour (§ 310).** Dessin retenu (« c’est bon continue »), trois pupitres et vues joueur, moteurs et raccord de fiche, durées et usages au panneau natif. **Pilote [2.3.0 à réimporter avec Remplacer](../../Export%20Dirvers/corriges/Pendragon-2.3.0.gmos-driver)** ; 452 champs et identifiants conservés, 2.2.0 intacte. Tests moteurs/composants/hôte/raccord/livraison, types, compilation et 24 captures hors ligne ; [preuves et parcours humain restant](../../output/pendragon-modules/LIRE-MOI.md). [Spécification détaillée](2026-12-03-modules-pendragon-m1-m3.md). Import réel, Hub physique, redémarrage et aller-retour `.gmos` par l’interface : essai validé par David le 20/12/2026 ; les acquis 2.2.0 gardent leur validation antérieure.

**Référence :** [manuel 2.3.0](../User%20Guides/54-Jeu-Pendragon.md) ; registre § 296 à § 310.
**Statut : pilotes 2.0.0 et 2.1.0 (combat et santé) réimportés et essayés par David le 02/12/2026 ; corpus
relu 20/20 le même jour ; 2.2.0 (case d'expérience, test de Gloire) essayée le même jour, comme les traits, les Obsessions et
l'Inspiration, la rixe, les chevaux, Planter sa lance et Harponner ; actions de combat, tir, destrier et écurie le 03/12 — tout le pilote est essayé**, contre le Livre du joueur (édition française, `dcpdr02_livre_du_joueur_web_v1.pdf`, page du PDF
= imprimée + 4) (`Export Dirvers/corriges/Pendragon-2.2.0.gmos-driver`), à réimporter avec **Remplacer**.
Puis, le 02/12 : « c'est réimporté et testé, passe au combat et à la santé », « fais C1 puis C2 puis C3 »,
« c'est réimporté et testé, passe au corpus », « passe à la case d'expérience et au test de Gloire ». Demande de
David du 02/12 : `/finir-un-pilote Pendragon`, « j'ai des erreurs quand je démarre », puis « fais le
point 1 puis le 2 ».

**Livré par David le 02/12 :** le pilote forgé (exporté le 02/12) ; par GM-OS Studio, le thème
`pendragon` (accepté 0/0), la fiche HTML `pendragon-fr` (deux pages, 454 zones, 453 clés), la bannière,
l'identité visuelle, le sommaire et l'index ; le corpus de vingt fiches (NotebookLM, non relu).

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le tableau de bord tombait au démarrage : le modèle de fiche forgé n'avait aucune section | **Livré le 02/12**, tableau de bord rouvert par David : `gabaritsComplets.ts` donne des tableaux vides à l'entrée du magasin (chargement, ajout, mise à jour, import) ; 7 essais. Le pilote 2.0.0 porte sa fiche |
| 🟢 P0 | Le jet : un d20 générique lu comme une Sauvegarde, critique sur 1, composante sans champ | **Livré le 02/12** : `jet.pendragon` (`systemes/pendragon.ts`, 24 essais sur les exemples du livre, p. 28-31) ; carte `PendragonAuJet.tsx` (opposition fixe ou adversaire, règle optionnelle) ; tablette sur le panneau ; contrôle `jet.pendragon`. **Essayé par David le 02/12** |
| 🟢 P1 | Fiche GM-OS vide, fiche HTML non reliée, jauges sans champ | **Livré le 02/12** : 452 des 453 clés (blason seul absent), correspondance, moteur de fiches 32, `fiche:valider` 0 erreur ; points de vie, Honneur et Gloire suivis, Richesses et Faveurs retirées (aucun champ). **Essayé par David le 02/12** |
| 🟢 P1 | Combat et santé : mêlée opposée, dégâts, Chute, Blessure majeure (≥ CON) et mortelle (≥ points de vie), Affaibli, aggravation, guérison (p. 130-137, 162, 176, 189-199) | **Livré le 02/12, pilote 2.1.0** (§ 297). C1 `combat.blessuresPendragon` (`blessuresDePendragon.ts`, porte de `handleApplyImpact` et adversaire autonome d'`applyDamage`) : la blessure dans sa case, majeure (table 11.1 lancée et dite), mortelle, Inconscience, Affaibli, mort imminente. C2 Pendragon dans `JEUX_DU_COMBAT` ; carte `TourDeCombatDePendragon` sous le test opposé, de l'adversaire comme du PJ : table 7.1, le défenseur aussi frappe, +4D6, Chute sur la TAI, armure, bouclier ou parade, arme perdue. C3 `SanteDePendragon` sur la carte de combat : Premiers soins, aggravation, dimanche midi (Chirurgie, détérioration, guérison). 39 essais. **Essayé par David le 02/12** |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Relu 20/20 le 02/12** (§ 298) : quatorze fiches modifiées, six conformes ; rien à essayer à l'écran |
| 🟢 P2 | Croix d'expérience cochée par le jet ; test de Gloire (Gloire / 1000, p. 34) | **Livré le 02/12, pilote 2.2.0** (§ 299) : `jet.pendragon.experience` (73 Attributs → leur case), `passions`, `opposes`, `gloire` ; `caseDExperience` (`systemes/pendragon.ts`) coche d'office sur un critique, sur un succès de passion (table 4.2) et le trait opposé sur un échec critique de trait (p. 63), propose « Cocher » sur un succès ou l'échec critique d'une compétence (p. 32) ; carte `CroixDePendragon.tsx` ; case « Test de Gloire » à « Préparer », sans Attribut ni case, opposition possible ; contrôle du pilote étendu. 14 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Traits face aux passions (conflit intérieur, p. 65, 77) ; second test du trait opposé après un échec (p. 63) | **Livré le 02/12** (§ 300), sans changer le pilote 2.2.0 : `traitOpposeATester` et `issueDuSecondTest` (`systemes/pendragon.ts`) — un trait raté sans opposition, ou qui perd une opposition (adversaire ou conflit intérieur), fait lancer aussitôt son opposé, qui décide de la conduite et coche la case (critique et succès : l'opposé ; échec critique : le trait de départ) ; opposition « Conflit intérieur » à « Préparer » (une passion contre un trait du même personnage) ; la passion ne se coche en opposition que si elle gagne ; rappel du trait opposé Célèbre (p. 63). Ligne `SecondTestDePendragon`, second test au journal. 9 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Actions de combat (p. 137-143) | **Livré le 02/12** (§ 301), sans changer le pilote : `ActionDePendragon`, `actionsEffectives` (l'outrance et la défense s'annulent), `modificateursDesActions` (+10 en défense, +5 contre l'outrance) dans `systemes/pendragon.ts` ; menus « Action » et « Action adverse » à « Préparer » ; Esquiver et Se désengager contre le Mouvement (`combat_movement`), sans Attribut ni case ; `resoudreLeTour` (`tourDePendragon.ts`) : qui frappe selon les actions, `desEnPlus` (+4 critique, +2/+6 à outrance, rien sur une égalité), bouclier ôté par l'outrance et l'esquive perdue, suites (au sol, désengagé, désarmé, lance brisée, chevaux qui se percutent, table 7.2) ; coup retenu (moitié ou dés en moins) et charge (dégâts du destrier ou arme +1D6) réglés dans la carte. 12 essais. **Essayé par David le 03/12** |
| 🟢 P2 | Traits dirigés et Obsessions (p. 71-73) | **Livré le 02/12** (§ 302), sans changer le pilote : `traitsDirigesDePendragon.ts` — les lignes « Trait dirigé » reliées à leur trait par le nom, Avarice/Jalousie/Peur à Égoïste/Méfiant/Couard ; `modificateurDirige` (+N au trait, −N à l'opposé, second test compris) ; case « Face à … » et rappel des effets d'Obsession à « Préparer » ; l'Honneur contre une Obsession en conflit intérieur, table 4.1 (`issueDeLaTable41`, `nouvelleValeurDObsession`) écrite sur la ligne. La valeur d'Obsession est lue comme le modificateur (le livre ne tranche pas). 8 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Naissance d'une Obsession (p. 72-73) | **Livré le 02/12** (§ 303), sans changer le pilote : `naissancePossible`, `valeurDeDepart`, `ligneLibre`, `avariceParLeBonus` (`traitsDirigesDePendragon.ts`) ; carte `NaissanceDObsession` (`ObsessionAuJet.tsx`) sous l'échec critique de Généreux, Confiant, Valeureux (test du trait opposé, au geste du meneur) ou d'une Adoration (Jalousie d'office) ; l'Obsession s'inscrit sur la première ligne « Trait dirigé » libre ; rappel d'Égoïste au-delà de 20. 7 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Modifier un trait par une passion : l'Inspiration (p. 74, 76-78) | **Livré le 02/12** (§ 304), sans changer le pilote : `inspirationDePendragon.ts` — `inspirationNee` (passion réussie sans opposition : +5, +10 Enflammé ou Adoration), retenue sur la fiche sous `__inspirationPendragon` ; `peutRecevoirLInspiration` (compétence ou trait, jamais caractéristique ni passion) ; `modificateurDInspiration` (+ sur l'Attribut lié, − sur le trait opposé, second test compris) ; à « Préparer », « l'appliquer à ce test » la lie, « Fin de l'Inspiration » l'efface. 8 essais. **Essayé par David le 02/12** |
| 🟢 P2 | La rixe : Attaquer à mains nues, Percuter, Saisir et la table 7.3, Se libérer (p. 144-147) | **Livré le 02/12** (§ 305), sans changer le pilote : `ACTIONS_A_LA_RIXE`, `CHAMP_DE_RIXE`, `OptionsDeRixe`, `modificateurDeRixe` (`systemes/pendragon.ts`) — les quatre actions se lancent avec la Rixe de la fiche, même ouvertes depuis une arme, et cochent sa case ; Percuter depuis le corps à corps −5, de loin +5, au bouclier +5 ; Saisir à une main −5 ; Se libérer −10/+10. `resoudreLeTour` : coups `rixe` (mains nues +2D6 sur un critique, trébuche sur un échec critique ; percuter +4D6), `saisies` (Saisir gagné ; Se libérer gagné ou perdu, sans doublon). `rixeDePendragon.ts` : `TABLE_7_3` (lue en image), `valeurVisee`, `jugerLaSaisie` (dépasser ; au double, dégâts de Rixe sans armure), `desDeChute`, `calculerLaPercussion` (chute sur les dés lancés, blessure = Rixe − armure) ; carte `SaisieDePendragon.tsx` (dégâts de Rixe et de chute appliqués sans armure, p. 194) ; carte du coup : « Mains nues », « Gifle (moitié) », calcul de Percuter. La prise maintenue n'est pas mémorisée d'un tour à l'autre ; une saisie à égalité ne prend pas. 30 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Les chevaux : à cheval, limite d'Équitation, avantage de hauteur, Contrôler sa monture, Piétiner, Chute contrôlée (p. 139-151, 180-183) | **Livré le 02/12** (§ 306), sans changer le pilote : `MonturesDuTour`, `modificateursDeHauteur` (+5/−5 ; en piétinant, pas de bonus), `CHAMP_D_EQUITATION`, action `pietiner` (adversaire −5), `controlerSaMonture` (sans opposition, −5 non entraînée, moins les points perdus par le cheval) dans `systemes/pendragon.ts` ; « À cheval », « Adversaire à cheval », « Contrôler sa monture » à « Préparer » ; le panneau plafonne la valeur de base d'une arme à l'Équitation (p. 149) et bascule Piétiner et Contrôler sur l'Équitation. `montureDePendragon.ts` : `plafondDEquitation`, `degatsNormauxDuCheval` (déduits des dégâts de charge, table 10.2, lue en image), `direLeControle`, `chuteControlee` (table 7.4, lue en image), `rappelDuChevalQuiTombe` ; cartes `ControleDeMonture` et `ChuteControleeDePendragon` (`MontureDePendragon.tsx`) — la chute contrôlée d'un cavalier renversé, dégâts de chute sans armure. Choix : cases non retenues d'un jet à l'autre. 17 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Planter sa lance et Harponner (p. 141-142) | **Livré le 02/12** (§ 307), sans changer le pilote : actions `planter` (bascule sur la Lance, `CHAMP_DE_LANCE`, case « À deux mains ») et `harponner` (`systemes/pendragon.ts`) ; `resoudreLeTour` : la lance plantée ne vaut que contre une charge (sinon une attaque ordinaire), coup `plantee` (+2D6 à deux mains, sans bouclier pour le planteur touché), `harponnages` ; `coupALaMonture` (`montureDePendragon.ts`) : armure du cheval, ses points de vie de la fiche, surplus mortel au cavalier armure retirée ; carte du coup : « Dégâts du chargeur » (charge de sa monture, ses dégâts +1D6, ses dégâts) et « Vise » ; carte `HarponnageDePendragon` (test de FOR, 1D6 de chute sans armure à cheval). Choix : surplus = blessure ordinaire ; PV du cheval lus sur la fiche ; 1D6 fixe d'Harponner. 9 essais. **Essayé par David le 02/12** |
| 🟢 P2 | Le tir à distance (volée, zigzag) et les points de vie du destrier (p. 143, 151-153, 166, 181) | **Livré le 02/12** (§ 308), sans changer le pilote : `tirADistance`, `OptionsDeTir`, `modificateurDuTir` (portée, bouclier de la table 9.4, couvert, vent, zigzag, immobile, surprise ; volée à la moitié), `zigzag` (Mouvement, +5 sans armure) dans `systemes/pendragon.ts` ; cartes `TirDePendragon` (cible, arme de jet, armure seule, localisation 1D6 d'une cible montée, second tir) et `ZigzagDePendragon` ; **défaut corrigé** : `lireLesDegats` ignorait « –1D6 » et « Maximum ND6 » (un arc faisait les dégâts pleins). `destrierDePendragon.ts` (`blesserLeDestrier`, 5 points par round, majeure, mort, calmé) et `destrierDuCombattant.ts` ; bloc `DestrierDePendragon` sur la carte du combattant ; le tir et la lance plantée y écrivent ; Contrôler sa monture pré-rempli, calmé sur un succès. Choix : quatre champs simples sur la fiche du cavalier, remise à zéro à la main. 15 essais. **Essayé par David le 03/12** |
| 🟢 P2 | L'écurie (PDR-M4) : cinq chevaux, monture du jour, épuisement, pansage, premiers soins, semaine (tables 10.1 à 10.6) | **Livré le 02/12** (§ 309), spécifiée d'abord ([2026-12-02-ecurie-pendragon.md](2026-12-02-ecurie-pendragon.md) : quatre décisions de David, sept critères, six tâches), sans changer le pilote : `ecurieDePendragon.ts` (`TABLE_DES_CHEVAUX`, `typeDeCheval`, `lireLeCheval`, `montureDuJour`, `epuisement`, `pansage`, `guerisonDuCheval`) ; `destrierDePendragon.ts` étendu aux cinq chevaux (`semaineDuCheval`, `chevalAZero`) ; le combat lit la monture du jour (charge, dégâts normaux, chute, tir, lance plantée ; non entraînée : Contrôler à −5 d'office ; malus de pansage aux tests d'Équitation) ; bloc **Écurie** (`DestrierDePendragon.tsx`) à la place du bloc Destrier. Défaut trouvé par un essai et corrigé : deux gestes à la suite, le second effaçait le premier. 15 essais. **Essayé par David le 03/12** |
| 🟢 P1 | PDR-M1 : Phase d’hiver | **Livré le 03/12, 2.3.0** (§ 310) : onze étapes, dés conservés, préparation PJ, calculs et décisions assistés, bilan confirmé au poste. Survie des montures calculée, conséquences examinées dans l’écurie existante. À essayer par David **Essayé par David le 03/12.** |
| 🟢 P1 | PDR-M2 : Passions et afflictions | **Livré le 03/12, 2.3.0** : usages par jour fictionnel, décision sans invocation, Inspiration native, Crise distincte, durées/remèdes, malus et Folie au panneau. Reprise sans relance ni double gain. À essayer par David **Essayé par David le 03/12.** |
| 🟢 P2 | PDR-M3 : Honneur et faveurs | **Livré le 03/12, 2.3.0** : dettes acceptées, règlements et extinctions, faits privés et Honneur effectif, serments/accusations/réparations. Aucun texte secret dans la fiche ou la vue joueur. À essayer par David **Essayé par David le 03/12.** |
| 🟢 P2 | PDR-M4 : entrée Écurie et combat monté | **Livrée le 03/12, 2.4.0** (§ 311) : mêmes cinq chevaux et champs que Combat-OS, monture du jour, soins, semaine, types, pansage, épuisement ; bilan au poste et reçu durable. L’entrée catalogue reste à essayer par David **Essayé par David le 03/12.** |
| 🟢 P3 | PDR-M5 : Famille et succession | **Livré le 03/12, 2.4.0** : membres/liens/dates, événements et notes privés/publics, propositions PJ, Gloire parentale historique, nouvelle fiche à compléter sous le bon joueur, prédécesseur intact et création idempotente. À essayer par David **Essayé par David le 03/12.** |
| 🟢 P3 | PDR-M6 : Tournois et vie de cour | **Livré le 03/12, 2.4.0** : deux oppositions abrégées, joutes table 3.17, points/incidents, festins/placement/cartes physiques/Engouement, activités et Gloire au bonus unique. Bilans de Gloire et pertes cumulées reçus ; blessures détaillées à Combat-OS. À essayer par David **Essayé par David le 03/12.** |
| 🟢 P2 | L'élevage des chevaux : robe, âge, personnalité (table 10.5), tours, poulains (p. 184-187) | **Livré le 03/12** (§ 312), spécifié d'abord ([2026-12-03-elevage-pendragon.md](2026-12-03-elevage-pendragon.md) : quatre décisions de David, six critères, six tâches), sans changer le pilote : `elevageDePendragon.ts` (table 10.5, héritage 1D6 de 1 à 3, robes et Gloire passive une fois par couleur, tours, étapes de l'âge, familles et refus du livre) ; `champsDEtat` gagne robe, âge, personnalité, tours ; le module Écurie (PDR-M4) gagne ces quatre décisions par reçu, la commande `elevage` (naissance, année, placement — le poulain ne quitte la liste qu'à l'application) et la liste des poulains (défaut vide, registres d'avant valides) ; la vue Écurie et la Phase d'hiver (Gloire des robes proposée à l'étape 8). 22 essais. **Essayé par David le 03/12** |
| 🟢 P2 | Armures pour chevaux (table 10.7, p. 187) | **Livré le 03/12** (§ 313), sans changer le pilote : `ARMURES_DE_CHEVAL` (table lue en image), `armureNommee`, `avertissementDuHarnois` ; `champsDEtat` gagne `harnois` ; `lireLeCheval` rend `armureNaturelle`, `harnois` et `armure` = naturelle + portée (lue d'office par le tir, la lance plantée et le pupitre) ; décision « harnois » du module Écurie, par reçu ; affichage et ⚠ dans le pupitre et le bloc de Combat-OS. Le livre se contredit (FOR minimum contre les notes des tables 10.2 et 10.7) : **avertir sans refuser** (décision de David). 4 essais neufs. **Essayé par David le 03/12** |

**Cas témoin :** Charge 17, un 17 → succès critique ; Épée 18 + 5 de hauteur = 20 (+3), un 17 → 20,
critique ; Danse 8 à −10, un 18 → échec critique ; FOR 15 contre une porte de 15, un 14 → succès partiel.
**Cas témoin du combat :** Hunwulf (CON 9, 27 PV) prend 9 après armure → Blessure majeure, 18 PV,
inconscient, Affaibli, table 11.1 ; Épée 17 contre Épée 15, un 17 contre un 12 → critique, la cible
encaisse 10D6 (30), à terre (> 2 × TAI 12), − 10 d'armure − 6 d'écu (succès partiel) = 14.
**Sujets à auditer :** l'Honneur est traité en passion pour la case (un succès la coche) ; la case n'est pas
écrite par un jet de tablette sans écrivain de la fiche (la ligne le dit) ; les valeurs dérivées
restent saisies (comme la fiche imprimée), la perte de la table 11.1 aussi ; le gain des Premiers soins
est borné à la blessure (le livre ne le dit pas) ; une Chirurgie réussie une semaine plus tôt n'est pas
retenue pour décocher Affaibli ; deux critiques égaux ne prennent pas les +4D6 (lecture de la table 7.1).

### Pendragon — modules proposés

**Consigné le 02/12/2026 à la demande de David :** « peux-tu me proposer des modules de jeu pour
Pendragon ? », puis « note cela dans les améliorations des modules ». Les six propositions
ci-dessous étaient **non réalisées à cette date**. Le 03/12, David a demandé **PDR-M1 à M3**, désormais
livrés avec la 2.3.0 et essayés par David le 03/12 (§ 310). M4 est réalisé dans l’écurie native et essayé (§ 309).
David a ensuite demandé « fait les modules PDR-M4 à PDR-M6 » : livrés le 03/12 en 2.4.0 (§ 311),
avec les festins du Livre du Maître v1. Le tableau suivant conserve l’intention initiale ; les états
de réalisation se lisent dans les lignes ci-dessus.

| Priorité proposée | Repère | Module | Apport à la table et raccord envisagé |
| --- | --- | --- | --- |
| P1 | **PDR-M1** | **Phase d'hiver** | Parcours annuel guidé : événements personnels, tests d'expérience, entraînement, situation économique, vieillissement, Gloire passive et récompenses de prestige. Chaque joueur prépare ses choix ; le MJ examine le bilan avant application à la fiche. Conserver un bilan daté et distinguer les étapes déjà appliquées de celles encore proposées. |
| P1 | **PDR-M2** | **Passions et afflictions** | Suivi des passions invoquées dans la journée, application puis retrait d'Inspiration/Enflammé, accompagnement de la Crise et suivi des durées de Mélancolie, Folie ou Malheur. Réutiliser les tests et conflits intérieurs existants ; ne pas confondre invocation ratée et résultat du test de Crise. |
| P2 | **PDR-M3** | **Honneur et faveurs** | Registre des services, dettes personnelles, remboursements et refus ; suivi des serments, accusations et réparations. Distinguer Honneur public et fautes secrètes réservées au MJ. Les engagements et réparations des Trois Gués fournissent un premier cas d'usage. |
| P2 | **PDR-M4** | **Écurie et combat monté** | Plusieurs chevaux par chevalier, monture active, santé, équipement et fatigue ; raccord au Mouvement et aux dégâts de charge dans le combat existant, rappels de contrôle et plafond d'Équitation. Les joutes peuvent ensuite réutiliser ce raccord ; ne pas créer un second moteur de combat. |
| P3 | **PDR-M5** | **Famille et succession** | Arbre familial lié aux personnages : parents, conjoints, enfants, héritiers, alliances et inimitiés. Préparer la nouvelle fiche au changement de génération, conserver la chronique du précédent chevalier ; préciser les règles de transmission avant toute automatisation. |
| P3 | **PDR-M6** | **Tournois et vie de cour** | Préparer participants, rencontres, défis, joutes et récompenses ; suivre résultats et incidents entre épreuves. Extension possible pour les festins et l'Engouement, après consultation des règles complètes correspondantes. |

**Ordre conseillé :** M1, le plus structurant pour une campagne longue ; M2, le plus utile pendant
les séances ; M3, particulièrement adapté aux Trois Gués ; puis M4 à M6 selon les usages de David.
Les deux lots demandés sont livrés et essayés par David le 03/12. Les jets, traits, conflits intérieurs,
combat et soins déjà livrés restent des acquis à réutiliser.

**Références disponibles :** Livre du joueur français, Phase d'hiver p. 220 et suivantes ; corpus
relu de [l'invocation et des crises de passion](../../docs/systems/pendragon/rules/invocation-et-crise-de-passion.md),
de [l'Honneur](../../docs/systems/pendragon/rules/honneur-public-et-disgrace.md),
des [faveurs](../../docs/systems/pendragon/rules/systeme-de-faveurs.md),
du [combat monté](../../docs/systems/pendragon/rules/combat-monte-et-plafond-d-equitation.md)
et des [ressources individuelles](../../docs/systems/pendragon/rules/jauges-et-ressources-individuelles.md) ;
[manuel du pilote](../User%20Guides/54-Jeu-Pendragon.md) et
[campagne de recette des Trois Gués](2026-12-02-campagne-recette-pendragon.md).
Le Livre du joueur reste la référence de cette édition ; les présentations officielles de la
[Phase d'hiver](https://www.kingarthurpendragonrpg.com/the-winter-phase/) et du
[Noble's Handbook](https://www.chaosium.com/pendragon-noble-s-handbook-hardcover/)
éclairent les extensions, sans remplacer la lecture des règles.

**Sources complémentaires à consulter avant de chiffrer ou automatiser :** gestion détaillée des
domaines et niveaux de vie, extensions familiales supplémentaires. Festins/Engouement ont été relus
dans le Livre du Maître v1 pour M6 (p. 37–44) ; tournois/joutes p. 51–59. Le corpus actuel renvoie
au Livre du Maître et au Livre des Nobles ; les règles et l'édition de chaque supplément devront
être vérifiées. Une présentation commerciale ne suffit pas à construire ces procédures.

## Pénombre

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en bandes abstraites (la bande se choisit au pupitre). Source : p. 30 (distance d’un effet magique) ; les bonus sont ceux de la magie. Fichier `Export Dirvers/corriges/Penombre-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Penombre.md).

**Référence :** [manuel 2.0.0](../User%20Guides/54-Jeu-Penombre.md) ; registre § 270.
**Statut : fini le 22/11/2026** contre le livre de base Æther Labs
(`penombre___livre_01___light_imp_sans_signets.pdf`, pages imprimées = pages du PDF) ; pilote **2.0.0**
(`Export Dirvers/corriges/Penombre_driver_gmos_2.0.0.gmos-driver`), à réimporter avec **Remplacer**.
Demande de David du 22/11 : « oui je joue à Pénombre, fais tout dans l'ordre ».

**Livré par David et Codex le 22/11 :** le pilote forgé ; par GM-OS Studio, le thème `penombre`
(accepté 0/0), la fiche standard HTML `penombre-standard-fr` (acceptée, deux avertissements
attendus d'une fiche nouvelle), la bannière et l'identité visuelle ; le sommaire et son index.

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé écrivait « 1d harmonique + 1-3d atout », illisible par le moteur — dés vides, total NaN | **Livré le 22/11** : `jet.penombre`, dé de l'harmonique (lu « D8 » sur la fiche) ou D20 merveilleux, + D6 d'un atout ; un succès par tranche de 4, contre une difficulté de 1 à 20 avec avantages et désavantages (p. 28-31). **Essai validé par David le 20/12/2026** |
| 🟢 P0 | Les jetons : une seule jauge, une ressource de jet jamais déclarée | **Livré le 22/11** : conscience à trois états (restants, actifs, valeur), troublée et épuisée ; réserve collégiale de table, jamais perdue ; les dépenses du lancer payées sur l'une ou l'autre (p. 24-25, 29, 31). **Essai validé par David le 20/12/2026** |
| 🟢 P1 | Les issues d'un jet insuffisant et la relance | **Livré le 22/11** : réussite mitigée (succès manquants payés), prolongation (jetons conscience perdus, difficulté suivante = manquants), échec ; relance de dés choisis pour 1 jeton, conséquences acquises (p. 31-34). **Essai validé par David le 20/12/2026** |
| 🟢 P1 | Les conséquences supplémentaires, mal déclenchées par le pilote forgé (« Merveille : 5 succès ») | **Livré le 22/11** : fausse note (1 jeton perdu, inactifs d'abord), envolée (conscience ou collégial, pas pour une dissonante), incident selon le timbre, merveille selon l'arbre de la p. 37 (clé, notes, timbre, +1 conscience). **Essai validé par David le 20/12/2026** |
| 🟢 P1 | La fiche HTML reliée | **Livré le 22/11** : moteur 28, fiche GM-OS sur les 69 clés, correspondance directe (timbre traduit) ; jetons actifs gardés dans GM-OS. **Essai validé par David le 20/12/2026** |
| 🟢 P2 | Effet magique et action collégiale | **Livré le 22/11** : 1 jeton, + 1 par niveau de maîtrise manquant ; difficulté calculée (niveau, cible, distance, prérequis), jamais sous le niveau ; action collégiale pour 1 jeton, succès des autres participants ajoutés à la main (p. 29-30). **Essai validé par David le 20/12/2026** |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 22/11** : 19/19, dix-sept fiches corrigées, deux conformes |
| 🟢 P2 | Recompter la réserve collégiale d'après les timbres du groupe | **Livré le 22/11, pilote 2.1.0 (§ 271)** : chez le meneur, seul quand une merveille change le timbre, et par un bouton ; taille 10, 5 ou 0 portée par une ressource hors du bandeau, plafond de la réserve ; jetons dépensés gardés. Variante héroïque non gérée. **Validé par David le 22/11** |
| 🟢 P3 | Les affrontements (p. 40-45) dans Combat-OS | **Livré le 22/11, § 267 T17, pilote 2.2.0** : « Affronter » sur la carte d'un adversaire — encaisser une attaque (succès → résilience), action adverse réussie d'office (adversité ou moitié pour toutes, défense, inactifs d'abord), dissonance, opéra harmonique ; le bestiaire relié donne sa résilience à l'adversaire posé (décision de David). **Validé par David le 23/11** ; captures avec T16 |

**Validé par David le 22/11** : « tout est testé c'est bon ». **Reste :** le recompte de la réserve
collégiale, livré en 2.1.0 et validé ; les affrontements, livrés en 2.2.0 (§ 267, T17) et validés. Les complications se notent à la main.

**Sujets à auditer :** les pouvoirs (une fois entre deux repos, p. 38) ; les conséquences
techniques d'une réussite (invocation, modification, protection, soin, soutien, p. 34) ; la
peste (complication « Pestiféré » entourée, p. 103) ; les jets demandés à la tablette, qui portent
l'harmonique et l'atout mais pas les réglages de la carte.

**Cas témoin :** Charlie joue Lancine en âme (D8) avec un atout de niveau 2 : 1D8 + 2D6, 7, 4 et 5
font 3 succès contre une difficulté de 1 (p. 31-32). Nimbé tente des merveilles sur un effet
d'accord de niveau 3 (difficulté 4, 4 jetons) : 1 au D20, incident ; relancé, 20, 7 succès et une
merveille (p. 35-36).

## Rêve de Dragon

🟢 **12/12/2026 — portées du pilote 2.2.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : Livre des Voyageurs 2.3.1, p. 121–122 ; une portée s’écrit « 15/30/70 » (arbalète). Fichier `Export Dirvers/corriges/Reve-de-Dragon-2.2.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Reves-de-Dragons.md).

**09/12/2026 — corpus relu et pilote 2.1.0 (registre § 334, § 337), réimportés et testés par David le 09/12/2026 (« j'ai réimporté les quatre pilotes, c'est testé »).** Les 16 fiches relues contre le livre 2.3.1 (PDF = imprimée + 1), 13 corrigées ; le jet du pilote était déjà juste. Pilote 2.1.0 par `outils/reve-de-dragon/corriger_pilote_2026-12-09.py` (base : l'export du 21/11, sortie `Export Dirvers/corriges/Reve-de-Dragon-2.1.0.gmos-driver`) : consignes de l'IA (+3 très facile, +4 encore plus facile, état général, −11 à −16 et −17, plus de 100 %, Destinée 0-7, Moral −3 à +3). **Bornes de la Destinée et du Moral, livrées le même jour** : clé neuve `bornes` d'un champ nombre (`SheetField`, `src/modules/session/logic/bornesDuChamp.ts`), lue par `FieldNumber` (fiche du PJ) et la fiche du PNJ (`NpcDetail.tsx`), contrôlée par `controlerLePilote`. David a choisi « sur demande du pilote » : le `max` que dix-sept pilotes forgés posent sur des champs nombre reste sans effet. Le Moral tapé hors bornes faisait échouer `entierVoyageur(d.moral, -3, 3)` au jet de Volonté. Vérifié : `bornesDuChamp.test.ts`, `iconeDesChamps.test.tsx`, `controlesDuPilote.test.ts`, `npx vitest run src/modules/session src/components/hub src/modules/forge --maxWorkers=4` (308 fichiers, 3 174 essais), `npx tsc -b`, eslint.

**04/12/2026 — pilote 2.0.0 réimporté et essayé par David**, confirmation sur la ligne « Essai ». Les cas de recette détaillés, les essais matériels et les lots Combat-OS ultérieurs gardent leur suivi distinct.

**Clip Playwright livré le 06/11/2026 :** [MP4 de 4 min 28](../../output/clips/reve-de-dragon-mecanismes-et-tmr.mp4), huit chapitres : résolution, fatigue/entraînement, sept phases, Château Dormant, module TMR avec raccord des coûts, rencontre/maîtrise et sort en réserve. Légendes françaises et dés préparés ; [repères et vérifications](../../output/clips/rdd/README.md), registre §221. Treize scènes et dix-huit images du MP4 relues. Pilote inchangé ; les essais de ce clip ne remplacent pas la recette exhaustive ou les essais humains.

**Données de recette livrées le 26/10/2026** ([bilan](2026-10-26-campagne-recette-rdd.md),
registre § 181) : **Le Moulin des heures oubliées**, trois nouveaux haut-rêvants aux joueurs
existants, deux laboratoires et **69 cas manuels**. À la demande « Les deux » de David :
**module TMR existant et carte officielle** préparés, **14 tables de rencontres Table-OS**
issues du moteur. 19 contrôles de données, 1400 tirages comparés ; import, trois vrais Hub,
trois montées payées et G4→H4 avec reçus persistés vérifiés. Confidentialité des demi-rêves
vérifiée ; **GM-05 transversal reste en échec**. Essais humains, import global des tables et
matériel restant à faire. Aucun changement de pilote ou du code applicatif dans le lot.

**Références actuelles :** [audit et livraison du 24/10](2026-10-24-reve-de-dragon-finir.md) contre le livre 2.3.1 (registre § 168),
[bilan R5–R7](Archive/2026-10-19-etat-et-reprise-codex-rdd-r5-r6-r7.md),
[livret numérique corrigé](Archive/2026-10-19-etat-et-reprise-codex-rdd-champs-numeriques.md) et
[manuel](../User%20Guides/54-Jeu-Reves-de-Dragons.md).
L'[analyse R0–R8 du 17/10](2026-10-17-reve-de-dragon-propositions.md) est historique :
ses lots ne sont plus tous « à faire ».

**Déjà disponible pour les PJ :** consolidation R0, fatigue R1, encaissement/blessures/soins R2,
ouvrages R3, repos/Château Dormant R4, stress/expérience/Archétype R5, recours R6 et astrologie
privée raccordée à Clock-OS R7. La carte TMR, son carnet et une première boucle de déplacement
avec débit sur la fiche sont livrés. Le livret HTML de cinq pages et ses champs numériques
corrigés sont intégrés.

**Livré le 22/10/2026 (`6f709c79`, registre § 147) :** à la demande de David, les mécaniques
du Voyageur — fatigue, encaissement et blessures, stress/expérience/Archétype, recours,
astrologie, ouvrages, repos — quittent le formulaire pour l'onglet **« Lancer un test »** de la
fiche, sous le jet, en cartes repliables, chez le meneur et sur la tablette. La reprise R0 reste
dans le formulaire et fait apparaître l'onglet. Vérifié : sept essais e2e du Voyageur verts,
captures du manuel refaites. **Essai validé par David le 20/12/2026.**

*Inventaire du 22/10, instruit le 24/10 — le tableau suivant dit ce qui en est fait.*

**Fini le 24/10** (registre § 168, [audit et livraison](2026-10-24-reve-de-dragon-finir.md)), à la
demande de David (« on va finir reve de dragons »), contre le livre 2.3.1 :

| Lot | Livré | Reste |
| --- | --- | --- |
| 🟢 P1 · initiative et phases | Mode `phases` : panneau des sept phases dans Combat-OS, facteur de l'arme lu sur la fiche + 1d6 + état général, longueur d'arme à l'engagement, charge, demi-surprise, mêlée inégale ; aide-mémoire, maladresses, difficulté de tir | La longueur des armes absentes de la table ; la charge rend aléatoire toute la mêlée (lecture à confirmer) |
| 🟢 P2 · famine et enchantements | Bilan du Château Dormant : famine et soif, endurance retenue jusqu'au repas normal ; potions suivies jusqu'à l'évaporation | — |
| 🟢 P2 · entraînement et apprentissage | Une heure d'entraînement (seul ou à deux) ; apprentissage avec un maître, en semaines | Lecture des livres et des méthodes (p. 352–356) |
| 🟢 P3 · Haut-Rêve | Carte « Haut-Rêve, queues et souffles » : rencontres, prisons, cases humides, sorts et réserves, JR, refoulement, queues, ombres, souffles et têtes ; le pupitre TMR tire la rencontre | Effets narratifs appliqués par le meneur |
| 🟢 Calendrier | `databases/calendars/reve-de-dragon.json` dans Clock-OS : mois lunaires, heures draconiques nommées, saisons et phases de lune ; repère astrologique calé dessus (registre § 169, 24/10) | Essai validé par David le 20/12/2026 |
| 🟢 PNJ | **Décision de David le 24/10 : le Haut-Rêve seulement.** Carte Haut-Rêve sur la fiche d'un PNJ (modèle Livret du voyageur) et dans Combat-OS sous « Encaisser / soins RdD », pour un PNJ de campagne ou un adversaire fabriqué ; recette réelle (`e2e/santeVoyageur.spec.ts`) | Stress, chance et astrologie restent aux PJ, par décision |
| 🟢 Essai | **Pilote 2.0.0 réimporté et essayé par David, confirmé le 04/12/2026** ; recette Electron conservée (`e2e/finirReveDeDragon.spec.ts`) | Chiffres du livret sur tablette physique : suivi distinct |
| 🟢 Pilote 2.1.0 | Livré le 09/12/2026 (§ 337) : consignes de l'IA complétées contre le livre ; Destinée (0-7) et Moral (−3 à +3) bornés sur la fiche (`bornes`) | Réimporté et testé par David le 09/12 |

**Essai du pilote 2.0.0 confirmé par David le 04/12/2026.** Les lectures et pistes d’audit ci-dessus restent distinctes.
Conserver une seule réserve de rêve/fatigue sur la fiche. La position et le carnet TMR ne
doivent pas devenir une seconde fiche de ressources. Les secrets astrologiques restent filtrés.

## RuneQuest

🟢 **12/12/2026 — portées du pilote 2.8.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; le pupitre propose les armes de la fiche (`tir{n}_nom` / `tir{n}_portee`). Source : p. 159 (portée des projectiles) ; les portées divisent la compétence. Fichier `Export Dirvers/corriges/RuneQuest-2.8.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-RuneQuest.md).

**NP-C2 / NP-C3 — reprise commune du 03/11.** Diagnostic et aperçu de reprise des anciennes fiches PJ livrés : conservation, export JSON et retour arrière protégé. 252 tests ciblés et six parcours Electron passent ; huit captures relues. **Validation globale de David le 03/11 : « ok tout est testé, commit et pousse »**. [Suivi et cases à cocher](2026-11-03-np-c2-c3-reprises-droits-variantes.md). Les fonctions du pilote déjà validées restent acquises ; aucun défaut de droits n’est déclaré sur la seule absence d’essai.

**Validation globale des fonctions déjà livrées par David le 01/11/2026**, citation et portée dans le plan à cocher ; les propositions ci-dessous restent séparées.

🟢 **31/12/2026 — Blessures d'un PNJ (registre § 1 bis) : corrigé ; essayé par David le 31/12 sur Warhammer, pas sur RuneQuest.** Un PNJ soigné ou blessé depuis sa carte de
Combat-OS gardait ses anciens points de vie sur sa fiche, que le passage du round relit. Défaut partagé avec Warhammer.

**Référence :** [manuel 2.1.0](../User%20Guides/54-Jeu-RuneQuest.md) ; registre § 187.
**Statut : fini le 30/10/2026** contre le livre de base français (Deadcrows, 7e éd.,
`DCRQK02 - Livre de Base.pdf`) **et son errata** (`… - Errata.pdf`), pages imprimées (PDF − 1) ;
pilote **2.1.0** (`Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver`, coups localisés
ajoutés le même jour), à réimporter avec **Remplacer**.

**Livré par David le 30/10 :** le pilote forgé (`RQ_driver_gmos_1793346684184`), puis le thème
`runequest` (accepté 0/0) et la fiche HTML `runequest-fr` (735 clés, acceptée), faits dans l'atelier
GM-OS Studio ([livraison de la fiche](2026-10-30-fiche-runequest-studio.md)).

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé ne rendait que réussite ou échec, ratait un 4 à 3 % et réussissait un 97 à 120 % | **Livré le 30/10** : `jet.runequest` (`dice/systemes/runequest.ts`), cinq niveaux lus sur les chances modifiées — critique au vingtième, spéciale au cinquième, échec critique aux 5 % des chances d'échec, arrondis au plus proche —, 01-05 et 96-00 toujours ; la table p. 143 retrouvée ligne à ligne par un essai. Validé par David le 01/11 |
| 🟢 P1 | Test de caractéristique et table de résistance | **Livré le 30/10** : une caractéristique retenue se teste ×5 à ×0,5 (p. 141) ou contre une passive, 50 % + 5 % par point (p. 145, errata p. 147). Validé par David le 01/11 |
| 🟢 P1 | Augmentation, nouvelle tentative, opposition, localisation | **Livré le 30/10** : augmentation +50/+30/+20/−20/−50 servie au jet suivant (p. 144-145), −25 % (p. 142), excédent au-delà de 100 % retiré aux deux camps et issue au meilleur niveau (p. 144, errata p. 142), D20 de localisation (p. 146), affichage des PV de cible corrigé séparément dans RQ-A2. Validé par David le 01/11 |
| 🟢 P1 | La fiche GM-OS et le pilote 2.0.0 | **Livré le 30/10** : 193 champs — compétences du livre par catégorie au lieu des sept catégories, six Runes élémentaires et cinq paires, six Passions nommées, armes, sept localisations ; identifiants en double retirés ; combat RA DEX + RA TAI croissant, santé en PV totaux ; portées de poursuite. Validé par David le 01/11 |
| 🟢 P0 avant extension | Corpus relu contre le livre et l'errata | **Fait le 30/10** : 17/17, quinze fiches corrigées et deux précisées (égalité en opposition, score réduit au-delà de 100 %, Confusion, sorcellerie, inspiration, maladies…), affirmations sans source retirées |
| 🟢 P1 | La fiche HTML reliée | **Livré le 30/10** : moteur 19 → 20 (`outils/runequest/integrer_au_moteur.mjs`) ; fiche GM-OS étendue à 313 champs (compétences d'armes, deux cultes, Honneur et sept Passions à sujet, pièces) ; correspondance des 735 clés, 327 reliées, 408 absentes motivées (famille, ascendance, compagnon, récoltes, coches d'expérience) ; validateur 0/0 ; e2e : fiche créée et remplie depuis GM-OS. Validé par David le 01/11 |
| 🟢 P2 | Le thème `runequest` | **Livré le 30/10** par David, accepté 0/0 ; à activer dans une campagne. Validé par David le 01/11 |
| 🟢 P1 | Les coups localisés dans Combat-OS (demandés par David le 30/10 : « tu ne joues pas la localisation des dégâts dans Combat-OS ? ») | **Livré le 30/10**, pilote 2.1.0 : `combat.coupsLocalises` (`combat/logic/coupsDeRuneQuest.ts`) ; panneau des sept zones sur la carte de chaque combattant (D20 ou clic, dégâts, Encaisser, Soigner) ; armure retirée, membre plafonné au double en un coup, zone et total entamés, effets du livre dits au message et au journal (p. 146-148, relues en image) ; « Porter le coup » depuis le panneau de jet vers la cible ; sept champs `degats_<zone>` propres à GM-OS ; règle appliquée par `handleApplyImpact` (PJ, PNJ) et sur le plateau (adversaire autonome) ; e2e et capture `jeu-runequest-coups-localises`. Validé par David le 01/11 |

**Analyse complémentaire du 01/11/2026 — propositions RQ-A1 à RQ-A6.**
Le d100, les cinq niveaux, l'opposition et les coups localisés sont livrés. Deux écarts précis
doivent être traités avant d'élargir l'automatisation : version de recette et affichage de cible.
Sources : [inventaire du lot](../../output/campagnes-tests/runequest/inventaire.json),
[générateur 2.1.0](../../outils/runequest/finir_runequest.py),
[suites du jet](../../src/modules/session/components/fields/RuneQuestAuJet.tsx),
[coups localisés](../../src/modules/combat/logic/coupsDeRuneQuest.ts),
[dégâts](../../docs/systems/runequest/rules/degats-et-types-de-degats.md),
[rangs d'action](../../docs/systems/runequest/rules/initiative-et-deroulement-du-tour.md).

| Priorité / lot proposé | Constat vérifié au 01/11 | Amélioration proposée et critère de recette |
| --- | --- | --- |
| 🟢 P1 · RQ-A1 — Recette alignée sur 2.1.0 | **Livré le 01/11**, registre § 202 : trois archives avec pilote 2.1.0/320 champs et sept compteurs de dégâts ; C07 bras 0/3, C08 tête −4/4 ; 21 PJ, 78 cas dont douze LOCAL ; ancien ZIP/CSV/rapports conservés à part | 96 tests passent ; pilote historique 2.0.0 conservé par Nexus puis remplacé explicitement par 2.1.0 ; imports, armure/plafond/soins, PJ/PNJ/autonome, Porter le coup, persistance et remplacement isolé de 02, trois Hub et zéro fuite éprouvés ; validation de David le 01/11 : « ok c’est bien, c’est testé. Commit et pousse ». [Confirmation](../../output/campagnes-tests/runequest/VALIDATION-DAVID.md). [Reprise](Archive/2026-11-01-etat-et-reprise-codex-runequest-recette-210.md) |
| 🟢 P0 · RQ-A2 — PV affichés du bon combattant | **Livré et validé par David le 01/11**, registre § 201 : localisation/journal sans PV du lanceur ; nom de cible + zone + PV maximum de sa fiche, actualisés au changement de cible et de fiche ; valeur absente inconnue, zéro conservé ; détails au meneur seulement | 89 tests ciblés, lint et build/types réussis ; essai Electron et capture dans la [reprise](Archive/2026-11-01-etat-et-reprise-codex-runequest-pv-cible.md). David : « ok c’est bon on fait RQ-A1 » ; nouvel essai d’intégration au § 202 |
| 🟢 P1 · RQ-A3 — Résultat d'attaque jusqu'au coup | Le résultat spécial/critique est connu, mais « Porter le coup » reçoit une zone et un nombre ; la routine retire toujours l'armure. Dégâts d'arme, bonus, empalement/lacération/écrasement et parade restent à préparer à la table | Ajouter un aperçu selon arme et résultat de combat, avec bypass d'armure explicite sur critique et validation des effets. À dégâts et zone identiques, l'attaque ordinaire retire l'armure ; le critique l'ignore. Préserver le plafond d'un membre et ne pas appliquer deux fois bonus, soins ou dégâts totaux. **Livré le 03/11** (registre § 205, pilote 2.2.0) : bloc « Dégâts » au jet d'une arme de la feuille — arme, type spécial d'après le nom (p. 208-212), bonus entier/moitié/aucun, bonus déjà compris détecté ; tables attaque/parade (p. 199) et attaque/esquive (p. 201) ; durabilité qui bloque ; « Porter le coup » prérempli, zone modifiable, armure ignorée sur critique (`DamageImpact.sansArmure`), plafond du membre gardé, un seul port ; test de lacération (p. 204). Durabilités et échecs critiques annoncés, non écrits (choix de David). `degatsDeRuneQuest.ts`, 16 + 10 essais. **Essai de David validé le 03/11** |
| 🟢 P1 · RQ-A4 — Rang d'action selon l'action | Le pilote trie RA DEX + RA TAI ; les RA d'armes sont stockés mais pas inclus dans une préparation d'action. Un tir ou un sort n'utilise pas automatiquement le même total qu'une mêlée | Préparer intention, arme/sort, délais et RA final ; distinguer mêlée et tir/magie, départager par DEX et gérer la limite 12. À RA final 13, ne pas présenter l'action comme exécutée durant le round courant ; conserver la décision de report du MJ. **Livré le 03/11** (registre § 205, pilote 2.2.0, `combat.initiative.mode: 'rangs-d-action'`) : panneau de Combat-OS dessiné dans Stitch ; RA de l'arme de la fiche (un total, Vasana p. 85), DEX seule au tir, magie spirituelle/runique/sorcellerie (p. 194, 386), préparation +5, déplacement, surprise ; ordre par RA puis DEX, simultané à DEX égale ; au-delà de 12 : hors du round, « Reporter », « Poursuivre » (sort) ou « Renoncer », décision gardée. `rangsDActionDeRuneQuest.ts`, 9 + 8 essais. **Essai de David validé le 03/11** |
| 🟢 P2 · RQ-A5 — Dérivés explicables | PV maximum, zones, bonus de dégâts, ENC, vitesse de guérison et modificateurs de catégorie restent principalement saisis | Proposer un calcul depuis les caractéristiques, avec détail et dérogation explicite. Une modification de CON/TAI prépare les nouveaux maxima et zones sans soigner gratuitement ni effacer les dégâts subis ; comparer plusieurs valeurs frontières aux tables relues du livre. **Livré le 03/11** (registre § 206, pilote 2.3.0, `jet.runequest.derives`) : carte « Attributs calculés » à côté du test, dessinée dans Stitch et validée ; PV, sept zones, PM, bonus aux dégâts, dégâts spirituels, guérison, ENC, RA de DEX et de TAI, sept catégories (p. 54-59, relues) ; modificateurs d'armes de la feuille = Manipulation (p. 59) ; détail et page par ligne, « Appliquer » ou « Appliquer tout » ; PV/PM actuels suivent le maximum sans soigner, `degats_<zone>` intacts ; compétences inchangées, écart annoncé (choix de David). Cas témoin Vasana retrouvé ; ENC en demi arrondi au plus proche (le livre ne dit rien). `derivesDeRuneQuest.ts`, 12 essais. **Essai de David validé le 03/11** (pilote 2.3.0 réimporté) |
| 🟢 P2 · RQ-A6 — Magie, inspiration et progression assistées | Runes/Passions, PM et deux réserves de PR sont reliés ; coût des sorts, récupération, suites d'inspiration, INT libre et coches d'expérience ne sont pas des procédures persistantes complètes | Commencer par lancement avec coût annoncé et bon culte, puis issue d'inspiration et coche d'expérience nommée ; prévoir annulation et journal. Un coût payé sur le culte 2 ne débite ni culte 1 ni deux fois après reload. Ne pas appliquer l'augmentation générique comme toute la règle d'inspiration ; laisser les effets de sort au MJ hors catalogue vérifié. **Livré le 03/11** (registre § 206, pilote 2.3.0, `jet.runequest.magie` et `progression`), trois écrans de Stitch validés : bloc « Magie » au résultat (sort saisi au lancement, choix de David) — coût selon le niveau (spirituelle p. 254 ; runique p. 314, rien sur un critique, 1 PM sur un échec renforcé ; sorcellerie), PR du culte du sort seul, refus faute de points, annulation ; bloc « Inspiration » (p. 228-229, 236 relues en image) — +50/+30/+20 pour la situation, ajouté par le descripteur à chaque jet de l'aptitude, sans cumul avec l'augmentation ; échec Passion −10 % à tout, Rune −20 % à cette Rune jusqu'à la méditation, échec critique −1D10 % et tourment/désespoir ; une tentative par situation, une Rune par session ; « Cocher l'expérience » sur une réussite. Carte « Magie et progression » : PM/PR, repos 6 h, journée, jour saint (Vénération, 2 PM, table p. 315), inspiration en cours, coches et fin de saison (+1D6 ou +3 par ligne, « Confirmer », Rune opposée, p. 415). `magieDeRuneQuest.ts`, `progressionDeRuneQuest.ts`, 81 essais avec le jet, 10 de composants. **Essai de David validé le 03/11** (« ok tout est testé ») |
| 🟢 P1 · RQ-A7 — Le combat spirituel (demandé par David le 04/12 : « spécifie le combat spirituel ») | Rien ne le jouait : ni esprit au plateau, ni opposition au RA 12, ni PM retirés sur la fiche ; la table des échecs critiques de la p. 370 n'était lue nulle part | **Livré le 04/12**, registre § 315, [spécification](2026-12-04-runequest-combat-spirituel.md), pilote **2.4.0** (`combat.combatSpirituel`). Panneau dans Combat-OS, dessiné dans Stitch (version colorée choisie par David) : faire paraître un esprit, l'engager, une opposition par paire et par round (errata p. 142 et 144), dégâts POU + CHA avec statut chamanique, spéciale doublée, critique deux fois et à travers l'armure spirituelle, 1 PV par D6 sur une zone au D20, échecs critiques chiffrés appliqués, 0 PM, Danse spirituelle et désengagement. Fiche de corpus `combat-spirituel.md` relue (p. 365-371). Décisions de David : Q1 à Q6, L1 à L6. **Vérifié** : 1 899 essais du combat, des dés et de la Forge, 221 du corpus, `tsc -b` 0, e2e de capture `jeu-runequest-combat-spirituel` (RuneQuest, 1/1). **Essayé par David le 04/12** (« T9 est fait ») : pilote 2.4.0 réimporté, un esprit joué contre Vasana, l'Oracle interrogé. Suites proposées, non spécifiées : arme enchantée et sorts contre l'esprit, butin de l'esprit vaincu, possession, bestiaire d'esprits |
| 🟢 P1 · RQ-A8 — Frapper un esprit, et le butin de l'esprit vaincu (suites de RQ-A7, spécifiées le 04/12) | Un esprit ne se frappait qu'en combat spirituel ; « Porter le coup » le visait comme un corps, sans rien écrire ; les sorts d'un esprit vaincu ne s'apprenaient nulle part | **Livré le 05/12**, registre § 316, [spécification](2026-12-04-runequest-frapper-un-esprit.md), pilote **2.5.0** (`combatSpirituel.sorts` et `limite`), dessins Stitch choisis par David. Sous le jet, le bloc « Frapper l'esprit » : les quatre natures de la p. 369 (arme enchantée sans bonus de FOR+TAI, sort qui augmente, sort offensif, sans effet), opposition au Combat spirituel de l'esprit, spéciale et critique comptées sans bonus (D1), sort offensif non opposé (D2), PM retirés au RA de l'attaquant, retraite à 0 PM (Q3) ; « Porter le coup » n'offre plus les esprits. Au panneau, les sorts à l'apparition et la section « Butin » : un sort par esprit, élève = vainqueur par défaut (D3), une ligne ajoutée à la Magie spirituelle, limite (CHA) rappelée. Corpus `combat-spirituel.md` complété (p. 368-370). **Vérifié** : 2 904 essais du combat, des jets, des dés et des gardes des magasins, 188 du corpus, `tsc -b` 0, e2e de capture `jeu-runequest-frapper-un-esprit` et `jeu-runequest-butin` (RuneQuest, 1/1). **Essayé par David le 05/12** (« j'ai réimporté le pilote, T8 est fait ») : pilote 2.5.0 réimporté. Hors champ : possession, contrôle par un chaman, bestiaire d'esprits |
| 🟢 P1 · RQ-A9 — Les blessures qui durent (spécifiées le 05/12, registre § 317) | Les coups localisés disaient l'effet du livre sur le moment, sans le suivre : ni hémorragie décomptée, ni PV perdu par round au double, ni combat au sol au jet, ni incapacité aux rangs d'action | **Livré le 05/12** dans l'application, sans changer le pilote 2.5.0 (il porte déjà `combat.coupsLocalises`), registre § 317, [spécification](2026-12-05-runequest-blessures-qui-durent.md), dessins Stitch choisis par David. Un coup localisé en combat ouvre l'hémorragie (abdomen, poitrine 50 rounds ; tête 25 ; p. 137, 148) ou note l'atteinte d'un seul coup ; à chaque round franchi (« Round suivant » ou tour suivant), le décompte baisse et 1 PV quitte le total au double (p. 148) ; la carte dit les états et leur raison (au sol, inconscient, ne peut agir, neutralisé, hors combat ; L5, L6), « Hémorragie arrêtée » (p. 149), la mort **annoncée** que le meneur confirme ou écarte (Q2) ; « n'agit pas » aux rangs d'action ; au jet, ÷ 2 au sol sur les chances modifiées et +40 % contre une cible au sol, case « Parade » (p. 147 ; L2 à L4) — celui d'un adversaire depuis sa carte, celui d'un personnage au plateau depuis sa fiche (demandé par David le 05/12 : « oui, fais-le pour la fiche du personnage ») ; à la fin du combat, les hémorragies en cours vont au journal (Q4). Magasin `gmos-blessures-runequest` déclaré aux deux gardes. Corpus `sante-et-blessures.md` complété (combat au sol, délais en rounds). **Vérifié** : essais des blessures, du crochet du round, de la carte, des rangs, du jet et des gardes (T1 à T6), 188 du corpus, `tsc -b` 0, e2e de capture `jeu-runequest-blessures`, `jeu-runequest-au-sol` et `jeu-runequest-cible-au-sol` (RuneQuest, 1/1). **Essayé par David le 05/12** (« T8 est fait, commit et pousse »). Hors champ : guérison naturelle, amputation, poisons |
| 🟢 P1 · RQ-A10 — La possession et l'exorcisme (demandés par David le 05/12 : « Possession, exorcisme », registre § 319) | À 0 PM face à un esprit, le panneau écrivait « vulnérable à la possession, sinon inconscient » et rien d'autre ; aucune possession ne se notait, aucun exorcisme ne se jouait | **Livré le 05/12** dans l'application, sans changer le pilote 2.5.0, registre § 319, [spécification](2026-12-05-runequest-possession-et-exorcisme.md), dessins Stitch choisis par David (« Les deux, titre neutre »). Un incarné tombé à 0 PM face à un esprit entre dans la section « Vulnérable à la possession » du panneau (L1) ; le meneur choisit possession dominante, secrète ou inconscience (💤 sans durée, L5 ; Q1). La possession s'écrit sur la **fiche** de l'hôte, clé réservée `_gmos_possession_runequest` (Q2), l'esprit quitte le plateau avec ses PM (L2) ; bandeau sur la carte de combat et sur « Magie et progression », où la dominante bloque repos de 6 h et journée entière, jet non recalculé (Q3). **Exorciser** fait reparaître l'esprit contre l'exorciste choisi, tout combattant sauf l'hôte (L3) ; à 0 PM il libère l'hôte sans butin (Q4), sinon il rentre avec ses PM (L4). Page du message de 0 PM corrigée (p. 368, elle disait 369). Corpus `combat-spirituel.md` complété (p. 358, 368, 370-371). **Vérifié** : règle, moteur, magasin, panneau, carte et fiche (33 essais neufs), Combat-OS, fiches et dés (2 029 essais), gardes des magasins et des clés réservées, 188 du corpus, `tsc -b` 0, e2e de capture `jeu-runequest-vulnerable`, `-possession`, `-exorcisme` et `-possession-fiche` (RuneQuest, 1/1). **Essayé par David le 05/12** (« T7 est fait, commit et pousse »). Hors champ : chances de base recalculées, aptitude Possession du chaman, vision magique, conditions de la possession secrète (*Bestiaire*) |
| 🟢 P1 · RQ-A11 — La saison, entre les aventures, lot 1 (demandée par David le 05/12 : « On va faire saison », registre § 320) | Seuls les tests d'expérience de fin de saison existaient (RQ-A6) ; ni coches entre les aventures, ni entraînement et son coût, ni recherche, ni gain de POU, ni caractéristiques en deux saisons | **Livré, réimporté et essayé par David le 05/12**, pilote **2.6.0** (`jet.runequest.saison` : lunars, et les champs du Temps sacré à venir), registre § 320, [spécification](2026-12-05-runequest-la-saison.md), dessin Stitch A choisi par David (« A, tout dans la carte »). Carte « La saison » sur la fiche (`SaisonRuneQuest.tsx`, règle `saisonDeRuneQuest.ts`) : une activité par saison — entraînement (coût de la table p. 417, moitié prix en culte, payé sur les lunars à « Commencer »), recherche, caractéristique (deux saisons), POU au temple ; borne de 75 % ; quatre coches entre les aventures et l'absence d'une demi-saison ; test de gain de POU (21 − POU) × 5 ; un seul « Lancer la fin de saison », « Confirmer » ligne à ligne, « Saison suivante », « Annuler ». « Magie et progression » garde ses coches, sa fin de saison a déménagé. Corpus `entre-les-aventures.md` (relu p. 415-420, 19/19), manuels 53 et 54, captures `jeu-runequest-saison` et `jeu-runequest-fin-de-saison`. **Vérifié** : 25 + 16 cas neufs, essais voisins 5 337/5 337, pilote 22 essais, `corpusDerivable` 188/188, capture RuneQuest 1/1. **Reste** : lot 2, le Temps sacré |
| 🟢 P1 · RQ-A12 — Le Temps sacré, lot 2 (registre § 320, spécification `2026-12-05-runequest-la-saison.md`) | Rien ne jouait la fin d'année : Vénération, quête, récoltes, revenus, vieillissement, famille et augures se faisaient à la main, livre ouvert (p. 420-427) | **Livré et essayé par David le 06/12 (T13, registre § 321)**, sans changer le pilote 2.6.0 : vue « Temps sacré » ouverte par le bouton Soleil du cockpit quand le pilote porte `jet.runequest.saison` (`session/components/TempsSacreRuneQuest.tsx`, calculs `session/logic/phasesDuTempsSacre.ts`, règles `tempsSacreDeRuneQuest.ts`, état de campagne `tempsSacreDeLaCampagne.ts`) ; sept phases, une ligne par aventurier à confirmer, dés rejouables sans décaler les autres, « Annuler le dernier geste », « Clore l'année » et bilans des années passées ; relecture du livre : choix Éloquence ou Intendance du noble (p. 423), naissances laissées de côté pour un célibataire (p. 425). Corpus `temps-sacre.md` (relu p. 420-427, 20/20), « Non couvert » de `entre-les-aventures.md` mis à jour, manuels 53 et 54, captures `jeu-runequest-temps-sacre`, `-revenus`, `-bilan`. **Vérifié** : 24 + 23 cas neufs (47/47), suites du corpus 896/896, capture RuneQuest 1/1. Le 06/12 aussi, sur le lot 1 : un seul « Lancer la fin de saison » jusqu'à « Saison suivante » (`96c9dbbb`) ; hors d'une séance qui enregistre, rien au journal (décision de David). **Reste** : rien |
| 🟢 P1 · RQ-A13 — Les esprits du livre (ligne 251 du registre ; David le 06/12 : « Esprits seulement », registre § 325) | « Faire paraître un esprit » ne connaissait que l'esprit ordinaire (p. 365) : POU, CHA et compétence se saisissaient livre ouvert ; aucun esprit du *Bestiaire de Glorantha* | **Livré le 06/12, réimporté et essayé par David le 06/12 (T7)**, pilote **2.7.0**, [spécification](2026-12-06-runequest-bestiaire-des-esprits.md), décisions de David : « Les désincarnés », « Moyenne, puis tirer », « Texte seulement », « Dans le pilote ». `combat.combatSpirituel.esprits` (`EspritDuLivre`, `types/drivers.ts`) porte douze esprits désincarnés et la table « Créer un esprit » (p. 164-187, lus en image ; livre ajouté à `docs/systems/runequest/livres.json`, décalage 1) : wyter en sept tailles, Celle qui frappe de loin en quatre phases, esprit animal en 21 espèces et 4 puissances, esprit végétal en 6 puissances, table au D100. Menu « Esprit du livre » de `PanneauDuCombatSpirituel.tsx` : moyennes du livre, variantes, aptitudes en texte (aucune jouée), ce qui est déduit dit en ocre, « Tirer les dés » (`combat/logic/espritsDuLivre.ts`) ; `fabriquerUnEsprit` inchangé. La Forge contrôle la liste (`controlerLesEsprits`). Deux écarts du livre écrits dans les aptitudes (PM de l'esprit de la nature ; moyenne du CHA de la fille-serpent). Manuels 53 et 54, capture `jeu-runequest-esprits-du-livre`. **Vérifié** : 18 cas neufs (11 de la lecture, 6 du panneau, 1 de la Forge), `tsc -b` et eslint propres, pilote 23 essais (aucun constat de la Forge), capture RuneQuest 1/1. **Reste** : rien ; T7 fait par David le 06/12 (C11, C12) |

**Après ces lots :** les effets temporisés de blessures (hémorragie, perte de PV au round,
incapacité) sont **faits le 05/12** (RQ-A9, § 317). Les 408 clés HTML absentes sont
motivées : famille/ascendance/compagnon ne sont pas toutes des défauts de raccord à corriger.
Les statuts et coches utiles à la procédure de jeu sont à sélectionner, sans imposer de relier
les 735 clés. Le lot courant est aligné en 2.1.0 ; l'ancien lot 2.0.0 reste conservé comme historique.

**Reste :** aucun lot RQ-A1 à RQ-A6 ; tous validés par David — RQ-A5 et RQ-A6 (pilote 2.3.0) le 03/11 (« ok tout est testé »), RQ-A3 et RQ-A4 (pilote 2.2.0) le 03/11 (« ok on a fini RQ-A3 et RQ-A4 qui sont testé »), RQ-A1, RQ-A2 et les fonctions précédemment livrées le 01/11. Le lot de recette de `output/` reste en 2.1.0. Le cahier et le CSV initiaux restent vierges faute de résultats détaillés par cas ; validation globale consignée séparément. À la table, par choix :
la durabilité des armes et les échecs critiques (annoncés), l'arme fichée et les attaques divisées,
la magie (au panneau sous POU, une Rune ou le sort) ; hors de Combat-OS, les blessures qui
durent (guérison naturelle, amputation) — dans
Combat-OS, RQ-A9 les suit depuis le 05/12.

**Sujets à auditer :** les dérivés calculés (PV, ENC, bonus aux dégâts, modificateurs de catégorie)
au lieu d'être saisis ; les dégâts spéciaux (empalement, lacération, écrasement) portés avec le
coup localisé ; les inspirations de Rune et de
Passion avec leurs suites (tourment, désespoir) ; les tests d'expérience cochés.

**Cas témoin :** Épée large 65 %, augmentée d'une réussite (+20), situation −10 : 75 %, critique
01-04, spéciale 01-15, échec critique 00 ; à 56 %, un 02 est critique, un 99 un échec critique.

## Shadowrun Anarchy

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en distance fixe (mètres, convertis par l’échelle de la carte). Source : section « Portées ». Fichier `Export Dirvers/corriges/Shadowrun-Anarchy-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Shadowrun-Anarchy.md).

**SR-A4/A5/A6 livrés et validés par David le 04/11/2026 en 2.2.0 : « c'est testé marque le ».** [Suivi](2026-11-04-shadowrun-sr-a4-a6.md), registre § 212. Arbitrage de résistance : « Tableau des blessures : 6/10/14 dans cet exemple ». Maquette MCP Stitch utilisée pour les trois cartes, adaptée à la grammaire GM-OS.

**Validation de David le 04/11/2026 : « ok c'est bon, c'est testé ». Elle porte sur SR-A1, SR-A2 et SR-A3 du pilote 2.1.0 ; les limites documentées et SR-A4/A5/A6 restent séparés.**

**NP-C2 / NP-C3 — reprise commune du 03/11.** Diagnostic et aperçu de reprise des anciennes fiches PJ livrés : conservation, export JSON et retour arrière protégé. 252 tests ciblés et six parcours Electron passent ; huit captures relues. **Validation globale de David le 03/11 : « ok tout est testé, commit et pousse »**. [Suivi et cases à cocher](2026-11-03-np-c2-c3-reprises-droits-variantes.md). Les fonctions du pilote déjà validées restent acquises ; aucun défaut de droits n’est déclaré sur la seule absence d’essai.

**Validation globale des fonctions déjà livrées par David le 01/11/2026**, citation et portée dans le plan à cocher ; les propositions ci-dessous restent séparées.

**Préparation de Shadowrun : Anarchy 2.0**, ateliers Studio du 31/10/2026 ;
[reprise](Archive/2026-10-31-etat-et-reprise-codex-studio-shadowrun-anarchy.md), registre **§ 196**.
**Pilote fini le 01/11/2026**, 2.0.0, registre **§ 197**, contre le livre de base
`sran2_01anarchyv2_web_v1` (PDF = imprimée + 2) ; [manuel](../User%20Guides/54-Jeu-Shadowrun-Anarchy.md).
Références : PDF PJ d’une page, quatre pages example et trois illustrations dans
`docs/Reference/Shadowrun Anarchy/`. Dossier réel du corpus : `shadowrun-anarchy`.
Le sommaire a déjà été livré au § 195. Les ateliers du 31/10 n’auditaient pas le pilote : le
chantier du § 197 l’a fait.

**Campagnes de recette livrées et éprouvées le 01/11**, § 198 : mission originale et deux
laboratoires, 22 PJ pour les trois joueurs, 64 cas humains NON TESTÉS dans le rapport initial ; validation globale de David le 01/11 ; 72 tests passent,
imports/remplacement/rechargement et trois Hub 360/768/1180 vérifiés, jets et Anarchy,
fiche HTML sauvegardée. **GM-05 confirmé dans le rapport initial : secrets de séance transmis aux Hub**, assertion
finale conservée en échec historique ; corrigé et validé au § 200. [Livraison](2026-11-01-campagne-recette-shadowrun-anarchy.md).

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P2 | Thème d’interface | **Livré le 31/10** : papier usé, cadre jaune, titres bruns, deux matières, trois ornements, quinze icônes ; validateur **0 erreur / 0 avertissement**. Vingt SVG décodés et planches 1440/390 px examinées hors ligne ; validé par David le 01/11 |
| 🟢 P0 | Le jet | **Livré le 01/11** (§ 197) : le pilote forgé formait un seuil de 9 par d6, ne lançait aucun dé et exigeait trois réussites — tout échouait. `jet.shadowrun` : réserve compétence + attribut (+2 de spécialisation) qui ne change jamais, 5+ (4+ sous avantage, 6 sous désavantage, borné à un), seuil 2-8, succès nets, réussite exceptionnelle ; dés de risque pris dans la réserve (table p. 71, action normale par défaut), succès doublés, complications mineure, critique, désastre ; RR lue sur la ligne de la compétence ; règle alternative réglable (`risqueAlternatif`). Validé par David le 01/11 |
| 🟢 P0 | Points d’Anarchy | **Livrés le 01/11** : avantage payé au lancer, +1 sur complication critique, +2 sur désastre, **Relancer** qui garde la complication du premier jet (p. 77) ; 4 au départ pour un humain, 3 sinon. Les autres gains et dépenses restent sur la jauge. Validé par David le 01/11 |
| 🟢 P1 | Moniteur d’état | **Livré le 01/11** : `combat.moniteurDEtat` — la VD contre les seuils de la fiche (principale, secondaire, sans armure, mental), une blessure par coup, aggravée quand ses cases sont pleines ; désavantage d’une grave au jet ; soin de la plus grave d’abord. Les quatre cases montrent la pire blessure : validées par David le 01/11 |
| 🟢 P1 | Fiche HTML du jeu | **Reliée le 01/11** : moteur **23**, correspondance 120/121 (portrait laissé à la fiche), validateur 0/0. Livrée le 31/10, modèle shadowrun-anarchy2-fr, une page native 600,945 × 779,528 points, **146 zones / 121 clés**, portrait, **39 hotspots / 14 pistes**. Validateur **0 erreur / 2 avertissements d’intégration** ; saisie/import/export/rechargement, portrait, refus sans perte, reset, zoom, mobile, impression CSS et import du modèle dans un moteur jetable vérifiés ; six captures examinées. Raccord permanent réalisé au § 197 ; validé par David le 01/11 |
| 🟢 P2 | Bannière et identité d’images | **Livrées le 31/10** : JPEG opaque **2400 × 600 / 375 284 octets**, agrandissement de 10,5 % autorisé par David, sans détail ajouté ; deux cadrages 54 px examinés hors GM-OS. Identité révisée le même jour à sa demande : cyberpunk saturé, cyan/magenta/ultraviolet et accents jaune acide, peinture texturée ; bloc anglais STYLE/AVOID **43/14 mots**, validateur et sens relus dans `output/identites/shadowrun-anarchy/`. Le ZIP Studio initial conserve le bloc précédent. Validés par David le 01/11 |

**Vérifications :** 51 tests de contrat passent ; lint ciblé sans erreur. Rapport, captures et
empreintes dans `output/studio/shadowrun-anarchy/`, `output/fiches/shadowrun-anarchy/` et
`theme/apercu/`. HTML reproduit octet pour octet depuis la recette et le PDF original intact.

**Limites :** Barlow Condensed approche les fontes de titre ; les planches utilisent les replis
système et ne prouvent pas le téléchargement de polices. Le thème ne change pas la géométrie
de GM-OS. La fiche garde son fond PDF ; RD, attribut et seuils restent saisissables, car le
manifeste ne propose pas d’addition à deux sources. Trois degrés de blessures distincts 3/2/1,
cercles pâles compris ; le passage au degré supérieur se fait dans GM-OS, pas sur la fiche. Portrait
recadré dans l’ellipse intérieure. Connexions Hub éprouvées au § 198 ; la validation globale de David est consignée ci-dessus, sans mesure détaillée d’impression physique.

**Vérifications du § 197 :** règle (15 essais, exemples du livre : Lightning, Iron et les
gangers, la rafale d’Iron, Rolling Thunder), porte des dégâts (8), panneau (5), contrôle du
pilote (zéro constat) ; `npx tsc -b`, eslint, `corpusDerivable`, manuel ; e2e des captures sur le
seul pilote Shadowrun, six captures relues. Corpus relu **19/19**, seize fiches corrigées.

**Cas témoin :** Armes à distance (pistolets) 7 + Agilité 4, RR 1, risque fort → 11 dés dont 7 de
risque ; 2 succès normaux + 2 de risque = 6, deux 1 dont un annulé : réussite, complication
mineure ; VD 5 + 3 nets = 8 contre 6/9/12 : blessure légère (p. 72).

**Analyse complémentaire du 01/11/2026 — propositions SR-A1 à SR-A6.**
Le risque, RR, Anarchy au jet, moniteur et raccord 120 clés sont livrés ; les lectures suivantes
repèrent les procédures encore manuelles. Aucun second moteur de jet n'est à créer.
Sources : [drain](../../docs/systems/shadowrun-anarchy/rules/le-drain-magique.md),
[Matrice](../../docs/systems/shadowrun-anarchy/rules/le-piratage-et-les-modes-de-connexion-a-la-matrice.md),
[planification](../../docs/systems/shadowrun-anarchy/rules/monnaie-de-table.md),
[rigging](../../docs/systems/shadowrun-anarchy/rules/le-rigging-et-la-plongee-dans-les-vehicules.md),
[moniteur](../../src/modules/combat/logic/moniteurDeShadowrun.ts),
[champs du pilote](../../outils/shadowrun-anarchy/finir_shadowrun.py).

| Priorité / lot proposé | Constat vérifié au 01/11 | Amélioration proposée et critère de recette |
| --- | --- | --- |
| 🟢 P1 · SR-A1 — Blessures, drain et soins admissibles | **Livré et validé par David le 04/11**, pilote 2.1.0 : origine et tentatives par case, drain proposé après le jet, aggravation conservant son origine, premiers soins/magie interdits au drain ; repos et fin de prochaine narration explicites | L’ancienne origine inconnue demande une déclaration ; repos 8/24/72 h dans l’ordre de gravité ; round et rechargement sans expiration des malus. [Preuves](2026-11-04-shadowrun-sr-a1-a3.md) |
| 🟢 P2 · SR-A2 — Cohérence des champs et des ressources | **Livré et validé par David le 04/11** : attribut lié explicite, réserve et seuils proposés avec dérogation ; protections chiffrées, aucun calcul depuis le nom d’une armure ; Anarchy sans plafond ; choix du désavantage social et mort par Essence confirmée | Anarchy 99 → 100 éprouvé ; dérivés sans effacer les blessures ; mort confirmée protégée des soins et des anciennes fiches HTML. [Preuves](2026-11-04-shadowrun-sr-a1-a3.md) |
| 🟢 P1 · SR-A3 — Piratage préparé et surveillance | **Livré et validé par David le 04/11** : mode, cibles et accès distincts, Firewall, backdoor, minimum de risque ; conséquences confirmées une fois, surveillance persistante et convergence | Aucun → Administrateur +2 avant backdoor ; hot-sim mental létal, avantage seulement en cybercombat ; RA/trodes sans action gratuite ; redémarrage +1 h hors ligne pour les malus. [Preuves](2026-11-04-shadowrun-sr-a1-a3.md) |
| 🟢 P2 · SR-A4 — Planification, flashback et menace | **Livré et validé par David le 04/11**, pilote 2.2.0 : succès crédités après relance ou saisis depuis un test joué, flashback 1–4 personnel/collectif confirmé une fois, menace seulement en narration totale et +1 par utilisation ; dépassement strict et désastre confirmé | Éprouvé : planification 4 − flashback 2 = 2, débit unique, persistance et reconnexion réelle ; message répété sans double menace, droits d’autrui et Menace refusés au joueur. [Preuves](2026-11-04-shadowrun-sr-a4-a6.md) |
| 🟢 P2 · SR-A5 — Opposition et rôles adverses | **Livré et validé par David le 04/11** : épreuve opposée/tir/mêlée, égalité générale indécise, départage explicite par initiateur, moyenne des seconds rôles et avantage inversé ; cinq profils à la volée | Éprouvé : 4 contre 4 sans vainqueur, contexte conservé à la relance, 9 dés RR 1 → 5 ; import alternatif, lancer, retour standard et personnages conservés. Aucun second moteur de risque créé. [Preuves](2026-11-04-shadowrun-sr-a4-a6.md) |
| 🟢 P3 · SR-A6 — Rigging et véhicule | **Livré et validé par David le 04/11** : flotte de campagne, équipement et priorité des modes, plongée unique/capacité CCR, changement par narration, hot-sim en Pilotage, Autopilote seul, moniteur séparé et biofeedback selon la case cochée | David retient le tableau p. 69 : Structure ×1/×2/×3 + Blindage, 6/10/14 pour 4 et 2. Troisième légère → grave véhicule et légère mentale au rigger, létale hot-sim/étourdissante cold-sim. Actions rappelées sans automate ; collisions et VD finales restent à arbitrer. [Preuves](2026-11-04-shadowrun-sr-a4-a6.md) |

**À conserver comme choix de table :** narration, contenu d'un flashback et effets ouverts
des atouts. Les capacités proposées doivent assister leurs coûts et leur suivi, pas inventer
un catalogue de sorts ou automatiser une décision d'auteur. Les variantes « plus sombre »
demandent une option explicite avant tout changement de durée ou de guérison.

**Reste et sujets à auditer :** le socle 2.0.0 et SR-A1 à SR-A6 sont validés par David ; aucun essai attendu pour ces six lots. La contradiction entre le tableau p. 69 et le renvoi p. 230 est arbitrée explicitement pour ce pilote. Les variantes « plus sombre » (p. 69), collisions, VD finales des attaques et consommation des actions de rigging restent des choix de table, hors des six lots livrés.

## Star Trek Adventures

🟢 **12/12/2026 — portées du pilote 2.1.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en zones (la bande se choisit au pupitre). Source : section « Distances et portée » ; les portées changent la Difficulté, pas le jet. Fichier `Export Dirvers/corriges/Star-Trek-2.1.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Star-Trek.md).

**09/12/2026 — corpus relu en entier (registre § 338).** Les 15 fiches `relu: false` relues contre le livre de base de la deuxième édition (PDF = imprimée + 4), toutes corrigées, 13 sur le fond : Réputation de 0 à 5, bougée par la Gloire et les Réprimandes (p. 170-175) ; avantages du commandant, du second et des rôles aidés par le vaisseau (p. 135-138) ; l'aide ne tombe que si le principal n'a aucune réussite (p. 256) ; Soutien et réserves d'énergie (p. 146-147, 185) ; tâches étendues dont la jauge, la difficulté et l'effet des avancées sont au choix du MJ (p. 271-273, 329-333) ; treknobabillage réécrit (p. 252, 266-267) ; modificateur de portée inventé retiré. Le pilote 2.0.0 est conforme sur tous ces points : rien à réimporter.

**04/12/2026 — pilote 2.0.0 réimporté et essayé par David**, confirmation sur la ligne « Essai ». Les essais matériels LCARS et le lot « Attaquer » de Combat-OS gardent leur suivi distinct.

**Correctif du 27/11/2026 (registre § 281), essayé par David le même jour.** Fiche HTML : les Attributs, les
Disciplines et la Résistance (cases de 19 à 24 px) coupaient leurs chiffres, à cause des flèches du
champ nombre ; règle ajoutée au gabarit du moteur (31) et à la fiche autonome.

**Clip Playwright livré le 06/11/2026 :** [MP4 de 3 min 51](../../output/clips/star-trek-mecanismes-et-modules.mp4), huit chapitres sur 2d20/spécialisation, Menace et Impulsion, assistance/aide du vaisseau/Détermination, Stress et blessures, Réputation, puis LCARS (postes, accès, intervention/réponse privée et alerte dans le vrai Hub) et Opérations (Boucliers, brèche, tâche étendue et défi). Légendes françaises et dés préparés ; [repères et vérifications](../../output/clips/star-trek/README.md), registre §223. Quinze scènes et dix-huit images du MP4 relues. Pilote inchangé ; sélection de mécanismes, sans recette exhaustive, son ou appareil physique. Les essais matériels LCARS restent à faire.

**Référence :** [audit et livraison du 23/10](2026-10-23-star-trek-ameliorations.md), contre le
Livre de Base de la **deuxième édition** ; [manuel du pilote et de LCARS](../User%20Guides/54-Jeu-Star-Trek.md) ;
registre § 167. **Mis à jour le 24/10** : pilote 2.0.0 réimporté, essai de David validé.

**Déjà disponible :** Attribut + Fonction, 2d20, spécialisations, achats de dés,
Impulsion/Menace ; LCARS intégré au Tablet Hub avec sept consoles, demandes arbitrées,
rapports privés, pièces jointes, alertes et sauvegarde par campagne. **Depuis le 23/10** : la
tâche complète au panneau (marge de complication, opposition, assistants, aide du vaisseau,
Occasion parfaite, Éclair d'inspiration, réussite mitigée) ; Stress et blessures ; alternance
des camps ; Réputation de fin de mission ; contrôle de création ; Menace de départ par
personnage ; module **Bataille spatiale et tâches étendues** en habillage LCARS.

*Inventaire du 20/10, conservé pour mémoire — chaque piste est instruite plus bas :*

| Priorité | Étape ou amélioration à instruire |
| --- | --- |
| 🔴 P0 avant extension | Auditer l'export actuel contre les règles de la deuxième édition : santé, réserves, complications et Détermination ; ne pas recopier les règles de Dune par parenté 2d20 |
| 🔴 P1 | Assister la Menace initiale à partir du nombre de PJ présents ; le manuel indique actuellement un montant fixe à ajuster |
| 🟠 Essai | Éprouver LCARS sur les appareils physiques : attribution des postes, confidentialité, déconnexion/reconnexion, son et retour de veille |
| 🔴 P2, à auditer | Examiner les raccords mécaniques des commandes de consoles, de la santé et des ressources, en distinguant mise en scène et résolution de règles |
| 🔴 P3, à cadrer | Déterminer si un suivi de vaisseau/équipage et des conflits spatiaux est souhaité, puis établir son périmètre avec le livre |

Ces deux dernières lignes sont **des pistes d'audit**, pas des fonctions déclarées absentes
ou des règles déjà validées. Les consoles LCARS et leurs échanges ne sont pas à recréer.

**Instruites et livrées le 23/10** (registre § 167, [audit et livraison](2026-10-23-star-trek-ameliorations.md)),
à la demande de David (« on va faire toute les améliorations de Star Trek ») :

| Lot | Livré | Reste |
| --- | --- | --- |
| 🟢 P0 · audit et corpus | Export du 22/10 audité contre la deuxième édition ; dix fiches du corpus corrigées, quatre relues ; **corpus relu en entier le 09/12/2026** (§ 338 : les 15 fiches restantes, toutes corrigées ; pilote 2.0.0 contrôlé, conforme) | — |
| 🟢 P1 · Menace initiale | « Nouveau scénario » : 2 par personnage joueur (`departParPersonnage`), Impulsion à 0 | — |
| 🟢 P2 · raccords mécaniques | La tâche complète au panneau ; Stress et blessures ; Réputation ; alternance des camps ; Détermination à 1 par séance. LCARS reste une mise en scène, sans calcul | Talents non interprétés ; PNJ selon leur rang |
| 🟢 P3 · vaisseau et conflits spatiaux | Module `star-trek-operations`, habillage LCARS : vaisseaux, Boucliers, dégâts, brèches, noyau ; tâches étendues et défis | Actions de poste à la main. Trois lectures **confirmées par David le 24/10** : seuils des Boucliers cumulés, Détermination à 1 par séance, 1 Menace pour ouvrir sur un PNJ à la main |
| 🟢 Fiche HTML · chiffres | Attributs, Disciplines et Résistance (cases de 19 à 24 px) lisibles : flèches du champ nombre masquées au moteur (31) et sur la fiche autonome ; **essayé par David le 27/11** (§ 281, `d31d6838`) | — |
| 🟢 Essai | **Pilote 2.0.0 réimporté et essayé par David, confirmé le 04/12/2026** ; validation du 24/10 conservée (« ok j'ai tout testé c'est bien ») | LCARS sur les appareils physiques : suivi distinct |

## Symbaroum

🟢 **12/12/2026 — portées du pilote 2.1.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure en bandes abstraites (la bande se choisit au pupitre). Source : p. 161–168 (armes de jet et de trait, mouvement à l’échelle) ; aucune portée chiffrée. Fichier `Export Dirvers/corriges/Symbaroum-2.1.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Symbaroum.md).

**Validation du 04/12/2026 :** David confirme les essais des lots livrés et des correctifs de novembre de cette section, y compris Combat-OS. Les anciennes mentions d’essai attendu ci-dessous sont historiques ; les recettes exhaustives et la relecture du corpus restent distinctes.

**Correctif du 24/11/2026 (registre § 273), essai validé par David le 20/12/2026.** Le constat du clip ci-dessous
est traité : une écriture de l'Endurance sur la fiche emporte `hp` et `maxHp` (`hpQuiSuitLaFiche`,
`entitySlice.ts`), donc le cockpit. Essai `entitySlice.hpQuiSuitLaFiche.test.ts`.

**Clip Playwright livré le 06/11/2026 :** [MP4 de 2 min 44](../../output/clips/symbaroum-mecanismes-et-outils.mp4), huit chapitres : seuil et opposition, Avantage et dégâts, Défense/agonie/soins, Corruption/Stigmates, fin de scène, progression, bourse/voyage et attaque parfaite optionnelle. Outils intégrés à la fiche ; aucun module indépendant Symbaroum au catalogue actuel. Légendes françaises, dés préparés ; [repères et vérifications](../../output/clips/symbaroum/README.md), registre §222. Treize scènes et dix-huit images du MP4 relues. Pilote inchangé ; ces essais ne remplacent pas une recette exhaustive ou l’essai de David.

**Constat distinct du clip (06/11) :** après dégâts et soins sur la fiche (Endurance 10 → 6 → 0 → 3), la jauge générique du cockpit reste à 10/10 dans le profil fictif. Raccord à examiner séparément ; preuve et ancres au registre §1bis. Le film reste sur la fiche pour les séquences suivantes, sans correctif applicatif.

**Référence :** [audit S0–S9 du 20/10](2026-10-20-symbaroum-propositions.md), contre le
livre de base, avec NotebookLM limité à ce livre et vérifications déterministes du moteur.

**Déjà disponible :** fiche HTML `symbaroum-fr`, 182 zones et 158 clés, intégrée et raccordée ;
pilote corrigé à 10 sections et 139 champs, huit Attributs, talents, armes, protections,
artéfacts et compagnons. La fiche passe son validateur sans erreur ni avertissement.
Registre général : § 145, 149, 150, 155 et **166**, lignes 81 et 102.

**Livré (registre § 145) :** le jet **additionnait les huit Attributs** — une seule composante
désormais — et la santé de départ lit l'Endurance (`712f70c1`). En écrivant la page du manuel
(`54-Jeu-Symbaroum.md`, `34404411`), **chaque test réussissait, un 20 compris** : la Forge avait
rangé le modificateur du livre dans `jet.difficulte`, qui compte des réussites. Réglage retiré
du pilote, réimporté par David le 21/10 ; le modificateur se compte depuis à la main.

**S1 préparé, pas commencé (21/10) :** `DescripteurDeJet.modificateurDuSeuil` (−5 à +5) ajouté au
seuil d'un jet sous le seuil et expliqué ; curseur « Modificateur » du panneau, pour la fiche et la
tablette ; consigne et contrôle de la Forge ; script de raccord du pilote ; essais, guide 53 et
page Symbaroum. **Tranché par David le 22/10 : l'opposition explicite** de l'audit
(`12 + (10 − 13) = 9`).

**S1 livré le 22/10 (registre § 149) :** `jet.modificateurDuSeuil` (−5 à +5, et opposition
`10 − Attribut adverse`) au moteur ; case « Attribut adverse » et curseur « Modificateur » au
panneau, sur la fiche et la tablette, qui s'additionnent ; calcul lisible sous « Seuil » et
redit au journal ; consigne, contrôle et revue de la Forge. Le contre-exemple de l'audit échoue
(`10 / 9`). Pilote corrigé : `Export Dirvers/corriges/Symbaroum_driver_gmos_s1-opposition.gmos-driver`
(script `outils/symbaroum/ajouter_modificateur_du_seuil.py`) ; page du manuel et trois captures
refaites. **Réimporté ; essai de David validé le 22/10, comme S3 et S4.**

| Lot | Priorité | Amélioration possible |
| --- | --- | --- |
| 🟢 S0 | **Livré le 23/10** | Corpus corrigé : choix du joueur après douleur, tests de mort qui continuent, cécité, asymétrie, gain permanent de Corruption, dégâts alternatifs (registre § 166) |
| 🟢 S1 | **Livré le 22/10** | Opposition explicite et modificateur au seuil du d20, calcul lisible sous « Seuil » et redit au journal (registre § 149) ; essai de David validé |
| 🟢 S2 | **Livré** (22/10 et 23/10) | Endurance courante = santé principale, fiche neuve initialisée (§ 150) ; dérivées calculées et agonie (§ 166) |
| 🟢 S3 | **Livré le 22/10** | Case Avantage tactique (+2 au seuil, +1D4 aux dégâts rappelé, un seul d20) ; le double lancer renommé (registre § 155). La cécité (trois cas) et la cible à terre (mêlée seulement) se règlent au jet, rappelées par la carte Le tour de combat (§ 166) |
| 🟢 S4 | **Livré** (22/10 et 23/10) | Fin de scène (§ 150) ; Stigmate et 1D4 permanent au seuil, Abomination (§ 155) ; quel Stigmate et sa durée, Ombre, coûts des pouvoirs en gestes (§ 166) |
| 🟢 S5 | **Livré le 23/10** | Parcours attaque/Défense du joueur ; dégâts/protection fixes des PNJ ; dégâts nets, douleur, poison, acide, dégâts alternatifs (§ 166) |
| 🟢 S6 | **Livré le 23/10** | Initiative départagée par Vigilance puis d20 (`combat.departages`) ; retard par glisser ; rappels d'actions et réactions (§ 166) |
| 🟢 S7 | **Livré le 23/10** | Contrôle de création, progression sur l'Expérience à dépenser (§ 166) ; les effets des Talents restent à la main |
| 🟢 S8 | **Livré le 23/10** | Pas de critique de base ; options par campagne, confirmation, Mort subite, dégâts critiques, relances (§ 166) |
| 🟢 S9 | **Livré le 23/10** | Bourse unique réécrite sur un clic ; voyages du Tableau 26 ; manuel et captures (§ 166) |

**S0, S2 et S5 à S9 livrés le 23/10 (registre § 166)**, à la demande de David (« je voudrais
qu'on finisse Symbaroum »), contre le Livre de Base : logique pure `systemes/symbaroumRegles.ts`,
cartes `SymbaroumAuJet.tsx` au panneau de jet, départage commun de l'initiative
(`combat.departages`), règles optionnelles par campagne (`Campaign.reglesOptionnelles`), contrôles
de la Forge, pilote **2.0.0** par `outils/symbaroum/finir_symbaroum.py` (zéro constat), corpus
corrigé, page du manuel et neuf nouvelles captures. **Essai validé par David le 20/12/2026**, après réimport de
`Export Dirvers/corriges/Symbaroum_driver_gmos_finir.gmos-driver`.

| Lot | Livré le 23/10 | Vérifié | Reste à la main |
| --- | --- | --- | --- |
| 🟢 S0 | Neuf fiches du corpus corrigées ; santé, dégâts, initiative passées à `relu: true` ; trois affirmations sans passage retirées ; un écart de plus trouvé (dégâts alternatifs : l'Attribut à 0 **tue**, p. 205) | Contre les pages imprimées 103, 123–124, 152–157, 161–167, 177–184, 190, 205 | Six fiches encore `relu: false` (talents, problèmes gradués, toiles…) |
| 🟢 S2 | Valeurs dérivées comparées à la fiche, « Adopter » ; carte Endurance et agonie : Test de mort compté sur la fiche, soins et Medicus par rang | 27 essais du module, 7 du panneau | — |
| 🟢 S4 | Corruption, Ombre, sources (pouvoir, artéfact, apprendre, se lier — ou 1 Expérience), Stigmates du Tableau 24, temporaires un jour | Idem | Coûts propres à chaque tradition |
| 🟢 S5 | Nature du test ; dégâts de l'arme (Avantage, Attaque parfaite) moins la protection fixe du PNJ ; encaisser : dégâts fixes moins la protection lancée, quatre genres de dégâts, mourant à 0 | Idem ; captures `jeu-symbaroum-degats`, `-encaisser` | L'Endurance des PNJ dans le suivi de combat |
| 🟢 S6 | `combat.departages` : la Vigilance, puis un d20 relancé entre ex aequo ; carte Le tour de combat | 4 essais du départage | Retarder : glisser le combattant |
| 🟢 S7 | Contrôle de création (80, 5–15, un seul 15) ; Expérience gagnée ; rangs 10/20/30 sur l'Expérience à dépenser | Idem | Les effets des Talents |
| 🟢 S8 | Le d20 sans critique de base (panneau et tablette) ; six options du chapitre 19, par campagne ; confirmation ; relance unique | Idem | — |
| 🟢 S9 | Bourse en thalers, shillings, ortegs, réécrite sur la fiche sur un clic ; voyage du Tableau 26 et jour éreintant | Idem ; captures `-bourse`, `-voyage` | Rencontres du voyage |

**Cas témoin reproduit le 20/10, corrigé le 22/10 :** Précision 12, opposition 13, dé 10 : le
code annonçait une réussite sous 12 ; il annonce `10 / 9`, un échec.

## Torg Eternity

🟢 **12/12/2026 — portées du pilote 2.1.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : p. 116 (malus de portée). Fichier `Export Dirvers/corriges/Torg-Eternity-2.1.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Torg.md).

**Validation du 04/12/2026 :** David confirme les essais des lots livrés et des correctifs de novembre de cette section, y compris Combat-OS. Les anciennes mentions d’essai attendu ci-dessous sont historiques ; les recettes exhaustives et la relecture du corpus restent distinctes.

**Correctif du 24/11/2026 (registre § 274), essai validé par David le 20/12/2026.** Le constat de la recette du
08/11 est traité : pendant une séance en cours, les distributions (Fin de scène, Fin d'Acte, Cartes
de Cosm) ne servent que les héros ajoutés à la séance (`mainsDeLaCampagne`, règle de la Table du
11/11) ; les autres sont nommés, leur main n'est pas touchée ; sans séance, toute la campagne.
Essai `cartesDuDestin.test.ts`. La recette du 08/11 n'a pas de séance en cours : ses neuf mains
restent justes ; deux de ses essais échouent pour des causes antérieures (80 faces Destin depuis
le 09/11, empreintes de trois sources modifiées depuis).

**Référence :** [manuel actuel](../User%20Guides/54-Jeu-Torg.md).
Le pilote a beaucoup évolué depuis les premières propositions du 13/10 : se référer aux
fonctions livrées, pas à leurs anciennes listes de manques.

**Déjà disponible :** dé explosif/Table des Bonus, Possibilités, relances favorisées,
annulation des dommages, Blessures/Choc, Paquet d'Action, Cartes du Destin et de Cosm,
plusieurs Lois du Monde, sbires, hordes, attaques combinées et cibles multiples.

| Priorité | Amélioration possible |
| --- | --- |
| 🟢 TORG-A1 · P1 | **Livré et validé par David le 07/11 :** cases explicites pour six Atouts et les capacités Sbires/Horde ; gestes depuis la fiche et Deck-OS, coûts et usages contrôlés. Ingénieux et Chef naturel paient une Possibilité ; Populaire ne prend qu’une Relation |
| 🟢 TORG-A2 · P2 | **Livré et validé par David le 07/11 :** une carte pour une, en main hors rounds et en Réserve pendant les rounds ; contrepartie choisie par le destinataire, acceptation atomique et revalidation au magasin, MJ et Hub. KO déclaré interdit l’échange ; la déconnexion n’est pas une interdiction globale |
| 🟢 TORG-A3 · P2 | **Livré et validé par David le 07/11 :** Désorientés bloque le jeu depuis la Réserve ; Domination/Aspect effrayant proposent deux cartes, une gardée ; Ténacité et Souffrance ont une cible, un reçu et une trace. Les autres Lois et les effets imprimés des cartes restent à la table selon leur texte |
| 🟢 TORG-A4 · P2 | **Livré et validé par David le 07/11 :** Sbires seulement pour un porteur déclaré ; laquais du même camp choisi, proximité confirmée, Réalité ND 10, puis coup transféré et appliqué une seule fois contre la Résistance de la cible finale |
| 🟢 TORG-A0 · P0 | **Vérifié et validé par David le 07/11 :** export réel 1.0.0, livre de base et Empire du Nil v1 ; tables lues en image. Pilote 2.0.0, identifiants conservés, zéro constat ; critique étendu 2–4 corrigé et faux exemple du dé brut retiré du corpus. Trois fiches métier relues sur seize ; treize autres et l’inventaire restent à relire |

**Cas témoin :** un vilain ne reçoit pas automatiquement la capacité Sbires parce qu'il est
un adversaire ; le MJ peut toujours arbitrer la proximité et la cible. Les effets narratifs
des cartes n'ont pas tous besoin d'un automatisme. Il ne faut pas refaire les paquets ou les hordes.

**Livraison du 07/11/2026 :** [suivi détaillé](2026-11-07-torg-ameliorations.md),
pilote `Export Dirvers/corriges/Torg-Eternity-2.0.0.gmos-driver` (réimport **Remplacer**),
script `outils/torg/finir_torg.mjs`. Les nouvelles cases ne sont pas attribuées à partir du texte
libre des anciennes fiches : les cocher et sauvegarder. Types, lint et essais ciblés passent ;
recette Electron/Hub et captures vérifiées. Dégâts ordinaires raccordés, y compris les adversaires
autonomes ; suite complète : **10 070 tests réussis, quatre sautés**, zéro échec.
**Validation de David le 07/11/2026 :** « ok j'ai fait les test tu peux marquer comme bon dans le fichier des améliorations ».
Les cinq lots TORG-A0 à A4 sont validés. La relecture intégrale du corpus reste distincte.

**Campagne de recette du 08/11 :** [Les Balises de l’Aube](../../output/campagnes-tests/torg/LIRE-MOI.md),
une seule archive .gmos, douze séances prévues, quatre actes narratifs et six ateliers hors fiction
dans la même Trame ; trois principaux sur les joueurs existants et six profils de recette.
63 cas humains NON TESTÉS. Import natif, trois Hub, jets/coûts/HTML, secrets filtrés et restauration
locale avec témoins de fiction conservés éprouvés en profil jetable. [Suivi](2026-11-08-campagne-recette-torg.md),
registre § 236. Dix cartes Destin après l’ajout de David du 08/11, aucune Relation ; régler le
nombre du paquet à dix dans Deck-OS (le pilote fourni déclare encore cinq) et compléter pour les cas
correspondants. Les distributions collectives visent les neuf PJ de la campagne : distribution
manuelle aux seuls principaux pour la fiction, constat au § 1 bis. Pilote inchangé ; aucune
nouvelle validation humaine des lots ou relecture intégrale du corpus annoncée.

**Clip Playwright livré le 07/11 :** [MP4 de 2 min 58](../../output/clips/torg-mecanismes-et-tablette.mp4),
huit chapitres : d20 explosif et Table des Bonus, Possibilité, Ingénieux, carte d’Action
et Un de plus !, Réserve/échange un contre un, fiche HTML, Ténacité, Sbires et Souffrance.
Vraies images d’Action et du Destin ; vrai Hub tactile 768×1024, 14 appuis et 18
événements de déplacement reçus, jet/coût/échange/fiche vérifiés côté MJ. Quatorze
scènes et vingt-six images du MP4 relues, trois raccords compris ; build, lint,
répétition et tournage normal réussis. [Repères et limites](../../output/clips/torg/README.md),
registre § 235. Pilote inchangé ; dés préparés, effets imprimés arbitrés par le MJ,
sans voix, recette exhaustive ou appareil physique. Les cartes de Cosm ne sont pas distribuées dans ce clip.

**Atelier GM-OS Studio du 07/11 :** [fiche PJ HTML vierge](../../docs/fiches/Torg/torg-eternity-fiche-pj-vierge-interactive.html),
une page issue de l'image fournie (Vikas Ord, PDF des prétirés p. 84), 152 zones et 145 clés.
Toutes les données du personnage sont retirées ; la Table des Bonus est identique pixel pour
pixel. Versions PDF et PNG, validation acceptée, essais hors ligne et dans un moteur jetable.
Modèle `torg-eternity-fr` intégré ensuite au moteur (version 24), correspondance GM-OS écrite,
Choc et Blessures corrigés ; validation sans erreur ni avertissement, registre § 234.
Essais de David validés le 07/11 ; l'atelier de création initial est décrit au § 232.

## Traveller

🟢 **12/12/2026 — portées du pilote 2.4.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; le pupitre propose les armes de la fiche (`arme_{n}` / `arme_{n}_portee`). Source : p. 71–74 (portées des armes) ; les zones de rencontre ne servent pas au tir. Fichier `Export Dirvers/corriges/Traveller-2.4.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Traveller.md).

**Vidéo des modules livrée le 01/12/2026, § 295 :** [MP4 26 min 30 s](../../output/videos-explicatives/traveller/2026-11-30-r1/livraison/Traveller-Les-cinq-ateliers.mp4), [notice et deux campagnes](../../output/videos-explicatives/traveller/2026-11-30-r1/livraison/LIRE-MOI.md). Pilote **2.3.0**, module **5.0.0**, livre v2.2 et Garde Haute : cinq ateliers, 33 séquences/69 cartes, sept chapitres sans voix. 93 tests des modules, préparation/archives, build et parcours Electron avec rechargement contrôlés ; aucun changement du produit ni nouveau pilote. Dés préparés annoncés. Vraie tablette/Hub physique, visionnage humain continu et import/export final par interface non exécutés. Limites observées : choisir la prochaine destination après arrivée pour afficher les contrats ; retrait de baie au clavier dans ce cadrage. Les essais de David ci-dessous restent ceux déjà datés.

**Référence :** [manuel 2.0.0](../User%20Guides/54-Jeu-Traveller.md) ; registre § 278.
**Recette préparée le 27/11/2026, § 279, testée par David le même jour :** [La Part des absents](2026-11-27-campagne-test-traveller.md),
un seul `.gmos`, douze séances, dix ateliers et 62 cas humains, **testés par David le 27/11** (« la campagne de test aussi est testée »). **121 contrôles ciblés
réussis**, import Nexus et restauration en mémoire, médias et ZIP relus ; Electron et Hub non exécutés.
**Statut : fini le 26/11/2026, essayé par David le 27/11** (« les éléments de Traveller sont testés »), contre le livre de règles français v2.2
(`livre_de_regles_de_traveller_v2_2.pdf`, page du PDF = imprimée + 1) ; pilote **2.0.0**
(`Export Dirvers/corriges/Traveller-2.0.0.gmos-driver`), à réimporter avec **Remplacer**. Demande
de David du 26/11 : `/finir-un-pilote Traveller`, « Tout, dans l'ordre », report automatique des
dégâts.

**Livré par David le 26/11 :** le pilote forgé ; par GM-OS Studio, le thème `traveller` (accepté
0/0), la fiche HTML `traveller-fr` (deux pages paysage, 331 champs, acceptée avec les deux
avertissements d'une fiche neuve), la bannière, l'identité visuelle, le corpus et le registre des livres.

| Priorité | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : le pilote forgé comparait chaque d6 à la valeur brute de la caractéristique et exigeait huit réussites de deux dés — tout échouait (`controlerLePilote` : erreur) | **Livré le 26/11** : `jet.traveller` (`systemes/traveller.ts`, 43 essais sur les exemples du livre) — 2D + MD (table p. 9) + niveau, MD−3 réduit par Polyvalent, spécialités à 0 sauf Profession (p. 58-60, 69) ; difficulté 2+ à 16+, Coup de pouce/sort, durée ±2, actions simultanées, chaîne de tâches et autres MD ; Effet et ses six résultats, MD au test suivant (p. 61-63). Carte `TravellerAuJet.tsx`, aussi à la tablette. **Essayé par David le 27/11** |
| 🟢 P0 | La santé : Force suivie comme santé principale, départ sur l'Endurance | **Livré le 26/11** (report automatique choisi par David) : `combat.physiqueTraveller` à la porte des dégâts — END, puis FOR ou DEX selon la fiche, puis la dernière ; inconscient, tué ; incapacitante sur l'END seule ; soins répartis jusqu'aux niveaux sans blessure ; MD recalculés ; santé principale = END + FOR + DEX, recalculée aussi à l'enregistrement (p. 74, 76, 79-81). **Essayé par David le 27/11** |
| 🟢 P1 | Les compétences dans une seule zone de texte ; la fiche HTML non reliée | **Livré le 26/11** : fiche GM-OS sur 328 des 331 clés (72 lignes de compétence, niveaux en texte : vide = non formé) ; moteur de fiches 29, correspondance avec trois absents motivés ; `fiche:valider` 0/0. **27/11, § 280 :** les chiffres des caractéristiques, des MD et des niveaux de compétence ne paraissaient pas sur la fiche HTML (flèches du champ nombre dans des cases de 8 à 20 px) ; règle ajoutée au gabarit, moteur 30, capture refaite, **essayé par David le 27/11**, comme le reste de la ligne |
| 🟢 P1 | Initiative en phrase, portées en double, bestiaire sans santé, catalogue en phrases | **Livré le 26/11** : initiative 2D + MD DEX − 8 (p. 71) ; Zones de Portée des rencontres (p. 80) ; PDV du bestiaire → santé principale ; Ablat, Reflec et ordinateurs en nombres. **Essayé par David le 27/11** |
| 🟢 P0 avant extension | Corpus relu contre le livre | **Fait le 26/11** : 21/21, cinq corrigées (critiques des véhicules et cumul des vaisseaux, greffe inventée, autres caractéristiques de la feuille, coût de Suggestion), seize conformes ; bestiaire, armes et tables relus en image |
| 🟢 P1 — recette | Campagne complète pour éprouver le pilote réel | **Préparée le 27/11, § 279** : La Part des absents, un `.gmos`, douze séances et dix ateliers, trois héros nouveaux pour les joueurs autorisés, trois profils d'essai ; 121 contrôles ciblés passent, structure et médias contrôlés, 40 empreintes du ZIP vérifiées. **Testée par David le 27/11** (« la campagne de test aussi est testée »). Les procédures sans module Traveller restent manuelles |
| 🟢 P1 — TRV-A1 | Préparation des jets demandés sur tablette | **Livré le 27/11** (§ 282, [spécification](2026-11-27-traveller-jets-demandes-et-degats.md)) : la demande transporte difficulté, Coup de pouce/sort, durée, actions simultanées, chaîne et autres MD (`demandeDeJet.ts`, relue bornée par `lireLeChoixDeTraveller`) ; la tablette s'ouvre dessus, le joueur peut encore la changer (décision du 11/11). Essais : `demandeDeJet.test.ts`, `PanneauDeJet.demande.test.tsx`. **Essayé par David le 27/11** (« passe TRV-A1 à TRV-A5 en vert ») |
| 🟢 P1 — TRV-A2 | Les dégâts d'une attaque dans Combat-OS | **Livré le 27/11** (§ 282) : carte « Dégâts » (`DegatsDeTraveller.tsx`, calcul `degatsDeTraveller.ts`) — dés de l'arme (fiche, sinon catalogue, qui donne les traits) + Effet + MD de FOR en mêlée + rafale (Auto), − meilleure armure de la cible moins l'AP, minimum 1 sur Effet 6+, ×10 en DD (p. 74-76, relu au livre) ; appliquée par la porte du § 278 (Incapacitante sur l'END). Trois entrées (décisions de David du 27/11) : « Attaquer » sur un PNJ dans Combat-OS, sous le test d'attaque d'un Voyageur chez le meneur (cible au choix), et l'attaque d'un animal (2D + Mêlée (naturelles), p. 81). Munitions non décomptées (TRV-A6) ; auto complet, Explosion, Rayonnement rappelés. Essais : 3 fichiers, 40 cas ; e2e et capture `jeu-traveller-degats.jpg`. **Essayé par David le 27/11** (« passe TRV-A1 à TRV-A5 en vert ») |
| 🟢 P2 — TRV-A3 | Valeurs dérivées après une modification de fiche sur tablette | **Livré le 27/11** (§ 283, [spécification](2026-11-27-traveller-fiche-initiative-psi-rads.md)) : une seule aide, `ficheDeTravellerAlignee`, appelée par tous les écrivains de la fiche — l'éditeur et la porte des dégâts (déjà), la **tablette** (`sessionActions`), la **fiche HTML** chez le meneur (`appliquerLeRapprochement`) et les **jauges de la carte** (`ecrireLaFicheDuCombattant`) : MD, total physique, maxima relevés ; un blessé garde ses maxima. Essais : `physiqueDeTraveller.test.ts`, `sessionActions.test.ts`. **Essayé par David le 27/11** (« passe TRV-A1 à TRV-A5 en vert ») |
| 🟢 P2 — TRV-A4 | Initiative par DEX ou INT et Tactique de camp | **Livré le 27/11** (§ 283) : « Jet système » fait 2D + le meilleur MD entre DEX et INT contre 8, l'Effet est l'Initiative (p. 71) ; carte « Initiative de Traveller » : Effet de Tactique par camp, **embuscade** ±6 retirée au round 2 avec l'ordre refait (décision de David : « Tactique + embuscade ») ; détail au journal. « Forces opposées » non prévu. Essais : `initiativeDeTraveller.test.ts`, `PreparationDInitiativeTraveller.test.tsx` ; capture `jeu-traveller-initiative.jpg`. **Essayé par David le 27/11** (« passe TRV-A1 à TRV-A5 en vert ») |
| 🟢 P2 — TRV-A5 | Jauges PSI et Rads | **Livré le 27/11** (§ 283), **pilote 2.1.0 à réimporter avec « Remplacer »** : PSI sur la « PSI sans dépense » (`psi_max`, relevée par l'alignement ; MD sur la PSI actuelle, p. 224-225) ; Rads en **dose cumulée** (`combat.radiationsTraveller`) avec conséquence et prochain seuil, et geste **Exposition** — dégâts immédiats lancés et appliqués, END permanente retirée au franchissement d'un seuil (p. 78 ; décisions de David : « Dose + geste Exposition », « Oui, pilote 2.1.0 »). Essais : `radiationsDeTraveller.test.ts`, `DoseDeRadiations.test.tsx`, `verifier_pilote.mjs` (zéro constat) ; capture `jeu-traveller-radiations.jpg`. **Essayé par David le 27/11** (« passe TRV-A1 à TRV-A5 en vert ») |
| 🟢 P3 — TRV-A6 | Dépenses et durées assistées | **Livré le 27/11** (§ 284, [spécification](2026-11-27-traveller-depenses-et-durees.md)), **pilote 2.2.0 à réimporter avec « Remplacer »** ; décisions de David : « Les cinq », « Écrire « 26/30 » », « Heures saisies », « Oui, pilote 2.2.0 ». **Munitions** : ligne sous l'attaque, réussie ou manquée — simple 1, rafale Auto, auto complet 3 × Auto (p. 76) — et Recharger (p. 74), le champ s'écrivant « 26/30 » (`MunitionsDeTraveller.tsx`, `depensesDeTraveller.ts`) ; **pouvoirs PSI** : carte « Pouvoir psionique » au panneau de jet, table des 27 pouvoirs relue au livre (p. 225-229), portée allongée ×2/×4, coût sur réussite, 1 sur échec, excédent en dégâts, refus à 0 PSI ; **récupération** : heures saisies, un point par heure après trois (p. 224) ; **neutralisation** : état « Neutralisé » posé par `applyDamage` pour dégâts − END rounds, dégâts incapacitants retenus (`degats_incapacitants`) et rendus par « Une heure de repos » (p. 76) ; **réveil** : 2D + MD END ≥ 8, MD+1 par échec (p. 80). Carte `RessourcesDeTraveller.tsx` sur la carte de combat ; une ligne au journal par geste. En chemin : l'écrivain du panneau de jet de l'éditeur réaligne désormais la fiche (oubli de TRV-A3). Essais : 5 fichiers neufs, `verifier_pilote.mjs` sans constat ; e2e, captures `jeu-traveller-ressources.jpg` et `jeu-traveller-degats.jpg`. **Essayé par David le 27/11** (« ok tout est bon ») |
| 🟢 P2 — TRV-M1 | Module « Vaisseau et sauts » | **Livré le 27/11** (§ 285, [spécification](2026-11-27-traveller-vaisseau-et-sauts.md)), **pilote 2.3.0 à réimporter avec « Remplacer »** ; décisions de David : « Saut + carburant + maintenance », « Module du jeu », « Effet saisi », « Calcule et note », dessin Stitch « Les deux, sans les ajouts ». Moteur `outils/traveller/vaisseau/` : les **21 vaisseaux communs** relevés au livre (p. 186-220, contrôlés en image), postes et salaires, saut (refus du livre, chaîne Astrogation → Ingénieur et ses MD, carburant, 148 + 6D h, saut dysfonctionnel), ravitaillement, période de maintenance (coûts, omise, Maintenance défaillante) ; pupitre à trois colonnes et vue de l'équipage en lecture seule (`VuesVaisseauTraveller.tsx`). Essais : `electron/modulesDuJeu/travellerVaisseau.test.ts`, `VuesVaisseauTraveller.test.tsx` ; e2e, capture `jeu-traveller-vaisseau.jpg`. Hors champ : Énergie détaillée, combat (TRV-M3), trésorerie (TRV-M2). **Essayé par David le 28/11** (« ok tout est bon ») |
| 🟢 P2 — TRV-M2 | Module « Commerce et exploitation » | **Livré le 28/11** (§ 286, [spécification](2026-11-28-traveller-commerce-et-exploitation.md)), **dans le module du vaisseau — pilote 2.3.0 inchangé, rien à réimporter** ; décisions de David : « Tout le chapitre », « Même module », « Débit automatique », « Profil UWP décodé », dessin Stitch « Oui, style TRV-M1 ». Onglet **Commerce** du pupitre : monde noté par son profil (codes commerciaux p. 257), amarrage, **caisse du bord** (période de maintenance débitée une fois, carburant compris), passagers (trafic p. 235, cabines et cryocapsules), fret et courrier (p. 236-237, payés à la livraison, retard), commerce spéculatif et marché noir (35 marchandises relues en image, Prix modifiés, courtier local, intermédiaire traître) ; la tablette voit caisse et soute. État en version 2, migration de la version 1. Essais : `electron/modulesDuJeu/travellerCommerce.test.ts`, `VuesVaisseauTraveller.test.tsx` ; e2e, capture `jeu-traveller-commerce.jpg`. Hors champ : illégalité locale (Niveau de loi), peines, Exotiques, passagers mémorables. **Essayé par David le 28/11** (« ok tout est bon ») |
| 🟢 P3 — TRV-M3 | Module « Combat spatial et abordages » | **Livré le 28/11** (§ 287, [spécification](2026-11-28-traveller-combat-spatial.md)), **dans le module du vaisseau — pilote 2.3.0 inchangé, rien à réimporter** ; décisions de David : « Tout sauf le rapproché », « Même module, onglet Combat », « Vaisseaux du livre, armés à la main », « Voyageurs : Effet saisi ; adversaires : tirés », dessin Stitch « Oui, deux corrections ». Onglet **Combat** : armes montées (table p. 163, une tourelle par 100 t ; armes et NT des 21 vaisseaux du livre relevés), adversaires du livre, Initiative (p. 161), phases, Zones de Portée et Poussée, attaques (Effet saisi ou tiré, évitement, sable), coups critiques et dégâts soutenus appliqués au vaisseau (p. 164-165), salves de missiles et contre-mesures (p. 167-168), réparation rapide et surcharges (p. 166), abordage (p. 170). État en version 3, migrations. Essais : `electron/modulesDuJeu/travellerCombat.test.ts`, `VuesVaisseauTraveller.test.tsx` ; e2e, capture `jeu-traveller-combat.jpg`. Hors champ : combat rapproché à 6 s (rappelé), *Garde Haute*, capteurs, échelle terrestre. **Essayé par David le 28/11** (« ok tout est bon ») |
| 🟢 P3 — TRV-M4 | Module « Atlas des mondes » | **Livré le 28/11** (§ 288, [spécification](2026-11-28-traveller-atlas-des-mondes.md)), **dans le module du vaisseau — pilote 2.3.0 inchangé, rien à réimporter** ; décisions de David : « Carte + génération complète », « Même module, onglet Atlas », « Proposition à valider », « Monde par monde », dessin Stitch « B, hexagones jointifs ». Onglet **Atlas** : carte du sous-secteur (8 × 10, numérotation du livre), génération jet par jet selon le livre (p. 242-256 ; NT, culture et routes lues en image), proposition gardée, relancée ou effacée, provenance de chaque monde, mondes de la campagne notés à la main, voies tracées et routes commerciales calculées (p. 244-245), escale et destination prises sur la carte (parsecs au commerce et au saut), mondes connus sur la tablette. État en version 4, migration. Essais : `electron/modulesDuJeu/travellerAtlas.test.ts`, `VuesVaisseauTraveller.test.tsx` ; e2e, capture `jeu-traveller-atlas.jpg`. Hors champ : secteur entier, autres planètes, étoiles. **Essayé par David le 28/11** (« ok tout est bon ») |
| 🟢 P3 — TRV-M5 | *Garde Haute* : armes lourdes, flottes et escadrons | **Livré le 28/11** (§ 289, [spécification](2026-11-28-traveller-garde-haute.md)), **dans le module du vaisseau — pilote 2.3.0 inchangé, rien à réimporter** ; décisions de David : « Armes + flottes + escadrons », « Onglet Flotte en plus », « Calculée depuis la saisie », « Relire les fiches du lot », moral « MD calculé, tu tranches », dessin Stitch « A + fiche dépliée de B ». **Onglet Combat** : 63 armes (tourelles, barbettes, baies des trois tailles, spinales avec facteur, batteries, écrans), montures en Points d'emport, AP, mésons, multiplicateurs, MD des baies et spinales, Frappe et Bombardement orbital, ions ; 26 munitions (temps de vol par Poussée, attrition, ogives multiples, torpilles, anti-radiation) ; batteries, répulseurs et écrans en réaction ; critiques des grands vaisseaux ; escadrons de chasseurs adverses (*Garde Haute* p. 26-41, 100-101). **Onglet Flotte** : deux flottes, ligne, escadrons et réserve, vaisseau amiral ; fiche de vaisseau de flotte calculée et corrigeable (exemple du *Panthère* retrouvé) ; Initiative de flotte, manœuvre et Poussée cumulée, lancement des chasseurs, tirs sans jet et Efficacité des attaques (exemple des 50 petites baies), spinale au jet, salves et Défense de salve, écrans, sable, ions, radiations, critiques de flotte, réparations, Moral (le meneur fixe la Compétence : le livre ne chiffre pas l'effet), rupture, dispersion, récupération (p. 103-122). État en version 5, migration ; une seule commande `flotte` pour ses gestes (contrat : 64 commandes au plus). Corpus : cinq fiches *Garde Haute* relues (relu 5/20). Essais : `travellerGardeHaute.test.ts`, `travellerFlottes.test.ts`, `VuesVaisseauTraveller.test.tsx` ; e2e, capture `jeu-traveller-flotte.jpg`. Hors champ : conception des vaisseaux, technologie exotique, Schéma des manœuvres, conteneurs autres que le sable, personnalisations (Haut rendement). **Essayé par David le 28/11** (« ok tout est bon ») |

**Revue des améliorations du 27/11/2026** — David : « peux-tu voir les améliorations à faire
dans Traveller ? Est-ce qu'il y a des modules externes possibles ? », puis demande leur report
dans cette synthèse. **Six améliorations du socle et quatre modules candidats**, non réalisés ;
les propositions ne valent ni spécification approuvée ni validation par David. Le socle livré
le 26/11 et les résultats de recette préparée restent distincts de ces travaux futurs.

**Ordre conseillé, à choisir avec David :** TRV-A1 (tablettes), TRV-A2 (combat personnel),
TRV-A3 à A5 (cohérence des fiches et initiative), puis TRV-M1 (vaisseau/sauts), TRV-M2 (commerce)
et TRV-M3 (combat spatial). TRV-A6 et TRV-M4 selon l'usage de la campagne. Avant le code,
spécifier le lot retenu et confirmer que GM-OS est fermé.

**Ancres de la revue :**
[préparation et demande de jet](../../src/modules/session/components/fields/PanneauDeJet.tsx),
[format de la demande](../../src/modules/dice/demandeDeJet.ts),
[recalcul de la fiche](../../src/modules/combat/logic/physiqueDeTraveller.ts),
[enregistrement chez le MJ](../../src/modules/session/hooks/useCharacterEditor.ts),
[construction du pilote](../../outils/traveller/finir_traveller.py),
[limites du pilote dans le manuel](../User%20Guides/54-Jeu-Traveller.md),
[catalogue des sept modules existants](../../src/modules/modulesDuJeu/catalogue.ts) et
[contrat des modules](../Architecture/Contrat-des-modules-du-jeu.md).
Aucun module compatible Traveller dans le catalogue au 27/11. Le cadre commun fournit hôte,
droits, sauvegarde et transport ; chaque nouveau module demande son moteur et ses vues, avec
un raccord explicite pour écrire sur une fiche ou lancer un jet.

**Sujets à auditer :** reproduire TRV-A1 et A3 en Electron/Hub ; éprouver un échange complet de
combat et les limites de TRV-A2 ; vérifier les jauges PSI/Rads et le choix d'initiative.
Les 121 contrôles ciblés de la livraison ne valident pas ces fonctions futures ; les 62 cas
humains de la campagne restent NON TESTÉS. Le combat spatial, le commerce et le saut restent
des procédures manuelles appuyées sur le corpus relu.

**Cas témoin :** Kathya (DEX 10, Furtivité 0) lance 2D + 1, Erik (DEX 6, Furtivité 2) 2D + 2, Morn
(DEX 12, sans Furtivité) 2D − 1 (p. 59) ; 4 et 3 avec MD+3 contre 8 font 10, Effet 2 (p. 61). Un
coup de 10 sur END 7, FOR 6, DEX 8 laisse END 0, FOR 3 (MD −1).

## Vampire La Mascarade V5

🟢 **12/12/2026 — portées du pilote 2.3.0 (registre § 349, [chantier de l’échelle des cartes et des portées](2026-12-12-echelle-des-cartes-et-portees.md), T21) : livré, réimporté par David le 12/12, essai validé par David le 20/12/2026.** Mesure selon la portée de l’arme ; la fiche n’a pas de champ de portée des armes : la portée se tape au pupitre (la Forge l’avertit). Source : p. 298–299 (tir). Fichier `Export Dirvers/corriges/Vampire-2.3.0.gmos-driver`, réimporté avec « Remplacer » le 12/12 ; seul le bloc `tactical` et la version changent (contrôlé par `outils/portees/finir_les_portees.mjs` et `outils/portees/portees.test.ts`). Décrit dans la [page du jeu](../User%20Guides/54-Jeu-Vampire.md).

**Préparation documentaire — 16/11/2026, registre § 257.** David : « j'ai commencé la forge du drivers Vampire »,
puis demande l'index et la table des matières depuis `docs/Reference/Vampire/`.
Aucun export `.gmos-driver` Vampire n'est présent dans le dépôt à cette livraison ; version et identifiant non relevés.

**Quatre ateliers GM-OS Studio — 17/11/2026, registre § 258.** David annonce le corpus forgé :
24 fiches de règles et une fiche de voix présentes, conservées intactes. [Bilan et aperçus](2026-11-17-vampire-studio.md).
Fichiers livrés et contrôles locaux distingués du raccord applicatif et de l'essai de David.

**Pilote 2.0.0 — 17/11/2026, registre § 259.** David : « /finir-un-pilote Vampire », puis « l'ordre
me convient et gm-os est fermé ». Export `Export Dirvers/Vampire_driver_gmos_1794902541894.gmos-driver`
(1.0.0, `custom-1794902116143`) ; pilote `Export Dirvers/corriges/Vampire-2.0.0.gmos-driver`
(`outils/vampire/finir_vampire.mjs`), à réimporter avec **Remplacer**. Livre : `docs/systems/vampire/livres.json`,
page du PDF = imprimée + 4 (mesuré le 17/11). Contrôle : `node outils/vampire/verifier_pilote.mjs` (zéro constat,
jets du livre). Manuel : [54-Jeu-Vampire](../User%20Guides/54-Jeu-Vampire.md), sept captures relues.

**Pilote 2.1.0 — dégâts case par case — 17/11/2026, registre § 261.** David : « commence les
améliorations pour Vampire ». `Export Dirvers/corriges/Vampire-2.1.0.gmos-driver`, mêmes identifiants, à
réimporter avec **Remplacer**. Livre p. 122-127, 216-219. Code : `dice/systemes/degatsDeVampire.ts` (pur),
`combat/logic/pistesDeVampire.ts` (porte des dégâts du panneau de santé et du pupitre de Combat-OS),
`jet.vampire.degats`, `groupes`, `puissance`, `recuperationDeVolonte`. Contrôle : `node outils/vampire/verifier_pilote.mjs`
(zéro constat ; l'officier de police p. 126-127, conversion, Volonté, Affaiblissement au jet, cases de la fiche).
Captures : huit, dont `jeu-vampire-affaibli.jpg`, produites par l'e2e (coup porté par la vraie porte des dégâts) et relues.

**Pilote 2.2.0 — bestiaire et équipement relus contre le livre — 17/11/2026, registre § 262.** David : « tu peux
vérifier le drivers Vampire avec le livre, vérifier l'équipement et le bestiaire ? », puis « gm-os est fermé ».
Source : son export de 23 h 02 (2.1.0 + catalogue et bestiaire forgés). Pages 303-304 et 370-381 **lues en image**.
`Export Dirvers/corriges/Vampire-2.2.0.gmos-driver` ; `outils/vampire/bestiaire_et_catalogue.mjs` ; contrôle
`node outils/vampire/verifier_pilote.mjs` (zéro constat ; lieutenant 6/6, Armes à feu 5 dés, Harpie 8 dés, chiffres
forgés inchangés). Code : `santeDeCombatVampire` (`useCombatStore.ts`), repli de capacité de `pistesDeVampire.ts`,
contrôle `bestiaire.colonnes` de la Forge (tous les jeux). Capture `jeu-vampire-bestiaire.jpg` ; e2e : deux
lieutenants posés depuis l'onglet « Livre » entrent à 6/6, trois aggravés font « XXX ».

**Essai de David — 18/11/2026.** David, après réimport du 2.2.0 : « j'ai fait les tests de vampire marque comme fait ».
Toutes les lignes passent au 🟢. Les trois points ouverts (armure p. 304, blessures incapacitantes p. 303,
assertion VAM-A01 de la recette) sont des améliorations hors du périmètre livré, rangées aux sujets à auditer.

| Priorité / état | Amélioration | Réalisation |
| --- | --- | --- |
| 🟢 P0 | Le jet : attribut + compétence en seuil par dé, réserve à zéro — **aucun dé lancé**, trois réussites exigées, sans avertissement | **Livré le 17/11, essayé par David le 18/11** : `jet.vampire` (`systemes/vampire.ts`, 24 essais sur les exemples p. 118-121, 205-208) ; un d10 par point, 6+ réussit, chaque paire de 10 vaut quatre ; difficulté du tableau p. 119 ; spécialité +1 dé, dés du conteur, jamais moins d'un dé ; le contrôle de la Forge signale la forme forgée |
| 🟢 P0 | Les dés de Soif | **Livré le 17/11** : la Soif remplace autant de dés ordinaires (p. 205) ; triomphe brutal, échec bestial — jamais sur une victoire —, échec total, victoire à la Pyrrhus dite ; Compulsion tirée au tableau (p. 208) ; jet de jauge sans Soif, reconnu quand la Volonté ou l'Humanité est retenue |
| 🟢 P1 | La Volonté et le test d'Exaltation | **Livré le 17/11** : un point de Volonté relance jusqu'à trois dés ordinaires choisis, une fois ; depuis le 2.1.0, la dépense coche un « / » non divisé sur la jauge, et un « X » si elle est pleine (p. 122, 126) ; test d'Exaltation à un ou deux dés, la Soif monte sur un échec, frénésie difficulté 4 si raté à 5 (p. 211, 220) |
| 🟢 P1 | La fiche : « Puissance, Finesse, Résistance… », « Compétence 1 à 27 » | **Livré le 17/11** : 9 attributs et 27 compétences du livre (p. 152-171), spécialités au menu (« Mêlée — Couteaux »), six disciplines nommées, avantages, Sang, croyances, profil ; Santé = Vigueur + 3 et Volonté = Résolution + Sang-froid en maxima (p. 119) ; initiative Sang-froid + Vigilance (p. 300) |
| 🟢 P1 | La fiche HTML reliée | **Livré le 17/11** : `vampire-v5-fr` au moteur 27 (`outils/vampire/integrer_au_moteur.mjs`), correspondance de 135 champs et 22 absents motivés, aller-retour vérifié ; validateur 0/0. **2.1.0** : 137 champs, les vingt cases de dégâts reliées (`marquesDeVampire`), seules les deux capacités restent absentes |
| 🟢 P1 | Le corpus | **Relu 24/24 le 17/11** contre le livre : 21 fiches corrigées (échelle des difficultés décalée, « approches » Puissance/Finesse/Résistance inventées, tableaux des armes et armures, Vraie Foi, lien de sang, diablerie, projets…), 3 conformes ; affirmations introuvables retirées |
| 🟢 P2 | Dégâts superficiels et aggravés case par case | **Livré le 17/11 (2.1.0, § 261), essayé par David le 18/11** : types de coup « Superficiels » (divisés par deux, arrondi au supérieur), « Aggravés », « Superficiels non divisés », « Volonté — … » au panneau de santé et au pupitre ; jauge pleine = **Affaibli**, −2 dés aux groupements physiques ou sociaux et mentaux, case cochée d'office et réglable ; chaque niveau de plus change un « / » en « X » ; pleine de « X » = torpeur (p. 126-127). La Santé et la Volonté comptent les cases sans « X ». « Régénérer » (test d'Exaltation, Puissance du sang, p. 216-218) et « Début de partie : Volonté » (p. 127). 16 + 6 + 5 + 1 essais, e2e de bout en bout. *Hors périmètre, aux sujets à auditer* : les blessures incapacitantes (p. 303) |
| 🟢 P0 | Naissance des cases de Santé — VAM-A01 | **Corrigé par le pilote 2.1.0 le 17/11 (§ 261), essayé par David le 18/11** : `defaultHealthType: 'hp'` ; un personnage Vigueur 3 naît à 6/6 par `naissanceDansLeJeu` (vérifié sur les deux pilotes : 2.0.0 cinq cases génériques, 2.1.0 Santé 6/6). L'assertion de la recette compte encore `data.boxes` : à réécrire sur `data.max` par son auteur. *Constat d'origine* — **Constaté le 17/11, non corrigé (§ 260 et registre § 1 bis)** : `defaultHealthType=boxes`, sans `casesDeSante`, donne cinq cases génériques par `naissanceDansLeJeu` → `HealthInterpreter.createDefault`, alors que CORPS (Vigueur 3) en attend six. L'assertion de conformité échoue réellement ; l'archive conserve le résultat natif et le cas COR-02 expose l'écart |
| 🟢 P1 | Bestiaire du livre | **Livré le 17/11 (2.2.0, § 262), essayé par David le 18/11** : les 23 créatures forgées étaient **conformes au livre** (p. 370-377, vérifiées une par une en image) mais **injouables** — aucune colonne ne remplissait de champ : fiche vide, 10/10 par défaut au combat (lieutenant : 6 au livre), dégâts « / » et « X » inactifs, et le contrôle de la Forge se taisait. Désormais : chaque colonne remplit un champ ; mortels et animaux en **groupements nommés** (section « Antagoniste simplifié » : Physique, Social, Mental puis exceptionnels, lancés seuls, cachés chez un joueur) ; vampires et créatures en attributs, compétences, disciplines, Humanité, Puissance du sang ; Santé et Volonté du livre ; catégories et pages ; règle des créatures d'épouvante et sang de loup-garou (p. 376). La Santé d'entrée lit la fiche quand la Vigueur manque. La Forge avertit, pour tous les jeux, un bestiaire qui ne donne pas la santé. **Suite du 17/11** (David : « je ne sais pas lancer de jet à partir de la fiche d'un lieutenant ») : la fiche d'un combattant n'avait aucun panneau de jet ; « **Lancer un test pour …** » y est ajouté pour les adversaires Vampire (`JetDuCombattant.tsx`), écrit par `ecrireLaFicheDuCombattant` ; le nom d'un groupement ou d'une discipline n'est plus rappelé comme « spécialité ». Essai (2) et e2e : « Armes à feu » seul, cinq dés ; essayé par David le 18/11 |
| 🟢 P1 | Catalogue d'équipement | **Livré le 17/11 (2.2.0, § 262)** : les 9 armes et 4 armures forgées, **conformes** à la table p. 304 (page des armes corrigée : 303 → 304), plus le chapitre « Matériel » p. 378-381 — 17 objets (armes dissimulées et incendiaires, Souffle-du-Dragon, Raufoss, Hafla DM34, lance-flammes, Molotov, fusil à filet, lance-pieu, chaoscope, XScope, sac pare-soleil, 5 objets surnaturels). *Hors périmètre, aux sujets à auditer* : l'armure qui agit seule au combat (p. 304) |
| 🟢 P2 | Corpus : seconde relecture, pages en image | **17/11 (§ 262)** : l'encadré « Antagonistes simplifiés » (p. 370), **retiré à tort** le matin comme introuvable, est rétabli ; dépenses des antagonistes (p. 375), créatures d'épouvante et sang de loup-garou (p. 376), tableau du matériel (p. 378-381) ajoutés à `bestiaire-et-adversaires.md` et `equipement-et-materiel.md` |
| 🟢 P2 | L'armure et les blessures incapacitantes au coup | **Livré le 06/12 (registre § 329), essayé par David le 07/12** — audit des sujets laissés le 18/11, décisions de David : « Partage automatique », « Proposer le jet ». « Appliquer à [cible] » : sur un coup aggravé, case « Lame ou balle » et armure de la cible, préremplie avec la plus forte protection du catalogue rangée dans son Sac à dos (`armureDeVampirePortee`, `sacDuCombattant`) ; chaque point change un aggravé en superficiel divisé par deux, envoyé à la porte en second (`partagerParLArmure`, p. 304). Un coup qui tombe sur une Santé déjà pleine propose « Blessure incapacitante : 1d10 + N » et dit la ligne du tableau (`encaisserEnParts`, `direLaBlessureIncapacitante`, p. 303, exemple d'Éric) ; le meneur applique l'effet. Pilote inchangé (2.2.0). Douze essais neufs : six du moteur, deux de l’armure portée, quatre de l’écran ; scène e2e et deux captures du manuel le 07/12 ; essayé le 07/12 : un PJ en kevlar touché par une balle, puis un coup sur une Santé pleine |
| 🟢 P1 | Campagne de recette complète | **Préparée le 17/11 (§ 260)** : [Le registre des absents — lot ZIP](../../output/campagnes-tests/vampire/Vampire-Le-registre-des-absents-Recette.zip), un seul `.gmos`, 12 séances, 6 ateliers hors fiction, 3 nouveaux PJ + 3 de recette pour les joueurs autorisés, 11 PNJ, 33 médias, 53 cas tous NON TESTÉ. Contrôles ciblés : **104 réussites, un échec Santé VAM-A01 conservé** ; **régénéré le 16/12 avec le pilote 2.3.0 : 121 contrôles sur 121** (registre § 356), ancien lot conservé à part. Structure et injection/restauration en mémoire vérifiées ; import Electron, rechargement réel, Hub, matériel et recette humaine : **faits par David le 18/11** (« j'ai fait les tests de vampire marque comme fait ») ; les résultats cas par cas ne sont pas reportés dans `resultats.csv`, encore « NON TESTÉ ». [Livraison et limites](2026-11-17-campagne-recette-vampire.md) |

**Sujets à auditer** : la frénésie, le Coup de sang, les Flétrissures, le Remords se jouent à la table, sans outil (les blessures incapacitantes ont leur jet depuis le 06/12) ; un PNJ mortel « incapacité » dès l'Affaiblissement reste au jugement du conteur (p. 126) ;
le pilote ne déclare pas les compétences de chaque attribut pour une opposition, ni les armes de la fiche HTML (absentes du gabarit) ;
la recette automatique (`outils/campagnes-de-recette/vampire*.mjs`, `vampire.test.ts`) gardait l'assertion VAM-A01 en échec attendu sur `data.boxes`. **16/12 (registre § 356)** : lot régénéré avec le pilote 2.3.0, 121 contrôles sur 121, VAM-A01 réussit ; les cas du corps du cahier sont réécrits (Santé en points, dégâts case par case) et restent NON TESTÉS. La Forge avertit que la fiche 2.3.0 ne dit pas où sont les armes (`tactical.armes`) : portée tapée à chaque tir.

| Priorité / état | Sujet | État et prochaine étape |
| --- | --- | --- |
| 🟢 P1 | Préparation du pilote commencé dans la Forge | **Documents livrés** : [sommaire plat, 174 entrées](../../docs/systems/vampire/index/Vampire_La_Mascarade_V5_table_des_matieres_flat.md) et [index plat, 552 entrées](../../docs/systems/vampire/index/Vampire_La_Mascarade_V5_index_flat.md), depuis les PDF dédiés (p. imprimées 4–5 et 424–427). Six pages relues visuellement, trois colonnes par page, pages et plages conservées. Forge poursuivie par David, pilote fini (§ 259-262) ; essayé par David le 18/11 |
| 🟢 P1 | Thème d'interface | **Livré le 17/11** : ivoire/bordeaux et cadre sombre, 3 ornements, matière et 15 icônes ; validateur 0 erreur / 0 avertissement, contrastes sur matière acceptés. Aperçu local hors GM-OS relu ; activation et jugement de David dans son pilote : essayé par David le 18/11 |
| 🟢 P1 | Bannière d'en-tête | **Livrée le 17/11** : `Vampire Band.jpg`, 2400 × 600, 129 015 octets ; génération native, agrandissement de 10,5 % autorisé par David ; cadrages à 54 px vérifiés. essayé par David le 18/11 |
| 🟢 P1 | Fiche HTML fidèle aux deux pages | **Livrée le 17/11** : 455 zones, 181 clés, modèle `vampire-v5-fr`, Santé/Volonté vide → / → X → vide selon le choix de David ; sauvegarde, JSON, zoom et impression contrôlés. Import réel et cycles dans un moteur jetable réussis. **0 erreur, 2 avertissements** : modèle neuf non intégré, correspondance absente ; raccord aux jets, à la santé et au combat fait par les pilotes 2.0.0 à 2.2.0 ; essayé par David le 18/11 |
| 🟢 P2 | Identité des images | **Livrée le 17/11** : STYLE/AVOID en anglais (35/13 mots), photographie nocturne noir/bordeaux/bleu ; 4 références copiées des p. 45, 50, 66 et 68. Bloc et images à choisir dans le pilote ; essayé par David le 18/11 |

Les différences des sources sont conservées : « Puissance » p. 268 au sommaire, p. 269 à l'index ;
« Travail d’équipe » p. 222 et « Excunt » p. 296 dans l'index, sans correction conjecturale.
*17/11 : le pilote a été examiné et fini, le corpus relu en entier (24/24, `inventaire-des-mecaniques.md` compris) — voir le bloc « Pilote 2.0.0 » ci-dessus.*

## Warhammer

🟢 **31/12/2026 — pilote 2.0.0 (registre § 386) : livré, essai validé par David le jour même.** David : « oui, construis le
pilote 2.0.0 et relie la fiche », puis « les essais sont bons ». `Export Dirvers/corriges/Warhammer-2.0.0.gmos-driver`, construit par
`outils/warhammer/finir_warhammer.mjs` depuis l'export `Warhammer_driver_gmos_1798675884019`, même
identifiant, à réimporter avec **Remplacer**. 

🟢 **31/12/2026 — pilote 2.1.0 (registre § 389) : la Corruption, les prières et la magie, essayées par David le 01/01/2027 avec la 2.2.0.**
Remplacée le lendemain par la 2.2.0.

🟢 **01/01/2027 — pilote 2.2.0 (registre § 389, T15) : le catalogue des Sorts et des prières, essayé par David le jour même.** David : « les essais sont bons, mets à jour le registre ».
`Export Dirvers/corriges/Warhammer-2.2.0.gmos-driver`, même identifiant, à réimporter avec **Remplacer** ; la fiche garde tout.

**Référence :** [manuel](../User%20Guides/54-Jeu-Warhammer.md), [guide des joueurs](../Player%20Guides/10-Jeu-Warhammer.md),
[spécification](2026-12-30-warhammer-jet-et-combat.md), [celle du second chantier](2026-12-31-warhammer-magie-prieres-corruption.md) ; registre § 386, § 387 et § 389. *Livre de base*, PDF = imprimée + 2.

| État | Amélioration | Détail |
| --- | --- | --- |
| 🟢 P0 | Le Test et ses Degrés de Réussite | **Livré le 31/12** : `jet.warhammer` ; la Caractéristique s'ajoute aux Augmentations, sept difficultés, Avantage, Soutien (p. 118, 149-155). Le pilote forgé ne lançait rien. Essayé par David le 31/12 |
| 🟢 P1 | Le Test opposé et le coup | **Livré** : zone au dé inversé, Dégâts, armure de la zone, Blessure critique et Oups !, « Porter le coup » (p. 159-174). Essayé par David le 31/12 |
| 🟢 P1 | Les Atouts et Défauts d'arme | **Livré** : dix comptés, les autres rappelés (p. 296-299). Essayé par David le 31/12 |
| 🟢 P1 | L'Avantage, les États, la fin du Round | **Livré** : sur la carte de Combat-OS (p. 164-169). Essayé par David le 31/12 |
| 🟢 P1 | Chance, Destin, Détermination, Résilience | **Livré** : au poste et sur la tablette (p. 170-172). Essayé par David le 31/12 |
| 🟢 P1 | La fiche HTML reliée, les lignes libres, les portées | **Livré le 31/12** : 325 clés sur 393, le reste étant des totaux ; portées de l'arme (p. 297). Essayé par David le 31/12 |
| 🟢 P1 | Soigner ou blesser un PNJ depuis sa carte de Combat-OS | **Trouvé et corrigé le 31/12** (registre § 1 bis) : la carte changeait, sa fiche non, et le coup suivant repartait de l'ancienne valeur. Essayé par David le 31/12 |
| 🟢 P1 | Les prières | **Livré le 31/12** (§ 389, T5 à T7), pilote 2.1.0 : la prière choisie à côté du Test, améliorations par tranche de +2 DR, Points de Péché, Colère des dieux tirée au poste (p. 217-222). Les effets s'appliquent à la main. Essayé par David le 01/01/2027 |
| 🟢 P1 | La magie | **Livré le 31/12** (§ 389, T8 à T11), pilote 2.1.0 : incantation, Focalisation, Contre-sort, Incantations Imparfaites tirées au poste, Projectile magique et Sort de contact jusqu'à « Porter le coup » (p. 234-238). Les autres effets s'appliquent à la main. Essayé par David le 01/01/2027 |
| 🟢 P2 | Le catalogue des Sorts et des prières | **Livré le 01/01/2027** (§ 389, T15), pilote 2.2.0 : 135 Sorts, 19 Bénédictions, 60 Miracles (p. 221-257), errata compris. Un nom choisi remplit sa ligne, au poste, chez un PNJ et sur la tablette. Essayé par David le 01/01/2027 |
| 🟢 P2 | La Corruption et les mutations | **Livré le 31/12** (§ 389, T1 à T4), pilote 2.1.0 : exposition, Test au-dessus du seuil, mutation tirée puis inscrite, « Je te renie ! », Sombre Pacte au poste et sur la tablette (p. 182-185). Les effets d'une mutation s'appliquent à la main. Essayé par David le 01/01/2027 |
| 🟢 P2 | Les adversaires fabriqués naissaient « Petits » | **Corrigé le 01/01/2027** (registre § 1 bis) : l'Atelier laisse à 0 ce qui part de 0, et l'adversaire naît avec toute sa santé. Vaut pour tous les jeux. Les gabarits rangés avant au bestiaire sont à refaire. Essayé par David le 01/01/2027 |
| 🟢 P3 | Combat monté, Empoignade, localisation des créatures non humaines | **Localisation livrée le 31/12** (§ 389, T12), pilote 2.1.0 : quadrupède, oiseau, serpent, araignée (p. 310). **Empoignade livrée le 01/01/2027** (T13, p. 163), au poste. **Combat monté livré le même jour** (T14, p. 163), au poste ; les effets de la Taille se comptent à la main (p. 342). Essayé par David le 01/01/2027 |

**Cas témoin :** dé 23 contre 51, dé adverse 61 contre 40 : DR 5, bras droit, épée 7 + 5 − 3 − 1 = 8 Points de Blessure.

**Recette préparée le 31/12/2026 (registre § 388)** : [Le Pont des quittances](2026-12-31-campagne-recette-warhammer.md), une campagne originale de douze séances, douze ateliers et 67 cas sourcés. **333 tests automatisés réussis**, import et restauration locale en mémoire, projections joueur et médias vérifiés. **Vérifiée dans l'application le 31/12** : 56 des 67 cas joués par `e2e/campagneDeRecetteWarhammer.spec.ts`, tous réussis, import, redémarrage, fiche HTML et tablette simulée compris. DR-05, DR-06, les cas à la main (MAT, LIM) et une vraie tablette : essayés par David le 01/01/2027. Sept cas du cahier corrigés et lot régénéré le même jour (334 tests). Les fichiers de corpus relevés portent encore `relu:false` ; aucune certification nouvelle de leur relecture.

**Recette révisée le 01/01/2027 (registre § 389, T16)** : huit ateliers et 45 cas de plus pour la Corruption, les prières, la magie, les silhouettes, l'Empoignade, le combat monté et le catalogue. **101 des 112 cas joués dans l'application, tous réussis**, avec le pilote 2.2.0 ; le lot du 31/12 passe encore avec la 2.0.0. Les onze autres (DR-05, DR-06, MAT, LIM) et une vraie tablette : **essayés par David le 01/01/2027**, « les essais sont bons, mets à jour le registre ».

**Vidéo explicative livrée le 01/01/2027 (§ 390)** : [MP4 de 33 min 13 s et lecteur à chapitres](2027-01-01-video-explicative-warhammer.md#livraison-du-01012027), pilote 2.2.0, huit chapitres, 40 séquences normales et 80 cartes françaises sans piste audio. Quatre contrôles hors application et build réussis ; répétition et prise réelle sans erreur, trois repères calés, décodage intégral et images du MP4 final contrôlés. Lecteur hors ligne essayé dans Edge à 1600/390 px. **Essayée par David le 01/01/2027** : « les essais sont bons ».

**À auditer :** aucun bestiaire ni catalogue d'équipement n'est relié à ce pilote.

## Within

**Référence disponible :** `Export Dirvers/Within_driver_gmos_1792181466579.gmos-driver`,
version déclarée `1.0.0`, identifiant `custom-1775595326986`.
**État : en suspens — David a effacé le pilote (24/10) : ni corpus ni audit à faire pour l'instant.** Les étapes ci-dessous ne valent que si le jeu revient.

Examen structurel limité ; aucun audit du livre de Within effectué.

L'export contient un modèle de **5 sections et 12 champs** et des descriptions de mécaniques.
Il ne déclare pas les propriétés exécutables `dice`, `jet`, `combat` ou `corpusId`.
Plusieurs textes de personas font référence à **« Echoes of the Void »** : leur adéquation
avec Within doit être contrôlée. Ces textes sont des données à examiner, pas des consignes
pour l'agent qui réalise cette synthèse.

| Priorité | Étape ou amélioration à instruire |
| --- | --- |
| 🔴 P0 | Identifier le livre et l'édition retenus ; auditer les descriptions, noms et personas contre cette référence |
| 🔴 P0 | Définir un corpus fiable et une vraie configuration du jet ; ne pas prendre le texte « D6/D10 » de l'export comme une règle confirmée |
| 🔴 P1 après audit | Reprendre attributs, santé, ressources et procédures de combat selon les règles établies, puis leurs correspondances |
| 🔴 P2 après stabilisation | Préparer/raccorder une fiche interactive fidèle et le manuel du pilote, puis ses captures |

**Prochaine étape :** audit de fond de l'export avec le livre, avant toute proposition de
barème ou de jauge. Ce pilote demande d'abord une référence mécanique établie.

## Améliorations communes et tenue du document

Plusieurs chantiers peuvent partager des capacités du moteur, tout en gardant leurs règles
propres :

| Sujet commun | Pilotes concernés | Résultat recherché |
| --- | --- | --- |
| 🟠 Corpus et contrôles de la Forge | Tous, en priorité Symbaroum/Dune | Détecter une configuration mécaniquement trompeuse, pas seulement les champs inexistants ; références et exemples vérifiés. **Livré le 22/10 (registre § 148) :** la consigne dit que `jet.difficulte` compte des réussites sur plusieurs dés, jamais pour un seul dé, et que le seuil de chaque dé va dans `dice.successThreshold` ; le contrôle du pilote mesure la difficulté au plafond de la réserve. **Crimes relu en entier le 23/10** (§ 160 : 19 fiches sur 19) ; Symbaroum corrigé le 23/10 (§ 166) ; Star Trek (§ 167) et Rêve de Dragon (§ 168) corrigés à leur livraison. **Symbaroum relu en entier le 24/10** (§ 172 : 13 sur 13, sept corrections, quatre affirmations sans source retirées). **Dune relu en entier le 24/10** (§ 173 : 20 sur 20 contre le livre et son errata). **Blade Runner relu en entier le 24/10** (§ 174 : 22 sur 22). **RuneQuest relu en entier le 30/10** (§ 187 : 17 sur 17 contre le livre et son errata), **19 sur 19 le 05/12** avec les deux fiches neuves relues à leur écriture, `combat-spirituel.md` (04/12, § 315) et `entre-les-aventures.md` (05/12, § 320). **Shaan relu en entier le 02/01/2027** (§ 393 : 24 sur 24 contre le livre, l'errata et les Pouvoirs v2.3.1 ; quatre sujets encore à forger). **Degenesis relu en entier le 30/10** (§ 188 : 16 sur 16). **COC relu en entier le 31/10** (§ 193 : 18 sur 18), **complété le04/11 :19 sur19** (§215, santé psychique et cinq capacités, 138 tests de corpus). **Shadowrun : Anarchy relu en entier le 01/11** (§ 197 : 19 sur 19, seize corrigées). **Argyropée relu en entier le 08/11** (§ 237 : 20 sur 20, quinze corrigées, bestiaire et équipement réécrits d'après le livre). **Alien — supplément *Colonial Marines* relu en entier le 02/11** (§ 185 : 18 fiches et l'inventaire, contre l'édition française du carnet ; deux erreurs de chiffres, une soixantaine de noms anglais rétablis). **Alien relu en entier le 14/11** (§ 251 : 27 fiches — livre de base 23 et le guide, *Building Better Worlds* 2, *Cœur de Ténèbre* 1 ; 25 corrigées) : plus aucune fiche `relu: false` hors de l'archive `rules-v1/`. **Alien — *Building Better Worlds* : seize fiches forgées par David le 15/11, relues le même jour** (§ 253 ; toutes corrigées, tables du livre ajoutées). **Compté le 24/10 — fiches encore `relu: false` :** Alien 23 sur 26 (0 depuis le 14/11, et encore 0 après les seize fiches du 15/11), Cthulhu Hack 18 (plus une fiche neuve relue, `bestiaire-et-adversaires.md`, 19/11, § 263), NOC 19, Nephilim 21, Rêve de Dragon 16 sur 21, Star Trek 15 sur 19, Torg 16, corpus 2d20 19, SRD YZE 17, Barbarian 16 ; Within n'a aucun corpus, et son pilote est retiré (David, 24/10 : pas la peine pour l'instant). **Torg relu en entier le 06/12** (§ 324 : 17 sur 17, les quatorze fiches restantes et l’inventaire toutes corrigées ; quatre compétences manquaient à l’inventaire, sept affirmations sans source retirées). **Blade Runner et COC complétés le 06/12** (§ 324) : `bestiaire-et-adversaires.md` (tableau tronqué refait, quatorze profils) et `equipement-et-materiel.md` (armurerie de l’UDR, spinners) de Blade Runner, `equipements-et-objets.md` de COC (malus des protections sur l’Initiative, l’AGI et l’ATC) ; plus aucune fiche `relu: false` dans ces trois corpus. Restent non relus : 2d20 19, Cthulhu Hack 18, Nephilim 21, NOC 18, Rêve de Dragon 16, SRD YZE 17, Star Trek 15, et les 15 fiches des suppléments de Traveller (compté le 06/12, hors archives `rules-v1/` et brouillons). **Vampire, 17/11 (§ 259) :** relu 24/24, vingt et une corrigées. **Delta Green, relu 18/18 le 24/11 (§ 275)** contre le *Manuel de l’Agent* : treize corrigées en profondeur, quatre conformes à une précision ou un ajout près ; la fiche d’équipement réécrite (tableaux en grande partie inventés) ; « Degrés » et « Résolution » resserrées pour tenir dans l’invite. **Socle commun BRP, 21/11 (§ 269) :** relu 17/17 contre le livre 1.05, seize corrigées ; son pilote est abandonné (David ne joue pas au BRP), le corpus sert de socle à la Forge. **Pénombre, 22/11 (§ 270) :** relu 19/19 contre le livre de base, dix-sept corrigées (merveille sans succès en plus, peste non purifiée, six adversaires et non quatre). **Traveller, 26/11 (§ 278) :** relu 21/21 contre le livre v2.2, cinq corrigées (critiques des véhicules, greffe inventée, feuille, coût de Suggestion). **Pendragon, 02/12 (§ 298) :** relu 20/20 contre le Livre du joueur (PDF = imprimée + 4), quatorze modifiées : la crise de passion (un échec la déclenche, il ne donne pas Mélancolie ou Folie), « +20 si Exaltée » et la compétence « Fléau » inventés, Blessure mortelle confondue avec la mort imminente, réduction des bonus de critique présentée comme obligatoire, tables d'équipement complétées (8.1, 10.7, A.2 dites absentes). **Nephilim relu en entier le 08/12** (§ 333 : 21 sur 21 contre le livre et l'errata, 17 corrigées). **Rêve de Dragon relu en entier le 08/12** (§ 334 : 16 sur 16, 13 corrigées). **Cthulhu Hack relu en entier le 09/12** (§ 335 : 18 sur 18, 13 corrigées ; doublon du déclin retiré, § 337). **NOC relu en entier le 09/12** (§ 336 : 18 sur 18, 17 corrigées ; la Cabale contre *Gangs du Karst*). **Star Trek relu en entier le 09/12** (§ 338 : 15 sur 15, toutes corrigées). **Traveller — *Garde Haute* relu en entier le 09/12** (§ 339 : 20 sur 20, les quinze fiches restantes, quatorze modifiées ; portée Lointaine du partage de capteurs, prix du catalogue, cinq « non couvert » démentis, une fiche générée deux fois nettoyée). **Maléfices relu en entier le 09/12** (§ 340 : 16 sur 16, corpus neuf, sept corrigées ; décalage du `livres.json` corrigé, + 1 au lieu de 0). **Livré le 09/12 (§ 341) :** la Forge reprend un JSON qu'Ollama refuse pour « token repeat limit » — relance en flux, coupe à la queue de blancs, fermetures manquantes ajoutées si le JSON se relit (`electron/repriseDuJsonEnFlux.ts`) ; `controlerLePilote` signale un pilote forgé sans `jet` (le pilote de Maléfices en était sorti sans un mot). **2d20 et SRD YZE relus en entier le 13/12** (§ 339 : 19 sur 19 et 17 sur 17, contre les SRD du NAS, `livres.json` créés ; toutes corrigées sauf une fiche YZE conforme ; le YZE relu sur la v1.0 anglaise, les fiches citant une édition française absente). **Compté le 13/12 :** plus aucune fiche `relu: false` dans `docs/systems/`, hors deux brouillons (`argyropee/drafts`, `noc/drafts`) et les archives `rules-v1/`. **Arkeos relu en entier le 17/12** (§ 359 : 20 sur 20, corpus neuf sans pilote, sept corrigées ; dé de Fortune recopié d'une coquille du livre, échelles Danger/Difficulté inversées). **Reste :** rien sur les corpus des jeux |
| 🟢 Modificateurs et contexte du jet | Symbaroum, Alien, puis audits des autres | Distinguer modificateur de seuil, nombre de dés, réussites exigées et meilleur/pire dé. **Avantage tactique livré le 22/10 (§ 155).** **Livré le 22/10 (registre § 149) :** `jet.modificateurDuSeuil`, capacité commune du moteur (tout jeu jeté sous un seuil additionné), avec opposition explicite ; Symbaroum la déclare. Les réussites exigées restent `difficulte` (Dune), le nombre de dés la réserve, meilleur/pire dé « Tirage ». **Rien de commun ne reste (24/10)** : le moteur est livré ; chaque jeu l'emploie dans son propre chantier (Crimes, Symbaroum, Star Trek, Nephilim, Rêve de Dragon et Blade Runner finis ; Dune, NOC et Torg dans leurs sections, Within en suspens) |
| 🟢 Choix du paiement et bilan du jet | Dune, Star Trek | Conserver coût, source, effets immédiats et reliquat, sans double dépense ni perte anticipée. **Livré le 22/10 (registre § 151) :** `paiementAuChoix` (« dont en Menace », depuis la fiche et la tablette) ; l'Impulsion du jet que la réserve pleine ne garde pas reste sur le test (dépenser ou verser). Activé pour Dune (D2) et pour **Star Trek**, audité et fini le 23/10 (§ 167). **Rien de commun ne reste (24/10)** : les dépenses contextualisées et l'Impulsion bonus sont propres à Dune, dans sa section (développées et validées par David le 25/10, § 175) |
| 🟢 Santé et séquelles | Symbaroum, Crimes, Alien, Blade Runner, Cthulhu Hack, NOC | Une valeur courante de référence ; distinguer temporaire/permanent, soins et états propres au jeu. **Livré le 22/10 (registre § 150) :** la fiche naît à sa santé de départ ; la Forge avertit d'une santé sans champ courant (Symbaroum corrigé, Crimes signalé) ; `franchissements` propose la séquelle permanente une fois par passage (NOC). Crimes C2 livré le 22/10 (§ 158 : Potentiel actuel, atteintes, bonne nuit). **Vérifié le 24/10 :** Crimes C6 livré (la carte de combat lit le Physique actuel, `CombatCard` → `physiqueActuel`, § 161) ; Cthulhu Hack fini le 23/10 (§ 164) ; agonie de Symbaroum (§ 166), Stress et blessures de Star Trek (§ 167), blessures et famine de Rêve de Dragon (§ 168). **Rien de commun ne reste** : la stabilisation de Blade Runner est livrée dans sa section le 24/10 (§ 174) **24/11 (§ 273)** : `hp` suit la santé principale écrite sur la fiche (Symbaroum, Blade Runner, Alien), le cockpit aussi ; les suivis cachés de toutes les clés réservées survivent à une écriture qui les ignore (`suivisConserves`). **31/12 (§ 1 bis), essayé par David :** le chiffre saisi dans la barre d'un PJ s'écrit sur sa fiche et au plateau, dans tous les jeux en points de vie, depuis le poste et la tablette ; celui d'un PNJ survit à un État posé en combat. **Traveller à part** : son total est la somme END + FOR + DEX. **À décider par David :** hors Warhammer, RuneQuest et Alien, un PNJ naît à 10 / 10 sans regarder sa fiche. |
| 🟢 Événements de scène, séance et temps de jeu | Corruption, Stress, soins, progression, voyages | Des déclencheurs nommés ; une reconnexion ne rejoue pas une dépense, un soin ou un franchissement. **Livré le 22/10 (registre § 150) :** « Fin de scène » écrit aussi les fiches (`gestesDesHeros.finDeScene`, `delta: 'vide'`) après aperçu, même sans réserve de table ; un franchissement traité est retenu par la fiche. La Corruption au seuil est livrée (§ 155) ; les durées de Cthulhu Hack le 23/10 (§ 164) ; potions et famine de Rêve de Dragon au Château Dormant le 24/10 (§ 168). **Rien de commun ne reste (24/10)** : les durées de guérison de Blade Runner sont livrées le 24/10 (§ 174) |
| 🟢 Fiches, tablettes et journal | Tous | Même calcul et mêmes ressources ; clés stables, secrets filtrés et modifications historisées. **Audit rendu le 22/10** ([rapport](2026-10-22-audit-fiches-tablettes-journal.md), registre § 151) : secrets du meneur envoyés aux tablettes des joueurs (S1 `lectureDuMeneur`, S2 `gmNotes`, S5 fenêtres locales), indices non révélés (S3), notes du meneur écrivables par un joueur (S4), modifications de fiche jamais historisées (H1), pupitre sans réserves (C1) ; motif des tablettes au journal corrigé (A1). **S1, S2, S5 corrigés le 22/10** (registre § 152) : les secrets du meneur ne partent plus vers les tablettes ni les fenêtres de la table ; **S3, S4 le même jour** (§ 153) : indices non révélés retenus, notes du meneur protégées ; **H1 et C1** (§ 154) : modifications de fiche au journal avec leur origine, réserves 2d20 réglées au pupitre et à la télécommande. **Tous les constats traités** ; les recettes des tablettes, cassées depuis `a128c7af`, toutes vertes (§ 156). **Clés stables, audit fini le 24/10** (§ 170) : quatre défauts corrigés — copie d'un pilote sur la fiche de l'original, duplication d'un gabarit sans ses règles, corbeille sans vérification d'usage, copie de campagne partageant les fiches HTML. **Essayé par David le 24/10 : tout marche. Rien ne reste** **Livré le 09/12 (§ 341) :** une section de fiche peut être réservée au meneur (`reserveeAuMJ`) — la tablette du joueur ne l'affiche pas, l'écran du meneur la marque « 🔒 MJ seul » (Fiche du meneur de Maléfices). |
| 🟢 **Chiffres des fiches HTML** — livré et essayé par David le 27/11 (registre § 280-281, `d31d6838`) | Traveller, Crimes, Dune, Star Trek ; garde sur tous | Une valeur liée doit se **voir** : dans une case nombre étroite, la marge du moteur et les flèches de Chromium cachaient le chiffre, alors que l'e2e lisait la bonne valeur. `appearance:textfield` ne suffit pas : la règle vise `::-webkit-inner-spin-button` (`outils/fiches/masquer_les_fleches.mjs`, moteur de fiches 31). Garde générale dans `electron/correspondanceDesFiches.test.ts` : tout gabarit à cases nombre de moins de 25 px masque les flèches. Mesure du 27/11 sur les 23 gabarits : plus aucune case rognée, sauf les compteurs de Crimes à deux chiffres (rond imprimé) |
| 🟢 **Onglet « Lancer un test »** — livré le 22/10 (`6f709c79`, registre § 147) | Tous | Le test a son onglet sur la fiche du meneur (Formulaire / Lancer un test / Fiche du jeu) et sur la tablette (Vue synthétique / Lancer un test / Ma fiche / groupe), d'après les maquettes Stitch retenues : étapes Composer, Préparer, Lancer les dés, Résultat ; dés nommés ; blocs propres au jeu en cartes repliables (Alien : dernier test, blessures, Stress et Panique ; RdD : mécaniques du Voyageur). Aucun pilote modifié. Captures du manuel refaites pour les dix jeux. **Essai de David validé le 22/10** |
| 🟢 **Jets demandés et jets cachés, rappel de jet dû** — livrés et validés par David le 11/11 (registre § 243, [spécification](2026-11-11-jets-demandes-et-caches.md)) | Tous (dix-sept pilotes, Within excepté) | Le meneur **demande** un jet composé à la tablette d'un personnage (« Demander à »), le joueur le lance prérempli, la demande se clôt au résultat ; le meneur lance **en caché** au panneau de fiche et au pupitre, sans rien envoyer à la table. Aucun pilote à modifier : la composition est le `choix` commun du panneau ; un jeu à Sauvegarde (Cthulhu Hack) reçoit une demande de Sauvegarde. **Vérifié** : C10 sur les 20 exports du dépôt (8 jeux non exportés à passer par `GMOS_PILOTES_DES_JEUX`), vitest 459 fichiers, `e2e/jetsDemandesEtCaches.spec.ts` ; manuel pages 53, 34, 61. **11/11, après l'essai de David sur tablette** : le lancer de la tablette ne faisait rien en `http` (`crypto.randomUUID` absent hors contexte sûr, tous les jeux) — corrigé au démarrage ; le résultat d'un jet demandé paraît dans la messagerie et 5 s dans une carte volante chez le meneur ; le verdict du journal n'écrit plus sa clé i18n. **Validé par David le 11/11, tablette physique comprise.** **Lot 2 livré et validé par David le 11/11** (registre § 244, [spécification](2026-11-11-rappel-de-jet-du.md)) : une jauge de Clock-OS porte « au bout, rappeler : … » ; au bout, une ligne au cockpit (Fait / Écarter, journal) et la carte 5 s, une fois par passage, rien à la table — commun aux dix-sept pilotes. **Lot 3 mis de côté par David le 11/11.** **Reste** : rien de ce chantier ; l'idée 5 (groupe de survivants) reste garée |
| 🟢 Catalogue d'équipement du pilote | Alien (*Colonial Marines*) d'abord, puis tous | Les armes, protections, véhicules et le matériel du jeu, dans le pilote, avec les colonnes que chaque jeu déclare. **Livré le 02/11 (registre § 203) :** étape A, le modèle et son contrôle (`controlerLeCatalogue` dans `controlerLePilote`) ; étape B, la section « Équipement » de l'éditeur du pilote, dessinée dans Stitch. Étape C, la lecture livrée le 02/11 : `remplirDepuisLesFiches` lit les tableaux des fiches relues, sans carnet (66 objets de *Colonial Marines*) ; le livre de base est transcrit depuis le PDF en image (quatre fiches `equipement-*`, 89 objets). L'aperçu « Remplir depuis le corpus » est livré le même jour (écran Stitch), puis l'étape D : « Prendre dans le catalogue » sur la fiche Alien écrit une arme ou une protection dans les champs que le jet lit. **B, C et D essayés par David le 02/11 (« ça marche bien »).** Étape E livrée le même jour : le matériel et la protection prise entrent au Sac à dos, reliés au catalogue, et la carte « Équipement porté » rappelle au jet d'Alien les effets qui visent la compétence, cases décochées. **E essayée par David le 02/11 au soir (« ok ca marche »), après trois corrections vues à l'écran : compétences préfixées « Es_ », faux effet des Palmes, cible d'un effet choisie dans une liste.** **Loot-OS relié au catalogue, livré le 19/11 (registre § 264, [spécification](2026-11-19-butin-depuis-le-catalogue.md)) :** une ligne de table « Objet du catalogue » désigne l'objet et se lit au tirage (lien vivant) ; « Nouvelle table depuis le catalogue » et « Ajouter depuis le catalogue » dans la Forge ; « Depuis le catalogue » en séance ; valeur lue dans le coût, objets contenus versés avec l'objet, objet reçu compté comme porté. Vaut pour les sept pilotes à catalogue (Alien, Delta Green, Blade Runner, Cthulhu Hack, COC, Barbarians, Vampire). **Essayé et validé par David le 20/11** (« ok ca fonctionne bien :-) »). **Reste :** les autres jeux ; le rappel des effets au panneau de jet ([plan](2026-11-02-catalogue-d-equipement.md)) |
| 🟢 **Échelle des cartes et portées** — livré le 12/12/2026 (registre § 349, [spécification](2026-12-12-echelle-des-cartes-et-portees.md)), essai validé par David le 20/12/2026 | Les 23 pilotes de ce document (Within excepté) et BRP SRD | Une seule fonction des portées (`porteeEntre`) pour la règle de Map-OS, les cercles, le pupitre de dés et le Cortex ; chaque carte a son échelle (mètres par case, carte VTT importée) ; chaque pilote dit **comment son jeu compte** (`tactical.mesure` : distance, arme, zones, abstraite) et, pour les jeux à portée d’arme, **où la fiche range les armes** (`tactical.armes`, motif `{n}` pour les champs numérotés). Contrôles de la Forge : une bande sans facteur doit avoir sa distance, `tactical.armes` absent est averti. Lot des 24 pilotes dans `Export Dirvers/corriges/` ([consignes](../../Export%20Dirvers/corriges/LISEZ-MOI-portees.md)), page 53 (« Les portées : comment chaque jeu compte ») et une section par page 54. Reste : erreur `dice.logic` antérieure du pilote BRP (« d100-low » avec `defaultDice` 2d10) laissée en l’état |
| 🟢 Documentation et recette | Tous | Page 53, page 54 du jeu et captures conformes aux fonctions réellement livrées. **Recette du 24/10** (registre § 171) : les onze jeux rejoués sur leur dernier pilote et comparés au manuel ; six captures et deux légendes mises à jour ; l'essai des captures photographie désormais en pixels CSS. Within n'a pas de page : son pilote est retiré |

**Format des futures campagnes d’essais — décision du 01/11/2026.** David demande d’appliquer à toutes les prochaines créations une campagne complète, généralement **10 à 15 séances**, dans **un seul .gmos**, avec intrigue suivie, arcs, conséquences et fins ; ateliers de recette intégrés dans un acte hors fiction de la même Trame. Le plugin [GM-OS Campagnes de test](https://chatgpt.com/plugins/plugins_6ae484c30bd4819186676a390b1b74bf) **0.2.0 est publié et relu** ; procédure locale synchronisée. États de référence pour une restauration locale/manuelle des seuls champs d’essai ; Nexus Remplacer concerne toute la campagne. Les anciens lots et leur validation restent inchangés ; plusieurs campagnes seulement sur demande explicite. Douze tests structurels et paquet vérifiés, pas de nouvelle campagne créée par cette mise à jour. [Reprise](Archive/2026-11-01-etat-et-reprise-codex-plugin-campagne-complete.md).

**Priorités transversales réévaluées le 01/11 (les quatre nouveaux pilotes).**
Les validations du 22–24/10 ci-dessus restent des acquis dans leur périmètre ; elles ne
valident pas la confidentialité de tous les champs ajoutés depuis. Les recettes ultérieures
conservent le constat historique GM-05 ; le correctif du 01/11 est vérifié séparément au § 200.
Ne pas relire « rien ne reste » comme une clôture des nouveaux cas encore ouverts.

| Priorité / lot proposé | Constat et périmètre | Résultat attendu et preuve à obtenir |
| --- | --- | --- |
| 🟢 P0 · NP-C1 — Secrets de séance / GM-05 | **Corrigé et validé par David le 01/11**, § 200 : gmSecrets vidé par le filtre commun, état privé MJ conservé. Les quatre rapports de recette en échec décrivent la version précédente | 70 tests ciblés, build/types et lint passent ; quatre tests Electron sur douze Hub passent, synchronisation initiale/différentielle/reconnexion, résumés publics reçus et zéro fuite. Essai de David validé ; les archives historiques ne sont pas réécrites |
| 🟢 P1 · NP-C2 — Anciennes fiches et versions | **Livré et validé par David le 03/11.** Référence sur les nouveaux PJ, diagnostic sans version historique inventée ; correspondances explicites et aperçu. Nexus signale une dépendance différente conservée, même à version identique | Export JSON et restauration protégée ; anciennes clés, notes et santé conservées. **252 tests ciblés, quatre reprises dans Electron avec téléchargement, restauration et rechargement** ; captures relues. [Suivi](2026-11-03-np-c2-c3-reprises-droits-variantes.md) |
| 🟢 P1 · NP-C3 — Droits et variantes | **Éprouvé et validé par David le 03/11.** Quatre jeux sur la vraie porte WebSocket : refus d’autrui, propres éditions autorisées, notes MJ protégées et persistance. Aucun bug GM-06 trouvé | Deux parcours supplémentaires : COC 3d6 et Shadowrun alternatif, remplacement/import, jets, retour standard et rechargement ; personnages conservés. Six parcours verts au total et huit captures relues. Validation humaine globale de David ; aucune nouvelle preuve instrumentée de tablette physique. [Suivi](2026-11-03-np-c2-c3-reprises-droits-variantes.md) |

**Suite choisie par David :** NP-C1, RQ-A2 et RQ-A1 validés ; **NP-C2 et NP-C3 choisis le 02/11**. **NP-C2 et NP-C3 livrés, éprouvés et validés le 03/11** ; choisir ensuite un autre lot restant,
puis un lot central du jeu effectivement joué : DEG-A1, COC-A1/A2/A3 ou SR-A1/A3. Calculs,
progression et confort viennent ensuite. Le rigging reste conditionné à l'arbitrage de sa
référence. Les autres propositions restent à choisir ; le présent suivi ne choisit pas la campagne de David.
**Soldé (relu le 24/11/2026, registre § 274) :** les 27 lots du plan ci-dessus sont tous cochés, livrés et
validés par David entre le 01/11 et le 05/11 ; il ne reste rien à choisir dans cette analyse.

**Pour choisir une prochaine intervention (historique du 25/10, complété par l’analyse ci-dessus) :** Alien, Crimes, Cthulhu Hack,
Nephilim, Rêve de Dragon, Star Trek, Symbaroum et Blade Runner sont finis contre leur livre ;
Barbarians of Lemuria (27/10), RuneQuest et Degenesis (30/10) aussi ; les fonctions livrées des quatre nouveaux pilotes sont validées globalement par David le 01/11.
NOC est terminé et validé par David le 25/10 (§ 177) ; Torg : TORG-A0 à A4 livrés et validés par David le 07/11 ; relecture intégrale du corpus restante ; Dune est validé
par David le 25/10 (§ 175) ; Within est en suspens, son pilote retiré par David. Ce repérage n'impose pas un ordre entre les
campagnes de David.

### Mise à jour obligatoire à chaque livraison

Les audits et registres liés conservent les références au livre, les preuves et les recettes.
Pour Alien et Crimes, leurs registres dédiés font foi pour l'avancement ; pour les autres,
utiliser le document de chantier/référence indiqué. La synthèse suit ces mêmes états.

- **Amélioration mise en place :** actualiser la section du pilote et sa ligne dans la vue
  d'ensemble. Ranger ce qui est livré dans les acquis, retirer ou reformuler le travail
  restant et réviser la prochaine étape/priorité si nécessaire.
- **Traçabilité :** indiquer la date, les références au chantier et aux fichiers ou commits,
  ainsi que les vérifications effectuées. Si la réalisation est partielle, préciser ce qui
  manque. Un essai de David encore attendu reste signalé comme tel.
- **Indicateurs :** passer la ligne de 🔴 à 🟠 à la livraison, de 🟠 à 🟢 quand David a
  essayé et qu'il ne reste rien ; recompter la colonne **Avancement** de la vue d'ensemble.
- **Nouveau pilote :** ajouter une section à son nom et une ligne dans la vue d'ensemble,
  avec la référence du pilote, ses acquis, les améliorations connues et les points à auditer.
  Ne pas inventer des règles ou des défauts pour remplir la section ; garder la liste et les
  renvois cohérents avec les pilotes effectivement recensés.
- **Cohérence :** mettre à jour dans la même livraison le registre détaillé concerné et,
  pour les fonctions livrées, le manuel des jeux et ses captures selon `AGENTS.md`.
  Ne pas déduire l'état actuel des anciens paragraphes historiques.

La création initiale de cette synthèse ne modifiait aucun pilote ni code applicatif ; les
livraisons ultérieures sont suivies dans les sections correspondantes. Avant tout travail
dans `src/` ou `electron/`, demander **« GM-OS tourne-t-il ? »** et attendre la réponse,
conformément à `AGENTS.md`. **Consolidé le 22/10 avec le registre général** (§ 143 Dune,
§ 145 Symbaroum, § 146–147) : les deux documents disent le même état, et les audits qu'ils
citent (Crimes, Dune, Symbaroum) sont versionnés.
