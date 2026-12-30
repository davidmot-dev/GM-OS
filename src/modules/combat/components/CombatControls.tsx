import React, { useState } from 'react';
import { useCombatStore } from '../useCombatStore';
import { gmToast } from '../../../stores/useToastStore';
import { gmConfirm, gmPrompt } from '../../../stores/useModalStore';
import { 
    UserPlus, RefreshCw, Dices, Save, Play, Skull, Swords,
    
    ArrowDown01, ArrowUp10, Sparkles, Zap, Activity,
    MonitorPlay, MonitorOff
} from 'lucide-react';
import { gmCustom } from '../../../stores/useModalStore';
import { Select } from '../../../components/common/Select';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useTranslation } from 'react-i18next';
import { HealthInterpreter } from '../../session/logic/HealthInterpreter';
import PanneauDAlternance from './PanneauDAlternance';
import PanneauDuPaquetDAction from './PanneauDuPaquetDAction';
import PanneauDesPhases from './PanneauDesPhases';
import PanneauDesRangsDAction from './PanneauDesRangsDAction';
import PanneauDuCombatSpirituel from './PanneauDuCombatSpirituel';
import PanneauDuRoundDeDegenesis from './PanneauDuRoundDeDegenesis';
import LoisDuCosm from '../../session/components/LoisDuCosm';
import { FinDuRoundDeWarhammer } from './FinDuRoundDeWarhammer';
import { PreparationDInitiativeTraveller } from './PreparationDInitiativeTraveller';
import { useCosmsCourants } from '../../session/hooks/useCosmsCourants';
import { decrireLaSante } from '../logic/SanteDuCombattant';
import { calculateurDisponible } from '../logic/calculateurDeDegats';
import { useRegimeDInterface } from '../../session/hooks/useRegimeDInterface';
import { taille } from '../../session/logic/regimeDInterface';
import HorsDePortee from '../../session/components/HorsDePortee';
import { Separateur } from '../../../components/socle';

const CombatControls: React.FC = () => {
    /**
     * **Axe N, troisième temps.** Le combat est le premier des cinq modules
     * dédoublés — c'est celui qu'on regarde de loin, debout, en parlant.
     *
     * *Une seule implémentation, deux compositions* : rien n'est dupliqué ici,
     * seules la densité et la portée de main changent.
     */
    const regime = useRegimeDInterface();
    const {
        round,
        rollAutoInitiative,
        sortInitiative,
        nextTurn,
        addCombatant,
        clearCombatants,
        consignerLeCombat,
        syncCombatantHPToSession,
        propagateStatusToSession,
        isCombatProjected,
        setIsCombatProjected
    } = useCombatStore();

    const { t } = useTranslation(['modules', 'common']);

    const {
        activeCampaignId,
        selectedSessionId,
        addTimelineEvent,
        getActiveDriver
    } = useSessionOSStore();

    const activeDriver = getActiveDriver();
    const [diceMax, setDiceMax] = useState<number>(20);
    /**
     * **Les cartes d'initiative de Blade Runner** (B8, 2026-10-24, p. 65 et 67) :
     * l'embuscade ou l'attaque surprise réussie donne la carte 1 ; le combattant
     * dont c'est le tour peut échanger sa carte avec un autre qui n'a pas joué.
     * Alien tient ses propres cartes (`combat.alien`) : il garde son chemin.
     */
    const parCartes = !!activeDriver?.combat.initiativeCards && !activeDriver.combat.alien?.actions;
    const combattants = useCombatStore(s => s.combatants);
    const tourCourant = useCombatStore(s => s.currentTurnIdx);
    const echangerLInitiative = useCombatStore(s => s.echangerLInitiative);
    const [carteUn, setCarteUn] = useState('');
    const [echangeAvec, setEchangeAvec] = useState('');
    const actif = combattants[tourCourant];
    const tirees = combattants.some(c => c.init > 0);
    const partenaires = actif && actif.echangeAuRound !== round ? combattants.slice(tourCourant + 1) : [];

    /**
     * L'ordre d'action alterne-t-il entre les camps ?
     *
     * Si oui, tout le bloc d'initiative change de nature : rien ne se tire,
     * rien ne se trie, et c'est le meneur qui désigne.
     */
    const alternance = activeDriver?.combat.initiative?.mode === 'alternance'
        ? activeDriver.combat.initiative
        : null;
    /** Torg : une carte d'Action désigne le camp qui commence chaque round. */
    const parLePaquet = activeDriver?.combat.initiative?.mode === 'paquet';
    /** Rêve de Dragon : sept phases, l'initiative par arme (2026-10-24). */
    const parPhases = activeDriver?.combat.initiative?.mode === 'phases';
    /** RuneQuest : le rang d'action selon l'action déclarée (RQ-A4, 2026-11-03). */
    const parRangs = activeDriver?.combat.initiative?.mode === 'rangs-d-action';
    /** Degenesis : Égo à l'initiative, actions du round, défense active (DEG-A1, 2026-11-03). */
    const roundDegenesis = activeDriver?.combat.initiativeEnReserve?.mecanique === 'degenesis';
    const cosmsCourants = useCosmsCourants();

    const handleAddCombatant = () => {
        /*
          **Le champ part VIDE, et c'est un correctif — 2026-08-22.**

          Le deuxième argument de `gmPrompt` est la valeur par défaut du champ,
          pas son intitulé : on y posait le libellé du bouton. Valider sans
          rien taper créait donc un combattant nommé « Ajouter un Combattant »,
          que `name.trim()` laisse passer puisqu'il n'est pas vide.

          Ce n'est pas resté à l'écran. Le résumé de séance du 21/08 raconte
          « un allié, **Ajouter un Combattant**, est précipité hors de combat » :
          la faute traverse le journal, la chronique et le modèle, et ressort
          dans le récit que le meneur relira dans six mois.
        */
        gmPrompt(`${t('combat.card.rename_prompt', { name: '' })}`, '', (name) => {
            if (name.trim()) {
                /**
                 * **Pas de PV pour un système qui n'en a pas.** Ces dix points
                 * de vie étaient donnés à tout le monde, y compris aux jeux qui
                 * ne comptent pas comme ça — et une jauge inventée se lit
                 * comme une jauge vraie.
                 */
                const modeleDeSante = activeDriver?.combat?.defaultHealthType || 'hp';
                const pointsDeVie = modeleDeSante === 'hp' ? { hp: 10, hpMax: 10 } : {};

                addCombatant({
                    name: name.trim(),
                    init: 0,
                    ...pointsDeVie,
                    healthSystem: HealthInterpreter.createDefault(modeleDeSante, { cases: activeDriver?.combat?.casesDeSante }),
                    sheetData: (activeDriver?.ui_config?.gauges || []).reduce<Record<string, number>>((acc, g) => {
                        acc[g.fieldId] = 0;
                        return acc;
                    }, {}),
                    isPlayer: false,
                    faction: 'enemy',
                    statuses: []
                });
            }
        });
    };

    /**
     * Le pilote sait-il tirer l'initiative — **par une formule OU par cartes** ?
     *
     * **Le défaut que cette variable supprime, relevé le 2026-08-14.** Les deux
     * conditions — celle qui lance le jet et celle qui affiche le bouton — ne
     * testaient que `initiativeFormula`. Or **un jeu qui tire des cartes n'a pas
     * de formule** : Alien porte `initiativeFormula: ''` et dix cartes
     * numérotées. `initiativeCards` était pourtant passé au moteur, qui sait le
     * distribuer depuis toujours, et le libellé du bouton savait déjà dire
     * « cartes » — seule la porte d'entrée refusait tout le monde.
     *
     * *Un champ qu'aucun chemin ne peut atteindre est un champ mort qui a l'air
     * vivant.* Une seule variable pour les deux usages, pour qu'ils ne puissent
     * plus diverger.
     */
    const initiativeDuSysteme = !!activeDriver?.combat.initiativeFormula
        || (typeof activeDriver?.combat.initiativeCards === 'number'
            && activeDriver.combat.initiativeCards > 0);

    const handleAutoInitiative = () => {
        console.log("[CombatControls] Clicking Jet Système", { 
            formula: activeDriver?.combat.initiativeFormula,
            sort: activeDriver?.combat.initiativeSort,
            cards: activeDriver?.combat.initiativeCards 
        });
        
        if (initiativeDuSysteme) {
            rollAutoInitiative({
                formula: activeDriver!.combat.initiativeFormula,
                sortOrder: activeDriver!.combat.initiativeSort || 'desc',
                cards: activeDriver!.combat.initiativeCards,
                departages: activeDriver!.combat.departages,
                ...(parCartes && carteUn ? { carteUn } : {}),
                resolver: (stat, combatant) => {
                    const sessionStore = useSessionOSStore.getState();
                    const getStatValue = (data: Record<string, unknown>, statName: string) => {
                        const lowStat = statName.toLowerCase();
                        // 1. Check sheetData case-insensitively
                        const entry = Object.entries(data || {}).find(([k]) => k.toLowerCase() === lowStat);
                        if (entry !== undefined) return Number(entry[1]) || 0;
                        return undefined;
                    };
                    let val = 0;

                    if (combatant.isPlayer && combatant.sourcePlayerId) {
                        const char = sessionStore.players
                            .flatMap(p => p.characters)
                            .find(c => c.id === combatant.sourcePlayerId);
                        
                        if (char) {
                            const sheetVal = getStatValue(char.sheetData, stat);
                            if (sheetVal !== undefined) {
                                val = sheetVal;
                            } else {
                                // Fallback to standard fields
                                const lowStat = stat.toLowerCase();
                                if ((char as unknown as Record<string, unknown>)[lowStat] !== undefined) {
                                    val = Number((char as unknown as Record<string, unknown>)[lowStat]) || 0;
                                }
                            }
                        }
                    } else if (combatant.sourceEntityId) {
                        const entity = sessionStore.entities.find(e => e.id === combatant.sourceEntityId);
                        if (entity) {
                            const sheetVal = getStatValue(entity.sheetData || {}, stat);
                            if (sheetVal !== undefined) {
                                val = sheetVal;
                            } else {
                                // Fallback to standard fields
                                const lowStat = stat.toLowerCase();
                                if ((entity as unknown as Record<string, unknown>)[lowStat] !== undefined) {
                                    val = Number((entity as unknown as Record<string, unknown>)[lowStat]) || 0;
                                }
                            }
                        }
                    }
                    
                    if (Number.isNaN(val)) val = 0;
                    
                    console.log(`[CombatControls] Resolving "${stat}" for ${combatant.name} -> ${val} (Source: ${combatant.isPlayer ? 'PC' : 'NPC'})`);
                    return val;
                }
            });
        } else {
            console.log("[CombatControls] Fallback to standard dice roll", diceMax);
            rollAutoInitiative({ diceMax });
        }
    };

    const handleSaveCombat = () => {
        if (!activeCampaignId) {
            gmToast(t('combat.messages.no_campaign'), "error");
            return;
        }

        const combatants = useCombatStore.getState().combatants;
        if (combatants.length === 0) {
            gmToast(t('combat.messages.no_combatants'), "warning");
            return;
        }

        const dateStr = new Date().toLocaleDateString(navigator.language, { 
            day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
        });

        let content = t('combat.report.header', { date: dateStr });
        content += t('combat.report.round', { round });
        content += t('combat.report.participants');
        
        const players = combatants.filter(c => c.isPlayer);
        const enemies = combatants.filter(c => !c.isPlayer);

        if (players.length > 0) {
            content += t('combat.report.players_section');
            players.forEach(c => {
                const statusStr = c.statuses.length > 0 ? ` [${c.statuses.map(s => t(`combat.status.presets.${s.name.toLowerCase().replace(/\s/g, '_')}`, { defaultValue: s.name })).join(', ')}]` : '';
                content += t('combat.report.entry', { name: c.name, sante: decrireLaSante(c) ?? '—', statuses: statusStr });
            });
        }

        if (enemies.length > 0) {
            content += t('combat.report.enemies_section');
            enemies.forEach(c => {
                const statusStr = c.statuses.length > 0 ? ` [${c.statuses.map(s => t(`combat.status.presets.${s.name.toLowerCase().replace(/\s/g, '_')}`, { defaultValue: s.name })).join(', ')}]` : '';
                content += t('combat.report.entry', { name: c.name, sante: decrireLaSante(c) ?? '—', statuses: statusStr });
            });
        }

        addTimelineEvent({
            campaignId: activeCampaignId,
            sessionId: selectedSessionId || undefined,
            date: dateStr,
            title: t('combat.report.title', { round }),
            description: content,
            type: 'combat',
            involvedEntityIds: combatants.map(c => c.sourceEntityId || c.sourcePlayerId).filter(Boolean) as string[]
        });

        /*
          **« Fin de combat » raconte enfin le combat au journal.**

          Ce bouton n'écrivait qu'un événement de chronologie. Le récit du
          combat — le seul événement de combat de nature `chronique`, donc le
          seul que le résumé par IA reçoive — n'était produit que par
          `clearCombatants`, c'est-à-dire par le bouton rouge « Reset Combat »
          d'en dessous. Terminer un combat par le bouton qui dit « fin de
          combat » revenait à n'en jamais rien raconter.

          L'écriture est unique : vider le plateau ensuite ne redonne pas un
          second récit du même combat.
        */
        consignerLeCombat();

        // 🆕 Propagation of statuses (e.g. Mort) to Session OS entities
        propagateStatusToSession();
        // and final HP sync just in case
        syncCombatantHPToSession();

        gmToast(t('modules:combat.messages.exported'));
    };

    return (
        <aside className="w-80 bg-app-surface/40 border-l border-app-border/50 p-6 flex flex-col h-full overflow-y-auto custom-scrollbar">

            {/* Header */}
            <div className="flex items-center justify-between mb-2 border-b border-app-border/50 pb-2">
                <h2 className="text-xl font-display font-bold text-app-text uppercase tracking-widest">
                    {t('modules:combat.controls.title_full', { defaultValue: 'CONTRÔLES DE COMBAT' })}
                </h2>
                <button
                    onClick={() => setIsCombatProjected(!isCombatProjected)}
                    className={`p-2 rounded-lg transition-all duration-300 flex items-center gap-2 group ${
                        isCombatProjected 
                        ? 'bg-etat-succes/20 text-etat-succes border border-etat-succes/30 shadow-glow-emerald/20' 
                        : 'bg-etat-danger/10 text-etat-danger/50 border border-etat-danger/10 opacity-60 grayscale'
                    }`}
                    title={isCombatProjected ? t('modules:projection.deactivate') : t('modules:projection.activate')}
                >
                    {isCombatProjected ? <MonitorPlay size={18} /> : <MonitorOff size={18} />}
                    <span className="text-ui-10 font-black uppercase tracking-tighter">
                        {isCombatProjected ? 'ON' : 'OFF'}
                    </span>
                </button>
            </div>

            {/* Active Driver Indicator */}
            <div className="mb-6 flex flex-col gap-1">
                <span className="text-ui-10 text-app-text/30 font-black uppercase tracking-widest">{t('modules:combat.controls.active_system')}</span>
                <div className={`px-3 py-2 rounded-lg border flex items-center gap-2 group transition-all ${activeDriver ? 'bg-etat-alerte/10 border-etat-alerte/30 text-etat-alerte' : 'bg-app-bg/50 border-app-border/20 text-app-text/40'}`}>
                    <Sparkles size={14} className={activeDriver ? 'animate-pulse' : 'opacity-20'} />
                    <span className="text-xs font-black uppercase tracking-wider truncate">
                        {activeDriver?.name || t('modules:combat.controls.auto_init.standard_dice_os')}
                    </span>
                </div>
            </div>

            {/* Main Action: Next Turn */}
            <div className="bg-gm-crimson/10 border border-gm-crimson/30 p-4 rounded-xl mb-6 shadow-glow-crimson flex flex-col items-center">
                <div className="text-app-text/70 text-sm uppercase tracking-wider mb-2">
                    {t('modules:combat.controls.round')}{' '}
                    <span className={`text-app-text font-bold ml-1 ${taille(regime, 'chiffre')}`}>
                        {round.toString().padStart(2, '0')}
                    </span>
                </div>
                <button
                    onClick={nextTurn}
                    className={`w-full bg-gm-crimson hover:bg-gm-crimson/90 text-app-bg font-bold px-4 rounded-lg flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-glow-crimson group ${regime.aLaTable ? 'py-5' : 'py-3'}`}
                >
                    {/* Le geste le plus répété du module : c'est lui qui doit grossir en premier. */}
                    <span className={taille(regime, 'nom')}>{t('modules:combat.controls.next_turn')}</span>
                    <Play fill="currentColor" size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
            </div>

            {/* T6 (30/12/2026) : Warhammer — le Round écoulé, ses Avantages à perdre et ses États à jouer (p. 164, 167). */}
            {activeDriver?.jet?.warhammer && <FinDuRoundDeWarhammer />}

            {/* Intelligent Initiative Section */}
            <div className="flex flex-col gap-4 p-4 bg-app-surface/40 rounded-xl border border-app-border/50 backdrop-blur-md mb-6 shadow-lg">
                <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-accent" />
                        <h3 className="font-bold text-app-text/70 uppercase tracking-wider text-ui-10">{t('modules:combat.controls.auto_init.title')}</h3>
                    </div>
                </div>

                {/*
                    Quand le système alterne entre les camps, il n'y a rien à
                    lancer et rien à trier. Laisser le jet de secours en dessous
                    reviendrait à proposer une initiative au d20 à un jeu qui
                    n'en a pas — c'est le pis-aller qu'on vient de retirer.
                */}
                {/* Torg : les Lois du cosm courant, en rappel compact (2026-10-14). */}
                <LoisDuCosm cosms={cosmsCourants} compact />
                {/* TRV-A4 (27/11/2026) : Traveller — la Tactique de chaque camp et l'embuscade, avant le jet (p. 71). */}
                {activeDriver?.jet?.traveller && <PreparationDInitiativeTraveller />}
                {parPhases ? (
                    <PanneauDesPhases />
                ) : parRangs ? (
                    <PanneauDesRangsDAction />
                ) : roundDegenesis ? (
                    <PanneauDuRoundDeDegenesis />
                ) : parLePaquet ? (
                    <PanneauDuPaquetDAction />
                ) : alternance ? (
                    <PanneauDAlternance
                        descripteur={alternance}
                        campaignId={activeCampaignId ?? undefined}
                        ressourcesDeTable={activeDriver?.ressourcesDeTable}
                    />
                ) : (
                <>
                {parCartes && !tirees && combattants.length > 0 && (
                    <label className="flex items-center gap-2 text-ui-10 text-app-text/60" title="Embuscade ou attaque inattendue réussie : la carte 1 d'office ; les autres, son camp compris, tirent normalement (p. 65, 67)">
                        <span className="font-black uppercase tracking-widest">Surprise</span>
                        <select aria-label="Embuscade ou surprise : carte 1" value={carteUn} onChange={e => setCarteUn(e.target.value)}
                            className="flex-1 rounded-lg border border-app-border/40 bg-app-bg py-1 pl-2 pr-7 text-ui-10">
                            <option value="">Aucune</option>
                            {combattants.map(c => <option key={c.id} value={c.id}>Carte 1 à {c.name}</option>)}
                        </select>
                    </label>
                )}
                {initiativeDuSysteme && (
                    <button
                        onClick={handleAutoInitiative}
                        className="group relative overflow-hidden flex flex-col items-center justify-center py-4 px-6 bg-gradient-to-br from-gm-violet to-gm-violet/70 hover:from-gm-violet/90 hover:to-gm-violet/60 text-app-bg rounded-xl border border-gm-violet/30 shadow-lg shadow-gm-violet/20 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <div className="absolute inset-0 bg-fixe-blanc/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                        <div className="flex items-center gap-2 mb-1">
                            <Zap className="w-5 h-5 text-etat-alerte animate-pulse" />
                            <span className="font-black tracking-tighter text-lg uppercase">{t('modules:combat.controls.auto_init.system')}</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 text-ui-9 text-app-bg/80 font-medium opacity-90">
                            <span className="px-2 py-0.5 bg-app-bg/20 rounded-md backdrop-blur-sm border border-app-bg/10 tracking-widest uppercase">
                                {activeDriver.combat.initiativeCards 
                                    ? t('modules:combat.controls.auto_init.cards', { max: activeDriver.combat.initiativeCards }) 
                                    : t('modules:combat.controls.auto_init.formula', { formula: activeDriver.combat.initiativeFormula })}
                            </span>
                            <span className="opacity-60 italic uppercase tracking-tighter">
                                {activeDriver.combat.initiativeSort === 'asc' ? t('modules:combat.controls.auto_init.asc') : t('modules:combat.controls.auto_init.desc')}
                            </span>
                        </div>
                    </button>
                )}

                {parCartes && tirees && actif && (
                    <div data-echange-d-initiative className="flex flex-wrap items-center gap-2 text-ui-10 text-app-text/60"
                        title="Pendant son tour, avant toute action : l'autre prend la carte et agit aussitôt ; il ne peut pas l'échanger de nouveau avant le round suivant (p. 65)">
                        <span className="font-black uppercase tracking-widest">Échanger</span>
                        <span>la carte {actif.init} de {actif.name} avec</span>
                        <select aria-label="Échanger la carte avec" value={echangeAvec} onChange={e => setEchangeAvec(e.target.value)}
                            disabled={partenaires.length === 0}
                            className="rounded-lg border border-app-border/40 bg-app-bg py-1 pl-2 pr-7 text-ui-10">
                            <option value="">{partenaires.length ? '—' : actif.echangeAuRound === round ? 'pas ce round' : 'personne'}</option>
                            {partenaires.map(c => <option key={c.id} value={c.id}>{c.name} ({c.init})</option>)}
                        </select>
                        <button type="button" disabled={!echangeAvec}
                            onClick={() => {
                                const refus = echangerLInitiative(actif.id, echangeAvec);
                                setEchangeAvec('');
                                if (refus) gmToast(refus, 'warning');
                            }}
                            className="rounded-lg border border-accent/40 px-2 py-1 font-bold text-accent hover:bg-accent/10 disabled:opacity-40">
                            Échanger
                        </button>
                    </div>
                )}

                {/*
                    09/12/2026, Maléfices (« dans combat os ce n'est pas bien aligné ») : le dé
                    avait 100 px de largeur minimale et « Standard » ne rétrécissait pas ;
                    avec la police serif du jeu, le bouton débordait de la carte. Les deux
                    peuvent désormais rétrécir, et passent l'un sous l'autre s'ils ne
                    tiennent pas côte à côte.
                */}
                <div className="flex flex-wrap gap-2">
                    <Select
                        value={diceMax.toString()}
                        onChange={(value) => setDiceMax(Number(value))}
                        options={[4, 6, 8, 10, 12, 20, 100].map(d => ({
                            value: d.toString(),
                            label: `d${d}`,
                            icon: <Dices size={14} className="text-app-accent/60" />
                        }))}
                        className="flex-1 basis-24 min-w-0"
                        title={t('common:actions.select_dice')}
                    />
                    <button
                        onClick={() => rollAutoInitiative({ diceMax })}
                        className="bg-app-bg hover:bg-gm-crimson/20 border border-gm-crimson/50 text-gm-crimson px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors flex-[2] basis-28 min-w-0 text-xs font-bold uppercase tracking-tighter whitespace-nowrap"
                        title={t('modules:combat.controls.auto_init.standard_tooltip')}
                    >
                        <Dices size={14} />
                        <span>{t('modules:combat.controls.auto_init.standard')}</span>
                    </button>
                </div>
                </>
                )}
            </div>

            {/* RuneQuest, § 315 (04/12/2026) : le combat spirituel, résolu au RA 12, sous les rangs d'action. */}
            {activeDriver?.combat?.combatSpirituel && (
                <div className="mb-4">
                    <PanneauDuCombatSpirituel />
                </div>
            )}

            {/* Ornements visibles (2026-10-13, David) : l'initiative, puis la liste. */}
            <Separateur className="mb-4" />
            {/* List Management */}
            <div className="space-y-2 mb-6">
                <button
                    onClick={handleAddCombatant}
                    className="w-full bg-app-bg hover:bg-app-surface border border-app-border hover:border-app-border/80 text-app-text/80 hover:text-app-text px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                    <UserPlus size={18} />
                    <span>{t('modules:combat.controls.add_combatant')}</span>
                </button>

                {/*
                  **L'atelier des adversaires — 2026-09-03.** Il vit ici et non
                  dans Session-OS : on en a besoin quand le combat est déjà
                  ouvert et qu'il manque trois pillards. Le bouton d'ajout
                  manuel reste au-dessus — il sert encore à poser un nom sans
                  caractéristiques.
                */}
                {/*
                  **Les rencontres préparées — 2026-10-12.** En tête de la
                  liste : c'est le geste qui manquait à la première séance
                  jouée, où Combat-OS n'a pas servi faute de temps pour le
                  garnir.
                */}
                <button
                    onClick={() => gmCustom('rencontres')}
                    className="w-full bg-accent/10 hover:bg-accent/20 border border-accent/40 text-accent px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors font-bold"
                >
                    <Swords size={18} />
                    <span>Rencontres préparées</span>
                </button>

                <button
                    onClick={() => gmCustom('atelier-adversaires')}
                    className="w-full bg-app-bg hover:bg-app-surface border border-app-border hover:border-accent/40 text-app-text/80 hover:text-accent px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                    <Swords size={18} />
                    <span>Fabriquer des adversaires</span>
                </button>

                {/* Dune n'a pas de points de vie (§ 263, David : « masque pour Dune »). */}
                {calculateurDisponible(activeDriver) && <button
                    onClick={() => gmCustom('damage-calc')}
                    className="w-full bg-gm-crimson/10 hover:bg-gm-crimson/20 border border-gm-crimson/30 text-gm-crimson px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-glow-crimson/10 group"
                >
                    <Zap size={18} className="group-hover:animate-pulse" />
                    <span className="font-bold uppercase tracking-widest text-xs">{t('modules:combat.controls.damage_calc')}</span>
                </button>}

                <div className="grid grid-cols-2 gap-2 mt-2">
                    <button
                         onClick={() => sortInitiative(false)}
                        className="bg-app-bg hover:bg-app-surface border border-app-border text-app-text/80 hover:text-app-text p-2 rounded-lg flex items-center justify-center gap-1 transition-colors text-sm"
                        title={t('modules:combat.controls.sort_desc')}
                    >
                        <ArrowDown01 size={16} /> {t('common:actions.sort')}
                    </button>
                    <button
                        onClick={() => sortInitiative(true)}
                        className="bg-app-bg hover:bg-app-surface border border-app-border text-app-text/80 hover:text-app-text p-2 rounded-lg flex items-center justify-center gap-1 transition-colors text-sm"
                        title={t('modules:combat.controls.sort_asc')}
                    >
                        <ArrowUp10 size={16} /> {t('common:actions.sort')}
                    </button>
                </div>
            </div>

            {/* Sync & Advanced */}
            <div className="mt-auto space-y-4 pt-6 border-t border-app-border">
                <button
                     onClick={() => {
                        syncCombatantHPToSession();
                        gmToast(t('modules:combat.messages.hp_synced'));
                    }}
                    className="w-full bg-etat-succes/10 hover:bg-etat-succes/20 border border-etat-succes/30 text-etat-succes px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                    <RefreshCw size={18} />
                    <span>{t('modules:combat.controls.sync_hp')}</span>
                </button>

                 <button 
                    onClick={handleSaveCombat} 
                    className="w-full bg-app-bg hover:bg-app-surface/60 border border-app-border flex items-center justify-center gap-2 py-3 rounded-lg text-app-text/70 hover:text-app-text transition-all shadow-lg group" 
                    title={t('modules:combat.controls.end_combat')}
                >
                    <Save size={18} className="group-hover:scale-110 transition-transform" /> 
                    <span className="font-bold uppercase tracking-wider text-xs">{t('modules:combat.controls.end_combat')}</span>
                </button>

                {/*
                    **Axe N — ce qui est à portée de main.**

                    « Réinitialiser » efface tous les combattants, et il était
                    **voisin immédiat** de « Terminer le combat » et du bouton
                    qu'on presse à chaque tour. La confirmation ne suffisait pas :
                    elle empêche le dégât, pas l'interruption.
                */}
                <HorsDePortee regime={regime} libelle={t('modules:combat.controls.reset_combat')}>
                    <button
                        onClick={() => {
                            gmConfirm(t('modules:combat.messages.reset_confirm'), () => {
                                clearCombatants();
                            });
                        }}
                        className="w-full mt-4 bg-etat-danger/10 hover:bg-etat-danger/20 text-etat-danger py-2 border border-etat-danger/30 rounded-lg flex items-center justify-center gap-2 transition-colors"
                    >
                        <Skull size={16} />
                        <span>{t('modules:combat.controls.reset_combat')}</span>
                    </button>
                </HorsDePortee>
            </div>
        </aside>
    );
};

export default CombatControls;
