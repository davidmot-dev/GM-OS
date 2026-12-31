---
title: Tablettes, Player Hub et télécommande
date: 2026-12-17
tags: [cerveau, module]
---

# Tablettes, Player Hub et télécommande

La tablette du meneur, celles des joueurs, celle de la table, l'écran des joueurs et la télécommande.

> [!NOTE]
> Cette page **relie** ; elle ne dit pas ce qui reste. L'état fait foi dans le [registre](../../Planning/2026-08-23-chantiers-gares.md).

**Pour qui :** Le meneur et les joueurs.

## Les guides

- [📱 La tablette du meneur](../../User%20Guides/60-Tablette-du-meneur.md)
- [📱 Tablet Hub](../../User%20Guides/61-Tablette-des-joueurs.md)
- [📱 Tablet Hub — usages avancés](../../User%20Guides/62-Tablette-des-joueurs-reglages-fins.md)
- [📟 La tablette de la table (Fire HD 8)](../../User%20Guides/64-Tablette-de-la-table.md)
- [📚 Guides des joueurs — index](../../Player%20Guides/00-Index.md)

## Le code

- `src/components/TabletHub.tsx`
- `src/components/PlayerHub.tsx`
- `src/components/hub`
- `src/modules/tablette`
- `src/modules/remote`
- `electron/SyncServer.ts`
- `src/utils/portsDuRenderer.ts`

## La documentation technique

- [Tablet_Hub_Technical_Doc.md](../../Technical%20Docs/Tablet_Hub_Technical_Doc.md)
- [tablet-hub-protocol.md](../../Technical%20Docs/tablet-hub-protocol.md)
- [Remote_Control_Technical_Doc.md](../../Technical%20Docs/Remote_Control_Technical_Doc.md)

## Les essais de bout en bout

- [tabletteJoueursT0.spec.ts](../../../e2e/tabletteJoueursT0.spec.ts)
- [tabletteMeneurT0.spec.ts](../../../e2e/tabletteMeneurT0.spec.ts)
- [tabletteAccueilT4.spec.ts](../../../e2e/tabletteAccueilT4.spec.ts)
- [finiTablettesT5.spec.ts](../../../e2e/finiTablettesT5.spec.ts)
- [accueilDeLaTablette.spec.ts](../../../e2e/accueilDeLaTablette.spec.ts)
- [modulesDuJeuTabletteMeneur.spec.ts](../../../e2e/modulesDuJeuTabletteMeneur.spec.ts)
- [relaisEntreFenetres.spec.ts](../../../e2e/relaisEntreFenetres.spec.ts)
- [reseauEtSouris.spec.ts](../../../e2e/reseauEtSouris.spec.ts)

## Dans le [registre](../../Planning/2026-08-23-chantiers-gares.md)

Les sections qui en parlent (titre seulement ; l'état est dans la section).

- § 18 · ⭐ La télécommande, refaite et réparée (2026-09-05)
- § 19 · ⭐ La soirée de la tablette — quatre retours de séance (2026-09-05)
- § 58 · ✅ La tablette fond comme les autres — la troisième surface (2026-09-14)
- § 59 · ⛔ Le QR-code envoyait la tablette parler à Vite (2026-09-14)
- § 104 · ⭐ Le son sur la tablette — trois voies, et où elles sortent (2026-09-22)
- § 123 · ⭐ La refonte des tablettes — joueurs, puis meneur (ouvert le 2026-10-04)
- § 130 · La première connexion de la tablette du meneur — 09/10/2026
- § 156 · Les défauts des tablettes : le refus muet, et les recettes cassées depuis a128c7af — 22/10/2026
- § 256 · La Fire HD 8 comme interface de GM-OS — spécifié le 15/11/2026
- § 276 · La tablette de la table — accueil des rôles et code du meneur (T14) — 24/11/2026
- § 277 · Le M314 en paysage sur la tablette de la table — 25/11/2026
- § 354 · Les guides des joueurs — 14/12/2026
- § 355 · Les captures des guides des joueurs — 15/12/2026

## Les pièges

- Un champ du combattant réservé au meneur se retire dans `caviarderPourLesJoueurs` : la voie rapide du combat envoie sinon le combattant entier (§ 1 bis du registre, 30/12/2026).
- La fiche d'un adversaire n'arrive plus sur la tablette. Une règle qui en a besoin reçoit sa **réponse** du poste, comme `auSol` pour RuneQuest, jamais la fiche ; sinon elle se tait sans erreur.
- Un PNJ caché aux joueurs ne part pas vers les tablettes, ni par la liste des PNJ, ni par les relations, l'instantané d'une séance ou les favoris (§ 1 bis, 31/12/2026). De même un lieu non visité, la checklist et les notes de séance, un favori non partagé. Trier à l'affichage ne suffit pas : ce qui est sur l'appareil se lit. Tout champ neuf qui nomme un PNJ passe par `caviarderPourLesJoueurs`.
- « ✓ Jet reçu » ne s'annonce pas : la bannière couvrait le résultat du joueur (`useNotificationDeMessage.ts`, § 1 bis, 30/12/2026).
- Les deux ports, le contexte non sûr et le rechargement par Vite : [tablettes et réseau](../Lecons/Tablettes-et-reseau.md).
- Les tablettes suivent le thème du PC ; le matériel est hétéroclite (de 360 à 1 180 px) (décision du 04/10, [registre](../../Planning/2026-08-23-chantiers-gares.md) § 123).
- Tout pilote ou module qui change la tablette met à jour la page du jeu dans les guides des joueurs (consigne du 14/12).

## Toutes ses notes

Dans Obsidian, le tableau ci-dessous liste les notes de `Planning/` dont l'en-tête cite ce module, avec leur date et leur type ; sur GitHub, il s'affiche comme un bloc de code. Les en-têtes décrivent les notes, ils ne disent pas l'état (décision de David du 17/12/2026).

```base
filters:
  and:
    - file.inFolder("documentation/Planning")
views:
  - type: table
    name: "Tablettes, Player Hub et télécommande"
    filters:
      and:
        - 'modules.contains("Tablettes")'
    order:
      - file.name
      - date
      - type
      - jeux
      - modules
```

## Les leçons qui s'y appliquent

[tablettes et réseau](../Lecons/Tablettes-et-reseau.md)

Related: [Deck-OS — les cartes](Deck-OS.md) · [Dice-OS — le pupitre de dés](Dice-OS.md) · [Les fiches de personnage HTML](Fiches-de-personnage.md) · [Les modules du jeu](Modules-du-jeu.md)
