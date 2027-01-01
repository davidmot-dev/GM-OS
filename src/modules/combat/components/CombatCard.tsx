import React, { useState } from 'react';
import { useCombatStore, type Combatant } from '../useCombatStore';
import { X, Shield, PlusCircle, Edit2, Brain, Crosshair, Sparkles, Loader2, Zap, User, Swords, ShieldCheck, Users, ScrollText } from 'lucide-react';
import { ResolvedImage } from '../../../components/ResolvedImage';
import { Select } from '../../../components/common/Select';
import { gmPrompt, gmCustom } from '../../../stores/useModalStore';
import { useSessionOSStore, type Entity } from '../../session/useSessionOSStore';
import { HealthManager } from '../../session/components/health/HealthManager';
import { DoseDeRadiations } from './DoseDeRadiations';
import { RessourcesDeTraveller } from './RessourcesDeTraveller';
import { SanteDePendragon } from './SanteDePendragon';
import { AvantageDeWarhammer } from './AvantageDeWarhammer';
import { ETATS_DE_WARHAMMER, etatsPortes } from '../../dice/systemes/etatsDeWarhammer';
import { DestrierDePendragon } from './DestrierDePendragon';
import { estHorsDeCombat, santeAffichee, maximumAffiche, maximumDeLaJauge, champDeSantePrincipale, santeDesAtteintes } from '../logic/SanteDuCombattant';
import type { HealthSystem } from '../../session/useSessionOSStore';
import { Bouton, Icone } from '../../../components/socle';
import { useRegimeDInterface } from '../../session/hooks/useRegimeDInterface';
import { useTacticalAIStore } from '../../tactical-ai/useTacticalAIStore';
import { aiService } from '../../ai/AIService';
import { DEFAULT_SHEET_TEMPLATES } from '../../../data/defaultSheetTemplates';
import { ficheDuCombattant } from '../logic/ficheDuCombattant';
import { ecrireLaFicheDuCombattant } from '../ficheDesCombattants';
import ActionsApprouvees from './ActionsApprouvees';
import HorsJeuDuCombattant from './HorsJeuDuCombattant';
import ProtectionDuCombattant from './ProtectionDuCombattant';
import CoupsLocalisesDuCombattant from './CoupsLocalisesDuCombattant';
import BlessuresDuCombattant from './BlessuresDuCombattant';
import PossessionDuCombattant from './PossessionDuCombattant';
import SanteAlien from '../../session/components/fields/SanteAlien';
import ActionsAlien from './ActionsAlien';
import { lireLeCombatAlien } from '../../dice/systemes/combatAlien';
import { refusDeRecuperationAlien } from '../../dice/systemes/survieAlien';
import { projeterSanteXeno } from '../../dice/systemes/xenomorphesAlien';
import { gmToast } from '../../../stores/useToastStore';
import StressSubi from '../../session/components/fields/StressSubi';
import { DiceEngine } from '../../dice/DiceEngine';
import { deCourant, ecrireLeDe } from '../../dice/ressourcesDUsure';
import { useDiceStore } from '../../../stores/useDiceStore';
import HordeDuCombattant from './HordeDuCombattant';
import SbiresDuVilain from './SbiresDuVilain';
import SuitesDeTorg from './SuitesDeTorg';
import { caseDeTorg } from '../../dice/systemes/torgPersonnage';
import { useTranslation } from 'react-i18next';
import { estUneFicheDeVoyageur } from '../../session/logic/ficheDeVoyageur';
import { etatDuPhysique, physiqueActuel } from '../../dice/systemes/potentielGarde';
import { DefaiteDune } from './ConflitDune';
import DommagesDeltaGreen from './DommagesDeltaGreen';
import { calculateurDisponible, ciblesDuCalculateur, majDeLaConsole } from '../logic/calculateurDeDegats';
import { attaqueSurLaCarte, jeuDuCombat } from '../logic/jetDuCombattant';
import { armureDeLAdversaire } from '../logic/attaqueDeLAdversaire';
import { IconeDuChamp } from '../../../components/socle/IconeDuChamp';
import { iconeDuChampDuGabarit } from '../../../theme/iconesDesChamps';

const PRESET_STATUSES = [
    { name: 'poison', icon: '🤢', duration: 3 },
    { name: 'fire', icon: '🔥', duration: 3 },
    { name: 'stunned', icon: '💫', duration: 1 },
    { name: 'prone', icon: '⏬', duration: 0 },
    { name: 'bleeding', icon: '🩸', duration: 3 },
    { name: 'exhausted', icon: '🔋', duration: 5 },
    { name: 'blinded', icon: '🕶️', duration: 2 },
    { name: 'frightened', icon: '😱', duration: 2 },
    { name: 'confused', icon: '🌀', duration: 2 },
    { name: 'charmed', icon: '💖', duration: 5 },
    { name: 'grappled', icon: '⚓', duration: 0 },
    { name: 'restrained', icon: '🕸️', duration: 0 },
    { name: 'hidden', icon: '👤', duration: 0 },
    { name: 'blessed', icon: '✨', duration: 10 },
    { name: 'cursed', icon: '💀', duration: 10 },
    { name: 'cold', icon: '❄️', duration: 3 },
    { name: 'invisible', icon: '👻', duration: 10 },
    { name: 'concentration', icon: '🧠', duration: 0 },
    { name: 'heal', icon: '🩹', duration: 1 },
    { name: 'lightning', icon: '⚡', duration: 1 },
    { name: 'dead', icon: '💀', duration: 0 },
];

/**
 * À Warhammer, les douze États du livre (T6, 30/12/2026), sans durée : ils partent par un Test, pas au
 * bout de N tours. « Caché » et « Mort » restent : l'un cache aux joueurs, l'autre marque un décès.
 */
const STATUTS_DE_WARHAMMER = [
    ...ETATS_DE_WARHAMMER.map(e => ({ name: e.nom, icon: e.icone, duration: 0 })),
    ...PRESET_STATUSES.filter(s => s.name === 'hidden' || s.name === 'dead'),
];

interface CombatCardProps {
    combatant: Combatant;
    isActive: boolean;
}

const CombatCard: React.FC<CombatCardProps> = ({ combatant, isActive }) => {
    const { 
        updateCombatant, 
        removeCombatant, 
        combatants,
        setTarget,
        setInitiative, // Kept setInitiative as it's used for the initiative input
        addStatus, // Kept addStatus as it's used for adding statuses
        removeStatus // Kept removeStatus as it's used for removing statuses
    } = useCombatStore();

    const { t } = useTranslation(['modules', 'common']);
    const regime = useRegimeDInterface();

    const { entities, players, customSheetTemplates } = useSessionOSStore();
    
    // Source data for dynamic stats
    const sourceCharacter = combatant.isPlayer 
        ? players.flatMap(p => p.characters).find(c => c.id === combatant.sourcePlayerId)
        : (entities as Entity[]).find(e => e.id === combatant.sourceEntityId);
    
    // Fetch template to know the max values for fields if possible
    const allTemplates = [...DEFAULT_SHEET_TEMPLATES, ...(customSheetTemplates || [])];
    /*
      **Une seule porte vers la fiche d'un combattant** — voir
      `logic/ficheDuCombattant.ts`. Les deux voies d'affichage de cette carte
      lisaient la fiche differemment : celle des jauges avait son repli vers
      `combatant.sheetData`, celle de `statsToTrack` non. Les adversaires de la
      Fabrique, qui n'ont pas de fiche en campagne, y affichaient donc des
      ZEROS — et un zero se lit comme une valeur, jamais comme une absence de
      lecteur.
    */
    const ficheLue = ficheDuCombattant(
        combatant,
        sourceCharacter as { sheetData?: Record<string, unknown>; templateId?: string } | undefined,
        allTemplates,
        useSessionOSStore.getState().getActiveDriver()?.templateId,
    );
    const sourceTemplate = ficheLue.gabarit ?? undefined;

    const activeDriver = useSessionOSStore.getState().getActiveDriver();
    
    const [showStatusMenu, setShowStatusMenu] = useState(false);
    const warhammer = !!activeDriver?.jet?.warhammer;
    const [customDuration, setCustomDuration] = useState<number>(warhammer ? 0 : 3);
    // Un État unique déjà porté ne se prend pas deux fois (p. 167-169).
    const uniques = warhammer ? new Set(etatsPortes(combatant.statuses).filter(e => e.unique).map(e => e.nom)) : null;
    const statutsProposes = uniques ? STATUTS_DE_WARHAMMER.filter(s => !uniques.has(s.name)) : PRESET_STATUSES;

    // AI Suggestions (Cortex)
    const [suggestedAction, setSuggestedAction] = useState<string | null>(null);
    const [isSuggesting, setIsSuggesting] = useState(false);

    // Tactical Brain Integration
    const activeAdvices = useTacticalAIStore((state) => state.activeAdvices);
    const myAdvices = activeAdvices.filter(a => a.sourceId === combatant.id);
    const hasHighPriority = myAdvices.some(a => a.priority >= 1);

    const handleInitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = parseInt(e.target.value);
        if (isNaN(val)) val = 0;
        setInitiative(combatant.id, val);
    };

    // L'état calculé fait autorité ; sans jauge ni système de santé, personne
    // n'est déclaré mort faute d'information.
    const isDead = estHorsDeCombat(combatant);

    // Note: factionColors logic is available for future data-driven styling if needed 

    // Target Info
    const currentTarget = combatants.find(c => c.id === combatant.targetId);

    /** Écrire un champ de la fiche, par le chemin de son porteur — voir `ficheDesCombattants.ts`, la seule porte. */
    const ecrireSurLaFiche = (fieldId: string, newVal: string | number) =>
        ecrireLaFicheDuCombattant(combatant, { [fieldId]: newVal });

    /** `valeur` pose la jauge au lieu de l'ajuster — un geste de la règle, « reprendre son souffle ». */
    const handleGaugeClick = (e: React.MouseEvent, fieldId: string, delta: number, valeur?: number) => {
        e.preventDefault();
        e.stopPropagation();

        const sheetData = (sourceCharacter?.sheetData || combatant.sheetData) as Record<string, string | number | boolean> | undefined;
        const currentVal = Number(sheetData?.[fieldId] || 0);
        /*
          ⛔ **Un champ qui n'est pas un nombre ne se décrémente pas** (2026-09-30).
          Chez Cthulhu Hack, la Torche vaut « D8 » : `Number("D8")` rend NaN, et
          un clic écrivait NaN dans la fiche — le dé du personnage perdu. Un dé
          de ressource se LANCE (voir `lancerLaRessource`), il ne se compte pas.
        */
        if (!Number.isFinite(currentVal)) return;
        if (fieldId===activeDriver?.combat.alien?.stress&&(delta<0||valeur!==undefined&&valeur<currentVal)) {
            const refus=refusDeRecuperationAlien(activeDriver.combat.alien,ficheLue.valeurs,'stress');
            if(refus){gmToast(refus,'info');return;}
        }
        ecrireSurLaFiche(fieldId, Math.max(0, valeur ?? currentVal + delta));
        const koTorg = activeDriver?.torg?.etats?.ko;
        if (valeur === 0 && fieldId === activeDriver?.combat.dommages?.choc && koTorg) ecrireLaFicheDuCombattant(combatant, { [koTorg]: false });
    };

    /*
      **Les boutons − et + d'une jauge** (2026-10-13). Le seul geste était un
      clic gauche ou droit sur la barre, annoncé par une infobulle : David a
      cherché comment faire baisser le Choc de Torg sans le trouver. *Une
      fonctionnalité invisible coûte plus qu'une absence.* Le clic sur la barre
      reste, pour qui l'a pris en main.
    */
    const reglageDeJauge = (fieldId: string, label: string, chiffre: React.ReactNode) => (
        <span className="flex items-center gap-1" data-reglage-de-jauge={fieldId}>
            {/* Les gestes que la règle déclare sur cette jauge — le Choc de Torg. */}
            {(activeDriver?.combat?.statsToTrack?.find(st => st.fieldId === fieldId)?.gestes ?? []).map(geste => (
                <button
                    key={geste.libelle}
                    type="button"
                    className="mr-1 px-1.5 h-5 rounded-sm border border-app-border/40 text-ui-10 font-bold uppercase tracking-wider text-app-text/80 hover:text-accent hover:border-accent/60 leading-none"
                    onClick={(e) => handleGaugeClick(e, fieldId, geste.delta ?? 0, geste.valeur)}
                    onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    title={geste.aide ?? geste.libelle}
                    data-geste-de-jauge={geste.libelle}
                >
                    {geste.libelle}{geste.valeur === undefined && geste.delta ? ` ${geste.delta > 0 ? '+' : '−'}${Math.abs(geste.delta)}` : ''}
                </button>
            ))}
            <button
                type="button"
                className="w-5 h-5 grid place-items-center rounded-sm border border-app-border/40 text-app-text/80 hover:text-accent hover:border-accent/60 leading-none"
                onClick={(e) => handleGaugeClick(e, fieldId, -1)}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
                aria-label={`${label} : retirer 1`}
                title={`${label} : retirer 1`}
            >−</button>
            {chiffre}
            <button
                type="button"
                className="w-5 h-5 grid place-items-center rounded-sm border border-app-border/40 text-app-text/80 hover:text-accent hover:border-accent/60 leading-none"
                onClick={(e) => handleGaugeClick(e, fieldId, 1)}
                onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
                aria-label={`${label} : ajouter 1`}
                title={`${label} : ajouter 1`}
            >+</button>
        </span>
    );

    /** Une jauge dont le jeu ne fixe pas de maximum : son chiffre, sans barre ni « / 10 » (`maximumAffiche`). */
    const jaugeSansMaximum = (fieldId: string, label: string, val: number, couleur?: string) => (
        <div
            key={fieldId}
            data-jauge-sans-maximum
            className="flex-1 min-w-fit self-start flex items-center justify-between gap-2 whitespace-nowrap px-1 cursor-pointer select-none"
            onClick={(e) => handleGaugeClick(e, fieldId, -1)}
            onContextMenu={(e) => handleGaugeClick(e, fieldId, 1)}
            title={`${label}: ${val} (L-Click: -1 | R-Click: +1)`}
        >
            <span className="stitch-label text-app-text"><IconeDuChamp nom={iconeDuChampDuGabarit(sourceTemplate, fieldId)} />{label}</span>
            {reglageDeJauge(fieldId, label, <span className="text-ui-12 font-black text-accent" style={couleur ? { color: couleur } : undefined}>{val}</span>)}
        </div>
    );

    /*
      **Le dé de ressource, lancé depuis la carte** (Cthulhu Hack, 2026-09-30) :
      un 1 ou un 2 le fait descendre, et la fiche le garde. Même moteur et même
      écriture que Dice-OS et la tablette.
    */
    const lancerLaRessource = (fieldId: string, label: string, de: number) => {
        const res = DiceEngine.rollUsure(de);
        const apres = res.usure!.apres;
        if (apres !== de) ecrireSurLaFiche(fieldId, ecrireLeDe(apres));
        // Un personnage de joueur : le pupitre saura proposer la Fortune ou la suite du déclin.
        const joueur = combatant.isPlayer ? players.find(p => p.characters.some(c => c.id === combatant.sourcePlayerId)) : undefined;
        useDiceStore.getState().setLastRoll({
            ...res,
            id: Math.random().toString(36).substring(2, 9),
            timestamp: new Date(),
            title: `${combatant.name} — ${label} d${de}`,
            ...(joueur && combatant.sourcePlayerId
                ? { deFiche: { joueurId: joueur.id, characterId: combatant.sourcePlayerId, genre: 'ressource' as const, champ: fieldId } } : {}),
        });
    };

    /** Une ressource à dé d'usure : son dé, en bouton qui le lance. Rien d'autre ne s'y écrit. */
    const deDeRessource = (fieldId: string, label: string, valeur: unknown) => {
        const de = deCourant(valeur);
        if (de === undefined) return null;
        return (
            <button
                key={fieldId}
                type="button"
                disabled={de === null}
                onClick={(e) => { e.stopPropagation(); if (de !== null) lancerLaRessource(fieldId, label, de); }}
                title={de === null ? `${label} : épuisée` : `Lancer ${label} (d${de}) — un 1 ou un 2 la fait descendre`}
                className="flex-1 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border border-app-border bg-app-bg/50 hover:border-accent/60 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <span className="text-ui-10 font-black uppercase tracking-wider text-app-muted truncate"><IconeDuChamp nom={iconeDuChampDuGabarit(sourceTemplate, fieldId)} />{label}</span>
                <span className={`font-mono text-sm font-black ${de === null ? 'text-etat-danger' : 'text-accent'}`}>
                    {de === null ? 'épuisée' : `d${de}`}
                </span>
            </button>
        );
    };

    const handleSuggestAction = async () => {
        setIsSuggesting(true);
        setSuggestedAction(null);
        try {
            const tacticalContext = myAdvices.filter(a => a.type === 'range' || a.type === 'dispel').map(a => a.message).join('. ');
            const prompt = t('modules:ai.prompt', {
                name: combatant.name,
                hp: combatant.hp,
                hpMax: combatant.hpMax,
                ac: combatant.extraStats?.ac?.value || '?',
                statuses: combatant.statuses.map(s => t(`combat.status.presets.${s.name.toLowerCase()}`, { defaultValue: s.name })).join(', ') || t('common:status.none'),
                tacticalContext: tacticalContext || t('combat.card.target_none'),
                target: currentTarget?.name || t('combat.card.target_none')
            });
            
            /*
              **Un conseil de combat n'a pas besoin de tout le lore de la
              campagne** — axe F.3 du plan du 2026-08-07, fait le 2026-08-21.

              Cet appel partait nu : RAG complet ET contexte vivant complet —
              PNJ, indices révélés, historique — pour répondre « que fait ce
              combattant ? » alors que l'invite porte déjà ses points de vie,
              sa CA, ses états, sa cible et sa situation tactique.

              `systemOnly` restreint au corpus du système, et la question trie
              les fiches par sujet depuis le 2026-08-19 : une demande de combat
              ramène les règles de combat. `lite` réduit le contexte vivant au
              groupe et aux PNJ, ce que ce conseil est le seul à devoir savoir.

              C'est du prefill payé à chaque suggestion, en pleine partie, sur
              un geste dont l'intérêt est d'être immédiat.
            */
            const response = await aiService.generateText(prompt, undefined, 'sage', { systemOnly: true }, true);
            setSuggestedAction(response.text.trim());
        } catch (error) {
            console.error("[CombatCard] Erreur Cortex:", error);
            setSuggestedAction(t('combat.messages.ai_unavailable'));
        } finally {
            setIsSuggesting(false);
        }
    };

    /*
      **La hiérarchie de la carte** — phase 4, L1, étape 2 de Combat
      (2026-09-30), d'après la maquette retenue avec Stitch.

      Trois lignes : **qui** (initiative, nom, camp, altérations, cible), **sa
      santé** (la jauge sur toute la largeur, puis les gestes : dégâts, soins,
      fiche, calculer), et **les jauges du jeu** avec leurs chiffres. Avant, tout
      tenait sur une ligne et le panneau de santé débordait sur la colonne de la
      cible (« Magique » par-dessus « Fiche ») ; le nom s'arrêtait à « Roy ».

      ⚠️ **Pas de `<Panneau>` ici** : il coupe ce qui dépasse, et les listes du
      camp et de la cible s'ouvrent en position absolue, sans portail.
    */
    const nomDuCombattant = (
        <button
            type="button"
            className={`min-w-0 max-w-[30ch] truncate text-left font-display font-black text-app-text tracking-tight hover:text-accent transition-colors flex items-center gap-2 group/name ${regime.aLaTable ? 'text-2xl' : 'text-lg'} ${isDead ? 'line-through decoration-2' : ''}`}
            title={`${combatant.name} — ${t('combat.card.rename')}`}
            onClick={() => {
                gmPrompt(t('combat.card.rename_prompt', { name: combatant.name }), combatant.name, (newName: string) => {
                    if (newName.trim()) updateCombatant(combatant.id, { name: newName.trim() });
                });
            }}
        >
            <span className="truncate">{combatant.name}</span>
            <Edit2 size={13} className="shrink-0 opacity-0 group-hover/name:opacity-50 transition-opacity" />
        </button>
    );

    /*
      **Le Physique actuel** (Crimes, C6, 2026-10-23) : un jeu à atteintes n'a pas de
      points de vie ; la carte dit le Physique qui reste — valeur moins marques — et
      ce qu'il signifie (hors de combat à 0, blessure grave sous −1, consigne à −2).
    */
    const atteintesDuJeu = activeDriver?.jet?.garde?.atteintes;
    const physiqueDuCombattant = atteintesDuJeu ? physiqueActuel(atteintesDuJeu, ficheLue.valeurs) : undefined;
    // La barre suit le même Physique que le badge, plus une santé en points de vie (24/11/2026).
    const santeDuPhysique = santeDesAtteintes(atteintesDuJeu, ficheLue.valeurs);

    return (
        <article
            data-combattant={combatant.id}
            data-hors-de-combat={isDead ? '' : undefined}
            className={`relative flex flex-col gap-3 p-4 mb-3 rounded-xl border bg-app-surface shadow-sm transition-all duration-500 ${
            isActive ? 'border-accent border-l-4 ring-2 ring-accent/30 shadow-glow-accent/20' : 'border-app-border'
            } ${isDead && !isActive ? 'opacity-75 grayscale' : ''}`}>

            {/* ── 1. Qui : initiative, nom, camp, altérations — et la cible ── */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 min-w-0">
                <div className="flex flex-col items-center shrink-0 rounded-lg bg-app-bg/50 border border-app-border px-1.5 py-1">
                    <span className="flex h-4 items-center text-ui-10 font-black uppercase tracking-widest text-app-muted" title="Initiative"><Icone nom="initiative" taille={13} repli="INIT" /></span>
                    <input
                        type="number"
                        value={(!combatant.init || Number.isNaN(combatant.init)) ? '' : combatant.init}
                        placeholder="0"
                        onChange={handleInitChange}
                        title="Initiative"
                        className={`bg-transparent text-accent text-center font-display font-black outline-none placeholder:text-accent/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${regime.aLaTable ? 'w-16 h-10 text-3xl' : 'w-14 h-9 text-2xl'}`}
                    />
                </div>

                <div className="w-11 h-11 rounded-full overflow-hidden bg-app-bg/50 flex items-center justify-center border border-app-border shrink-0">
                    <ResolvedImage
                        src={combatant.avatar}
                        alt={combatant.name}
                        className="w-full h-full object-cover"
                        fallback={<Shield className={combatant.isPlayer ? 'text-accent' : 'text-gm-crimson'} size={22} />}
                    />
                </div>

                {nomDuCombattant}
                {physiqueDuCombattant !== undefined && (
                    <span data-physique-actuel title={etatDuPhysique(physiqueDuCombattant) ?? 'Physique actuel : la valeur moins la fatigue, l’épuisement et les blessures'}
                        className={`shrink-0 rounded-lg border px-2 py-0.5 font-mono text-xs font-black ${physiqueDuCombattant <= 0 ? 'border-etat-danger/50 text-etat-danger' : 'border-app-border text-app-text/70'}`}>
                        Physique {physiqueDuCombattant}{physiqueDuCombattant <= 0 ? (physiqueDuCombattant < -1 ? ' · blessure grave' : ' · hors de combat') : ''}
                    </span>
                )}

                <Select
                    value={combatant.faction}
                    onChange={(value) => updateCombatant(combatant.id, { faction: value as Combatant['faction'] })}
                    options={[
                        { value: 'player', label: t('combat.card.faction.player'), icon: <User size={12} /> },
                        { value: 'enemy', label: t('combat.card.faction.enemy'), icon: <Swords size={12} /> },
                        { value: 'ally', label: t('combat.card.faction.ally'), icon: <ShieldCheck size={12} /> },
                        { value: 'neutral', label: t('combat.card.faction.neutral'), icon: <Users size={12} /> }
                    ]}
                    className="min-w-[110px]"
                    title={t('combat.card.faction_change')}
                    renderOption={(opt) => (
                        <span className={`text-ui-10 font-black uppercase tracking-wider ${
                            opt.value === 'enemy' ? 'text-etat-danger' :
                            opt.value === 'ally' ? 'text-etat-succes' :
                            opt.value === 'player' ? 'text-etat-info' :
                            'text-app-muted'
                        }`}>
                            {opt.label}
                        </span>
                    )}
                />

                {/* Les altérations, en badges ; un clic les retire. */}
                {combatant.statuses.map(status => (
                    <span
                        key={status.id}
                        className="inline-flex items-center gap-1 bg-app-bg/60 px-2 py-0.5 rounded text-xs border border-app-border cursor-pointer hover:bg-etat-danger/20 transition-colors"
                        onClick={() => removeStatus(combatant.id, status.id)}
                        title={t('combat.card.status_remove', { name: t(`combat.status.presets.${status.name.toLowerCase()}`, { defaultValue: status.name }) })}
                    >
                        <span>{status.icon}</span>
                        <span className={status.duration > 0 ? "text-app-muted" : "text-gm-cyan"}>
                            {status.duration > 0 ? `${status.duration}t` : '∞'}
                        </span>
                    </span>
                ))}

                <button
                    className={`text-app-muted hover:text-accent transition-colors p-1 rounded hover:bg-app-bg/50 ${showStatusMenu ? 'text-accent bg-app-bg/50' : ''}`}
                    onClick={() => setShowStatusMenu(!showStatusMenu)}
                    title={t('combat.card.status_add')}
                >
                    <PlusCircle size={18} />
                </button>

                {!combatant.isPlayer && (
                    <button
                        className={`text-app-muted hover:text-accent transition-colors p-1 rounded hover:bg-app-bg/50 ${isSuggesting ? 'animate-pulse text-accent' : ''}`}
                        onClick={handleSuggestAction}
                        disabled={isSuggesting}
                        title={t('combat.card.cortex_advice')}
                    >
                        {isSuggesting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    </button>
                )}

                {/* Tactical Advice Badge */}
                {myAdvices.length > 0 && (
                    <div
                        className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-ui-10 font-bold uppercase transition-all animate-pulse cursor-help ${
                            hasHighPriority ? 'bg-gm-crimson/20 text-gm-crimson border border-gm-crimson/30' : 'bg-accent/10 text-accent border border-accent/20'
                        }`}
                        title={myAdvices.map(a => a.message).join('\n')}
                    >
                        <Brain size={10} />
                        <span>Tactical</span>
                    </div>
                )}

                <div className="ml-auto flex items-center gap-2 shrink-0">
                    <span className="flex items-center gap-1.5 text-ui-10 font-black uppercase tracking-widest text-app-muted">
                        <Crosshair size={12} className={currentTarget ? 'text-accent' : ''} />
                        {t('combat.card.target')}
                    </span>
                    <Select
                        value={combatant.targetId || ''}
                        onChange={(value) => setTarget(combatant.id, value || null)}
                        placeholder={t('combat.card.target_none')}
                        options={[
                            { value: '', label: t('combat.card.target_none') },
                            ...combatants
                                .filter(c => c.id !== combatant.id)
                                .map(c => ({
                                    value: c.id,
                                    label: c.name,
                                    icon: <Crosshair size={12} />
                                }))
                        ]}
                        className="w-44"
                        title={t('combat.card.target_select')}
                    />
                    <button
                        className="w-8 h-8 flex items-center justify-center text-app-muted hover:text-etat-danger hover:bg-etat-danger/10 rounded-full transition-colors shrink-0"
                        onClick={() => removeCombatant(combatant.id)}
                        title={t('combat.card.delete')}
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* Cortex Suggested Action (Absolute Overlay) */}
            {(suggestedAction || isSuggesting) && (
                <div className="absolute bottom-2 left-6 right-6 z-50 text-ui-11 bg-app-surface/95 backdrop-blur-xl border border-accent/40 rounded-lg p-3 text-app-text/90 shadow-2xl flex items-start gap-2 animate-in zoom-in-95 slide-in-from-bottom-2 duration-300 cursor-default">
                    {suggestedAction && !isSuggesting && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setSuggestedAction(null);
                            }}
                            className="absolute -top-1 -right-1 bg-app-bg/80 rounded-full p-1 text-app-text/60 hover:text-etat-danger transition-colors shadow-lg border border-app-text/10"
                            title={t('combat.card.cortex_close')}
                        >
                            <X size={12} />
                        </button>
                    )}
                    <div className="bg-accent/20 p-1.5 rounded-full shrink-0 animate-pulse border border-accent/30">
                        <Brain size={14} className="text-accent" />
                    </div>
                    <div className="flex-1 pr-4">
                        {isSuggesting ? (
                            <div className="flex flex-col gap-1">
                                <span className="text-accent font-black uppercase tracking-widest animate-pulse flex items-center gap-2">
                                    {t('combat.card.cortex_analyzing')}
                                    <Loader2 size={10} className="animate-spin" />
                                </span>
                                <span className="text-ui-10 text-app-text/40 italic">{t('combat.card.cortex_thinking')}</span>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-1">
                                <span className="text-accent font-black uppercase tracking-widest text-ui-10 mb-0.5 opacity-80 flex items-center gap-1.5">
                                    <Sparkles size={10} />
                                    {t('combat.card.cortex_title')}
                                </span>
                                <span className="italic leading-normal text-app-text">
                                    {suggestedAction}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── 2. Sa santé, puis les gestes : dégâts, soins, fiche, calculer ── */}
            {/* RuneQuest (§ 315, 04/12/2026) : un esprit désincarné n'a ni points de vie ni corps (p. 365) — rien à encaisser ici ;
                ses PM se suivent sur la jauge du jeu, et le combat spirituel se joue dans son panneau. */}
            {combatant.desincarne ? <p data-esprit-desincarne className="px-3 py-2 text-ui-11 italic text-app-text/60">
                Esprit désincarné : ni points de vie ni localisations ; ses points de magie se perdent en combat spirituel.
            </p> : estUneFicheDeVoyageur(ficheLue.gabarit) ? <div className="p-3 space-y-2">
                <p className="text-sm">{String((combatant.healthSystem?.data.rdd as {libelle?:string} | undefined)?.libelle ?? 'Santé RdD')} · {combatant.hp}/{combatant.hpMax}</p>
                <div className="flex flex-wrap gap-2">
                    <Bouton aLaTable={regime.aLaTable} onClick={() => gmCustom('fiche-combattant',{combatantId:combatant.id})}>Encaisser / soins RdD</Bouton>
                    {/*
                      § 267, T16 (23/11/2026) : cette branche remplaçait toute la rangée des gestes, et « Attaquer » avec
                      elle — le coup d'un adversaire de Rêve de Dragon (T15) n'avait pas de porte. « Encaisser / soins »
                      ouvre déjà la fiche du combattant ; « Attaquer » l'ouvre sur le jet, la cible en tête.
                    */}
                    {attaqueSurLaCarte(combatant, activeDriver, ficheLue.gabarit ?? null, ficheLue.valeurs) && <Bouton
                        aLaTable={regime.aLaTable}
                        icone={<Swords size={14} />}
                        onClick={() => gmCustom('fiche-combattant', { combatantId: combatant.id, ouvrirSur: 'jet' })}
                        title={t('combat.card.attack_tooltip')}
                        data-attaquer
                    >
                        {t('combat.card.attack')}
                    </Bouton>}
                </div>
            </div> : <HealthManager
                id={combatant.isPlayer ? combatant.sourcePlayerId! : combatant.sourceEntityId!}
                type={combatant.isPlayer ? 'pc' : 'npc'}
                initialHealthSystem={santeAffichee(combatant) as HealthSystem | undefined}
                onHealthChange={(newHealth) => {
                  // T22 (§ 263) : `hp` suit la barre, sinon « Calculer » repart d'un compte périmé.
                  updateCombatant(combatant.id, majDeLaConsole(newHealth, { champ: champDeSantePrincipale(activeDriver), sheetData: combatant.sheetData }));
                }}
                onApplyImpact={(impact, versLaCible) => {
                    const vise = versLaCible && currentTarget ? currentTarget : combatant;
                    /*
                      Cthulhu Hack (§ 263, T17) : un coup de la console sur un adversaire du livre qui a
                      une Armure passe par `applyDamage`, qui la retire — la même règle que « Calculer ».
                    */
                    if (activeDriver?.jet?.cthulhuHack && !impact.isRecovery && !vise.isPlayer && !vise.sourcePlayerId && !vise.sourceEntityId
                        && armureDeLAdversaire(activeDriver, vise) > 0) {
                        useCombatStore.getState().applyDamage(impact.value, impact.type ?? '', [vise.id]);
                        return true;
                    }
                    if (activeDriver?.combat.dommages?.mecanique !== 'torg') return false;
                    useCombatStore.getState().applyDamage(impact.isRecovery ? -impact.value : impact.value, 'torg', [vise.id]);
                    return true;
                }}
                disposition="carte"
                // Dune n'a pas de points de vie : ni console ni « Calculer » (§ 263, 19/11/2026). Crimes non plus (24/11).
                sansConsole={!calculateurDisponible(activeDriver)}
                santeImposee={santeDuPhysique ? { sante: santeDuPhysique, libelle: 'Physique',
                    pourquoi: 'Physique actuel : la valeur moins la fatigue, l’épuisement et les blessures. Les marques s’écrivent par l’attaque (Fiche → Attaquer) ou sur la fiche.' } : null}
                /*
                  **Les boutons Dégâts / Soins de cette ligne partent sur la
                  cible** (décision de David, 2026-08-29) : Tom vise Henri,
                  c'est Henri qui encaisse. Sans cible, ils retombent sur le
                  porteur de la ligne, comme avant — la liste des cibles
                  exclut le porteur, donc l'interdire rendrait un combattant
                  intouchable depuis sa propre ligne.

                  La barre de vie, elle, ne suit pas : elle appartient au
                  porteur, et la cliquer parle de lui.
                */
                cibleDesCoups={currentTarget ? {
                  id: (currentTarget.isPlayer ? currentTarget.sourcePlayerId : currentTarget.sourceEntityId) ?? currentTarget.id,
                  type: currentTarget.isPlayer ? 'pc' : 'npc',
                  nom: currentTarget.name,
                  healthSystem: currentTarget.healthSystem,
                  onHealthChange: (newHealth) => {
                    updateCombatant(currentTarget.id, majDeLaConsole(newHealth, { champ: champDeSantePrincipale(activeDriver), sheetData: currentTarget.sheetData }));
                  },
                } : null}
                actionsDeCarte={<>
                    {/*
                      **Revoir la fiche — demandé par David le 2026-09-03.**
                      Il n'existait aucun moyen de relire les caractéristiques
                      d'un adversaire fabriqué : elles vivent sur le combattant,
                      et seules les deux ou trois jauges du pilote étaient
                      montrées.
                    */}
                    <Bouton
                        aLaTable={regime.aLaTable}
                        icone={<ScrollText size={14} />}
                        onClick={() => gmCustom('fiche-combattant', { combatantId: combatant.id })}
                        title="Revoir la fiche de ce combattant"
                    >
                        Fiche
                    </Bouton>
                    {/* « Attaquer » (§ 263, T5, décision D2) : la fiche ouverte sur le jet, la cible en tête. */}
                    {attaqueSurLaCarte(combatant, activeDriver, ficheLue.gabarit ?? null, ficheLue.valeurs) && <Bouton
                        aLaTable={regime.aLaTable}
                        icone={<Swords size={14} />}
                        onClick={() => gmCustom('fiche-combattant', { combatantId: combatant.id, ouvrirSur: 'jet' })}
                        title={t(jeuDuCombat(activeDriver)?.geste === 'riposte' ? 'combat.card.riposte_tooltip' : activeDriver?.jet?.arkeos ? 'combat.card.affront_arkeos_tooltip' : activeDriver?.jet?.penombre ? 'combat.card.affront_tooltip' : 'combat.card.attack_tooltip')}
                        data-attaquer
                    >
                        {/* Cthulhu Hack (§ 263, T16) et Symbaroum (§ 267, T6) : le même bouton s'appelle « Riposte » — le meneur n'y lance pas. */}
                        {/* Pénombre (§ 267, T17) et Arkeos (18/12/2026) : « Affronter » — le meneur ne lance pas non plus. */}
                        {t(jeuDuCombat(activeDriver)?.geste === 'riposte' ? 'combat.card.riposte' : jeuDuCombat(activeDriver)?.geste === 'affrontement' ? 'combat.card.affront' : 'combat.card.attack')}
                    </Bouton>}
                    {calculateurDisponible(activeDriver) && <Bouton
                        variante="accent"
                        aLaTable={regime.aLaTable}
                        icone={<Zap size={14} className="fill-current" />}
                        onClick={() => gmCustom('damage-calc', { targetIds: ciblesDuCalculateur(combatant, combatants) })}
                        title={t('combat.card.calculate_tooltip')}
                    >
                        {t('combat.card.calculate')}
                    </Bouton>}
                </>}
            />}

            {/* À zéro : le Hors Jeu (Cthulhu Hack), Brisé par les dégâts ou par le stress (Blade Runner). */}
            <HorsJeuDuCombattant combatant={combatant} valeurs={ficheLue.valeurs} />
            {/* TRV-A6 (27/11/2026) : Traveller — recharger, récupérer la PSI, l'heure de repos, le test de réveil. */}
            {activeDriver?.jet?.traveller && activeDriver.combat?.physiqueTraveller && (
                <RessourcesDeTraveller combattant={combatant} regle={activeDriver.combat.physiqueTraveller} valeurs={ficheLue.valeurs}
                    {...(activeDriver.catalogue ? { catalogue: activeDriver.catalogue } : {})} />
            )}
            {/* T6 (30/12/2026) : Warhammer — l'Avantage, et ce que valent les États (p. 164, 167). */}
            {warhammer && <AvantageDeWarhammer combattant={combatant} />}
            {/* C3 (02/12/2026) : Pendragon — Premiers soins, aggravation, la semaine (p. 192-199). */}
            {activeDriver?.combat?.blessuresPendragon && (
                <SanteDePendragon combattant={combatant} regle={activeDriver.combat.blessuresPendragon} valeurs={ficheLue.valeurs} />
            )}
            {/* 02/12/2026 : Pendragon — les points de vie du destrier, d'un tour à l'autre (p. 181). */}
            {activeDriver?.combat?.blessuresPendragon && <DestrierDePendragon combattant={combatant} valeurs={ficheLue.valeurs} />}
            {activeDriver?.jet?.deltaGreen && <div className="mx-3 my-2"><DommagesDeltaGreen attaquant={combatant} regle={activeDriver.jet.deltaGreen} /></div>}
            {/* Blade Runner : la protection se lance à chaque coup subi. */}
            <ProtectionDuCombattant combatant={combatant} valeurs={ficheLue.valeurs} />
            {/* RuneQuest : le coup reçu passe par l'armure et la zone avant le total. */}
            {!combatant.desincarne && <CoupsLocalisesDuCombattant combatant={combatant} valeurs={ficheLue.valeurs} />}
            {/* RuneQuest (05/12/2026, § 317) : hémorragies, états et mort annoncée, sous les coups localisés. */}
            {!combatant.desincarne && <BlessuresDuCombattant combatant={combatant} valeurs={ficheLue.valeurs} />}
            {/* RuneQuest (05/12/2026, § 319) : la possession, sous les blessures ; Exorciser. */}
            {!combatant.desincarne && <PossessionDuCombattant combatant={combatant} valeurs={ficheLue.valeurs} />}
            {activeDriver?.combat.alien?.actions&&<div className="mx-3 my-2"><ActionsAlien id={combatant.id}/></div>}
            {activeDriver?.combat.alien && <div className="mx-3 my-2"><SanteAlien regle={activeDriver.combat.alien}
                valeurs={{ ...ficheLue.valeurs, [activeDriver.combat.alien.sante]: ficheLue.valeurs[activeDriver.combat.alien.sante] ?? combatant.hp ?? 0,
                    [activeDriver.combat.alien.force]: ficheLue.valeurs[activeDriver.combat.alien.force] ?? combatant.hpMax ?? 0 }}
                personnageId={combatant.sourcePlayerId} sourceEntityId={combatant.sourceEntityId} combattantId={combatant.id} campaignId={sourceCharacter?.campaignId??useSessionOSStore.getState().activeCampaignId??undefined} pnj={!combatant.isPlayer} pourLesJoueurs={false}
                ecrire={maj => {
                    const s = useSessionOSStore.getState(), joueur = s.players.find(p => p.characters.some(c => c.id === combatant.sourcePlayerId));
                    const pc = joueur?.characters.find(c => c.id === combatant.sourcePlayerId);
                    if (joueur && pc) s.updateCharacter(joueur.id,pc.id,{ sheetData: { ...pc.sheetData, ...maj } });
                    else if (combatant.sourceEntityId) {
                        const e = s.entities.find(e => e.id === combatant.sourceEntityId);
                        if (e) s.updateEntity(e.id,{ sheetData:{ ...e.sheetData,...maj }, status:lireLeCombatAlien(maj).mort ? 'dead' : Number(maj[activeDriver.combat.alien!.sante]) <= 0 ? 'injured' : 'alive' });
                    } else {
                        const sheetData={...combatant.sheetData,...maj},suivi=lireLeCombatAlien(sheetData),hp=Number(sheetData[activeDriver.combat.alien!.sante])||0;
                        useCombatStore.getState().updateCombatant(combatant.id,{sheetData,hp,
                            hpMax:suivi.xenomorphe?.maximum??combatant.hpMax,
                            healthSystem:projeterSanteXeno(activeDriver.combat.alien,sheetData,suivi,combatant.healthSystem?{...combatant.healthSystem,data:{...combatant.healthSystem.data,current:hp,max:suivi.xenomorphe?.maximum??combatant.hpMax}}:undefined)});
                    }
                }} consigner={(titre, res) => useDiceStore.getState().setLastRoll({ ...res, id: crypto.randomUUID(), timestamp: new Date(), title: `${combatant.name} — ${titre}` })} /></div>}
            {/* Blade Runner : le stress subi, un facteur de 1 à 3 que la Psychologie réduit. */}
            {combatant.isPlayer && activeDriver?.jet?.stressSubi && (
                <div className="mx-3 my-1">
                    <StressSubi regle={activeDriver.jet.stressSubi} valeurs={ficheLue.valeurs} nom={combatant.name}
                        ecrire={maj => ecrireLaFicheDuCombattant(combatant, maj)} />
                </div>
            )}

            {/* Torg : l'Action approuvée de la carte du round, pour un Héros. */}
            <ActionsApprouvees combatant={combatant} />

            {/* Torg : un vilain touché fait passer l'attaque à un sbire (capacité « Sbires »). */}
            <SbiresDuVilain combatant={combatant} valeurs={ficheLue.valeurs} />
            <SuitesDeTorg combatant={combatant} />
            {/* Torg : une horde de sbires, au Choc commun (règle optionnelle, 2026-10-14). */}
            {!combatant.isPlayer && activeDriver?.combat?.dommages?.mecanique === 'torg' && (
                <HordeDuCombattant
                    horde={combatant.horde}
                    capaciteDeclaree={caseDeTorg(ficheLue.valeurs, activeDriver.torg?.capacites?.horde)}
                    espritParDefaut={maximumDeLaJauge(activeDriver.combat.dommages.choc, activeDriver.combat.statsToTrack, combatant.sheetData) ?? 0}
                    resistanceParDefaut={Number(combatant.sheetData?.[activeDriver.combat.dommages.resistance]) || 0}
                    onChange={horde => updateCombatant(combatant.id, { horde })}
                />
            )}

            {activeDriver?.ui_config?.gauges && activeDriver.ui_config.gauges.length > 0 ? (
                <div data-rangee-de-jauges className="flex flex-wrap gap-x-6 gap-y-3 px-3">
                    {activeDriver.ui_config.gauges.map((gaugeConfig: { fieldId: string; label: string; style: string; color: string }, idx: number) => {
                        // Extract value from sheetData (persistent or local)
                        const sheetData = (sourceCharacter?.sheetData || combatant.sheetData) as Record<string, string | number | boolean> | undefined;
                        const sheetValRaw = sheetData?.[gaugeConfig.fieldId];
                        /* § 263, T20 : une figure du livre n'a pas les jauges que le livre ne lui donne pas
                           (le Sang-froid d'un adversaire de Blade Runner s'affichait « 0/10 »). */
                        // Un esprit de RuneQuest non plus (§ 315) : ses PM, oui ; ses PV et ses points de Rune, il n'en a pas.
                        if ((combatant.origineDuLivre || combatant.desincarne) && (sheetValRaw === undefined || sheetValRaw === '')) return null;
                        /* Dune : « les personnages non joueurs n'utilisent pas de Détermination », le
                           meneur dépense 3 Menace à la place (livre p. 240) — la jauge n'a rien à dire
                           sur la carte d'un PNJ (§ 1 bis du 19/11, fait le 24/11 : « fais le 4 »). */
                        if (!combatant.isPlayer && gaugeConfig.fieldId === activeDriver?.jet?.dune?.determination) return null;
                        const ressource = deDeRessource(gaugeConfig.fieldId, gaugeConfig.label, sheetValRaw);
                        if (ressource) return ressource;
                        // TRV-A5 (27/11/2026) : les Rads de Traveller sont une dose cumulée, pas une jauge sur 10 (p. 78).
                        const radiations = activeDriver?.combat?.radiationsTraveller;
                        if (radiations && gaugeConfig.fieldId === radiations.champ) {
                            return <DoseDeRadiations key={idx} combattant={combatant} regle={radiations} valeurs={(sheetData ?? {}) as Record<string, unknown>} />;
                        }
                        const val = typeof sheetValRaw === 'number'? sheetValRaw : parseInt(String(sheetValRaw || 0), 10);

                        /* Le maximum que le champ déclare fait foi : la Détermination de Dune est une
                           `gauge` de maximum 3, et la carte disait « 0/10 » (§ 1 bis, 19/11/2026). Celui
                           du pilote l'emporte : le Choc de Torg plafonne à l'Esprit. */
                        const fieldDef = sourceTemplate?.sections.flatMap(s => s.fields).find(f => f.id === gaugeConfig.fieldId);
                        const max = maximumAffiche({ fieldId: gaugeConfig.fieldId, valeur: val }, fieldDef, activeDriver?.combat?.statsToTrack, sheetData);
                        if (max === null) {
                            const teinte = gaugeConfig.color?.trim();
                            return jaugeSansMaximum(gaugeConfig.fieldId, gaugeConfig.label, val, teinte && !teinte.startsWith('bg-') ? teinte : undefined);
                        }

                        const percent = max > 0 ? Math.min(100, Math.max(0, (val / max) * 100)) : 0;

                        /*
                          **La couleur déclarée vaut pour les trois styles.**

                          Défaut D4 du § 12l : seul `bar` lisait `color`. `segmented` et
                          `neon` peignaient `bg-primary` quoi qu'il arrive — et
                          l'exemple que la Forge produit elle-même combine
                          `segmented` et un héxadécimal, soit exactement le cas
                          ignoré. Une couleur qu'on choisit sans qu'elle s'applique
                          est pire qu'une couleur qu'on ne peut pas choisir.

                          Deux écritures coexistent (une classe Tailwind, un
                          héxadécimal) : la classe passe par `className`, le reste
                          par `style`, jamais les deux.
                        */
                        const couleur = gaugeConfig.color?.trim() ?? '';
                        const couleurEnClasse = couleur.startsWith('bg-');
                        /* `primary` n'existe pas dans GM-OS : `bg-primary` laissait le remplissage
                           transparent, et `text-primary` le chiffre sans couleur. L'accent du thème
                           le remplace (registre § 263, § 1 bis du 19/11/2026, accord de David). */
                        const classeRemplie = couleurEnClasse ? couleur : (couleur ? '' : 'bg-accent');
                        const styleRempli = couleurEnClasse || !couleur ? undefined : { backgroundColor: couleur };
                        /* Le chiffre suit la jauge — sauf quand la couleur est une classe de fond,
                           qui ne dit rien de la couleur du texte : le doré du thème reprend la main. */
                        const styleDuChiffre = styleRempli ? { color: couleur } : undefined;

                        // Style: Segmented (e.g. for Stress or boxes)
                        if (gaugeConfig.style === 'segmented') {
                            const segments = Math.max(2, Math.min(10, max)); // cap segments for display
                            const activeSegments = Math.round((percent / 100) * segments);
                            
                            return (
                                <div 
                                    key={idx} 
                                    className="flex-1 min-w-fit flex flex-col gap-1.5 cursor-pointer select-none group/gauge"
                                    onClick={(e) => handleGaugeClick(e, gaugeConfig.fieldId, -1)}
                                    onContextMenu={(e) => handleGaugeClick(e, gaugeConfig.fieldId, 1)}
                                    title={`${gaugeConfig.label}: ${val}/${max} (L-Click: -1 | R-Click: +1)`}
                                >
                                    <div className="flex items-center justify-between gap-2 whitespace-nowrap px-1">
                                        <span className="stitch-label text-app-text"><IconeDuChamp nom={iconeDuChampDuGabarit(sourceTemplate, gaugeConfig.fieldId)} />{gaugeConfig.label}</span>
                                        {reglageDeJauge(gaugeConfig.fieldId, gaugeConfig.label, <span className="text-ui-12 font-black text-accent drop-shadow-[0_0_3px_rgba(231,176,8,0.3)]" style={styleDuChiffre}>{val} <span className="opacity-50">/ {max}</span></span>)}
                                    </div>
                                    <div className="flex gap-1 h-2.5 bg-app-bg/40 p-0.5 rounded-sm border border-app-border/20">
                                        {Array.from({ length: segments }).map((_, sIdx) => (
                                            <div 
                                                key={sIdx}
                                                className={`flex-1 rounded-sm transition-all duration-300 ${
                                                    sIdx < activeSegments 
                                                        ? `${classeRemplie} shadow-glow-gold`
                                                        : 'bg-app-surface/60 border border-app-border/20'
                                                }`}
                                                style={sIdx < activeSegments ? styleRempli : undefined}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        }

                        // Style: Neon (Cyberpunk glow)
                        if (gaugeConfig.style === 'neon') {
                            return (
                                <div 
                                    key={idx} 
                                    className="flex-1 min-w-fit flex flex-col gap-1.5 cursor-pointer select-none"
                                    onClick={(e) => handleGaugeClick(e, gaugeConfig.fieldId, -1)}
                                    onContextMenu={(e) => handleGaugeClick(e, gaugeConfig.fieldId, 1)}
                                    title={`${gaugeConfig.label}: ${val}/${max} (L-Click: -1 | R-Click: +1)`}
                                >
                                    <div className="flex justify-between items-center gap-2 whitespace-nowrap px-1">
                                        <span className="stitch-label text-app-text"><IconeDuChamp nom={iconeDuChampDuGabarit(sourceTemplate, gaugeConfig.fieldId)} />{gaugeConfig.label}</span>
                                        {reglageDeJauge(gaugeConfig.fieldId, gaugeConfig.label, <span className="text-ui-12 font-black text-accent" style={styleDuChiffre}>{val} <span className="opacity-50">/ {max}</span></span>)}
                                    </div>
                                    <div className="h-3 bg-app-bg/60 rounded-full overflow-hidden border border-app-border/30 p-[1.5px]">
                                        <div 
                                            className={`h-full rounded-full transition-all duration-1000 ease-out shadow-glow-gold ${classeRemplie}`}
                                            style={{ width: `${percent}%`, ...styleRempli }}
                                        />
                                    </div>
                                </div>
                            );
                        }

                        // Default Style: Bar
                        return (
                            <div 
                                key={idx} 
                                className="flex-1 min-w-fit flex flex-col gap-1 cursor-pointer select-none"
                                onClick={(e) => handleGaugeClick(e, gaugeConfig.fieldId, -1)}
                                onContextMenu={(e) => handleGaugeClick(e, gaugeConfig.fieldId, 1)}
                                title={`${gaugeConfig.label}: ${val}/${max} (L-Click: -1 | R-Click: +1)`}
                            >
                                <div className="flex justify-between items-center gap-2 whitespace-nowrap px-0.5">
                                    <span className="text-ui-10 font-black uppercase tracking-wider text-app-text/80"><IconeDuChamp nom={iconeDuChampDuGabarit(sourceTemplate, gaugeConfig.fieldId)} />{gaugeConfig.label}</span>
                                    {reglageDeJauge(gaugeConfig.fieldId, gaugeConfig.label, <span className="text-ui-10 font-bold text-app-text/90">{val} <span className="opacity-50">/ {max}</span></span>)}
                                </div>
                                <div className="h-2 bg-app-bg/40 border border-app-border/20 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-500 shadow-sm ${classeRemplie}`}
                                        style={{ width: `${percent}%`, ...styleRempli }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /*
                  Fallback to legacy stats mapping if no ui_config is present.
                  Rien à suivre : pas de rangée — elle laissait un vide en bas
                  de chaque carte (2026-09-30).
                */
                    (activeDriver?.combat?.statsToTrack ?? []).some(stat => !stat.isMainHP) && <div data-rangee-de-jauges className="flex flex-wrap gap-x-6 gap-y-3 px-3">
                        {activeDriver?.combat?.statsToTrack
                            .filter(stat => !stat.isMainHP)
                            .map((stat, idx) => {
                                const ressource = deDeRessource(stat.fieldId, stat.label, ficheLue.valeurs[stat.fieldId]);
                                if (ressource) return ressource;
                                const radiations = activeDriver?.combat?.radiationsTraveller;
                                if (radiations && stat.fieldId === radiations.champ) {
                                    return <DoseDeRadiations key={idx} combattant={combatant} regle={radiations} valeurs={ficheLue.valeurs} />;
                                }
                                // § 263, T20 : même règle que les jauges du pilote, plus haut.
                                if (combatant.origineDuLivre && (ficheLue.valeurs[stat.fieldId] === undefined || ficheLue.valeurs[stat.fieldId] === '')) return null;
                                const val = Number(ficheLue.valeurs[stat.fieldId] ?? 0);
                                const fieldDef = sourceTemplate?.sections.flatMap(s => s.fields).find(f => f.id === stat.fieldId);
                                const max = maximumAffiche({ fieldId: stat.fieldId, valeur: val }, fieldDef, activeDriver?.combat?.statsToTrack, ficheLue.valeurs);
                                if (max === null) return jaugeSansMaximum(stat.fieldId, stat.label, val);

                                const segments = 10;
                                const activeSegments = max > 0 ? Math.round((val / max) * segments) : 0;

                                return (
                                    <div 
                                        key={idx} 
                                        className="flex-1 min-w-fit flex flex-col gap-1.5 cursor-pointer select-none group/gauge"
                                        onClick={(e) => handleGaugeClick(e, stat.fieldId, -1)}
                                        onContextMenu={(e) => handleGaugeClick(e, stat.fieldId, 1)}
                                        title={`${stat.label}: ${val}/${max} (L-Click: -1 | R-Click: +1)`}
                                    >
                                        <div className="flex items-center justify-between gap-2 whitespace-nowrap px-1">
                                            <span className="stitch-label text-app-text/70"><IconeDuChamp nom={iconeDuChampDuGabarit(sourceTemplate, stat.fieldId)} />{stat.label}</span>
                                            {reglageDeJauge(stat.fieldId, stat.label, <span className="text-ui-11 font-black text-accent">{val} <span className="opacity-50">/ {max}</span></span>)}
                                        </div>
                                        <div className="flex gap-1 h-1.5 bg-app-bg/40 p-[1px] rounded-full border border-app-border/20">
                                            {Array.from({ length: segments }).map((_, sIdx) => {
                                                const isFilled = sIdx < activeSegments;
                                                return (
                                                    <div 
                                                        key={sIdx}
                                                        className={`flex-1 rounded-full transition-all duration-300 ${
                                                            isFilled 
                                                                ? 'bg-accent shadow-glow-gold'
                                                                : 'bg-app-surface/60 border border-app-border/10'
                                                        }`}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
            )}

            {activeDriver?.jet?.dune && <DefaiteDune combattant={combatant} regle={activeDriver.jet.dune} />}
            {/* Expansible Status Panel */}
            {showStatusMenu && (
                <div className="mt-3 pt-3 border-t border-app-border/50 w-full animate-in slide-in-from-top-2 fade-in duration-200">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2 bg-app-bg/50 p-2 rounded border border-app-border w-fit">
                            <span className="text-sm text-app-text/70">{t('combat.status.duration')}</span>
                            <div className="flex items-center">
                                <button
                                    className="px-2 py-0.5 bg-app-surface hover:bg-app-surface/80 rounded-l text-app-text"
                                    onClick={() => setCustomDuration(Math.max(0, customDuration - 1))}
                                >-</button>
                                <input
                                    type="number"
                                    min="0"
                                    value={customDuration}
                                    onChange={(e) => setCustomDuration(parseInt(e.target.value) || 0)}
                                    className="w-12 bg-app-bg text-center text-app-text py-0.5 border-y border-app-border outline-none text-sm custom-scrollbar"
                                    title={t('combat.status.infinite')}
                                />
                                <button
                                    className="px-2 py-0.5 bg-app-surface hover:bg-app-surface/80 rounded-r text-app-text"
                                    onClick={() => setCustomDuration(customDuration + 1)}
                                >+</button>
                            </div>
                            <span className="text-xs text-app-text/50 italic ml-2">({t('combat.status.infinite')})</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {statutsProposes.map((status, idx) => (
                                <button
                                    key={idx}
                                    className="flex items-center gap-1.5 bg-app-bg hover:bg-gm-crimson/20 border border-app-border hover:border-gm-crimson/50 px-2 py-1.5 rounded transition-colors text-sm"
                                    onClick={() => {
                                        addStatus(combatant.id, { ...status, duration: customDuration });
                                        setShowStatusMenu(false);
                                    }}
                                >
                                    <span>{status.icon}</span>
                                    <span className="text-app-text/80">{warhammer && ETATS_DE_WARHAMMER.some(e => e.nom === status.name) ? status.name : t(`combat.status.presets.${status.name}`)}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </article>
    );
};

export default CombatCard;
