import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { anglesDesAiguilles, enMinutes } from '../lectures';
import { CadreDAlarme } from './communs';
import { ROMAINS, point } from './geometrie';

/**
 * **Famille Gousset** — Crimes (§ 331, T5). Planche Stitch gardée par David le
 * 07/12 (« Garder, tablette resserrée ») : une montre de gousset Belle Époque,
 * cadran émaillé, chiffres romains, deux aiguilles fines, couronne et anneau ;
 * le minuteur en chronographe, un petit cadran pour les minutes.
 *
 * « Les aiguilles ne disent pas 21:42 exactement » sur la planche : ici elles
 * sont calculées (`anglesDesAiguilles`). Douze chiffres romains seulement pour
 * un tour de douze heures ; un autre calendrier prend des chiffres arabes (C9).
 */

const C = { x: 100, y: 128 };
const R = 88;

/** La boîte : anneau, couronne, double filet, émail. */
const Boitier: React.FC<{ alarme?: boolean; children: React.ReactNode }> = ({ alarme = false, children }) => (
    <svg viewBox="0 0 200 224" className="h-60 w-auto shrink-0" aria-hidden="true" stroke="currentColor" fill="none">
        <g className={alarme ? 'text-etat-danger' : 'text-app-text'}>
            <circle cx={100} cy={13} r={9} strokeWidth={3} />
            <rect x={91} y={21} width={18} height={14} rx={3} strokeWidth={3} fill="var(--app-surface)" />
            <circle cx={C.x} cy={C.y} r={R + 6} strokeWidth={3} fill="var(--app-surface)" />
            <circle cx={C.x} cy={C.y} r={R} strokeWidth={1} />
        </g>
        {children}
    </svg>
);

/** Une aiguille fine, terminée par un œil, à la manière des montres anciennes. */
const Aiguille: React.FC<{ angle: number; longueur: number; centre?: { x: number; y: number }; className?: string }> = ({ angle, longueur, centre = C, className = 'text-app-text' }) => {
    const bout = point(centre.x, centre.y, longueur, angle);
    const oeil = point(centre.x, centre.y, longueur * 0.72, angle);
    return (
        <g className={className}>
            <line x1={centre.x} y1={centre.y} x2={bout.x} y2={bout.y} strokeWidth={2} strokeLinecap="round" />
            <circle cx={oeil.x} cy={oeil.y} r={3.2} strokeWidth={1.5} fill="var(--app-surface)" />
        </g>
    );
};

export const HeureGousset: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => {
    const angles = anglesDesAiguilles(lecture);
    const n = lecture.heuresParTour;
    const petit = { x: C.x, y: C.y + 42 };
    return (
        <div className="flex items-center gap-8 font-serif">
            <Boitier>
                <g className="text-app-text" fill="currentColor" stroke="none" fontSize={n > 12 ? 11 : 14} textAnchor="middle" dominantBaseline="central">
                    {Array.from({ length: n }, (_, i) => {
                        const p = point(C.x, C.y, R - 16, (i / n) * 360);
                        return <text key={i} x={p.x} y={p.y}>{n === 12 ? ROMAINS[i] : i === 0 ? n : i}</text>;
                    })}
                </g>
                <circle cx={petit.x} cy={petit.y} r={15} strokeWidth={1} className="text-app-muted" />
                <Aiguille angle={angles.secondes} longueur={12} centre={petit} className="text-accent" />
                <g data-aiguille="heures" data-angle={angles.heures}><Aiguille angle={angles.heures} longueur={46} /></g>
                <g data-aiguille="minutes" data-angle={angles.minutes}><Aiguille angle={angles.minutes} longueur={68} /></g>
                <circle cx={C.x} cy={C.y} r={3.5} fill="currentColor" className="text-app-text" />
            </Boitier>
            <div className="flex min-w-0 flex-col gap-2">
                {/* `font-mono` sur l'enveloppe, jamais avec la taille : `.font-mono` d'`index.css` fixe `1em` et l'emporte sur `text-5xl` (capture du 07/12). */}
                <span className="font-mono">
                    <span className="text-5xl font-semibold tabular-nums tracking-wider text-app-text">{lecture.hh}:{lecture.mm}<span className="text-2xl text-accent">:{lecture.ss}</span></span>
                </span>
                <p className="text-base italic text-app-muted">{lecture.date}</p>
            </div>
        </div>
    );
};

export const MinuteurGousset: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => {
    const secondes = lecture.restant % 60;
    const petit = { x: C.x, y: C.y + 38 };
    const teinte = lecture.alarme ? 'text-etat-danger' : 'text-accent';
    return (
        <CadreDAlarme alarme={lecture.alarme} className="flex flex-col items-center gap-2 px-6 py-3 font-serif">
            <p className="pr-6 text-lg font-semibold text-app-text">{lecture.libelle}</p>
            <Boitier alarme={lecture.alarme}>
                {Array.from({ length: 60 }, (_, i) => {
                    const a = point(C.x, C.y, R - (i % 5 === 0 ? 10 : 5), i * 6);
                    const b = point(C.x, C.y, R - 1, i * 6);
                    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={i % 5 === 0 ? 2 : 0.8} className="text-app-muted" />;
                })}
                {/* Le petit cadran : la part de la durée qui reste. */}
                <circle cx={petit.x} cy={petit.y} r={18} strokeWidth={1} className="text-app-muted" />
                <Aiguille angle={lecture.fraction * 360} longueur={14} centre={petit} className={teinte} />
                {/* La grande aiguille : les secondes qui restent dans la minute. */}
                <Aiguille angle={secondes * 6} longueur={72} className={teinte} />
                <circle cx={C.x} cy={C.y} r={3.5} fill="currentColor" className="text-app-text" />
            </Boitier>
            <p className="font-mono">
                <span className="text-4xl font-semibold tabular-nums tracking-widest">
                    <span role="timer" className={lecture.alarme ? 'text-etat-danger' : 'text-app-text'}>{enMinutes(lecture.restant)}</span>
                    <span className="text-xl text-app-muted"> / {enMinutes(lecture.duree)}</span>
                </span>
            </p>
        </CadreDAlarme>
    );
};
