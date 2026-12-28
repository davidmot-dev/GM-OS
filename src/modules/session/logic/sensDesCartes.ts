import i18next from 'i18next';
import type { DeckManifest, DeckSessionState } from '../../../types/deck.types';
import { dansLeSens } from '../../../utils/sensDeLImage';
import { DeckInterpreter } from './DeckInterpreter';

/**
 * **Le sens de tirage** — demande de David du 28/12/2026 : *« la signification de la
 * carte du Pendu est différente si elle est tirée à l'endroit ou inversée »*.
 *
 * Le sens se tire quand la carte SORT de la pioche, puis la suit : retournée, tenue,
 * donnée, défaussée. Il s'oublie quand elle y revient.
 */

/** Décocher l'option remet tout à l'endroit, sans toucher à l'état du paquet. */
export const estInversee = (
    deck: Pick<DeckManifest, 'sensCompte'> | undefined, etat: { inversees?: number[] } | undefined, index: number,
): boolean => !!deck?.sensCompte && !!etat?.inversees?.includes(index);

/** Une chance sur deux pour chaque carte sortie de la pioche entre les deux états. */
export function tirerLesSens(
    deck: DeckManifest | undefined, avant: DeckSessionState | undefined, apres: DeckSessionState, alea: () => number = Math.random,
): DeckSessionState {
    if (!deck?.sensCompte) return apres;
    const enPioche = new Set(apres.remainingIndices);
    const sorties = (avant?.remainingIndices ?? []).filter(i => !enPioche.has(i));
    const gardees = (apres.inversees ?? []).filter(i => !enPioche.has(i) && !sorties.includes(i));
    if (sorties.length === 0 && gardees.length === (apres.inversees?.length ?? 0)) return apres;
    return { ...apres, inversees: [...gardees, ...sorties.filter(() => alea() < 0.5)] };
}

/** Le meneur corrige le sens d'une carte. */
export function inverser(etat: DeckSessionState, index: number): DeckSessionState {
    const inversees = etat.inversees ?? [];
    return { ...etat, inversees: inversees.includes(index) ? inversees.filter(i => i !== index) : [...inversees, index] };
}

/** L'image d'une carte, dans son sens. */
export const imageDansSonSens = (deck: DeckManifest, etat: { inversees?: number[] } | undefined, index: number): string =>
    dansLeSens(DeckInterpreter.getCardImage(deck, index), estInversee(deck, etat, index));

/** « Le Pendu (inversée) » — le nom seul pour un paquet dont le sens ne compte pas. */
export function nomAvecLeSens(deck: DeckManifest, etat: { inversees?: number[] } | undefined, index: number, nom: string): string {
    if (!deck.sensCompte) return nom;
    return i18next.t(`modules:session.deck_module.sens.${estInversee(deck, etat, index) ? 'nom_inversee' : 'nom_endroit'}`, { nom });
}

/** La carte retournée, telle que la projection la reçoit. */
export function carteAProjeter(deck: DeckManifest, etat: DeckSessionState | undefined, index: number) {
    const fiche = DeckInterpreter.getCardMetadata(deck, index);
    return {
        id: `card-${deck.id}-${index}-${Date.now()}`,
        name: nomAvecLeSens(deck, etat, index, fiche?.name || `Carte #${index}`),
        subtitle: `Oracle : ${deck.name}`,
        avatar: imageDansSonSens(deck, etat, index),
        type: 'Oracle',
        lore: fiche?.description || '',
    };
}
