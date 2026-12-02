// Contrôle du pilote Pendragon (skill finir-un-pilote) — 02/12/2026.
// Lit state.json, passe controlerLePilote (zéro constat exigé), prépare de vrais jets avec le moteur
// (preparerLeJet) puis les juge (lancerPendragon) sur les exemples du Livre du joueur (pages imprimées ;
// PDF = imprimée + 4), et vérifie le menu du jet et la lecture du pilote (jamais une Sauvegarde).
// Usage : node outils/pendragon/verifier_pilote.mjs [chemin.gmos-driver]
//   sans argument : Export Dirvers/corriges/Pendragon-2.2.0.gmos-driver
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
const { champsProposes } = await import('../../src/modules/dice/demandeDeJet.ts');
const { estUneSauvegarde, decrireLeJetDuPilote } = await import('../../src/modules/dice/lectureDuPilote.ts');
const { lancerPendragon, caseDExperience, valeurDuTestDeGloire } = await import('../../src/modules/dice/systemes/pendragon.ts');
const { santeDeDepart, valeurDuChamp } = await import('../../src/modules/combat/logic/SanteDuCombattant.ts');
const { blessuresDePendragonSelonLeJeu } = await import('../../src/modules/combat/logic/blessuresDePendragon.ts');

const fichier = process.argv[2] ?? 'Export Dirvers/corriges/Pendragon-2.2.0.gmos-driver';
const { gameDriver: pilote, sheetTemplate: fiche } = JSON.parse(new AdmZip(fichier).readAsText('state.json'));
const constats = controlerLePilote(pilote, fiche);
console.log(JSON.stringify({ fichier, version: pilote.version, champs: fiche.sections.flatMap(s => s.fields).length, constats }, null, 2));
assert.deepEqual(constats, [], 'le pilote doit passer sans constat');

const base = Object.fromEntries(fiche.sections.flatMap(s => s.fields).map(f => [f.id, f.defaultValue]));
const preparer = (valeurs, champ, modificateurDuSeuil = 0) =>
    preparerLeJet(pilote.jet, { ...base, ...valeurs }, { champs: { attribut: champ }, difficulte: 1, desSupplementaires: 0, modificateurDuSeuil }, fiche.sections);
const de = (...suite) => { let i = 0; return () => suite[i++]; };
const caracteristique = champ => pilote.jet.pendragon.caracteristiques.includes(champ);
const juger = (prepare, champ, ...des) => lancerPendragon(prepare.seuil, de(...des), { caracteristique: caracteristique(champ) });

// p. 28 : Charge 17, un 17 → succès critique.
const charge = preparer({ skills_charge_value: 17 }, 'skills_charge_value');
assert.deepEqual([charge.seuil, charge.reussitesRequises, charge.nombreDeDes, charge.avertissements], [17, 1, 1, []]);
assert.equal(juger(charge, 'skills_charge_value', 17).pendragon.issue, 'critique');
assert.equal(juger(charge, 'skills_charge_value', 1).pendragon.issue, 'succes', 'un 1 n’est qu’un succès');

// p. 31 : Vigilance 10, +5 pour sa prudence, un 15 → succès critique.
const vigilance = preparer({ skills_awareness_value: 10 }, 'skills_awareness_value', 5);
assert.equal(vigilance.seuil, 15);
assert.equal(juger(vigilance, 'skills_awareness_value', 15).pendragon.issue, 'critique');

// p. 31 : Épée 18 + 5 (avantage de hauteur) = 23 → 20 (+3) ; un 17 fait 20, critique.
const hauteur = preparer({ skills_sword_value: 18 }, 'skills_sword_value', 5);
assert.equal(hauteur.seuil, 23);
const epee = juger(hauteur, 'skills_sword_value', 17);
assert.deepEqual([epee.pendragon.bonusDeCritique, epee.pendragon.resultat, epee.pendragon.issue], [3, 20, 'critique']);

// p. 30 : Danse 8 à −10 → échec automatique, échec critique sur 18-20.
const danse = preparer({ skills_dancing_value: 8 }, 'skills_dancing_value', -10);
assert.equal(juger(danse, 'skills_dancing_value', 18).pendragon.issue, 'echec-critique');

// p. 28 : une caractéristique n'a ni effet critique ni croix.
const force = preparer({ attributes_strength: 15 }, 'attributes_strength');
const porte = juger(force, 'attributes_strength', 15);
assert.deepEqual([porte.pendragon.issue, porte.pendragon.croixDExperience, porte.degre], ['critique', false, 'reussite-normale']);

// Le menu : caractéristiques, traits, passions (Honneur compris), compétences — jamais une case d'expérience.
const valeurs = { ...base, passions_fidelitas_0_target: 'Arthur', skills_religion_specialty: 'Chrétienne' };
const menu = new Map(champsProposes(pilote.jet.seuil[0], fiche.sections, valeurs).map(c => [c.id, c.label]));
for (const id of ['attributes_size', 'traits_valorous', 'identity_honour', 'passions_fidelitas_0_value', 'skills_sword_value', 'skills_first_aid_value']) {
    assert.ok(menu.has(id), `le menu propose ${id}`);
}
assert.ok(![...menu.keys()].some(id => id.startsWith('experience_')), 'aucune case d’expérience au menu');
assert.ok(!menu.has('passions_fidelitas_2_value'), 'une passion sans nom ne se propose pas');
assert.equal(menu.get('passions_fidelitas_0_value'), 'Allégeance — Arthur');
assert.equal(menu.get('skills_religion_value'), 'Religion — Chrétienne');
assert.ok(!menu.has('combat_current_hp') && !menu.has('history_0_year'), 'ni santé ni historique au menu');

// La lecture : jamais une Sauvegarde ; la tablette ouvre le panneau de jet.
assert.equal(estUneSauvegarde(decrireLeJetDuPilote(pilote)), false);

// La santé : CON + TAI (p. 33) — Hunwulf le Rouge, CON 9, points de vie 27 (p. 190) : TAI 18.
const hunwulf = { ...base, attributes_constitution: 9, attributes_size: 18 };
assert.equal(santeDeDepart(pilote.combat.santeDeDepart, c => valeurDuChamp(hunwulf, c)), 27);

// C1 (2.1.0) : 9 points après armure sur Hunwulf (Blessure majeure 9, Inconscience 7) — majeure, Affaibli, 1re case (p. 190).
const blesse = { ...hunwulf, combat_max_hp: 27, combat_current_hp: 27, combat_major_wound: 9, combat_unconscious: 7 };
const coup = blessuresDePendragonSelonLeJeu(pilote.combat.blessuresPendragon, blesse, { value: 9 }, () => 2);
assert.deepEqual(coup.fiche, { wounds_0_value: 9, combat_weakened: true });
assert.match(coup.texte, /^Blessure majeure de 9 \(blessure 1\) : 27 → 18 PV ; inconscient/);

// 2.2.0 : la case d'expérience (p. 28, 63, 76) et le test de Gloire (p. 34).
const regle = pilote.jet.pendragon;
assert.equal(Object.keys(regle.experience).length, 73, 'les 73 cases reliées');
assert.equal(caseDExperience('critique', 'skills_sword_value', regle).auto.champ, 'experience_skills_sword');
assert.equal(caseDExperience('succes', 'passions_fidelitas_0_value', regle).auto.champ, 'experience_passions_fidelitas_0');
assert.equal(caseDExperience('succes', 'identity_honour', regle).auto.champ, 'experience_honour');
assert.equal(caseDExperience('echec-critique', 'traits_valorous', regle).auto.champ, 'experience_traits_cowardly');
assert.equal(caseDExperience('critique', 'attributes_size', regle).auto, null);
assert.equal(valeurDuTestDeGloire(3755), 4);
console.log(`Pilote ${pilote.name} ${pilote.version} : contrôle sans constat, ${menu.size} Attributs au menu, jets conformes au livre.`);
