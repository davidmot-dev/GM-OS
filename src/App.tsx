import { useState, useEffect, useRef, Suspense, lazy, useCallback } from 'react';
import { useHardwareStore } from './stores/useHardwareStore';
import { ouvrirLePupitre } from './components/settings/ouvrirLePupitre';
import { useSessionStore } from './store/useSessionStore';
import Shell from './components/Shell';
import { useModalStore } from './stores/useModalStore';
import SplashScreenSelector from './components/splash/SplashScreenSelector';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingOverlay from './components/common/LoadingOverlay';

// --- STORES (Safe for Web) ---
// Les stores propres au traitement des actions distantes sont désormais
// importés par les handlers, dans modules/remote/actions.
import { useMapStore } from './modules/map/useMapStore';
import { useCombatStore } from './modules/combat/useCombatStore';
import { useSessionOSStore } from './modules/session/useSessionOSStore';
import { useObsidianStore } from './modules/session/useObsidianStore';
import { useAIStore } from './stores/useAIStore';
import { useLightStore } from './modules/light/useLightStore';
import { BootstrapService } from './modules/system/logic/BootstrapService';
import { useDemarrageStore } from './modules/system/useDemarrageStore';
import { useHydration } from './hooks/useHydration';
import { useSemence } from './hooks/useSemence';
import { useHueAutoConnect } from './modules/light/hooks/useHueAutoConnect';
import { useBoutonsDeLUlanzi } from './modules/ulanzi/hooks/useBoutonsDeLUlanzi';
import { useMaterielDeTable } from './hooks/useMaterielDeTable';
import { useDisplayDetection } from './hooks/useDisplayDetection';
import { useRaccourcisDeNavigation } from './hooks/useRaccourcisDeNavigation';
import { useNexusSynchronizer } from './modules/remote/hooks/useNexusSynchronizer';
import { useHoteDesModules } from './modules/modulesDuJeu/useHoteDesModules';
import { useDiffusionDeLEcranDeTable } from './modules/ulanzi/useDiffusionDeLEcranDeTable';
import { crossWindowSync } from './services/CrossWindowEventService';
import { dispatchRemoteAction } from './modules/remote/actions';
import { useThemeDuJeu } from './theme/useThemeDuJeu';
import { isMainWindow } from './utils/windowRole';
import { useSuiviSanteVoyageur } from './modules/session/hooks/useSuiviSanteVoyageur';
import { useBlessuresQuiDurent } from './modules/combat/hooks/useBlessuresQuiDurent';
import { useHistoriqueDesFiches } from './modules/session/hooks/useHistoriqueDesFiches';
import { useSuiviOuvragesEtRepos } from './modules/session/hooks/useSuiviOuvragesEtRepos';
import { useImagesDesPaquets } from './modules/session/hooks/useImagesDesPaquets';
import type { SessionMessage } from './types/session.types';
import { filDuLecteur, lecteurDuRole } from '../electron/destinatairesDesMessages';

type RemoteAction = Parameters<typeof dispatchRemoteAction>[0];

// --- LAZY COMPONENTS (Critical for Remote Stability) ---
const RemoteControl = lazy(() => import('./modules/remote/RemoteControl'));
/* La Fire HD 8 en appareil de table (15/11/2026, § 256). */
const AppareilDeTable = lazy(() => import('./components/AppareilDeTable'));
const EcranDeTable = lazy(() => import('./components/EcranDeTable'));
/* Son accueil à trois rôles et le code du meneur (24/11/2026, § 256, T14). */
const AccueilDeLaTablette = lazy(() => import('./components/AccueilDeLaTablette'));
const SessionDashboard = lazy(() => import('./modules/session/SessionDashboard'));
const ForgeOS = lazy(() => import('./modules/forge/ForgeOS'));
const DiceBoard = lazy(() => import('./modules/dice/DiceBoard'));
const MusicDashboard = lazy(() => import('./modules/music/MusicDashboard'));
const CombatDashboard = lazy(() => import('./modules/combat/CombatDashboard'));
const NPCDashboard = lazy(() => import('./modules/npc/NPCDashboard'));
const MapDashboard = lazy(() => import('./modules/map/MapDashboard'));
const ClockDashboard = lazy(() => import('./modules/clock/ClockDashboard'));
const AmbientDashboard = lazy(() => import('./modules/ambient/AmbientDashboard'));
const TableDashboard = lazy(() => import('./modules/tables/TableDashboard'));
const WebDashboard = lazy(() => import('./modules/web/WebDashboard'));
const ImageDashboard = lazy(() => import('./modules/image/ImageDashboard'));
const SoundDashboard = lazy(() => import('./modules/sound/SoundDashboard'));
const LightDashboard = lazy(() => import('./modules/light/LightDashboard'));
const WhiteboardDashboard = lazy(() => import('./modules/whiteboard/WhiteboardDashboard'));
const DebugDashboard = lazy(() => import('./modules/debug/DebugDashboard'));
const AideDashboard = lazy(() => import('./modules/aide/AideDashboard'));
const VoiceDashboard = lazy(() => import('./modules/voice/VoiceDashboard'));
const ProjectorView = lazy(() => import('./modules/image/components/ProjectorView'));
const PlayerHub = lazy(() => import('./components/PlayerHub'));
const TabletHub = lazy(() => import('./components/TabletHub'));
const ObsidianPanel = lazy(() => import('./modules/session/components/ObsidianPanel'));
const JournalDashboard = lazy(() => import('./modules/journal/JournalDashboard'));
const FavoriteDashboard = lazy(() => import('./modules/favorite/components/FavoriteDashboard').then(m => ({ default: m.FavoriteDashboard })));

// --- SHARED COMPONENTS ---
const ModalProvider = lazy(() => import('./components/ModalProvider'));
const ToastProvider = lazy(() => import('./components/ToastProvider'));
const AudioRouter = lazy(() => import('./modules/music/components/AudioRouter'));
const MediaBrowser = lazy(() => import('./components/MediaBrowser').then(m => ({ default: m.MediaBrowser })));
const GlobalKeybinds = lazy(() => import('./components/GlobalKeybinds').then(m => ({ default: m.GlobalKeybinds })));
const SpotlightSearch = lazy(() => import('./components/SpotlightSearch').then(m => ({ default: m.SpotlightSearch })));
const EcranDeLaSceneEnCours = lazy(() => import('./modules/session/components/EcranDeLaSceneEnCours'));
const MessageAlertOverlay = lazy(() => import('./modules/session/components/MessageAlertOverlay').then(m => ({ default: m.MessageAlertOverlay })));
const BrainstormOverlay = lazy(() => import('./modules/forge/rules/components/BrainstormOverlay').then(m => ({ default: m.BrainstormOverlay })));

const PlaceholderModule = ({ name }: { name: string }) => (
  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
    <div className="w-16 h-16 rounded-full bg-app-surface-2 flex items-center justify-center animate-pulse">
      <div className="w-8 h-8 rounded-full bg-app-text/10" />
    </div>
    <h2 className="text-3xl font-bold tracking-tight">Module {name}</h2>
  </div>
);

function App() {
  const { activeModule, theme } = useSessionStore();
  /*
    ⛔ **Cette ligne s'abonnait au magasin ENTIER pour lire un seul champ.**

    `useSessionOSStore()` sans sélecteur rend l'état complet, et
    `useSyncExternalStore` compare l'identité de l'objet : comme `set()` en
    fabrique toujours un neuf, **`App` se re-rendait à chaque changement de la
    session, quel qu'il soit** — et `App` est la racine, donc tout l'arbre avec.

    Mesuré le 2026-09-18 par `e2e/profilageDesRendus.spec.ts`, sur la base
    réelle : **79 composants re-rendus et 2,24 ms** pour une clé que rien ne
    lit. Le coût ne venait pas du volume de données — il était le même sur la
    campagne témoin — *il venait de la racine.*
  */
  const activeCampaignId = useSessionOSStore(s => s.activeCampaignId);
  const { isMediaHubOpen, closeMediaHub } = useModalStore();
  const { syncWithKeychain: syncAIKeys } = useAIStore();
  const { syncWithKeychain: syncHueKeys } = useLightStore();
  const [showSplash, setShowSplash] = useState(true);

  const searchParams = new URLSearchParams(window.location.search);
  const isProjector = searchParams.get('window') === 'projector';
  const isHub = searchParams.get('window') === 'hub';
  const isTablet = searchParams.get('window') === 'tablet';

  // Workspace Sync v3: Modularized via useNexusSynchronizer
  // Même définition que celle qui gouverne la persistance (utils/windowRole) :
  // la fenêtre MJ est la seule à posséder les données de campagne.
  const isMainPC = isMainWindow();
  // L'interface prend les couleurs du jeu de la campagne ouverte, s'il en a.
  useThemeDuJeu();

  const isHydrated = useHydration();
  const isSystemReady = useSessionStore(state => state.isSystemReady);
  
  // Nexus Sync Engine Integration
  const { handleSync } = useNexusSynchronizer(isMainPC);

  // Le système est "prêt" si hydraté et (si Main PC) si le bootstrap est fini
  const isAppReady = isHydrated && (isMainPC ? isSystemReady : true);
  useHoteDesModules(isMainPC && isAppReady);
  // L'écran de table de la Fire (15/11/2026, § 256) : le poste compose, la tablette affiche.
  useDiffusionDeLEcranDeTable(isMainPC && isAppReady);
  useSuiviSanteVoyageur(isMainPC && isAppReady);
  // RuneQuest (05/12/2026, § 317) : hémorragies et PV perdus au double, round après round.
  useBlessuresQuiDurent(isMainPC && isAppReady);
  // H1 (2026-10-22) : chaque modification de fiche s'inscrit au journal, avec son origine.
  useHistoriqueDesFiches(isMainPC && isAppReady);
  useSuiviOuvragesEtRepos(isMainPC && isAppReady);
  // Deck-OS (28/12/2026, § 381) : les images disparues d'un paquet importé reviennent de la copie.
  useImagesDesPaquets(isMainPC && isAppReady);
  /* De quoi peupler l'écran d'attente — voir la garde plus bas. */
  const etapeDeDemarrage = useDemarrageStore(state => state.etapeEnCours);
  const etapesRendues = useDemarrageStore(state => state.rendus);

  useDisplayDetection(isMainPC);

  /*
    **`Ctrl+1` à `Ctrl+9` ouvrent un module** — demandé par David le 2026-08-30.
    Fenêtre du MJ seulement : les autres n'ont pas de barre latérale, et un
    raccourci de navigation y donnerait à un joueur prise sur ce qu'on montre.
  */
  useRaccourcisDeNavigation(isMainPC);
  /* Instance de répétition : ne fait rien sans `GMOS_SEMENCE`, et jamais sur une
     base qui porte déjà des campagnes. Voir `useSemence`. */
  useSemence(isMainPC, isHydrated);
  
  // --- AUTO-CONNECT HUE BRIDGES (GM SEULEMENT) ---
  useHueAutoConnect(isMainPC);

  /* Une enceinte branchée en pleine séance doit être reconnue sans redémarrer. */
  useMaterielDeTable(isMainPC);
  
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (isMainPC && isHydrated) {
      syncAIKeys();
      syncHueKeys();
    }
  }, [isMainPC, isHydrated, syncAIKeys, syncHueKeys]);

  // --- BOOTSTRAP DU SYSTÈME (GM SEULEMENT) ---
  useEffect(() => {
    if (isMainPC && isHydrated && !isSystemReady) {
      BootstrapService.bootstrap();
    }
  }, [isMainPC, isHydrated, isSystemReady]);

  /*
    **Le pupitre de l'écran du bas, au lancement — s'il a été demandé.**
    (2026-09-25) Une fois le système prêt, et une seule fois : le double effet
    du mode strict l'ouvrirait deux fois. Un refus — pas d'écran sous GM-OS —
    se dit par un bandeau, jamais par un silence.
  */
  const pupitreTente = useRef(false);
  useEffect(() => {
    if (!isMainPC || !isSystemReady || pupitreTente.current) return;
    pupitreTente.current = true;
    if (useHardwareStore.getState().pupitreAuLancement) void ouvrirLePupitre();
  }, [isMainPC, isSystemReady]);

  /*
    **Le coffre du Nexus Wiki se rebranche à chaque lancement.**

    L'index de l'Oracle vit en mémoire dans le process principal : il repart
    vide au démarrage. Sans ce rappel, le meneur aurait branché son coffre une
    fois, et l'aurait cru branché tous les jours suivants — la préférence est
    persistée, l'écran dirait « actif », et l'Oracle répondrait sans les notes.
    *Le mensonge d'écran est le mode d'échec que ce chemin a déjà payé.*

    Fenêtre du MJ seulement : c'est la seule qui parle au process principal.
  */
  useEffect(() => {
    if (isMainPC && isHydrated) {
      void useObsidianStore.getState().appliquerLeCoffreAuDemarrage();
    }
  }, [isMainPC, isHydrated]);

  // --- CROSS-WINDOW SYNC (relais du process principal ; BroadcastChannel hors Electron) ---
  useEffect(() => {
    if (isHydrated) {
      crossWindowSync.init(isMainPC);
      if (isHub || isTablet || isProjector) {
        crossWindowSync.notifyReady();
      }
    }
  }, [isHydrated, isMainPC, isHub, isTablet, isProjector]);

  // --- MESSAGING BRIDGE (GM SIDE) ---
  useEffect(() => {
    if (!isMainPC) return;

    // Acheminé, jamais diffusé : un message privé ne part qu'à ses lecteurs
    // (electron/destinatairesDesMessages.ts, 2026-10-12).
    const handleSendMessage = (e: Event) => {
      const customEvent = e as CustomEvent<SessionMessage>;
      window.appBridge?.remote?.acheminerUnMessage?.(customEvent.detail);
    };

    window.addEventListener('session:send-message', handleSendMessage);
    return () => window.removeEventListener('session:send-message', handleSendMessage);
  }, [isMainPC]);

  const handleAction = useCallback((data: RemoteAction) => {
    dispatchRemoteAction(data, { activeCampaignId, sync: handleSync });
  }, [activeCampaignId, handleSync]);

  /*
    **Les trois boutons physiques de l'afficheur**, relayes par Home Assistant.
    Ils passent par `handleAction` comme une tablette : un bouton ne peut rien
    faire que la telecommande du meneur ne puisse deja faire.
  */
  useBoutonsDeLUlanzi(isMainPC, handleAction);


  // Handle Remote Sync and Actions (Only on Main PC Window)
  useEffect(() => {
    const bridge = window.appBridge;
    if (!bridge?.remote || !isMainPC) return;

    // Synchroniser automatiquement la carte si le Combat-OS change (pour l'invisibilité des jetons liés)
    const unsubscribeCombat = useCombatStore.subscribe((state, prevState) => {
      if (state.combatants !== prevState.combatants) {
        useMapStore.getState().syncToPlayers();
      }
    });

    /*
      ⛔ **Ces deux abonnements n'etaient jamais retires.** Ils passaient par le
      pont generique, dont le `off` etait inerte — et le nettoyage de cet effet
      ne les mentionnait meme pas. L'effet depend de `handleSync` et
      `handleAction` : chaque changement d'identite ajoutait deux ecouteurs de
      plus dans la fenetre du meneur.
    */
    const retirerDemandeDeSync = bridge.remote.onRequestSync?.(() => {
        handleSync(true);
    });

    /*
      **Le fil d'une tablette qui (re)vient** (2026-10-12, M3) : les siens
      seulement, de la campagne active. Le meneur fait foi.
    */
    const retirerDemandeDuFil = bridge.remote.onDemandeDuFil?.((demande) => {
        const d = demande as { deviceId?: unknown; role?: unknown; characterId?: unknown } | null;
        if (!d || typeof d.deviceId !== 'string') return;
        const { messages, activeCampaignId } = useSessionOSStore.getState();
        const lecteur = lecteurDuRole(
            typeof d.role === 'string' ? d.role : undefined,
            typeof d.characterId === 'string' ? d.characterId : undefined,
        );
        bridge.remote.rendreLeFil?.(d.deviceId, filDuLecteur(messages, activeCampaignId, lecteur));
    });

    const retirerListeDesClients = bridge.remote.onSyncClients?.((liste) => {
        const clients = liste as import('./types/shared').ClientContext[];
        if (!clients || !Array.isArray(clients)) return;
        const locks: Record<string, string> = {};
        clients.forEach(c => {
            if ((c.status === 'active' || c.status === 'ghost') && c.characterId) {
                locks[c.characterId] = c.deviceId;
            }
        });
        useSessionOSStore.getState().setCharacterLocks(locks);
    });
    
    bridge.remote.removeActions();
    const cleanupAction = bridge.remote.onAction(handleAction);

    return () => {
      cleanupAction();
      retirerDemandeDeSync?.();
      retirerDemandeDuFil?.();
      retirerListeDesClients?.();
      unsubscribeCombat();
      console.log('[App] Remote action listeners removed.');
    };
  }, [handleSync, isMainPC, handleAction]);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <ErrorBoundary moduleName="Dashboard"><SessionDashboard /></ErrorBoundary>;
      case 'dice': return <ErrorBoundary moduleName="Dice OS"><DiceBoard /></ErrorBoundary>;
      case 'music': return <ErrorBoundary moduleName="Music OS"><MusicDashboard /></ErrorBoundary>;
      case 'combat': return <ErrorBoundary moduleName="Combat OS"><CombatDashboard /></ErrorBoundary>;
      case 'map': return <ErrorBoundary moduleName="Map OS"><MapDashboard /></ErrorBoundary>;
      case 'npc': return <ErrorBoundary moduleName="NPC OS"><NPCDashboard /></ErrorBoundary>;
      case 'clock': return <ErrorBoundary moduleName="Clock OS"><ClockDashboard /></ErrorBoundary>;
      case 'ambient': return <ErrorBoundary moduleName="Ambient OS"><AmbientDashboard /></ErrorBoundary>;
      case 'table': return <ErrorBoundary moduleName="Table OS"><TableDashboard /></ErrorBoundary>;
      case 'web': return <ErrorBoundary moduleName="Web OS"><WebDashboard /></ErrorBoundary>;
      case 'image': return <ErrorBoundary moduleName="Image OS"><ImageDashboard /></ErrorBoundary>;
      case 'sound': return <ErrorBoundary moduleName="Sound OS"><SoundDashboard /></ErrorBoundary>;
      case 'light': return <ErrorBoundary moduleName="Light OS"><LightDashboard /></ErrorBoundary>;
      case 'favorite': return <ErrorBoundary moduleName="Favorite OS"><FavoriteDashboard /></ErrorBoundary>;
      case 'whiteboard': return <ErrorBoundary moduleName="Whiteboard OS"><WhiteboardDashboard /></ErrorBoundary>;
      case 'debug': return <ErrorBoundary moduleName="Debug OS"><DebugDashboard /></ErrorBoundary>;
      case 'aide': return <ErrorBoundary moduleName="Aide"><AideDashboard /></ErrorBoundary>;
      case 'voice': return <ErrorBoundary moduleName="Voice OS"><VoiceDashboard /></ErrorBoundary>;
      case 'obsidian': return <ErrorBoundary moduleName="Obsidian Panel"><ObsidianPanel /></ErrorBoundary>;
      case 'journal': return <ErrorBoundary moduleName="Journal OS"><JournalDashboard /></ErrorBoundary>;
      case 'forge': return <ErrorBoundary moduleName="Forge OS"><ForgeOS /></ErrorBoundary>;
      default: return <PlaceholderModule name={activeModule} />;
    }
  };

  const pathname = window.location.pathname.toLowerCase();
  const isProjectorView = searchParams.get('window') === 'projector' || pathname.includes('/projector');
  const isHubView = searchParams.get('window') === 'hub' || pathname.includes('/player-hub');
  const isTabletView = searchParams.get('window') === 'tablet' || pathname.includes('/tablet-hub');
  const isRemoteView = searchParams.get('window') === 'remote' || pathname.includes('/remote');
  const isAppareilDeTableView = searchParams.get('window') === 'appareil-de-table';
  const isEcranDeTableView = searchParams.get('window') === 'ecran-de-table';
  const isAccueilDeLaTabletteView = searchParams.get('window') === 'accueil-tablette';

  /*
    ⛔ **L'ÉCRAN BLOQUÉ DU 2026-09-12, ET IL NE DISAIT QUE TROIS MOTS.**

    C'est ce voile-ci — ni le splash, ni `LoadingOverlay` — qui pouvait rester
    à l'écran pour toujours : `bootstrap()` attendait ses étapes sans borne, et
    son `catch` laissait `isSystemReady` à `false` délibérément. Le blocage est
    refermé dans `etapesDuDemarrage.ts`, mais un démarrage **lent** existe
    encore, et un meneur devant un écran noir a le droit de savoir ce qu'on
    attend. *Un écran qui ne dit ni ce qu'il attend ni pourquoi il a renoncé ne
    se diagnostique pas après coup — c'est ce qui a coûté la journée du 12/09.*
  */
  if (!isAppReady) {
    const manquees = etapesRendues.filter(e => e.etat !== 'faite');

    return <div className="h-screen w-screen bg-app-bg flex flex-col items-center justify-center gap-2">
      <div className="text-gm-cyan font-mono animate-pulse">GM-OS BOOTING...</div>

      {etapeDeDemarrage && (
        <div className="text-gm-cyan font-mono text-ui-11">{etapeDeDemarrage}…</div>
      )}

      {/* Une étape manquée se dit ici AUSSI : au moment où elle manque, le
          meneur regarde cet écran et pas encore ses notifications. */}
      {manquees.map(etape => (
        <div key={etape.nom} className="text-etat-alerte font-mono text-ui-11">
          ⚠ {etape.nom} — {etape.motif ?? etape.etat}
        </div>
      ))}
    </div>;
  }

  return (
    <Suspense fallback={<div className="h-screen w-screen bg-app-bg" />}>
      {isRemoteView ? (
        <ErrorBoundary moduleName="Remote Control"><RemoteControl /></ErrorBoundary>
      ) : isAppareilDeTableView ? (
        <ErrorBoundary moduleName="Appareil de table"><AppareilDeTable /></ErrorBoundary>
      ) : isEcranDeTableView ? (
        <ErrorBoundary moduleName="Écran de table"><EcranDeTable /></ErrorBoundary>
      ) : isAccueilDeLaTabletteView ? (
        <ErrorBoundary moduleName="Accueil de la tablette"><AccueilDeLaTablette /></ErrorBoundary>
      ) : isProjectorView ? (
        <ErrorBoundary moduleName="Projector View"><ProjectorView /></ErrorBoundary>
      ) : isHubView ? (
        <ErrorBoundary moduleName="Player Hub"><PlayerHub /></ErrorBoundary>
      ) : isTabletView ? (
        <ErrorBoundary moduleName="Tablet Hub"><TabletHub /></ErrorBoundary>
      ) : (
        <>
          <GlobalKeybinds />
          <SpotlightSearch />
          <ModalProvider />
          <ToastProvider />
          <AudioRouter />
          <MediaBrowser isOpen={isMediaHubOpen} onClose={closeMediaHub} onSelect={() => {}} />
          <LoadingOverlay />
          {showSplash && <SplashScreenSelector onComplete={() => setShowSplash(false)} />}
          
          <Suspense fallback={null}>
            <MessageAlertOverlay />
            {/* L'écran « Scène en cours » (2026-10-12) : s'ouvre seul quand une
                scène commence, Échap le ferme, Ctrl+E le rouvre. */}
            <EcranDeLaSceneEnCours />
            <BrainstormOverlay />
          </Suspense>
          
          <Shell>{renderModule()}</Shell>
        </>
      )}
    </Suspense>
  );
}

export default App;
