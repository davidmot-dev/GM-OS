import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { casesAllumees, enMinutes } from '../lectures';
import { CadreDAlarme } from './communs';

/**
 * **Famille Console** — Star Trek (§ 331, T5). Planche Stitch gardée par David
 * le 07/12, « habillée à l'intégration des barres coudées des modules Star Trek
 * de GM-OS » : le coude et le bandeau de `outils/star-trek/lcars/style.css`
 * (`.lcars-coude`, `border-bottom: 9px`), redessinés ici avec les jetons du
 * thème au lieu des couleurs fixes du module.
 *
 * ⚠️ Ni « LCARS » ni « Star Trek » à l'écran : ce sont des marques ; la forme
 * suffit (le premier projet Stitch qui les nommait n'a rien produit).
 */

/**
 * **Le coude** : une boîte aux bords gauche et haut épais, arrondie en haut à
 * gauche — l'arrondi intérieur, concave, naît de lui-même de l'écart entre le
 * rayon et l'épaisseur des bords.
 */
const Coude: React.FC<{ alarme?: boolean; children: React.ReactNode; bas?: React.ReactNode }> = ({ alarme = false, children, bas }) => (
    <div className={`flex min-w-0 flex-col font-sans ${alarme ? 'text-etat-danger' : 'text-accent'}`}>
        <div className="rounded-tl-[3rem] border-l-[3.25rem] border-t-[1.1rem] border-current pl-5 pt-4 pr-6">
            {children}
        </div>
        <div className="flex gap-2 pl-0" aria-hidden="true">
            <span className="h-3 w-[3.25rem] shrink-0 rounded-bl-full bg-current" />
            {bas ?? (
                <>
                    <span className="h-3 flex-[3] rounded-full bg-current" />
                    <span className="h-3 flex-1 rounded-full bg-etat-info" />
                    <span className="h-3 flex-[2] rounded-full bg-etat-alerte" />
                </>
            )}
        </div>
    </div>
);

export const HeureConsole: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => (
    <Coude>
        <div className="flex items-baseline gap-3 tabular-nums text-app-text">
            <span className="text-[5.5rem] font-semibold leading-none tracking-tight">{lecture.hh}:{lecture.mm}</span>
            <span className="text-4xl font-semibold text-accent">{lecture.ss}</span>
        </div>
        <p className="mb-4 mt-3 text-[13px] font-bold uppercase tracking-[0.25em] text-app-muted">{lecture.date}</p>
    </Coude>
);

const PASTILLES = 10;

export const MinuteurConsole: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => {
    const allumees = casesAllumees(lecture.fraction, PASTILLES);
    return (
        <CadreDAlarme alarme={lecture.alarme}>
            <Coude
                alarme={lecture.alarme}
                bas={
                    <div className="flex flex-1 gap-1.5">
                        {Array.from({ length: PASTILLES }, (_, i) => (
                            <span key={i} className={`h-3 flex-1 rounded-full ${i < allumees ? 'bg-current' : 'bg-app-surface'}`} />
                        ))}
                    </div>
                }
            >
                <p className="pr-6 text-[13px] font-bold uppercase tracking-[0.25em] text-app-text">{lecture.libelle}</p>
                <div className="mb-4 mt-1 flex items-baseline gap-3 tabular-nums">
                    <span role="timer" className="text-[5.5rem] font-semibold leading-none tracking-tight">{enMinutes(lecture.restant)}</span>
                    <span className="text-xl text-app-muted">/ {enMinutes(lecture.duree)}</span>
                </div>
            </Coude>
        </CadreDAlarme>
    );
};
