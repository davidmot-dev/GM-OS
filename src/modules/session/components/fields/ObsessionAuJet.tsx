import React, { useState } from 'react';
import { DiceEngine } from '../../../dice/DiceEngine';
import { LIBELLES_DE_PENDRAGON, lancerPendragon, type JetDePendragon } from '../../../dice/systemes/pendragon';
import { NOMS_DES_OBSESSIONS, valeurDeDepart, type NaissancePossible } from '../../../dice/systemes/traitsDirigesDePendragon';

/**
 * **La naissance d'une Obsession** — 02/12/2026, à la demande de David (« passe à la naissance d'une
 * Obsession »), p. 72-73.
 *
 * Paraît sous un échec critique de Généreux, de Confiant, de Valeureux ou d'une Adoration. Le meneur dit
 * l'objet, puis teste le trait opposé (un succès fait naître l'Obsession) — ou, pour l'Adoration, la fait
 * naître d'office. La valeur de départ se lance (+2D6, ou +1D6+5 pour la Peur) et l'Obsession s'écrit sur
 * la première ligne « Trait dirigé » libre. Rien ne se fait sans son geste : seul lui sait si le test était
 * « requis », ou si l'objet avait de la valeur.
 */
export const NaissanceDObsession: React.FC<{
    possible: NaissancePossible;
    /** Le trait à tester ensuite, nommé, et sa valeur. */
    nomATester?: string;
    valeurATester?: number;
    /** La ligne libre de la fiche, ou `null` : l'Obsession est alors à noter à la main. */
    ligne: { champNom: string; champValeur: string } | null;
    ecrire?: (maj: Record<string, unknown>) => void;
    consigner: (titre: string, jet: JetDePendragon) => void;
}> = ({ possible, nomATester, valeurATester = 0, ligne, ecrire, consigner }) => {
    const [cible, setCible] = useState('');
    const [fait, setFait] = useState<string | null>(null);
    const nom = NOMS_DES_OBSESSIONS[possible.obsession];

    const naitre = () => {
        const valeur = valeurDeDepart(possible.obsession, () => DiceEngine.roll(6));
        const texte = `${nom}${cible.trim() ? ` (${cible.trim()})` : ''}`;
        if (ligne && ecrire) {
            ecrire({ [ligne.champNom]: texte, [ligne.champValeur]: valeur });
            return `${texte} +${valeur} est née : inscrite sur la fiche (p. 72-73).`;
        }
        return `${texte} +${valeur} est née : ${ligne ? 'à inscrire sur la fiche' : 'plus de ligne « Trait dirigé » libre, à noter à la main'}.`;
    };
    const tester = () => {
        if (fait) return;
        if (!possible.aTester) { setFait(naitre()); return; }
        const jet = lancerPendragon(valeurATester, () => DiceEngine.roll(20));
        consigner(`Naissance d'une Obsession : ${nomATester}`, jet);
        const issue = jet.pendragon.issue;
        const dit = `${nomATester} : ${LIBELLES_DE_PENDRAGON[issue]} — ${jet.pendragon.de} sur ${jet.pendragon.valeur}.`;
        setFait(issue === 'critique' || issue === 'succes' ? `${dit} ${naitre()}` : `${dit} Pas d’Obsession.`);
    };

    return (
        <div data-naissance-obsession={possible.obsession} className="flex flex-col gap-1 rounded-md border border-app-border/40 p-2 text-xs text-app-text/70">
            <span>
                <span className="font-black text-app-text">Naissance d’une Obsession ?</span>{' '}
                {possible.aTester
                    ? `${possible.condition.charAt(0).toUpperCase()}${possible.condition.slice(1)} : on teste ${nomATester} (${valeurATester}) ; un succès fait naître la ${nom} (p. 72-73).`
                    : `La ${nom} naît d’office ${possible.condition} (p. 72-73).`}
            </span>
            {fait ? <span data-naissance-faite className="font-black text-app-text">{fait}</span> : (
                <div className="flex flex-wrap items-center gap-2">
                    <input aria-label="Objet de l’Obsession" placeholder={possible.obsession === 'peur' ? 'dragon' : possible.obsession === 'avarice' ? 'l’épée de Gauvain' : 'Lancelot'}
                        value={cible} onChange={e => setCible(e.target.value)}
                        className="rounded-md border border-app-border/40 bg-app-bg px-2 py-0.5 text-xs" />
                    <button type="button" data-faire-naitre-obsession onClick={tester}
                        className="rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent">
                        {possible.aTester ? `Tester ${nomATester}` : `Faire naître la ${nom}`}
                    </button>
                </div>
            )}
        </div>
    );
};
