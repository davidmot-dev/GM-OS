import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '../../i18n';
import { GalerieDesInstruments } from './components/GalerieDesInstruments';
import ChoixDeLaForme from './components/ChoixDeLaForme';
import { CarteDeJauge } from './components/CarteDeJauge';
import { useClockStore, type TensionClock } from '../../store/useClockStore';
import { estTorg, familleDuCosm, familleDuJeuEtDuCosm, VARIANTES_DE_TORG } from './instruments/variantesDeTorg';
import { FAMILLES_D_INSTRUMENTS } from './instruments/familles';
import { familleDuJeu } from './instruments/familleDuJeu';

/**
 * **Le choix de l'instrument et des formes** — chantier § 331, T8 (08/12/2026).
 *
 * L'horloge et le minuteur se choisissent chacun ; « Automatique » suit le jeu ;
 * les formes de jauge que la famille suggère sont marquées, jamais appliquées
 * à la place du meneur (C2, § 1 « Portée »).
 */

vi.mock('../journal/useJournalStore', () => ({
    useJournalStore: { getState: () => ({ isRecording: false, addEvent: () => undefined }) },
}));

describe('la galerie des instruments', () => {
    const galerie = (props: Partial<React.ComponentProps<typeof GalerieDesInstruments>> = {}) => {
        const onChoisir = vi.fn();
        render(
            <GalerieDesInstruments instrument="minuteur" choix={null} familleDuJeu="sablier"
                onChoisir={onChoisir} ouverte onBasculer={() => undefined} {...props} />,
        );
        return onChoisir;
    };

    it('propose « Automatique » et les huit familles, chacune avec son aperçu', () => {
        galerie();
        const tuiles = screen.getAllByRole('radio');
        expect(tuiles).toHaveLength(9);
        expect(tuiles[0].getAttribute('data-famille')).toBe('auto');
        expect(tuiles[0].getAttribute('aria-checked')).toBe('true');
        // L'aperçu de la famille dessinée : le sablier du minuteur, à mi-course.
        expect(document.querySelector('[data-famille="sablier"] [data-sable="0.500"]')).not.toBeNull();
    });

    it('dit quelle famille est celle du jeu', () => {
        galerie();
        expect(screen.getByRole('radio', { name: /Sablier — celui du jeu/ })).toBeTruthy();
    });

    it('rend le choix du meneur, ou null pour revenir à l’automatique', () => {
        const onChoisir = galerie({ choix: 'gousset' });
        expect(screen.getByRole('radio', { name: 'Montre de gousset' }).getAttribute('aria-checked')).toBe('true');
        fireEvent.click(screen.getByRole('radio', { name: 'Terminal' }));
        expect(onChoisir).toHaveBeenLastCalledWith('terminal');
        fireEvent.click(screen.getAllByRole('radio')[0]);
        expect(onChoisir).toHaveBeenLastCalledWith(null);
    });

    it('reste fermée tant qu’on ne l’ouvre pas', () => {
        galerie({ ouverte: false });
        expect(screen.queryAllByRole('radio')).toHaveLength(0);
        expect(screen.getByRole('button', { expanded: false })).toBeTruthy();
    });
});

describe('l’horloge et le minuteur se choisissent chacun', () => {
    beforeEach(() => useClockStore.setState({ instruments: { horloge: null, minuteur: null } }));

    it('changer le minuteur laisse l’horloge en automatique', () => {
        useClockStore.getState().choisirLaFamille('minuteur', 'solaire');
        expect(useClockStore.getState().instruments).toEqual({ horloge: null, minuteur: 'solaire' });
    });
});

describe('les formes suggérées', () => {
    it('sont marquées, sans être choisies', () => {
        const onChoisir = vi.fn();
        render(<ChoixDeLaForme valeur="anneau" onChoisir={onChoisir} suggerees={['secteurs', 'reservoir']} nomDeLaFamille="Sablier" />);
        const marquees = [...document.querySelectorAll('[data-suggeree]')].map(b => b.getAttribute('aria-label'));
        expect(marquees).toEqual(['Réservoir', 'Secteurs']);
        expect(screen.getByRole('button', { name: 'Anneau' }).getAttribute('aria-pressed')).toBe('true');
        expect(screen.getByRole('button', { name: 'Secteurs' }).getAttribute('title')).toMatch(/suggérée par l’instrument Sablier/);
        expect(onChoisir).not.toHaveBeenCalled();
    });

    /** Une jauge existante garde sa forme, quelle que soit la famille (pas d'application implicite). */
    it('ne changent pas la forme d’une jauge existante', () => {
        const AIR: TensionClock = { id: 'air', name: 'Air', totalSegments: 6, filledSegments: 3, forme: 'barre' };
        useClockStore.setState({ tensions: [AIR] });
        render(<CarteDeJauge clock={AIR} theme="modern" famille="sablier" />);
        expect(document.querySelector('svg[data-forme]')?.getAttribute('data-forme')).toBe('barre');
        expect(useClockStore.getState().tensions[0].forme).toBe('barre');
    });
});

/**
 * **Les variantes de Torg, par Cosm** (§ 331, T12, 08/12/2026) : un raccourci du
 * choix, instrument par instrument, seulement quand le jeu est Torg.
 */
describe('les variantes de Torg', () => {
    it('chaque Cosm renvoie à une famille dessinée, Terre Prime à celle du jeu', () => {
        expect(VARIANTES_DE_TORG).toHaveLength(8);
        for (const { famille } of VARIANTES_DE_TORG) expect(FAMILLES_D_INSTRUMENTS).toContain(famille);
        expect(VARIANTES_DE_TORG.find(v => v.cosm === 'terre-prime')?.famille).toBe(familleDuJeu('torg'));
    });

    it('reconnaît Torg sous ses graphies, et rien d’autre', () => {
        expect(estTorg('torg')).toBe(true);
        expect(estTorg(' Torg ')).toBe(true);
        expect(estTorg('dune')).toBe(false);
        expect(estTorg(null)).toBe(false);
    });

    it('posent la famille de la Cosm pour cet instrument seulement', () => {
        const onChoisir = vi.fn();
        render(<GalerieDesInstruments instrument="horloge" choix="gousset" familleDuJeu="mecanique-moderne"
            onChoisir={onChoisir} ouverte onBasculer={() => undefined} variantes={VARIANTES_DE_TORG} />);
        const cosms = document.querySelectorAll('[data-cosm]');
        expect(cosms).toHaveLength(8);
        fireEvent.click(screen.getByRole('button', { name: /Aysle/ }));
        expect(onChoisir).toHaveBeenLastCalledWith('sablier');
        // Empire du Nil et Orrorsh partagent le gousset : allumées ensemble.
        const allumees = [...cosms].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-cosm'));
        expect(allumees).toEqual(['empire-du-nil', 'orrorsh']);
    });

    /* David, 08/12/2026 : « oui vas-y » — « Automatique » suit le Cosm en cours. */
    it('chaque Cosm du pilote Torg a sa famille, Prime Terre comprise', () => {
        const DU_PILOTE = ['prime-terre', 'terre-vivante', 'aysle', 'cyberpapaute', 'empire-du-nil', 'orrorsh', 'pan-pacifica', 'tharkold'];
        for (const id of DU_PILOTE) expect(familleDuCosm(id)).not.toBeNull();
        expect(familleDuCosm('prime-terre')).toBe('mecanique-moderne');
        expect(familleDuCosm('inconnu')).toBeNull();
        expect(familleDuCosm(null)).toBeNull();
    });

    it('sous Torg, la famille du jeu suit le Cosm ; ailleurs, ou sans Cosm, la table du jeu', () => {
        expect(familleDuJeuEtDuCosm('torg', 'aysle')).toBe('sablier');
        expect(familleDuJeuEtDuCosm('torg', 'terre-vivante')).toBe('solaire');
        expect(familleDuJeuEtDuCosm('torg', null)).toBe(familleDuJeu('torg'));
        expect(familleDuJeuEtDuCosm('torg', 'inconnu')).toBe(familleDuJeu('torg'));
        expect(familleDuJeuEtDuCosm('alien', 'aysle')).toBe(familleDuJeu('alien'));
    });

    it('n’apparaissent pas hors de Torg', () => {
        render(<GalerieDesInstruments instrument="horloge" choix={null} familleDuJeu="sablier"
            onChoisir={() => undefined} ouverte onBasculer={() => undefined} />);
        expect(document.querySelectorAll('[data-cosm]')).toHaveLength(0);
    });
});
