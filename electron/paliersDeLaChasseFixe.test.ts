import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * **La taille des chiffres et du code — la règle de `.font-mono` et ses paliers jumeaux.**
 *
 * Chantier § 353 (`documentation/Planning/2026-12-13-taille-des-chiffres-font-mono.md`), T2.
 * Du 05/09 au 13/12/2026, la règle du curseur « Chiffres et code » était écrite **hors de toute
 * couche** et se calculait en `1em` du parent : elle passait devant les tailles de Tailwind, et
 * un `font-mono text-5xl` s'affichait à la taille de son parent. Les 103 chiffres à taille écrite
 * des vingt panneaux étaient dans ce cas (inventaire du 13/12, T1).
 *
 * La correction tient en deux choses, gardées ici :
 * 1. la règle vit dans `@layer base` — une taille écrite (couche `utilities`) l'emporte ;
 * 2. sur le texte en chasse fixe, **chaque palier `--text-…` de `@theme` est redéclaré**, égal à
 *    son expression multipliée par `var(--echelle-mono, 1)`. Tailwind écrit ses tailles
 *    `font-size: var(--text-ui-10)`, lue sur l'élément : la taille écrite suit donc le curseur
 *    (décision de David du 13/12 : « Oui, tous les chiffres »).
 *
 * Un palier ajouté ou changé dans `@theme` sans son jumeau ferait échapper ses chiffres au
 * curseur, sans que rien ne le dise : c'est ce que ce fichier empêche.
 *
 * Dans `electron/` parce qu'il lit le disque : `index.css` est illisible depuis les essais du
 * rendu (`src/theme/bandesDeTaille.test.ts` le dit, trois façons essayées).
 */

const FEUILLE = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'index.css'), 'utf8');

/** La feuille sans ses commentaires : un exemple cité en commentaire ne compte pas. */
const SANS_COMMENTAIRES = FEUILLE.replace(/\/\*[\s\S]*?\*\//g, '');

/** Le contenu d'un bloc `{ … }` qui s'ouvre à `debut` (l'index de son accolade). */
function contenuDuBloc(texte: string, debut: number): string {
    let profondeur = 0;
    for (let i = debut; i < texte.length; i++) {
        if (texte[i] === '{') profondeur++;
        else if (texte[i] === '}' && --profondeur === 0) return texte.slice(debut + 1, i);
    }
    throw new Error('Accolade non refermée dans index.css');
}

/** Tous les blocs ouverts par `entete` (`@theme`, `@layer base`…). */
function blocs(entete: RegExp): string[] {
    const trouves: string[] = [];
    for (const m of SANS_COMMENTAIRES.matchAll(entete)) {
        trouves.push(contenuDuBloc(SANS_COMMENTAIRES, m.index! + m[0].length - 1));
    }
    return trouves;
}

/** `--text-ui-10: calc(…);` → [nom, expression], hauteurs de ligne exclues. */
function paliers(css: string): Map<string, string> {
    const lus = new Map<string, string>();
    for (const m of css.matchAll(/(--text-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
        if (!m[1].endsWith('--line-height')) lus.set(m[1], m[2].trim().replace(/\s+/g, ' '));
    }
    return lus;
}

const SELECTEURS = /\.font-mono\s*,\s*code\s*,\s*kbd\s*,\s*samp\s*,\s*pre\s*\{/g;
const REGLE_DU_CURSEUR = /font-size\s*:\s*calc\(\s*1em\s*\*\s*var\(--echelle-mono,\s*1\)\s*\)/;

const DU_THEME = paliers(blocs(/@theme\s*\{/g).join('\n'));
const COUCHE_BASE = blocs(/@layer\s+base\s*\{/g).join('\n');
const POUR_LA_CHASSE_FIXE = [...COUCHE_BASE.matchAll(SELECTEURS)]
    .map(m => contenuDuBloc(COUCHE_BASE, m.index! + m[0].length - 1)).join('\n');

describe('la règle du curseur « Chiffres et code »', () => {
    it('vit dans la couche `base` : une taille écrite l’emporte', () => {
        expect(POUR_LA_CHASSE_FIXE).toMatch(REGLE_DU_CURSEUR);
    });

    it('n’existe nulle part hors de cette couche', () => {
        const ailleurs = SANS_COMMENTAIRES.replace(COUCHE_BASE, '');
        expect(ailleurs).not.toMatch(REGLE_DU_CURSEUR);
    });

    /*
     * Revue du § 353 (13/12) : la règle en `1em` se lit sur le parent. Un `code` dans un `pre`
     * valait la taille × curseur² ; imbriqué dans un autre texte en chasse fixe, il reprend
     * désormais la taille de son parent, qui porte déjà le curseur.
     */
    it('ne multiplie pas deux fois un texte en chasse fixe imbriqué dans un autre', () => {
        const LISTE = String.raw`:is\(\s*\.font-mono\s*,\s*code\s*,\s*kbd\s*,\s*samp\s*,\s*pre\s*\)`;
        const imbrique = new RegExp(`${LISTE}\\s+${LISTE}\\s*\\{([^}]*)\\}`).exec(COUCHE_BASE);
        expect(imbrique, 'la règle de l’imbrication manque à la couche `base`').not.toBeNull();
        expect(imbrique![1]).toMatch(/font-size\s*:\s*1em\s*;/);
        expect(imbrique![1]).not.toMatch(/echelle-mono/);
    });
});

describe('chaque palier de `@theme` a son jumeau multiplié par le curseur', () => {
    it('les paliers du thème sont bien lus (19 le 13/12)', () => {
        expect(DU_THEME.size).toBeGreaterThanOrEqual(19);
        expect(DU_THEME.get('--text-ui-10')).toBe('calc(0.7353rem * var(--echelle-interface, 1))');
    });

    const jumeaux = paliers(POUR_LA_CHASSE_FIXE);

    it.each([...DU_THEME])('%s', (nom, expression) => {
        const attendu = expression.replace(/\)$/, ' * var(--echelle-mono, 1))');
        expect(attendu).not.toBe(expression);
        expect(jumeaux.get(nom)).toBe(attendu);
    });

    it('aucun jumeau sans palier d’origine', () => {
        expect([...jumeaux.keys()].filter(nom => !DU_THEME.has(nom))).toEqual([]);
    });
});

/*
 * **Le code des documents Markdown** (revue du 13/12, point 1). Le greffon typographique écrit
 * ses propres tailles — `.prose :where(code) { font-size: .875em }` — dans une couche Tailwind
 * postérieure à `base` : la règle du curseur, rangée dans `base` par T2, ne les atteignait plus,
 * et le code du wiki, des règles et de l'Oracle ne suivait plus « Chiffres et code ». La
 * configuration redonne au greffon chacune de ses tailles en `em`, multipliée par le curseur.
 */
type StylesDuGreffon = Record<string, { css: Record<string, Record<string, unknown>> | Array<Record<string, Record<string, unknown>>> }>;
const aplatir = (css: StylesDuGreffon[string]['css'] | undefined) => Object.assign({}, ...[css ?? {}].flat()) as Record<string, Record<string, unknown>>;

describe('le code des documents Markdown suit le curseur', async () => {
    const { createRequire } = await import('node:module');
    const exiger = createRequire(__filename);
    const greffon = exiger('@tailwindcss/typography/src/styles.js') as StylesDuGreffon;
    /* Adresse calculée : la configuration est en JavaScript, sans types à vérifier. */
    const adresse = new URL('../tailwind.config.js', `file:///${__dirname.replace(/\\/g, '/')}/`).href;
    const configuration = (await import(/* @vite-ignore */ adresse)).default as {
        theme: { extend: { typography?: StylesDuGreffon } };
    };
    const tailles = Object.entries(greffon).flatMap(([variante, { css }]) =>
        Object.entries(aplatir(css))
            .filter(([selecteur, regle]) => /\b(code|kbd|samp|pre)\b/.test(selecteur)
                && typeof regle?.fontSize === 'string' && /^[\d.]+em$/.test(regle.fontSize as string))
            .map(([selecteur, regle]) => [variante, selecteur, regle.fontSize as string] as const));

    it('les tailles du greffon sont bien lues (code, kbd, pre, titres ; six variantes)', () => {
        expect(tailles).toContainEqual(['DEFAULT', 'code', '0.875em']);
        expect(tailles).toContainEqual(['sm', 'h3 code', '0.8888889em']);
        expect(new Set(tailles.map(([v]) => v)).size).toBeGreaterThanOrEqual(6);
    });

    it.each(tailles)('prose %s · %s (%s)', (variante, selecteur, taille) => {
        const regle = aplatir(configuration.theme.extend.typography?.[variante]?.css)[selecteur];
        expect(regle?.fontSize).toBe(`calc(${taille} * var(--echelle-mono, 1))`);
    });
});
