// Le pilote Warhammer (4e édition) 2.2.0 — 01/01/2027, skill finir-un-pilote.
// Demandes de David : « oui, construis le pilote 2.0.0 et relie la fiche », puis « commence les trois rouges
// qui restent » (magie, prières, Corruption, combat particulier ; registre § 389).
// Part de l'export de David (Export Dirvers/Warhammer_driver_gmos_*.gmos-driver), GARDE l'identifiant
// du pilote et de sa fiche, et écrit Export Dirvers/corriges/Warhammer-2.2.0.gmos-driver, plus la
// correspondance docs/systems/warhammer/fiche/correspondance.json.
//
// Source : livre de base français (docs/systems/warhammer/livres.json) et son errata, pages IMPRIMÉES ;
// page du PDF = imprimée + 2.
//
// Ce qui change, règle par règle :
//  - Le Test (p. 149) : le pilote forgé lançait un d100 sous une seule composante, « Compétences », qui
//    était quatre blocs de texte ; le seuil valait 0. La fiche porte désormais les dix Caractéristiques, les
//    Compétences de Base (p. 118) et les treize lignes libres de la feuille. La Caractéristique s'ajoute
//    d'elle-même aux Augmentations (`jet.warhammer`, systemes/jetDeWarhammer.ts). `2d10` devient `1d100`.
//  - Les lignes libres : « Projectiles (Arc) », « Savoir (Loi) »… disent leur Caractéristique et si elles
//    sont Avancées (`jet.warhammer.lignes`, systemes/competencesDeWarhammer.ts).
//  - Le coup (p. 159-160, 294-299) : armures par zone, Dégâts et Atouts de sept armes (`blessuresWarhammer`).
//  - Les Points de Blessure (p. 33) : BF + (2 × BE) + BFM, sans BF pour un personnage Petit, plus Dur à
//    cuire. La formule forgée prenait les Caractéristiques au lieu des Bonus (120 au lieu de 12) et se
//    trouvait sous `combat.combat`, où GM-OS ne la lit pas.
//  - Les réserves (p. 170-172) : Chance plafonnée par le Destin, Détermination par la Résilience, avec les
//    Talents Chanceux et Obstiné.
//  - Les portées (p. 297, difficultés p. 161) : relatives à la portée de l'arme, ÷ 10, ÷ 2, × 1, × 2, × 3.
//  - Avantage retiré de la fiche : GM-OS le tient sur le plateau (p. 164). Corruption et Péché ne sont plus
//    comptés deux fois.
//
// La 2.1.0 ajoute, sans rien retirer à la 2.0.0 :
//  - la Corruption (p. 182-185), les prières (p. 217-221) et la magie (p. 234-238) : `corruption`, `prieres`,
//    `magie`, avec les lignes de Sorts et de Talents (`sorts`, `talents`) ;
//  - trois champs : `focalisation_sort` et `focalisation_dr` (le total focalisé survit au redémarrage), et
//    `silhouette` (zones des créatures, p. 310). La silhouette est un TEXTE, vide pour un humanoïde : l'Atelier
//    des adversaires tire au sort les menus, un bandit y naîtrait « araignée ».
//
// La 2.2.0 ajoute le catalogue des Sorts et des prières (p. 221-257, docs/systems/warhammer/sorts/catalogue.json) :
// les huit noms de Sorts s'y relient (`referentiel`), et le nom choisi remplit sa ligne (`referentielRemplit`).
//
// Les Caractéristiques naissent à 30, « la moyenne humaine » (p. 33) : à zéro, un personnage naîtrait à un
// Point de Blessure.
//
// Usage : node outils/warhammer/finir_warhammer.mjs [export.gmos-driver]
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import AdmZip from 'adm-zip';

const VERSION = '2.2.0';
const dossier = 'Export Dirvers';
const source = process.argv[2]
    ?? path.join(dossier, fs.readdirSync(dossier).filter(f => /^Warhammer_driver.*\.gmos-driver$/.test(f)).sort().at(-1));
const zip = new AdmZip(source);
const etat = JSON.parse(zip.readAsText('state.json'));
const manifeste = JSON.parse(zip.readAsText('manifest.json'));
const { gameDriver: ancien, sheetTemplate: ancienneFiche } = etat;
assert.equal(ancien.id, 'custom-1798673679997', 'le pilote Warhammer de David');
assert.equal(ancienneFiche.id, 'tpl-1798673679998', 'sa fiche');

// --- La fiche HTML : ses clés, pour la vérification croisée. ---
const html = fs.readFileSync('docs/fiches/Warhammer/warhammer-v4-fiche-pj-interactive.html', 'utf8');
const gabarit = JSON.parse(html.match(/<script\b[^>]*\bid=["']character-sheet-template["'][^>]*>([\s\S]*?)<\/script>/i)[1]).template;
assert.equal(gabarit.id, 'warhammer-v4-fr');
const zones = new Map(gabarit.pages.flatMap(p => p.fields).map(f => [f.key, f]));

const n = (id, label, fiche, extra = {}) => ({ id, label, type: 'number', defaultValue: 0, fiche, ...extra });
const t = (id, label, fiche, extra = {}) => ({ id, label, type: 'text', defaultValue: '', fiche, ...extra });
const z = (id, label, fiche, extra = {}) => ({ id, label, type: 'textarea', defaultValue: '', fiche, ...extra });
const lignes = (combien, ligne) => Array.from({ length: combien }, (_, i) => ligne(i, i + 1)).flat();

// Les dix Caractéristiques (p. 33) : [champ GM-OS, nom, clé HTML, code du livre]. Les champs sont ceux du pilote forgé.
const CARACTERISTIQUES = [
    ['capacite_combat', 'Capacité de Combat', 'weapon_skill', 'CC'], ['capacite_tir', 'Capacité de Tir', 'ballistic_skill', 'CT'],
    ['force', 'Force', 'strength', 'F'], ['endurance', 'Endurance', 'toughness', 'E'], ['initiative', 'Initiative', 'initiative', 'I'],
    ['agilite', 'Agilité', 'agility', 'Ag'], ['dexterite', 'Dextérité', 'dexterity', 'Dex'], ['intelligence', 'Intelligence', 'intelligence', 'Int'],
    ['force_mentale', 'Force Mentale', 'willpower', 'FM'], ['sociabilite', 'Sociabilité', 'fellowship', 'Soc'],
];
const champDuCode = Object.fromEntries(CARACTERISTIQUES.map(([id, , , code]) => [code, id]));

// Les Compétences de Base de la feuille, dans son ordre : [champ, nom, clé HTML, Caractéristique p. 118-133].
const COMPETENCES = [
    ['art', 'Art', 'art', 'Dex'], ['athletisme', 'Athlétisme', 'athletics', 'Ag'], ['calme', 'Calme', 'cool', 'FM'],
    ['charme', 'Charme', 'charm', 'Soc'], ['chevaucher', 'Chevaucher', 'ride', 'Ag'], ['commandement', 'Commandement', 'leadership', 'Soc'],
    ['conduite_attelage', 'Conduite d’attelage', 'drive', 'Ag'], ['corps_a_corps_base', 'Corps à corps (Base)', 'melee_basic', 'CC'],
    ['corps_a_corps', 'Corps à corps', 'melee', 'CC'], ['discretion', 'Discrétion', 'stealth', 'Ag'],
    ['divertissement', 'Divertissement', 'entertain', 'Soc'], ['emprise_animaux', 'Emprise sur les animaux', 'animal_training', 'FM'],
    ['escalade', 'Escalade', 'climb', 'F'], ['esquive', 'Esquive', 'dodge', 'Ag'], ['intimidation', 'Intimidation', 'intimidate', 'F'],
    ['intuition', 'Intuition', 'intuition', 'I'], ['marchandage', 'Marchandage', 'haggle', 'Soc'], ['orientation', 'Orientation', 'outdoor_orientation', 'I'],
    ['pari', 'Pari', 'gamble', 'Int'], ['perception', 'Perception', 'perception', 'I'], ['ragot', 'Ragot', 'gossip', 'Soc'],
    ['ramer', 'Ramer', 'row', 'F'], ['resistance', 'Résistance', 'endurance', 'E'], ['resistance_alcool', 'Résistance à l’alcool', 'consume_alcohol', 'E'],
    ['subornation', 'Subornation', 'bribery', 'Soc'], ['survie', 'Survie en extérieur', 'outdoor_survival', 'Int'],
];
// Vingt-cinq Compétences de Base (p. 118) ; la feuille imprime Corps à corps deux fois.
assert.equal(COMPETENCES.length, 26);
for (const [, nom, cle] of COMPETENCES) assert.ok(zones.has(`skills.${cle}.advances`), `${nom} : skills.${cle}`);
const SPECIALISEES = { art: 'skills.art.speciality', corps_a_corps: 'skills.melee.speciality' };
const LIBRES = 13, ARMES = 7, TALENTS = 12, SORTS = 8;

const sections = [
    { id: 'informations_personnelles', label: 'Informations personnelles', fields: [
        t('nom', 'Nom', 'identity.name'), t('race', 'Race', 'identity.race'), t('classe', 'Classe', 'identity.class'),
        t('carriere', 'Carrière', 'identity.career'), t('niveau', 'Niveau de Carrière', 'identity.career_level'),
        t('schema_carriere', 'Schéma de Carrière', 'identity.career_path'), t('statut', 'Statut', 'identity.status'),
        t('age', 'Âge', 'identity.age'), t('taille', 'Taille', 'identity.height'), t('cheveux', 'Cheveux', 'identity.hair'), t('yeux', 'Yeux', 'identity.eyes'),
    ] },
    { id: 'attributs', label: 'Caractéristiques', fields: CARACTERISTIQUES.map(([id, nom, cle]) => n(id, nom, `attributes.${cle}.current`, { defaultValue: 30 })) },
    { id: 'blessures', label: 'Points de Blessure', fields: [
        n('points_blessure', 'Points de Blessure restants', 'wounds.current'),
        n('dur_a_cuire', 'Dur à cuire (points ajoutés)', 'wounds.hardy'),
        n('petit', 'Petit : 1 pour un halfling', undefined, { max: 1 }),
        z('notes_blessures', 'Blessures critiques et notes', 'wounds.notes'),
    ] },
    { id: 'jauges_individuelles', label: 'Destin, Résilience et Corruption', fields: [
        n('destin', 'Destin', 'tracks.fate'), n('chance', 'Chance', 'tracks.fortune'),
        n('resilience', 'Résilience', 'tracks.resilience'), n('determination', 'Détermination', 'tracks.resolve'),
        t('motivation', 'Motivation', 'profile.motivation'),
        n('talent_chanceux', 'Talent Chanceux (niveau)'), n('talent_obstine', 'Talent Obstiné (niveau)'),
        n('points_corruption', 'Points de Corruption'), n('peche', 'Points de Péché', 'tracks.sin'),
    ] },
    { id: 'competences_base', label: 'Compétences de Base (Augmentations)', fields: COMPETENCES.flatMap(([id, nom, cle]) => [
        n(id, nom, `skills.${cle}.advances`, SPECIALISEES[id] ? { libelleSur: `${id}_specialite`, libelleEnPrecision: true } : {}),
        ...(SPECIALISEES[id] ? [t(`${id}_specialite`, `${nom} — Spécialisation`, SPECIALISEES[id])] : []),
    ]) },
    // « Projectiles (Arc) », « Savoir (Loi) » : le nom dit la Caractéristique ; la colonne ne sert qu'à un nom hors du livre.
    { id: 'competences_libres', label: 'Compétences Groupées et Avancées', fields: lignes(LIBRES, (i, k) => [
        t(`competence_libre_${k}_nom`, `Compétence ${k} — nom`, `skills.advanced.${i}.name`),
        t(`competence_libre_${k}_caracteristique`, `Compétence ${k} — Caractéristique`, `skills.advanced.${i}.attribute`),
        n(`competence_libre_${k}`, `Compétence ${k} — Augmentations`, `skills.advanced.${i}.advances`, { libelleSur: `competence_libre_${k}_nom` }),
    ]) },
    { id: 'talents', label: 'Talents', fields: lignes(TALENTS, (i, k) => [
        t(`talent_${k}`, `Talent ${k}`, `talents.${i}.name`), n(`talent_${k}_niveau`, `Talent ${k} — nombre de prises`, `talents.${i}.taken`),
        t(`talent_${k}_description`, `Talent ${k} — description`, `talents.${i}.description`),
    ]) },
    { id: 'armes', label: 'Armes', fields: lignes(ARMES, (i, k) => [
        t(`arme_${k}`, `Arme ${k}`, `weapons.${i}.name`), t(`arme_${k}_groupe`, `Arme ${k} — Groupe`, `weapons.${i}.group`),
        t(`arme_${k}_portee`, `Arme ${k} — Portée ou Allonge`, `weapons.${i}.range`), t(`arme_${k}_degats`, `Arme ${k} — Dégâts (+BF +4)`, `weapons.${i}.damage`),
        t(`arme_${k}_atouts`, `Arme ${k} — Atouts et Défauts`, `weapons.${i}.qualities`), n(`arme_${k}_encombrement`, `Arme ${k} — Encombrement`, `weapons.${i}.encumbrance`),
    ]) },
    { id: 'armure', label: 'Points d’Armure', fields: [
        n('tete', 'Tête', 'protection.head'), n('bras_gauche', 'Bras gauche', 'protection.left_arm'), n('bras_droit', 'Bras droit', 'protection.right_arm'),
        n('corps', 'Corps', 'protection.body'), n('jambe_gauche', 'Jambe gauche', 'protection.left_leg'), n('jambe_droite', 'Jambe droite', 'protection.right_leg'),
        n('bouclier', 'Bouclier', 'protection.shield'),
        t('silhouette', 'Silhouette : quadrupède, oiseau, serpent, araignée (vide : humanoïde)'),
    ] },
    { id: 'pieces_armure', label: 'Pièces d’armure', fields: lignes(5, (i, k) => [
        t(`armure_${k}`, `Armure ${k}`, `armour.${i}.name`), t(`armure_${k}_localisation`, `Armure ${k} — Localisation`, `armour.${i}.location`),
        n(`armure_${k}_pa`, `Armure ${k} — PA`, `armour.${i}.ap`), t(`armure_${k}_atouts`, `Armure ${k} — Atouts et Défauts`, `armour.${i}.qualities`),
        n(`armure_${k}_encombrement`, `Armure ${k} — Encombrement`, `armour.${i}.encumbrance`),
    ]) },
    { id: 'deplacement', label: 'Mouvement', fields: [
        n('mouvement', 'Mouvement', 'movement.movement'), n('marche', 'Marche', 'movement.walk'), n('course', 'Course', 'movement.run'),
    ] },
    { id: 'sorts_prieres', label: 'Sorts et Prières', fields: [...lignes(SORTS, (i, k) => [
        { ...t(`sort_${k}`, `Sort ou Prière ${k}`, `spells.${i}.name`), referentiel: 'sorts/catalogue.json', referentielRemplit: {
            [`sort_${k}_ni`]: 'NI', [`sort_${k}_portee`]: 'Portée', [`sort_${k}_cible`]: 'Cible', [`sort_${k}_duree`]: 'Durée', [`sort_${k}_effets`]: 'description',
        } }, n(`sort_${k}_ni`, `Sort ${k} — NI`, `spells.${i}.cn`),
        t(`sort_${k}_portee`, `Sort ${k} — Portée`, `spells.${i}.range`), t(`sort_${k}_cible`, `Sort ${k} — Cible`, `spells.${i}.target`),
        t(`sort_${k}_duree`, `Sort ${k} — Durée`, `spells.${i}.duration`), t(`sort_${k}_effets`, `Sort ${k} — Effets`, `spells.${i}.effects`),
    ]), t('focalisation_sort', 'Focalisation en cours — Sort'), n('focalisation_dr', 'Focalisation en cours — total des DR')] },
    { id: 'psychologie', label: 'Psychologie, Corruption et mutation', fields: [
        z('psychologie', 'Psychologie', 'profile.psychology'), z('mutation', 'Corruption et mutation', 'profile.corruption_mutation'),
    ] },
    { id: 'experience', label: 'Expérience', fields: [
        n('actuelle', 'Expérience actuelle', 'experience.current'), n('depensee', 'Expérience dépensée', 'experience.spent'), n('totale', 'Expérience totale', 'experience.total'),
    ] },
    { id: 'progression', label: 'Caractéristiques — initiales et Augmentations', fields: CARACTERISTIQUES.flatMap(([id, nom, cle]) => [
        n(`${id}_initiale`, `${nom} — initiale`, `attributes.${cle}.initial`), n(`${id}_augmentations`, `${nom} — Augmentations`, `attributes.${cle}.advances`),
    ]) },
    { id: 'ambitions_groupe', label: 'Ambitions et Groupe', fields: [
        z('ambitions', 'Ambition à court terme', 'ambitions.short_term'), z('ambition_longue', 'Ambition à long terme', 'ambitions.long_term'),
        t('groupe', 'Nom du groupe', 'group.name'), z('groupe_court', 'Groupe — ambition à court terme', 'group.short_term'),
        z('groupe_long', 'Groupe — ambition à long terme', 'group.long_term'), t('groupe_membres', 'Membres du groupe', 'group.members'),
    ] },
    { id: 'possessions_richesse', label: 'Possessions, Encombrement et Richesse', fields: [
        n('richesse_or', 'Couronnes d’or', 'wealth.gold'), n('richesse_argent', 'Pistoles d’argent', 'wealth.silver'), n('richesse_cuivre', 'Sous de cuivre', 'wealth.brass'),
        n('encombrement', 'Encombrement total', 'encumbrance.total'), n('encombrement_maximum', 'Encombrement maximum', 'encumbrance.maximum'),
        n('encombrement_armes', 'Encombrement — armes', 'encumbrance.weapons'), n('encombrement_armure', 'Encombrement — armure', 'encumbrance.armour'),
        n('encombrement_possessions', 'Encombrement — possessions', 'encumbrance.possessions'),
        ...lignes(14, (i, k) => [t(`possession_${k}`, `Possession ${k}`, `possessions.${i}.name`), n(`possession_${k}_encombrement`, `Possession ${k} — Encombrement`, `possessions.${i}.encumbrance`)]),
    ] },
];

// Chaque clé nommée existe dans la fiche HTML, une seule fois, et du même type ; aucun identifiant en double.
const tous = sections.flatMap(s => s.fields);
const relues = tous.map(f => f.fiche).filter(Boolean);
assert.equal(new Set(relues).size, relues.length, 'une clé de la fiche HTML reliée deux fois');
for (const f of tous.filter(f => f.fiche)) {
    assert.ok(zones.has(f.fiche), `${f.id} : ${f.fiche} absente de la fiche HTML`);
    assert.equal(zones.get(f.fiche).type, f.type, `${f.id} : ${f.fiche} n'a pas le même type`);
}
const ids = tous.map(f => f.id);
assert.equal(new Set(ids).size, ids.length, 'identifiants GM-OS en double');

const correspondance = tous.filter(f => f.fiche).map(f => ({ gmos: f.id, fiche: f.fiche }));
for (const f of tous) delete f.fiche;
const absents = [...zones.keys()].filter(k => !relues.includes(k)).map(cle => {
    const pourquoi = /^skills\..*\.(attribute|total)$/.test(cle) ? 'Calculé par GM-OS au moment du Test : Caractéristique + Augmentations (p. 117). La case reste à remplir à la main sur la feuille.'
        : /^wounds\.(strength_bonus|double_toughness_bonus|willpower_bonus)$/.test(cle) ? 'Un terme des Points de Blessure, que GM-OS calcule depuis les Caractéristiques (p. 33). La case reste à remplir à la main.' : null;
    assert.ok(pourquoi, `${cle} : ni reliée, ni expliquée`);
    return { fiche: cle, pourquoi };
});

const fiche = { ...ancienneFiche, name: 'Warhammer - Fiche PJ', sections };
const POINTS_DE_BLESSURE = 'force // 10 * (1 - petit) + 2 * (endurance // 10) + force_mentale // 10 + dur_a_cuire';
const { combat: malRange, ...combat } = ancien.combat;

const pilote = {
    ...ancien,
    version: VERSION,
    dice: { defaultDice: '1d100', logic: 'd100-low', engine: 'standard' },
    jet: {
        sens: 'sous-ou-egal',
        reserve: { base: 1, max: 1, faces: 100 },
        seuil: [{ id: 'test', label: 'Test', sectionId: 'competences_base', sectionsSupplementaires: ['competences_libres', 'attributs'],
            motif: '^(?!.*_libre_\\d+_caracteristique$)' }],
        warhammer: {
            caracteristiques: CARACTERISTIQUES.map(([id]) => id),
            codes: champDuCode,
            saisie: 'augmentations',
            competences: Object.fromEntries(COMPETENCES.map(([id, , , code]) => [id, { caracteristique: champDuCode[code] }])),
            lignes: Object.fromEntries(lignes(LIBRES, (_, k) => [[`competence_libre_${k}`,
                { nom: `competence_libre_${k}_nom`, caracteristique: `competence_libre_${k}_caracteristique` }]])),
            // « Tests de combat ou de psychologie » (p. 164) ; les lignes « Projectiles (…) » se reconnaissent à leur nom.
            combat: { corpsACorps: ['corps_a_corps_base', 'corps_a_corps'], avantage: ['esquive', 'calme', 'intimidation'] },
            reserves: { chance: 'chance', destin: 'destin', determination: 'determination', resilience: 'resilience', chanceux: 'talent_chanceux', obstine: 'talent_obstine' },
            talents: lignes(TALENTS, (_, k) => [{ nom: `talent_${k}`, niveau: `talent_${k}_niveau` }]),
            sorts: lignes(SORTS, (_, k) => [{ nom: `sort_${k}`, ni: `sort_${k}_ni`, portee: `sort_${k}_portee`, cible: `sort_${k}_cible`, duree: `sort_${k}_duree`, effets: `sort_${k}_effets` }]),
            corruption: { points: 'points_corruption', mutation: 'mutation', race: 'race', resistance: 'resistance', calme: 'calme' },
            prieres: { peche: 'peche' },
            magie: { focalisation: { sort: 'focalisation_sort', dr: 'focalisation_dr' } },
        },
    },
    tactical: {
        mesure: 'arme',
        uniteDeDistance: 'mètres',
        armes: { noms: 'arme_{n}', portees: 'arme_{n}_portee' },
        // Fourchettes p. 297, difficultés p. 161.
        ranges: {
            contact: { label: 'Bout portant (portée ÷ 10) : +40', maxUnits: null, multipleDeLaPortee: 0.1, modifier: 40 },
            courte: { label: 'Courte (portée ÷ 2) : +20', maxUnits: null, multipleDeLaPortee: 0.5, modifier: 20 },
            moyenne: { label: 'Moyenne (portée) : +0', maxUnits: null, multipleDeLaPortee: 1, modifier: 0 },
            longue: { label: 'Longue (portée × 2) : −10', maxUnits: null, multipleDeLaPortee: 2, modifier: -10 },
            extreme: { label: 'Extrême (portée × 3) : −30', maxUnits: null, multipleDeLaPortee: 3, modifier: -30 },
        },
        useTacticalAI: false,
    },
    combat: {
        ...combat,
        // « dans l'ordre de leur Caractéristique d'Initiative, de la plus haute » (p. 156).
        initiativeFormula: 'initiative',
        initiativeSort: 'desc',
        defaultHealthType: 'hp',
        damageTypes: malRange.damageTypes,
        santeDeDepart: POINTS_DE_BLESSURE,
        statsToTrack: [
            { fieldId: 'points_blessure', label: 'Points de Blessure', isMainHP: true, isResource: false, max: POINTS_DE_BLESSURE },
            { fieldId: 'chance', label: 'Chance', isMainHP: false, isResource: true, max: 'destin + talent_chanceux' },
            { fieldId: 'determination', label: 'Détermination', isMainHP: false, isResource: true, max: 'resilience + talent_obstine' },
            { fieldId: 'points_corruption', label: 'Points de Corruption', isMainHP: false, isResource: true },
            { fieldId: 'peche', label: 'Points de Péché', isMainHP: false, isResource: true },
        ],
        blessuresWarhammer: {
            mecanique: 'warhammer', endurance: 'endurance', force: 'force',
            armures: { tete: 'tete', brasGauche: 'bras_gauche', brasDroit: 'bras_droit', corps: 'corps', jambeGauche: 'jambe_gauche', jambeDroite: 'jambe_droite' },
            armes: lignes(ARMES, (_, k) => [{ nom: `arme_${k}`, degats: `arme_${k}_degats`, atouts: `arme_${k}_atouts` }]),
            silhouette: 'silhouette',
        },
    },
    ui_config: { ...ancien.ui_config, gauges: ancien.ui_config.gauges.filter(g => g.fieldId !== 'avantage') },
};

const sortie = new AdmZip();
sortie.addFile('manifest.json', Buffer.from(JSON.stringify({ ...manifeste, exportedAt: new Date().toISOString() }, null, 2), 'utf8'));
sortie.addFile('state.json', Buffer.from(JSON.stringify({ ...etat, gameDriver: pilote, sheetTemplate: fiche }), 'utf8'));
fs.mkdirSync(path.join(dossier, 'corriges'), { recursive: true });
const cible = path.join(dossier, 'corriges', `Warhammer-${VERSION}.gmos-driver`);
sortie.writeZip(cible);

const cheminCorrespondance = 'docs/systems/warhammer/fiche/correspondance.json';
fs.mkdirSync(path.dirname(cheminCorrespondance), { recursive: true });
fs.writeFileSync(cheminCorrespondance, `${JSON.stringify({
    version: 1,
    gabaritDeLaFiche: 'warhammer-v4-fr',
    commentaire: `Correspondance entre la fiche GM-OS de Warhammer (pilote ${VERSION}, outils/warhammer/finir_warhammer.mjs) et le gabarit warhammer-v4-fr livré le 2026-12-31. Le champ d'une Compétence porte ses Augmentations ; GM-OS y ajoute la Caractéristique au moment du Test. Les totaux de la feuille se remplissent à la main.`,
    champs: correspondance,
    absents,
}, null, 2)}\n`);

console.log(JSON.stringify({ source, cible, id: pilote.id, templateId: fiche.id, champs: ids.length, correspondance: correspondance.length, absents: absents.length }));
