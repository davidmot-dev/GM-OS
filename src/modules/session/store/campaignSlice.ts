/**
 * Session-OS Store — Campaign Slice
 *
 * Gère les données de campagne :
 * - Liste des campagnes (CRUD)
 * - Campagne active
 * - Configuration de layout associée
 *
 * @module session/store/campaignSlice
 */

import type { CreateurDeSlice } from './contratDesSlices';
import { gmToast } from '../../../stores/useToastStore';
import type { Campaign, LayoutConfig } from './types';
import { momentDeJeu } from '../../ai/budgetsDeTemps';
import { sessionBackupManager } from '../logic/SessionBackupManager';
import { useObsidianStore } from '../useObsidianStore';
import type { StyleDeLienDeTrame, OrganisationDeTrame, PointDeTrame } from '../../../types/campaign.types';
import { normaliserLeStyleDeLien } from '../logic/stylesDesLiensDeTrame';
import { appliquerAuGroupe } from '../logic/groupeDeLaCampagne';
import { conserverRecusSourcesNoc } from '../logic/recusDesSourcesNoc';

// ─────────────────────────────────────────────
// State
// ─────────────────────────────────────────────

export interface CampaignSliceState {
    campaigns: Campaign[];
    activeCampaignId: string | null;
}

// ─────────────────────────────────────────────
// Actions
// ─────────────────────────────────────────────

export interface CampaignSliceActions {
    setActiveCampaign: (id: string | null) => void;
    /** Rend l'identifiant de la campagne créée. */
    addCampaign: (campaign: Omit<Campaign, 'id'>) => string;
    updateCampaign: (id: string, updates: Partial<Campaign>) => void;
    /**
     * **Ce que la fiche du groupe impose, depuis la tablette d'un joueur** — la
     * Cabale de NOC, commune à toute la table (2026-10-13).
     *
     * Calqué sur `remoteUpdateCharacterSheetData` : il écrit d'abord ici, pour
     * que la tablette suive tout de suite, puis diffuse `groupe:ecrire`, que
     * `useHubSync` porte au meneur. Le `characterId` sert à l'authentifier — le
     * meneur en déduit la campagne, il ne la croit pas.
     */
    remoteEcrireLeGroupe: (campaignId: string, characterId: string, aEcrire: Record<string, unknown>) => void;
    deleteCampaign: (id: string) => void;
    updateCampaignLayout: (campaignId: string, layout: Partial<LayoutConfig>) => void;
    toggleActiveLocation: (mapId: string) => void;
    freezeGraphLayout: (campaignId: string, positions: Record<string, { x: number; y: number }>) => void;
    unfreezeGraphLayout: (campaignId: string) => void;
    resetGraphLayout: (campaignId: string) => void;
    /** Retient un nœud là où le meneur vient de le poser. */
    epinglerLeNoeud: (campaignId: string, noeudId: string, position: { x: number; y: number }) => void;
    /** Rend un nœud à la simulation. Sans `noeudId`, les rend tous. */
    detacherLesNoeuds: (campaignId: string, noeudId?: string) => void;

    /* ── Le graphe de la trame — ses propres champs, voir `Campaign` ──────── */

    figerLeGrapheDeTrame: (campaignId: string, positions: Record<string, { x: number; y: number }>) => void;
    libererLeGrapheDeTrame: (campaignId: string) => void;
    reinitialiserLeGrapheDeTrame: (campaignId: string) => void;
    epinglerDansLaTrame: (campaignId: string, noeudId: string, position: { x: number; y: number }) => void;
    /** Déplacement d'un groupe : fusionner les positions en une seule écriture. */
    epinglerPlusieursDansLaTrame: (campaignId: string, positions: Record<string, PointDeTrame>) => void;
    /**
     * **Remplace toutes les épingles d'un coup** — le rangement en colonnes du
     * 2026-09-25. Une seule écriture pour trente nœuds : trente appels à
     * `epinglerDansLaTrame` feraient trente écritures persistées et trente
     * rendus du graphe. Libère aussi la toile figée : ranger, c'est repartir.
     */
    rangerLeGrapheDeTrame: (campaignId: string, epingles: Record<string, { x: number; y: number }>) => void;
    detacherDeLaTrame: (campaignId: string, noeudId?: string) => void;
    /** Sans style, rend ce seul lien à son apparence du thème. */
    stylerLeLienDeTrame: (campaignId: string, lienId: string, style?: StyleDeLienDeTrame) => void;
    organiserLeGrapheDeTrame: (campaignId: string, organisation: OrganisationDeTrame, positionsAvant: Record<string, PointDeTrame>) => void;
    restaurerLaDispositionDeTrame: (campaignId: string) => void;
}

export type CampaignSlice = CampaignSliceState & CampaignSliceActions;

// ─────────────────────────────────────────────
// Creator
// ─────────────────────────────────────────────

export const createCampaignSlice: CreateurDeSlice<CampaignSlice> = (set, get) => ({
    // Initial State
    campaigns: [],
    activeCampaignId: null,

    // Actions
    setActiveCampaign: (id) => set({ activeCampaignId: id }),

    addCampaign: (campaign) => {
        const newCampaign: Campaign = {
            ...campaign,
            id: `c-${Date.now()}`,
            activeLocationIds: campaign.activeLocationIds ?? [],
        };
        set((state) => ({ campaigns: [...state.campaigns, newCampaign] }));
        gmToast(`Campagne "${newCampaign.name}" créée.`, 'success');
        return newCampaign.id;
    },

    updateCampaign: (id, updates) => {
        console.log(`[CampaignSlice] Updating campaign ${id}:`, updates);
        
        // Sync Obsidian Vault if this is the active campaign and obsidianPath is being updated
        if (id === get().activeCampaignId && updates.obsidianPath) {
            useObsidianStore.getState().setVaultPath(updates.obsidianPath);
        }

        set((state) => ({
            campaigns: state.campaigns.map((c) => (c.id === id ? { ...c, ...updates,
                ...(c.groupe && Object.hasOwn(updates, 'groupe') ? { groupe: { ...(updates.groupe ?? c.groupe),
                    sheetData: conserverRecusSourcesNoc(c.groupe.sheetData, updates.groupe?.sheetData ?? c.groupe.sheetData) } } : {}),
            } : c)),
        }));
    },

    remoteEcrireLeGroupe: (campaignId, characterId, aEcrire) => {
        if (!get().campaigns.some(c => c.id === campaignId)) return;
        set((state) => ({
            campaigns: state.campaigns.map((c) => (c.id === campaignId
                ? { ...c, groupe: appliquerAuGroupe(c.groupe, { aEcrire }) }
                : c)),
        }));

        if (typeof window === 'undefined') return;
        window.dispatchEvent(new CustomEvent('groupe:ecrire', {
            detail: { characterId, sheetData: aEcrire },
        }));
    },

    deleteCampaign: async (id) => {
        const campaign = get().campaigns.find((c) => c.id === id);

        // Le filet, pris pendant que la campagne est encore là.
        await sessionBackupManager.sauvegarderMaintenant('avant suppression de campagne');

        set((state) => ({
            campaigns: state.campaigns.filter((c) => c.id !== id),
            activeCampaignId: state.activeCampaignId === id ? null : state.activeCampaignId,
        }));
        if (campaign) gmToast(`Campagne "${campaign.name}" supprimée.`, 'info');

        /*
          **Et on réétalonne aussitôt, en déclarant la baisse.**

          Sans ça, la sauvegarde qui suit une suppression est plus petite que la
          précédente — et le garde-fou du rétrécissement, qui existe pour
          repérer une perte, refuserait **toutes** les sauvegardes suivantes, en
          silence et pour toujours. Une suppression voulue est le seul moment où
          l'application sait que la baisse est normale : c'est donc ici, et
          nulle part ailleurs, qu'on a le droit de le dire.
        */
        await sessionBackupManager.sauvegarderMaintenant(
            'après suppression de campagne', { baisseAttendue: true },
        );
    },

    /*
      **Deux dispositions, une par moment de jeu — axe N.**

      *« On retrouve son atelier tel qu'on l'a laissé le samedi matin, et sa
      table telle qu'on l'a laissée le samedi soir. »* Le champ existait déjà et
      était persisté par campagne : le dédoubler livre l'essentiel du bénéfice
      pour très peu de code, ce que le plan relevait.

      **Le moment se lit ici, à l'écriture, et non chez l'appelant.** Le passer
      en argument aurait fait autant d'endroits à tenir d'accord que d'appelants
      — et il n'en faut qu'un qui l'oublie pour écrire la disposition de table
      par-dessus celle de l'atelier.
    */
    updateCampaignLayout: (campaignId, layout) =>
        set((state) => {
            /*
              **Le magasin est composé : `state` porte les séances à
              l'exécution, mais ce découpage ne les déclare pas.** Importer le
              magasin complet ici ferait un cycle — c'est pourquoi les autres
              tranches lisent de la même façon. Le repli sur une liste vide rend
              « préparation », donc l'ancien comportement.
            */
            const seances = (state as unknown as { sessions?: { status?: string; pausedAt?: number }[] }).sessions;
            const enPartie = momentDeJeu(seances) === 'partie';
            return {
                campaigns: state.campaigns.map((c) => {
                    if (c.id !== campaignId) return c;
                    // Faute de disposition de table, on part de celle de
                    // l'atelier : un régime qui démarre nu est une perte.
                    const base = enPartie ? (c.layoutConfigPartie ?? c.layoutConfig) : c.layoutConfig;
                    const fusion = { ...(base ?? {}), ...layout } as LayoutConfig;
                    return enPartie
                        ? { ...c, layoutConfigPartie: fusion }
                        : { ...c, layoutConfig: fusion };
                }),
            };
        }),

    toggleActiveLocation: (mapId) => {
        const { activeCampaignId, campaigns } = get();
        if (!activeCampaignId) return;

        const campaign = campaigns.find((c) => c.id === activeCampaignId);
        if (!campaign) return;

        const activeLocationIds = campaign.activeLocationIds || [];
        const isPinned = activeLocationIds.includes(mapId);

        const newIds = isPinned
            ? activeLocationIds.filter((id) => id !== mapId)
            : [...activeLocationIds, mapId];

        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === activeCampaignId ? { ...c, activeLocationIds: newIds } : c
            ),
        }));

        gmToast(
            isPinned ? 'Lieu retiré des favoris.' : 'Lieu épinglé au cockpit.',
            isPinned ? 'info' : 'success'
        );
    },

    freezeGraphLayout: (campaignId, positions) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId ? { ...c, nodePositions: positions, isGraphLocked: true } : c
            ),
        })),

    unfreezeGraphLayout: (campaignId) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId ? { ...c, isGraphLocked: false } : c
            ),
        })),

    /*
      **Réinitialiser efface tout, épingles comprises.** C'est le seul geste qui
      rende le graphe à la simulation seule : le laisser garder les épingles
      donnerait un « reset » qui ne remet pas à zéro, et le meneur chercherait
      longtemps pourquoi trois nœuds refusent de bouger.
    */
    resetGraphLayout: (campaignId) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId
                    ? { ...c, nodePositions: undefined, noeudsEpingles: undefined, isGraphLocked: false }
                    : c
            ),
        })),

    epinglerLeNoeud: (campaignId, noeudId, position) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId
                    ? { ...c, noeudsEpingles: { ...(c.noeudsEpingles ?? {}), [noeudId]: position } }
                    : c
            ),
        })),

    detacherLesNoeuds: (campaignId, noeudId) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) => {
                if (c.id !== campaignId) return c;
                if (!noeudId) return { ...c, noeudsEpingles: undefined };
                const reste = { ...(c.noeudsEpingles ?? {}) };
                delete reste[noeudId];
                return { ...c, noeudsEpingles: reste };
            }),
        })),

    /*
      **Les mêmes cinq gestes, sur les champs du graphe de trame.**

      ⛔ Ils ne réemploient PAS ceux du Nexus, et la raison est écrite dans
      `Campaign` : les deux graphes montrent les mêmes PNJ, donc partager les
      positions aurait fait bouger l'un quand on range l'autre.

      ⚠️ Et « réinitialiser » efface les épingles aussi — même règle qu'au
      Nexus : *un « remettre à zéro » qui garde trois nœuds immobiles envoie le
      meneur chercher longtemps pourquoi.*
    */
    figerLeGrapheDeTrame: (campaignId, positions) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId ? { ...c, positionsDeLaTrame: positions, trameFigee: true } : c
            ),
        })),

    libererLeGrapheDeTrame: (campaignId) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId ? { ...c, trameFigee: false } : c
            ),
        })),

    reinitialiserLeGrapheDeTrame: (campaignId) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId
                    ? { ...c, positionsDeLaTrame: undefined, noeudsEpinglesDeLaTrame: undefined, trameFigee: false, organisationDeLaTrame: undefined }
                    : c
            ),
        })),

    epinglerDansLaTrame: (campaignId, noeudId, position) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId
                    ? { ...c, noeudsEpinglesDeLaTrame: { ...(c.noeudsEpinglesDeLaTrame ?? {}), [noeudId]: position } }
                    : c
            ),
        })),

    epinglerPlusieursDansLaTrame: (campaignId, positions) =>
        set(state => {
            const campagne = state.campaigns.find(c => c.id === campaignId);
            if (!campagne || campagne.trameFigee) return state;
            const valides = Object.fromEntries(Object.entries(positions).filter(([id, p]) =>
                id && p && Number.isFinite(p.x) && Number.isFinite(p.y)).map(([id, p]) => [id, { ...p }]));
            if (!Object.keys(valides).length || Object.entries(valides).every(([id, p]) =>
                campagne.noeudsEpinglesDeLaTrame?.[id]?.x === p.x && campagne.noeudsEpinglesDeLaTrame?.[id]?.y === p.y)) return state;
            return { campaigns: state.campaigns.map(c => c.id === campaignId
                ? { ...c, noeudsEpinglesDeLaTrame: { ...c.noeudsEpinglesDeLaTrame, ...valides } } : c) };
        }),

    rangerLeGrapheDeTrame: (campaignId, epingles) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) =>
                c.id === campaignId
                    ? { ...c, noeudsEpinglesDeLaTrame: { ...epingles }, positionsDeLaTrame: undefined, trameFigee: false, organisationDeLaTrame: undefined }
                    : c
            ),
        })),

    stylerLeLienDeTrame: (campaignId, lienId, brut) =>
        set((state) => {
            const campagne = state.campaigns.find(c => c.id === campaignId);
            const style = normaliserLeStyleDeLien(brut);
            if (!campagne || !lienId || JSON.stringify(campagne.stylesDesLiensDeTrame?.[lienId]) === JSON.stringify(style)) return state;
            const styles = { ...campagne.stylesDesLiensDeTrame };
            if (style) styles[lienId] = style; else delete styles[lienId];
            return { campaigns: state.campaigns.map(c => c.id === campaignId
                ? { ...c, stylesDesLiensDeTrame: Object.keys(styles).length ? styles : undefined } : c) };
        }),

    organiserLeGrapheDeTrame: (campaignId, organisation, positionsAvant) =>
        set(state => ({ campaigns: state.campaigns.map(c => c.id === campaignId ? {
            ...c, noeudsEpinglesDeLaTrame: { ...c.noeudsEpinglesDeLaTrame, ...organisation.positions },
            positionsDeLaTrame: c.trameFigee ? { ...positionsAvant, ...organisation.positions } : c.positionsDeLaTrame,
            organisationDeLaTrame: organisation,
            dispositionPrecedenteDeTrame: { positionsVivantes: positionsAvant, epingles: c.noeudsEpinglesDeLaTrame,
                positions: c.positionsDeLaTrame, fige: c.trameFigee, organisation: c.organisationDeLaTrame },
        } : c) })),

    restaurerLaDispositionDeTrame: campaignId =>
        set(state => {
            const c = state.campaigns.find(c => c.id === campaignId), avant = c?.dispositionPrecedenteDeTrame;
            if (!avant) return state;
            return { campaigns: state.campaigns.map(c => c.id === campaignId ? {
                ...c, noeudsEpinglesDeLaTrame: avant.epingles, positionsDeLaTrame: avant.positions,
                trameFigee: avant.fige, organisationDeLaTrame: avant.organisation, dispositionPrecedenteDeTrame: undefined,
            } : c) };
        }),

    detacherDeLaTrame: (campaignId, noeudId) =>
        set((state) => ({
            campaigns: state.campaigns.map((c) => {
                if (c.id !== campaignId) return c;
                if (!noeudId) return { ...c, noeudsEpinglesDeLaTrame: undefined };
                const reste = { ...(c.noeudsEpinglesDeLaTrame ?? {}) };
                delete reste[noeudId];
                return { ...c, noeudsEpinglesDeLaTrame: reste };
            }),
        })),
});
