// En-têtes des notes de Planning — étape 4 du cerveau Obsidian (registre § 358).
//
// David, 17/12/2026, a choisi l'option C : « les en-têtes décrivent, le registre seul dit
// l'état ». Un en-tête ne porte donc QUE ce qui ne change pas une fois la note écrite :
//   title, date, type, jeux, modules.
// ⛔ Jamais de statut (livré, essayé, garé, reste) : l'état vit dans le registre
// documentation/Planning/2026-08-23-chantiers-gares.md, et deux listes de ce qui reste finissent
// toujours par se contredire.
//
// Usage (depuis la racine du dépôt) :
//   node scripts/cerveau/en-tetes-des-notes.mjs            vérifie, sort en erreur s'il manque un en-tête
//   node scripts/cerveau/en-tetes-des-notes.mjs --ecrire   ajoute l'en-tête aux notes qui n'en ont pas
//   node scripts/cerveau/en-tetes-des-notes.mjs --voir <note.md>   montre l'en-tête qu'il proposerait
//
// Le script n'écrase JAMAIS une valeur écrite : à une note qui a déjà un en-tête, il n'ajoute que
// les clés absentes. Les valeurs de « jeux » et « modules » sont DÉDUITES du nom du fichier et de
// son titre : une erreur se corrige à la main dans la note, et le script la respecte ensuite.
// Il garde les fins de ligne de chaque fichier (CRLF ou LF).

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const DOSSIERS = ['documentation/Planning', 'documentation/Planning/Archive'];
const CLES = ['title', 'date', 'type', 'jeux', 'modules'];

// Les valeurs de « jeux » sont les noms des pages documentation/Cerveau/Jeux/.
const JEUX = [
  ['Alien', /\balien\b|\bm314\b|colonial marines|building better worlds|muthur/],
  ['Argyropée', /\bargyropee\b/],
  ['Arkeos Adventures', /\barkeos\b/],
  ['Barbarians of Lemuria', /barbarian|lemuria|\bbol\b/],
  ['Blade Runner', /blade ?runner/],
  ['BRP SRD', /\bbrp\b/],
  ['Chroniques Oubliées Contemporain', /\bcoc2?\b|chroniques oubliees/],
  ['Crimes', /\bcrimes?\b/],
  ['Cthulhu Hack', /cthulhu ?hack/],
  ['Degenesis', /degenesis|\bdeg a\d/],
  ['Delta Green', /delta ?green/],
  ['Dune', /\bdune\b/],
  ['Maléfices', /malefice/],
  ['NOC', /\bnoc\b|\bcabale\b/],
  ['Nephilim Légende', /nephilim|\bnp c\d/],
  ['Pendragon', /pendragon|\bpdr m\d/],
  ['Pénombre', /penombre/],
  ['Rêve de Dragon', /reves? de dragons?|\brdd\b|\btmr\b|voyageur/],
  ['RuneQuest', /runequest|\brq\b|\brq a\d/],
  ['Shadowrun Anarchy', /shadowrun|\bsr a\d/],
  ['Star Trek Adventures', /star ?trek|\blcars\b/],
  ['Symbaroum', /symbaroum/],
  ['Torg Eternity', /\btorg\b|\bcosm\b/],
  ['Traveller', /traveller|\btrv [am]\d|garde haute/],
  ['Vampire La Mascarade V5', /vampire/],
];

// Les valeurs de « modules » sont les noms des pages documentation/Cerveau/Modules/.
// La seconde expression, quand elle existe, ne regarde que le nom du fichier : « NotebookLM » ou
// « modules » dans un titre ne suffisent pas (« lu dans NotebookLM », « modules Foundry »).
const MODULES = [
  ['Session-OS', /\bsession\b|\bcockpit\b/],
  ['Trame', /\btrame\b/],
  ['Forge-de-campagne', /forge de (la )?campagne/],
  ['Storyboard', /storyboard|\bmoments?\b/],
  ['Journal', /\bjournal\b/],
  ['NPC-OS', /\bnpc\b|\bpnj\b/],
  ['Fiches-de-personnage', /\bfiches?\b|character sheet/],
  ['Forge-des-systemes', /\bforge (?!de (la )?campagne)|system forge|rule forge|\bcorpus\b/],
  ['Map-OS', /\bmap\b|echelle des cartes|carte projetee|grille projetee|brouillard/],
  ['Image-OS', /\bimages?\b|diaporama/],
  ['Outils-du-plateau', /whiteboard|tableau blanc|favoris|\bindices\b|\bclues\b|youtube/],
  ['Dice-OS', /\bdice\b|pupitre|\bjets?\b/],
  ['Combat-OS', /\bcombat\b|initiative|degats/],
  ['Clock-OS', /\bclock\b|horloges?|calendriers?|jauges?/],
  ['Deck-OS', /\bdeck\b|paquets?/],
  ['Table-OS-et-butin', /\bloot\b|butin|table os|tables aleatoires|bestiaire|equipement/],
  ['Audio', /\bmusic\b|\bsound\b|\bambient\b|\baudio\b|bruitages?|(?<!apres )\bmidi\b/],
  ['Voice-OS', /\bvoice\b|\bvoix\b/],
  ['Light-OS', /\blight\b|\bhue\b|lumieres?|eclairage/],
  ['Ulanzi', /ulanzi|awtrix/],
  ['Tablettes', /tablettes?|\bhub\b|telecommande|fire hd/],
  ['Modules-du-jeu', /\bmodules? (du jeu|externes)\b/, /\bmodules?\b/],
  ['Oracle-et-IA', /oracle|\brag\b|cortex|ollama|\bia\b/, /notebooklm/],
  ['Donnees-et-sauvegarde', /sauvegarde|\bnexus\b|\bpurge\b|persistance|perte de donnees/],
  ['Interface', /interface|refonte|\btheme\b|stitch|surcouches?|media hub|font mono|taille des chiffres/],
];

// L'ordre compte : la première règle qui va l'emporte.
const TYPES = [
  ['index', (n) => n === 'index'],
  ['note-du-jour', (n) => n.includes('etat et reprise')],
  ['registre', (n) => n.includes('chantiers gares')],
  ['passation', (n) => n.includes('passation')],
  ['synthese', (n) => n.includes('ameliorations tous les pilotes')],
  ['guide', (n) => n.includes('guide des essais')],
  ['site', (n) => n.includes('karic sites')],
  ['recette', (n) => /campagnes? (de )?recette|campagne test|\brecette\b/.test(n)],
  ['video', (n) => /\bvideo\b|\bclip\b/.test(n)],
  ['audit', (n) => /\baudit\b|\banalyse\b|\brevue\b/.test(n)],
  ['maquette', (n) => /\bprompts?\b|\bstitch\b|\bmaquette\b/.test(n)],
  ['chantier', () => true],
];

const normaliser = (s) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const guillemets = (s) => `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const liste = (l) => `[${l.map(guillemets).join(', ')}]`;

function lireEnTete(texte) {
  const m = texte.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const cles = new Set(m[1].split(/\r?\n/).map((l) => l.match(/^([A-Za-z_][\w-]*):/)?.[1]).filter(Boolean));
  return { bloc: m[0], corps: m[1], cles };
}

export function proposer(nomDeFichier, texte) {
  const titre = (texte.match(/^# (.+)$/m)?.[1] ?? basename(nomDeFichier, '.md')).trim();
  const nom = normaliser(basename(nomDeFichier, '.md'));
  const recherche = `${nom} ${normaliser(titre)}`;
  const date = nomDeFichier.match(/^(\d{4}-\d{2}-\d{2})/)?.[1];
  const type = TYPES.find(([, t]) => t(nom))[0];
  const jeux = JEUX.filter(([, r]) => r.test(recherche)).map(([j]) => j);
  const modules = MODULES.filter(([, r, seulNom]) => r.test(recherche) || seulNom?.test(nom)).map(([m]) => m);
  const valeurs = { title: guillemets(titre), type, jeux: liste(jeux), modules: liste(modules) };
  if (date) valeurs.date = date;
  return valeurs;
}

function traiter(chemin, ecrire) {
  const texte = readFileSync(chemin, 'utf8');
  const fin = texte.includes('\r\n') ? '\r\n' : '\n';
  const valeurs = proposer(basename(chemin), texte);
  const lignes = (cles) => CLES.filter((c) => c in valeurs && cles(c)).map((c) => `${c}: ${valeurs[c]}`);
  const existant = lireEnTete(texte);
  let nouveau = null;
  let manque = [];
  if (!existant) {
    manque = CLES.filter((c) => c in valeurs);
    nouveau = ['---', ...lignes(() => true), '---', ''].join(fin) + texte;
  } else {
    manque = CLES.filter((c) => c in valeurs && !existant.cles.has(c));
    if (manque.length) {
      const ajout = lignes((c) => manque.includes(c)).join(fin);
      const bloc = `---${fin}${existant.corps}${fin}${ajout}${fin}---${fin}`;
      nouveau = bloc + texte.slice(existant.bloc.length);
    }
  }
  if (manque.length && ecrire) writeFileSync(chemin, nouveau, 'utf8');
  return manque;
}

function principal() {
  const args = process.argv.slice(2);
  if (args[0] === '--voir') {
    const chemin = args[1];
    console.log(proposer(basename(chemin), readFileSync(chemin, 'utf8')));
    return;
  }
  const ecrire = args.includes('--ecrire');
  let incompletes = 0;
  let total = 0;
  for (const dossier of DOSSIERS) {
    for (const f of readdirSync(dossier, { withFileTypes: true })) {
      if (!f.isFile() || !f.name.endsWith('.md')) continue;
      total += 1;
      const manque = traiter(join(dossier, f.name), ecrire);
      if (manque.length) {
        incompletes += 1;
        if (!ecrire) console.log(`${join(dossier, f.name)} : manque ${manque.join(', ')}`);
      }
    }
  }
  if (ecrire) {
    console.log(`${total} notes, ${incompletes} complétées.`);
  } else {
    console.log(`${total} notes, ${incompletes} sans en-tête complet.`);
    if (incompletes) process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
