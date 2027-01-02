---
title: Combat-OS
date: 2026-12-17
tags: [cerveau, module]
---

# Combat-OS

Initiative, rounds, cartes de combattant, jet des adversaires et calcul des dégâts.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur ; les tablettes voient leur personnage.

## Les guides

- [⚔️ Combat-OS](../../User%20Guides/30-Combat-OS.md)
- [🎮 Interface de combat adaptative](../../User%20Guides/31-Combat-OS-cartes-de-combattant.md)
- [⚔️ Cohésion Combat-OS ↔ Forge](../../User%20Guides/32-Combat-OS-et-la-Forge.md)
- [⚡ Calculateur de dégâts](../../User%20Guides/33-Calcul-des-degats.md)

## Le code

- `src/modules/combat`
- `src/modules/combat/useCombatStore.ts`
- `src/modules/tactical-ai`

## La documentation technique

- [Combat_Projection_Technical_Doc.md](../../Technical%20Docs/Combat_Projection_Technical_Doc.md)
- [tactical-ai-tagging.md](../../Technical%20Docs/tactical-ai-tagging.md)

## Les dossiers de chantier

- [2026-11-21-recette-combat-os-263.md](../../Planning/2026-11-21-recette-combat-os-263.md)

## Les essais de bout en bout

- [combatOs.spec.ts](../../../e2e/combatOs.spec.ts)
- [combatDesAdversaires.spec.ts](../../../e2e/combatDesAdversaires.spec.ts)
- [combatSpatialAlien.spec.ts](../../../e2e/combatSpatialAlien.spec.ts)
- [adversairesFabriques.spec.ts](../../../e2e/adversairesFabriques.spec.ts)
- [clipDuCombatRuneQuest.spec.ts](../../../e2e/clipDuCombatRuneQuest.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 9 · L'atelier des adversaires, 2026-09-03
- § 263 · Combat-OS — le jet des adversaires et le calcul des dégâts — 19/11/2026
- § 267 · Combat-OS — le jet des adversaires pour les autres jeux — 20/11/2026
- § 315 · RuneQuest — le combat spirituel dans Combat-OS (clos, essayé par David) — 04/12/2026
- § 316 · RuneQuest — frapper un esprit, et le butin de l'esprit vaincu — 04/12/2026
- § 317 · RuneQuest — les blessures qui durent — 05/12/2026
- § 319 · RuneQuest — possession et exorcisme — 05/12/2026
- § 361 · Arkeos 2.1.0 — « Affronter » dans Combat-OS, l'Archétype, le Souvenir, « Miser » — 18/12/2026
- § 393 · Shaan — la Confrontation et sa Réserve, trois Trihns sous zéro, spécifiés — 02/01/2027. Piège : `santeSousZero.ts` ne regarde que la santé principale
- § 386 · Warhammer — le coup porté, l'Avantage et la fin du Round — 30/12/2026
- § 388 · Warhammer — campagne de recette, vérifiée dans l'application — 31/12/2026
- § 389 · Warhammer — le Projectile magique et le Sort de contact passent par `porterUnCoupDeWarhammer`, comme une arme ; la silhouette d'une créature (`silhouetteDe`) donne ses zones. Piège : ses clés restent celles d'un humain, l'armure et le Tableau des Critiques en dépendent — 31/12/2026
- § 389 · Warhammer — l'Empoignade : `warhammer.empoigneAvec` sur les deux combattants, lu par `empoigneAvec()` (`logic/empoignadeDeWarhammer.ts`). Piège : le lien ne vaut que réciproque ; un combattant retiré libère donc l'autre, et lire le champ seul donnerait une Empoignade finie — 01/01/2027
- § 389 · Warhammer — le combat monté : `warhammer.monture` sur le combattant, écrit par `mettreEnSelle` ; sa seule présence dit « à cheval », `force` peut manquer. Piège : à l'écriture de `warhammer`, garder le reste (`...c.warhammer`), cinq actions y écrivent — 01/01/2027

## Les pièges

- La santé d'un PNJ de la Galerie vit à deux endroits, sa fiche et sa jauge (`hp`, `healthSystem`). `laFicheDuPnjFaitFoi` nomme les jeux où la fiche fait foi (Warhammer, RuneQuest) ; un nouveau jeu qui lit la fiche d'un PNJ doit s'y ajouter, sinon un soin se perd au coup suivant (§ 1 bis, 31/12/2026).
- Le maximum d'une jauge de la carte passe par `maximumAffiche` (`logic/SanteDuCombattant.ts`) ; `null` veut dire « le jeu n'en fixe pas », et la carte montre le chiffre seul. Ne pas remettre de valeur de repli, et ne pas prendre la valeur de départ pour un maximum. Il peut rendre 0 ; `maximumDeLaJauge`, que lisent les règles, ne descend pas sous 1 (§ 1 bis, 01/01/2027).
- Atelier des adversaires : un champ qui part de 0 y reste, sauf s'il est favorisé ; la santé de départ s'écrit ensuite par `santeALaNaissance` (`logic/invocationDeRencontre.ts`). Qui invoque un adversaire doit passer `combat: driver?.combat`, sinon sa jauge reste à 0 (§ 1 bis, 01/01/2027).
- `updateCharacterHP` et `updateEntityHP` sont des gestes : ils préviennent le plateau, et le premier écrit la fiche. Une copie qui peut être en retard (le plateau vers la fiche) passe `{ recopie: true }`, sinon elle efface une blessure (§ 1 bis, 31/12/2026).
- Un meneur ne joue pas deux combats à la fois, il alterne : 48 fichiers lisent `useCombatStore` en supposant une seule instance ; le plateau se gare sous sa scène.
- Le combat appartient à une scène ; s'il y en a plusieurs en cours, un bandeau demande, jamais une fenêtre bloquante.
- Coups localisés de RuneQuest : membre au double par coup, zones vitales en cumulé.
- La densité de l'interface n'est calibrée que sur le combat (axe N.3).
- Arkeos : le Meneur ne lance jamais. Le geste `affrontement` (`AffrontementDArkeos.tsx`) fait miser le héros visé contre le Danger, qui est la jauge de l'adversaire ; un héros lié se lit sur sa fiche, pas sur ses `hp`.
- Warhammer : l'Avantage vit sur le combattant (`warhammer`), pas sur la fiche ; il disparaît avec le combat. Perdre un Point de Blessure ou recevoir un État le ramène à 0 : ne pas l'écrire ailleurs que dans `useCombatStore`.
- `auSol` n'est posé qu'à l'envoi vers les joueurs (`annoncerQuiEstAuSol`), pas dans `useCombatStore` : au poste, lire `raisonDEtreAuSol`.
- À 0, un jeu peut ne pas tuer (Warhammer : À Terre). `DecesAuJournal.ts` le sait ; la carte, elle, barre encore le combattant.

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Combat-OS"
    filters:
      and:
        - 'modules.contains("Combat-OS")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[pilotes et jets](../Lecons/Pilotes-et-jets.md)

Related: [Dice-OS — le pupitre de dés](Dice-OS.md) · [Map-OS — le plateau](Map-OS.md) · [La Trame — actes et scènes](Trame.md) · [NPC-OS — les personnages](NPC-OS.md) · [Arkeos Adventures](../Jeux/Arkeos.md)
