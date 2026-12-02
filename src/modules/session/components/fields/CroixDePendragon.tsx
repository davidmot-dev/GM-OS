import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { libelleDuChampPropose } from '../../../dice/demandeDeJet';
import { LIBELLES_DE_PENDRAGON, notationDeLaValeur, type CaseDExperience, type issueDuSecondTest, type JetDePendragon } from '../../../dice/systemes/pendragon';
import type { SheetSection } from '../../../../data/defaultSheetTemplates';

/**
 * **La case d'expérience après un test de Pendragon** — pilote 2.2.0, 02/12/2026, à la demande de
 * David (« passe à la case d'expérience et au test de Gloire »).
 *
 * Ce que le livre coche d'office l'est déjà quand la carte paraît (critique, succès sur une passion,
 * trait opposé sur un échec critique — p. 28, 63, 76) : la carte le dit. Ce qu'il laisse au meneur
 * (succès « si l'action importe », échec critique d'une compétence — p. 32, 63) se coche d'un geste.
 * Sans écrivain de la fiche, la case est seulement dite, à cocher à la main.
 */
export const CroixDePendragon: React.FC<{
    croix: CaseDExperience & { dejaCochee: boolean };
    sections: readonly SheetSection[];
    valeurs: Record<string, unknown>;
    cocher?: (champ: string) => void;
}> = ({ croix, sections, valeurs, cocher }) => {
    const [cochee, setCochee] = useState(false);
    const nom = (attribut: string) => {
        const champ = sections.flatMap(s => s.fields).find(f => f.id === attribut);
        return champ ? libelleDuChampPropose(champ, valeurs) : attribut;
    };
    if (croix.auto) {
        return (
            <p data-croix-pendragon="auto" className="text-xs text-app-text/70">
                <Check size={11} className="mr-1 inline" />
                Case d’expérience <span className="font-black text-app-text">{nom(croix.auto.attribut)}</span>
                {croix.dejaCochee ? ' : déjà cochée' : cocher ? ' cochée' : ' à cocher sur la fiche'} — {croix.auto.raison}.
            </p>
        );
    }
    if (!croix.proposee) return null;
    const p = croix.proposee;
    return (
        <p data-croix-pendragon="proposee" className="flex flex-wrap items-center gap-2 text-xs text-app-text/70">
            <span>Case d’expérience de <span className="font-black text-app-text">{nom(p.attribut)}</span> au gré du meneur — {p.raison}.</span>
            {valeurs[p.champ] === true ? <span>Déjà cochée.</span>
                : cochee ? <span className="font-black text-etat-succes">Cochée.</span>
                : cocher ? (
                    <button type="button" data-cocher-pendragon onClick={() => { cocher(p.champ); setCochee(true); }}
                        className="flex items-center gap-1 rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent">
                        <Check size={11} /> Cocher
                    </button>
                ) : null}
        </p>
    );
};

/** Ce que le panneau garde du second test, pour le dire. */
export interface SecondTestAffiche {
    cause: 'echec' | 'opposition-perdue';
    /** Le trait qui a raté ou perdu, et son opposé testé ensuite, tels que la fiche les nomme. */
    perdant: string;
    oppose: string;
    jet: JetDePendragon;
    suite: ReturnType<typeof issueDuSecondTest>;
    /** Le trait dont la case se coche, nommé. */
    coche?: string;
    caseEcrite: boolean;
    dejaCochee: boolean;
}

/**
 * **Le second test d'un trait** — 02/12/2026, « passe aux traits face aux passions ». Un trait raté, ou
 * qui perd une opposition, fait tester aussitôt son opposé (p. 63, 65) ; le panneau l'a lancé et a coché
 * la case que le livre coche. Cette ligne dit le dé, la conduite et la case.
 */
export const SecondTestDePendragon: React.FC<{ second: SecondTestAffiche }> = ({ second }) => {
    const { suite, jet } = second;
    const conduite = suite.agit === 'libre' ? 'le joueur décide de sa conduite'
        : `il agit ${suite.fortement ? 'fortement ' : ''}selon ${suite.agit === 'oppose' ? second.oppose : second.perdant}`;
    const caseDite = second.coche
        ? second.dejaCochee ? `, ${second.coche} déjà coché` : second.caseEcrite ? `, ${second.coche} coché` : `, ${second.coche} à cocher sur la fiche`
        : '';
    return (
        <p data-second-test-pendragon={suite.agit} className="text-xs text-app-text/70">
            {second.cause === 'echec' ? `${second.perdant} raté` : `${second.perdant} a perdu`} : on teste {second.oppose} ({second.cause === 'echec' ? 'p. 63' : 'p. 65'}).{' '}
            <span className="font-black text-app-text">{LIBELLES_DE_PENDRAGON[jet.pendragon.issue]}</span>
            {' '}— {jet.pendragon.de} sur {notationDeLaValeur(jet.pendragon.valeur)} : {conduite}{caseDite}.
        </p>
    );
};
