import tailwindcss from '@tailwindcss/postcss';
import autoprefixer from 'autoprefixer';
import repliDesTeintesPales from './outils/construction/repliDesTeintesPales.mjs';

export default {
    plugins: [
        tailwindcss(),
        // Après Tailwind, dont il corrige les replis : un fond pâle retombe sur transparent, plus sur
        // la couleur pleine, sur les navigateurs sans color-mix() (§ 1 bis du registre, 06/12/2026).
        repliDesTeintesPales(),
        autoprefixer(),
    ],
}
