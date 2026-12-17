---
title: "L'Oracle ouvre le livre à la page — spécification, 06/12/2026"
date: 2026-12-06
type: chantier
jeux: []
modules: ["Oracle-et-IA"]
---
# L'Oracle ouvre le livre à la page — spécification, 06/12/2026

> Demande de David (06/12) : « continue dans l'ordre proposé » ; la ligne 156 du registre (« Les
> chemins des livres », § 220) gardait « à la demande : les citations de l'Oracle ». Choix de David
> le 06/12 : « Spécifier maintenant », puis « Index et fiches ».
> État : **livré, à essayer par David** (T1 à T5 faits le 06/12 ; reste T6, à l'écran) — registre § 327

## Ce qui existe déjà

- **« Livre, p. N »** (`forge/rules/components/LivreALaPage.tsx`, § 220, étape D) : ouvre le PDF à
  la page imprimée dans la fenêtre de lecture (`livres:ouvrir`, `electron/cheminsDesLivres.ts`) ; le
  chemin est relu dans `docs/systems/<jeu>/livres.json`, jamais reçu de l'écran. Sans PDF, ou hors
  du poste du meneur (pas de `window.appBridge.livres`), la page reste du texte. Branché dans la
  Forge, l'éditeur du pilote, l'atelier des adversaires et le catalogue — **pas dans l'Oracle**.
- **L'Oracle** (`ai/components/AIChatPanel.tsx`) montre sous sa réponse :
  - les **pastilles de source** : le nom de chaque fiche servie, « relue » ou « non relue », « ⚑ » ;
    rien ne dit ses pages ;
  - la rangée **« Le livre en parle »** : des entrées de l'index du livre (`chercherDansLIndex`,
    `electron/bookIndex.ts`), titre et page imprimée, **en texte**. L'entrée ne dit pas de quel
    livre elle vient : l'index est celui du dossier du corpus servi (`systems/<jeu>/index`, ou celui
    d'un supplément). **Corrigé le 06/12 en réalisant T2** : `ai:chercher-index` charge
    `systems/<id>/index`, et un supplément garde l'`id` de son jeu (`corpusDeSupplement`) ; l'index
    servi est donc **toujours celui du jeu**, et ses pages celles du livre de base.
- `livreDeLaFiche` (`forge/rules/livres.ts`) trouve le livre d'une fiche par son chemin
  (`…/supplements/<slug>/rules/…` ou le livre de base) ; `useLivresDuJeu` lit le registre d'un
  corpus.

## Le quoi

### Parcours

1. **En séance, le meneur demande à l'Oracle** « combien de Choc avant le KO ? » (Torg). La réponse
   arrive ; sous elle, « Le livre en parle : Choc **p. 117** ». Il clique « p. 117 » : le livre de
   base s'ouvre à la page 117 dans la fenêtre de lecture.
2. **Il veut vérifier la fiche qui a répondu** : il clique la pastille « sante-et-blessures.md » ;
   elle déplie les pages que cite la fiche, « p. 82 · p. 116 · p. 117 · p. 118 · p. 123 · p. 129 » ;
   chacune ouvre le livre de la fiche (base, ou supplément pour une fiche de
   `supplements/<slug>/rules/`).
3. **Sans PDF au registre**, les pages restent du texte, avec l'infobulle « Ajouter le PDF de ce
   livre » ; **sur la tablette**, les pages restent du texte.

### Critères d'acceptation

- C1 · Chaque page de « Le livre en parle » est un bouton qui ouvre **le livre de l'index servi**
  (base ou supplément) à cette page imprimée — essai.
- C2 · Une pastille de source se déplie et montre les pages citées par la fiche, sans doublon,
  triées ; une plage « p. 115-137 » donne sa première page — essai.
- C3 · Chaque page dépliée ouvre le livre **de la fiche** : base pour `systems/<jeu>/rules/`,
  supplément pour `supplements/<slug>/rules/` ; sinon, pas de bouton plutôt que le mauvais livre —
  essai.
- C4 · Sans chemin au registre, ou hors du poste du meneur, les pages restent du texte (infobulle) ;
  un livre injoignable le dit — essai (repris de `LivreALaPage`).
- C5 · Les gestes existants de la pastille (« non relue », « relue », « ⚑ ») ne changent pas — essai.
- C6 · Rien n'est lu tant que la pastille n'est pas dépliée ; une fiche illisible le dit — essai.
- C7 · Dans GM-OS, une question à l'Oracle sur Torg, puis le bouton d'une page, puis une fiche
  d'Alien d'un supplément — **à l'écran par David**.

### Hors champ

- Les « (p. N) » écrits dans la réponse elle-même (décision du 06/12 : « Index et fiches »).
- La tablette des joueurs : le livre s'ouvre sur le poste du meneur seulement.
- L'Oracle NotebookLM (`nlm`), qui ne sert pas de fiches du dépôt.

### Ce que David garde

- Rien de neuf à sauver : le registre des livres existe ; aucun magasin ne change.

## Décisions

- 06/12 — David, ligne 156 : « Spécifier maintenant ».
- 06/12 — David : « Index et fiches » → les pages de « Le livre en parle » et celles des fiches
  sources ; pas celles du texte de la réponse.
- 06/12 — constaté en réalisant T2 : l'Oracle ne lit que l'index du jeu ; C1 se lit donc « ouvre
  le livre de base du jeu servi ». Les pages d'une fiche de supplément (C3) ouvrent bien le
  supplément. Un jeu à deux volumes sous la même clé (Rêve de Dragon) ouvre le premier : l'index ne
  dit pas de quel volume vient l'entrée.
- 06/12 — GM-OS fermé (réponse de David « Fermé ») avant T1.
- Détail, mon choix, à revoir par David : une fiche qui cite plus de douze pages n'en montre que les
  douze premières, puis « … » (les fiches relues citent rarement plus de dix pages).

## Le comment

### Fichiers et réutilisation

- `src/modules/ai/AIService.ts` : le verdict (`leLivreEnParle`) porte aussi **la clé du livre** de
  l'index servi, tirée de `ragService.dernierCorpus` (`systems/<jeu>` → `jeu`,
  `systems/<jeu>/supplements/<slug>` → `<slug>`), et la racine `systems/<jeu>`.
- `src/modules/ai/components/AIChatPanel.tsx` : le registre des livres du corpus servi
  (`useLivresDuJeu`) ; `LivreALaPage` dans « Le livre en parle » (`source = { cle, page }`) ; la
  pastille dépliable et ses pages (`source = { fiche: chemin, page }`).
- `src/modules/forge/rules/livres.ts` : `pagesCiteesParLaFiche(contenu)` (nouvelle, pure), sur le
  motif de `pagesInvraisemblables` (`electron/bookIndex.ts`) — on n'importe pas `electron/` dans
  l'écran ; le motif est repris et testé des deux côtés sur les mêmes cas.
- Lecture de la fiche au dépli : `window.appBridge.ai.readDoc(chemin)`, comme `useLivresDuJeu`.

### Données : qui lit, qui écrit

- Le registre des livres : lu seulement. Le verdict de l'Oracle : écrit par `AIService`, lu par le
  panneau, comme aujourd'hui. Aucun magasin.

### Risques GM-OS (cochés)

- [x] Fenêtres multiples : aucune écriture ; le hub n'a pas le pont des livres (texte seul).
- [x] Chemin de données : `electron/` ne change pas (`livres:ouvrir` tel quel).
- [x] Tablettes : texte seul (C4).
- [x] Ports : sans objet.
- [x] Textes : en français dans le composant ; deux régimes à l'écran (C7).
- [x] Échap et surcouches : pas de surcouche ; le dépli est un `aria-expanded`.

### Écran : prompt Stitch

Pas d'écran neuf : le bouton prend la place du « p. N » déjà affiché, et la pastille se déplie sur
place — même décision que l'étape D du 06/11 (« sans maquette Stitch »).

### Essais

- `npx vitest run --maxWorkers=4 src/modules/forge/rules/livres.test.ts
  src/modules/ai/components/AIChatPanel.test.tsx src/modules/forge/rules/components/LivreALaPage.test.tsx`
  — `AIChatPanel.test.tsx` est **nouveau** : le panneau n'a pas encore d'essai.
  (et l'essai du service si le verdict change de forme).
- `npx tsc -b` ; eslint sur les fichiers touchés.

## Tâches

- [x] T1 · `pagesCiteesParLaFiche` — `livres.ts` · couvre C2 · essai : `livres.test.ts` (5 cas, dont
      la fiche Torg des blessures : p. 82 · 116 · 117 · 118 · 123 · 129) · fait le 06/12
- [x] T2 · Le verdict porte le livre de l'index servi (`livreDeLIndex`, par `livreDeLIndexServi`
      dans `livres.ts`) — `AIService.ts` · couvre C1 · essai : `livres.test.ts` (2 cas) · fait le 06/12
- [x] T3 · « Le livre en parle » en boutons — `LeLivreEnParle` (`ai/components/PagesDuLivre.tsx`),
      registre lu par `useLivresDeLaRacine` · couvre C1, C4 · essais : `PagesDuLivre.test.tsx`,
      `AIChatPanel.test.tsx` · fait le 06/12
- [x] T4 · La pastille dépliable et ses pages — `PagesDeLaFiche`, nom de la pastille en bouton
      `aria-expanded` dans `AIChatPanel.tsx` · couvre C2, C3, C5, C6 · essais : `PagesDuLivre.test.tsx`
      (6 cas), `AIChatPanel.test.tsx` (3 cas, premier essai du panneau) · fait le 06/12
- [x] T5 · Manuel `80-Oracle-poser-une-question.md` (§ « Ouvrir le livre à la page »), plan des
      chemins des livres ; registre · fait le 06/12
- [ ] T6 · Essai à l'écran : Torg, puis une fiche d'un supplément d'Alien · couvre C7 · à essayer par
      David

**Vérifié le 06/12** : `npx vitest run --maxWorkers=4 src/modules/ai src/modules/forge/rules` (73
fichiers, 965 essais verts), `electron/racineDuCorpus.test.ts`, `electron/renvoiAuLivre.test.ts`,
`electron/bookIndex*` (73 verts) ; `npx tsc -b` et eslint propres sur les fichiers touchés.

## Analyse

- 06/12 — relecture croisée :
  1. Chaque critère a sa tâche et son essai ; C7 est à l'écran par David.
  2. Aucune tâche sans critère.
  3. Aucune contradiction : le chemin du livre reste lu par le processus principal (étape C) ; pas
     de maquette, comme l'étape D.
  4. Aucun `[À TRANCHER]` de périmètre ; un détail choisi par moi (douze pages au plus).
  5. `git status` : `AIChatPanel.tsx`, `AIService.ts` et `livres.ts` ne sont pas en cours chez
     l'autre agent.
- Résumé : 7 critères, 6 tâches ; T1 à T4 touchent `src/` ; David essaie C7.
