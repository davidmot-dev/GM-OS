import React from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Sparkles, BookOpen } from 'lucide-react';
import { useSessionOSStore } from '../useSessionOSStore';
import { useSessionStore } from '../../../store/useSessionStore';
import { useBanniereDuJeu } from '../hooks/useBanniereDuJeu';

interface SessionHeaderProps {
    isOracleOpen: boolean;
    setIsOracleOpen: (open: boolean) => void;
    setIsSnapshotModalOpen: (open: boolean) => void;
}

const SessionHeader: React.FC<SessionHeaderProps> = ({
    isOracleOpen,
    setIsOracleOpen,
    setIsSnapshotModalOpen
}) => {
    const { t } = useTranslation();
    const { 
        currentView, 
        setCurrentView 
    } = useSessionOSStore();
    const { theme } = useSessionStore();
    const banniere = useBanniereDuJeu();

    const getTitle = () => {
        switch (currentView) {
            case 'cockpit': return t('modules:session.header.master_cockpit');
            case 'timeline-wiki': return t('modules:session.header.chronicles');
            case 'trame': return 'Trame narrative';
            // La Cabale de NOC, ou tout groupe qu'un pilote déclare (2026-10-13).
            case 'group-sheet': return 'Fiche du groupe';
            // RuneQuest, la fin de l'année (§ 320, lot 2, 05/12/2026).
            case 'temps-sacre': return 'Temps sacré';
            case 'templates': return t('modules:session.header.sheet_library');
            case 'template-editor': return t('modules:session.header.template_editor');
            case 'social-graph': return t('modules:session.header.social_nexus');
            case 'players': return t('modules:session.header.players');
            case 'session-prep': return t('modules:session.header.session_prep');
            case 'session-focus': return t('modules:session.header.session_focus');
            case 'rulebook': return t('modules:session.header.rules_label');
            default: return currentView.replace('-', ' ');
        }
    };

    return (
        <header className={`flex items-center justify-between h-16 px-6 z-50 border-b-0 relative transition-all duration-500 ${
            theme === 'medieval' ? 'bg-app-surface/90 border-b-2 border-app-border/40' : 'premium-glass'
        }`}>
            {/*
              **La bannière du jeu** (pilote, champ `banniere` — David, 2026-10-03) :
              recadrée sur sa bande centrale, sous un voile plus sombre à gauche et
              à droite, là où passent le titre et les boutons.
            */}
            {banniere && (
                <>
                    <div aria-hidden="true" data-banniere-du-jeu="" className="pointer-events-none absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url("${banniere}")` }} />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-app-bg/85 via-app-bg/25 to-app-bg/85" />
                </>
            )}
            <div className={`absolute inset-0 bg-gradient-to-r via-transparent pointer-events-none ${
                theme === 'medieval' ? 'from-accent/5 to-accent/5' : 'from-gm-cyan/5 to-gm-cyan/5'
            }`} />
            
            <div className="flex items-center gap-8 relative z-10">
                <div className={`flex items-center gap-3 ${theme === 'medieval' ? 'text-accent' : 'text-gm-gold'}`}>
                    <Users size={28} className={theme === 'medieval' ? 'opacity-80' : ''} />
                    <h1 className={`text-app-text text-lg tracking-[0.15em] uppercase ${
                        theme === 'medieval' ? 'font-display' : 'font-bold tracking-tight'
                    }`}>
                        {theme === 'medieval' ? t('modules:session.header.grimoire_label') : t('modules:session.header.session_label')} <span className="text-accent opacity-80">OS</span>
                        <span className={`ml-4 ${
                            theme === 'medieval' ? 'text-accent/40 font-display text-sm italic' : 'text-gm-gold font-light opacity-80'
                        }`}>
                            {getTitle()}
                        </span>
                    </h1>
                </div>
            </div>

            {/*
                La bascule des deux ateliers de la Forge vivait ici. Elle a suivi
                la Forge dans son module : voir `src/modules/forge/ForgeOS.tsx`.
            */}

            <div className="relative z-10 flex gap-3">
                {currentView !== 'cockpit' && (
                    <button
                        onClick={() => setCurrentView('cockpit')}
                        className={`flex items-center gap-2 px-4 py-1.5 text-sm transition-all shadow-lg border ${
                            theme === 'medieval' ? 'font-display tracking-wider rounded-md border-app-border/60 bg-app-surface/80' : 'font-bold rounded-lg border-app-border/50 bg-app-surface/50'
                        } text-app-text hover:bg-app-surface hover:text-accent`}
                    >
                        <Sparkles size={18} className="rotate-[-45deg]" />
                        {theme === 'medieval' ? t('modules:session.header.back_to_council') : t('modules:session.header.back_to_cockpit')}
                    </button>
                )}
                <button
                    onClick={() => setIsOracleOpen(!isOracleOpen)}
                    className={`flex items-center gap-2 px-4 py-1.5 text-sm transition-all border nav-item-glow ${
                        theme === 'medieval' ? 'font-display tracking-widest rounded-md' : 'font-bold rounded-lg'
                    } ${
                        isOracleOpen 
                            ? 'bg-accent text-app-on-accent border-accent shadow-glow-accent' 
                            : `bg-app-surface/50 text-accent border-accent/30 hover:bg-accent/10 hover:border-accent/50 hover:shadow-glow-accent/20`
                    }`}
                    title={t('modules:session.header.tooltip_oracle')}
                >
                    <Sparkles size={18} className={isOracleOpen ? 'animate-pulse' : ''} />
                    {t('modules:session.header.oracle')}
                </button>
                <button
                    onClick={() => {
                        setCurrentView('rulebook');
                    }}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all border ${
                        theme === 'medieval' 
                            ? 'bg-etat-alerte/20 text-etat-alerte border-etat-alerte/40 hover:bg-etat-alerte/30' 
                            : 'bg-etat-alerte/10 text-etat-alerte border-etat-alerte/20 hover:bg-etat-alerte/20'
                    }`}
                    title={t('modules:session.header.tooltip_rules')}
                >
                    <BookOpen size={18} />
                    {theme === 'medieval' ? t('modules:session.header.grimoire_label') : t('modules:session.header.rules_label')}
                </button>
                <button
                    onClick={() => setIsSnapshotModalOpen(true)}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all border ${
                        theme === 'medieval' 
                            ? 'bg-etat-succes/20 text-etat-succes border-etat-succes/40 hover:bg-etat-succes/30' 
                            : 'bg-etat-succes/10 text-etat-succes border-etat-succes/20 hover:bg-etat-succes/20'
                    }`}
                    title={t('modules:session.header.tooltip_snapshot')}
                >
                    <Sparkles size={18} />
                    {t('modules:session.header.snapshot')}
                </button>
            </div>
        </header>
    );
};

export default SessionHeader;
