import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { anglesDesAiguilles, enMinutes } from '../lectures';
import { CadreDAlarme } from './communs';
import { arc, point } from './geometrie';

/**
 * **Famille Mécanique moderne** — COC, Vampire, Cthulhu Hack, Degenesis, NOC,
 * Torg (§ 331, T5). Planche Stitch « COC » gardée par David le 07/12 : une
 * horloge murale à aiguilles géométriques à côté de l'heure en chiffres ; le
 * minuteur en anneau gradué **qui tient dans son panneau** (l'anneau historique
 * en débordait, capture de départ du 07/12).
 *
 * Les aiguilles sont **calculées**, jamais approximées comme sur la planche
 * (`anglesDesAiguilles`) ; le cadran compte les heures du calendrier du jeu,
 * jamais 24 d'office (C9).
 */

const C = 100;

/** Un trait du cadran : de `r1` à `r2`, à l'angle donné. */
const Trait: React.FC<{ angle: number; r1: number; r2: number; epaisseur: number; className?: string }> = ({ angle, r1, r2, epaisseur, className }) => {
    const a = point(C, C, r1, angle);
    const b = point(C, C, r2, angle);
    return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={epaisseur} strokeLinecap="round" className={className} />;
};

export const CadranMecanique: React.FC<{ lecture: LectureDeLHeure; className?: string }> = ({ lecture, className = 'size-52' }) => {
    const angles = anglesDesAiguilles(lecture);
    const graduations = lecture.heuresParTour * 5;
    return (
        <svg viewBox="0 0 200 200" className={`shrink-0 ${className}`} aria-hidden="true" stroke="currentColor">
            <circle cx={C} cy={C} r={96} fill="var(--app-surface)" strokeWidth={4} className="text-app-text" />
            {Array.from({ length: graduations }, (_, i) => {
                const heure = i % 5 === 0;
                return <Trait key={i} angle={(i / graduations) * 360} r1={heure ? 76 : 84} r2={88} epaisseur={heure ? 4 : 1.5} className={heure ? 'text-app-text' : 'text-app-muted'} />;
            })}
            <g data-aiguille="heures" transform={`rotate(${angles.heures} ${C} ${C})`}>
                <line x1={C} y1={C + 10} x2={C} y2={C - 48} strokeWidth={7} strokeLinecap="round" className="text-app-text" />
            </g>
            <g data-aiguille="minutes" transform={`rotate(${angles.minutes} ${C} ${C})`}>
                <line x1={C} y1={C + 12} x2={C} y2={C - 72} strokeWidth={4} strokeLinecap="round" className="text-app-text" />
            </g>
            <g data-aiguille="secondes" transform={`rotate(${angles.secondes} ${C} ${C})`}>
                <line x1={C} y1={C + 16} x2={C} y2={C - 80} strokeWidth={1.5} className="text-accent" />
            </g>
            <circle cx={C} cy={C} r={5} fill="currentColor" className="text-accent" />
        </svg>
    );
};

export const HeureMecaniqueModerne: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => (
    <div className="flex items-center gap-8">
        <CadranMecanique lecture={lecture} />
        <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-baseline gap-2 font-mono tabular-nums text-app-text">
                <span className="text-7xl font-semibold leading-none tracking-tight">{lecture.hh}:{lecture.mm}</span>
                <span className="text-3xl text-accent">{lecture.ss}</span>
            </div>
            <p className="text-sm text-app-muted">{lecture.date}</p>
        </div>
    </div>
);

export const MinuteurMecaniqueModerne: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => {
    const teinte = lecture.alarme ? 'text-etat-danger' : 'text-accent';
    return (
        <CadreDAlarme alarme={lecture.alarme} className="flex flex-col items-center gap-3 rounded-xl px-6 py-4">
            <p className="pr-6 text-lg font-semibold text-app-text">{lecture.libelle}</p>
            <div className="relative size-64">
                <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true" stroke="currentColor" fill="none">
                    {Array.from({ length: 60 }, (_, i) => (
                        <Trait key={i} angle={i * 6} r1={i % 5 === 0 ? 88 : 92} r2={96} epaisseur={i % 5 === 0 ? 2.5 : 1} className="text-app-muted" />
                    ))}
                    <circle cx={C} cy={C} r={78} strokeWidth={10} className="text-app-surface" />
                    {lecture.fraction > 0 && (
                        <path d={arc(C, C, 78, 0, lecture.fraction * 360)} strokeWidth={10} strokeLinecap="round" className={teinte} />
                    )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center font-mono tabular-nums">
                    <span role="timer" className={`text-5xl font-semibold ${lecture.alarme ? 'text-etat-danger' : 'text-app-text'}`}>{enMinutes(lecture.restant)}</span>
                    <span className="text-sm text-app-muted">/ {enMinutes(lecture.duree)}</span>
                </div>
            </div>
        </CadreDAlarme>
    );
};
