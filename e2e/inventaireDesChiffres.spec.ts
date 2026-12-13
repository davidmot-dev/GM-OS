import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {
    lancerGmOs, attendreLHydratation, ouvrirLeModule, CAMPAGNE_TEMOIN, LES_PANNEAUX, type GmOsLance,
} from './lancerGmOs';

/**
 * **L'inventaire des chiffres — la taille de chaque texte en chasse fixe, panneau par panneau.**
 *
 * Chantier § 353 (`documentation/Planning/2026-12-13-taille-des-chiffres-font-mono.md`), T1 et T3.
 * Depuis le 05/09/2026, la règle du curseur « Chiffres et code » (`src/index.css`) est hors couche
 * et se calcule en `1em` du parent : un `font-mono text-5xl` s'affiche à la taille de son parent.
 * Corriger la règle change la taille de tout ce qui en dépend — David a voulu **voir la liste
 * avant** (décision du 13/12 : « Inventaire et captures »).
 *
 * Pour chaque élément visible `.font-mono, code, kbd, samp, pre` :
 * - sa taille **mesurée** (ce que l'écran affiche) ;
 * - sa taille **écrite** : celle que sa classe de taille donne à un élément témoin hors chasse
 *   fixe (`text-ui-10`, `text-5xl`, `text-[14px]`…), s'il en porte une ;
 * - la taille de son parent.
 * Avant la correction, `mesurée ≠ écrite` annonce un élément qui va changer ; après, les deux
 * doivent coïncider (curseur à 1).
 *
 *   npm run build
 *   GMOS_INVENTAIRE_ETIQUETTE=avant npx playwright test e2e/inventaireDesChiffres.spec.ts --reporter=list
 *
 * Sortie : `GMOS_SORTIE_INVENTAIRE` (dossier), sinon `output/inventaire-des-chiffres/` — hors du
 * dépôt ; un fichier `<étiquette>.json` et la capture de chaque panneau dans `<étiquette>/`. Même lanceur, même campagne témoin, même heure figée et
 * même taille de fenêtre que `ecransDeReference.spec.ts`, avec les personnalités telles que
 * l'application démarre (allumées : le défaut adopté par David).
 */

const LARGEUR = 1440;
const HAUTEUR = 900;
const L_HEURE = new Date('2026-06-20T21:00:00');
const SORTIE = path.resolve(process.env.GMOS_SORTIE_INVENTAIRE ?? 'output/inventaire-des-chiffres');
const ETIQUETTE = process.env.GMOS_INVENTAIRE_ETIQUETTE ?? 'releve';
/** Un fichier par panneau : `Horloge & Temps` → `horloge-temps.png`. */
const nomDeFichier = (panneau: string) =>
    panneau.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';

export interface ChiffreMesure {
    /** Un chemin lisible : la balise et ses classes, et celles de deux ancêtres. */
    chemin: string;
    classes: string;
    texte: string;
    /** La classe de taille portée par l'élément lui-même (`text-ui-10`…), ou `null`. */
    tailleEcrite: string | null;
    /** La taille que cette classe donne à un témoin hors chasse fixe, en px. */
    pxEcrits: number | null;
    pxMesures: number;
    pxDuParent: number;
    /** Une taille posée en `style` l'emporte sur toute règle : l'élément n'est pas concerné. */
    styleEnLigne: boolean;
}

let gmos: GmOsLance;
const releve: Record<string, ChiffreMesure[]> = {};

async function imposerLaTaille(): Promise<void> {
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await fenetre.evaluate((w, [l, h]) => { if (w.isMaximized()) w.unmaximize(); w.setContentSize(l, h); }, [LARGEUR, HAUTEUR]);
    await expect.poll(async () => {
        const [l, h] = await fenetre.evaluate(w => w.getContentSize());
        return Math.abs(l - LARGEUR) <= 1 && Math.abs(h - HAUTEUR) <= 1 ? 'ok' : `${l} × ${h}`;
    }, { timeout: 5_000 }).toBe('ok');
}

test.beforeAll(async () => {
    gmos = await lancerGmOs({ semence: CAMPAGNE_TEMOIN });
    await attendreLHydratation(gmos);
    const fenetre = await gmos.application.browserWindow(gmos.fenetre);
    await imposerLaTaille();
    await fenetre.evaluate(w => w.webContents.setAudioMuted(true));
    await gmos.fenetre.clock.setFixedTime(L_HEURE);
    await expect(gmos.fenetre.locator('[data-ecran-d-accueil]')).toHaveCount(0, { timeout: 15_000 });
});

test.afterAll(async () => {
    await gmos?.fermer();
    if (Object.keys(releve).length === 0) return;
    fs.mkdirSync(SORTIE, { recursive: true });
    const fichier = path.join(SORTIE, `${ETIQUETTE}.json`);
    fs.writeFileSync(fichier, JSON.stringify({ etiquette: ETIQUETTE, mesureLe: new Date().toISOString(), releve }, null, 2));
    const tous = Object.values(releve).flat();
    const ecarts = tous.filter(c => c.pxEcrits !== null && !c.styleEnLigne && Math.abs(c.pxEcrits - c.pxMesures) > 0.05);
    console.log(`[inventaire] ${tous.length} éléments en chasse fixe, ${tous.filter(c => c.tailleEcrite).length} avec une taille écrite, ${ecarts.length} affichés à une autre taille que la leur → ${fichier}`);
});

/** Mesure, dans la page, chaque texte en chasse fixe visible. */
function mesurerLesChiffres(): Promise<ChiffreMesure[]> {
    return gmos.fenetre.evaluate(() => {
        const TAILLE = /(?:^|\s)(text-(?:ui-\d+|xs|sm|base|lg|\d?xl|\[(?:length:)?[\d.]+(?:px|rem|em)\]))(?=\s|$)/;
        const temoins = new Map<string, number>();
        /* Le témoin porte la seule classe de taille, hors chasse fixe : c'est la taille écrite. */
        const pxDeLaClasse = (classe: string) => {
            if (!temoins.has(classe)) {
                const t = document.createElement('span');
                t.className = classe;
                t.textContent = '0';
                document.body.appendChild(t);
                temoins.set(classe, parseFloat(getComputedStyle(t).fontSize));
                t.remove();
            }
            return temoins.get(classe)!;
        };
        const decrire = (e: Element | null) => {
            if (!e) return '';
            const classes = (e.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 4).join('.');
            return e.tagName.toLowerCase() + (classes ? `.${classes}` : '');
        };
        return [...document.querySelectorAll('.font-mono, code, kbd, samp, pre')]
            .filter(e => e.getClientRects().length > 0 && (e.textContent ?? '').trim() !== '')
            .map(e => {
                const classes = e.getAttribute('class') ?? '';
                const tailleEcrite = TAILLE.exec(classes)?.[1] ?? null;
                return {
                    chemin: [decrire(e.parentElement?.parentElement ?? null), decrire(e.parentElement), decrire(e)]
                        .filter(Boolean).join(' > '),
                    classes,
                    texte: (e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40),
                    tailleEcrite,
                    pxEcrits: tailleEcrite ? pxDeLaClasse(tailleEcrite) : null,
                    pxMesures: parseFloat(getComputedStyle(e).fontSize),
                    pxDuParent: e.parentElement ? parseFloat(getComputedStyle(e.parentElement).fontSize) : NaN,
                    styleEnLigne: (e as HTMLElement).style?.fontSize !== '',
                };
            });
    });
}

for (const panneau of LES_PANNEAUX) {
    test(panneau, async () => {
        await ouvrirLeModule(gmos, panneau);
        await expect.poll(() => gmos.fenetre.locator('main').last().innerText(), { timeout: 15_000 }).not.toBe('');
        await gmos.fenetre.waitForTimeout(1_500);
        await imposerLaTaille();

        releve[panneau] = await mesurerLesChiffres();
        expect(releve[panneau].every(c => Number.isFinite(c.pxMesures))).toBe(true);

        /*
          La capture du panneau, pour la comparaison avant / après de T3. Les captures de
          référence (`ecransDeReference.spec.ts`) ne servent pas ici : le 13/12, toutes
          échouaient avant la moindre modification (1 440 × 900 rendus pour 1 441 × 901 attendus —
          l'écran principal n'était pas le Zenbook à 200 %). Deux captures prises sur la même
          machine, de la même façon, se comparent.
        */
        await gmos.fenetre.screenshot({
            path: path.join(SORTIE, ETIQUETTE, nomDeFichier(panneau)),
            animations: 'disabled', caret: 'hide', scale: 'css',
        });

        /* Cortex IA est un panneau latéral : il resterait ouvert sur les écrans suivants. */
        if (panneau === 'Cortex IA') await ouvrirLeModule(gmos, panneau);
    });
}

/**
 * **Les témoins (T2, C1 à C5)** — des éléments posés dans la page de la vraie application, sur
 * la feuille construite, pour mesurer la règle elle-même plutôt qu'un écran qui peut changer.
 * Chaque taille attendue est celle d'un témoin **hors** chasse fixe portant la même classe.
 */
test('les témoins : la taille écrite, la taille héritée, le curseur, les autres bandes', async () => {
    const mesures = await gmos.fenetre.evaluate(() => {
        const racine = document.documentElement;
        const scene = document.createElement('div');
        scene.innerHTML = `
            <div class="text-sm"><span data-t="mono-5xl" class="font-mono text-5xl">42</span></div>
            <div class="text-lg"><span data-t="mono-ui10" class="font-mono text-ui-10">42</span>
                <span data-t="mono-nu" class="font-mono">42</span>
                <code data-t="code">x</code><kbd data-t="kbd-xs" class="text-xs">Échap</kbd></div>
            <span data-t="5xl" class="text-5xl">42</span><span data-t="ui10" class="text-ui-10">42</span>
            <span data-t="xs" class="text-xs">42</span><span data-t="lg" class="text-lg">42</span>
            <div class="prose"><p data-t="prose-p">texte <code data-t="prose-code">x</code>
                <kbd data-t="prose-kbd">K</kbd></p><pre data-t="prose-pre"><code data-t="prose-pre-code">y</code></pre></div>
            <div class="prose prose-sm"><p data-t="prose-sm-p">texte <code data-t="prose-sm-code">x</code></p></div>`;
        document.body.appendChild(scene);
        const px = (t: string) => parseFloat(getComputedStyle(scene.querySelector(`[data-t="${t}"]`)!).fontSize);
        const releve = () => Object.fromEntries(
            ['mono-5xl', 'mono-ui10', 'mono-nu', 'code', 'kbd-xs', '5xl', 'ui10', 'xs', 'lg',
                'prose-p', 'prose-code', 'prose-kbd', 'prose-pre', 'prose-pre-code', 'prose-sm-p', 'prose-sm-code'].map(t => [t, px(t)]));
        const a1 = releve();
        racine.style.setProperty('--echelle-mono', '1.5');
        const a15 = releve();
        racine.style.removeProperty('--echelle-mono');
        scene.remove();
        return { a1, a15 };
    });
    const { a1, a15 } = mesures;

    // C1 : la taille écrite, quel que soit le parent.
    expect(a1['mono-5xl']).toBeCloseTo(a1['5xl'], 1);
    expect(a1['mono-ui10']).toBeCloseTo(a1['ui10'], 1);
    // C2 et C4 : sans taille écrite, celle du parent ; `kbd` garde la sienne.
    expect(a1['mono-nu']).toBeCloseTo(a1['lg'], 1);
    expect(a1['code']).toBeCloseTo(a1['lg'], 1);
    expect(a1['kbd-xs']).toBeCloseTo(a1['xs'], 1);
    // C3 : le curseur multiplie tous les chiffres, tailles écrites comprises.
    for (const t of ['mono-5xl', 'mono-ui10', 'mono-nu', 'code', 'kbd-xs'] as const) {
        expect(a15[t], t).toBeCloseTo(a1[t] * 1.5, 1);
    }
    // C5 : le reste de l'interface ne bouge pas.
    for (const t of ['5xl', 'ui10', 'xs', 'lg', 'prose-p', 'prose-sm-p'] as const) expect(a15[t], t).toBeCloseTo(a1[t], 1);
    /*
      C4 dans les documents Markdown (revue du 13/12, point 1) : le greffon typographique garde ses
      proportions (le code à 0,875 em du texte, 0,857 en `prose-sm`), et le curseur les multiplie.
      Un bloc `pre` ne compte qu'une fois : son `code` hérite, il ne se multiplie pas deux fois.
    */
    expect(a1['prose-code']).toBeCloseTo(a1['prose-p'] * 0.875, 1);
    expect(a1['prose-sm-code']).toBeCloseTo(a1['prose-sm-p'] * 0.8571429, 1);
    for (const t of ['prose-code', 'prose-kbd', 'prose-pre', 'prose-pre-code', 'prose-sm-code'] as const) {
        expect(a15[t], t).toBeCloseTo(a1[t] * 1.5, 1);
    }
    expect(a15['prose-pre-code']).toBeCloseTo(a15['prose-pre'], 1);
});
