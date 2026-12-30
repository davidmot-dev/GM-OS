import React, { useState } from 'react';
import SessionHeader from './components/SessionHeader';
import SessionViewRegistry from './components/SessionViewRegistry';
import OraclePanel from './components/OraclePanel';
import SessionSnapshotModal from './components/SessionSnapshotModal';
import RemoteNotificationCenter from './components/RemoteNotificationCenter';
import PanneauDesRessources from '../table/PanneauDesRessources';
import AlertesDeFranchissement from '../table/AlertesDeFranchissement';
import RappelsDesJauges from '../clock/components/RappelsDesJauges';
import { useSessionOSStore } from './useSessionOSStore';
import { useSessionStore } from '../../store/useSessionStore';
import { DEFAULT_SHEET_TEMPLATES } from '../../data/defaultSheetTemplates';
import { tousLesPilotes } from './store/tousLesPilotes';
import { ressourcesDeLaTable } from '../table/reservesDuGroupe';
import { gestesAvecLaChance } from '../dice/systemes/reservesDeWarhammer';

/**
 * SessionDashboard - Point d'entrée principal de l'OS de Session.
 * Architecture modulaire (Phase 8) utilisant le Registry Pattern pour les vues.
 */
const SessionDashboard: React.FC = () => {
    const {
        activeCampaignId,
        campaigns,
        customSheetTemplates,
        customGameDrivers,
        isHeaderHidden,
        currentView,
        setCurrentView
    } = useSessionOSStore();
    const setActiveModule = useSessionStore(s => s.setActiveModule);

    const [isOracleOpen, setIsOracleOpen] = useState(false);
    const [isSnapshotModalOpen, setIsSnapshotModalOpen] = useState(false);

    /**
     * La Forge a quitté Session OS pour son propre module.
     *
     * `currentView` est persisté : une disposition enregistrée avant ce
     * déplacement désigne encore `'forge'`, et sans ce réaiguillage elle
     * ouvrirait une vue qui n'existe plus. On y envoie donc au module, et on
     * repose la vue de session sur le cockpit — pour qu'un retour ici ne
     * rebondisse pas indéfiniment vers la Forge.
     */
    React.useEffect(() => {
        if (currentView !== 'forge') return;
        setCurrentView('cockpit');
        setActiveModule('forge');
    }, [currentView, setCurrentView, setActiveModule]);

    // Résolution contextuelle réactive (Phase 8 Logic)
    const { activeCampaign, activeDriver, activeTemplate } = React.useMemo(() => {
        const camp = campaigns.find(c => c.id === activeCampaignId);
        /*
          **Le personnalisé l'emporte, comme partout ailleurs.** La
          concaténation brute rendait l'inverse : `find` s'arrêtait sur le
          premier, donc sur le pilote de référence livré dans le code. David a
          un pilote `dune` à lui, exactement cet identifiant — le bandeau des
          réserves aurait affiché l'Impulsion de l'étalon pendant que le panneau
          de jet débitait la sienne. *Deux résolutions du même pilote qui ne
          donnent pas le même pilote sont indétectables par construction.*
        */
        const driver = tousLesPilotes(customGameDrivers).find(d => d.id === camp?.system);
        const template = [...DEFAULT_SHEET_TEMPLATES, ...customSheetTemplates].find(t => t.id === camp?.system);
        
        return { activeCampaign: camp, activeDriver: driver, activeTemplate: template };
    }, [activeCampaignId, campaigns, customGameDrivers, customSheetTemplates]);

    const driverNotebookUrl = activeDriver?.defaultNotebookUrl;
    const templateNotebookUrl = activeTemplate?.defaultNotebookUrl;

    // Warhammer (T7, 30/12/2026) : la Chance remonte à « Début de séance », sans que le pilote ait à le déclarer.
    const gestes = gestesAvecLaChance(activeDriver?.gestesDesHeros, activeDriver?.jet?.warhammer?.reserves);

    return (
        <div className={`flex-1 ${isHeaderHidden ? 'h-screen' : 'h-[calc(100vh-64px)]'} overflow-hidden flex flex-col bg-app-bg text-app-text font-display transition-all duration-500`}>
            {/* Header modulaire (Navigation & Utilitaires) */}
            {!isHeaderHidden && (
                <SessionHeader
                    isOracleOpen={isOracleOpen}
                    setIsOracleOpen={setIsOracleOpen}
                    setIsSnapshotModalOpen={setIsSnapshotModalOpen}
                />
            )}

            {/*
                Les réserves de la table — l'Impulsion des joueurs, la Menace du
                meneur. Bande permanente parce qu'elles changent à presque
                chaque test : une réserve qu'il faut aller chercher n'est pas
                tenue à jour, et une réserve fausse se lit comme une information.

                Elle n'apparaît que si le pilote en déclare — des réserves, ou des
                gestes sur les fiches (la fin de scène de Symbaroum, 2026-10-22).
                Un système qui n'a ni l'un ni l'autre garde son écran tel quel.
            */}
            {activeCampaignId && ((activeDriver?.ressourcesDeTable?.length ?? 0) > 0 || !!gestes) && (
                <PanneauDesRessources
                    campaignId={activeCampaignId}
                    ressources={ressourcesDeLaTable(activeDriver, activeCampaign)}
                    gestes={gestes}
                    rechargeDuGroupe={activeDriver?.ficheDeGroupe?.nouveauScenario}
                />
            )}
            {activeCampaignId && !!activeDriver?.franchissements?.length && (
                <AlertesDeFranchissement
                    campaignId={activeCampaignId}
                    franchissements={activeDriver.franchissements}
                    gabarit={activeTemplate}
                />
            )}
            {/* Les rappels des jauges de Clock-OS (lot 2, 11/11) : pour tous les jeux, sans condition du pilote. */}
            <RappelsDesJauges />

            {/* Registre de Vues (Contenu principal dynamique) */}
            <SessionViewRegistry />

            {/* Overlays & Panneaux persistants */}
            <OraclePanel 
                isOpen={isOracleOpen} 
                onClose={() => setIsOracleOpen(false)} 
                campaignNotebookUrl={activeCampaign?.notebookUrl}
                templateNotebookUrl={templateNotebookUrl}
                driverNotebookUrl={driverNotebookUrl}
            />

            {isSnapshotModalOpen && (
                <SessionSnapshotModal onClose={() => setIsSnapshotModalOpen(false)} />
            )}

            {/* Notifications Distantes (Tablet HUB Sync) */}
            <RemoteNotificationCenter />
        </div>
    );
};

export default SessionDashboard;
