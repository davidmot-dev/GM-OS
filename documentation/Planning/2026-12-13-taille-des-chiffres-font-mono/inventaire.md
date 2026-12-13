# Inventaire des chiffres — avant / après la correction de `.font-mono`

> Chantier § 353, T3 — 13/12/2026. Relevé par `e2e/inventaireDesChiffres.spec.ts` sur les 20 panneaux,
> campagne témoin, 1 440 × 900, personnalités allumées, curseur « Chiffres et code » à 1.
> Avant : la construction du 13/12 après le push de `d6897428`. Après : la même, règle corrigée (T2).
> Tailles en pixels CSS (la racine vaut 85 % : 1 rem = 13,6 px).

## En bref

- **136** textes en chasse fixe sur ces écrans ; **103** portent une taille écrite.
- **Avant** : les 103 s'affichaient à la taille de leur parent (13,6 px presque partout).
- **Après** : les 103 s'affichent à leur taille écrite ; **aucun** texte sans taille écrite ne change.
- Presque tous **rapetissent** (13,6 → 7 à 11,9 px) ; un seul grandit : le minuteur de Clock-OS (`text-3xl`, 13,6 → 25,5 px).
- Les vignettes avant / après de chaque zone qui change sont à côté de ce fichier (`<panneau>.jpg`). Les panneaux sans section (Journal de Jeu, Forge, Combat-OS, Générateur PNJ, Cartographie, Image-OS, Nexus Wiki) ne changent que par les éléments communs ci-dessous.

## Sur tous les panneaux

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `--:--` | `text-ui-7` | 13.6 | **7.0** |
| `100%` | `text-ui-10` | 13.6 | **10.0** |

## Tableau de Bord

9 élément(s). Vignettes : [`tableau-de-bord.jpg`](tableau-de-bord.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `100%` | `text-ui-10` | 13.6 | **10.0** |
| `SESSION SEULEMENT` | `text-ui-8` | 13.6 | **8.0** |
| `d4` | `text-ui-9` | 13.6 | **9.0** |
| `d6` | `text-ui-9` | 13.6 | **9.0** |
| `d8` | `text-ui-9` | 13.6 | **9.0** |
| `d10` | `text-ui-9` | 13.6 | **9.0** |
| `d12` | `text-ui-9` | 13.6 | **9.0** |
| `d20` | `text-ui-9` | 13.6 | **9.0** |
| `d%` | `text-ui-9` | 13.6 | **9.0** |

## Musique

9 élément(s). Vignettes : [`musique.jpg`](musique.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `A 50 %B 50 %` | `text-ui-10` | 13.6 | **10.0** |
| `5.0 s` | `text-sm` | 13.6 | **11.9** |
| `100 %` | `text-sm` | 13.6 | **11.9** |
| `Vide` | `text-ui-10` | 13.6 | **10.0** |
| `Vide` | `text-ui-10` | 13.6 | **10.0** |
| `Vide` | `text-ui-10` | 13.6 | **10.0** |
| `Vide` | `text-ui-10` | 13.6 | **10.0** |
| `Vide` | `text-ui-10` | 13.6 | **10.0** |
| `−70 %` | `text-sm` | 13.6 | **11.9** |

## Effets Sonores

17 élément(s). Vignettes : [`effets-sonores.jpg`](effets-sonores.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `PAD_01` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_02` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_03` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_04` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_05` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_06` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_07` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_08` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_09` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_10` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_11` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_12` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_13` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_14` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_15` | `text-ui-8` | 13.6 | **8.0** |
| `PAD_16` | `text-ui-8` | 13.6 | **8.0** |
| `100%` | `text-lg` | 13.6 | **15.3** |

## Ambiances

2 élément(s). Vignettes : [`ambiances.jpg`](ambiances.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `100%` | `text-lg` | 13.6 | **15.3** |
| `Moteur Prêt48 kHzLatence ~12 ms` | `text-ui-9` | 13.6 | **9.0** |

## Voice-OS

2 élément(s). Vignettes : [`voice-os.jpg`](voice-os.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `0` | `text-ui-10` | 11.9 | **10.0** |
| `-∞` | `text-sm` | 10.0 | **11.9** |

## Favoris

5 élément(s). Vignettes : [`favoris.jpg`](favoris.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `3` | `text-xs` | 13.6 | **10.2** |
| `1` | `text-xs` | 13.6 | **10.2** |
| `1` | `text-xs` | 13.6 | **10.2** |
| `1` | `text-xs` | 13.6 | **10.2** |
| `0` | `text-xs` | 13.6 | **10.2** |

## Cortex IA

1 élément(s). Vignettes : [`cortex-ia.jpg`](cortex-ia.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `Contextual Oracle Active` | `text-ui-10` | 13.6 | **10.0** |

## Dice-OS

3 élément(s). Vignettes : [`dice-os.jpg`](dice-os.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `1d20+7` | `text-ui-11` | 13.6 | **11.0** |
| `1d8+4` | `text-ui-11` | 13.6 | **11.0** |
| `1d66` | `text-ui-11` | 13.6 | **11.0** |

## Horloge & Temps

1 élément(s). Vignettes : [`horloge-temps.jpg`](horloge-temps.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `00:00` | `text-3xl` | 13.6 | **25.5** |

## Light-OS

2 élément(s). Vignettes : [`light-os.jpg`](light-os.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `Échap` | `text-ui-10` | 10.2 | **10.0** |
| `100%` | `text-lg` | 13.6 | **15.3** |

## Tables Aléatoires

5 élément(s). Vignettes : [`tables-aleatoires.jpg`](tables-aleatoires.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `-5` | `text-xs` | 13.6 | **10.2** |
| `-1` | `text-xs` | 13.6 | **10.2** |
| `+1` | `text-xs` | 13.6 | **10.2** |
| `+5` | `text-xs` | 13.6 | **10.2** |
| `Espace` | `text-ui-10` | 15.3 | **10.0** |

## Navigateur Web

4 élément(s). Vignettes : [`navigateur-web.jpg`](navigateur-web.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `01` | `text-ui-10` | 13.6 | **10.0** |
| `5thsrd.org` | `text-ui-10` | 13.6 | **10.0** |
| `02` | `text-ui-10` | 13.6 | **10.0** |
| `www.fantasynamegenerators.com` | `text-ui-10` | 13.6 | **10.0** |

## Tableau Blanc

3 élément(s). Vignettes : [`tableau-blanc.jpg`](tableau-blanc.jpg).

| Texte | Taille écrite | Avant (px) | Après (px) |
| --- | --- | --- | --- |
| `2 px` | `text-xs` | 13.6 | **10.2** |
| `5 px` | `text-xs` | 13.6 | **10.2** |
| `10 px` | `text-xs` | 13.6 | **10.2** |
