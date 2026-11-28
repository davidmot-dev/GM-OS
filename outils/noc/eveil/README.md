# Éveil et Transcendance — NOC-M4

Livre de base p. 200–209 et 262–263, relu directement. Dessin choisi par David le 28/11 ;
livraison préparée le 29/11. [Spécification](../../../documentation/Planning/2026-11-28-noc-eveil-et-transcendance.md).

- `regles.mjs` : 28 Talents et neuf effets de création sourcés, coût fixe 2, reflet de fiche.
- `moteur.mjs` : dossiers/jalons privés, illumination historique, attestations, projets,
  intentions et acquittements, réalisation différée, copies révélées figées et retraits.
- `src/modules/session/logic/recusEveilNoc.ts` : réserve native unique, reçu immuable,
  reprise sans double débit. Aucune réserve de Progression propre au module.
- `recette.mjs`/`apercu.tsx` : données fictives et vrai parcours hors ligne, sans profil de David.

Commandes depuis la racine :

```powershell
node --test outils/noc/eveil/eveil.test.mjs
npx.cmd vitest run --maxWorkers=4 src/modules/modulesDuJeu/eveilNoc electron/modulesDuJeu/nocEveil.test.ts src/modules/system/archive/nocEveilDuBundle.test.ts
npx.cmd tsc -b
node outils/noc/eveil/capturer.mjs
node outils/noc/eveil/livrer-pilote.mjs
node outils/noc/eveil/verifier-livraison.mjs
```

Le livre n’impose pas de jauge d’Éveil : jalons libres et révélations explicites. Une illumination
historique n’est ni le solde de Progression ni un état « Éveillé ». Les Merveilles et Prodiges
sont payés avant leur réalisation à l’intermède. Même règle d’accès pour une fonction, selon
l’arbitrage de David. Les cinq fonctions fixes et les effets fixes de Merveille sont dédupliqués ;
pour Objet légendaire/Agrément, la Loi nomme et vérifie l’effet précis. Pas d’analyse sémantique
inventée pour départager deux libellés équivalents.

Les écritures sont réservées au poste MJ ; les vues de tablette sont filtrées avant transport.
Le corpus `la-transcendance-l-eveil.md` reste `relu: false` : les mentions de Synchrones,
fatigue et dommages qu’il mêle n’ont pas été toutes vérifiées pour ce lot.

Voir [notice et limites des essais](../../../output/modules-noc/eveil/LIRE-MOI.md).
