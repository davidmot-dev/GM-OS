import { describe, expect, it } from 'vitest';
import '../../../i18n';
import type { DeckManifest, DeckSessionState } from '../../../types/deck.types';
import { carteAProjeter, estInversee, inverser, tirerLesSens } from './sensDesCartes';
import { garderLaCarteRetournee, jouerUneCarteTenue, mainsPourLaTable, piocherEnMain, rendreUneCarteAuPaquet, retournerUneCarte } from './mainsDuPaquet';

const TAROT: DeckManifest = {
    id: 't', name: 'Tarot', systemId: 'generic', folderPath: 'decks/tarot', cardCount: 22, format: 'tarot',
    orientation: 'portrait', useDiscard: true, sensCompte: true, cardMetadata: { 12: { name: 'Le Pendu' } },
};
const etat = (x: Partial<DeckSessionState> = {}): DeckSessionState =>
    ({ deckId: 't', remainingIndices: [12, 13, 14], discardedIndices: [], currentCardIndex: null, ...x });
const envers = () => 0.1, endroit = () => 0.9;

describe('le sens de tirage', () => {
    it('se tire en sortant de la pioche, à une chance sur deux', () => {
        const apres = piocherEnMain(etat(), 12, 'pj');
        expect(tirerLesSens(TAROT, etat(), apres, envers).inversees).toEqual([12]);
        expect(tirerLesSens(TAROT, etat(), apres, endroit).inversees).toEqual([]);
        let n = 0;
        for (let i = 0; i < 2000; i++) n += tirerLesSens(TAROT, etat(), apres).inversees!.length;
        expect(n).toBeGreaterThan(850);
        expect(n).toBeLessThan(1150);
    });

    it('ne touche à rien pour un paquet ordinaire', () => {
        const apres = piocherEnMain(etat(), 12, 'pj');
        expect(tirerLesSens({ ...TAROT, sensCompte: undefined }, etat(), apres, envers)).toBe(apres);
    });

    it('suit la carte en main et en défausse, et s’oublie au retour dans la pioche', () => {
        const tiree = etat({ remainingIndices: [13, 14], currentCardIndex: 12, inversees: [12] });
        const suivre = (avant: DeckSessionState, apres: DeckSessionState) => tirerLesSens(TAROT, avant, apres, endroit);
        const tenue = suivre(tiree, garderLaCarteRetournee(tiree, 'pj', 'revelee'));
        expect(tenue.inversees).toEqual([12]);
        expect(suivre(tenue, jouerUneCarteTenue(tenue, 12, true)).inversees).toEqual([12]);
        expect(suivre(tenue, rendreUneCarteAuPaquet(tenue, 12)).inversees).toEqual([]);
    });

    it('se corrige, dans les deux sens', () => {
        expect(inverser(etat(), 12).inversees).toEqual([12]);
        expect(inverser(inverser(etat(), 12), 12).inversees).toEqual([]);
    });

    it('décocher l’option remet la carte à l’endroit', () => {
        expect(estInversee(TAROT, { inversees: [12] }, 12)).toBe(true);
        expect(estInversee({ sensCompte: undefined }, { inversees: [12] }, 12)).toBe(false);
    });

    it('le sens d’une carte scellée ne part pas aux tablettes', () => {
        const tenue = garderLaCarteRetournee(etat({ currentCardIndex: 12, inversees: [12] }), 'pj');
        expect(JSON.stringify(mainsPourLaTable(tenue))).not.toContain('inversees');
        expect(mainsPourLaTable(retournerUneCarte(tenue, 12))[0].inversees).toEqual([12]);
    });

    it('la projection reçoit l’image marquée et le nom avec son sens', () => {
        const carte = carteAProjeter(TAROT, etat({ inversees: [12] }), 12);
        expect(carte).toMatchObject({ name: 'Le Pendu (inversée)', avatar: 'decks/tarot/card_12.png#inversee' });
        expect(carteAProjeter(TAROT, etat(), 12)).toMatchObject({ name: 'Le Pendu (à l\'endroit)', avatar: 'decks/tarot/card_12.png' });
        expect(carteAProjeter({ ...TAROT, sensCompte: undefined }, etat({ inversees: [12] }), 12))
            .toMatchObject({ name: 'Le Pendu', avatar: 'decks/tarot/card_12.png' });
    });
});
