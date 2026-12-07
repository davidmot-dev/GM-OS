import { jaugesVuesParLesJoueurs, type useClockStore } from '../../../store/useClockStore';

type Horloges = Pick<ReturnType<typeof useClockStore.getState>, 'timestamp' | 'mode' | 'horlogeVueParLesJoueurs' | 'minuteurVuParLesJoueurs' | 'theme' | 'tensions' | 'timerRemaining' | 'timerIsRunning' | 'timerLabel' | 'timerDuration'>;

/**
 * T4/J1 : première connexion et changements doivent transmettre la même horloge.
 *
 * Depuis le 07/12/2026 (§ 331, C16), deux visibilités au lieu de
 * `isClockProjected` : l'horloge et le minuteur ; les jauges secrètes restent
 * retirées ici, à la source. ⚠️ Les valeurs du minuteur partent même caché, comme
 * avant : les remettre à zéro ici, c'est les écrire dans la fenêtre du Player
 * Hub, qui les renverrait au meneur (synchronisation entre fenêtres
 * bidirectionnelle) — son minuteur repartirait de zéro.
 */
export const segmentDesHorloges = (s: Horloges) => ({
    timestamp: s.timestamp, mode: s.mode,
    horlogeVueParLesJoueurs: s.horlogeVueParLesJoueurs, minuteurVuParLesJoueurs: s.minuteurVuParLesJoueurs,
    theme: s.theme, tensions: jaugesVuesParLesJoueurs(s.tensions), timerRemaining: s.timerRemaining,
    timerIsRunning: s.timerIsRunning, timerLabel: s.timerLabel, timerDuration: s.timerDuration,
});
