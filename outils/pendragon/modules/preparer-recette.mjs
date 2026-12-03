import fs from 'node:fs/promises';
import AdmZip from 'adm-zip';
import * as hiver from './hiver.ts';
import * as passions from './passions.ts';
import * as honneur from './honneur.ts';
import { creerRefletPendragon } from '../../../src/modules/modulesDuJeu/pendragon/raccordPendragon.ts';
const dossier = 'output/pendragon-modules/recette';
await fs.mkdir(dossier, { recursive: true });
const archive = new AdmZip('Export Dirvers/corriges/Pendragon-2.2.0.gmos-driver');
const { gameDriver: pilote, sheetTemplate: modele } = JSON.parse(archive.readAsText('state.json'));
const champs = modele.sections.flatMap(s => s.fields);
const contexte = { personnages: [{ id: 'alice', nom: 'Dame Aélis de l’Orme' }, { id: 'bob', nom: 'Sire Meirion' }, { id: 'elen', nom: 'Dame Elen' }] }, mj = { role: 'mj' }, pj = { role: 'joueur', personnageId: 'alice' };
const fiche = Object.fromEntries(champs.filter(f => ['number', 'checkbox', 'text', 'textarea'].includes(f.type)).map(f => [f.id, f.defaultValue ?? (f.type === 'checkbox' ? false : f.type === 'number' ? 0 : '')]));
Object.assign(fiche, { identity_name: contexte.personnages[0].nom, identity_glory: 2150, identity_honour: 15, identity_birth: '486', identity_session_glory: 80, attributes_size: 12, attributes_dexterity: 13, attributes_strength: 12, attributes_constitution: 15, attributes_appearance: 14, traits_just: 13, traits_arbitrary: 7, skills_sword_value: 17, passions_fidelitas_0_value: 15, passions_fidelitas_0_target: 'Comte de Salisbury', experience_skills_sword: true, experience_traits_just: true, experience_passions_fidelitas_0: true });
const reflet = creerRefletPendragon('recette-pendragon', 'alice', contexte.personnages[0].nom, fiche, pilote.jet.pendragon, champs);
const moteurs = { hiver, passions, honneur }, etats = Object.fromEntries(Object.entries(moteurs).map(([k, m]) => [k, m.appliquerCommande(m.creerEtat(), { id: 'reflet', charge: reflet }, mj, contexte)]));
const agir = (module, id, charge) => { etats[module] = moteurs[module].appliquerCommande(etats[module], { id, charge }, mj, contexte); };
agir('hiver', 'ouvrir', { personnageId: 'alice', annee: 510, age: 24, prestige: 0 });
for (let i = 0; i < 2; i++) agir('hiver', 'valider-etape', { dossierId: etats.hiver.dossiers[0].id });
agir('hiver', 'note-mj', { dossierId: etats.hiver.dossiers[0].id, texte: 'Le chapelain demande une audience au printemps. Note fictive réservée au MJ.' });
agir('passions', 'agir', { personnageId: 'alice', action: { type: 'jour', jour: '510 · veille de Pentecôte' } });
// La recette mécanique confirme les effets dans sa seule fiche fictive ; jamais dans SessionOS.
function confirmerPassions() {
    const w = etats.passions.ecriture; Object.assign(fiche, w.apres);
    etats.passions = passions.terminerEcriture(etats.passions, 'alice', w.id, true, false, 'Fiche fictive de recette.');
    agir('passions', 'reflet', creerRefletPendragon('recette-pendragon', 'alice', contexte.personnages[0].nom, fiche, pilote.jet.pendragon, champs));
}
confirmerPassions();
agir('passions', 'agir', { personnageId: 'alice', action: { type: 'malheur', origine: 'Deuil familial', duree: 3, unite: 'semaine', annee: 510, motif: 'Durée fictive retenue par le MJ.' } }); confirmerPassions();
agir('honneur', 'agir', { type: 'faveur', creancier: { nom: 'Dame Aélis', personnageId: 'alice' }, debiteur: { nom: 'Sire Meirion', personnageId: 'bob' }, origine: 'Secours au gué de l’Orme ; valeur acceptée.', valeur: 3, acceptee: true });
agir('honneur', 'agir', { type: 'engagement', genre: 'serment', parties: [{ nom: 'Dame Aélis', personnageId: 'alice' }, { nom: 'Sire Meirion', personnageId: 'bob' }], texte: 'Protéger les voyageurs jusqu’à la Saint-Jean.', date: 'Pentecôte 510', enjeu: 0, prive: false });
const vues = Object.fromEntries(Object.entries(moteurs).flatMap(([k, m]) => [[`${k}-mj`, m.vuePour(etats[k], mj, contexte)], [`${k}-joueur`, m.vuePour(etats[k], pj, contexte)]]));
await fs.writeFile(`${dossier}/etats.json`, JSON.stringify(etats, null, 2));
await fs.writeFile(`${dossier}/vues.json`, JSON.stringify(vues));
console.log('Recette fictive préparée : six vues, trois moteurs, pilote 2.2.0 lu sans modification.');
