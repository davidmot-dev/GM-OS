# NOC-M2 — Sources et factions de la Cabale

Demande et arbitrage de David, 28/11/2026. `regles.mjs` et `moteur.mjs` sont purs : aucun
accès disque, service, horloge ou tirage. Le service natif sérialise leurs commandes et filtre
les projections. La vue joueur ne reçoit ni état brut, ni Contacts, ni journal, ni notes privées.

## Sources et périmètre

*Diffractions obsidionales*, p. 128–135, lues directement ; p. 129/130/134 contrôlées en image.
Marqué = 1 + Menace, Exclusion à 5, petite Faveur 1 = −2 Traque, grande 3 = −1 Séquelle et perte
d’un Contact. David autorise le cumul dans une même faction et choisit le Contact perdu parmi
les contributeurs. La baisse de Séquelles n’abaisse pas de nouveau la Traque courante.

Quatre exemples sourcés, Sources libres et factions adaptables. Pas de catalogue complet, ni
de règles complètes des *Lueurs obsidionales*, ni d’attribution automatique de Source aux jets.
Conséquences spéciales et Séquelles de seuil : décisions de la Loi, rappelées à l’écran.
Les limites numériques du validateur sont des bornes techniques ; aucun plafond de Traque
supplémentaire n’est présenté comme une règle du supplément.

## Une seule autorité sur les Faveurs

`Campaign.groupe.sheetData` porte les vrais Atouts et Faveurs. Le reflet du module est une
projection ; il ne paie rien. Le moteur prépare une intention et un état candidat, sans encore
modifier ses Sources/pistes. Le poste relit la fiche et la Menace avant confirmation.

Protocole : intention persistée par `ServiceDesModules` → comparaison de l’empreinte native →
fiche et reçu dans la même mutation → `confirmerEcritureDeSession` relit IndexedDB →
`acquitterFiche` termine le moteur. Une panne conserve les preuves ; reprise sans second débit.
Annuler n’est possible sans débit que si aucun reçu n’existe, absence elle aussi attestée par
relecture. Avec reçu, même la demande d’annulation termine l’action déjà payée.

Les reçus `__nocRecusSources1` ne sont pas tronqués ni modifiables. Une ancienne fiche les
conserve ; une fiche HTML ou un message distant ne peut les fabriquer. Leurs événements de
perte/remplacement déterminent les Contacts perdus ; Nouveau scénario ne les recrée pas.
Le remplacement est explicite, rend deux Faveurs et demande une nouvelle affectation.

Les deltas de contribution retirent/rendent uniquement les gains de Sources, y compris à
l’Exclusion. Le rattachement « déjà compris » enregistre un apport existant sans le doubler.
Les réserves de support gardent leur reste ; les jets bornent leur disponibilité à l’Atout
courant, sans recharge lorsqu’une Source revient.

## Reproduire

Sous PowerShell, utiliser `npx.cmd` si la stratégie locale bloque `npx.ps1` :

```powershell
node --test outils/noc/sources/sources.test.mjs
npx.cmd vitest run --maxWorkers=4 electron/modulesDuJeu/nocSources.test.ts src/modules/modulesDuJeu/sourcesNoc src/modules/session/logic/recusDesSourcesNoc.test.ts
npx.cmd tsc -b
node outils/noc/sources/capturer.mjs
node outils/noc/sources/livrer-pilote.mjs
```

La capture ouvre Edge sans affichage, sur un fichier local, HTTP bloqué ; elle ne lance pas
GM-OS. Fiche et persistance y sont fictives, protocole/règles/composants réels. Les polices de
repli sont utilisées si Oswald/Crimson Pro ne sont pas disponibles. La vraie persistance
IndexedDB, l’import Electron et les tablettes se vérifient séparément avec la
[notice de livraison](../../../output/modules-noc/sources/LIRE-MOI.md).
