import type { DeckManifest } from '../../../types/deck.types';

/** Les dossiers d'images que des fiches de paquets citent. */
export const dossiersCites = (decks: readonly DeckManifest[]): string[] =>
    decks.flatMap(d => d.importe ? [d.importe.dossierId] : []);

/**
 * **Effacer les images de paquets qu'on vient de retirer** — registre § 381, C15.
 *
 * À appeler APRÈS le retrait, avec ce qui reste : un dossier encore cité est gardé.
 * Seulement sur un geste du meneur (supprimer, purger), jamais en observant le
 * magasin : une liste vide par accident effacerait tout. Un paquet manuel n'a rien
 * à effacer. La copie de sauvegarde reste, toujours.
 */
export async function effacerLesImages(retires: readonly DeckManifest[], restants: readonly DeckManifest[]): Promise<void> {
    const pont = window.appBridge?.paquets;
    if (!pont) return;
    const cites = dossiersCites(restants);
    for (const dossierId of new Set(dossiersCites(retires))) {
        // Des images restées sur le disque ne gênent personne : on le consigne, sans alarmer la table.
        await pont.effacer(dossierId, cites).catch(err => console.error('[Deck-OS] Images non effacées :', err));
    }
}

/**
 * Au démarrage, C14 : rend depuis la copie de sauvegarde les images disparues.
 * Renvoie les noms des paquets dont les images sont introuvables partout.
 */
export async function remettreLesImages(decks: readonly DeckManifest[]): Promise<string[]> {
    const cites = dossiersCites(decks);
    const pont = window.appBridge?.paquets;
    if (!pont || cites.length === 0) return [];
    const { introuvables } = await pont.remettreEnPlace(cites);
    return decks.filter(d => d.importe && introuvables.includes(d.importe.dossierId)).map(d => d.name);
}
