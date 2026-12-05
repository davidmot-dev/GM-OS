import React from 'react';
import { bandeauDeLaPossession, type Possession } from '../logic/possessionDeRuneQuest';

/**
 * **Le bandeau de la possession** — RuneQuest, registre § 319 (05/12/2026), dessin Stitch choisi par
 * David (`documentation/Planning/stitch/combat/runequest-possession-bandeau.jpg`, « titre neutre ») :
 * filet mûre à gauche, qui possède et ce que cela fait (p. 370-371), les PM que l'esprit a gardés.
 * Deux lecteurs : la carte de combat (`PossessionDuCombattant`) et la carte « Magie et progression »
 * de la fiche. Il n'importe que la règle pure : la fiche ne tire pas le moteur du combat avec lui.
 */
const BandeauDePossession: React.FC<{ possession: Possession }> = ({ possession }) => {
    const { titre, effet } = bandeauDeLaPossession(possession);
    return (
        <div data-bandeau-de-possession={possession.genre}
            className="flex items-start gap-3 border-l-4 border-accent bg-accent/10 px-2 py-1.5 text-ui-11">
            <p className="min-w-0 flex-1 break-words">
                <span className="font-bold text-app-text">{titre}</span>{' '}
                <span className="text-app-muted">{effet}</span>
            </p>
            <span data-pm-gardes className="shrink-0 font-bold tabular-nums text-app-text">{possession.esprit.pm} PM gardés</span>
        </div>
    );
};

export default BandeauDePossession;
