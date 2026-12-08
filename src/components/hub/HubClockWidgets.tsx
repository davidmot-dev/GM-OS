import React from 'react';
import ClockVisualizer from '../../modules/clock/components/ClockVisualizer';
import NarrativeClock from '../../modules/clock/components/NarrativeClock';
import type { ClockMode, ClockTheme, TensionClock } from '../../store/useClockStore';
import type { FamilleDInstrument } from '../../modules/clock/instruments/familles';

interface HubClockWidgetsProps {
    horlogeVueParLesJoueurs: boolean;
    minuteurVuParLesJoueurs: boolean;
    /** Un minuteur a été réglé (`timerDuration > 0`). */
    minuteurPose: boolean;
    timestamp: number;
    mode: ClockMode;
    theme: ClockTheme;
    tensions: TensionClock[];
    /** Les familles résolues comme chez le meneur (§ 331, T9). Absentes : le rendu historique. */
    familleDeLHorloge?: FamilleDInstrument;
    familleDuMinuteur?: FamilleDInstrument;
}

/**
 * **L'horloge, le minuteur et les jauges du Player Hub**, chacun selon sa
 * visibilité (David, 07/12/2026, § 331 — C16). L'ancien `isClockProjected`
 * cachait les trois d'un coup.
 */
export const HubClockWidgets: React.FC<HubClockWidgetsProps> = ({
    horlogeVueParLesJoueurs,
    minuteurVuParLesJoueurs,
    minuteurPose,
    timestamp,
    mode,
    theme,
    tensions,
    familleDeLHorloge,
    familleDuMinuteur,
}) => {
    const minuteurVisible = minuteurVuParLesJoueurs && minuteurPose;
    if (!horlogeVueParLesJoueurs && !minuteurVisible && !tensions.length) return null;

    return (
        <div data-horloges-du-hub="" className="absolute top-0 left-0 p-8 pointer-events-auto animate-in fade-in slide-in-from-left duration-700">
            <div className="flex flex-col gap-4 transform scale-[0.65] origin-top-left w-[460px]">
                {/* Main Clock */}
                {horlogeVueParLesJoueurs && (
                    <div className="backdrop-blur-md bg-app-surface/40 border-b border-r border-app-border/40 p-8 rounded-br-[2rem] rounded-tr-xl rounded-bl-xl shadow-2xl flex items-center justify-center w-full min-h-[250px]">
                        <ClockVisualizer ajuste theme={theme} timestamp={timestamp} mode={mode} famille={familleDeLHorloge} />
                    </div>
                )}

                {/* Le minuteur, à côté de l'heure et non plus à sa place (07/12/2026) */}
                {minuteurVisible && (
                    <div className="backdrop-blur-md bg-app-surface/40 border-b border-r border-app-border/40 p-8 rounded-br-[2rem] rounded-tr-xl rounded-bl-xl shadow-2xl flex items-center justify-center w-full min-h-[250px]">
                        <ClockVisualizer ajuste affichage="minuteur" theme={theme} timestamp={timestamp} mode={mode} famille={familleDuMinuteur} />
                    </div>
                )}

                {/* Tension Clocks */}
                {tensions.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 w-full">
                        {tensions.map(clock => (
                            <div key={clock.id} className="flex items-center gap-5 bg-app-surface/60 backdrop-blur-xl border border-app-border/40 rounded-2xl p-5 shadow-xl w-full">
                                <NarrativeClock clock={clock} theme={theme} size={75} famille={familleDeLHorloge} />
                                <div className="flex flex-col flex-1 overflow-hidden">
                                    <p className={`text-xl font-black truncate w-full ${theme === 'cyberpunk' ? 'text-accent font-mono tracking-wider' : theme === 'oldstyle' ? 'text-gm-gold font-serif' : 'text-app-text uppercase tracking-tight'}`}>{clock.name}</p>
                                    <p className={`text-sm mt-0.5 font-bold ${theme === 'cyberpunk' ? 'text-gm-cyan' : theme === 'oldstyle' ? 'text-gm-gold/80 italic' : 'text-app-text/60'}`}>
                                        {clock.filledSegments} / {clock.totalSegments} Segments
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
