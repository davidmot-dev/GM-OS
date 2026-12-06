/**
 * **Le repli des teintes pâles** — § 1 bis du registre (constat du 15/11/2026, traité le 06/12/2026 sur
 * décision de David : « Repli transparent »).
 *
 * Tailwind 4 écrit une couleur à opacité (`bg-etat-danger/10`) en deux temps : la couleur **pleine**,
 * puis, sous `@supports (color: color-mix(…))`, le mélange à 10 %. Un navigateur sans `color-mix()`
 * (Chromium < 111 : Silk 108 de la Fire HD 8) garde la couleur pleine : un fond à 10 % devient un pavé
 * plein, et le texte de la même couleur y disparaît (« Quitter la session », essai du 15/11).
 *
 * Ce greffon, passé **après** Tailwind, remplace ce repli par `transparent` pour les **fonds** de
 * 30 % ou moins : sur un vieux navigateur la teinte pâle s'efface au lieu de tout couvrir. Les
 * navigateurs qui savent `color-mix()` (Electron, Firefox, Chrome ≥ 111) lisent la règle du
 * `@supports` et ne voient aucune différence. Bordures et textes gardent leur repli plein : une
 * bordure plus franche ou un texte plus net restent lisibles.
 *
 * Trois formes sont reconnues : la règle imbriquée que Tailwind émet
 * (`.x { background-color: C; @supports (…) { background-color: color-mix(…) } }`), la forme
 * aplatie (`.x { … }` puis `@supports (…) { .x { … } }`), et la forme regroupée par l'optimiseur
 * (`.x, .x\/10 { … }`), où la teinte pâle reçoit sa propre règle.
 */
export const SEUIL_DES_TEINTES_PALES = 30;

const MELANGE = /^color-mix\(\s*in\s+[a-z]+\s*,\s*(.+?)\s+([\d.]+)%\s*,\s*transparent\s*\)$/i;

/** La déclaration de repli `prop: couleur` d'une règle, directement dans ses enfants. */
function replisDans(regle, prop, couleur) {
    return (regle.nodes ?? []).filter(n => n.type === 'decl' && n.prop === prop && n.value.trim() === couleur);
}

/** @param {{ seuil?: number }} [options] */
export default function repliDesTeintesPales(options = {}) {
    const seuil = options.seuil ?? SEUIL_DES_TEINTES_PALES;
    return {
        postcssPlugin: 'gmos-repli-des-teintes-pales',
        OnceExit(racine) {
            racine.walkAtRules('supports', supports => {
                if (!/color-mix/i.test(supports.params)) return;
                supports.walkDecls('background-color', melange => {
                    const m = MELANGE.exec(melange.value.trim());
                    if (!m || Number(m[2]) > seuil) return;
                    const couleur = m[1].trim();
                    if (melange.parent === supports && supports.parent?.type === 'rule') {
                        // Imbriqué : le repli est dans la règle qui porte le @supports.
                        for (const repli of replisDans(supports.parent, 'background-color', couleur)) repli.value = 'transparent';
                    } else if (melange.parent?.type === 'rule' && supports.parent) {
                        // Aplati : une règle sœur, avant le @supports, qui vise ce sélecteur.
                        const selecteur = melange.parent.selector;
                        const freres = supports.parent.nodes;
                        for (let i = freres.indexOf(supports) - 1; i >= 0; i--) {
                            const n = freres[i];
                            if (n.type !== 'rule' || !n.selectors.includes(selecteur)) continue;
                            const replis = replisDans(n, 'background-color', couleur);
                            if (!replis.length) continue;
                            if (n.selectors.length === 1) for (const repli of replis) repli.value = 'transparent';
                            // L'optimiseur a regroupé `.bg-app-bg,.bg-app-bg\/10` : la teinte pâle reçoit sa
                            // propre règle, juste après, qui l'emporte encore avant le @supports.
                            else n.after(n.clone({ selector: selecteur, nodes: [] }).append({ prop: 'background-color', value: 'transparent' }));
                            break;
                        }
                    }
                });
            });
        },
    };
}
repliDesTeintesPales.postcss = true;
