---
title: "Symbaroum — campagne de test Les Cairns de Sève"
date: 2026-11-20
type: recette
jeux: ["Symbaroum"]
modules: []
---
# Symbaroum — campagne de test Les Cairns de Sève

Livraison du 20/11/2026 à la demande de David, avec le plugin **GM-OS Campagnes de test**. Statut : **LOT PRÉPARÉ**, sans recette humaine ni import par la fenêtre Electron. Aucune modification du pilote ou du code de l’application, aucun service lancé et aucune commande Git d’écriture.

## Fichiers à reprendre

- [ZIP complet](../../output/campagnes-tests/symbaroum/Symbaroum-Les-Cairns-de-Seve-Campagne-de-test.zip) : 6 817 147 octets, 89 fichiers et 88 empreintes internes vérifiées.
- [Guide d’import](../../output/campagnes-tests/symbaroum/LIRE-MOI.md).
- [Unique campagne](../../output/campagnes-tests/symbaroum/01-Symbaroum-Les-Cairns-de-Seve.gmos).
- [Rapport](../../output/campagnes-tests/symbaroum/RAPPORT-DE-VERIFICATION.md), [limites](../../output/campagnes-tests/symbaroum/ANOMALIES-CONNUES.md) et [états de référence](../../output/campagnes-tests/symbaroum/ETATS-DE-REFERENCE.md).
- Génération, scénario, matrice et contrôles : fichiers `symbaroum*` sous `outils/campagnes-de-recette/` ; copies et instructions de reproduction dans le ZIP.

SHA-256 ZIP : `a069526922137bcf674e889a58719c421b45ab57bdc06f794703e757bd59554a`.

SHA-256 campagne : `26d5c761a65cb357a4cc1882f75cd50ad2b0f0e312c622e197417bb35cf7a53a`.

Pilote réel inchangé : `Export Dirvers/Symbaroum_driver_gmos_1794393302585.gmos-driver`, version 2.0.0, ID `custom-1792493594094`, gabarit `tpl-1792493594094`. SHA-256 : `c46d4dd7730271d9602ab4ef9502e7dc4253310ce799de33009702c22fca0ebf`. Copie jointe au lot ; aucun remplacement effectué dans GM-OS.

## Contenu

Une seule campagne Nexus v1 : douze séances prévues, quatre actes narratifs, 36 scènes et un acte distinct « ATELIERS DE RECETTE — hors fiction » de huit ateliers. Intrigue originale de passage en lisière de Davokar, trois cairns, eau détournée, secours et garanties négociées ; quatre fins ouvertes. Aucun indice indispensable derrière un seul jet ni liaison d’artéfact ou sacrifice imposés.

Trois héros nouveaux rattachés au seul relevé de joueurs autorisé (p-1 Thomas D., p-2 Marie C., p-3 Lucas R.), trois personnages de recette, seize PNJ dont la sentinelle du bassin et le figurant d’atelier, dix lieux, 26 indices et quatre rencontres préparées. Les personnages de recette restent hors fiction. Profils avancés et adversaires aux valeurs choisies : pas de certification de création novice ou d’équilibrage officiel.

43 médias embarqués : bannière existante, dix plans SVG schématiques sans échelle, 24 pièces narratives, six cartouches typographiques et deux pièces de recette. Aucun portrait illustré ou son supplémentaire annoncé. Fiche HTML et correspondance courantes inchangées fournies séparément. Aucun module externe Symbaroum compatible inventé, aucune table Table-OS nécessaire.

55 cas humains sourcés, cahier, matrice et CSV initial **NON TESTÉ**. Sources : treize fiches du corpus marquées relues, manuel Symbaroum et fonctions natives. Aucune nouvelle relecture intégrale du livre PDF revendiquée.

## Vérification exécutée

- **103 contrôles Vitest ciblés réussis, aucun échec**, avec `--maxWorkers=4`, liés à l’empreinte finale : données et liens, champs exacts, fonctions de naissance/santé, règles Symbaroum, options, bourse, voyage, correspondance HTML pure et caviardage pur des marqueurs fictifs MJ/indices cachés.
- Import Nexus réel **en mémoire** sur profils fictifs : conservation des témoins existants ; sauvegarde construite puis acceptée par `validateSession`. Ce contrôle ne représente pas un import dans la fenêtre Electron.
- Restauration locale vérifiée sur la bourse de JET par `updateCharacter` puis sérialisation, avec note et héroïne témoins préservées. Aucun reset complet des suivis internes revendiqué.
- Contrôle structurel partiel de l’utilitaire du plugin réussi. 43 médias décodés/rendus hors ligne sous Edge ; onze planches relues par IA, sans débordement constaté. Relecture éditoriale de l’intrigue, alternatives et fins.
- ZIP rouvert indépendamment avec Python : CRC, 88 empreintes, unique `.gmos`, 55 résultats humains NON TESTÉ et pilote strictement identique à la source.

## À faire dans GM-OS

Fenêtre Electron : import, sauvegarde/rechargement, fiche HTML, droits visibles. Tablettes : Hub 360/768/1180, réseau, appareils physiques et secrets de séance ; le caviardage pur ne certifie pas le transport. Recette humaine, partie, IA/TTS et matériel : **NON EXÉCUTÉS**.

Les jours et historiques internes n’ont pas de reset local générique promis. Répéter les cas de jour à partir du jour courant J vers J+1, retirer seulement les Stigmates d’essai par les commandes disponibles et rétablir les champs scalaires concernés. Les relevés JSON internes ne sont pas des imports de remise à zéro ; Nexus Remplacer réimporte toute la campagne.

## Coexistence avec les autres travaux

Le registre `2026-08-23-chantiers-gares.md` est déjà modifié par un autre agent : laissé intact ; intégrer cette note lors de la consolidation par son écrivain. Les autres fichiers modifiés, notamment Alien et les composants d’interface, restent hors périmètre. Le pilote Symbaroum n’étant pas amélioré, aucune nouvelle réalisation n’est ajoutée à la synthèse des pilotes.
