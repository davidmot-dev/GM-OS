import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { useClockStore } from '../../../store/useClockStore';
import ClockVisualizer from '../components/ClockVisualizer';
import { DESSINS } from './dessins';
import { HeureAstrolabe, MinuteurAstrolabe } from './dessins/Astrolabe';
import { Sablier } from './dessins/Sablier';
import { Clepsydre } from './dessins/Solaire';
import type { LectureDeLHeure } from './lectures';
import { SYMBOLES_DES_HEURES_DRACONIQUES, symbolesDesHeures } from './symboles/heuresDraconiques';
import { HEURES_DRACONIQUES as HEURES_DU_VOYAGEUR } from '../../session/logic/ficheDeVoyageur';
import type { FamilleDInstrument } from './familles';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (_cle: string, repli: string) => repli, i18n: { language: 'fr' } }),
    initReactI18next: { type: '3rdParty', init: () => {} },
}));

/** § 331, T5 et T6 : les sept familles dessinées (C2, C3, C4, C9, C11). */
const FAMILLES = Object.keys(DESSINS) as FamilleDInstrument[];
const HEURE = new Date(2026, 9, 3, 21, 42, 17).getTime();

beforeEach(() => {
    cleanup();
    useClockStore.setState({ timerDuration: 600, timerRemaining: 342, timerIsRunning: false, timerLabel: 'Autodestruction', activeCalendarId: null });
});

describe('les familles dessinées', () => {
    it('sont toutes, sauf le neutre', () => {
        expect(FAMILLES.sort()).toEqual(['astrolabe', 'console', 'gousset', 'mecanique-moderne', 'sablier', 'solaire', 'terminal']);
    });

    it.each(FAMILLES)('%s — l’heure et la date se lisent', famille => {
        const vue = render(<ClockVisualizer famille={famille} theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.container.textContent).toMatch(/21:42/);
        expect(vue.container.textContent).toMatch(/3 octobre 2026/);
    });

    it.each(FAMILLES)('%s — le minuteur, son nom et sa durée ; pas d’alarme au calme', famille => {
        const vue = render(<ClockVisualizer famille={famille} affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.getByRole('timer').textContent).toContain('05:42');
        expect(vue.getByText('Autodestruction')).toBeTruthy();
        expect(vue.container.textContent).toContain('10:00');
        expect(vue.queryByRole('img', { name: 'Alarme' })).toBeNull();
    });

    it.each(FAMILLES)('%s — l’alarme se voit sans la couleur : une icône et un contour', famille => {
        useClockStore.setState({ timerRemaining: 30 });
        const vue = render(<ClockVisualizer famille={famille} affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.getByRole('img', { name: 'Alarme' })).toBeTruthy();
        expect(vue.container.querySelector('[data-alarme="oui"]')?.className).toContain('outline-dashed');
    });


    it.each(['mecanique-moderne', 'gousset', 'solaire', 'sablier', 'astrolabe'] as const)('%s — l’aiguille dit l’heure exacte', famille => {
        const vue = render(<ClockVisualizer famille={famille} theme="modern" mode="static" timestamp={HEURE} />);
        const aiguille = vue.container.querySelector('[data-aiguille="heures"]');
        // Le gousset trace ses aiguilles point par point : il donne son angle à part.
        const angle = aiguille?.getAttribute('data-angle') ?? /rotate\(([\d.]+)/.exec(aiguille?.getAttribute('transform') ?? '')?.[1];
        expect(Number(angle)).toBeCloseTo(((9 + (42 + 17 / 60) / 60) / 12) * 360, 3);
    });

    it('le neutre garde le rendu historique', () => {
        const vue = render(<ClockVisualizer famille="neutre" affichage="minuteur" theme="cyberpunk" mode="static" timestamp={HEURE} />);
        expect(vue.getByRole('timer').textContent?.replace(/\s/g, '')).toBe('05:42');
        expect(vue.container.querySelector('[data-alarme]')).toBeNull();
    });

    it('cyberpunk : la taille des chiffres n’est plus sur l’élément `font-mono` (capture du 07/12)', () => {
        const vue = render(<ClockVisualizer famille="neutre" affichage="minuteur" theme="cyberpunk" mode="static" timestamp={HEURE} />);
        const minuteur = vue.getByRole('timer');
        expect(minuteur.className).toContain('text-[5.5rem]');
        expect(minuteur.className).not.toContain('font-mono');
    });
});

/** Rêve de Dragon : douze heures draconiques de 120 minutes (`databases/calendars/reve-de-dragon.json`). */
const HEURES_DRACONIQUES = ['Le Vaisseau', 'La Sirène', 'Le Faucon', 'La Couronne', 'Le Dragon', 'Les Épées', 'La Lyre',
    'Le Serpent', 'Le Poisson Acrobate', 'L’Araignée', 'Le Roseau', 'Le Château Dormant'];
const SERPENT: LectureDeLHeure = { h: 7, m: 90, s: 0, minutesParHeure: 120, heuresParTour: 12, hh: '08', mm: '90', ss: '00',
    date: '3 Faucon · Le Serpent', nomsDesHeures: HEURES_DRACONIQUES };

describe('T6 — l’astrolabe et les heures nommées (C9)', () => {
    it('le secteur allumé est celui que montre l’alidade (défaut de la planche)', () => {
        const vue = render(<HeureAstrolabe lecture={SERPENT} />);
        expect(vue.container.querySelector('[data-secteur-allume]')?.getAttribute('data-secteur-allume')).toBe('7');
        const transform = vue.container.querySelector('[data-aiguille="heures"]')?.getAttribute('transform') ?? '';
        const angle = Number(/rotate\(([\d.]+)/.exec(transform)?.[1]);
        expect(angle).toBeGreaterThanOrEqual(7 * 30);
        expect(angle).toBeLessThan(8 * 30);
        expect(angle).toBeCloseTo(7 * 30 + 22.5, 6);
    });

    it('les douze noms sont sur la roue, et l’heure en cours écrite à côté', () => {
        const vue = render(<HeureAstrolabe lecture={SERPENT} />);
        const roue = vue.container.querySelector('svg')?.textContent ?? '';
        for (const nom of ['Vaisseau', 'Sirène', 'Faucon', 'Dragon', 'Épées', 'Lyre', 'Serpent', 'Poisson', 'Acrobate', 'Araignée', 'Roseau', 'Château', 'Dormant']) {
            expect(roue).toContain(nom);
        }
        expect(vue.getByText('Le Serpent')).toBeTruthy();
    });

    it('les symboles du livre (p. 78) : un par secteur, celui de l’heure allumé et répété à côté du nom', () => {
        const vue = render(<HeureAstrolabe lecture={SERPENT} />);
        const symboles = [...vue.container.querySelectorAll('[data-symbole]')];
        expect(symboles).toHaveLength(13);
        expect(symboles.slice(0, 12).map(s => s.getAttribute('data-symbole'))).toEqual(HEURES_DRACONIQUES);
        expect(symboles[7].getAttribute('class')).toContain('text-accent');
        expect(symboles[12].getAttribute('data-symbole')).toBe('Le Serpent');
    });

    it('les symboles suivent la liste du Voyageur, et pas un calendrier aux heures renommées', () => {
        expect(SYMBOLES_DES_HEURES_DRACONIQUES.map(s => s.nom)).toEqual(HEURES_DU_VOYAGEUR);
        expect(symbolesDesHeures(HEURES_DRACONIQUES.map(n => n.replace('’', "'")))).not.toBeNull();
        expect(symbolesDesHeures([...HEURES_DRACONIQUES.slice(1), HEURES_DRACONIQUES[0]])).toBeNull();
        expect(symbolesDesHeures(undefined)).toBeNull();
        const autre = render(<HeureAstrolabe lecture={{ ...SERPENT, nomsDesHeures: HEURES_DRACONIQUES.map(n => n.toUpperCase() + ' bis') }} />);
        expect(autre.container.querySelector('[data-symbole]')).toBeNull();
    });

    it('le disque des aspects : le +4 sur l’heure en cours d’office, ses cinq lignes', () => {
        const vue = render(<HeureAstrolabe lecture={SERPENT} />);
        expect(vue.container.querySelector('[data-disque]')?.getAttribute('data-disque')).toBe('7');
        const pastilles = [...vue.container.querySelectorAll('[data-aspect]')].map(p => `${p.getAttribute('data-aspect')}@${p.getAttribute('data-heure')}`);
        expect(pastilles).toEqual(['+4@7', '-4@1', '+2@11', '+2@3', '-2@10', '-2@4']);
        const lignes = [...vue.container.querySelectorAll('[data-ligne]')];
        expect(lignes.map(l => l.getAttribute('data-ligne'))).toEqual(['-4', '+2', '+2', '-2', '-2']);
        // Les carrés en tirets, l'opposition épaisse : pas la couleur seule.
        expect(lignes.filter(l => l.getAttribute('stroke-dasharray')).map(l => l.getAttribute('data-ligne'))).toEqual(['-2', '-2']);
    });

    it('le disque fixé sur une heure, ou retiré', () => {
        const fixe = render(<HeureAstrolabe lecture={{ ...SERPENT, disque: 0 }} />);
        expect(fixe.container.querySelector('[data-aspect="+4"]')?.getAttribute('data-heure')).toBe('0');
        cleanup();
        const aucun = render(<HeureAstrolabe lecture={{ ...SERPENT, disque: 'aucun' }} />);
        expect(aucun.container.querySelector('[data-disque]')).toBeNull();
        cleanup();
        const chiffres = render(<HeureAstrolabe lecture={{ ...SERPENT, nomsDesHeures: undefined }} />);
        expect(chiffres.container.querySelector('[data-disque]')).toBeNull();
    });

    it('le réglage du disque se range dans le magasin, illisible il revient à l’heure en cours', () => {
        useClockStore.getState().poserLeDisque(4);
        expect(useClockStore.getState().disqueDesAspects).toBe(4);
        useClockStore.getState().poserLeDisque(12);
        expect(useClockStore.getState().disqueDesAspects).toBe('heure');
        useClockStore.getState().poserLeDisque('aucun');
        expect(useClockStore.getState().disqueDesAspects).toBe('aucun');
    });

    it('sans heures nommées, la roue porte les chiffres du cadran', () => {
        const vue = render(<HeureAstrolabe lecture={{ ...SERPENT, nomsDesHeures: undefined, h: 21, m: 42, s: 17, minutesParHeure: 60 }} />);
        expect(vue.container.querySelector('[data-secteur-allume]')?.getAttribute('data-secteur-allume')).toBe('9');
        expect(vue.queryByText('Le Serpent')).toBeNull();
    });
});

describe('T6 — le sable et l’eau restent dans leur vase (C4)', () => {
    it.each([[1, '1.000'], [0.5, '0.500'], [0, '0.000']])('sablier à %s', (fraction, attendu) => {
        const vue = render(<Sablier fraction={fraction} enMarche alarme={false} />);
        expect(vue.container.querySelector('[data-sable]')?.getAttribute('data-sable')).toBe(attendu);
        for (const r of vue.container.querySelectorAll('rect')) expect(Number(r.getAttribute('height'))).toBeGreaterThanOrEqual(0);
    });

    it.each([[1, '1.000'], [0.5, '0.500'], [0, '0.000']])('clepsydre à %s', (fraction, attendu) => {
        const vue = render(<Clepsydre fraction={fraction} enMarche alarme={false} />);
        expect(vue.container.querySelector('[data-eau]')?.getAttribute('data-eau')).toBe(attendu);
        for (const r of vue.container.querySelectorAll('rect')) expect(Number(r.getAttribute('height'))).toBeGreaterThanOrEqual(0);
    });

    it('à l’arrêt, rien ne coule ; une durée nulle ne casse rien', () => {
        const vue = render(<ClockVisualizer famille="sablier" affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.container.querySelector('.motion-safe\\:animate-pulse')).toBeNull();
        cleanup();
        useClockStore.setState({ timerDuration: 0, timerRemaining: 0 });
        const vide = render(<ClockVisualizer famille="solaire" affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vide.getByRole('timer').textContent).toBe('00:00');
        expect(vide.queryByRole('img', { name: 'Alarme' })).toBeNull();
    });
});

describe('changer de famille ne touche à rien d’autre (C3)', () => {
    it('le choix garde l’heure, le minuteur, sa marche, les visibilités et les jauges', () => {
        const jauges = [{ id: 'a', name: 'Alerte', totalSegments: 8, filledSegments: 3 }];
        useClockStore.setState({ timestamp: HEURE, timerIsRunning: true, horlogeVueParLesJoueurs: false, minuteurVuParLesJoueurs: true, tensions: jauges });
        const avant = useClockStore.getState();
        useClockStore.getState().choisirLaFamille('horloge', 'gousset');
        useClockStore.getState().choisirLaFamille('minuteur', 'terminal');
        const apres = useClockStore.getState();
        expect(apres.instruments).toEqual({ horloge: 'gousset', minuteur: 'terminal' });
        for (const cle of ['timestamp', 'mode', 'timerRemaining', 'timerDuration', 'timerIsRunning', 'timerLabel',
            'horlogeVueParLesJoueurs', 'minuteurVuParLesJoueurs', 'tensions', 'theme'] as const) {
            expect(apres[cle], cle).toEqual(avant[cle]);
        }
        useClockStore.getState().choisirLaFamille('horloge', null);
        expect(useClockStore.getState().instruments.horloge).toBeNull();
    });
});

/**
 * **Un vrai astrolabe** (08/12/2026, David : « l'astrolab ne ressemble pas
 * vraiment à un astrolab » ; planche Stitch gardée « avec ces corrections »).
 */
describe('l’astrolabe, horloge et minuteur', () => {
    it('l’horloge porte la suspension, le limbe gradué, le tympan et l’araignée qui tourne avec l’heure', () => {
        const vue = render(<HeureAstrolabe lecture={{ ...SERPENT, disque: 'aucun' }} />);
        const c = vue.container;
        expect(c.querySelector('[data-suspension]')).not.toBeNull();
        expect(c.querySelector('[data-limbe]')?.getAttribute('data-limbe')).toBe('60');
        expect(c.querySelector('[data-tympan]')).not.toBeNull();
        expect(c.querySelectorAll('[data-etoile]')).toHaveLength(6);
        expect(Number(c.querySelector('[data-araignee]')?.getAttribute('data-araignee'))).toBeCloseTo(7 * 30 + 22.5, 2);
    });

    it('sur la roue de Rêve de Dragon, le disque des aspects tient la place de l’araignée ; le tympan reste', () => {
        const vue = render(<HeureAstrolabe lecture={SERPENT} />);
        expect(vue.container.querySelector('[data-disque]')).not.toBeNull();
        expect(vue.container.querySelector('[data-araignee]')).toBeNull();
        expect(vue.container.querySelector('[data-tympan]')).not.toBeNull();
    });

    it('le minuteur n’est plus le sablier : le reste est un arc du limbe jusqu’à l’alidade', () => {
        const vue = render(<ClockVisualizer famille="astrolabe" affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        const c = vue.container;
        expect(c.querySelector('[data-sable]')).toBeNull();
        expect(c.querySelector('[data-suspension]')).not.toBeNull();
        expect(c.querySelector('[data-reste]')?.getAttribute('data-reste')).toBe('0.570');
        expect(Number(c.querySelector('[data-aiguille="minuteur"]')?.getAttribute('data-angle'))).toBeCloseTo(0.57 * 360, 1);
        expect([...c.querySelectorAll('[data-repere]')].map(r => r.getAttribute('data-repere'))).toEqual(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
    });

    it.each([[1, '1.000'], [0.5, '0.500'], [0, '0.000'], [1.4, '1.000'], [-0.2, '0.000']])('à %s, l’arc reste dans le limbe', (fraction, attendu) => {
        const vue = render(<MinuteurAstrolabe lecture={{ restant: 0, duree: 600, enMarche: true, libelle: '', fraction, epuise: false, alarme: false }} />);
        expect(vue.container.querySelector('[data-reste]')?.getAttribute('data-reste')).toBe(attendu);
    });

    it('en alarme, le reste passe au rouge et le cadre le dit sans la couleur', () => {
        useClockStore.setState({ timerRemaining: 30 });
        const vue = render(<ClockVisualizer famille="astrolabe" affichage="minuteur" theme="modern" mode="static" timestamp={HEURE} />);
        expect(vue.container.querySelector('[data-reste]')?.getAttribute('class')).toContain('text-etat-danger');
        expect(vue.getByRole('img', { name: 'Alarme' })).toBeTruthy();
    });
});
