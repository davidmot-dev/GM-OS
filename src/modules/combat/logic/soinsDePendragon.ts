import type { TestDePendragon } from '../../dice/systemes/pendragon';

/**
 * **Les soins de Pendragon** — C3, 2026-12-02, à la demande de David (« fais C1 puis C2 puis C3 »).
 * Livre du joueur, chapitre 11, p. 192-199 (PDF = imprimée + 4).
 *
 * - **Premiers soins** (p. 199) : un test simple, **une blessure à la fois**, une seule tentative —
 *   la case de la blessure s'efface quel que soit le résultat. Critique : le double de la Vitesse de
 *   guérison ; succès : la Vitesse de guérison ; échec : rien ; échec critique : 1D3 points perdus
 *   sans nouvelle blessure, et Affaibli. Sur soi-même, −10. Le livre ne dit pas que le gain dépasse
 *   la blessure soignée : on le borne à elle (les Premiers soins « s'effectuent sur une seule
 *   blessure »). Une Blessure majeure ou mortelle soignée laisse Affaibli (p. 199).
 * - **Aggravation** (p. 192) : 1 point, jusqu'à 3 pour une activité violente, sans blessure ; la
 *   porte des blessures l'ajoute à sa ligne.
 * - **La semaine**, le dimanche à midi (p. 194, 198-199) : un Affaibli reçoit un test de Chirurgie —
 *   critique : pas de détérioration et la Vitesse de guérison en plus ; succès : pas de
 *   détérioration ; échec : 1D6 de détérioration ; échec critique : 1D6 de détérioration et 1D6 de
 *   plus. Puis la guérison naturelle rend la Vitesse de guérison. Affaibli se décoche après une
 *   Chirurgie réussie, une fois au moins la moitié des points de vie retrouvée (p. 190).
 */

export interface PremiersSoins {
    rendus: number;
    /** Les points perdus sur un échec critique (1D3), sans nouvelle blessure. */
    perte: number;
    affaibli: boolean;
    texte: string;
}

export function premiersSoins(test: Pick<TestDePendragon, 'issue'>, guerison: number, blessure: number, d3: () => number): PremiersSoins {
    const g = Math.max(0, Math.trunc(guerison));
    const b = Math.max(0, Math.trunc(blessure));
    switch (test.issue) {
        case 'critique': {
            const rendus = Math.min(2 * g, b);
            return { rendus, perte: 0, affaibli: false, texte: `Premiers soins, critique : ${rendus} point${rendus > 1 ? 's' : ''} rendu${rendus > 1 ? 's' : ''} (deux fois la Vitesse de guérison, ${2 * g}, sur une blessure de ${b}) (p. 199).` };
        }
        case 'succes': {
            const rendus = Math.min(g, b);
            return { rendus, perte: 0, affaibli: false, texte: `Premiers soins réussis : ${rendus} point${rendus > 1 ? 's' : ''} rendu${rendus > 1 ? 's' : ''} (Vitesse de guérison ${g}, sur une blessure de ${b}) (p. 199).` };
        }
        case 'echec':
            return { rendus: 0, perte: 0, affaibli: false, texte: 'Premiers soins ratés : pas d’amélioration, et plus de tentative sur cette blessure (p. 199).' };
        case 'echec-critique': {
            const perte = Math.min(3, Math.max(1, Math.trunc(d3())));
            return { rendus: 0, perte, affaibli: true, texte: `Premiers soins, échec critique : ${perte} point${perte > 1 ? 's' : ''} perdu${perte > 1 ? 's' : ''} sans nouvelle blessure, la plaie s’infecte : Affaibli (p. 199).` };
        }
    }
}

export interface SemaineDePendragon {
    /** La détérioration (1D6, p. 194) et la perte d'une Chirurgie en échec critique (1D6, p. 199). */
    deterioration: number;
    gain: number;
    pvApres: number;
    /** Affaibli se décoche : Chirurgie réussie et au moins la moitié des points de vie (p. 190). */
    gueri: boolean;
    texte: string;
}

/** Le dimanche à midi : Chirurgie d'un Affaibli (ou non), détérioration, puis guérison naturelle. */
export function semaineDePendragon(entree: {
    affaibli: boolean;
    chirurgie: Pick<TestDePendragon, 'issue'> | null;
    guerison: number;
    pv: number;
    total: number;
    d6: () => number;
}): SemaineDePendragon {
    const g = Math.max(0, Math.trunc(entree.guerison));
    const lignes: string[] = [];
    let deterioration = 0;
    let bonus = 0;
    let chirurgieReussie = false;
    if (entree.affaibli) {
        const issue = entree.chirurgie?.issue;
        if (issue === 'critique') { chirurgieReussie = true; bonus = g; lignes.push(`Chirurgie, critique : pas de détérioration, ${g} de plus (p. 199)`); }
        else if (issue === 'succes') { chirurgieReussie = true; lignes.push('Chirurgie réussie : pas de détérioration (p. 199)'); }
        else {
            deterioration = Math.max(1, Math.min(6, Math.trunc(entree.d6())));
            if (issue === 'echec-critique') {
                const perte = Math.max(1, Math.min(6, Math.trunc(entree.d6())));
                lignes.push(`Chirurgie, échec critique : détérioration de ${deterioration} et ${perte} de plus (p. 194, 199)`);
                deterioration += perte;
            } else {
                lignes.push(`${issue === 'echec' ? 'Chirurgie ratée' : 'Sans Chirurgie'} : détérioration de ${deterioration}, sans blessure (p. 194)`);
            }
        }
    }
    const apresDeterioration = entree.pv - deterioration;
    // Sous zéro, la détérioration a tué avant midi : pas de guérison (p. 197).
    const gain = apresDeterioration > 0 ? Math.max(0, Math.min(g + bonus, entree.total - apresDeterioration)) : 0;
    const pvApres = apresDeterioration + gain;
    lignes.push(gain > 0 ? `guérison naturelle : +${gain}${bonus ? ` (dont ${bonus} de la Chirurgie)` : ''} (p. 198)` : apresDeterioration > 0 ? 'rien à guérir' : 'mort avant la guérison (p. 197)');
    const gueri = entree.affaibli && chirurgieReussie && pvApres * 2 >= entree.total;
    if (entree.affaibli) lignes.push(gueri ? 'Affaibli décoché : Bonne Santé (p. 190)' : 'toujours Affaibli');
    return { deterioration, gain, pvApres, gueri, texte: `La semaine : ${lignes.join(' ; ')} — ${entree.pv} → ${pvApres} PV.` };
}
