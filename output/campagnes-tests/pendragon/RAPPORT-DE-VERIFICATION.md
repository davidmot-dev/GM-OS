# Pendragon — rapport du lot final

**PRÉPARÉ — recette applicative et humaine non exécutée.**

Archive : 01-Pendragon-Le-Serment-des-Trois-Gues.gmos

SHA-256 : 824f6d8ce2d4e4ef81e302ca7dad5c2d9e6377f0403ae7f1c9d88d63c9badc8c

Pilote custom-1796169134795 version 2.2.0, gabarit tpl-1796169134795 (452 champs), GM-OS 6.5.0. Sources et corpus liés par SHA dans provenance.json ; date de préparation fixe 02/12/2026.

## Contrôles exécutés

- 110 tests réussis, 10 fichiers, zéro échec. Manifeste du vrai Nexus, liens et unicité, types des profils, d20 et oppositions, traits/expérience, tour et actions, dégâts/protections/Chute, blessures/soins, aller-retour des 452 champs, secrets fictifs, import Nexus en mémoire préservant les anciennes sentinelles et restauration locale sérialisée.
- Contrôle portable Nexus v1 partiel : valide. Son périmètre n’inclut pas les règles ou l’import dans l’interface.
- Types de l’application : tsc -b, sortie 0 (verification-types.json et .txt). Aucun build/e2e lancé.
- 43 images embarquées décodées hors ligne ; 42 SVG avec limites de texte contrôlées. Planche complète et trois grands rendus inspectés visuellement par l’IA. Aucun son annoncé.
- Relecture éditoriale par l’IA : douze préparations avec ouverture, trois situations, voies alternatives, réactions, issues et transition ; les pistes de l’été sont réversibles, les captifs ne reviennent pas libres sans motif, trois fins combinables. Cette relecture n’est pas un essai à la table.

## Contrôles non exécutés

Import par l’interface, redémarrage et persistance sur disque, Hub 360/768/1180, vraie tablette, sorties matérielles, IA/TTS et recette de David : NON EXÉCUTÉS / NON TESTÉS. Aucun service réseau n’a été démarré, aucune donnée personnelle utilisée. L’import en mémoire et la sérialisation des témoins ne prouvent pas ces parcours.

## Portée

Une campagne, douze séances prévues, 44 scènes dont huit ateliers, dix lieux, onze PNJ dont un de recette, cinq rencontres facultatives, 26 indices, 43 médias, trois nouveaux chevaliers et trois profils d’essai, 47 cas humains vierges. Pas de module indépendant compatible Pendragon dans le catalogue examiné. Les fonctions natives sont présentes dans le code courant du 02/12 ; le .gmos n’installe pas ce code.

Profils avancés aux valeurs choisies. Équipement de protection 5 selon table 3.7, bouclier rond 6 ; données partielles du destrier, sans profil complet inventé. Pas de prix/poids de matériel ou revenu de domaine déduit des zéros techniques. Les récompenses d’histoire restent à jouer. Les faces de référence ne sont forcées que dans les tests automatiques.

Restauration manuelle des seuls essais. **Nexus Remplacer concerne toute la campagne.** Les notes, valeurs dérivées, conditions et diminutions de caractéristiques d’un essai doivent être restaurées sur sa seule cible.

## Reproduction

Depuis la racine du dépôt avec les dépendances existantes :

1. node outils/campagnes-de-recette/pendragon.mjs --regenerer
2. npx vitest run --config outils/campagnes-de-recette/vitest-pendragon.config.mts --maxWorkers=4 --reporter=json --outputFile=output/campagnes-tests/pendragon/verification-archives.json
3. node outils/campagnes-de-recette/pendragon-visuels.mjs
4. Python du plugin GM-OS Campagnes de test : gmos_bundle.py verify <archive finale> ; enregistrer sa sortie dans verification-structure.json.
5. node outils/campagnes-de-recette/pendragon-types.mjs
6. node outils/campagnes-de-recette/emballer-pendragon.mjs

Les sources de reproduction sont des copies d’audit à replacer dans leurs chemins du dépôt, pas une application autonome. L’emballeur refuse des preuves d’une autre archive ou des sources modifiées.
