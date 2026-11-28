/** Données de recette fictives ; aucune lecture d’une campagne personnelle. */
import { appliquerCommande, creerEtat } from './moteur.mjs';
export const contexteRecette = { personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'nina', nom: 'Nina Kest' }] };
export const ficheRecette = { progression: 4, artisanat: 6, ingenierie: 6, espoir: 3, nom: 'Ilya Vorn' };
export function etatRecette() {
    const cmd = (e, id, charge) => appliquerCommande(e, { id, charge: { personnageId: 'ilya', ...charge } }, { role: 'mj' }, contexteRecette);
    let e = cmd(creerEtat(), 'heros', { versionAttendue: 0, illumination: 'Une révélation lors de l’exploration du Seuil, un point gagné puis dépensé.', noteLoi: 'SECRET-DOSSIER : rencontre à préparer.' });
    e = cmd(e, 'jalon', { versionAttendue: 0, jalon: { id: 'appel', titre: 'Un appel dans le silence', texte: 'Le même paysage revient dans vos rêves.', noteLoi: 'SECRET-APPEL : rien n’est encore révélé.' } });
    e = cmd(e, 'projet', { versionAttendue: 0, projet: { id: 'clef', genre: 'merveille', titre: 'La clef muette', description: 'Exemple de recette : une clef de cuivre gravée de lignes brisées, destinée au prochain intermède.', noteLoi: 'SECRET-PROJET : le lieu reste à choisir.',
        effet: { id: 'sceau', distinction: 'Sceau portable, apparence approuvée par la Loi' }, intermede: 'Après le retour de l’expédition', mode: 'permanent' } });
    e = cmd(e, 'heros', { personnageId: 'nina', versionAttendue: 0, illumination: '', noteLoi: 'SECRET-NINA' });
    return e;
}
