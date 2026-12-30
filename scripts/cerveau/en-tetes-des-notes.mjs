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
//
// Depuis le 18/12/2026, la vérification contrôle aussi LES LIENS DU CERVEAU (fonction
// `controlerLeCerveau`, plus bas). David : « complète les règles, le script et répare les oublis ».
// Le jour même, un audit avait trouvé sept oublis en un jour, de Claude et de Codex : chacun
// tenait ce qu'une machine vérifie (les en-têtes) et laissait glisser ce qui reposait sur sa
// mémoire (la note du jour dans le README, une note absente de l'index, une ligne fausse de
// l'accueil). Les règles contrôlées sont écrites dans la passation, § 7, « Tenir le cerveau ».

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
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
  ['Warhammer', /warhammer/],
  ['Kult', /\bkult\b/],
  ['Shaan', /\bshaan\b/],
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

// ─── Les liens du cerveau (18/12/2026) ───────────────────────────────────────────────────────
//
// Chaque constat cite la règle qu'il fait tenir. Le script ne corrige rien de lui-même : une
// ligne d'index ou d'accueil se rédige, elle ne se devine pas.

// Les sections du registre à partir du § 358 (naissance du cerveau) doivent être citées sur la page
// du jeu que leur titre nomme. Les plus anciennes ont été reprises à la main le 17/12.
const PREMIER_PARAGRAPHE_SUIVI = 358;

const lire = (racine, chemin) => readFileSync(join(racine, chemin), 'utf8');
const pages = (racine, dossier) =>
  readdirSync(join(racine, dossier)).filter((f) => f.endsWith('.md') && f !== 'INDEX.md').sort();
const titreDeLaPage = (texte, fichier) =>
  (texte.match(/^title:\s*"?(.+?)"?\s*$/m)?.[1] ?? basename(fichier, '.md')).trim();
// Un lien Markdown vers `cible`, encodé ou non, avec ou sans « ./ ».
const lieA = (texte, cible) => {
  const enc = cible.split('/').map(encodeURIComponent).join('/');
  return [cible, enc, cible.replace(/ /g, '%20')].some(
    (c) => texte.includes(`](${c})`) || texte.includes(`](./${c})`) || texte.includes(`](${c}#`),
  );
};
const valeursDeLaListe = (corps, cle) => {
  const brut = corps.match(new RegExp(`^${cle}:\\s*\\[(.*)\\]\\s*$`, 'm'))?.[1];
  if (brut === undefined) return [];
  return brut.split(',').map((v) => v.trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1')).filter(Boolean);
};

export function controlerLeCerveau(racine = '.') {
  const constats = [];
  const dire = (regle, message) => constats.push({ regle, message });
  const accueil = lire(racine, 'documentation/Cerveau/00-Accueil.md');
  const readme = lire(racine, 'documentation/README.md');

  // 1 · Chaque note de Planning est listée dans l'index de son dossier.
  for (const [dossier, index] of [
    ['documentation/Planning', 'documentation/Planning/INDEX.md'],
    ['documentation/Planning/Archive', 'documentation/Planning/Archive/INDEX.md'],
  ]) {
    const texte = lire(racine, index);
    for (const f of pages(racine, dossier)) {
      if (!lieA(texte, f)) dire('index', `${dossier}/${f} n'est pas listée dans ${index}`);
    }
  }

  // 2 · La note du jour la plus récente est celle que visent l'accueil et le README.
  const notesDuJour = readdirSync(join(racine, 'documentation/Planning'))
    .filter((f) => /^\d{4}-\d{2}-\d{2}-etat-et-reprise\.md$/.test(f))
    .sort();
  const derniere = notesDuJour.at(-1);
  if (derniere) {
    if (!lieA(accueil, `../Planning/${derniere}`))
      dire('note-du-jour', `l'accueil du cerveau ne vise pas la note du jour ${derniere}`);
    if (!lieA(readme, `Planning/${derniere}`))
      dire('note-du-jour', `documentation/README.md ne vise pas la note du jour ${derniere}`);
  }

  // 3 · Chaque page de jeu : nom connu du script, index, ligne d'accueil à son nom, vue de tableau.
  const nomsDesJeux = new Set(JEUX.map(([j]) => j));
  const indexDesJeux = lire(racine, 'documentation/Cerveau/Jeux/INDEX.md');
  const tableauDesJeux = lire(racine, 'documentation/Cerveau/Tableaux/Notes-par-jeu.base');
  const pagesDesJeux = new Map();
  for (const f of pages(racine, 'documentation/Cerveau/Jeux')) {
    const titre = titreDeLaPage(lire(racine, `documentation/Cerveau/Jeux/${f}`), f);
    pagesDesJeux.set(titre, f);
    if (!nomsDesJeux.has(titre))
      dire('jeu', `Jeux/${f} (« ${titre} ») manque à la liste JEUX de scripts/cerveau/en-tetes-des-notes.mjs`);
    if (!lieA(indexDesJeux, f)) dire('jeu', `Jeux/${f} n'est pas listée dans Cerveau/Jeux/INDEX.md`);
    const ligne = accueil.split(/\r?\n/).find((l) => l.startsWith('|') && lieA(l, `Jeux/${f}`));
    if (!ligne) dire('jeu', `Jeux/${f} n'a pas sa ligne dans le tableau des jeux de l'accueil`);
    // L'accueil peut abréger (« Torg » pour « Torg Eternity »), pas nommer un autre jeu : le
    // 17/12, la ligne « L'Appel de Cthulhu » menait à Chroniques Oubliées Contemporain.
    else if (!normaliser(titre).includes(normaliser(ligne.split('|')[1] ?? '')))
      dire('jeu', `la ligne de l'accueil qui mène à Jeux/${f} ne porte pas son nom, « ${titre} »`);
    if (!tableauDesJeux.includes(`jeux.contains("${titre}")`))
      dire('jeu', `« ${titre} » n'a pas sa vue dans Cerveau/Tableaux/Notes-par-jeu.base`);
  }

  // 4 · Chaque page de module : nom connu du script, index, accueil, vue de tableau.
  const nomsDesModules = new Set(MODULES.map(([m]) => m));
  const indexDesModules = lire(racine, 'documentation/Cerveau/Modules/INDEX.md');
  const tableauDesModules = lire(racine, 'documentation/Cerveau/Tableaux/Notes-par-module.base');
  for (const f of pages(racine, 'documentation/Cerveau/Modules')) {
    const nom = basename(f, '.md');
    if (!nomsDesModules.has(nom))
      dire('module', `Modules/${f} manque à la liste MODULES de scripts/cerveau/en-tetes-des-notes.mjs`);
    if (!lieA(indexDesModules, f)) dire('module', `Modules/${f} n'est pas listée dans Cerveau/Modules/INDEX.md`);
    if (!lieA(accueil, `Modules/${f}`)) dire('module', `Modules/${f} n'est pas reliée depuis l'accueil du cerveau`);
    if (!tableauDesModules.includes(`modules.contains("${nom}")`))
      dire('module', `« ${nom} » n'a pas sa vue dans Cerveau/Tableaux/Notes-par-module.base`);
  }

  // 5 · Les valeurs « jeux » et « modules » des en-têtes sont des noms de pages : sinon, la note
  //     n'entre dans aucun tableau, sans que rien ne le dise.
  for (const dossier of DOSSIERS) {
    for (const f of readdirSync(join(racine, dossier)).filter((n) => n.endsWith('.md'))) {
      const entete = lireEnTete(lire(racine, `${dossier}/${f}`));
      if (!entete) continue;
      for (const j of valeursDeLaListe(entete.corps, 'jeux'))
        if (!pagesDesJeux.has(j)) dire('en-tete', `${dossier}/${f} : jeu « ${j} » sans page dans Cerveau/Jeux/`);
      for (const m of valeursDeLaListe(entete.corps, 'modules'))
        if (!existsSync(join(racine, 'documentation/Cerveau/Modules', `${m}.md`)))
          dire('en-tete', `${dossier}/${f} : module « ${m} » sans page dans Cerveau/Modules/`);
    }
  }

  // 6 · Une section du registre qui nomme un jeu dans son titre est citée sur la page du jeu.
  const registre = lire(racine, 'documentation/Planning/2026-08-23-chantiers-gares.md');
  for (const m of registre.matchAll(/^### (\d+) · (.+)$/gm)) {
    const numero = Number(m[1]);
    if (numero < PREMIER_PARAGRAPHE_SUIVI) continue;
    const titre = normaliser(m[2]);
    for (const [jeu, motif] of JEUX) {
      const page = pagesDesJeux.get(jeu);
      if (!page || !motif.test(titre)) continue;
      const texte = lire(racine, `documentation/Cerveau/Jeux/${page}`);
      if (!new RegExp(`§\\s?${numero}(?!\\d)`).test(texte))
        dire('registre', `le § ${numero} (« ${m[2].trim()} ») n'est pas cité sur Cerveau/Jeux/${page}`);
    }
  }

  return constats;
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
    return;
  }
  console.log(`${total} notes, ${incompletes} sans en-tête complet.`);
  const constats = controlerLeCerveau('.');
  for (const c of constats) console.log(`[${c.regle}] ${c.message}`);
  console.log(`Liens du cerveau : ${constats.length} constat(s).`);
  if (incompletes || constats.length) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
