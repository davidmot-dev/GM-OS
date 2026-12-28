import { useState, useMemo, useCallback } from 'react';
import i18next from 'i18next';
import { gmConfirm } from '../../../stores/useModalStore';
import { useSessionOSStore } from '../useSessionOSStore';
import { DEFAULT_SHEET_TEMPLATES } from '../../../data/defaultSheetTemplates';
import { DEFAULT_GAME_DRIVERS } from '../../../data/defaultGameDrivers';
import type { CardFormat, CardOrientation, DeckManifest } from '../store/types';
import { JEU_UNIVERSEL, systemeDeLaCampagne } from '../logic/paquetsDuJeu';
import { dossiersCites, effacerLesImages } from '../import/imagesDesPaquets';
import { grouperParPilote, paquetsDuFiltre, type FiltreDesPaquets } from '../logic/groupesDePaquets';

export const useDeckLibrary = () => {
    const { 
        decks, addDeck, updateDeck, deleteDeck,
        activeCampaignId, campaigns,
        customSheetTemplates, customGameDrivers,
        selectDeck
    } = useSessionOSStore();

    const [isAdding, setIsAdding] = useState(false);
    const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
    /** `tous`, `actif` ou un pilote — 08/11/2026, les paquets rangés par pilote. */
    const [filtre, setFiltre] = useState<FiltreDesPaquets>('tous');

    // Form State
    const [name, setName] = useState('');
    const [systemId, setSystemId] = useState('generic');
    const [folderPath, setFolderPath] = useState('assets/decks/generic/test-deck');
    const [cardCount, setCardCount] = useState(54);
    const [format, setFormat] = useState<CardFormat>('poker');
    const [orientation, setOrientation] = useState<CardOrientation>('portrait');
    const [useDiscard, setUseDiscard] = useState(true);
    const [sensCompte, setSensCompte] = useState(false);
    const [extension, setExtension] = useState('.png');
    const [filenamePattern, setFilenamePattern] = useState('card_{n}');
    const [startAtZero, setStartAtZero] = useState(false);
    const [padding, setPadding] = useState(0);
    const [versoPattern, setVersoPattern] = useState('');

    const availableSystems = useMemo(() => {
        const systems = [
            ...DEFAULT_SHEET_TEMPLATES,
            ...customSheetTemplates,
            ...DEFAULT_GAME_DRIVERS,
            ...customGameDrivers
        ];
        return systems.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
    }, [customSheetTemplates, customGameDrivers]);

    const currentSystemId = useMemo(
        () => systemeDeLaCampagne(campaigns, activeCampaignId),
        [campaigns, activeCampaignId],
    );

    /** Le nom d'un pilote, ou son identifiant s'il n'est plus installé. */
    const nomDuPilote = useCallback(
        (id: string) => availableSystems.find(s => s.id === id)?.name || id,
        [availableSystems],
    );

    /* « actif » reste la règle de la tablette, prise au même endroit — voir
       `logic/paquetsDuJeu.ts`. Ici seulement, le meneur peut aussi tout voir, ou un
       seul pilote : il range ses paquets (`logic/groupesDePaquets.ts`). */
    const filteredDecks = useMemo(
        () => paquetsDuFiltre(decks, filtre, currentSystemId),
        [decks, currentSystemId, filtre],
    );
    const groupes = useMemo(
        () => grouperParPilote(filteredDecks, currentSystemId, nomDuPilote),
        [filteredDecks, currentSystemId, nomDuPilote],
    );
    /** Un bouton par pilote qui a des paquets, avec leur nombre. */
    const pilotes = useMemo(
        () => grouperParPilote(decks, currentSystemId, nomDuPilote)
            .map(g => ({ systemId: g.systemId, nombre: g.paquets.length })),
        [decks, currentSystemId, nomDuPilote],
    );
    /* Un pilote dont le dernier paquet a été supprimé : la liste retombe sur tous, le bouton aussi. */
    const filtreAffiche = filtre === 'tous' || filtre === 'actif' || pilotes.some(p => p.systemId === filtre) ? filtre : 'tous';

    const resetForm = () => {
        setName('');
        setSystemId('generic');
        setFolderPath('assets/decks/generic/test-deck');
        setCardCount(54);
        setFormat('poker');
        setOrientation('portrait');
        setUseDiscard(true);
        setSensCompte(false);
        setExtension('.png');
        setFilenamePattern('card_{n}');
        setStartAtZero(false);
        setPadding(0);
        setVersoPattern('');
        setIsAdding(false);
        setEditingDeckId(null);
    };

    const handleEdit = (deck: DeckManifest) => {
        setName(deck.name);
        setSystemId(deck.systemId);
        setFolderPath(deck.folderPath);
        setCardCount(deck.cardCount);
        setFormat(deck.format);
        setOrientation(deck.orientation);
        setUseDiscard(deck.useDiscard);
        setSensCompte(deck.sensCompte ?? false);
        setExtension(deck.extension ?? '.png');
        setFilenamePattern(deck.filenamePattern ?? 'card_{n}');
        setStartAtZero(deck.startAtZero ?? false);
        setPadding(deck.padding ?? 0);
        setVersoPattern(deck.versoPattern ?? '');
        setEditingDeckId(deck.id);
        setIsAdding(false);
    };

    const paquetModifie = decks.find(d => d.id === editingDeckId);

    const handleSave = () => {
        if (!name || !folderPath) return;

        const deckData = {
            name,
            systemId,
            folderPath,
            cardCount,
            format,
            orientation,
            useDiscard,
            sensCompte: sensCompte || undefined,
            extension,
            filenamePattern,
            startAtZero,
            padding,
            // Vide : un paquet à dos commun. `undefined` efface un motif retiré.
            versoPattern: versoPattern.trim() || undefined,
        };

        if (editingDeckId && paquetModifie?.importe) {
            // Ses images et leur numérotation sont à GM-OS : rien d'autre ne se modifie (C8).
            updateDeck(editingDeckId, { name, systemId, format, orientation, useDiscard, sensCompte: sensCompte || undefined });
        } else if (editingDeckId) {
            updateDeck(editingDeckId, deckData);
        } else {
            addDeck(deckData);
        }
        
        resetForm();
    };

    /**
     * **Ouvrir ou fermer un paquet aux joueurs.**
     *
     * Le geste vit sur la carte du paquet, pas dans le formulaire d'édition :
     * David a demandé *« peut-être dire les paquets qui sont accessibles ou non
     * aux joueurs »*, et un réglage qu'il faut ouvrir un formulaire pour lire ne
     * dit rien. Ici, l'état se voit dans la grille et se change d'un clic.
     *
     * `updateDeck` fusionne : le reste du manifeste — métadonnées de cartes
     * comprises — n'est pas touché.
     */
    const handleToggleOuverture = (deck: DeckManifest) => {
        updateDeck(deck.id, { ouvertAuxJoueurs: !deck.ouvertAuxJoueurs });
    };

    /** Supprimer emporte aussi les cartes tenues par les joueurs : on demande d'abord. */
    const handleDelete = (deck: DeckManifest) => {
        const autres = decks.filter(d => d.id !== deck.id);
        const seulASenServir = deck.importe && !dossiersCites(autres).includes(deck.importe.dossierId);
        gmConfirm(
            seulASenServir
                ? i18next.t('modules:session.deck_module.library.delete_confirm_importe', { name: deck.name })
                : i18next.t('modules:session.deck_module.library.delete_confirm', { name: deck.name }),
            () => {
                deleteDeck(deck.id);
                void effacerLesImages([deck], useSessionOSStore.getState().decks);
            },
        );
    };

    return {
        // State
        isAdding,
        editingDeckId,
        paquetModifie,
        filteredDecks,
        groupes,
        pilotes,
        filtre: filtreAffiche,
        setFiltre,
        nomDuPilote,
        estGenerique: (id: string) => id === JEU_UNIVERSEL,
        availableSystems,
        currentSystemId,
        
        // Form Fields
        form: {
            name, setName,
            systemId, setSystemId,
            folderPath, setFolderPath,
            cardCount, setCardCount,
            format, setFormat,
            orientation, setOrientation,
            useDiscard, setUseDiscard,
            sensCompte, setSensCompte,
            extension, setExtension,
            filenamePattern, setFilenamePattern,
            startAtZero, setStartAtZero,
            padding, setPadding,
            versoPattern, setVersoPattern
        },

        // Actions
        setIsAdding,
        handleEdit,
        handleSave,
        handleDelete,
        handleSelect: selectDeck,
        handleToggleOuverture,
        resetForm
    };
};
