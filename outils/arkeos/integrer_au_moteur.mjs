// Intègre le gabarit arkeos-adventures-fr au moteur de fiches — 2026-12-17, Claude Code (cahier des
// fiches, § 8.3), à la demande de David (« /finir-un-pilote Arkéos », fiche livrée par GM-OS Studio le 17/12).
// Ajoute le gabarit livré avec `_builtin: true`, et monte BUILTIN_VERSION 34 → 35 : sans cela une
// bibliothèque déjà garnie ne le reçoit jamais. Les autres gabarits ne bougent pas.
//
// Les Traits et la Réminiscience sont des cases nombre de 15 à 18 px : avec les flèches du champ et la
// marge du moteur, le chiffre n'y tient plus (la garde « les chiffres des fiches » de
// electron/correspondanceDesFiches.test.ts, Traveller et Crimes, 27/11). La règle qui masque les flèches
// et la marge s'ajoute au `customCss`, dans la fiche copiée sous docs/fiches/Arkeos/ comme dans le
// moteur, pour qu'ils restent identiques. La livraison d'origine (output/gmos-studio/) ne change pas.
//
// Rejouable : un gabarit déjà intégré est remplacé, la version ne monte qu'une fois.
// Usage : node outils/arkeos/integrer_au_moteur.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';

const moteur = 'docs/fiches/Character_Sheet_Manager.html';
const fichier = 'docs/fiches/Arkeos/arkeos_fiche_heros_interactive.html';
const ID = 'arkeos-adventures-fr';
const CHIFFRES = ` .sheet[data-template="${ID}"] input[type=number]{appearance:textfield;-moz-appearance:textfield;}`
    + ` .sheet[data-template="${ID}"] input[type=number]::-webkit-inner-spin-button,.sheet[data-template="${ID}"] input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0;}`
    + ` .sheet[data-template="${ID}"] .trait{padding:0;}`;

// 1. La fiche copiée : la règle des chiffres dans son manifeste.
const expressionDeLaFiche = /(<script\b[^>]*\bid=["']character-sheet-template["'][^>]*>)([\s\S]*?)(<\/script>)/i;
let fiche = fs.readFileSync(fichier, 'utf8');
const blocDeLaFiche = fiche.match(expressionDeLaFiche);
const manifeste = JSON.parse(blocDeLaFiche[2]);
const gabarit = manifeste.template;
assert.equal(gabarit.id, ID);
if (!String(gabarit.customCss ?? '').includes('::-webkit-inner-spin-button')) {
    gabarit.customCss = String(gabarit.customCss ?? '') + CHIFFRES;
    fiche = fiche.replace(expressionDeLaFiche, () => blocDeLaFiche[1] + JSON.stringify(manifeste, null, 2).replaceAll('<', '\\u003c') + blocDeLaFiche[3]);
    fs.writeFileSync(fichier, fiche);
}

// 2. Le moteur : le gabarit tel que la fiche le porte désormais.
let source = fs.readFileSync(moteur, 'utf8');
const expression = /(<script id="builtinTemplates" type="application\/json">)([\s\S]*?)(<\/script>)/;
const bloc = source.match(expression);
const modeles = JSON.parse(bloc[2]);
const deja = modeles.findIndex(t => t.id === ID);
const autres = modeles.filter(t => t.id !== ID);
if (deja >= 0) modeles[deja] = { ...gabarit, _builtin: true };
else modeles.push({ ...gabarit, _builtin: true });
assert.deepEqual(modeles.filter(t => t.id !== ID), autres);

source = source.replace(expression, () => bloc[1] + JSON.stringify(modeles).replaceAll('<', '\\u003c') + bloc[3]);
if (source.includes('const BUILTIN_VERSION=34;')) {
    source = source.replace('const BUILTIN_VERSION=34;',
        () => '/* 35 : la fiche de héros d\'Arkeos Adventures (2026-12-17). */ const BUILTIN_VERSION=35;');
}
assert.ok(source.includes('const BUILTIN_VERSION=35;'), 'BUILTIN_VERSION attendu à 35');
fs.writeFileSync(moteur, source);
console.log(JSON.stringify({ version: 35, integre: ID, remplace: deja >= 0, gabarits: modeles.length }));
