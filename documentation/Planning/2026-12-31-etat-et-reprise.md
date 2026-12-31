---
title: "État et reprise — 31/12/2026"
date: 2026-12-31
type: note-du-jour
jeux: ["Warhammer"]
modules: ["Combat-OS"]
---

# État et reprise — 31/12/2026

## Production de GM-OS Studio

David demande le thème, la bannière, la référence visuelle et les fiches PJ depuis `docs/Reference/_Warhammer`.
[Registre §387](2026-08-23-chantiers-gares.md#387--warhammer--thème-bannière-identité-et-fiche-pj--31122026) · [livraison, galerie et ZIP](../../output/gmos-studio/warhammer/creation-20261231/README.md).

Thème parchemin, encre et métal patiné dans `docs/systems/warhammer/theme/` : trois ornements, une matière, quinze icônes SVG originales ; **validateur accepté, zéro erreur et zéro avertissement**. La bannière originale est dans `docs/systems/warhammer/Warhammer Band.webp` : **2 400 × 600 px et 118 542 octets**, recadrage et agrandissement de 10,5 % explicitement accepté par David. STYLE / AVOID de 41/12 mots, en anglais, livré séparément.

Fiche HTML autonome dans `docs/fiches/Warhammer/warhammer-v4-fiche-pj-interactive.html` : modèle neuf **`warhammer-v4-fr`**, **deux pages, 393 zones et 393 clés**, fonds WebP fidèles au PDF, sans recoloration. **Validateur accepté, zéro erreur**, deux avertissements attendus de modèle neuf et correspondance absente. Recette Edge hors ligne : aucune erreur JS ou requête réseau, toutes les clés passent l’import/export, sauvegarde et rechargement, refus d’import sans perte, réinitialisation annulée/confirmée, zoom et raccourcis, tablette tactile simulée, impression A4 sur deux pages. Zones examinées face au PDF. Pas de calcul ajouté ; les totaux se saisissent à la main. Pas de portrait ni piste de cases absents du document d’origine.

## Les PNJ cachés ne partent plus vers les tablettes (Claude Code)

David : « retire les PNJ cachés des tablettes », puis « retire-les aussi » pour les lieux non visités, la checklist et les notes de
séance, les favoris non partagés et leurs notes secrètes. Fait dans `src/modules/remote/logic/caviardageDesJoueurs.ts`, avec ses
essais ; détail au [registre § 1 bis](2026-08-23-chantiers-gares.md). Piège : un tri à
l'affichage cache une donnée à l'écran, pas sur l'appareil ; chercher **toutes** les portes d'une même donnée (ici quatre).

Autre piège : la question « GM-OS tourne-t-il ? » se repose après une reprise de contexte, et un script lancé par `node` qui
écrit dans `src/` ne déclenche pas la garde. Elle a été oubliée ce jour-là, sans dommage : l'application était fermée.

**Warhammer, T9** : thème accepté (0/0) et fiche acceptée (0 erreur, deux avertissements de modèle neuf), revérifiés. Le pilote
de David est exporté (`Warhammer_driver_gmos_1798675884019`, 1.0.0, forgé) : contrôlé, pas corrigé. Cinq erreurs de la Forge ;
aucun jet possible, les Compétences étant quatre blocs de texte ; formule des Points de Blessure rangée sous
`combat.combat`, où GM-OS ne la lit pas, et écrite sur les valeurs et non les Bonus (elle rendrait 120 au lieu de 12).

## Le pilote Warhammer 2.0.0 (Claude Code)

David : « oui, construis le pilote 2.0.0 et relie la fiche, gm-os est fermé ». Livré et commité, sauf le pilote, hors du dépôt :
`Export Dirvers/corriges/Warhammer-2.0.0.gmos-driver`, fiche HTML intégrée au moteur (version 36) et reliée, manuel, guide des
joueurs, synthèse ([registre § 386](2026-08-23-chantiers-gares.md#386--warhammer--le-jet-lopposition-et-le-coup-porté-spécifiés--30122026)).

Essayé par David le jour même : « les essais sont bons ». La suite est dans la section d'après.

À ne pas repayer :

- `outils/warhammer/finir_warhammer.mjs` se relance sans risque ; `integrer_au_moteur.mjs` a déjà tourné et monte la version du
  moteur : ne pas le relancer.
- Deux e2e qui ouvrent une tablette ne se lancent pas en même temps : la tablette de l'un a rejoint l'instance de l'autre, et
  l'essai a attendu quatre minutes sur « Aucun PJ détecté ».
- Une capture se relit avec sa légende : deux sur huit ne montraient pas ce qu'elles annonçaient.

## La campagne Warhammer vérifiée dans l'application (Claude Code)

David : « j'ai créé une campagne de test pour Warhammer, peux-tu vérifier que tout se comporte correctement ». Nouvel essai
`e2e/campagneDeRecetteWarhammer.spec.ts` : 56 cas du cahier joués sur 67, tous réussis
([détail et cas corrigés](2026-12-31-campagne-recette-warhammer.md#vérification-dans-lapplication--31122026)).

David, ensuite : « oui, corrige tout et commite, gm-os est fermé, codex a fini ». Corrigés : les Blessures d'un PNJ soigné ou blessé depuis
sa carte (Warhammer et RuneQuest), les noms de jauges illisibles, les cas faux du cahier ; lot régénéré et réemballé.

Puis : « oui, corrige la barre des PJ et pousse production ». Le chiffre saisi dans la barre s'écrit sur la fiche et au plateau
([registre § 1 bis](2026-08-23-chantiers-gares.md)).

Poussé sur `production` (`f439fbb9`), puis essayé par David : « les essais sont bons ».

À décider par David : les PNJ des autres jeux, qui naissent à 10 / 10 sans regarder leur fiche.

À ne pas repayer :

- Une même donnée à deux endroits : la santé d'un PNJ vit sur sa fiche et dans sa jauge. Chercher tous ses lecteurs avant de corriger un écrivain.
- Avant de rendre un écrivain plus complet, séparer les gestes des recopies : `syncCombatantToSession` part à chaque État posé, et
  aurait ramené sur la fiche les points de vie d'un plateau en retard.
- « Ce fichier n'existe pas » se vérifie par une recherche dans tout `src/` : `porteeDeLArme.ts` existait, dans Map-OS.
- Un cahier de recette peut se tromper : avant d'accuser GM-OS, relire la page du livre et le nom exact dans l'archive.
- Un échec d'essai se relit à l'écran d'abord : trois sur cinq étaient des attentes fausses de l'essai (Journal sans séance
  démarrée, « Métier » qui est une vraie Compétence, masque `•••••` pris pour un secret).

## La Corruption de Warhammer (Claude Code)

David : « oui, commite et pousse production et ensuite commence les trois rouges qui restent », puis « Oui, A avec C » sur les
maquettes. Lot A du [second chantier](2026-12-31-warhammer-magie-prieres-corruption.md) livré, T1 à T4 (registre § 389) : règles, deux
tables, pilote 2.1.0, carte au poste et sur la tablette, Sombre Pacte.

**Premier geste** : l'essai de David. Réimporter `Export Dirvers/corriges/Warhammer-2.1.0.gmos-driver` avec « Remplacer », exposer un
personnage, tirer une mutation, accepter un Sombre Pacte sur une tablette, dire une prière (ligne libre « Prière »), puis focaliser et lancer un Sort (lignes « Langue
(Magick) » et « Focalisation », un Sort avec son NI et « Projectile magique, Dégâts +4 » dans ses Effets), et porter le coup. Le lot B, les
prières, est livré aussi (T5 à T7) : bloc de la prière au poste et sur la tablette, Colère des dieux tirée au poste. Le lot C, la
magie, est livré (T8 à T11), Projectile magique compris. T12 aussi, les
silhouettes des créatures (champ « Silhouette » de la fiche d'une bête) ; ensuite T13, l'Empoignade, dont les
[trois maquettes](visuels/warhammer-empoignade-2026-12-31/README.md) sont choisies (A avec C).

À ne pas repayer :

- Un second champ de même nom dans le panneau de jet casse les essais qui le cherchent partout : viser l'étape ou la carte.
- La Chance et le Sombre Pacte ne se montrent que sous un Test raté : une capture doit forcer le dé, sinon elle peut les manquer.
- Une page de livre citée de mémoire se vérifie : l'Absolution est p. 185, pas p. 183.
- `sr-only` posé sur un `th` le sort du tableau et décale l'en-tête d'une colonne : le mettre sur un `span` dedans. Aucun essai ne le voyait, la capture oui.
- L'éditeur de fiche réécrit toute la fiche depuis sa dernière lecture (`CharacterSheetEditor.tsx`) : deux `ecrireSurLaFiche` dans le
  même geste perdent la première. Réunir les champs en une écriture, et essayer avec un `setValeurs({ ...valeurs, ...maj })`.
- En JavaScript, `\b` ne voit pas les lettres accentuées : `\bépée\b` ne trouve jamais « épée ». Écrire `(?<!\p{L})…(?!\p{L})` avec le drapeau `u`.
- Une liste visée par son rang (`select` puis `nth(1)`) change de sens dès qu'on en ajoute une avant : ARME-01 de la recette a échoué ainsi quand la
  Silhouette est arrivée. La viser par son nom.
- Une seconde tablette dans un essai veut son propre contexte de navigateur : une page de plus garde l'identité de la première.

## Reprendre

Les quatre livrables sont prêts à examiner dans la galerie. La bannière a été regardée entière et en en-têtes de 54 px aux largeurs 1 171 et 680 px ; le thème est montré dans une maquette locale, pas une capture de GM-OS. Georgia et Times New Roman sont des approximations système. L’essai par David dans l’application et sur sa tablette physique n’a pas été effectué.

*(Fait depuis par Claude Code : voir « Le pilote Warhammer 2.0.0 ».)* L’intégration de la fiche au moteur (`builtinTemplates`, version intégrée), la correspondance avec le pilote et le choix de la bannière et du STYLE / AVOID dans son éditeur ne sont pas faits par le constructeur. Le pilote reste celui du chantier [§386](2026-08-23-chantiers-gares.md#386--warhammer--le-jet-lopposition-et-le-coup-porté-spécifiés--30122026) ; son T9 n’est pas déclaré terminé par cette livraison. Conserver les clés du modèle lors de cette liaison, notamment les Atouts/Défauts de chaque arme.

Aucun changement dans `src/`, `electron/`, le moteur de fiches, les exports ou les données personnelles. Aucun paquet, service ou Git d’écriture. La modification préexistante de la note Clock-OS n’appartient pas à ce travail. La [note précédente](2026-12-30-etat-et-reprise.md) porte les développements du jet et du combat réalisés par l’autre agent, ainsi que les extractions Warhammer, Kult et Shaan.

## Points à conserver

La génération native a livré 2 172 × 724 px malgré le format demandé. Le fichier 4:1 n’a été agrandi qu’après l’accord explicite de David ; cette opération n’ajoute pas de détail. Les fonds de la fiche sont à 1 785 px et restent sous trois fois la largeur native ; ils pèsent 126 470 et 75 222 octets. L’alias PowerShell `npm` est bloqué par la politique des scripts ; `npm.cmd` et l’appel direct `node scripts/…` fonctionnent sans modifier cette politique.
