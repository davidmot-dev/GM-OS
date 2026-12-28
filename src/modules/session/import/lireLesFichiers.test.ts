import { describe, it, expect } from 'vitest';
import { FichierRefuse, lignesDeLaPage, lireLesFichiers } from './lireLesFichiers';

/* Le rendu des pages demande un vrai canevas : il s'éprouve dans l'application (e2e). */
const mot = (str: string, x: number, y: number) => ({ str, transform: [1, 0, 0, 1, x, y] });

describe('le texte d’une page', () => {
    it('suit la lecture : de haut en bas, puis de gauche à droite', () => {
        expect(lignesDeLaPage([mot('bas', 10, 20), mot('Titre', 80, 300), mot('Le', 10, 301), mot(' ', 0, 100)]))
            .toEqual(['Le Titre', 'bas']);
    });
});

describe('les fichiers choisis', () => {
    const pdf = new File([''], 'cartes.PDF');
    const image = new File([''], 'carte.png', { type: 'image/png' });
    it.each([[[]], [[pdf, image]], [[pdf, pdf]]])('refuse un mélange ou un choix vide', async fichiers => {
        await expect(lireLesFichiers(fichiers)).rejects.toMatchObject({ motif: 'choix' });
    });
    it('dit qu’un fichier ne se lit pas, et ne confond pas avec une annulation', async () => {
        await expect(lireLesFichiers([image])).rejects.toBeInstanceOf(FichierRefuse);
        await expect(lireLesFichiers([image], { signal: AbortSignal.abort() })).rejects.toMatchObject({ name: 'AbortError' });
    });
});
