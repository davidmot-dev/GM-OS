import React from 'react';
import type { Visee } from '../../../combat/logic/combatMonteDeWarhammer';
import { bonusDeCaracteristique } from '../../../dice/systemes/warhammer';
import { ChoixWarhammer as Choix } from './EmpoignadeWarhammer';

/**
 * **Le combat monté au panneau** — 01/01/2027, tâche T14 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C31, C32), d'après la maquette C. Les
 * bonus et malus passent par « Situation » ; ici, ce qui n'en est pas un. Pages **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';

/** Contre un cavalier, on choisit l'homme ou la bête (p. 163). */
export const ViserWarhammer: React.FC<{ cavalier: string; visee: Visee; viser: (v: Visee) => void }> = ({ cavalier, visee, viser }) => (
    <div data-viser-warhammer role="group" aria-label="Viser" className="flex w-full flex-col gap-1">
        <span className={etiquette}>Viser</span>
        <div className="flex flex-wrap gap-2">
            <Choix titre="Le cavalier" detail={cavalier} allume={visee === 'cavalier'} choisir={() => viser('cavalier')} />
            <Choix titre="La monture" detail="Ses Points de Blessure se tiennent à la main" allume={visee === 'monture'} choisir={() => viser('monture')} />
        </div>
    </div>
);

/** La Charge d'un cavalier : la Force de sa monture dans les Dégâts, si David le veut. */
export const ChargeMontee: React.FC<{ cavalier: string; force?: number; allumee: boolean; basculer: () => void }> = ({ cavalier, force, allumee, basculer }) => (
    <div data-charge-montee className="flex w-full">
        {force === undefined
            ? <p className="text-xs text-app-text/60">Pour une Charge montée, saisis la Force de la monture sur la carte de combat de {cavalier}.</p>
            : <Choix titre="Charge : Force de la monture dans les Dégâts" detail={`Force ${force}, Bonus de Force ${bonusDeCaracteristique(force)}`} allume={allumee} choisir={basculer} />}
    </div>
);
