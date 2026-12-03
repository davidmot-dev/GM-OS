# Constats et limites — Barbarians of Lemuria

## BOL-A01 — avertissement natif sur la santé du bestiaire

**Un échec de conformité est conservé : 67 contrôles, 66 réussis, 1 échec.** Le test ne transforme pas cet avertissement en succès attendu. Vitest sort avec le code 1 ; le lanceur de livraison vérifie précisément cet échec connu et refuse tout autre résultat inattendu.

Pilote 2.0.0 courant, export Barbarian_driver_gmos_1794393394372.gmos-driver. La fonction native controlerLePilote signale sous bestiaire.colonnes : « Aucune colonne du bestiaire ne remplit la santé principale “vitalite” ni les champs de “vitalite_max” : une créature invoquée au combat entrerait avec la santé par défaut, pas celle du livre. »

Reproduction automatisée : outils/campagnes-de-recette/bol.test.ts, test BOL-A01. Reproduction humaine BES-01 : ajouter l’ursavus depuis le bestiaire au combat et comparer sa Vitalité au 10 du profil ; cet essai Electron reste NON EXÉCUTÉ. Le constat prouvé ici est l’avertissement du contrôleur ; aucune capture d’une invocation défectueuse n’est revendiquée.

Les PNJ et la créature **déjà préparés dans la campagne** passent par naissanceDansLeJeu avec leur maximum choisi : leur santé initiale est vérifiée. Une invocation nouvelle depuis le bestiaire est un autre parcours. Le MJ devra en contrôler la santé et la corriger explicitement si nécessaire. Aucun pilote corrigé n’est fabriqué ni remplacé par ce lot.

## Limites de l’automatisation

- Les noms de carrières, armes, traits, sorts et artéfacts ne déclenchent pas d’effets. Les dégâts et la protection s’arbitrent et se reportent ; les valeurs fixes de PNJ d’un autre système ne s’appliquent pas ici.
- Les jets de réaction donnent l’ordre du livre ; Combat-OS classe au départ par Esprit+Initiative. Le MJ ajuste selon les résultats. Le MJ lance les attaques de PNJ, tandis que leurs réactions n’exigent pas de jet.
- Le panneau paie ses gestes d’Héroïsme. Les autres usages d’Héroïsme, états mourant/inconscient/mort, perte par round et récupération demandent des gestes manuels. Le magasin conserve une Vitalité négative ; cela ne prouve pas toute sa présentation ou synchronisation à l’écran.
- Foi, alchimie, progression, vilenie et coûts de sort restent manuels. La réserve numérique de Pouvoir ne sépare pas les dépenses par cercle et leurs rythmes de récupération. Pas de verrou automatique d’un sort trop cher promis.
- Profils originaux aux valeurs choisies, contrôles partiels de budgets des héros. Traits régionaux, langues et équipement restent à définir pour une création novice certifiée. Ursavus repris du corpus relu p. 124 ; son attaque+2 incorpore les modificateurs.
- Restaurer seulement les champs du profil synthétique et les réglages d’essai. Aucun import JSON ou reset de campagne partiel. Nexus Remplacer réimporte toute la campagne.

## Non exécuté

Fenêtre Electron, import/sauvegarde/rechargement réels, HTML dans Electron, Hub 360/768/1180, transport réseau, appareils physiques, droits visibles, IA/TTS et partie humaine. Caviardage pur vérifié sur marqueurs fictifs ; pas un audit global de secrets ou du transport. Aucun service GM-OS lancé.

Archive : 01-BOL-Les-Tambours-du-Soleil-Creux.gmos
SHA-256 : 4b0547b72c688ca898625de459f93c2f98d6a2c64d51234655a25433111f27e9
