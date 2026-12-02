// Intègre le gabarit pendragon-fr au moteur de fiches — 2026-12-02, Claude Code (cahier des fiches,
// § 8.3), à la demande de David (« finir le pilote » Pendragon ; fiche livrée par GM-OS Studio le 02/12).
// Ajoute le gabarit livré, tel quel, avec `_builtin: true`, et monte BUILTIN_VERSION 31 → 32 : sans
// cela une bibliothèque déjà garnie ne le reçoit jamais. Les autres gabarits ne bougent pas.
// Usage : node outils/pendragon/integrer_au_moteur.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';

const moteur = 'docs/fiches/Character_Sheet_Manager.html';
const fichier = 'docs/fiches/Pendragon/pendragon-fiche-personnage-interactive.html';
const gabarit = JSON.parse(fs.readFileSync(fichier, 'utf8')
    .match(/<script\b[^>]*\bid=["']character-sheet-template["'][^>]*>([\s\S]*?)<\/script>/i)[1]).template;
assert.equal(gabarit.id, 'pendragon-fr');

let source = fs.readFileSync(moteur, 'utf8');
assert.ok(source.includes('const BUILTIN_VERSION=31;'), 'BUILTIN_VERSION attendu à 31');
const expression = /(<script id="builtinTemplates" type="application\/json">)([\s\S]*?)(<\/script>)/;
const bloc = source.match(expression);
const modeles = JSON.parse(bloc[2]);
assert.ok(!modeles.some(t => t.id === gabarit.id), `${gabarit.id} est déjà dans le moteur`);
const avant = structuredClone(modeles);
modeles.push({ ...gabarit, _builtin: true });
assert.deepEqual(modeles.slice(0, avant.length), avant);

source = source.replace(expression, () => bloc[1] + JSON.stringify(modeles).replaceAll('<', '\\u003c') + bloc[3]);
source = source.replace('/* 31 : Crimes, Dune et Star Trek, les flèches des champs nombre masquées (2026-11-27). */ const BUILTIN_VERSION=31;',
    () => '/* 31 : Crimes, Dune et Star Trek, les flèches des champs nombre masquées (2026-11-27). */ /* 32 : la fiche de Pendragon (2026-12-02). */ const BUILTIN_VERSION=32;');
assert.ok(source.includes('const BUILTIN_VERSION=32;'), 'la version doit monter à 32');
fs.writeFileSync(moteur, source);
console.log(JSON.stringify({ version: 32, ajoute: gabarit.id, gabarits: modeles.length }));
