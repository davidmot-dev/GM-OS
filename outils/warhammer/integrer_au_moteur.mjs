// Intègre le gabarit warhammer-v4-fr au moteur de fiches — 2026-12-31, Claude Code (cahier des fiches,
// § 8.3), à la demande de David (« oui, construis le pilote 2.0.0 et relie la fiche » ; fiche livrée par
// GM-OS Studio le 31/12). Ajoute le gabarit livré, tel quel, avec `_builtin: true`, et monte
// BUILTIN_VERSION 35 → 36 : sans cela une bibliothèque déjà garnie ne le reçoit jamais. Les autres
// gabarits ne bougent pas. Les fonds passent par la même borne que les autres
// (outils/fiches/alleger_les_fonds.mjs) : rejouer ce script-là après coup monterait la version deux fois.
// Usage : node outils/warhammer/integrer_au_moteur.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { allegerLesGabarits } from '../fiches/alleger_les_fonds.mjs';

const moteur = 'docs/fiches/Character_Sheet_Manager.html';
const fichier = 'docs/fiches/Warhammer/warhammer-v4-fiche-pj-interactive.html';
const gabarit = JSON.parse(fs.readFileSync(fichier, 'utf8')
    .match(/<script\b[^>]*\bid=["']character-sheet-template["'][^>]*>([\s\S]*?)<\/script>/i)[1]).template;
assert.equal(gabarit.id, 'warhammer-v4-fr');

let source = fs.readFileSync(moteur, 'utf8');
assert.ok(source.includes('const BUILTIN_VERSION=35;'), 'BUILTIN_VERSION attendu à 35');
const expression = /(<script id="builtinTemplates" type="application\/json">)([\s\S]*?)(<\/script>)/;
const bloc = source.match(expression);
const modeles = JSON.parse(bloc[2]);
assert.ok(!modeles.some(t => t.id === gabarit.id), `${gabarit.id} est déjà dans le moteur`);
const avant = structuredClone(modeles);
for (const r of await allegerLesGabarits([gabarit])) console.log(`${r.gabarit} · ${r.page} : ${Math.round(r.avant / 1024)} → ${Math.round(r.apres / 1024)} Ko`);
modeles.push({ ...gabarit, _builtin: true });
assert.deepEqual(modeles.slice(0, avant.length), avant);

source = source.replace(expression, () => bloc[1] + JSON.stringify(modeles).replaceAll('<', '\\u003c') + bloc[3]);
source = source.replace('const BUILTIN_VERSION=35;',
    () => '/* 36 : la fiche de personnage de Warhammer, 4e édition (2026-12-31). */ const BUILTIN_VERSION=36;');
assert.ok(source.includes('const BUILTIN_VERSION=36;'), 'la version doit monter à 36');
fs.writeFileSync(moteur, source);
console.log(JSON.stringify({ version: 36, ajoute: gabarit.id, gabarits: modeles.length }));
