import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { casesAllumees, enMinutes } from '../lectures';
import { CadreDAlarme, ChiffresSegmentes } from './communs';

/**
 * **Famille Terminal** — Alien, Blade Runner, Shadowrun, Traveller, Delta Green
 * (§ 331, T5). Planche Stitch « Alien » gardée par David le 07/12 : un afficheur
 * industriel à chiffres segmentés dans un cadre épais, de fines lignes de
 * balayage ; le minuteur en décompte de procédure sur une barre compartimentée.
 */

/** Les lignes de balayage, en filigrane : un dégradé, pas une image (C13, hors ligne). */
const BALAYAGE: React.CSSProperties = {
    backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 3px, rgb(255 255 255 / 0.035) 3px 4px)',
};

const Lunette: React.FC<{ alarme?: boolean; children: React.ReactNode }> = ({ alarme = false, children }) => (
    <div
        style={BALAYAGE}
        className={`flex flex-col gap-3 rounded-md border-[6px] border-double bg-app-bg px-7 py-5 font-mono shadow-[inset_0_0_24px_rgb(0_0_0/0.6)] ${alarme ? 'border-etat-danger' : 'border-app-border'}`}
    >
        {children}
    </div>
);

export const HeureTerminal: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => (
    <Lunette>
        <div className="flex items-end gap-3 text-accent">
            <ChiffresSegmentes texte={`${lecture.hh}:${lecture.mm}`} className="h-24" />
            <ChiffresSegmentes texte={lecture.ss} className="h-10 opacity-80" />
        </div>
        <div className="h-px w-full bg-app-border" />
        <p className="text-[13px] uppercase tracking-[0.3em] text-app-muted">{lecture.date}</p>
    </Lunette>
);

const CASES = 10;

export const MinuteurTerminal: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => {
    const allumees = casesAllumees(lecture.fraction, CASES);
    const teinte = lecture.alarme ? 'text-etat-danger' : 'text-accent';
    return (
        <CadreDAlarme alarme={lecture.alarme}>
            <Lunette alarme={lecture.alarme}>
                <div className="flex items-baseline justify-between gap-6 pr-6 text-[13px] uppercase tracking-[0.25em]">
                    <span className="font-bold text-app-text">{lecture.libelle}</span>
                    <span className={`tabular-nums ${teinte}`}>{enMinutes(lecture.restant)} / {enMinutes(lecture.duree)}</span>
                </div>
                <div role="timer" className={`flex justify-center ${teinte}`}>
                    <ChiffresSegmentes texte={enMinutes(lecture.restant)} className="h-24" />
                </div>
                <div aria-hidden="true" className="flex gap-1.5 rounded-sm border border-app-border p-1.5">
                    {Array.from({ length: CASES }, (_, i) => (
                        <span key={i} className={`h-4 flex-1 rounded-[2px] ${i < allumees ? (lecture.alarme ? 'bg-etat-danger' : 'bg-accent') : 'bg-app-surface'}`} />
                    ))}
                </div>
            </Lunette>
        </CadreDAlarme>
    );
};
