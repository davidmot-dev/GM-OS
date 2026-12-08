import React from 'react';
import ClockVisualizer from '../../modules/clock/components/ClockVisualizer';
import NarrativeClock from '../../modules/clock/components/NarrativeClock';
import { DESSINS } from '../../modules/clock/instruments/dessins';
import type { useHubSync } from '../../modules/session/hooks/useHubSync';
import { Panneau } from '../socle';

type Props = Pick<ReturnType<typeof useHubSync>,
    'horlogeVueParLesJoueurs' | 'minuteurVuParLesJoueurs' | 'minuteurPose' | 'timestamp' | 'mode' | 'theme' | 'tensions'
> & Partial<Pick<ReturnType<typeof useHubSync>, 'familleDeLHorloge' | 'familleDuMinuteur'>> & { colonneEnPaysage?: boolean };

/**
 * Les mêmes informations publiques sur les trois écrans de travail J1.
 *
 * **L'horloge, le minuteur et les jauges, ensemble, chacun selon sa visibilité**
 * (David, 07/12/2026 : « Je veux pouvoir afficher une horloge, un minuteur et des
 * jauges » ; § 331, C16). Cacher l'horloge ne cache plus les jauges : elles
 * arrivent déjà filtrées par `jaugesVuesParLesJoueurs`.
 *
 * **Les instruments du jeu** (§ 331, T9) : l'horloge et le minuteur prennent la
 * famille que le meneur voit, réduite à la colonne ; les jauges, ses couleurs et
 * la silhouette de son réservoir (celle de l'horloge, comme chez le meneur).
 */
export const HubHorlogesPubliques: React.FC<Props> = ({
    horlogeVueParLesJoueurs, minuteurVuParLesJoueurs, minuteurPose, timestamp, mode, theme, tensions, colonneEnPaysage = false,
    familleDeLHorloge, familleDuMinuteur,
}) => {
    const minuteurVisible = minuteurVuParLesJoueurs && minuteurPose;
    if (!horlogeVueParLesJoueurs && !minuteurVisible && !tensions.length) return null;
    /*
      **Les jauges sur leur ligne** (David, 08/12/2026, sur la Fire : « les tablette
      joueurs a un petit problème d'affichage »). Une seule grille rangeait l'horloge,
      le minuteur et chaque jauge : sans projection, une jauge de 48 px s'étirait à la
      hauteur de l'astrolabe, et la suivante tombait seule sur la ligne d'après. Les
      instruments ont maintenant leur ligne, les jauges la leur, en cases égales qui
      se rangent selon la largeur, et un peu plus grandes.
    */
    return (
        <div aria-label="Horloges publiques" className="order-1 flex min-w-0 flex-col gap-3">
            {(horlogeVueParLesJoueurs || minuteurVisible) && (
                <div data-instruments-publics="" className={`grid grid-cols-2 gap-3 ${colonneEnPaysage ? 'lg:grid-cols-1' : ''}`}>
                    {/* Un instrument dessiné prend toute la largeur hors paysage (T9 : la roue à 360 px). */}
                    {horlogeVueParLesJoueurs && <Panneau className={`min-w-0 p-3 ${familleDeLHorloge && DESSINS[familleDeLHorloge] ? 'col-span-2 lg:col-span-1' : ''}`}>
                        <h2 className="mb-3 text-[14px] font-bold text-app-muted">Horloge</h2>
                        <ClockVisualizer compact theme={theme} timestamp={timestamp} mode={mode} famille={familleDeLHorloge} />
                    </Panneau>}
                    {minuteurVisible && <Panneau className="min-w-0 p-3">
                        <h2 className="mb-3 text-[14px] font-bold text-app-muted">Minuteur</h2>
                        <ClockVisualizer compact affichage="minuteur" theme={theme} timestamp={timestamp} mode={mode} famille={familleDuMinuteur} />
                    </Panneau>}
                </div>
            )}
            {tensions.length > 0 && (
                <div data-jauges-publiques="" className={`grid gap-3 ${colonneEnPaysage
                    ? 'grid-cols-2 lg:grid-cols-1'
                    : 'grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))]'}`}>
                    {tensions.map(clock => <Panneau key={clock.id} className="min-w-0 p-3">
                        <h2 className="mb-2 text-[14px] font-bold leading-snug text-app-text break-words">{clock.name}</h2>
                        <div className="flex flex-wrap items-center gap-3">
                            <NarrativeClock clock={clock} theme={theme} size={72} famille={familleDeLHorloge} />
                            <span className="text-[14px] font-mono text-app-muted">{clock.filledSegments} / {clock.totalSegments}</span>
                        </div>
                    </Panneau>)}
                </div>
            )}
        </div>
    );
};
