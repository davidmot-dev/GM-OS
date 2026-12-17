---
title: "État et reprise — 04/12/2026 (Claude Code)"
date: 2026-12-04
type: note-du-jour
jeux: []
modules: []
---
# État et reprise — 04/12/2026 (Claude Code)

## Ce que la session a produit

- **Le combat spirituel de RuneQuest, de bout en bout** — registre § 315, ligne 251, RQ-A7 ;
  [spécification](2026-12-04-runequest-combat-spirituel.md). David : « spécifie le combat
  spirituel », puis T1 à T8 à sa demande ; **T9 fait par lui le 04/12** (« T9 est fait »).
  Chantier **clos**.
  - Pilote **2.4.0** (`combat.combatSpirituel`), livré dans
    `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` (hors du dépôt), réimporté par David.
  - Règle `dice/systemes/combatSpirituelDeRuneQuest.ts`, magasin `combat/useCombatSpirituelStore.ts`,
    esprit au plateau `combat/logic/espritDeRuneQuest.ts`, panneau
    `combat/components/PanneauDuCombatSpirituel.tsx` (dessin Stitch coloré choisi par David), monté
    dans `CombatControls.tsx` sous le bloc d'initiative.
  - Fiche de corpus `docs/systems/runequest/rules/combat-spirituel.md` (relue p. 365-371 ; corpus
    RuneQuest 18/18) ; capture `jeu-runequest-combat-spirituel.jpg` ; manuels 53 et 54 ; synthèse
    des pilotes.
  - **Décision de David** : « laisse-le dans Combat-OS ». Ce n'est **pas** un module du catalogue
    « Modules du jeu » ; RuneQuest n'en a aucun.
- **Synthèse des pilotes, Delta Green** : la ligne « Le corpus » disait 1/18 relue ; corrigée à
  18/18 (relu le 24/11, c5346b68), vue d'ensemble 🟢 11 · 🟠 0.
- **Commits poussés le 04/12** : 8b8718ed (Pendragon, déjà là), be472168 (combat spirituel),
  47a0e606 (Delta Green), 04955054 (décision Combat-OS), 16ae09b3 (deux gardes).

## Par quoi reprendre

**Suite du 04/12 (« Continue Runequest »)** : les suites 1 et 2 ci-dessous sont **spécifiées**
au registre, § 316 :
[2026-12-04-runequest-frapper-un-esprit.md](2026-12-04-runequest-frapper-un-esprit.md).
David a tranché Q1 à Q4 et D3. **T1 et T2 sont faits** : la règle pure, puis la frappe et l'apprentissage du sort, avec le champ `vaincus` du magasin, qui passe les deux gardes. **T3 est fait le 05/12** : le pilote **2.5.0** (`sorts`, `limite`) est livré dans `Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver` ; David doit le réimporter par « Remplacer ». D1 et D2 sont confirmés le 05/12. **Les dessins de T4 sont livrés** (`stitch/runequest-frapper-un-esprit/`, `stitch/runequest-butin/`). David a retenu les deux dessins ; **T5 est fait le 05/12** : le bloc « Frapper l'esprit » sous le jet, et « Porter le coup » n'offre plus les esprits. **T6 est fait le 05/12** : le champ « Sorts » à l'apparition et la section « Butin » du panneau du combat spirituel. **T7 est fait le 05/12** : corpus, manuels 53 et 54, deux captures, synthèse (RQ-A8). **T8 est fait par David le 05/12** (« j'ai réimporté le pilote, T8 est fait ») : le chantier § 316 est **clos**. Rien n'est commité.

Les suites proposées le 04/12 :

1. frapper un esprit avec une arme enchantée ou un sort (p. 369-370) ;
2. le butin de l'esprit vaincu : le sort appris, le contrôle par un chaman (p. 368) ;
3. la possession et l'exorcisme (p. 370-371, 358) ;
4. un bestiaire d'esprits : ajouter d'abord le *Bestiaire de Glorantha* (DCRQK03, même dossier
   du NAS) à `docs/systems/runequest/livres.json`.

Un **module du jeu** RuneQuest (catalogue `modulesDuJeu`, manifeste) serait un chantier à part :
le Temps sacré, l'ascendance familiale ou le calendrier de Glorantha s'y prêtent.

## Ce qu'il ne faut pas repayer

- **Un magasin neuf doit passer deux gardes** qui ne tournent que dans la suite complète :
  `src/stores/nomsSansEcrivainNiLecteur.test.ts` (un champ cité nulle part hors de son magasin) et
  `src/services/purge/registreComplet.test.ts` (tout magasin persisté est dans un registre de purge
  ou dans `HORS_PERIMETRE`). Le premier push du 04/12 a été refusé pour ça, après dix minutes.
  Remède : `npx vitest run --maxWorkers=4 src/stores/nomsSansEcrivainNiLecteur.test.ts src/services/purge`
  dès qu'une tâche touche un magasin persisté.
- **La validation du push lit la copie de travail**, pas les commits : un correctif non commité la
  fait passer alors que les commits envoyés échouent. Commiter le correctif avant de pousser.
- **Un fichier partagé avec un autre écrivain** (la synthèse des pilotes portait des validations
  non commitées d'un autre agent) : on n'en commite que ses propres lignes en fabriquant la
  version d'index depuis `HEAD` (`git hash-object -w --path=…` puis
  `git update-index --cacheinfo`), sans toucher la copie de travail.
- **La fiche HTML de RuneQuest met plus de 15 s à s'ouvrir** (moteur de 53 Mo) : la scène de
  `e2e/capturesDesJeux.spec.ts` attend désormais 60 s, comme Pendragon.
- **Captures d'un seul jeu sans réécrire les autres** : `GMOS_PILOTES_DES_JEUX` (dossier avec le
  seul pilote) et `GMOS_SORTIE_CAPTURES_JEUX` (sortie dans le scratchpad), puis copier la seule
  image voulue. Un dé réellement lancé change le chiffre d'une capture à l'autre : ne pas l'écrire
  dans la légende.
- **Python en `-I` ignore `PYTHONIOENCODING`** : sous Windows, la sortie d'un livre accentué
  casse en cp1252 ; lancer `python -I -X utf8`.
- **Stitch** : un projet neuf par dessin ; la vignette arrive en 1 à 2 minutes ; un second écran du
  même projet reste invisible.
- **La colonne de Combat-OS fait ~215 px** : un panneau neuf qui y vit doit laisser les noms passer
  à la ligne (`break-words`), pas les couper (`truncate`).
