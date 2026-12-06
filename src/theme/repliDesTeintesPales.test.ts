import { describe, expect, it } from 'vitest';
import postcss from 'postcss';
import repliDesTeintesPales, { SEUIL_DES_TEINTES_PALES } from '../../outils/construction/repliDesTeintesPales.mjs';

/**
 * **Le repli des teintes pâles** — § 1 bis du registre (constat du 15/11 sur la Fire HD 8, Silk 108 ;
 * traité le 06/12, décision de David : « Repli transparent »). Sans `color-mix()`, un fond à 10 %
 * retombait sur la couleur pleine et cachait son texte ; il s'efface désormais.
 */
const SUPPORTS = '@supports (color:color-mix(in lab,red,red))';
const traiter = async (css: string) => (await postcss([repliDesTeintesPales()]).process(css, { from: undefined })).css;

describe('le repli des teintes pâles', () => {
    it('forme imbriquée de Tailwind : un fond à 10 % retombe sur transparent, plus sur la couleur pleine', async () => {
        const css = `.bg-etat-danger\\/10{background-color:var(--etat-danger);${SUPPORTS}{background-color:color-mix(in oklab,var(--etat-danger) 10%,transparent)}}`;
        expect(await traiter(css)).toBe(css.replace('background-color:var(--etat-danger)', 'background-color:transparent'));
    });

    it('forme aplatie : la règle sœur au même sélecteur, avant le @supports', async () => {
        const css = `.x{background-color:var(--app-accent)}${SUPPORTS}{.x{background-color:color-mix(in oklab,var(--app-accent) 5%,transparent)}}`;
        expect(await traiter(css)).toContain('.x{background-color:transparent}');
    });

    it('forme regroupée par l’optimiseur : la teinte pâle reçoit sa règle, la couleur pleine garde la sienne', async () => {
        const css = `.bg-app-bg,.bg-app-bg\\/10{background-color:var(--app-bg)}${SUPPORTS}{.bg-app-bg\\/10{background-color:color-mix(in oklab,var(--app-bg) 10%,transparent)}}`;
        expect(await traiter(css)).toBe(
            `.bg-app-bg,.bg-app-bg\\/10{background-color:var(--app-bg)}.bg-app-bg\\/10{background-color:transparent}${SUPPORTS}{.bg-app-bg\\/10{background-color:color-mix(in oklab,var(--app-bg) 10%,transparent)}}`,
        );
    });

    it(`au-delà de ${SEUIL_DES_TEINTES_PALES} %, un fond garde son repli plein (voiles, fonds de fenêtre)`, async () => {
        const css = `.v{background-color:var(--app-bg)}${SUPPORTS}{.v{background-color:color-mix(in oklab,var(--app-bg) 80%,transparent)}}`;
        expect(await traiter(css)).toBe(css);
    });

    it('bordures et textes gardent leur repli plein ; un autre sélecteur n’est pas touché', async () => {
        const css = `.b{border-color:var(--x);color:var(--x)}.y{background-color:var(--x)}`
            + `${SUPPORTS}{.b{border-color:color-mix(in oklab,var(--x) 20%,transparent);color:color-mix(in oklab,var(--x) 40%,transparent)}}`
            + `${SUPPORTS}{.z{background-color:color-mix(in oklab,var(--x) 10%,transparent)}}`;
        expect(await traiter(css)).toBe(css);
    });

    it('un repli qui n’est pas la couleur du mélange reste tel quel', async () => {
        const css = `.w{background-color:#123456}${SUPPORTS}{.w{background-color:color-mix(in oklab,var(--x) 10%,transparent)}}`;
        expect(await traiter(css)).toBe(css);
    });
});
