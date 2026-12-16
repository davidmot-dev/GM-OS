/**
 * Essais du crochet `pre-push` — 2026-12-16.
 *
 * `node --test scripts/hooks/pre-push.test.mjs` (moteur d'essai de Node, sans Vitest ni paquet ;
 * Vitest ne parcourt que `src/` et `electron/`).
 *
 * Le 13/12, deux commits faits PENDANT la validation d'un push sont partis avec lui : le crochet
 * avait validé `18bdcf26`, git a affiché `0730ff10..18bdcf26`, et GitHub a reçu `7d53d05a`. Par
 * HTTPS, git confie au transport le NOM de la branche, pas le commit validé : le nom est relu au
 * moment d'envoyer. Le crochet relit donc la branche après la validation et refuse si elle a bougé.
 *
 * Chaque essai pousse pour de bon, vers un dépôt nu temporaire, avec le crochet tel qu'il est sur
 * le disque (`core.hooksPath`) et un `npm run validate` de remplacement.
 * ⚠️ *Une garde qui refuse tout ressemble à une garde qui marche* : le refus a son pendant qui passe.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CROCHETS = dirname(fileURLToPath(import.meta.url));

// ⛔ Lancé depuis un push (la validation passe par ici si un jour elle le parcourt), l'environnement
// peut porter `GIT_DIR` vers le VRAI dépôt : sans ce nettoyage, le commit de l'essai y tomberait.
const env = Object.fromEntries(Object.entries(process.env).filter(([cle]) => !/^GIT_/i.test(cle)));
env.GMOS_SANS_NOTEBOOKLM = '1';

const git = (cwd, ...args) => spawnSync('git', args, { cwd, env, encoding: 'utf8', timeout: 120_000 });

function preparer(scriptDeValidation) {
    const racine = mkdtempSync(join(tmpdir(), 'gmos-pre-push-'));
    const distant = join(racine, 'distant.git');
    const local = join(racine, 'local');
    git(racine, 'init', '-q', '--bare', '-b', 'production', distant);
    git(racine, 'init', '-q', '-b', 'production', local);
    for (const [cle, valeur] of [
        ['user.name', 'essai'], ['user.email', 'essai@exemple.invalid'],
        ['core.hooksPath', CROCHETS], ['commit.gpgsign', 'false'],
    ]) git(local, 'config', cle, valeur);
    git(local, 'remote', 'add', 'origin', distant);
    writeFileSync(join(local, 'package.json'), JSON.stringify({ scripts: { validate: scriptDeValidation } }));
    git(local, 'add', 'package.json');
    git(local, 'commit', '-q', '-m', 'premier');
    return { racine, distant, local };
}

const pointe = (cwd, ref) => git(cwd, 'rev-parse', '--verify', '--quiet', ref).stdout.trim();

test('un commit fait pendant la validation : le push est refusé, rien ne part', () => {
    const { racine, distant, local } = preparer('git commit --allow-empty -q -m pendant-la-validation');
    try {
        const valide = pointe(local, 'HEAD');
        const push = git(local, 'push', 'origin', 'production');
        assert.notEqual(push.status, 0, push.stdout + push.stderr);
        assert.match(push.stdout + push.stderr, /a bouge pendant la validation/);
        assert.notEqual(pointe(local, 'HEAD'), valide, 'la validation de remplacement a bien commité');
        assert.equal(pointe(distant, 'refs/heads/production'), '', 'rien ne doit être arrivé');
    } finally {
        rmSync(racine, { recursive: true, force: true });
    }
});

test('une branche qui ne bouge pas : le push passe, le distant reçoit le commit validé', () => {
    const { racine, distant, local } = preparer('node -e ""');
    try {
        const push = git(local, 'push', 'origin', 'production');
        assert.equal(push.status, 0, push.stdout + push.stderr);
        assert.equal(pointe(distant, 'refs/heads/production'), pointe(local, 'HEAD'));
    } finally {
        rmSync(racine, { recursive: true, force: true });
    }
});

test('une branche distante supprimée : rien à relire, le push passe', () => {
    const { racine, distant, local } = preparer('node -e ""');
    try {
        assert.equal(git(local, 'push', 'origin', 'production:refs/heads/a-retirer').status, 0);
        const push = git(local, 'push', 'origin', ':refs/heads/a-retirer');
        assert.equal(push.status, 0, push.stdout + push.stderr);
        assert.equal(pointe(distant, 'refs/heads/a-retirer'), '');
    } finally {
        rmSync(racine, { recursive: true, force: true });
    }
});
