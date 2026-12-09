import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MaleficesDuMeneur } from './MaleficesDuMeneur';
import { DiceEngine } from '../../../dice/DiceEngine';
import type { RegleDeMalefices } from '../../../dice/systemes/malefices';
import { useSessionOSStore } from '../../useSessionOSStore';

/**
 * Ce que ces tests protègent : **les cartes du meneur de Maléfices** (M5, M6, 09/12) — la
 * confrontation saisie telle que le joueur l'a tirée du paquet, écrite une seule fois, et le
 * Grand Art de Bastien (p. 246-247).
 */
const regle: RegleDeMalefices = {
    lames: ['lame_destin_1'], lameSecrete: 'lame_secrete', destin: 'points_destin', spiritualite: 'spiritualite',
    rationalite: 'rationalite', fluide: 'fluide', mpmb: 'mpmb', mpmn: 'mpmn', grandJeu: 'assets/decks/malefice/grand-jeu',
};
const initial = useSessionOSStore.getState();
afterEach(() => { cleanup(); vi.restoreAllMocks(); useSessionOSStore.setState(initial, true); });

describe('la confrontation chez le meneur', () => {
    it('Odette : le Grand Livre à l’envers, à son Destin — +1 Spiritualité et +1 Fluide, écrits une seule fois', () => {
        const ecrire = vi.fn();
        const consigner = vi.fn();
        render(<MaleficesDuMeneur regle={regle} valeurs={{ spiritualite: 8, fluide: 5, lame_destin_1: 'Le Grand Livre' }}
            ecrire={ecrire} consigner={consigner} />);
        fireEvent.change(screen.getByLabelText('Confrontation : lame tirée'), { target: { value: '20' } });
        fireEvent.change(screen.getByLabelText('Confrontation : orientation'), { target: { value: 'envers' } });
        expect(screen.getByText(/Réussite · Spiritualité \+1/)).toBeTruthy();
        expect(screen.getByText(/la soif de comprendre/)).toBeTruthy();
        const b = screen.getByRole('button', { name: 'Appliquer à la fiche' });
        act(() => { fireEvent.click(b); fireEvent.click(b); });
        expect(ecrire).toHaveBeenCalledTimes(1);
        expect(ecrire).toHaveBeenCalledWith({ spiritualite: 9, fluide: 6 });
        expect(consigner).toHaveBeenCalledTimes(1);
        // Ce que l'historique reçoit ne dit rien du Fluide, secret.
        expect(JSON.stringify(consigner.mock.calls[0])).not.toMatch(/Fluide/);
    });

    it('le tirage au hasard montre l’image de la lame, retournée à l’envers', () => {
        vi.spyOn(DiceEngine, 'roll').mockReturnValueOnce(18).mockReturnValueOnce(2);
        render(<MaleficesDuMeneur regle={regle} valeurs={{ spiritualite: 12 }} consigner={() => {}} />);
        fireEvent.click(screen.getAllByRole('button', { name: 'Tirer au hasard' })[0]);
        const image = screen.getByAltText('La Lune Noire');
        expect(image.getAttribute('src')).toContain('grand-jeu/17.jpg');
        expect(image.className).toContain('rotate-180');
        // Sans écriture possible, le bouton consigne seulement.
        expect(screen.getByRole('button', { name: 'Consigner' })).toBeTruthy();
    });
});

describe('le Grand Art chez le meneur', () => {
    it('Bastien : 6 − 2 + 1 + 2 = 7 contre 11, l’acte échoue ; la confrontation se prépare au degré 1', () => {
        render(<MaleficesDuMeneur regle={regle} valeurs={{ spiritualite: 12, fluide: 6, mpmb: 2 }} consigner={() => {}} />);
        fireEvent.change(screen.getByLabelText('Seuil de pratique'), { target: { value: '11' } });
        fireEvent.change(screen.getByLabelText('Supports et conditions optionnelles'), { target: { value: '-1' } });
        expect(screen.getByText(/= 7 contre 11/)).toBeTruthy();
        expect(screen.getByText('L’acte échoue')).toBeTruthy();
        fireEvent.change(screen.getByLabelText('Effet secondaire : lame tirée'), { target: { value: '15' } });
        expect(screen.getByText(/l'effet secondaire de l'acte se produit/)).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: /Préparer la confrontation \(degré 1, Spiritualité\)/ }));
        expect((screen.getByLabelText('Degré de l\'événement') as HTMLInputElement).value).toBe('1');
    });

    it('un acte réussi offre le jet de Fluide ; le gain ne s’écrit qu’une fois', () => {
        const ecrire = vi.fn();
        vi.spyOn(DiceEngine, 'roll').mockReturnValue(17);
        render(<MaleficesDuMeneur regle={regle} valeurs={{ fluide: 12, mpmb: 0 }} ecrire={ecrire} consigner={() => {}} />);
        expect(screen.getByText('L’acte réussit')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Jet de Fluide (d20)' }));
        expect(screen.getByText('17 contre 12 : +1 Fluide')).toBeTruthy();
        const b = screen.getByRole('button', { name: 'Écrire sur la fiche' });
        act(() => { fireEvent.click(b); fireEvent.click(b); });
        expect(ecrire).toHaveBeenCalledTimes(1);
        expect(ecrire).toHaveBeenCalledWith({ fluide: 13 });
    });

    /*
     * Le Grand Art à plusieurs (09/12, « corrige le Grand Art à plusieurs participants ») :
     * chaque participant tire sa lame, le Fluide va à celui qui l'a tirée, chaque participant
     * passe sa confrontation (p. 246).
     */
    describe('un rituel à plusieurs', () => {
        const ecritsDansLaSession = vi.fn();
        const garnir = () => useSessionOSStore.setState({
            players: [{ id: 'j1', characters: [
                { id: 'meneur', name: 'Bastien', templateId: 'malefices-fr', campaignId: 'c', sheetData: {} },
                { id: 'odette', name: 'Odette', templateId: 'malefices-fr', campaignId: 'c', sheetData: { fluide: 9, rationalite: 14, spiritualite: 8 } },
                { id: 'autre-jeu', name: 'Amelia', templateId: 'coc', campaignId: 'c', sheetData: { fluide: 20 } },
            ] }],
            updateCharacterSheetData: (...a: unknown[]) => ecritsDansLaSession(...a),
        } as never);
        const rendre = (ecrire = vi.fn()) => render(<MaleficesDuMeneur regle={regle} valeurs={{ fluide: 6, mpmb: 0, spiritualite: 12 }}
            ecrire={ecrire} consigner={() => {}} personnageId="meneur" campagneId="c" gabaritId="malefices-fr" />);

        it('le disciple se choisit parmi les PJ du même jeu ; son Fluide (9) donne +2 au meneur du rituel', () => {
            garnir();
            rendre();
            const liste = screen.getByLabelText('Ajouter un disciple') as HTMLSelectElement;
            expect([...liste.options].map(o => o.textContent)).toEqual(['Ajouter un PJ…', 'Odette (Fluide 9)']);
            fireEvent.change(liste, { target: { value: 'odette' } });
            expect(screen.getByText(/Fluide 6 MPMB 0 disciples \+2 supports 0 = 8 contre 10/)).toBeTruthy();
            // Un PNJ au Fluide 15 : +4 de plus.
            fireEvent.change(screen.getByLabelText('Fluide du PNJ disciple'), { target: { value: '15' } });
            fireEvent.click(screen.getByRole('button', { name: 'Ajouter le PNJ' }));
            expect(screen.getByText(/disciples \+6 supports 0 = 12 contre 10/)).toBeTruthy();
        });

        it('la Chance tirée par Odette écrit +1 Fluide sur sa fiche, pas sur celle du meneur', () => {
            ecritsDansLaSession.mockClear();
            garnir();
            const ecrire = vi.fn();
            rendre(ecrire);
            fireEvent.change(screen.getByLabelText('Ajouter un disciple'), { target: { value: 'odette' } });
            // La Chance, lame 7 du paquet.
            fireEvent.change(screen.getByLabelText('Effet secondaire de Odette : lame tirée'), { target: { value: '7' } });
            const b = screen.getByRole('button', { name: '+1 Fluide sur la fiche de Odette' });
            act(() => { fireEvent.click(b); fireEvent.click(b); });
            expect(ecritsDansLaSession).toHaveBeenCalledTimes(1);
            expect(ecritsDansLaSession).toHaveBeenCalledWith('j1', 'odette', 'fluide', 10);
            expect(ecrire).not.toHaveBeenCalled();
        });

        it('« Préparer sa confrontation » vise Odette : sa Rationalité, écrite sur sa fiche', () => {
            ecritsDansLaSession.mockClear();
            garnir();
            rendre();
            fireEvent.change(screen.getByLabelText("Nature de l'acte"), { target: { value: 'noire' } });
            fireEvent.change(screen.getByLabelText('Ajouter un disciple'), { target: { value: 'odette' } });
            fireEvent.click(screen.getByRole('button', { name: 'Préparer sa confrontation' }));
            expect((screen.getByLabelText('Confrontation de') as HTMLSelectElement).value).toBe('odette');
            // L'Alchimiste à l'envers vaut 4 sous Rationalité 14 − degré 1 : réussite, rien à perdre (p. 247).
            fireEvent.change(screen.getByLabelText('Confrontation : lame tirée'), { target: { value: '19' } });
            fireEvent.change(screen.getByLabelText('Confrontation : orientation'), { target: { value: 'envers' } });
            expect(screen.getByRole('button', { name: 'Appliquer à la fiche de Odette' })).toBeTruthy();
        });
    });
});
