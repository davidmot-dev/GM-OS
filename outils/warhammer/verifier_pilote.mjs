// Contrôle du pilote Warhammer (skill finir-un-pilote) — 31/12/2026.
// Lit state.json, passe controlerLePilote (zéro constat exigé), puis fait jouer au pilote LIVRÉ les
// exemples du livre avec les vrais moteurs : le Test, les lignes libres, les Points de Blessure, le coup,
// les portées. Pages imprimées (PDF = imprimée + 2).
// Usage : node outils/warhammer/verifier_pilote.mjs [chemin.gmos-driver]
//   sans argument : Export Dirvers/corriges/Warhammer-2.2.0.gmos-driver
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
const { natureDuTest, nommerLeJetDeWarhammer } = await import('../../src/modules/dice/systemes/jetDeWarhammer.ts');
const { santeDeDepart, valeurDuChamp } = await import('../../src/modules/combat/logic/SanteDuCombattant.ts');
const { armesDuTest, armeProposee, compterLeCoup } = await import('../../src/modules/combat/logic/coupsDeWarhammer.ts');
const { seuilDeCorruption, inscrireLaMutation, compterLesMutations } = await import('../../src/modules/dice/systemes/corruptionDeWarhammer.ts');
const { niveauDuTalent } = await import('../../src/modules/dice/systemes/talentsDeWarhammer.ts');
const { armesDeLaFiche } = await import('../../src/modules/map/echelle/porteeDeLArme.ts');

const fichier = process.argv[2] ?? 'Export Dirvers/corriges/Warhammer-2.2.0.gmos-driver';
const { gameDriver: pilote, sheetTemplate: fiche } = JSON.parse(new AdmZip(fichier).readAsText('state.json'));
const constats = controlerLePilote(pilote, fiche);
console.log(JSON.stringify({ fichier, version: pilote.version, constats }, null, 2));
assert.deepEqual(constats, [], 'le pilote doit passer sans constat');

const base = Object.fromEntries(fiche.sections.flatMap(s => s.fields).map(f => [f.id, f.defaultValue]));
const de = valeurs => ({ ...base, ...valeurs });
const preparer = (valeurs, test, warhammer) => preparerLeJet(pilote.jet, de(valeurs), { champs: { test }, ...(warhammer ? { warhammer } : {}) }, fiche.sections);
const menu = valeurs => new Map(champsProposes(pilote.jet.seuil[0], fiche.sections, de(valeurs), pilote.jet.warhammer).map(c => [c.id, c.label]));

// p. 117 : Sigrid, Sociabilité 41 et 5 Augmentations en Charme → 46 ; sans Augmentation en Athlétisme, l'Agilité.
const sigrid = { sociabilite: 41, charme: 5, agilite: 33 };
assert.equal(preparer(sigrid, 'charme').seuil, 46);
assert.equal(preparer(sigrid, 'athletisme').seuil, 33);
// p. 118 : Adhémar, Intelligence 36 : Pari à 36 ; Guérison, Avancée, ne se propose qu'avec une Augmentation.
const adhemar = { intelligence: 36, competence_libre_1_nom: 'Guérison' };
assert.equal(preparer(adhemar, 'pari').seuil, 36);
assert.ok(!menu(adhemar).has('competence_libre_1'));
assert.equal(preparer({ ...adhemar, competence_libre_1: 1 }, 'competence_libre_1').seuil, 37);
// p. 118 : Divertissement (Chant) à 8 Augmentations → 49 ; (Interprétation), de Base, se teste à 41.
const chant = { ...sigrid, competence_libre_1_nom: 'Divertissement (Chant)', competence_libre_1: 8 };
assert.equal(preparer(chant, 'competence_libre_1').seuil, 49);
assert.equal(preparer(chant, 'divertissement').seuil, 41);
// Le résultat, avec les mots du livre (p. 152).
const accessible = preparer({ agilite: 30, athletisme: 4 }, 'athletisme', { difficultes: ['accessible'] });
assert.equal(accessible.nombreDeDes, 1);
assert.equal(accessible.facesDuDe ?? pilote.jet.reserve.faces, 100);
assert.equal(nommerLeJetDeWarhammer({ total: 21, rolls: [], modifier: 0, totalDisplay: '21' }, accessible.echelle).totalDisplay, 'Succès, DR +3 — 21 contre 54');

// Le menu : 26 lignes de Base, 10 Caractéristiques ; ni ligne vide, ni colonne, ni spécialisation.
assert.equal(menu({}).size, 36);
assert.equal(menu({ corps_a_corps_specialite: 'Escrime' }).get('corps_a_corps'), 'Corps à corps — Escrime');
assert.equal(menu({ competence_libre_3_nom: 'Projectiles (Arc)', competence_libre_3: 5 }).get('competence_libre_3'), 'Projectiles (Arc)');

// p. 33 : BF + (2 × BE) + BFM ; un halfling n'a pas le BF.
const blessures = valeurs => santeDeDepart(pilote.combat.santeDeDepart, champ => valeurDuChamp(de(valeurs), champ));
assert.equal(blessures({}), 12);
assert.equal(blessures({ force: 39, endurance: 38, force_mentale: 31 }), 12);
assert.equal(blessures({ force: 28, endurance: 35, force_mentale: 42, petit: 1 }), 10);

// Un coup d'épée sur le vrai champ d'armure : BF 3 + 4, DR 2, contre BE 3 et 1 PA → 9 − 4 = 5.
const armes = { force: 35, arme_1: 'Épée', arme_1_degats: '+BF +4', arme_1_portee: 'Moyenne', arme_2: 'Arc', arme_2_degats: '+BF +3', arme_2_portee: '50', arme_2_atouts: 'Empaleuse', competence_libre_1_nom: 'Projectiles (Arc)', competence_libre_1: 5 };
const regle = pilote.combat.blessuresWarhammer;
assert.equal(natureDuTest(pilote.jet.warhammer, 'corps_a_corps_base', de(armes)), 'corps-a-corps');
assert.equal(natureDuTest(pilote.jet.warhammer, 'competence_libre_1', de(armes)), 'projectiles');
const epee = armeProposee(armesDuTest(regle, de(armes), 'corps-a-corps'), 'corps-a-corps');
assert.deepEqual([epee.nom, epee.degats.total], ['Épée', 7]);
const coup = compterLeCoup({ regle, degatsDArme: 7, dr: 2, zone: 'brasDroit', valeursDeLaCible: de({ endurance: 34, bras_droit: 1 }), pointsDeBlessure: 12 });
assert.deepEqual([coup.degats, coup.bonusDEndurance, coup.armure, coup.perte], [9, 3, 1, 5]);

// p. 297 : la portée se lit sur la ligne de l'arme.
assert.deepEqual(armesDeLaFiche(de(armes), pilote.tactical.armes).map(a => [a.nom, a.portee]), [['Épée', 'Moyenne'], ['Arc', '50']]);

// p. 183 et 132 : BFM 4 + BE 3, Âme pure une fois ; la mutation s'inscrit dans la case déclarée.
const { corruption, codes, talents, sorts, magie, prieres } = pilote.jet.warhammer;
const hanna = de({ force_mentale: 42, endurance: 35, talent_3: 'Âme pure', points_corruption: 8 });
assert.equal(seuilDeCorruption({ forceMentale: hanna[codes.FM], endurance: hanna[codes.E] }, niveauDuTalent(talents, hanna, 'Âme pure')), 8);
assert.equal(hanna[corruption.points], 8);
assert.deepEqual(compterLesMutations(inscrireLaMutation(hanna[corruption.mutation], 'corps', 'Peau d’acier')), { corps: 1, esprit: 0 });
// Une Compétence testée à l'exposition se prépare : Résistance 35 + 5.
assert.equal(preparer({ ...hanna, resistance: 5 }, corruption.resistance).seuil, 40);

// p. 236-255 : choisir « Carreau » remplit la première ligne de Sort, depuis le catalogue du jeu.
const { lireLeReferentiel, entreesDuNom } = await import('../../src/modules/session/logic/referentiels.ts');
const { valeursDeLEntree } = await import('../../src/modules/session/logic/remplirParLeReferentiel.ts');
const champsDeLaFiche = fiche.sections.flatMap(s => s.fields);
const lignesDeSorts = champsDeLaFiche.filter(c => c.referentiel);
assert.deepEqual(lignesDeSorts.map(c => c.id), [1, 2, 3, 4, 5, 6, 7, 8].map(k => `sort_${k}`));
const catalogue = lireLeReferentiel(JSON.parse(fs.readFileSync(`docs/systems/warhammer/${lignesDeSorts[0].referentiel}`, 'utf8')));
const [carreau] = entreesDuNom(catalogue, 'carreau');
const ligne = valeursDeLEntree(lignesDeSorts[0].referentielRemplit, carreau, champsDeLaFiche);
assert.deepEqual([ligne.sort_1_ni, ligne.sort_1_cible, ligne.sort_1_duree], [carreau.details.NI, carreau.details.Cible, carreau.details['Durée']]);
assert.match(ligne.sort_1_effets, /Projectile magique/i);

// La 2.0.0 reste entière : mêmes identifiants, mêmes champs du même type, trois de plus ; les noms de Sorts y gagnent leur liste.
const { gameDriver: avant, sheetTemplate: ficheAvant } = JSON.parse(new AdmZip('Export Dirvers/corriges/Warhammer-2.0.0.gmos-driver').readAsText('state.json'));
assert.deepEqual([pilote.id, pilote.templateId, fiche.id], [avant.id, avant.templateId, ficheAvant.id]);
const champsDe = f => new Map(f.sections.flatMap(s => s.fields).map(c => [c.id, c]));
const [neufs, anciens] = [champsDe(fiche), champsDe(ficheAvant)];
for (const [id, champ] of anciens) assert.deepEqual((({ referentiel: _r, referentielRemplit: _l, ...reste }) => reste)(neufs.get(id)), champ, `${id} a changé depuis la 2.0.0`);
assert.deepEqual([...neufs.keys()].filter(id => !anciens.has(id)).sort(), ['focalisation_dr', 'focalisation_sort', 'silhouette']);
const { talents: _t, sorts: _s, corruption: _c, prieres: _p, magie: _m, ...jetAvant } = pilote.jet.warhammer;
assert.deepEqual(jetAvant, avant.jet.warhammer);
const { silhouette, ...coupAvant } = regle;
assert.deepEqual(coupAvant, avant.combat.blessuresWarhammer);
assert.deepEqual([silhouette, sorts.length, talents.length, prieres.peche, magie.focalisation.dr], ['silhouette', 8, 12, 'peche', 'focalisation_dr']);
console.log('exemples du livre : conformes ; la 2.0.0 est entière, trois champs de plus');
