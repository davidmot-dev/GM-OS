// Contrôle du pilote Arkeos (skill finir-un-pilote) — 17/12/2026.
// Lit state.json, passe controlerLePilote, puis prépare un jet avec le vrai moteur (preparerLeJet)
// et le résout par lancerArkeos sur le cas témoin du livre (p. 41) : mise de 6, Action 1, Atout +2,
// Ressource +2, soit 11 contre un Danger de 10 — « Ouf ! De justesse », sans dé.
// 2.1.0 (18/12/2026) : l'Archétype qui pose les Traits (`remplit`, p. 7) et la jauge d'Intrigue du Souvenir.
// Usage : node outils/arkeos/verifier_pilote.mjs <chemin.gmos-driver>
import '../campagnes-de-recette/charger-typescript.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';
import { registerHooks } from 'node:module';
registerHooks({ load(url, contexte, suivant) {
    return url.endsWith('.json') ? { format: 'module', source: `export default ${fs.readFileSync(new URL(url), 'utf8')};`, shortCircuit: true } : suivant(url, contexte);
} });
const { controlerLePilote } = await import('../../src/modules/forge/rules/controlesDuPilote.ts');
const { preparerLeJet } = await import('../../src/modules/dice/DescripteurDeJet.ts');
const { CHOIX_DARKEOS, audaceDeLaFiche, lancerArkeos } = await import('../../src/modules/dice/systemes/arkeos.ts');
const { valeursQueLeChoixRemplit } = await import('../../src/modules/session/logic/choixQuiRemplit.ts');

const fichier = process.argv[2];
const { gameDriver: pilote, sheetTemplate: fiche } = JSON.parse(new AdmZip(fichier).readAsText('state.json'));
const constats = controlerLePilote(pilote, fiche);
console.log(JSON.stringify({ fichier, version: pilote.version, constats }, null, 2));

const valeurs = Object.fromEntries(fiche.sections.flatMap(s => s.fields).map(f => [f.id, f.defaultValue]));
const jet = preparerLeJet(pilote.jet, valeurs, { champs: { trait: 'trait_action' } }, fiche.sections);
console.log('jet préparé', JSON.stringify({ seuil: jet.seuil, nombreDeDes: jet.nombreDeDes, reussitesRequises: jet.reussitesRequises, avertissements: jet.avertissements }));
if (pilote.jet.arkeos) {
    const audace = audaceDeLaFiche(pilote.jet.arkeos, valeurs);
    const res = lancerArkeos(jet.seuil, { ...CHOIX_DARKEOS, mise: 6, atout: true, ressource: 2, danger: 10 }, audace,
        () => { throw new Error('aucun dé ne doit être lancé'); }, () => 1);
    console.log('témoin p. 41 :', res.totalDisplay);
    assert.equal(constats.length, 0, 'controlerLePilote doit rendre zéro constat');
    assert.equal(jet.seuil, 1);
    assert.deepEqual(jet.avertissements, []);
    assert.equal(res.arkeos.marge, 1);
    assert.equal(res.tagSuccess, true);
    if (pilote.version >= '2.1.0') {
        const balaize = valeursQueLeChoixRemplit(fiche, 'archetype', 'Le balèze');
        console.log('Le balèze pose :', JSON.stringify(balaize));
        assert.deepEqual(balaize, { trait_action: 2, trait_reflexion: 0, trait_interaction: 0 });
        assert.deepEqual(valeursQueLeChoixRemplit(fiche, 'archetype', valeurs.archetype),
            { trait_action: valeurs.trait_action, trait_reflexion: valeurs.trait_reflexion, trait_interaction: valeurs.trait_interaction },
            'l’Archétype par défaut et les Traits par défaut doivent s’accorder');
        assert.equal(pilote.jet.arkeos.intrigue, 'jauge_intrigue_heros');
    }
    console.log('OK');
}
