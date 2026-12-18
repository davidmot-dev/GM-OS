/**
 * Essais des contrôles du cerveau — 2026-12-18.
 *
 * `node --test scripts/cerveau/en-tetes-des-notes.test.mjs` (moteur d'essai de Node, sans Vitest
 * ni paquet ; Vitest ne parcourt que `src/` et `electron/`).
 *
 * David, le 18/12 : « complète les règles, le script et répare les oublis ». Chaque règle a son
 * essai qui refuse ET son essai qui passe : *une garde qui refuse tout ressemble à une garde qui
 * marche.* Le dépôt de chaque essai est un petit cerveau fictif, écrit dans un dossier temporaire.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { controlerLeCerveau } from './en-tetes-des-notes.mjs';

const ENTETE = (jeux = '[]', modules = '[]') =>
  `---\ntitle: "x"\ndate: 2026-12-18\ntype: chantier\njeux: ${jeux}\nmodules: ${modules}\n---\n`;

/** Un cerveau complet et juste ; `changer` retouche des fichiers avant le contrôle. */
function cerveau(changer = {}) {
  const racine = mkdtempSync(join(tmpdir(), 'cerveau-'));
  const fichiers = {
    'documentation/README.md': '[note](./Planning/2026-12-18-etat-et-reprise.md)\n',
    'documentation/Planning/INDEX.md':
      '[a](2026-12-18-etat-et-reprise.md) [r](2026-08-23-chantiers-gares.md) [d](2026-12-17-etat-et-reprise.md)\n',
    'documentation/Planning/2026-12-17-etat-et-reprise.md': ENTETE(),
    'documentation/Planning/2026-12-18-etat-et-reprise.md': ENTETE('["Dune"]', '["Map-OS"]'),
    'documentation/Planning/2026-08-23-chantiers-gares.md': `${ENTETE()}### 359 · Dune fini — 18/12/2026\n`,
    'documentation/Planning/Archive/INDEX.md': '[v](2026-01-01-vieux.md)\n',
    'documentation/Planning/Archive/2026-01-01-vieux.md': ENTETE(),
    'documentation/Cerveau/00-Accueil.md': [
      '[jour](../Planning/2026-12-18-etat-et-reprise.md)',
      '[carte](Modules/Map-OS.md)',
      '| Jeu | page |',
      '| Dune | [page du jeu](Jeux/Dune.md) |',
      '',
    ].join('\n'),
    'documentation/Cerveau/Jeux/INDEX.md': '[Dune](Dune.md)\n',
    'documentation/Cerveau/Jeux/Dune.md': '---\ntitle: Dune\n---\nVoir le § 359.\n',
    'documentation/Cerveau/Modules/INDEX.md': '[Map-OS](Map-OS.md)\n',
    'documentation/Cerveau/Modules/Map-OS.md': '---\ntitle: Map-OS — le plateau\n---\n',
    'documentation/Cerveau/Tableaux/Notes-par-jeu.base': '- jeux.contains("Dune")\n',
    'documentation/Cerveau/Tableaux/Notes-par-module.base': '- modules.contains("Map-OS")\n',
    ...changer,
  };
  for (const [chemin, texte] of Object.entries(fichiers)) {
    if (texte === null) continue;
    mkdirSync(dirname(join(racine, chemin)), { recursive: true });
    writeFileSync(join(racine, chemin), texte, 'utf8');
  }
  return racine;
}

function regles(changer) {
  const racine = cerveau(changer);
  try {
    return controlerLeCerveau(racine).map((c) => c.regle);
  } finally {
    rmSync(racine, { recursive: true, force: true });
  }
}

test('un cerveau tenu ne donne aucun constat', () => {
  assert.deepEqual(regles(), []);
});

test('une note de Planning absente de son index est signalée', () => {
  assert.deepEqual(regles({ 'documentation/Planning/2026-12-18-video.md': ENTETE() }), ['index']);
});

test('une note archivée absente de l’index des archives est signalée', () => {
  assert.deepEqual(regles({ 'documentation/Planning/Archive/2026-02-02-autre.md': ENTETE() }), ['index']);
});

test('le README qui vise une ancienne note du jour est signalé', () => {
  assert.deepEqual(regles({ 'documentation/README.md': '[note](./Planning/2026-12-17-etat-et-reprise.md)\n' }), [
    'note-du-jour',
  ]);
});

test('une page de jeu sans ligne d’accueil, sans index ni vue est signalée trois fois', () => {
  const r = regles({ 'documentation/Cerveau/Jeux/Torg.md': '---\ntitle: Torg Eternity\n---\n' });
  assert.deepEqual(r, ['jeu', 'jeu', 'jeu']);
});

test('un jeu inconnu du script est signalé', () => {
  const r = regles({
    'documentation/Cerveau/Jeux/Inconnu.md': '---\ntitle: Jeu Inconnu\n---\n',
    'documentation/Cerveau/Jeux/INDEX.md': '[Dune](Dune.md) [I](Inconnu.md)\n',
    'documentation/Cerveau/00-Accueil.md':
      '[jour](../Planning/2026-12-18-etat-et-reprise.md) [carte](Modules/Map-OS.md)\n| Dune | [p](Jeux/Dune.md) |\n| Jeu Inconnu | [p](Jeux/Inconnu.md) |\n',
    'documentation/Cerveau/Tableaux/Notes-par-jeu.base': '- jeux.contains("Dune")\n- jeux.contains("Jeu Inconnu")\n',
  });
  assert.deepEqual(r, ['jeu']);
});

test('l’accueil peut abréger un nom, pas nommer un autre jeu', () => {
  const ligne = (nom) => ({
    'documentation/Cerveau/00-Accueil.md': `[jour](../Planning/2026-12-18-etat-et-reprise.md) [carte](Modules/Map-OS.md)\n| ${nom} | [p](Jeux/Dune.md) |\n`,
  });
  assert.deepEqual(regles(ligne('Du')), []);
  assert.deepEqual(regles(ligne("L'Appel de Cthulhu")), ['jeu']);
});

test('une page de module sans vue de tableau est signalée', () => {
  assert.deepEqual(regles({ 'documentation/Cerveau/Tableaux/Notes-par-module.base': '' }), ['module']);
});

test('un en-tête qui nomme un jeu ou un module sans page est signalé', () => {
  const r = regles({ 'documentation/Planning/2026-12-18-etat-et-reprise.md': ENTETE('["Dune 2"]', '["Carte"]') });
  assert.deepEqual(r, ['en-tete', 'en-tete']);
});

test('une section du registre qui nomme un jeu doit être citée sur sa page', () => {
  assert.deepEqual(regles({ 'documentation/Cerveau/Jeux/Dune.md': '---\ntitle: Dune\n---\nVoir le § 3590.\n' }), [
    'registre',
  ]);
});

test('une section antérieure au cerveau n’est pas exigée', () => {
  const registre = `${ENTETE()}### 359 · Dune fini — 18/12/2026\n### 100 · Dune ancien — 01/09/2026\n`;
  assert.deepEqual(regles({ 'documentation/Planning/2026-08-23-chantiers-gares.md': registre }), []);
});
