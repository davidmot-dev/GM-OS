import { describe, expect, it } from 'vitest';
import { useClockStore } from '../../../store/useClockStore';
import { segmentDesHorloges } from './segmentDesHorloges';
import { lireDonneesDuHub } from '../lectureDuHub';

describe('la première connexion reçoit la même horloge que les changements', () => {
    it('porte le mode statique, son thème et les deux visibilités', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), mode: 'static', timestamp: 1234, theme: 'oldstyle', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(segment).toMatchObject({ mode: 'static', timestamp: 1234, theme: 'oldstyle', horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
    });
    it('porte le libellé et la durée du minuteur, à côté de l’heure', () => {
        expect(segmentDesHorloges({ ...useClockStore.getState(), mode: 'realtime', timerLabel: 'Relais', timerDuration: 120, timerRemaining: 65, timerIsRunning: true }))
            .toMatchObject({ mode: 'realtime', timerLabel: 'Relais', timerDuration: 120, timerRemaining: 65, timerIsRunning: true });
    });
    it('retire la jauge réservée au meneur', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), tensions: [
            { id: 'public', name: 'Public', totalSegments: 4, filledSegments: 1, vueParLesJoueurs: true },
            { id: 'secret', name: 'Secret', totalSegments: 4, filledSegments: 2, vueParLesJoueurs: false },
        ] });
        expect(segment.tensions.map(c => c.id)).toEqual(['public']);
    });
    /*
      ⭐ L'envoi et le contrôle à la réception changent ensemble : un champ ajouté
      d'un seul côté est rejeté en silence (dossier § 331, § 0).
    */
    it('la tablette accepte ce que le meneur envoie, et refuse l’ancien mode minuteur', () => {
        const segment = segmentDesHorloges({ ...useClockStore.getState(), horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(lireDonneesDuHub({ clock: JSON.parse(JSON.stringify(segment)) })?.clock)
            .toMatchObject({ horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true });
        expect(lireDonneesDuHub({ clock: { mode: 'timer' } })).toBeNull();
    });
});
