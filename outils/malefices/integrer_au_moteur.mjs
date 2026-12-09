// Intègre les deux fiches de Maléfices au moteur de fiches — 2026-12-09, Claude Code, à la demande
// de David (« oui aux deux, relie »). La fiche de PJ (malefices-fr) est reliée au pilote par
// docs/systems/malefices/fiche/correspondance.json ; la fiche de suivi du meneur
// (malefices-meneur-fr), un tableau de trois personnages, entre au moteur seule, sans être reliée.
// Ajoute les gabarits livrés, tels quels, avec `_builtin: true`, et monte BUILTIN_VERSION 33 → 34 :
// sans cela une bibliothèque déjà garnie ne les reçoit jamais. Les autres gabarits ne bougent pas.
// Les fonds de page sont allégés au passage (outils/fiches/alleger_les_fonds.mjs, même réglage) :
// rejouer ce script-là après coup monterait la version une seconde fois.
// Usage : node outils/malefices/integrer_au_moteur.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { allegerLesGabarits } from '../fiches/alleger_les_fonds.mjs';

const moteur = 'docs/fiches/Character_Sheet_Manager.html';
const fiches = [
    ['docs/fiches/Malefices/malefices-fiche-personnage-interactive.html', 'malefices-fr'],
    ['docs/fiches/Malefices/malefices-suivi-meneur-interactif.html', 'malefices-meneur-fr'],
];
const gabarits = fiches.map(([fichier, id]) => {
    const gabarit = JSON.parse(fs.readFileSync(fichier, 'utf8')
        .match(/<script\b[^>]*\bid=["']character-sheet-template["'][^>]*>([\s\S]*?)<\/script>/i)[1]).template;
    assert.equal(gabarit.id, id);
    return gabarit;
});

let source = fs.readFileSync(moteur, 'utf8');
assert.ok(source.includes('const BUILTIN_VERSION=33;'), 'BUILTIN_VERSION attendu à 33');
const expression = /(<script id="builtinTemplates" type="application\/json">)([\s\S]*?)(<\/script>)/;
const bloc = source.match(expression);
const modeles = JSON.parse(bloc[2]);
const avant = structuredClone(modeles);
const allege = await allegerLesGabarits(gabarits);
for (const r of allege) console.log(`${r.gabarit} · ${r.page} : ${r.definition}, ${Math.round(r.avant / 1024)} → ${Math.round(r.apres / 1024)} Ko`);
for (const gabarit of gabarits) {
    assert.ok(!modeles.some(t => t.id === gabarit.id), `${gabarit.id} est déjà dans le moteur`);
    modeles.push({ ...gabarit, _builtin: true });
}
assert.deepEqual(modeles.slice(0, avant.length), avant);

source = source.replace(expression, () => bloc[1] + JSON.stringify(modeles).replaceAll('<', '\\u003c') + bloc[3]);
source = source.replace('const BUILTIN_VERSION=33;',
    () => '/* 34 : les fiches de Maléfices, celle du joueur et le suivi du meneur (2026-12-09). */ const BUILTIN_VERSION=34;');
fs.writeFileSync(moteur, source);
console.log(JSON.stringify({ version: 34, ajoutes: gabarits.map(g => g.id), gabarits: modeles.length }));
