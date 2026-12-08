import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { anglesDesAiguilles, enMinutes } from '../lectures';
import { CadreDAlarme } from './communs';
import { arc, point } from './geometrie';

/**
 * **Famille Sablier** — Dune, Symbaroum, Argyropée, Pénombre (§ 331, T6).
 * Planche Stitch « Dune » gardée telle quelle par David le 07/12 (« la plus
 * aboutie des quatre ») : l'heure en chiffres au cœur d'anneaux astronomiques
 * gravés ; le minuteur en grand sablier dont **le sable du haut est le temps
 * qui reste**.
 *
 * Le sablier sert aussi la famille Astrolabe (§ 3 bis du dossier).
 */

const C = 120;

/** Les anneaux gravés : minutes en arc, heure en astre qui tourne sur son orbite. */
export const HeureSablier: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => {
    const angles = anglesDesAiguilles(lecture);
    const astre = point(C, C, 78, angles.heures);
    const lune = point(C, C, 94, angles.minutes);
    return (
        <div className="flex flex-col items-center gap-3">
            <div className="relative size-64 shrink-0">
                <svg viewBox="0 0 240 240" className="absolute inset-0 size-full" aria-hidden="true" stroke="currentColor" fill="none">
                    <circle cx={C} cy={C} r={114} strokeWidth={1} className="text-app-muted" />
                    <circle cx={C} cy={C} r={106} strokeWidth={1.5} className="text-accent" />
                    {Array.from({ length: 60 }, (_, i) => {
                        const a = point(C, C, i % 5 === 0 ? 106 : 109, i * 6);
                        const b = point(C, C, 114, i * 6);
                        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={i % 5 === 0 ? 1.5 : 0.6} className="text-app-muted" />;
                    })}
                    {/* L'orbite des minutes : l'arc parcouru depuis le début de l'heure. */}
                    <circle cx={C} cy={C} r={94} strokeWidth={0.75} className="text-app-muted" />
                    {angles.minutes > 0.5 && <path d={arc(C, C, 94, 0, angles.minutes)} strokeWidth={3} strokeLinecap="round" className="text-accent" />}
                    <circle cx={lune.x} cy={lune.y} r={4} fill="currentColor" className="text-accent" />
                    {/* L'orbite des heures, graduée selon le calendrier (C9). */}
                    <circle cx={C} cy={C} r={78} strokeWidth={0.75} strokeDasharray="2 4" className="text-app-muted" />
                    {Array.from({ length: lecture.heuresParTour }, (_, i) => {
                        const a = point(C, C, 74, (i / lecture.heuresParTour) * 360);
                        const b = point(C, C, 82, (i / lecture.heuresParTour) * 360);
                        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={1} className="text-app-muted" />;
                    })}
                    <g data-aiguille="heures" transform={`rotate(${angles.heures} ${C} ${C})`}>
                        <line x1={C} y1={C - 64} x2={C} y2={C - 70} strokeWidth={1} className="text-accent" />
                    </g>
                    <circle cx={astre.x} cy={astre.y} r={7} strokeWidth={1.5} fill="var(--app-surface)" className="text-accent" />
                    <circle cx={astre.x} cy={astre.y} r={2.5} fill="currentColor" className="text-accent" />
                    <circle cx={C} cy={C} r={62} strokeWidth={1} className="text-app-border" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums text-app-text">
                    <span className="text-5xl font-semibold leading-none tracking-wide">{lecture.hh}:{lecture.mm}</span>
                    <span className="mt-1 text-xl text-accent">{lecture.ss}</span>
                </div>
            </div>
            <p className="text-center text-sm uppercase tracking-[0.2em] text-app-muted">{lecture.date}</p>
        </div>
    );
};

/** La vitre : deux bulbes et un col étroit. */
const VITRE = 'M30 22 L110 22 C110 72 80 100 73 120 C80 140 110 168 110 218 L30 218 C30 168 60 140 67 120 C60 100 30 72 30 22 Z';
const HAUT = 28;
const COL = 120;
const BAS = 214;

/**
 * **Le sablier** : le sable du haut est ce qui reste, celui du bas ce qui est
 * passé ; le filet coule tant que le minuteur marche. Début, milieu et fin
 * restent dans la vitre, durée nulle comprise (C4, `lireLeMinuteur` borne la
 * fraction entre 0 et 1).
 */
export const Sablier: React.FC<{ fraction: number; enMarche: boolean; alarme: boolean; className?: string }> = ({ fraction, enMarche, alarme, className = 'h-56' }) => {
    const id = React.useId().replace(/:/g, '');
    const haut = (COL - HAUT) * fraction;
    const bas = (BAS - COL) * (1 - fraction);
    const sable = alarme ? 'text-etat-danger' : 'text-accent';
    return (
        <svg viewBox="0 0 140 240" className={`w-auto shrink-0 ${className}`} aria-hidden="true" data-sable={fraction.toFixed(3)}>
            <defs><clipPath id={`vitre-${id}`}><path d={VITRE} /></clipPath></defs>
            <g clipPath={`url(#vitre-${id})`} className={sable} fill="currentColor">
                {haut > 0 && <rect x={20} y={COL - haut} width={100} height={haut} opacity={0.85} />}
                {bas > 0 && <path d={`M20 ${BAS} L20 ${BAS - bas * 0.6} Q70 ${BAS - bas * 1.4} 120 ${BAS - bas * 0.6} L120 ${BAS} Z`} opacity={0.85} />}
                {enMarche && fraction > 0 && fraction < 1 && <rect x={69} y={COL - 2} width={2} height={BAS - COL - bas * 0.9} className="motion-safe:animate-pulse" />}
            </g>
            <path d={VITRE} fill="none" stroke="currentColor" strokeWidth={2} className="text-app-text" />
            <g fill="var(--app-surface)" stroke="currentColor" strokeWidth={2} className="text-app-text">
                <rect x={10} y={8} width={120} height={12} rx={3} />
                <rect x={10} y={220} width={120} height={12} rx={3} />
                <line x1={18} y1={20} x2={18} y2={220} />
                <line x1={122} y1={20} x2={122} y2={220} />
            </g>
        </svg>
    );
};

export const MinuteurSablier: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => (
    <CadreDAlarme alarme={lecture.alarme} className="flex flex-col items-center gap-3 px-6 py-3">
        <p className="text-lg font-semibold uppercase tracking-[0.2em] text-app-text">{lecture.libelle}</p>
        <Sablier fraction={lecture.fraction} enMarche={lecture.enMarche} alarme={lecture.alarme} />
        <p className="tabular-nums">
            <span role="timer" className={`text-4xl font-semibold ${lecture.alarme ? 'text-etat-danger' : 'text-app-text'}`}>{enMinutes(lecture.restant)}</span>
            <span className="text-xl text-app-muted"> / {enMinutes(lecture.duree)}</span>
        </p>
    </CadreDAlarme>
);
