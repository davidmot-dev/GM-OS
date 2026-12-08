import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { FAMILLES_D_INSTRUMENTS, type FamilleDInstrument } from '../instruments/familles';
import { DESSINS } from '../instruments/dessins';
import type { LectureDeLHeure, LectureDuMinuteur } from '../instruments/lectures';

/**
 * **Le choix de l'instrument, avec son aperçu** — chantier § 331, T8
 * (08/12/2026, David : « fait T7 T8 »).
 *
 * Une liste unique réglait l'horloge et le minuteur ensemble (T5). L'horloge et
 * le minuteur se choisissent désormais **chacun** (§ 1, parcours 2), et chaque
 * famille se montre en petit avant qu'on la prenne.
 *
 * - « Automatique » suit le jeu de la campagne ouverte ; c'est la seule façon
 *   d'« adopter la suggestion » du pilote, et elle se choisit : rien ne bascule
 *   seul (§ 1, « Portée »).
 * - Les aperçus sont **figés** (10:10:30, minuteur à mi-course) : ils ne suivent
 *   pas le battement, dix-huit cadrans qui se redessinent chaque seconde dans
 *   une colonne de réglages seraient un coût sans lecture (C14).
 * - La galerie s'ouvre dans la colonne, pas par-dessus : ce n'est pas une
 *   surcouche, Échap n'a rien à fermer.
 */

type Instrument = 'horloge' | 'minuteur';

const LECTURE_D_APERCU: LectureDeLHeure = {
    h: 10, m: 10, s: 30, minutesParHeure: 60, heuresParTour: 12, hh: '10', mm: '10', ss: '30', date: '',
};

const MINUTEUR_D_APERCU: LectureDuMinuteur = {
    restant: 150, duree: 300, enMarche: false, libelle: '', fraction: 0.5, epuise: false, alarme: false,
};

/** La hauteur d'un aperçu dans sa tuile, en pixels CSS ; la largeur est celle de la tuile. */
const HAUTEUR_D_APERCU = 60;

/**
 * Un aperçu ne change jamais : `memo` le garde hors du battement de l'écran.
 *
 * ⚠️ **Il se mesure avant de se réduire.** Une réduction fixe coupait les
 * familles qui posent leurs chiffres à côté du cadran (capture du 08/12 : « 10:1 »
 * tronqué sur la mécanique, le gousset, l'astrolabe). On mesure le dessin entier
 * une fois, caché, puis on le réduit pour qu'il tienne dans sa tuile.
 */
const Apercu = React.memo<{ famille: FamilleDInstrument; instrument: Instrument }>(({ famille, instrument }) => {
    const dessin = DESSINS[famille];
    const ref = React.useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = React.useState<number | null>(null);
    React.useLayoutEffect(() => {
        const el = ref.current;
        const largeur = (el?.parentElement?.clientWidth ?? 0) - 6;
        if (!el || !el.offsetWidth || !el.offsetHeight || largeur <= 0) { setZoom(0.16); return; }
        setZoom(Math.min(largeur / el.offsetWidth, HAUTEUR_D_APERCU / el.offsetHeight, 1));
    }, []);
    if (!dessin) {
        // Le neutre : le rendu historique, résumé à ce qu'il montre.
        return instrument === 'horloge'
            ? <span className="text-base font-semibold tabular-nums text-app-text">10:10</span>
            : <span className="block h-2 w-14 overflow-hidden rounded-full bg-app-border"><span className="block h-full w-1/2 bg-accent" /></span>;
    }
    return (
        <div ref={ref} className="pointer-events-none w-max"
            style={zoom === null ? { visibility: 'hidden', position: 'absolute' } : { zoom }} aria-hidden="true">
            {instrument === 'horloge'
                ? <dessin.Heure lecture={LECTURE_D_APERCU} />
                : <dessin.Minuteur lecture={MINUTEUR_D_APERCU} />}
        </div>
    );
});
Apercu.displayName = 'Apercu';

interface GalerieDesInstrumentsProps {
    instrument: Instrument;
    /** Le choix du meneur ; `null` = automatique. */
    choix: FamilleDInstrument | null;
    /** La famille du jeu de la campagne ouverte, s'il en a une. */
    familleDuJeu: FamilleDInstrument | null;
    onChoisir: (famille: FamilleDInstrument | null) => void;
    ouverte: boolean;
    onBasculer: () => void;
    /**
     * Les variantes de Torg par Cosm (§ 331, T12) — seulement quand le jeu est
     * Torg. Un raccourci du choix, posé pour cet instrument-ci.
     */
    variantes?: readonly { cosm: string; famille: FamilleDInstrument }[];
}

export const GalerieDesInstruments: React.FC<GalerieDesInstrumentsProps> = ({ instrument, choix, familleDuJeu, onChoisir, ouverte, onBasculer, variantes = [] }) => {
    const { t } = useTranslation('modules');
    const nom = (f: FamilleDInstrument) => t(`clock.instrument.familles.${f}`);
    const automatique = familleDuJeu ?? 'neutre';
    const idGalerie = `galerie-${instrument}`;

    const tuile = (valeur: FamilleDInstrument | null, famille: FamilleDInstrument, libelle: string, mention?: string) => {
        const coche = choix === valeur;
        return (
            <button
                key={valeur ?? 'auto'}
                type="button"
                role="radio"
                aria-checked={coche}
                aria-label={mention ? `${libelle} — ${mention}` : libelle}
                data-famille={valeur ?? 'auto'}
                onClick={() => onChoisir(valeur)}
                className={`flex min-w-0 flex-col items-center gap-1 rounded-lg border p-1.5 transition-colors ${coche
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-app-border bg-app-bg/50 text-app-text/70 hover:border-accent/50'}`}
            >
                <span className="relative flex h-[60px] w-full items-center justify-center overflow-hidden">
                    <Apercu famille={famille} instrument={instrument} />
                </span>
                <span className="w-full text-center text-ui-9 font-bold uppercase leading-tight tracking-wider">{libelle}</span>
                {mention && <span className="w-full truncate text-center text-ui-9 text-app-subtle">{mention}</span>}
            </button>
        );
    };

    return (
        <div className="flex flex-col gap-2">
            <button
                type="button"
                aria-expanded={ouverte}
                aria-controls={idGalerie}
                onClick={onBasculer}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-app-border bg-app-surface/80 p-2 text-left text-xs text-app-text hover:border-accent/50"
            >
                <span className="min-w-0 truncate">
                    <span className="mr-1.5 uppercase text-app-text/50">{t(`clock.instrument.${instrument}`)}</span>
                    {choix ? nom(choix) : t('clock.instrument.auto', { famille: nom(automatique) })}
                </span>
                <ChevronDown size={14} className={`shrink-0 transition-transform ${ouverte ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {ouverte && (
                <div id={idGalerie} role="radiogroup" aria-label={t(`clock.instrument.${instrument}`)} className="grid grid-cols-2 gap-1.5">
                    {tuile(null, automatique, t('clock.instrument.automatique'), nom(automatique))}
                    {FAMILLES_D_INSTRUMENTS.map(f => tuile(f, f, nom(f), f === familleDuJeu ? t('clock.instrument.du_jeu') : undefined))}
                </div>
            )}
            {/*
              **Les Cosms de Torg** : chaque réalité renvoie à une famille déjà
              dessinée. Deux Cosms peuvent partager la leur (Empire du Nil et
              Orrorsh, le gousset) : elles s'allument alors ensemble.
            */}
            {ouverte && variantes.length > 0 && (
                <div role="group" aria-label={t('clock.instrument.torg.titre')} className="flex flex-col gap-1.5">
                    <span className="text-ui-9 font-bold uppercase tracking-wider text-app-text/50">{t('clock.instrument.torg.titre')}</span>
                    <div className="grid grid-cols-2 gap-1.5">
                        {variantes.map(({ cosm, famille }) => (
                            <button key={cosm} type="button" data-cosm={cosm} aria-pressed={choix === famille}
                                onClick={() => onChoisir(famille)}
                                className={`flex min-w-0 flex-col rounded-lg border px-2 py-1.5 text-left transition-colors ${choix === famille
                                    ? 'border-accent bg-accent/15 text-accent'
                                    : 'border-app-border bg-app-bg/50 text-app-text/80 hover:border-accent/50'}`}>
                                <span className="text-ui-10 font-bold leading-tight">{t(`clock.instrument.torg.cosms.${cosm}`)}</span>
                                <span className="text-ui-9 leading-tight text-app-subtle">{nom(famille)}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default GalerieDesInstruments;
