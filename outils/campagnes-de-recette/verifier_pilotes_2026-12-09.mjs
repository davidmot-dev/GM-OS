// Contrôle des quatre pilotes corrigés le 09/12/2026 (registre § 337) : NOC 2.5.0, Cthulhu Hack 1.4.0,
// Nephilim 2.1.0, Rêve de Dragon 2.1.0. Pour chacun : `controlerLePilote` sans constat nouveau par
// rapport à sa base, identifiants gardés, et le changement lui-même vérifié.
// Usage (depuis la racine) : node outils/campagnes-de-recette/verifier_pilotes_2026-12-09.mjs
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
import './charger-typescript.mjs';

registerHooks({
    load(url, c, suivant) {
        return url.endsWith('.json')
            ? { format: 'module', source: `export default ${fs.readFileSync(new URL(url), 'utf8')};`, shortCircuit: true }
            : suivant(url, c);
    },
});
const { controlerLePilote } = await import('../../src/modules/forge/rules/controlesDuPilote.ts');
const { suitesDuJet } = await import('../../src/modules/dice/suitesDesCritiques.ts');

const lire = chemin => JSON.parse(new AdmZip(chemin).readAsText('state.json'));
const C = 'Export Dirvers/corriges';
const PAIRES = [
    ['NOC', `${C}/NOC-2.4.0.gmos-driver`, `${C}/NOC-2.5.0.gmos-driver`, '2.5.0'],
    ['Cthulhu Hack', `${C}/Cthulhu-Hack-1.3.0.gmos-driver`, `${C}/Cthulhu-Hack-1.4.0.gmos-driver`, '1.4.0'],
    ['Nephilim', 'Export Dirvers/Nephilim_driver_gmos_1794393288744.gmos-driver', `${C}/Nephilim-2.1.0.gmos-driver`, '2.1.0'],
    ['Rêve de Dragon', 'Export Dirvers/RDD_driver_gmos_1794393337650.gmos-driver', `${C}/Reve-de-Dragon-2.1.0.gmos-driver`, '2.1.0'],
];

const cle = c => `${c.gravite}|${c.ou}|${c.message}`;
const etats = {};
for (const [nom, base, corrige, version] of PAIRES) {
    const avant = lire(base);
    const apres = lire(corrige);
    etats[nom] = apres;
    assert.equal(apres.gameDriver.id, avant.gameDriver.id, `${nom} : identifiant du pilote`);
    assert.equal(apres.sheetTemplate.id, avant.sheetTemplate.id, `${nom} : identifiant de la fiche`);
    assert.equal(apres.gameDriver.version, version, `${nom} : version`);
    // Rêve de Dragon : seules les bornes de la Destinée et du Moral s'ajoutent à la fiche (09/12).
    const sansBornes = t => nom !== 'Rêve de Dragon' ? t
        : { ...t, sections: t.sections.map(s => ({ ...s, fields: s.fields.map(({ bornes: _b, ...f }) => f) })) };
    assert.deepEqual(sansBornes(apres.sheetTemplate), avant.sheetTemplate, `${nom} : la fiche ne change pas`);
    const deBase = new Set(controlerLePilote(avant.gameDriver, avant.sheetTemplate).map(cle));
    const constats = controlerLePilote(apres.gameDriver, apres.sheetTemplate);
    const nouveaux = constats.filter(c => !deBase.has(cle(c)));
    assert.deepEqual(nouveaux, [], `${nom} : constats nouveaux`);
    console.log(`${nom} ${version} : ${constats.length} constat(s), dont ${nouveaux.length} nouveau(x)`, constats.map(c => `${c.gravite} ${c.ou}`));
}

// NOC : plus de malus de Talent au seuil de huit de la Traque et de la Noirceur ; Blessures et Trauma le gardent.
const peril = Object.fromEntries(etats.NOC.gameDriver.jet.destin.peril.map(j => [j.champ, j.seuils.find(s => s.aPartirDe === 8)]));
assert.equal(peril.traque.talents, undefined);
assert.equal(peril.noirceur.talents, undefined);
assert.equal(peril.blessures.talents, -1);
assert.equal(peril.trauma.talents, -1);
assert.match(etats.NOC.gameDriver.aiInstructions, /drame baigné d'espoir/);

// Nephilim : une réussite critique sur une approche (Ka du Pentacle) propose le Point de Sapience ;
// sur un Vécu passé seul, non.
const neph = etats.Nephilim;
const sections = neph.sheetTemplate.sections;
const suites = neph.gameDriver.jet.suitesDesCritiques;
const surApproche = suitesDuJet(suites, 'reussite-particuliere', ['pastlives_0_degree', 'ka_fire'], sections);
assert.deepEqual(surApproche.map(s => s.ajouter?.champ), ['resources_sapience']);
assert.deepEqual(suitesDuJet(suites, 'reussite-particuliere', ['pastlives_0_degree'], sections), []);
assert.equal(suitesDuJet(suites, 'reussite-particuliere', ['occult_magic_first'], sections).length, 1);
assert.match(neph.gameDriver.ressourcesDeTable.find(r => r.id === 'jaugeDeTraque').description, /quel que soit le seuil/);

assert.match(etats['Cthulhu Hack'].gameDriver.aiInstructions, /Fortune/);
assert.match(etats['Rêve de Dragon'].gameDriver.aiInstructions, /\+3 très facile, \+4 et au-delà encore plus facile/);
const champsRdd = Object.fromEntries(etats['Rêve de Dragon'].sheetTemplate.sections.flatMap(s => s.fields).map(f => [f.id, f]));
assert.deepEqual(champsRdd.points_de_destinee.bornes, { min: 0, max: 7 });
assert.deepEqual(champsRdd.moral.bornes, { min: -3, max: 3 });
assert.equal(Object.values(champsRdd).filter(f => f.bornes).length, 2);
console.log('Les quatre pilotes corrigés sont conformes.');
