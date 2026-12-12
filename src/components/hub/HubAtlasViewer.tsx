import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Ruler } from 'lucide-react';
import type { AtlasMap } from '../../modules/session/store/types';
import type { TacticalConfig } from '../../types/drivers';
import { useSessionOSStore } from '../../modules/session/useSessionOSStore';
import { piloteDuPersonnage } from '../../modules/session/logic/piloteDuPersonnage';
import { echelleDeLAtlas, regleOfferte } from '../../modules/map/echelle/regleDeLaTablette';
import { Bouton } from '../socle';
import { HubLecture, InformationDeLecture } from './HubLecture';
import { HubRegleDeLAtlas } from './HubRegleDeLAtlas';

interface HubAtlasViewerProps {
    map: AtlasMap | null;
    onClose: () => void;
    /** Le personnage de cette tablette : la règle mesure dans son jeu (T19). */
    characterId?: string | null;
}

export const HubAtlasViewer: React.FC<HubAtlasViewerProps> = ({ map, onClose, characterId = null }) => {
    const { t } = useTranslation('modules');
    const players = useSessionOSStore(s => s.players);
    const campaigns = useSessionOSStore(s => s.campaigns);
    const customGameDrivers = useSessionOSStore(s => s.customGameDrivers);
    const [mesurer, setMesurer] = useState(false);

    /*
      **La règle de l'Atlas** (chantier des échelles, T19, C21) : offerte quand la carte a une
      échelle, mesurée dans le jeu du personnage de la tablette — pas dans celui de la
      campagne ouverte (`piloteDuPersonnage`, la règle de la fiche).
    */
    const personnage = useMemo(
        () => (characterId ? players.flatMap(p => p.characters).find(c => c.id === characterId) ?? null : null),
        [players, characterId],
    );
    const tactical = useMemo(
        () => (personnage ? (piloteDuPersonnage(personnage, campaigns, customGameDrivers)?.tactical as TacticalConfig | undefined) : undefined),
        [personnage, campaigns, customGameDrivers],
    );
    const echelle = echelleDeLAtlas(map);
    const offerte = !!map?.fileUrl && regleOfferte(echelle, tactical);

    if (!map) return null;

    const barre = offerte ? (
        <div className="flex flex-wrap items-center gap-3" data-barre-de-la-regle>
            <Bouton
                cibleTactile
                variante={mesurer ? 'accent' : 'neutre'}
                aria-pressed={mesurer}
                icone={<Ruler size={18} />}
                onClick={() => setMesurer(m => !m)}
            >
                {t('map.regle.tablette.mesurer')}
            </Bouton>
            {mesurer && <span className="text-[16px] text-app-text">{t('map.regle.tablette.consigne')}</span>}
            <span className="ml-auto text-[14px] text-app-muted">
                {personnage ? t('map.regle.tablette.selon', { nom: personnage.name }) : t('map.regle.tablette.selon_defaut')}
            </span>
        </div>
    ) : undefined;

    return <HubLecture titre={map.name} description={map.narrativeDescription || "Aucune description narrative n'a été saisie pour ce lieu."}
        image={map.fileUrl} onClose={onClose} fermeture="Fermer" remplacement={<Globe size={48} />}
        barre={barre}
        contenu={offerte && mesurer && echelle
            ? <HubRegleDeLAtlas image={map.fileUrl} titre={map.name} echelle={echelle} tactical={tactical} onFermer={() => setMesurer(false)} />
            : undefined}
        informations={<>
            <InformationDeLecture>Lieu Visité</InformationDeLecture><InformationDeLecture>{map.type.replace('-', ' ')}</InformationDeLecture>
        </>} />;
};
