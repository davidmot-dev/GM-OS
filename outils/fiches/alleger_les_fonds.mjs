// Allège les fonds de page des gabarits du moteur de fiches — 2026-12-07, Claude Code, à la demande
// de David (« Investigue le poids », puis « Ok » ; registre § 1 bis du 07/12, § 330).
//
// Le moteur `docs/fiches/Character_Sheet_Manager.html` pesait 56 Mo, dont 54,7 de fonds de page en
// base64 (`backgroundData`, 46 images) : les constructeurs livrent des scans jusqu'à quatre fois la
// taille de la page (Pendragon, 02/12 : 2 376 × 3 096 px pour 594 pt, 4,1 Mo par page). Le cockpit
// relit ces 56 Mo à chaque fiche ouverte, et chaque tablette les tire par le Wi-Fi (port 3002) puis
// les recopie dans son stockage.
//
// Chaque fond est borné à TROIS fois la largeur de sa page (216 ppp à l'impression) et réécrit en
// WebP qualité 85 — réglage choisi le 07/12 : ≈ 13 Mo en tout, aucun écart visible à l'écran
// (planche de comparaison : Pendragon et NOC). Un fond déjà léger n'est pas touché, et un fond
// réécrit n'est gardé que s'il est nettement plus petit : un second passage ne change rien.
// BUILTIN_VERSION monte UNE fois, pour que les bibliothèques déjà garnies (le meneur, chaque
// tablette) reçoivent les gabarits allégés ; les personnages ne changent pas.
//
// Les fiches livrées (`docs/fiches/<Jeu>/*.html`) gardent leurs fonds d'origine : elles sont la
// source pleine définition. Après toute nouvelle intégration au moteur, rejouer ce script.
// Usage : node outils/fiches/alleger_les_fonds.mjs [--essai]   (--essai : mesure sans écrire)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage } from '@napi-rs/canvas';

/** Les fonds sont bornés à ce multiple de la largeur de la page (en points). */
export const FACTEUR_DE_DEFINITION = 3;
export const QUALITE_WEBP = 85;
/** Un fond plus léger que ceci, et pas plus large que la borne, est laissé tel quel. */
export const POIDS_TOLERE = 400 * 1024;

/** Le fond allégé, ou `null` s'il n'y a rien à gagner. */
export async function allegerUnFond(dataUri, largeurDeLaPage) {
    const m = /^data:([a-z/+.-]+);base64,(.+)$/s.exec(dataUri ?? '');
    if (!m) return null;
    const brut = Buffer.from(m[2], 'base64');
    const image = await loadImage(brut);
    const borne = Math.round(Number(largeurDeLaPage) * FACTEUR_DE_DEFINITION);
    const tropLarge = borne > 0 && image.width > borne + 2;
    if (!tropLarge && brut.length <= POIDS_TOLERE) return null;
    const largeur = tropLarge ? borne : image.width;
    const hauteur = Math.round(image.height * largeur / image.width);
    const toile = createCanvas(largeur, hauteur);
    const ctx = toile.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, largeur, hauteur);
    const webp = await toile.encode('webp', QUALITE_WEBP);
    if (webp.length > brut.length * 0.8) return null;
    return { dataUri: `data:image/webp;base64,${webp.toString('base64')}`, avant: brut.length, apres: webp.length,
        definition: `${image.width}×${image.height} → ${largeur}×${hauteur}` };
}

/** Allège les fonds de tous les gabarits ; rend le rapport, page par page. */
export async function allegerLesGabarits(modeles) {
    const rapport = [];
    for (const modele of modeles) {
        for (const page of modele.pages ?? []) {
            const r = await allegerUnFond(page.backgroundData, page.width);
            if (!r) continue;
            page.backgroundData = r.dataUri;
            rapport.push({ gabarit: modele.id, page: page.label ?? page.id, definition: r.definition, avant: r.avant, apres: r.apres });
        }
    }
    return rapport;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
    const essai = process.argv.includes('--essai');
    const moteur = 'docs/fiches/Character_Sheet_Manager.html';
    let source = fs.readFileSync(moteur, 'utf8');
    const expression = /(<script id="builtinTemplates" type="application\/json">)([\s\S]*?)(<\/script>)/;
    const bloc = source.match(expression);
    assert.ok(bloc, 'bloc builtinTemplates introuvable');
    const modeles = JSON.parse(bloc[2]);
    const ids = modeles.map(t => t.id);
    const rapport = await allegerLesGabarits(modeles);
    // Rien d'autre ne bouge : mêmes gabarits, dans le même ordre.
    assert.deepEqual(modeles.map(t => t.id), ids);
    const ko = n => `${Math.round(n / 1024)} Ko`;
    for (const r of rapport) console.log(`${r.gabarit} · ${r.page} : ${r.definition}, ${ko(r.avant)} → ${ko(r.apres)}`);
    if (rapport.length === 0) { console.log('Rien à alléger.'); process.exit(0); }

    const version = Number(/const BUILTIN_VERSION=(\d+);/.exec(source)?.[1]);
    assert.ok(version >= 32, 'BUILTIN_VERSION illisible');
    source = source.replace(expression, () => bloc[1] + JSON.stringify(modeles).replaceAll('<', '\\u003c') + bloc[3]);
    source = source.replace(`const BUILTIN_VERSION=${version};`,
        () => `/* ${version + 1} : les fonds de page allégés, ${FACTEUR_DE_DEFINITION} × la page en WebP ${QUALITE_WEBP} (${new Date().toISOString().slice(0, 10)}). */ const BUILTIN_VERSION=${version + 1};`);
    assert.ok(source.includes(`const BUILTIN_VERSION=${version + 1};`));
    console.log(JSON.stringify({ pages: rapport.length, moteurAvant: `${(fs.statSync(moteur).size / 1e6).toFixed(1)} Mo`,
        moteurApres: `${(Buffer.byteLength(source) / 1e6).toFixed(1)} Mo`, version: version + 1, essai }));
    if (!essai) fs.writeFileSync(moteur, source);
}
