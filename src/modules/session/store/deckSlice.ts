/**
 * Session-OS Store — Deck Slice
 * 
 * Gère les paquets de cartes (Drama Decks, Loot, etc.) :
 * - Manifestes des decks (Metadata)
 * - États de session (Pioche/Défausse)
 * 
 * @module session/store/deckSlice
 */

import type { CreateurDeSlice } from './contratDesSlices';
import { cosmsDesIds, idsDesCosmsCourants, tailleDeLaMain } from '../logic/cosmsCourants';
import type { CosmDuJeu, GameDriver } from '../../../types/drivers';
import { refusEtatTorg } from '../../dice/systemes/torgPersonnage';
import type { Scene } from '../../../types/trame.types';
import i18next from 'i18next';
import { DeckInterpreter } from '../logic/DeckInterpreter';
import type { DeckManifest, DeckSessionState } from './types';
import type { DemandeDeCarte, FaceDeCarte } from '../../../types/deck.types';
import { gmToast } from '../../../stores/useToastStore';
import { echangerLesCartesTorg } from '../logic/echangesDeTorg';
import {
    changerLePorteur,
    garderLaCarteRetournee,
    jouerUneCarteTenue,
    piocherEnMain,
    rendreUneCarteAuPaquet,
    reprendreToutesLesMains,
    retournerUneCarte,
    tientLaCarte,
    type MainDiffusee,
} from '../logic/mainsDuPaquet';
import {
    completerLesMains,
    momentCritique,
    nouvellesMains,
    garderUneParmi,
    piocherPour,
    poserEnReserve,
    prendreUneCarte,
    regarderLesProchaines,
    reprendreLesReserves,
    type BilanDesMains,
} from '../logic/cartesDuDestin';
import {
    cartesDeCosmAuChangement, cartesDeCosmDuDebutDActe, jouerUneCarteDeCosm, paquetsDeCosm, paquetsDesCosmsCourants,
    type DistributionDeCosm,
} from '../logic/cartesDeCosm';
import { personnagesDeLaSeance } from '../logic/personnagesALaTable';

export interface DeckSliceState {
    decks: DeckManifest[];
    deckStates: Record<string, DeckSessionState>;
    selectedDeckId: string | null;
    isProjecting: boolean;
    /**
     * **Ce que la tablette reçoit des mains — un miroir, jamais une source.**
     *
     * Rempli par la synchronisation sur les écrans joueurs ; la fenêtre du
     * meneur ne l'écrit ni ne le lit, elle a `deckStates` qui fait foi. Les
     * cartes face cachée n'y portent pas leur index : `mainsPourLaTable` le
     * retire avant l'envoi, parce que la diffusion est un seul message pour
     * toutes les tablettes.
     */
    mainsDesPaquets?: Record<string, MainDiffusee[]>;
    /**
     * **Ce qu'il reste dans chaque pioche — un miroir, comme les mains.**
     *
     * Rempli par la synchronisation sur les écrans joueurs, pour que la tablette
     * puisse annoncer le compte et éteindre la pioche d'un paquet vide. La
     * fenêtre du meneur ne s'en sert pas : elle a `deckStates`, qui fait foi.
     *
     * On n'y trouve **que des nombres** : `remainingIndices` est le paquet dans
     * l'ordre où il sera tiré, et le diffuser livrerait la suite de la partie.
     */
    cartesRestantes?: Record<string, number>;
    /** Les cartes proposées d'un joueur à un autre, en attente de réponse. */
    demandesDeCarte: DemandeDeCarte[];
}

export interface DeckSliceActions {
    addDeck: (deck: Omit<DeckManifest, 'id'>) => void;
    updateDeck: (id: string, updates: Partial<DeckManifest>) => void;
    deleteDeck: (id: string) => void;
    
    // Actions de session
    drawCard: (deckId: string) => void;
    discardCard: (deckId: string) => void;
    shuffleDeck: (deckId: string) => void;
    resetDeck: (deckId: string) => void;
    selectDeck: (id: string | null) => void;
    toggleProjection: () => void;

    /* ── Le quatrième tas : les cartes tenues en main ─────────────────────
       Décidé par David le 2026-08-30. La règle vit dans `logic/mainsDuPaquet`,
       qui est pure et testée ; ces actions ne font que la poser sur le magasin.
       Le paquet détient la vérité, la fiche du personnage l'affiche.          */

    /** La carte retournée passe en main. `porteur` à `null` : le meneur la garde. */
    garderLaCarte: (deckId: string, porteur: string | null, face?: FaceDeCarte) => void;
    /** Donne une carte tenue à quelqu'un d'autre. */
    donnerLaCarte: (deckId: string, index: number, porteur: string | null) => void;
    /** Face visible ↔ face cachée. */
    retournerLaCarte: (deckId: string, index: number) => void;
    /** La carte tenue est jouée : défausse, ou pioche si le paquet n'a pas de défausse. */
    jouerLaCarteTenue: (deckId: string, index: number) => void;
    /** La carte tenue revient dans la pioche sans avoir été jouée. */
    rendreLaCarteAuPaquet: (deckId: string, index: number) => void;
    /** Le seul chemin d'écriture du quatrième tas. Interne. */
    appliquerAuPaquet: (deckId: string, transformer: (etat: DeckSessionState) => DeckSessionState) => void;

    /* ── Les gestes que les joueurs font depuis leur tablette ──────────────
       Chacun vérifie que le demandeur tient bien la carte : le `characterId`
       d'un message vient du client, et sans ce contrôle un message fabriqué
       jouerait la carte du voisin.                                          */

    /**
     * **Un joueur pioche lui-même dans un paquet ouvert.**
     *
     * Demandé par David le 2026-08-30. Le paquet doit porter `ouvertAuxJoueurs`
     * — ce contrôle-là ne peut vivre qu'ici, la politique du process principal
     * ne connaît pas les manifestes. `parQui` à `null` : c'est le meneur, qui
     * pioche dans ce qu'il veut.
     */
    piocherUneCarte: (deckId: string, parQui: string | null) => void;
    /** Un joueur joue sa propre carte : elle part en défausse. */
    jouerSaCarte: (deckId: string, index: number, parQui: string | null) => void;
    /** Un joueur propose sa carte à un autre. Le destinataire tranche. */
    demanderLeDonDeCarte: (deckId: string, index: number, deQui: string | null, versQui: string | null) => void;
    /**
     * `parQui` absent : l'appel vient de l'écran du meneur, qui arbitre.
     * Fourni, il doit correspondre au destinataire — sans quoi un joueur
     * accepterait une proposition faite à un autre.
     */
    accepterLeDonDeCarte: (demandeId: string, parQui?: string | null, contreIndex?: number) => void;
    reglerLesRoundsTorg: (deckId: string, enRounds: boolean, desorientes?: boolean) => void;
    refuserLeDonDeCarte: (demandeId: string, parQui?: string | null) => void;

    /* ── Les Cartes du Destin de Torg (2026-10-14) ─────────────────────────
       La règle vit dans `logic/cartesDuDestin`. `parQui` absent : le meneur,
       depuis son écran, qui arbitre ; fourni (tablette), il doit tenir la carte. */

    /** Une carte tenue passe en Réserve d'Action — publique. */
    poserEnReserve: (deckId: string, index: number, parQui?: string | null) => void;
    /** Le Moment critique : toute la main en Réserve, une fois par Acte. */
    jouerLeMomentCritique: (deckId: string, porteur: string, parQui?: string | null) => void;
    /** Fin du combat : les Réserves reviennent en main. */
    reprendreLesReserves: (deckId: string) => void;
    /** Fin de scène : chaque personnage de la campagne complète sa main. */
    completerLesMainsDuDestin: (deckId: string) => void;
    /** Fin d'Acte : mains défaussées, nouvelles mains, Moments critiques rendus. */
    nouvellesMainsDuDestin: (deckId: string) => void;
    /** L'Action approuvée réussie : une Carte du Destin dans la main du personnage. */
    piocherUneCarteDuDestin: (deckId: string, characterId: string) => void;
    /**
     * Les Atouts qui piochent plusieurs cartes et n'en gardent qu'une : les
     * cartes du dessus, sans les sortir (la défausse remélangée si la pioche
     * est trop courte).
     */
    regarderLesCartesDuDestin: (deckId: string, nombre: number) => number[];
    /** Le choix fait : la carte gardée en main, les autres en défausse. */
    garderUneCarteDuDestin: (deckId: string, indices: number[], garde: number, characterId: string) => void;
    /** L'Atout Populaire : une carte cherchée dans la pioche ou la défausse, en main. */
    prendreUneCarteDuDestin: (deckId: string, index: number, characterId: string) => void;

    /* ── Les Cartes de Cosm de Torg (2026-10-14) ───────────────────────────
       La règle vit dans `logic/cartesDeCosm`. `choix` : en zone mixte, le
       paquet que chaque joueur a choisi ; sinon, celui du premier cosm.      */

    /** Début d'Acte : cartes non jouées défaussées, paquet remélangé, une carte chacun. */
    cartesDeCosmDuDebutDActe: (choix?: Record<string, string>) => void;
    /** Changement de cosm en cours d'Acte : la carte d'un cosm quitté s'échange. */
    cartesDeCosmAuChangement: (choix?: Record<string, string>) => void;
}

export type DeckSlice = DeckSliceState & DeckSliceActions;

/*
  La tranche ne connaît que ses champs : les personnages, la campagne et les
  pilotes se lisent sur le magasin entier, comme `handleApplyImpact` le fait.
*/
type MagasinEntier = {
    players?: { characters?: { id: string; name: string; campaignId?: string | null; sheetData?: Record<string, unknown> }[] }[];
    activeCampaignId?: string | null;
    campaigns?: { id: string; cosmsParDefaut?: string[] }[];
    scenes?: Scene[];
    sessions?: { status?: string; campaignId?: string | null; sessionEntityIds?: string[] }[];
    getActiveDriver?: () => GameDriver | null | undefined;
};

function refusDeCarteTorg(magasin: unknown, porteur: string | null | undefined, depensePossibilite = false): string | undefined {
    if (!porteur) return undefined;
    const m = magasin as MagasinEntier;
    const fiche = m.players?.flatMap(p => p.characters ?? []).find(c => c.id === porteur)?.sheetData ?? {};
    return refusEtatTorg(m.getActiveDriver?.()?.torg, fiche, depensePossibilite);
}

/** Les cosms courants de la campagne ouverte, et le nom de chacun. */
function cosmsDuMagasin(magasin: unknown): CosmDuJeu[] {
    const m = magasin as MagasinEntier;
    const campagne = (m.campaigns ?? []).find(c => c.id === m.activeCampaignId);
    return cosmsDesIds(m.getActiveDriver?.()?.cosms, idsDesCosmsCourants(campagne, m.scenes ?? []));
}

/** La distribution en une phrase : qui a reçu quoi, qui n'a rien reçu, et pourquoi. */
function direLaDistribution(magasin: unknown, d: DistributionDeCosm, decks: readonly DeckManifest[]): string {
    const nom = (id: string) => nomDuPersonnage(magasin, id);
    const cosmDe = (deckId: string) => decks.find(p => p.id === deckId)?.name ?? deckId;
    const morceaux = [
        Object.entries(d.recues).map(([p, deckId]) => `${nom(p)} : ${cosmDe(deckId)}`).join(', '),
        d.defaussees.length ? `défaussée${d.defaussees.length > 1 ? 's' : ''} : ${d.defaussees.map(nom).join(', ')}` : '',
        d.dejaJouee.length ? `déjà jouée cet Acte : ${d.dejaJouee.map(nom).join(', ')}` : '',
        d.sansCarte.length ? `paquet vide pour ${d.sansCarte.map(nom).join(', ')}` : '',
    ].filter(Boolean);
    return morceaux.length ? morceaux.join(' — ') : 'personne ne reçoit de carte';
}

const nomDuPersonnage = (magasin: unknown, id: string) =>
    ((magasin as MagasinEntier).players ?? []).flatMap(p => p.characters ?? []).find(c => c.id === id)?.name ?? 'Un personnage';

/**
 * Les personnages qui reçoivent des cartes, et la taille de main du jeu (4 par défaut).
 *
 * **Seulement ceux qui jouent la séance** — 24/11/2026 (§ 1 bis du 08/11, David : « fait 5 »). Toute la
 * campagne recevait : la recette de Torg, trois principaux et six personnages d'atelier, distribuait
 * neuf mains (36 cartes, 45 sous Héroïsme) en Fin d'Acte. La règle est celle de la Table du 11/11
 * (`personnagesDeLaSeance`) : pendant une séance en cours, les personnages qui y sont ajoutés
 * (`sessionEntityIds`). Sans séance, ou si aucun personnage de la campagne n'y est ajouté, toute la
 * campagne, comme avant — une distribution qui ne donne rien à personne aurait l'air cassée.
 * `horsSeance` nomme ceux qu'on laisse de côté, pour que le message le dise.
 */
function mainsDeLaCampagne(magasin: unknown): { porteurs: string[]; taille: number; horsSeance: string[] } {
    const m = magasin as MagasinEntier;
    const deLaCampagne = (m.players ?? []).flatMap(p => p.characters ?? [])
        .filter(c => c.campaignId === m.activeCampaignId);
    const seance = (m.sessions ?? []).find(s => s.status === 'active' && String(s.campaignId) === String(m.activeCampaignId));
    const { visibles } = personnagesDeLaSeance(deLaCampagne, seance);
    const retenus = seance && visibles.length > 0 ? visibles : deLaCampagne;
    const porteurs = retenus.map(c => c.id);
    const horsSeance = deLaCampagne.filter(c => !porteurs.includes(c.id)).map(c => c.name);
    // La Loi de l'Héroïsme (Empire du Nil) porte la main à cinq cartes.
    const pilote = m.getActiveDriver?.();
    const campagne = (m.campaigns ?? []).find(c => c.id === m.activeCampaignId);
    const cosms = cosmsDesIds(pilote?.cosms, idsDesCosmsCourants(campagne, m.scenes ?? []));
    return { porteurs, taille: tailleDeLaMain(pilote?.cartesDuDestin?.taille ?? 4, cosms), horsSeance };
}

/** « Hors séance, rien distribué : … » — vide quand toute la campagne a reçu. Leur main n'est pas touchée. */
const direHorsSeance = (horsSeance: string[]) => horsSeance.length ? ` Hors séance, rien distribué : ${horsSeance.join(', ')}.` : '';

/** Le bilan en une phrase : qui a pioché, qui a trop de cartes, ce qui a manqué. */
function direLeBilan(magasin: unknown, bilan: BilanDesMains, taille: number): string {
    const pioches = Object.entries(bilan.pioches).map(([id, n]) => `${nomDuPersonnage(magasin, id)} +${n}`);
    const trop = Object.entries(bilan.enTrop).map(([id, n]) => `${nomDuPersonnage(magasin, id)} doit défausser ${n}`);
    return [
        pioches.length ? `Mains complétées à ${taille} : ${pioches.join(', ')}.` : `Toutes les mains sont à ${taille}.`,
        trop.length ? `${trop.join(', ')}.` : '',
        bilan.manquantes ? `Le paquet n’a pas suffi : ${bilan.manquantes} carte${bilan.manquantes > 1 ? 's' : ''} manquante${bilan.manquantes > 1 ? 's' : ''}.` : '',
    ].filter(Boolean).join(' ');
}

/**
 * **Distribuer les Cartes de Cosm** — au début d'un Acte, ou en changeant de
 * cosm. Les paquets du jeu, les cosms courants (scène, sinon campagne) et les
 * personnages de la campagne se lisent sur le magasin entier.
 */
function distribuerLesCartesDeCosm(
    get: () => DeckSlice,
    set: (partiel: (etat: DeckSlice) => Partial<DeckSlice>) => void,
    choix: Record<string, string> | undefined,
    debutDActe: boolean,
): void {
    const magasin = get();
    const systeme = (magasin as unknown as MagasinEntier).getActiveDriver?.()?.id;
    const paquets = paquetsDeCosm(magasin.decks, systeme);
    const cosms = cosmsDuMagasin(magasin);
    const courants = paquetsDesCosmsCourants(paquets, cosms.map(c => c.id));
    if (courants.length === 0) {
        gmToast(cosms.length === 0
            ? 'Aucun cosm courant : choisissez-le sur la scène ou la campagne.'
            : `Aucun paquet marqué « Paquet de Cosm » pour ${cosms.map(c => c.nom).join(' ou ')}.`, 'warning');
        return;
    }
    const mains = mainsDeLaCampagne(magasin);
    const contexte = {
        paquets, etats: magasin.deckStates, porteurs: mains.porteurs,
        courants, choix, melanger: DeckInterpreter.shuffle,
    };
    const d = debutDActe ? cartesDeCosmDuDebutDActe(contexte) : cartesDeCosmAuChangement(contexte);
    set(store => ({ deckStates: { ...store.deckStates, ...d.etats } }));
    gmToast(`${debutDActe ? 'Début d’Acte' : 'Changement de cosm'} — Cartes de Cosm. ${direLaDistribution(magasin, d, paquets)}.${direHorsSeance(mains.horsSeance)}`, 'info');
}

export const createDeckSlice: CreateurDeSlice<DeckSlice> = (set, get) => ({
    // Initial State
    decks: [],
    deckStates: {},
    selectedDeckId: null,
    demandesDeCarte: [],
    isProjecting: false,

    // Actions
    addDeck: (deck) => {
        // Un import par catégories en ajoute plusieurs dans la même milliseconde.
        const id = `deck-${crypto.randomUUID()}`;
        const newDeck: DeckManifest = { ...deck, id };
        
        set((state) => ({
            decks: [...state.decks, newDeck],
            deckStates: {
                ...state.deckStates,
                [id]: {
                    deckId: id,
                    remainingIndices: DeckInterpreter.initializeIndices(newDeck),
                    discardedIndices: [],
                    currentCardIndex: null
                }
            }
        }));
        gmToast(i18next.t('modules:session.toasts.deck_added', { name: newDeck.name }), 'success');
    },

    updateDeck: (id, updates) => {
        const avant = get().decks.find(d => d.id === id);
        set((state) => ({
            decks: state.decks.map(d => d.id === id ? { ...d, ...updates } : d)
        }));
        /* Un paquet neuf seulement si ses cartes ne sont plus les mêmes. Le formulaire
           renvoie tous les champs : se fier à leur présence reprenait les mains des
           joueurs pour un simple changement de nom (28/12/2026). */
        const apres = get().decks.find(d => d.id === id);
        if (avant && apres && (avant.cardCount !== apres.cardCount || !!avant.startAtZero !== !!apres.startAtZero)) {
            get().resetDeck(id);
        }
    },

    deleteDeck: (id) => {
        set((state) => {
            const newStates = { ...state.deckStates };
            delete newStates[id];
            return {
                decks: state.decks.filter(d => d.id !== id),
                deckStates: newStates
            };
        });
    },

    drawCard: (deckId) => {
        const state = get().deckStates[deckId];
        const deck = get().decks.find(d => d.id === deckId);
        if (!state || !deck) return;

        let workingRemaining = [...state.remainingIndices];
        const workingDiscard = [...state.discardedIndices];

        // 1. Gérer la carte actuellement affichée (la carte "précédente")
        if (state.currentCardIndex !== null) {
            if (deck.useDiscard) {
                // Elle va dans la défausse
                workingDiscard.push(state.currentCardIndex);
            } else {
                // Elle retourne dans le paquet au hasard
                workingRemaining.push(state.currentCardIndex);
                workingRemaining = DeckInterpreter.shuffle(workingRemaining);
            }
        }

        // 2. Piocher la nouvelle carte
        const { card, newRemaining } = DeckInterpreter.draw(workingRemaining);
        
        if (card === null) {
            gmToast(i18next.t('modules:session.toasts.deck_empty'), "info");
            return;
        }

        set((store) => ({
            deckStates: {
                ...store.deckStates,
                [deckId]: {
                    ...state,
                    remainingIndices: newRemaining,
                    discardedIndices: workingDiscard,
                    currentCardIndex: card
                }
            }
        }));


        gmToast(i18next.t('modules:session.toasts.card_drawn', { name: deck.name }), 'success');

        // [PREMIUM] Projection & Journalisation
        if (get().isProjecting) {
            import('../../image/useImageStore').then(async mod => {
                const cardImageUrl = DeckInterpreter.getCardImage(deck, card);
                const metadata = DeckInterpreter.getCardMetadata(deck, card);
                const cardName = metadata?.name || `Carte #${card + (deck.startAtZero ? 0 : 1)}`;
                
                if (cardImageUrl) {
                    // Projection as Entity for better UI focus (Full card view)
                    await mod.useImageStore.getState().projectEntity({
                        id: `card-${deckId}-${card}-${Date.now()}`,
                        name: cardName,
                        subtitle: `Oracle : ${deck.name}`,
                        avatar: cardImageUrl,
                        type: 'Oracle',
                        lore: metadata?.description || ""
                    });
                }
            });
        }

        import('../../journal/useJournalStore').then(mod => {
            const journal = mod.useJournalStore.getState();
            if (journal.isRecording) {
                const cardName = DeckInterpreter.getCardMetadata(deck, card)?.name || `Carte #${card + (deck.startAtZero ? 0 : 1)}`;
                journal.addEvent({
                    type: 'ORACLE',
                    title: i18next.t('modules:session.events.card_draw_title', { card: cardName }),
                    content: i18next.t('modules:session.events.card_draw_content', { deck: deck.name, card: cardName }),
                    metadata: { 
                        deckId, 
                        cardIndex: card,
                        imageUrl: DeckInterpreter.getCardImage(deck, card)
                    }
                });
            }
        });
    },

    discardCard: (deckId) => {
        const state = get().deckStates[deckId];
        const deck = get().decks.find(d => d.id === deckId);
        if (!state || state.currentCardIndex === null) return;

        set((store) => ({
            deckStates: {
                ...store.deckStates,
                [deckId]: {
                    ...state,
                    discardedIndices: deck?.useDiscard 
                        ? [...state.discardedIndices, state.currentCardIndex as number]
                        : state.discardedIndices,
                    currentCardIndex: null
                }
            }
        }));
    },

    shuffleDeck: (deckId) => {
        const deck = get().decks.find(d => d.id === deckId);
        if (!deck) return;

        /*
          **Un remélange reprend les cartes des joueurs, et doit le dire.**

          Cette action reconstruit l'état de zéro : les mains disparaissent donc
          d'elles-mêmes, ce qui est le bon comportement — tout revient au
          paquet. Mais un joueur qui tenait un atout le verrait s'évaporer sans
          explication, croirait à un bug, et compterait lui-même. *Une
          correction muette est une règle perdue.*
        */
        const { reprises } = reprendreToutesLesMains(get().deckStates[deckId] ?? {
            deckId, remainingIndices: [], discardedIndices: [], currentCardIndex: null,
        });

        set((store) => ({
            deckStates: {
                ...store.deckStates,
                [deckId]: {
                    deckId,
                    remainingIndices: DeckInterpreter.initializeIndices(deck),
                    discardedIndices: [],
                    currentCardIndex: null,
                    enMain: []
                }
            }
        }));

        gmToast(
            reprises > 0
                // La phrase des reprises était écrite en français dans le code :
                // elle serait restée telle quelle en anglais.
                ? i18next.t('modules:session.toasts.deck_shuffled_with_returns', { count: reprises })
                : i18next.t('modules:session.toasts.deck_shuffled'),
            'info',
        );
    },

    resetDeck: (deckId) => {
        const deck = get().decks.find(d => d.id === deckId);
        if (!deck) return;

        set((store) => ({
            deckStates: {
                ...store.deckStates,
                [deckId]: {
                    deckId,
                    remainingIndices: DeckInterpreter.initializeIndices(deck),
                    discardedIndices: [],
                    currentCardIndex: null,
                    enMain: []
                }
            }
        }));
    },

    /* ── Les cartes tenues en main ───────────────────────────────────────── */

    /**
     * Applique une transformation pure de `mainsDuPaquet` à un paquet.
     *
     * Toutes les actions du quatrième tas passent par ici : *une seule façon
     * d'écrire l'état, et la règle reste dans le module pur* — sans quoi la
     * cinquième action oublierait un jour de recopier ce que les quatre autres
     * font, et le paquet perdrait une carte sans le dire.
     */
    appliquerAuPaquet: (deckId: string, transformer: (etat: DeckSessionState) => DeckSessionState) => {
        const etat = get().deckStates[deckId];
        if (!etat) return;

        const suivant = transformer(etat);
        if (suivant === etat) return;

        set((store) => ({ deckStates: { ...store.deckStates, [deckId]: suivant } }));
    },

    garderLaCarte: (deckId, porteur, face = 'scellee') => {
        const etat = get().deckStates[deckId];
        if (!etat || etat.currentCardIndex === null) return;

        get().appliquerAuPaquet(deckId, e => garderLaCarteRetournee(e, porteur, face));
        gmToast(
            porteur === null
                ? 'Carte gardée en main.'
                : 'Carte confiée à un personnage.',
            'success',
        );
    },

    donnerLaCarte: (deckId, index, porteur) => {
        const deck = get().decks.find(d => d.id === deckId);
        const carte = get().deckStates[deckId]?.enMain?.find(c => c.index === index);
        if (deck?.role === 'destin' && carte?.porteur && porteur && carte.porteur !== porteur) {
            get().demanderLeDonDeCarte(deckId, index, carte.porteur, porteur);
            return;
        }
        get().appliquerAuPaquet(deckId, e => changerLePorteur(e, index, porteur));
    },

    retournerLaCarte: (deckId, index) =>
        get().appliquerAuPaquet(deckId, e => retournerUneCarte(e, index)),

    jouerLaCarteTenue: (deckId, index) => {
        const deck = get().decks.find(d => d.id === deckId);
        const etat = get().deckStates[deckId];
        const carte = etat?.enMain?.find(c => c.index === index);
        if (deck?.role === 'destin') {
            const nom = deck.cardMetadata?.[index]?.name?.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim() ?? '';
            const refus = refusDeCarteTorg(get(), carte?.porteur, /^(drame|heros)(?:\s|$|[(:—-])/i.test(nom));
            if (refus) { gmToast(refus, 'info'); return; }
        }
        if (deck?.role === 'destin' && etat?.torgEnRounds && (!carte?.enReserve || etat.torgDesorientes)) {
            gmToast(etat.torgDesorientes ? 'Désorientés : aucune carte de Réserve ne peut être jouée ce round.' : 'En rounds, posez d’abord la carte en Réserve.', 'info');
            return;
        }
        const avecDefausse = deck?.useDiscard ?? false;
        /* Une carte de Cosm jouée compte pour l'Acte : on n'en reçoit pas d'autre en changeant de cosm. */
        if (deck?.role === 'cosm') {
            const porteur = get().deckStates[deckId]?.enMain?.find(c => c.index === index)?.porteur;
            get().appliquerAuPaquet(deckId, e => jouerUneCarteDeCosm(e, index, avecDefausse));
            if (porteur) gmToast(`${nomDuPersonnage(get(), porteur)} joue sa Carte de Cosm (${deck.name}).`, 'info');
            return;
        }
        get().appliquerAuPaquet(deckId, e => jouerUneCarteTenue(e, index, avecDefausse));
    },

    rendreLaCarteAuPaquet: (deckId, index) =>
        get().appliquerAuPaquet(deckId, e => rendreUneCarteAuPaquet(e, index)),

    /* ── Ce qui arrive des tablettes ─────────────────────────────────────── */

    piocherUneCarte: (deckId, parQui) => {
        const deck = get().decks.find(d => d.id === deckId);
        const etat = get().deckStates[deckId];
        if (!deck || !etat) return;

        /*
          **Le contrôle que cette couche est seule à pouvoir faire.**

          `actionPolicy` a vérifié que l'émetteur est bien le personnage qu'il
          prétend, mais elle ne connaît pas les manifestes et ne peut donc pas
          dire si ce paquet est ouvert. Sans cette ligne, un message fabriqué
          piocherait dans l'oracle du meneur. Le meneur, lui (`null`), pioche
          partout — c'est son paquet.
        */
        if (parQui !== null && !deck.ouvertAuxJoueurs) return;

        const { card } = DeckInterpreter.draw(etat.remainingIndices);
        if (card === null) return;

        /*
          **Face révélée, et ce n'est pas le même défaut que « Garder ».** Une
          carte que le meneur confie arrive scellée, parce qu'il choisit le
          moment où elle paraît. Une carte que le joueur tire lui-même est déjà
          dans sa main : la sceller lui cacherait ce qu'il vient de piocher.
          « Révélée » veut dire *son porteur la voit*, pas *la table la voit*.
        */
        get().appliquerAuPaquet(deckId, e => piocherEnMain(e, card, parQui, 'revelee'));

        /*
          **Le meneur doit savoir qu'une carte est sortie du paquet.** Elle
          apparaît bien dans la rangée « cartes en main », mais un tirage fait à
          l'autre bout de la table, pendant qu'il regarde ailleurs, passerait
          inaperçu. *Une carte qui bouge sans que personne ne le dise est une
          carte qu'on cherchera au remélange.*
        */
        if (parQui !== null) {
            gmToast(`Un joueur a pioché dans « ${deck.name} ».`, 'info');
        }
    },

    jouerSaCarte: (deckId, index, parQui) => {
        const etat = get().deckStates[deckId];
        /*
          **Le contrôle qui compte.** Le `characterId` vient du client : sans
          lui, un message fabriqué jouerait la carte du voisin. On se tait
          plutôt que de renvoyer une erreur — un refus détaillé apprendrait à
          qui tâtonne ce qui existe.
        */
        if (!etat || !tientLaCarte(etat, index, parQui)) return;
        get().jouerLaCarteTenue(deckId, index);
    },

    demanderLeDonDeCarte: (deckId, index, deQui, versQui) => {
        const etat = get().deckStates[deckId];
        if (!etat || !tientLaCarte(etat, index, deQui)) return;
        const echangeTorg = get().decks.find(d => d.id === deckId)?.role === 'destin';
        if (echangeTorg) {
            const refus = refusDeCarteTorg(get(), deQui) ?? refusDeCarteTorg(get(), versQui);
            if (refus) { gmToast(refus, 'info'); return; }
            const carte = etat.enMain?.find(c => c.index === index);
            if (!deQui || !versQui || deQui === versQui) return;
            if (!!carte?.enReserve !== !!etat.torgEnRounds) {
                gmToast(etat.torgEnRounds ? 'En rounds, proposez une carte de Réserve.' : 'Hors rounds, proposez une carte en main.', 'info');
                return;
            }
        }

        // Une seule demande en attente par carte : sans quoi deux clics
        // pressés créeraient deux demandes, et accepter la seconde après la
        // première déplacerait une carte qui a déjà changé de main.
        const dejaDemandee = get().demandesDeCarte.some(
            d => d.deckId === deckId && d.index === index && d.statut === 'en-attente');
        if (dejaDemandee) return;

        set((store) => ({
            demandesDeCarte: [...store.demandesDeCarte, {
                id: crypto.randomUUID(),
                deckId, index, deQui, versQui,
                statut: 'en-attente' as const,
                quand: Date.now(),
                ...(echangeTorg ? { echangeTorg: true } : {}),
            }],
        }));
    },

    accepterLeDonDeCarte: (demandeId, parQui, contreIndex) => {
        const demande = get().demandesDeCarte.find(d => d.id === demandeId);
        if (!demande || demande.statut !== 'en-attente') return;

        /*
          **Seul le destinataire répond — ou le meneur.**

          Une demande ne porte que son identifiant : la politique du process
          principal authentifie bien l'émetteur, mais elle ne connaît pas les
          demandes et ne peut donc pas dire à qui celle-ci s'adressait. Sans ce
          contrôle, **n'importe quel joueur accepterait une proposition faite à
          un autre** et récupérerait sa carte.

          `parQui` non fourni : l'appel vient de l'écran du meneur, qui arbitre —
          un joueur parti de table ne doit pas bloquer une carte pendant tout un
          combat.
        */
        if (parQui !== undefined && parQui !== demande.versQui) return;

        const etat = get().deckStates[demande.deckId];
        /*
          La carte a pu bouger entre la demande et la réponse — jouée, rendue,
          reprise par un remélange. On refuse alors plutôt que de la faire
          réapparaître dans la main du destinataire.
        */
        if (!etat || !tientLaCarte(etat, demande.index, demande.deQui)) {
            set((store) => ({
                demandesDeCarte: store.demandesDeCarte.map(
                    d => (d.id === demandeId ? { ...d, statut: 'refusee' as const } : d)),
            }));
            gmToast('La carte proposée n’est plus dans cette main.', 'info');
            return;
        }

        if (get().decks.find(d => d.id === demande.deckId)?.role === 'destin' || demande.echangeTorg) {
            const refus = refusDeCarteTorg(get(), demande.deQui) ?? refusDeCarteTorg(get(), demande.versQui);
            if (refus) { gmToast(refus, 'info'); return; }
            if (contreIndex === undefined || !demande.deQui || !demande.versQui) {
                gmToast('Torg : choisissez une carte en retour, une pour une.', 'info');
                return;
            }
            const echange = echangerLesCartesTorg(etat, demande.index, contreIndex, demande.deQui, demande.versQui);
            if (echange.refus) { gmToast(echange.refus, 'info'); return; }
            get().appliquerAuPaquet(demande.deckId, () => echange.etat);
            gmToast(`${nomDuPersonnage(get(), demande.deQui)} et ${nomDuPersonnage(get(), demande.versQui)} échangent une carte pour une.`, 'success');
        } else {
            get().appliquerAuPaquet(demande.deckId, e => changerLePorteur(e, demande.index, demande.versQui));
        }
        set((store) => ({
            demandesDeCarte: store.demandesDeCarte.map(
                d => (d.id === demandeId ? { ...d, statut: 'acceptee' as const } : d)),
        }));
    },

    /*
      Refuser est ouvert au destinataire, à l'auteur de la proposition — qui a
      le droit de se raviser — et au meneur. *Rendre une carte à celui qui la
      tenait déjà ne peut rien casser* ; l'accepter, si.
    */
    refuserLeDonDeCarte: (demandeId, parQui) => set((store) => ({
        demandesDeCarte: store.demandesDeCarte.map(d => {
            if (d.id !== demandeId || d.statut !== 'en-attente') return d;
            if (parQui !== undefined && parQui !== d.versQui && parQui !== d.deQui) return d;
            return { ...d, statut: 'refusee' as const };
        }),
    })),

    reglerLesRoundsTorg: (deckId, enRounds, desorientes = false) => {
        const etat = get().deckStates[deckId];
        if (!etat || (!!etat.torgEnRounds === enRounds && !!etat.torgDesorientes === desorientes)) return;
        get().appliquerAuPaquet(deckId, e => ({ ...e, torgEnRounds: enRounds, torgDesorientes: desorientes,
            torgUsagesCombat: enRounds && !e.torgEnRounds ? [] : e.torgUsagesCombat }));
    },

    poserEnReserve: (deckId, index, parQui) => {
        const etat = get().deckStates[deckId];
        if (!etat) return;
        // Même contrôle que jouer : depuis une tablette, on ne pose que SA carte.
        if (parQui !== undefined) {
            const carte = (etat.enMain ?? []).find(c => c.index === index);
            if (!carte || carte.porteur !== parQui || parQui === null) return;
        }
        get().appliquerAuPaquet(deckId, e => poserEnReserve(e, index));
    },

    jouerLeMomentCritique: (deckId, porteur, parQui) => {
        const etat = get().deckStates[deckId];
        if (!etat) return;
        if (parQui !== undefined && parQui !== porteur) return;
        const { etat: apres, refus } = momentCritique(etat, porteur);
        if (refus) {
            if (parQui === undefined) gmToast(refus, 'warning');
            return;
        }
        get().appliquerAuPaquet(deckId, () => apres);
        gmToast(`${nomDuPersonnage(get(), porteur)} joue son Moment critique : toute sa main passe en Réserve — ce qui n’est pas joué aussitôt est défaussé.`, 'info');
    },

    reprendreLesReserves: (deckId) => {
        const etat = get().deckStates[deckId];
        if (!etat) return;
        const { etat: apres, reprises } = reprendreLesReserves(etat);
        get().appliquerAuPaquet(deckId, () => ({ ...apres, torgEnRounds: false, torgDesorientes: false, torgUsagesCombat: [] }));
        gmToast(reprises ? `${reprises} carte${reprises > 1 ? 's' : ''} de Réserve revenue${reprises > 1 ? 's' : ''} en main.` : 'Aucune carte en Réserve.', 'info');
    },

    completerLesMainsDuDestin: (deckId) => {
        const etat = get().deckStates[deckId];
        if (!etat) return;
        const { porteurs, taille, horsSeance } = mainsDeLaCampagne(get());
        const bilan = completerLesMains(etat, porteurs, taille, DeckInterpreter.shuffle);
        get().appliquerAuPaquet(deckId, () => ({ ...bilan.etat, torgUsagesScene: [] }));
        gmToast(direLeBilan(get(), bilan, taille) + direHorsSeance(horsSeance), 'info');
    },

    nouvellesMainsDuDestin: (deckId) => {
        const etat = get().deckStates[deckId];
        const deck = get().decks.find(d => d.id === deckId);
        if (!etat || !deck) return;
        const { porteurs, taille, horsSeance } = mainsDeLaCampagne(get());
        const bilan = nouvellesMains(etat, porteurs, taille, deck.useDiscard, DeckInterpreter.shuffle);
        get().appliquerAuPaquet(deckId, () => ({ ...bilan.etat, torgUsagesScene: [], torgUsagesActe: [], torgUsagesCombat: [], torgChoix: {} }));
        gmToast(`Fin d’Acte — nouvelles mains. ${direLeBilan(get(), bilan, taille)}${direHorsSeance(horsSeance)}`, 'info');
    },

    piocherUneCarteDuDestin: (deckId, characterId) => {
        const etat = get().deckStates[deckId];
        if (!etat) return;
        const { etat: apres, index } = piocherPour(etat, characterId, DeckInterpreter.shuffle);
        if (index === null) {
            gmToast('Le Paquet du Destin est vide.', 'warning');
            return;
        }
        get().appliquerAuPaquet(deckId, () => apres);
        gmToast(`${nomDuPersonnage(get(), characterId)} pioche une Carte du Destin.`, 'success');
    },

    regarderLesCartesDuDestin: (deckId, nombre) => {
        const etat = get().deckStates[deckId];
        if (!etat) return [];
        const { etat: apres, indices } = regarderLesProchaines(etat, nombre, DeckInterpreter.shuffle);
        if (apres !== etat) get().appliquerAuPaquet(deckId, () => apres);
        if (indices.length === 0) gmToast('Le Paquet du Destin est vide.', 'warning');
        return indices;
    },

    garderUneCarteDuDestin: (deckId, indices, garde, characterId) => {
        const etat = get().deckStates[deckId];
        const deck = get().decks.find(d => d.id === deckId);
        if (!etat || !deck) return;
        const apres = garderUneParmi(etat, indices, garde, characterId, deck.useDiscard);
        if (apres === etat) {
            gmToast('Ces cartes ne sont plus sur la pioche : regardez à nouveau.', 'warning');
            return;
        }
        get().appliquerAuPaquet(deckId, () => apres);
        const nom = DeckInterpreter.getCardMetadata(deck, garde)?.name ?? `la carte ${garde}`;
        const autres = indices.length - 1;
        gmToast(`${nomDuPersonnage(get(), characterId)} garde « ${nom} »`
            + (autres > 0 ? ` — ${autres} défaussée${autres > 1 ? 's' : ''}.` : '.'), 'success');
    },

    prendreUneCarteDuDestin: (deckId, index, characterId) => {
        const etat = get().deckStates[deckId];
        const deck = get().decks.find(d => d.id === deckId);
        if (!etat || !deck) return;
        const apres = prendreUneCarte(etat, index, characterId);
        if (apres === etat) {
            gmToast('Cette carte n’est ni dans la pioche ni dans la défausse.', 'warning');
            return;
        }
        get().appliquerAuPaquet(deckId, () => apres);
        const nom = DeckInterpreter.getCardMetadata(deck, index)?.name ?? `la carte ${index}`;
        gmToast(`${nomDuPersonnage(get(), characterId)} prend « ${nom} » en main.`, 'success');
    },

    cartesDeCosmDuDebutDActe: (choix) => distribuerLesCartesDeCosm(get, set, choix, true),
    cartesDeCosmAuChangement: (choix) => distribuerLesCartesDeCosm(get, set, choix, false),

    selectDeck: (id) => {
        set({ selectedDeckId: id });
    },

    toggleProjection: () => {
        const wasProjecting = get().isProjecting;
        set({ isProjecting: !wasProjecting });

        import('../../image/useImageStore').then(async mod => {
            if (wasProjecting) {
                // ❌ Désactivation → vider les Hubs
                mod.useImageStore.getState().projectEntity(null);
                gmToast(i18next.t('modules:session.toasts.projection_off'), "info");
            } else {
                // ✅ Activation → projeter la carte courante si elle existe
                gmToast(i18next.t('modules:session.toasts.projection_on'), "info");

                // Chercher la carte active parmi tous les decks (prioriser activeDeckId si possible)
                const state = get();
                const decks = state.decks;
                const deckStates = state.deckStates;

                for (const deck of decks) {
                    const deckState = deckStates[deck.id];
                    if (deckState && deckState.currentCardIndex !== null) {
                        const card = deckState.currentCardIndex;
                        const cardImageUrl = DeckInterpreter.getCardImage(deck, card);
                        const metadata = DeckInterpreter.getCardMetadata(deck, card);
                        const cardName = metadata?.name || `Carte #${card + (deck.startAtZero ? 0 : 1)}`;

                        if (cardImageUrl) {
                            await mod.useImageStore.getState().projectEntity({
                                id: `card-${deck.id}-${card}-${Date.now()}`,
                                name: cardName,
                                subtitle: `Oracle : ${deck.name}`,
                                avatar: cardImageUrl,
                                type: 'Oracle',
                                lore: metadata?.description || ''
                            });
                        }
                        break; // Projeter seulement le premier deck avec une carte active
                    }
                }
            }
        });
    }
});
