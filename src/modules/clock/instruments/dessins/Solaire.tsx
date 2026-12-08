import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { enMinutes, roueDesHeures } from '../lectures';
import { CadreDAlarme } from './communs';
import { point } from './geometrie';

/**
 * **Famille Solaire** — RuneQuest, Barbarians of Lemuria (§ 331, T6). Planche
 * Stitch « RuneQuest » gardée par David le 07/12 (« Garder, clepsydre au 2e
 * tour ») : un disque solaire de bronze stylisé, rayonnant, dont **l'ombre du
 * gnomon montre l'heure** ; le minuteur en clepsydre, un vase dont l'eau baisse
 * et qui goutte (planche d'alarme du second tour).
 *
 * Stylisé, pas astronomique : le disque fait le tour des heures du cadran,
 * nuit comprise, comme les autres familles (C9 : jamais 24 heures d'office).
 */

const C = 120;

export const HeureSolaire: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => {
    const roue = roueDesHeures({ ...lecture, nomsDesHeures: undefined });
    const n = roue.secteurs;
    return (
        <div className="flex items-center gap-8">
            <svg viewBox="0 0 240 240" className="size-60 shrink-0" aria-hidden="true" stroke="currentColor">
                {/* Les rayons, longs et courts en alternance. */}
                <g className="text-accent" fill="currentColor" stroke="none" opacity={0.55}>
                    {Array.from({ length: 24 }, (_, i) => {
                        const angle = i * 15;
                        const long = i % 2 === 0 ? 118 : 110;
                        const a = point(C, C, 98, angle - 4);
                        const b = point(C, C, long, angle);
                        const c = point(C, C, 98, angle + 4);
                        return <path key={i} d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} Z`} />;
                    })}
                </g>
                <circle cx={C} cy={C} r={98} strokeWidth={3} fill="var(--app-surface)" className="text-accent" />
                <circle cx={C} cy={C} r={86} strokeWidth={1} fill="none" className="text-app-muted" />
                <g className="text-app-text" fill="currentColor" stroke="none" fontSize={n > 12 ? 11 : 14} textAnchor="middle" dominantBaseline="central" fontWeight={600}>
                    {Array.from({ length: n }, (_, i) => {
                        const p = point(C, C, 72, (i / n) * 360);
                        return <text key={i} x={p.x} y={p.y}>{roue.libelle(i)}</text>;
                    })}
                </g>
                {Array.from({ length: n * 4 }, (_, i) => {
                    const a = point(C, C, i % 4 === 0 ? 80 : 83, (i / (n * 4)) * 360);
                    const b = point(C, C, 86, (i / (n * 4)) * 360);
                    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={i % 4 === 0 ? 1.5 : 0.6} className="text-app-muted" />;
                })}
                {/* L'ombre du gnomon : un coin sombre qui pointe vers l'heure. */}
                <g data-aiguille="heures" transform={`rotate(${roue.aiguille} ${C} ${C})`}>
                    <path d={`M ${C - 7} ${C} L ${C} ${C - 60} L ${C + 7} ${C} Z`} fill="currentColor" stroke="none" opacity={0.4} className="text-app-text" />
                </g>
                {/* Le gnomon, vu d'en haut, et son moyeu. */}
                <path d={`M ${C} ${C - 16} L ${C + 6} ${C + 6} L ${C - 6} ${C + 6} Z`} fill="currentColor" stroke="none" className="text-accent" />
                <circle cx={C} cy={C} r={4} fill="var(--app-surface)" strokeWidth={1.5} className="text-accent" />
            </svg>
            <div className="flex min-w-0 flex-col gap-2">
                <div className="flex items-baseline gap-2 tabular-nums text-app-text">
                    <span className="text-6xl font-semibold leading-none">{lecture.hh}:{lecture.mm}</span>
                    <span className="text-2xl text-accent">{lecture.ss}</span>
                </div>
                <p className="text-sm text-app-muted">{lecture.date}</p>
            </div>
        </div>
    );
};

/** Le vase : un col, une panse, un fond étroit et son bec. */
const VASE = 'M48 20 L92 20 L90 32 C126 52 132 100 116 146 C108 170 92 184 78 190 L62 190 C48 184 32 170 24 146 C8 100 14 52 50 32 Z';
const HAUT = 34;
const BAS = 188;

/**
 * **La clepsydre** : l'eau est le temps qui reste ; elle goutte par le bec tant
 * que le minuteur marche. Des traits gradués sur le flanc, un par dixième.
 */
export const Clepsydre: React.FC<{ fraction: number; enMarche: boolean; alarme: boolean }> = ({ fraction, enMarche, alarme }) => {
    const id = React.useId().replace(/:/g, '');
    const niveau = BAS - (BAS - HAUT) * fraction;
    const eau = alarme ? 'text-etat-danger' : 'text-accent';
    return (
        <svg viewBox="0 0 140 230" className="h-56 w-auto shrink-0" aria-hidden="true" data-eau={fraction.toFixed(3)}>
            <defs><clipPath id={`vase-${id}`}><path d={VASE} /></clipPath></defs>
            {fraction > 0 && (
                <g clipPath={`url(#vase-${id})`} className={eau} fill="currentColor">
                    <rect x={0} y={niveau} width={140} height={BAS - niveau + 4} opacity={0.75} />
                    <line x1={0} y1={niveau} x2={140} y2={niveau} stroke="currentColor" strokeWidth={2} />
                </g>
            )}
            <path d={VASE} fill="none" stroke="currentColor" strokeWidth={2.5} className="text-app-text" />
            <g stroke="currentColor" className="text-app-muted">
                {Array.from({ length: 9 }, (_, i) => {
                    const y = BAS - ((BAS - HAUT) * (i + 1)) / 10;
                    return <line key={i} x1={i % 5 === 4 ? 118 : 124} y1={y} x2={134} y2={y} strokeWidth={1} />;
                })}
            </g>
            {/* Le bec, et les gouttes quand l'eau s'écoule. */}
            <rect x={66} y={190} width={8} height={8} rx={1} fill="var(--app-surface)" stroke="currentColor" strokeWidth={2} className="text-app-text" />
            {enMarche && fraction > 0 && (
                <g className={`${eau} motion-safe:animate-pulse`} fill="currentColor">
                    <circle cx={70} cy={207} r={2.5} />
                    <circle cx={70} cy={219} r={2} opacity={0.6} />
                </g>
            )}
        </svg>
    );
};

export const MinuteurClepsydre: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => (
    <CadreDAlarme alarme={lecture.alarme} className="flex flex-col items-center gap-3 px-6 py-3">
        <p className="text-lg font-semibold text-app-text">{lecture.libelle}</p>
        <Clepsydre fraction={lecture.fraction} enMarche={lecture.enMarche} alarme={lecture.alarme} />
        <p className="tabular-nums">
            <span role="timer" className={`text-4xl font-semibold ${lecture.alarme ? 'text-etat-danger' : 'text-app-text'}`}>{enMinutes(lecture.restant)}</span>
            <span className="text-xl text-app-muted"> / {enMinutes(lecture.duree)}</span>
        </p>
    </CadreDAlarme>
);
